#!/usr/bin/env python3
"""Measure a local OpenAI-compatible inference server and print an AI Receipts GPU receipt.

Standard library only. Works on Windows, macOS and Linux with Python 3.8+.

    python scripts/run_receipt.py --url http://127.0.0.1:8080
    python scripts/run_receipt.py --url http://127.0.0.1:11434 --model qwen3:8b   # Ollama
    python scripts/run_receipt.py --url http://127.0.0.1:1234                       # LM Studio
    python scripts/run_receipt.py --self-test

What it does:
  1. Detects your GPU, VRAM, system RAM and OS (nvidia-smi, sysctl/system_profiler, rocm-smi).
  2. Probes the server (/v1/models, plus /props on llama.cpp and /api/version on Ollama).
  3. Streams a short prompt and a medium (~2K token) prompt, several runs each, and takes the median.
     Prefill and decode come from the server's own timings when it reports them (llama.cpp does),
     otherwise from the client clock.
  4. Samples nvidia-smi during the runs for peak VRAM.
  5. Prints a receipt and a pre-filled GitHub Discussion link for the gpu-receipts category.
"""

from __future__ import annotations

import argparse
import json
import os
import platform
import random
import re
import shutil
import statistics
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
from typing import Any, Callable, Dict, List, Optional

VERSION = "1.0"
REPO_URL = "https://github.com/Ar5en1c/ai-receipts"
DISCUSSION_NEW = REPO_URL + "/discussions/new"
CATEGORY = "gpu-receipts"
MAX_URL_LEN = 7500
OS_CHOICES = ("Windows 11", "Windows 10", "Linux", "macOS")

# Same privacy rules as scripts/import_episode.py. The pattern strings are split so the
# repo leak checker does not flag this file itself.
_HOME = "Us" + "ers"
_PRIVATE_PATH_RES = [
    re.compile(r"[A-Za-z]:\\+" + _HOME + r"\\+[^\"'<>\s]+", re.IGNORECASE),
    re.compile(r"[A-Za-z]:/" + _HOME + r"/[^\"'<>\s]+", re.IGNORECASE),
    re.compile(r"/" + _HOME + r"/[^\"'<>\s]+"),
    re.compile(r"/home/[^\"'<>\s]+"),
]
_LAN_IP_RE = re.compile(r"\b10\.\d+\.\d+\.\d+\b|\b192\.168\.\d+\.\d+\b|\b172\.(?:1[6-9]|2\d|3[01])\.\d+\.\d+\b")

SHORT_PROMPT = (
    "Write a Python function is_palindrome(s) that ignores case, spaces and punctuation. "
    "Then give three short test cases. Keep the answer under 200 words."
)


def medium_prompt(nonce: str, lines: int = 42) -> str:
    """About 2K tokens of deterministic text. The nonce up front defeats prefix caches between runs."""
    parts = ["Run id " + nonce + ". Read the service spec below, then answer the question at the end.", ""]
    areas = ["inventory", "billing", "search", "auth", "shipping", "reports", "alerts", "exports"]
    verbs = ["validate", "log", "retry", "cache", "rate limit", "audit", "compress", "paginate"]
    for i in range(1, lines + 1):
        a = areas[i % len(areas)]
        v = verbs[(i * 3) % len(verbs)]
        parts.append(
            "Requirement %03d: the %s service must %s every request within %d ms, store a record with "
            "fields id, owner, created_at and status, and return error code E%03d when input is invalid."
            % (i, a, v, 40 + (i * 7) % 260, i)
        )
    parts += ["", "Question: list the five requirements with the strictest time limits, one line each."]
    return "\n".join(parts)


# ---------------------------------------------------------------------------- small helpers

def sanitize(text: str) -> str:
    """Strip home-folder paths and private LAN IPs from anything that goes into the receipt."""
    out = str(text or "")
    for rx in _PRIVATE_PATH_RES:
        out = rx.sub("<local-path>", out)
    return _LAN_IP_RE.sub("<lan-ip>", out)


def basename(path_like: str) -> str:
    return re.split(r"[\\/]", str(path_like or "").rstrip("\\/"))[-1]


def fmt_num(v: Optional[float], dec: int = 1) -> str:
    if v is None:
        return "n/a"
    return "{:,.{d}f}".format(v, d=dec)


def run_cmd(args: List[str], timeout: float = 8.0) -> Optional[str]:
    if not shutil.which(args[0]):
        return None
    try:
        res = subprocess.run(args, capture_output=True, text=True, timeout=timeout)
    except (OSError, subprocess.SubprocessError):
        return None
    if res.returncode != 0:
        return None
    return res.stdout


def ask(prompt: str, enabled: bool) -> str:
    if not enabled or not sys.stdin or not sys.stdin.isatty():
        return ""
    try:
        return input(prompt).strip()
    except (EOFError, KeyboardInterrupt):
        return ""


# ---------------------------------------------------------------------------- hardware

def detect_os() -> Dict[str, str]:
    system = platform.system()
    if system == "Windows":
        build = 0
        try:
            build = sys.getwindowsversion().build  # type: ignore[attr-defined]
        except AttributeError:
            pass
        label = "Windows 11" if build >= 22000 else "Windows 10"
        return {"label": "%s (build %d)" % (label, build) if build else label, "choice": label}
    if system == "Darwin":
        ver = platform.mac_ver()[0]
        return {"label": ("macOS " + ver).strip(), "choice": "macOS"}
    if system == "Linux":
        pretty = "Linux"
        try:
            with open("/etc/os-release", encoding="utf-8") as fh:
                for line in fh:
                    if line.startswith("PRETTY_NAME="):
                        pretty = line.split("=", 1)[1].strip().strip('"')
                        break
        except OSError:
            pass
        return {"label": pretty, "choice": "Linux"}
    return {"label": system or "unknown", "choice": ""}


def detect_ram_bytes() -> Optional[int]:
    system = platform.system()
    if system == "Darwin":
        out = run_cmd(["sysctl", "-n", "hw.memsize"])
        return int(out.strip()) if out and out.strip().isdigit() else None
    if system == "Linux":
        try:
            with open("/proc/meminfo", encoding="utf-8") as fh:
                for line in fh:
                    if line.startswith("MemTotal:"):
                        return int(line.split()[1]) * 1024
        except (OSError, ValueError, IndexError):
            return None
    if system == "Windows":
        try:
            import ctypes

            class MEMORYSTATUSEX(ctypes.Structure):
                _fields_ = [
                    ("dwLength", ctypes.c_ulong), ("dwMemoryLoad", ctypes.c_ulong),
                    ("ullTotalPhys", ctypes.c_ulonglong), ("ullAvailPhys", ctypes.c_ulonglong),
                    ("ullTotalPageFile", ctypes.c_ulonglong), ("ullAvailPageFile", ctypes.c_ulonglong),
                    ("ullTotalVirtual", ctypes.c_ulonglong), ("ullAvailVirtual", ctypes.c_ulonglong),
                    ("sullAvailExtendedVirtual", ctypes.c_ulonglong),
                ]

            stat = MEMORYSTATUSEX()
            stat.dwLength = ctypes.sizeof(MEMORYSTATUSEX)
            if ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(stat)):  # type: ignore[attr-defined]
                return int(stat.ullTotalPhys)
        except Exception:
            return None
    return None


def detect_gpu(gpu_index: int = 0) -> Dict[str, Any]:
    """Return {'name', 'vram_mib', 'vendor', 'source', 'count'}; values may be None."""
    out = run_cmd(["nvidia-smi", "--query-gpu=name,memory.total", "--format=csv,noheader,nounits"])
    if out:
        rows = [r.split(",") for r in out.strip().splitlines() if r.strip()]
        if rows:
            row = rows[min(gpu_index, len(rows) - 1)]
            try:
                vram = int(float(row[1].strip()))
            except (ValueError, IndexError):
                vram = None
            return {"name": row[0].strip(), "vram_mib": vram, "vendor": "nvidia", "source": "nvidia-smi", "count": len(rows)}

    if platform.system() == "Darwin":
        chip = (run_cmd(["sysctl", "-n", "machdep.cpu.brand_string"]) or "").strip()
        cores = ""
        sp = run_cmd(["system_profiler", "SPDisplaysDataType", "-json"], timeout=20)
        if sp:
            try:
                disp = json.loads(sp).get("SPDisplaysDataType", [])
                if disp:
                    chip = chip or disp[0].get("sppci_model", "")
                    cores = str(disp[0].get("sppci_cores", "") or "")
            except (ValueError, AttributeError):
                pass
        mem = detect_ram_bytes()
        if chip:
            name = chip + (" (%s-core GPU)" % cores if cores else "")
            return {"name": name, "vram_mib": int(mem / 1048576) if mem else None, "vendor": "apple",
                    "source": "sysctl + system_profiler (unified memory)", "count": 1}

    out = run_cmd(["rocm-smi", "--showproductname", "--showmeminfo", "vram", "--json"])
    if out:
        try:
            data = json.loads(out)
            cards = [v for k, v in data.items() if k.lower().startswith("card")]
            if cards:
                card = cards[min(gpu_index, len(cards) - 1)]
                name = card.get("Card series") or card.get("Card SKU") or card.get("Card model") or "AMD GPU"
                total = card.get("VRAM Total Memory (B)")
                vram = int(int(total) / 1048576) if total else None
                return {"name": str(name), "vram_mib": vram, "vendor": "amd", "source": "rocm-smi", "count": len(cards)}
        except (ValueError, AttributeError, TypeError):
            pass

    return {"name": None, "vram_mib": None, "vendor": None, "source": "not detected", "count": 0}


def detect_hardware(gpu_index: int = 0) -> Dict[str, Any]:
    gpu = detect_gpu(gpu_index)
    ram = detect_ram_bytes()
    return {"gpu": gpu, "ram_gb": round(ram / (1024 ** 3)) if ram else None, "os": detect_os()}


class VramSampler:
    """Polls GPU memory used (MiB) in a background thread and keeps the peak."""

    def __init__(self, reader: Optional[Callable[[], Optional[int]]], interval: float = 0.25):
        self.reader = reader
        self.interval = interval
        self.peak: Optional[int] = None
        self.baseline: Optional[int] = None
        self.samples = 0
        self._stop = threading.Event()
        self._thread: Optional[threading.Thread] = None

    @property
    def enabled(self) -> bool:
        return self.reader is not None

    def _read(self) -> Optional[int]:
        try:
            return self.reader() if self.reader else None
        except Exception:
            return None

    def start(self) -> None:
        if not self.reader:
            return
        self.baseline = self._read()
        self.peak = self.baseline

        def loop() -> None:
            while not self._stop.is_set():
                v = self._read()
                if v is not None:
                    self.samples += 1
                    self.peak = v if self.peak is None else max(self.peak, v)
                self._stop.wait(self.interval)

        self._thread = threading.Thread(target=loop, daemon=True)
        self._thread.start()

    def stop(self) -> None:
        self._stop.set()
        if self._thread:
            self._thread.join(timeout=2)


def nvidia_used_reader(gpu_index: int) -> Optional[Callable[[], Optional[int]]]:
    if not shutil.which("nvidia-smi"):
        return None

    def read() -> Optional[int]:
        out = run_cmd(["nvidia-smi", "-i", str(gpu_index), "--query-gpu=memory.used", "--format=csv,noheader,nounits"], timeout=4)
        if not out:
            return None
        try:
            return int(float(out.strip().splitlines()[0]))
        except (ValueError, IndexError):
            return None

    return read


# ---------------------------------------------------------------------------- server

class ServerError(RuntimeError):
    pass


def norm_base(url: str) -> str:
    url = url.strip().rstrip("/")
    if not re.match(r"^https?://", url):
        url = "http://" + url
    if url.endswith("/v1"):
        url = url[:-3]
    return url


def _headers(api_key: Optional[str]) -> Dict[str, str]:
    h = {"Content-Type": "application/json", "Accept": "application/json", "User-Agent": "ai-receipts-run-receipt/" + VERSION}
    if api_key:
        h["Authorization"] = "Bearer " + api_key
    return h


def http_json(url: str, payload: Optional[dict] = None, api_key: Optional[str] = None, timeout: float = 10.0) -> Any:
    data = json.dumps(payload).encode("utf-8") if payload is not None else None
    req = urllib.request.Request(url, data=data, headers=_headers(api_key), method="POST" if data else "GET")
    with urllib.request.urlopen(req, timeout=timeout) as resp:
        return json.loads(resp.read().decode("utf-8", errors="replace"))


def try_json(url: str, api_key: Optional[str] = None, timeout: float = 5.0) -> Any:
    try:
        return http_json(url, api_key=api_key, timeout=timeout)
    except Exception:
        return None


def probe_server(base: str, api_key: Optional[str] = None) -> Dict[str, Any]:
    info: Dict[str, Any] = {"models": [], "engine": None, "n_ctx": None, "model_file": None}
    try:
        models = http_json(base + "/v1/models", api_key=api_key, timeout=10)
    except urllib.error.HTTPError as exc:
        raise ServerError("%s/v1/models answered HTTP %d. Is this an OpenAI-compatible server?" % (base, exc.code))
    except Exception as exc:
        raise ServerError(
            "No server answered at %s (%s). Start llama-server, Ollama (port 11434), LM Studio (port 1234), "
            "Basalt or Strata first, or pass --url." % (base, exc.__class__.__name__)
        )
    for m in (models or {}).get("data", []) or []:
        if isinstance(m, dict) and m.get("id"):
            info["models"].append(str(m["id"]))

    props = try_json(base + "/props", api_key)
    if isinstance(props, dict):
        build = props.get("build_info") or ""
        m = re.search(r"\bb(\d{3,6})\b", str(build))
        if m:
            info["engine"] = "llama.cpp b" + m.group(1)
        elif build:
            info["engine"] = "llama.cpp " + str(build).split("-")[0]
        gen = props.get("default_generation_settings") or {}
        n_ctx = gen.get("n_ctx") or props.get("n_ctx")
        if isinstance(n_ctx, int) and n_ctx > 0:
            info["n_ctx"] = n_ctx
        if props.get("model_path"):
            info["model_file"] = basename(props["model_path"])
    if not info["engine"]:
        ver = try_json(base + "/api/version", api_key)
        if isinstance(ver, dict) and ver.get("version"):
            info["engine"] = "Ollama " + str(ver["version"])
    if not info["engine"]:
        lms = try_json(base + "/api/v0/models", api_key)
        if isinstance(lms, dict) and "data" in lms:
            info["engine"] = "LM Studio"
    return info


def stream_chat(base: str, model: Optional[str], prompt: str, max_tokens: int, api_key: Optional[str],
                timeout: float, state: Dict[str, Any]) -> Dict[str, Any]:
    """Stream one chat completion. Returns client timings plus any usage/timings the server sends."""
    payload: Dict[str, Any] = {
        "messages": [{"role": "user", "content": prompt}],
        "max_tokens": max_tokens,
        "temperature": 0,
        "stream": True,
    }
    if model:
        payload["model"] = model
    if state.get("stream_options", True):
        payload["stream_options"] = {"include_usage": True}

    req = urllib.request.Request(base + "/v1/chat/completions", data=json.dumps(payload).encode("utf-8"),
                                 headers=dict(_headers(api_key), Accept="text/event-stream"), method="POST")
    t0 = time.perf_counter()
    try:
        resp = urllib.request.urlopen(req, timeout=timeout)
    except urllib.error.HTTPError as exc:
        if exc.code in (400, 422) and state.get("stream_options", True):
            state["stream_options"] = False
            return stream_chat(base, model, prompt, max_tokens, api_key, timeout, state)
        body = exc.read().decode("utf-8", errors="replace")[:300]
        raise ServerError("chat/completions answered HTTP %d: %s" % (exc.code, sanitize(body)))

    t_first: Optional[float] = None
    t_last: Optional[float] = None
    chunks = 0
    usage: Dict[str, Any] = {}
    timings: Dict[str, Any] = {}
    with resp:
        while True:
            raw = resp.readline()
            if not raw:
                break
            line = raw.decode("utf-8", errors="replace").strip()
            if not line.startswith("data:"):
                continue
            data = line[5:].strip()
            if data == "[DONE]":
                break
            try:
                obj = json.loads(data)
            except ValueError:
                continue
            if isinstance(obj.get("usage"), dict):
                usage = obj["usage"]
            if isinstance(obj.get("timings"), dict):
                timings = obj["timings"]
            for ch in obj.get("choices") or []:
                delta = ch.get("delta") or {}
                text = delta.get("content") or delta.get("reasoning_content") or delta.get("reasoning") or ""
                if text:
                    now = time.perf_counter()
                    if t_first is None:
                        t_first = now
                    t_last = now
                    chunks += 1
    t_end = time.perf_counter()
    if t_first is None:
        raise ServerError("The server streamed no tokens. Check --model and that the model is loaded.")
    return {
        "ttft_s": t_first - t0,
        "gen_s": (t_last or t_end) - t_first,
        "total_s": t_end - t0,
        "chunks": chunks,
        "prompt_tokens": usage.get("prompt_tokens"),
        "completion_tokens": usage.get("completion_tokens"),
        "timings": timings,
    }


def sample_metrics(s: Dict[str, Any]) -> Dict[str, Any]:
    """Turn one streamed sample into decode/prefill numbers, preferring server-reported timings."""
    t = s.get("timings") or {}
    out: Dict[str, Any] = {"ttft_s": s["ttft_s"], "decode_src": "client", "prefill_src": "client"}
    if t.get("predicted_per_second"):
        out["decode_tps"] = float(t["predicted_per_second"])
        out["decode_src"] = "server"
    else:
        n = s.get("completion_tokens") or s["chunks"]
        out["decode_tps"] = (n - 1) / s["gen_s"] if n and n > 1 and s["gen_s"] > 0 else None
        if not s.get("completion_tokens"):
            out["decode_src"] = "client, stream chunks"
    if t.get("prompt_per_second") and (t.get("prompt_n") or 0) > 0:
        out["prefill_tps"] = float(t["prompt_per_second"])
        out["prompt_tokens"] = int(t["prompt_n"])
        out["prefill_src"] = "server"
    else:
        pt = s.get("prompt_tokens")
        out["prompt_tokens"] = pt
        out["prefill_tps"] = pt / s["ttft_s"] if pt and s["ttft_s"] > 0 else None
        out["prefill_src"] = "client, prompt tokens / TTFT"
    out["completion_tokens"] = s.get("completion_tokens") or t.get("predicted_n") or s["chunks"]
    return out


def median_of(samples: List[Dict[str, Any]], key: str) -> Optional[float]:
    vals = [x[key] for x in samples if x.get(key) is not None]
    return statistics.median(vals) if vals else None


def run_bench(base: str, model: Optional[str], runs: int, max_tokens: int, api_key: Optional[str],
              timeout: float, sampler: VramSampler, log: Callable[[str], None]) -> Dict[str, Any]:
    state: Dict[str, Any] = {}
    log("Warmup request (loads the model if the server is lazy)...")
    stream_chat(base, model, "Say OK.", 8, api_key, timeout, state)
    sampler.start()
    results: Dict[str, Any] = {}
    try:
        for name, make in (("short", lambda: SHORT_PROMPT), ("medium", lambda: medium_prompt("%08x" % random.getrandbits(32)))):
            got = []
            for i in range(runs):
                m = sample_metrics(stream_chat(base, model, make(), max_tokens, api_key, timeout, state))
                got.append(m)
                log("  %-6s run %d/%d: decode %s tok/s, prefill %s tok/s, TTFT %.2f s" % (
                    name, i + 1, runs, fmt_num(m["decode_tps"]), fmt_num(m["prefill_tps"], 0), m["ttft_s"]))
            results[name] = {
                "decode_tps": median_of(got, "decode_tps"),
                "prefill_tps": median_of(got, "prefill_tps"),
                "ttft_s": median_of(got, "ttft_s"),
                "prompt_tokens": median_of(got, "prompt_tokens"),
                "completion_tokens": median_of(got, "completion_tokens"),
                "decode_src": got[-1]["decode_src"],
                "prefill_src": got[-1]["prefill_src"],
                "runs": len(got),
            }
    finally:
        sampler.stop()
    results["vram_peak_mib"] = sampler.peak
    results["vram_baseline_mib"] = sampler.baseline
    results["vram_samples"] = sampler.samples
    return results


# ---------------------------------------------------------------------------- receipt

def build_fields(hw: Dict[str, Any], srv: Dict[str, Any], res: Dict[str, Any], opts: Dict[str, Any]) -> Dict[str, str]:
    gpu = hw["gpu"]
    vram_mib = gpu.get("vram_mib")
    vram_txt = opts.get("vram") or ("%d GB VRAM (%s MiB)" % (round(vram_mib / 1024), fmt_num(vram_mib, 0)) if vram_mib else "unknown")
    if gpu.get("vendor") == "apple" and not opts.get("vram"):
        vram_txt = "%d GB unified memory" % round(vram_mib / 1024) if vram_mib else "unified memory"
    ram_txt = opts.get("ram") or ("%d GB" % hw["ram_gb"] if hw.get("ram_gb") else "unknown")
    s, m = res["short"], res["medium"]
    ctx = opts.get("context") or srv.get("n_ctx")
    model = opts.get("model_label") or "unknown"

    decode = "%s tok/s (short), %s tok/s (medium, ~%s token prompt). Median of %d runs each, %s timings." % (
        fmt_num(s["decode_tps"]), fmt_num(m["decode_tps"]), fmt_num(m["prompt_tokens"], 0), s["runs"], s["decode_src"])
    prefill = "%s tok/s on a %s token prompt, TTFT %.2f s (short prompt TTFT %.2f s). Source: %s." % (
        fmt_num(m["prefill_tps"], 0), fmt_num(m["prompt_tokens"], 0), m["ttft_s"] or 0, s["ttft_s"] or 0, m["prefill_src"])

    notes = []
    if res.get("vram_peak_mib") is not None:
        notes.append("Peak VRAM %s MiB during the runs (idle with model loaded: %s MiB, %d nvidia-smi samples). "
                     "This is whole-GPU usage, so close other GPU apps first." % (
                         fmt_num(res["vram_peak_mib"], 0), fmt_num(res.get("vram_baseline_mib"), 0), res.get("vram_samples", 0)))
    else:
        notes.append("Peak VRAM not sampled (nvidia-smi not found). Add it by hand from Task Manager, Activity Monitor or nvtop.")
    notes.append("Context window: %s." % ("{:,} tokens".format(int(ctx)) if str(ctx).isdigit() else (ctx or "not given (pass --context)")))
    notes.append("Measured with scripts/run_receipt.py v%s, %d max tokens per run, temperature 0." % (VERSION, opts.get("max_tokens", 0)))
    if opts.get("extra_notes"):
        notes.append(opts["extra_notes"])

    return {
        "gpu_model": opts.get("gpu") or gpu.get("name") or "unknown",
        "vram_gb": "%s / %s system RAM" % (vram_txt, ram_txt),
        "os_platform": opts.get("os_choice") or hw["os"].get("choice") or "",
        "os_label": hw["os"].get("label", ""),
        "engine_version": opts.get("engine") or srv.get("engine") or "unknown (pass --engine)",
        "model_quant": model,
        "exact_flags": opts.get("flags") or "not given (pass --flags with your exact server command)",
        "decode_speed": decode,
        "prefill_speed": prefill,
        "notes": " ".join(notes),
    }


FIELD_LABELS = [
    ("gpu_model", "GPU Model"),
    ("vram_gb", "VRAM (GB / MiB)"),
    ("os_platform", "Operating System"),
    ("engine_version", "Engine and Version / Build"),
    ("model_quant", "Model and Quant / File"),
    ("exact_flags", "Exact CLI Flags / Config"),
    ("decode_speed", "Decode Speed (tok/s)"),
    ("prefill_speed", "Prefill Speed (tok/s) or TTFT"),
    ("notes", "Notes, Catches, and Peak VRAM"),
]


def short_gpu(name: str) -> str:
    return re.sub(r"^(NVIDIA\s+)?(GeForce\s+)?", "", name or "").strip() or "GPU"


def make_title(f: Dict[str, str], vram_mib: Optional[int]) -> str:
    vram = "%d GB" % round(vram_mib / 1024) if vram_mib else ""
    model = f["model_quant"] if f["model_quant"] != "unknown" else "model"
    return "[Receipt] %s %s - %s %s" % (short_gpu(f["gpu_model"]), vram, f["engine_version"].split(" (pass")[0], model)


def make_body(f: Dict[str, str]) -> str:
    out = []
    for key, label in FIELD_LABELS:
        val = f[key]
        if key == "os_platform":
            val = f.get("os_label") or val
        if key == "exact_flags":
            val = "```bash\n" + val + "\n```"
        out.append("### " + label + "\n\n" + val + "\n")
    out.append("_Generated by `python scripts/run_receipt.py` from the ai-receipts repo._")
    return "\n".join(out)


def make_url(title: str, body: str, fields: Dict[str, str]) -> str:
    params = [("category", CATEGORY), ("title", title), ("body", body)]
    params += [(k, fields[k]) for k, _ in FIELD_LABELS if fields.get(k) and not (k == "os_platform" and fields[k] not in OS_CHOICES)]
    url = DISCUSSION_NEW + "?" + urllib.parse.urlencode(params, quote_via=urllib.parse.quote)
    if len(url) > MAX_URL_LEN:  # keep title + body, drop the per-field copies
        url = DISCUSSION_NEW + "?" + urllib.parse.urlencode(params[:3], quote_via=urllib.parse.quote)
    if len(url) > MAX_URL_LEN:
        url = DISCUSSION_NEW + "?" + urllib.parse.urlencode(
            [("category", CATEGORY), ("title", title), ("body", body[: MAX_URL_LEN // 3] + "\n\n(truncated, paste the rest from your terminal)")],
            quote_via=urllib.parse.quote)
    return url


def clip(text: str, n: int) -> str:
    return text if len(text) <= n else text[: n - 3] + "..."


def receipt_text(f: Dict[str, str], res: Dict[str, Any], when: str) -> str:
    w = 46

    def row(k: str, v: str) -> str:
        dots = max(2, w - len(k) - len(v) - 2)
        return k + " " + "." * dots + " " + v

    s, m = res["short"], res["medium"]
    lines = [
        "AI RECEIPTS / VIEWER GPU RECEIPT".center(w),
        when.center(w),
        "-" * w,
        row("GPU", short_gpu(f["gpu_model"])),
        row("MEMORY", f["vram_gb"].split(" / ")[0]),
        row("SYSTEM RAM", f["vram_gb"].split(" / ")[-1].replace(" system RAM", "")),
        row("OS", f.get("os_label") or f["os_platform"]),
        row("ENGINE", f["engine_version"].split(" (pass")[0]),
        row("MODEL", clip(f["model_quant"], w - len("MODEL") - 4)),
        "-" * w,
        row("DECODE short", fmt_num(s["decode_tps"]) + " tok/s"),
        row("DECODE medium", fmt_num(m["decode_tps"]) + " tok/s"),
        row("PREFILL medium", fmt_num(m["prefill_tps"], 0) + " tok/s"),
        row("PROMPT", fmt_num(m["prompt_tokens"], 0) + " tok"),
        row("TTFT medium", "%.2f s" % (m["ttft_s"] or 0)),
        row("PEAK VRAM", (fmt_num(res.get("vram_peak_mib"), 0) + " MiB") if res.get("vram_peak_mib") is not None else "not sampled"),
        "-" * w,
        row("RUNS", "%d per prompt, median" % s["runs"]),
        row("TIMINGS", s["decode_src"].split(",")[0]),
        "KEEP THIS RECEIPT. NO REFUNDS ON HYPE.".center(w),
    ]
    return "\n".join(lines)


def render_output(fields: Dict[str, str], res: Dict[str, Any], vram_mib: Optional[int]) -> Dict[str, str]:
    when = time.strftime("%Y-%m-%d %H:%M")
    title = make_title(fields, vram_mib)
    body = make_body(fields)
    url = make_url(title, body, fields)
    md = "\n".join([
        "## GPU receipt",
        "",
        "```text",
        receipt_text(fields, res, when),
        "```",
        "",
        "Exact flags:",
        "",
        "```bash",
        fields["exact_flags"],
        "```",
    ])
    return {"title": title, "body": body, "url": url, "markdown": md}


# ---------------------------------------------------------------------------- CLI

def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        description="Benchmark a local OpenAI-compatible server and print a pre-filled AI Receipts GPU receipt.",
        epilog="Defaults: llama-server 8080, Ollama 11434, LM Studio 1234. Run one GPU job at a time.")
    p.add_argument("--url", default="http://127.0.0.1:8080", help="Server base URL (default http://127.0.0.1:8080).")
    p.add_argument("--model", help="Model id to request. Default: the first id from /v1/models.")
    p.add_argument("--context", help="Context window the server was started with, e.g. 32768. Read from /props on llama.cpp.")
    p.add_argument("--flags", help="Your exact server command line, pasted into the receipt (home paths get stripped).")
    p.add_argument("--engine", help='Engine and build, e.g. "llama.cpp b12864" or "Basalt v0.6.2". Auto-detected on llama.cpp and Ollama.')
    p.add_argument("--gpu", help="Override the detected GPU name.")
    p.add_argument("--vram", help='Override the VRAM text, e.g. "12 GB (12,227 MiB)".')
    p.add_argument("--ram", help='Override the system RAM text, e.g. "32 GB DDR5".')
    p.add_argument("--notes", help="Extra notes for the receipt (spill, errors, fixes).")
    p.add_argument("--runs", type=int, default=3, help="Runs per prompt, median reported (default 3).")
    p.add_argument("--max-tokens", type=int, default=256, help="Tokens to generate per run (default 256).")
    p.add_argument("--timeout", type=float, default=900, help="Seconds to wait per request (default 900).")
    p.add_argument("--gpu-index", type=int, default=0, help="Which NVIDIA GPU to sample (default 0).")
    p.add_argument("--api-key", help="Bearer token if your server needs one. Never printed.")
    p.add_argument("--no-prompt", action="store_true", help="Never ask questions, even when something is not detected.")
    p.add_argument("--json", action="store_true", help="Also print the raw results as JSON.")
    p.add_argument("--open", action="store_true", help="Open the pre-filled Discussion in your browser.")
    p.add_argument("--self-test", action="store_true", help="Run against an in-process mock server. No network, no GPU needed.")
    return p


def main(argv: Optional[List[str]] = None) -> int:
    args = build_parser().parse_args(argv)
    if args.self_test:
        return self_test()
    if args.runs < 1 or args.max_tokens < 8:
        print("--runs must be at least 1 and --max-tokens at least 8.", file=sys.stderr)
        return 2

    log = lambda msg: print(msg, file=sys.stderr)  # noqa: E731
    base = norm_base(args.url)
    log("AI Receipts run_receipt.py v%s" % VERSION)
    log("Detecting hardware...")
    hw = detect_hardware(args.gpu_index)
    interactive = not args.no_prompt
    if not hw["gpu"]["name"] and not args.gpu:
        args.gpu = ask("GPU not detected. GPU model (e.g. RTX 4070, RX 7900 XTX): ", interactive) or None
    if not hw["gpu"]["vram_mib"] and not args.vram:
        args.vram = ask("VRAM (e.g. 12 GB): ", interactive) or None
    if hw["gpu"].get("count", 0) > 1:
        log("Found %d GPUs, sampling index %d (change with --gpu-index)." % (hw["gpu"]["count"], args.gpu_index))
    log("  GPU: %s / %s MiB / RAM %s GB / %s" % (hw["gpu"]["name"] or args.gpu or "unknown", fmt_num(hw["gpu"]["vram_mib"], 0),
                                                hw["ram_gb"] or "?", hw["os"]["label"]))

    log("Probing %s ..." % sanitize(base))
    try:
        srv = probe_server(base, args.api_key)
    except ServerError as exc:
        log("ERROR: " + str(exc))
        return 1
    model = args.model or (srv["models"][0] if srv["models"] else None)
    if not args.model and len(srv["models"]) > 1:
        log("  Server lists %d models, using %s (pick one with --model)." % (len(srv["models"]), basename(model or "")))
    log("  Engine: %s / model: %s / context: %s" % (args.engine or srv["engine"] or "unknown", basename(model or "default"),
                                                   args.context or srv["n_ctx"] or "unknown"))

    sampler = VramSampler(nvidia_used_reader(args.gpu_index) if hw["gpu"].get("vendor") == "nvidia" else None)
    try:
        res = run_bench(base, model, args.runs, args.max_tokens, args.api_key, args.timeout, sampler, log)
    except ServerError as exc:
        log("ERROR: " + str(exc))
        return 1
    except (urllib.error.URLError, OSError) as exc:
        log("ERROR: request failed (%s). Is the server still running?" % exc.__class__.__name__)
        return 1

    model_label = sanitize(srv.get("model_file") or basename(model or "")) or "unknown"
    opts = {
        "gpu": args.gpu, "vram": args.vram, "ram": args.ram, "engine": args.engine,
        "context": args.context, "flags": sanitize(args.flags) if args.flags else None,
        "model_label": model_label, "max_tokens": args.max_tokens,
        "extra_notes": sanitize(args.notes) if args.notes else None,
    }
    fields = build_fields(hw, srv, res, opts)
    out = render_output(fields, res, hw["gpu"].get("vram_mib"))

    print(out["markdown"])
    print("")
    print("Submit it (opens a pre-filled GitHub Discussion, review before posting):")
    print(out["url"])
    if args.json:
        print("")
        print(json.dumps({"fields": fields, "results": res, "title": out["title"]}, indent=2, default=str))
    if args.open:
        import webbrowser
        webbrowser.open(out["url"])
    return 0


# ---------------------------------------------------------------------------- self-test

def self_test() -> int:
    """End-to-end check against an in-process mock server bound to 127.0.0.1. No external network."""
    from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

    N_TOKENS, GAP, TTFT = 24, 0.01, 0.06
    MODE = {"name": "llamacpp"}

    class Mock(BaseHTTPRequestHandler):
        protocol_version = "HTTP/1.1"

        def log_message(self, *a: Any) -> None:  # silence
            pass

        def _json(self, code: int, obj: Any) -> None:
            data = json.dumps(obj).encode("utf-8")
            self.send_response(code)
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(data)))
            self.end_headers()
            self.wfile.write(data)

        def do_GET(self) -> None:
            if self.path == "/v1/models":
                self._json(200, {"object": "list", "data": [{"id": "C:\\" + _HOME + "\\alice\\models\\Mock-7B-Q4_K_M.gguf"}]})
            elif self.path == "/props" and MODE["name"] != "plain":
                self._json(200, {"build_info": "b12864-abc1234", "default_generation_settings": {"n_ctx": 32768},
                                 "model_path": "/ho" + "me/alice/models/Mock-7B-Q4_K_M.gguf"})
            else:
                self._json(404, {"error": "not found"})

        def do_POST(self) -> None:
            n = int(self.headers.get("Content-Length") or 0)
            req = json.loads(self.rfile.read(n).decode("utf-8") or "{}")
            if MODE["name"] == "strict" and "stream_options" in req:
                self._json(400, {"error": "unknown field stream_options"})
                return
            prompt = req["messages"][0]["content"]
            prompt_tokens = max(1, len(prompt) // 4)
            toks = min(N_TOKENS, int(req.get("max_tokens") or N_TOKENS))
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.send_header("Connection", "close")
            self.end_headers()
            time.sleep(TTFT)

            def send(obj: Any) -> None:
                self.wfile.write(("data: " + json.dumps(obj) + "\n\n").encode("utf-8"))
                self.wfile.flush()

            for i in range(toks):
                key = "reasoning_content" if i < 3 else "content"
                send({"choices": [{"index": 0, "delta": {key: "tok%d " % i}}]})
                time.sleep(GAP)
            final: Dict[str, Any] = {"choices": [{"index": 0, "delta": {}, "finish_reason": "length"}]}
            if MODE["name"] in ("llamacpp", "strict") and req.get("stream_options", {}).get("include_usage", MODE["name"] == "strict"):
                final["usage"] = {"prompt_tokens": prompt_tokens, "completion_tokens": toks}
            if MODE["name"] == "llamacpp":
                final["timings"] = {"prompt_n": prompt_tokens, "prompt_ms": 50.0, "prompt_per_second": 2000.0,
                                    "predicted_n": toks, "predicted_ms": 240.0, "predicted_per_second": 100.0}
            send(final)
            self.wfile.write(b"data: [DONE]\n\n")
            self.wfile.flush()
            self.close_connection = True

    srv = ThreadingHTTPServer(("127.0.0.1", 0), Mock)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    base = "http://127.0.0.1:%d" % srv.server_address[1]

    checks: List[str] = []
    fails: List[str] = []

    def check(name: str, cond: bool, detail: str = "") -> None:
        (checks if cond else fails).append(name + ("" if cond else " :: " + detail))

    fake_hw = {"gpu": {"name": "NVIDIA GeForce RTX 5070", "vram_mib": 12227, "vendor": "nvidia", "source": "mock", "count": 1},
               "ram_gb": 32, "os": {"label": "Windows 11 (build 26100)", "choice": "Windows 11"}}
    quiet = lambda msg: None  # noqa: E731

    try:
        # 1. real hardware detection must not crash on this machine
        try:
            real = detect_hardware()
            check("hardware detection runs", isinstance(real, dict) and "os" in real)
        except Exception as exc:  # pragma: no cover
            check("hardware detection runs", False, repr(exc))

        # 2. llama.cpp style server: server timings preferred, usage parsed, engine + ctx from /props
        info = probe_server(norm_base(base + "/v1/"))
        check("probe lists model", len(info["models"]) == 1, str(info))
        check("probe reads llama.cpp build", info["engine"] == "llama.cpp b12864", str(info["engine"]))
        check("probe reads n_ctx", info["n_ctx"] == 32768, str(info["n_ctx"]))
        check("model file is a basename", info["model_file"] == "Mock-7B-Q4_K_M.gguf", str(info["model_file"]))
        vals = iter([1200, 9800, 10050, 10043, 9900] + [9900] * 500)
        sampler = VramSampler(lambda: next(vals), interval=0.01)
        res = run_bench(base, info["models"][0], 2, 24, None, 30, sampler, quiet)
        check("server decode used", res["short"]["decode_src"] == "server" and abs(res["short"]["decode_tps"] - 100.0) < 1e-6, str(res["short"]))
        check("server prefill used", res["medium"]["prefill_src"] == "server" and abs(res["medium"]["prefill_tps"] - 2000.0) < 1e-6, str(res["medium"]))
        check("medium prompt is ~2K tokens", 1500 <= (res["medium"]["prompt_tokens"] or 0) <= 3000, str(res["medium"]["prompt_tokens"]))
        check("TTFT measured", 0.04 <= (res["short"]["ttft_s"] or 0) < 2.0, str(res["short"]["ttft_s"]))
        check("peak VRAM sampled", res["vram_peak_mib"] == 10050 and res["vram_baseline_mib"] == 1200, str(res["vram_peak_mib"]))

        opts = {"flags": sanitize("llama-server -m /" + _HOME + "/alice/models/Mock-7B-Q4_K_M.gguf -c 32768 --host " + "192." + "168.1.20"),
                "model_label": sanitize(info["model_file"]), "max_tokens": 24}
        fields = build_fields(fake_hw, info, res, opts)
        out = render_output(fields, res, 12227)
        check("flags sanitized", "<local-path>" in fields["exact_flags"] and "alice" not in fields["exact_flags"]
              and ("192." + "168") not in fields["exact_flags"], fields["exact_flags"])
        for _, label in FIELD_LABELS:
            check("body has '%s'" % label, ("### " + label) in out["body"], out["body"][:200])
        check("title follows template", out["title"].startswith("[Receipt] RTX 5070 12 GB - llama.cpp b12864"), out["title"])
        check("receipt block printed", "AI RECEIPTS / VIEWER GPU RECEIPT" in out["markdown"] and "100.0 tok/s" in out["markdown"], out["markdown"])

        parsed = urllib.parse.urlparse(out["url"])
        q = urllib.parse.parse_qs(parsed.query)
        check("url host and path", parsed.scheme == "https" and parsed.netloc == "github.com"
              and parsed.path == "/Ar5en1c/ai-receipts/discussions/new", out["url"][:80])
        check("url category", q.get("category") == [CATEGORY], str(q.get("category")))
        check("url title round-trips", q.get("title") == [out["title"]])
        check("url body round-trips", q.get("body") == [out["body"]])
        check("url prefills form fields", q.get("gpu_model") == [fields["gpu_model"]] and q.get("os_platform") == ["Windows 11"])
        check("url length under limit", len(out["url"]) <= MAX_URL_LEN, str(len(out["url"])))
        everything = out["markdown"] + out["url"] + out["body"]
        check("output is ASCII", all(ord(c) < 128 for c in everything))
        check("no em or en dashes", "\u2014" not in everything and "\u2013" not in everything)
        check("no private path in output", ("/" + _HOME + "/") not in everything and "alice" not in everything)

        long_fields = dict(fields, exact_flags="x" * 9000)
        long_out = render_output(long_fields, res, 12227)
        check("long receipts stay under URL limit", len(long_out["url"]) <= MAX_URL_LEN, str(len(long_out["url"])))

        # 3. plain OpenAI server: no usage, no timings, client clock from stream chunks
        MODE["name"] = "plain"
        info2 = probe_server(base)
        check("plain server has no engine guess", info2["engine"] is None, str(info2["engine"]))
        res2 = run_bench(base, None, 2, 24, None, 30, VramSampler(None), quiet)
        d = res2["short"]["decode_tps"] or 0
        check("client decode from chunks", res2["short"]["decode_src"].startswith("client") and 30 < d < 200, "%s %.1f" % (res2["short"]["decode_src"], d))
        check("no VRAM sampler means not sampled", res2["vram_peak_mib"] is None)
        f2 = build_fields({"gpu": {"name": None, "vram_mib": None, "vendor": None}, "ram_gb": None, "os": {"label": "Linux", "choice": "Linux"}},
                          info2, res2, {"model_label": "Mock", "max_tokens": 24})
        o2 = render_output(f2, res2, None)
        check("unknown hardware still renders", "unknown" in o2["body"] and "not sampled" in o2["markdown"])

        # 4. server that rejects stream_options: retried without it
        MODE["name"] = "strict"
        res3 = run_bench(base, None, 1, 24, None, 30, VramSampler(None), quiet)
        check("stream_options fallback", res3["short"]["decode_tps"] is not None, str(res3["short"]))

        # 5. unreachable server gives a clean error
        try:
            probe_server("http://127.0.0.1:9")
            check("dead server raises ServerError", False, "no error")
        except ServerError:
            check("dead server raises ServerError", True)
    finally:
        srv.shutdown()
        srv.server_close()

    for name in checks:
        print("ok   " + name)
    for name in fails:
        print("FAIL " + name)
    if fails:
        print("SELF-TEST FAIL: %d of %d checks failed" % (len(fails), len(checks) + len(fails)))
        return 1
    print("SELF-TEST PASS: %d checks, 0 failures (mock server on 127.0.0.1, no external network)" % len(checks))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

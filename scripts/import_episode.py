#!/usr/bin/env python3
"""Import, sanitize, render, and validate AI Receipts episodes."""

from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any

REPO_ROOT = Path(__file__).resolve().parent.parent
EPISODES_DIR = REPO_ROOT / "episodes"
DOCS_DIR = REPO_ROOT / "docs"
DEMOS_DIR = DOCS_DIR / "demos"
DATA_JSON = DOCS_DIR / "data" / "episodes.json"

import os

_HOME_WIN_RE = re.compile(r"[A-Za-z]:\\+" + "Us" + r"ers\\+", re.IGNORECASE)
_HOME_MAC_RE = re.compile(r"/" + "Us" + r"ers/")
_HOME_LINUX_RE = re.compile(r"/home/[a-z0-9._-]+", re.IGNORECASE)
_LAN_IP_RE = re.compile(r"\b10\.0\.0\.\d+\b|\b192\.168\.\d+\.\d+\b")

LEAK_PATTERNS = [
    ("win_home_path", _HOME_WIN_RE),
    ("mac_home_path", _HOME_MAC_RE),
    ("linux_home_path", _HOME_LINUX_RE),
    ("private_lan_ip", _LAN_IP_RE),
]
# Extra sensitive tokens can be supplied via AI_RECEIPTS_REDACT (comma-separated).
for _idx, _tok in enumerate(x.strip() for x in os.environ.get("AI_RECEIPTS_REDACT", "").split(",") if x.strip()):
    LEAK_PATTERNS.append((f"env_redact_{_idx}", re.compile(re.escape(_tok), re.IGNORECASE)))

TRACKER_SCRIPT_RE = re.compile(
    r"<script[^>]+(?:googletagmanager|google-analytics|gtag|plausible|umami|mixpanel|segment)[^>]*>.*?</script>",
    re.IGNORECASE | re.DOTALL,
)

# Leaderboard scores. docs/leaderboard.html ranks whatever is in each receipt's "results" list.
RESULT_JOBS = {"minilisp": 57, "sheet": 60, "bugfix": 12}
RESULT_TIERS = {"8gb", "12gb", "mac"}
RESULTS_REQUIRED_FROM = "2026-12-29"  # episodes from this date on must carry scores or say why not

DASH_RE = re.compile(r"[\u2013\u2014]")


def sanitize_text(text: str) -> str:
    """Strip personal paths, usernames, LAN IPs, and tracking scripts."""
    text = TRACKER_SCRIPT_RE.sub("", text)
    text = re.sub(r"[A-Za-z]:\\+" + "Us" + r"ers\\+[^\"'<>\s]+", "<local-path>", text, flags=re.IGNORECASE)
    text = re.sub(r"[A-Za-z]:/" + "Us" + r"ers/[^\"'<>\s]+", "<local-path>", text, flags=re.IGNORECASE)
    text = re.sub(r"/" + "Us" + r"ers/[^\"'<>\s]+", "<local-path>", text)
    text = re.sub(r"/home/[^\"'<>\s]+", "<local-path>", text)
    text = _LAN_IP_RE.sub("127.0.0.1", text)
    for _tok in (x.strip() for x in os.environ.get("AI_RECEIPTS_REDACT", "").split(",") if x.strip()):
        text = re.sub(rf"\b{re.escape(_tok)}\b", "tester", text, flags=re.IGNORECASE)
    return text


def sanitize_dashes(text: str) -> str:
    """Replace em/en dashes with plain ASCII punctuation."""
    return text.replace("\u2014", " - ").replace("\u2013", "-")


def copy_and_sanitize_html(src: Path, dst: Path) -> int:
    """Copy an HTML demo file to dst after sanitizing paths and trackers."""
    raw = src.read_text(encoding="utf-8", errors="replace")
    cleaned = sanitize_text(raw)
    dst.parent.mkdir(parents=True, exist_ok=True)
    dst.write_text(cleaned, encoding="utf-8")
    return len(cleaned.encode("utf-8"))


def render_episode_markdown(receipt: dict[str, Any]) -> str:
    """Render episodes/<slug>/README.md from a validated receipt dict."""
    slug = receipt["slug"]
    lines: list[str] = [
        f"# {receipt['title']}",
        "",
        f"- **Date:** {receipt.get('date', 'Unknown')}",
        f"- **Hardware:** {receipt.get('hardware', 'Unknown')}",
    ]
    if receipt.get("youtube_url"):
        label = "Watch on YouTube" if receipt.get("youtube_id") else "AI Receipts on YouTube"
        lines.append(f"- **Video:** [{label}]({receipt['youtube_url']})")
    if receipt.get("demos"):
        lines.append(
            f"- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-{slug})"
        )
    lines.extend(["", f"> {receipt.get('headline', receipt.get('summary', ''))}", ""])

    if receipt.get("summary"):
        lines.extend([receipt["summary"], ""])

    if receipt.get("claim"):
        lines.extend([f"**The claim we tested:** {receipt['claim']}", ""])

    if receipt.get("commands"):
        lines.extend(["## Exact Reproducible Commands", ""])
        for cmd in receipt["commands"]:
            lines.append(f"### {cmd['label']}")
            lines.append(f"- **Engine:** {cmd['engine']}")
            lines.append(f"- **Model:** `{cmd['model']}`")
            lines.extend(["", "```bash", cmd["command"], "```", ""])

    if receipt.get("scoreboard"):
        lines.extend(
            [
                "## Measured Speed & Fit Scoreboard",
                "",
                "| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |",
                "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |",
            ]
        )
        for row in receipt["scoreboard"]:
            lines.append(
                f"| {row['arm']} | {row['engine']} | {row['model']} | {row.get('short_tok_s', '-')} | "
                f"{row.get('tok_s_8k', '-')} | {row.get('tok_s_32k', '-')} | "
                f"{row.get('ttft_32k', '-')} | {row.get('vram', '-')} | {row.get('notes', '')} |"
            )
        lines.append("")

    for table in receipt.get("tables", []):
        lines.extend([f"## {table['title']}", ""])
        cols = table["columns"]
        lines.append("| " + " | ".join(cols) + " |")
        lines.append("| " + " | ".join(["---"] * len(cols)) + " |")
        for row in table["rows"]:
            lines.append("| " + " | ".join(str(cell) for cell in row) + " |")
        lines.append("")

    if receipt.get("catches_and_fixes"):
        lines.extend(["## Key Catches & Fixes", ""])
        for item in receipt["catches_and_fixes"]:
            lines.append(f"- **{item['title']}:** {item['detail']}")
        lines.append("")

    if receipt.get("demos"):
        lines.extend(
            [
                "## Playable HTML Builds",
                "",
                "| Build | Kind | Engine | Measured Result | File |",
                "| --- | --- | --- | --- | --- |",
            ]
        )
        for demo in receipt["demos"]:
            rel_demo = f"https://ar5en1c.github.io/ai-receipts/demos/{slug}/{demo['file']}"  # the live page: a link to the file in the repo shows code, not the game
            lines.append(
                f"| {demo['title']} | {demo['kind']} | {demo['engine']} | {demo['metrics']} | [{demo['file']}]({rel_demo}) |"
            )
        lines.append("")

    if receipt.get("sources"):
        lines.extend(["## Sources & Links", ""])
        for src in receipt["sources"]:
            lines.append(f"- [{src['label']}]({src['url']})")
        lines.append("")

    return "\n".join(lines)


def build_episodes_index() -> list[dict[str, Any]]:
    """Collect all episodes/*/receipt.json sorted newest-first into docs/data/episodes.json."""
    items: list[dict[str, Any]] = []
    for receipt_path in sorted(EPISODES_DIR.glob("*/receipt.json")):
        data = json.loads(receipt_path.read_text(encoding="utf-8"))
        items.append(data)
    items.sort(key=lambda x: (x.get("date", ""), x.get("slug", "")), reverse=True)
    DATA_JSON.parent.mkdir(parents=True, exist_ok=True)
    payload = {
        "channel": "@AIReceiptsShow",
        "channel_url": "https://www.youtube.com/@AIReceiptsShow",
        "episode_count": len(items),
        "demo_count": sum(len(ep.get("demos", [])) for ep in items),
        "episodes": items,
    }
    DATA_JSON.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    data_js = DATA_JSON.with_suffix(".js")
    data_js.write_text(f"window.__AI_RECEIPTS_DATA__ = {json.dumps(payload, indent=2)};\n", encoding="utf-8")
    return items


def ingest_pc_dir(pc_dir: Path, slug: str, youtube_url: str | None) -> Path:
    """Create a starter receipt.json from a raw PC episode directory."""
    results_md = pc_dir / "RESULTS.md"
    publish_json = pc_dir / "publish.json"

    title = slug.replace("-", " ").title()
    date_str = "2026-12-03"
    yt_id = None
    yt_url = youtube_url

    if publish_json.exists():
        pub = json.loads(publish_json.read_text(encoding="utf-8", errors="replace"))
        title = sanitize_dashes(pub.get("title") or pub.get("default_title") or title)
        yt_id = pub.get("video_id")
        if not yt_url and pub.get("url"):
            yt_url = pub["url"]

    summary = ""
    if results_md.exists():
        raw_md = sanitize_dashes(sanitize_text(results_md.read_text(encoding="utf-8", errors="replace")))
        for line in raw_md.splitlines():
            stripped = line.strip()
            if stripped and not stripped.startswith("#") and not stripped.startswith("**"):
                summary = stripped
                break

    demos: list[dict[str, str]] = []
    html_candidates: list[Path] = []
    if (pc_dir / "builds").exists():
        html_candidates.extend(sorted((pc_dir / "builds").glob("*.html")))
    if (pc_dir / "assets" / "builds").exists():
        html_candidates.extend(sorted((pc_dir / "assets" / "builds").glob("*/*.html")))

    for html_path in html_candidates:
        if html_path.stat().st_size <= 0:
            continue
        out_name = html_path.name
        if html_path.parent.name != "builds":
            out_name = f"{html_path.parent.name}_{html_path.name}"
        copy_and_sanitize_html(html_path, DEMOS_DIR / slug / out_name)
        demos.append(
            {
                "title": out_name.replace("_", " ").replace(".html", ""),
                "file": out_name,
                "kind": "Interactive Build",
                "engine": "Local LLM",
                "metrics": "Imported build",
                "notes": "Sanitized HTML build imported from episode folder.",
            }
        )

    receipt = {
        "slug": slug,
        "title": title,
        "short_title": title[:60],
        "date": date_str,
        "status": "published" if yt_id else "staged",
        "youtube_url": yt_url or "https://www.youtube.com/@AIReceiptsShow",
        "youtube_id": yt_id,
        "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), Windows 11",
        "tags": ["12GB VRAM", "RTX 5070"],
        "headline": summary or f"Measured receipts for {title}.",
        "summary": summary or f"Imported episode receipts for {slug}.",
        "claim": "",
        "best_decode_tok_s": None,
        "best_prefill_tok_s": None,
        "peak_vram_mib": None,
        "commands": [],
        "scoreboard": [],
        "tables": [],
        "catches_and_fixes": [],
        "sources": [],
        "demos": demos,
    }
    ep_dir = EPISODES_DIR / slug
    ep_dir.mkdir(parents=True, exist_ok=True)
    receipt_path = ep_dir / "receipt.json"
    receipt_path.write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    return receipt_path


def check_results(ep: dict[str, Any]) -> list[str]:
    """Check the scores the leaderboard reads, so a bad or missing one can't slip onto the page."""
    slug, errors = ep["slug"], []
    results = ep.get("results")
    if not results:
        if ep.get("status") == "published" and ep.get("date", "") >= RESULTS_REQUIRED_FROM and not ep.get("no_results_reason"):
            errors.append(f'{slug}: no "results" for the leaderboard. Add them, or set "no_results_reason".')
        return errors
    for n, r in enumerate(results):
        where = f"{slug} results[{n}]"
        missing = [k for k in ("job", "model", "setup", "tier", "runs") if not r.get(k)]
        if missing:
            errors.append(f"{where}: missing {', '.join(missing)}")
            continue
        if r["job"] not in RESULT_JOBS:
            errors.append(f"{where}: unknown job {r['job']!r}, use one of {sorted(RESULT_JOBS)}")
            continue
        if r["tier"] not in RESULT_TIERS:
            errors.append(f"{where}: unknown tier {r['tier']!r}, use one of {sorted(RESULT_TIERS)}")
        for run in r["runs"]:
            passed, of, minutes = run.get("passed"), run.get("of"), run.get("minutes")
            if of != RESULT_JOBS[r["job"]] or not isinstance(passed, int) or not 0 <= passed <= of:
                errors.append(f"{where}: bad score {passed!r} of {of!r}")
            if minutes is not None and not (isinstance(minutes, (int, float)) and minutes > 0):
                errors.append(f"{where}: bad minutes {minutes!r}")
    return errors


def run_checks() -> list[str]:
    """Validate JSON schemas, HTML demos, privacy leaks, and style rules."""
    errors: list[str] = []

    if not DATA_JSON.exists():
        errors.append(f"Missing {DATA_JSON}")
        return errors

    try:
        catalog = json.loads(DATA_JSON.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        errors.append(f"Invalid JSON in {DATA_JSON}: {exc}")
        return errors

    episodes = catalog.get("episodes", [])
    if not episodes:
        errors.append("episodes.json contains 0 episodes")

    receipt_slugs = {p.parent.name for p in EPISODES_DIR.glob("*/receipt.json")}
    catalog_slugs = {ep["slug"] for ep in episodes}
    if receipt_slugs != catalog_slugs:
        errors.append(f"Mismatch between receipt.json slugs {sorted(receipt_slugs)} and episodes.json {sorted(catalog_slugs)}")

    for ep in episodes:
        slug = ep["slug"]
        errors.extend(check_results(ep))
        readme_path = EPISODES_DIR / slug / "README.md"
        if not readme_path.exists():
            errors.append(f"Missing README.md for episode {slug}")
        commands = ep.get("commands", [])
        for row in ep.get("scoreboard", []):
            idx = row.get("command_index")
            if idx is not None and not (isinstance(idx, int) and 0 <= idx < len(commands)):
                errors.append(f"Bad command_index {idx!r} on scoreboard arm {row.get('arm')!r} in {slug}")
        for demo in ep.get("demos", []):
            demo_path = DEMOS_DIR / slug / demo["file"]
            if not demo_path.exists():
                errors.append(f"Missing demo HTML: {demo_path}")
                continue
            html = demo_path.read_text(encoding="utf-8", errors="replace")
            if len(html) < 200 or ("<html" not in html.lower() and "<script" not in html.lower()):
                errors.append(f"Suspicious or empty demo HTML: {demo_path}")

    for path in sorted(REPO_ROOT.rglob("*")):
        if not path.is_file() or ".git" in path.parts or "__pycache__" in path.parts or path.suffix == ".pyc":
            continue
        rel = path.relative_to(REPO_ROOT)
        text = path.read_text(encoding="utf-8", errors="replace")
        for label, pattern in LEAK_PATTERNS:
            if pattern.search(text):
                errors.append(f"Privacy leak ({label}) in {rel}")
        # Enforce zero em/en dashes in authored repo docs/scripts/hub (allow inside LLM-generated demo HTML).
        if not rel.as_posix().startswith("docs/demos/") and path.suffix in {".md", ".yml", ".yaml", ".py", ".json", ".html", ".js", ".css"}:
            if DASH_RE.search(text):
                errors.append(f"Em/en dash found in authored file {rel}")

    return errors


def main() -> int:
    parser = argparse.ArgumentParser(description="Import AI Receipts episodes and run repo checks.")
    parser.add_argument("--from-receipt", type=Path, help="Render README.md from an episode receipt.json and rebuild index.")
    parser.add_argument("--from-pc-dir", type=Path, help="Import a raw PC episode directory into episodes/<slug>/.")
    parser.add_argument("--slug", help="Episode slug when using --from-pc-dir.")
    parser.add_argument("--youtube-url", help="Optional YouTube URL override when using --from-pc-dir.")
    parser.add_argument("--demos-dir", type=Path, help="Optional directory of HTML demos to sanitize and copy.")
    parser.add_argument("--rebuild-all", action="store_true", help="Rebuild all episodes/*/README.md and docs/data/episodes.json.")
    parser.add_argument("--check", action="store_true", help="Validate JSON, HTML demos, and run leak audit.")
    args = parser.parse_args()

    if args.from_pc_dir:
        if not args.slug:
            parser.error("--slug is required with --from-pc-dir")
        receipt_path = ingest_pc_dir(args.from_pc_dir, args.slug, args.youtube_url)
        receipt = json.loads(receipt_path.read_text(encoding="utf-8"))
        (EPISODES_DIR / args.slug / "README.md").write_text(render_episode_markdown(receipt), encoding="utf-8")
        build_episodes_index()

    if args.from_receipt:
        receipt = json.loads(args.from_receipt.read_text(encoding="utf-8"))
        slug = receipt["slug"]
        if args.demos_dir and args.demos_dir.exists():
            for demo in receipt.get("demos", []):
                src = args.demos_dir / demo["file"]
                if src.exists():
                    copy_and_sanitize_html(src, DEMOS_DIR / slug / demo["file"])
        (EPISODES_DIR / slug / "README.md").write_text(render_episode_markdown(receipt), encoding="utf-8")
        build_episodes_index()

    if args.rebuild_all:
        for receipt_path in sorted(EPISODES_DIR.glob("*/receipt.json")):
            receipt = json.loads(receipt_path.read_text(encoding="utf-8"))
            readme_path = receipt_path.parent / "README.md"
            readme_path.write_text(render_episode_markdown(receipt), encoding="utf-8")
        items = build_episodes_index()
        print(f"Rebuilt {len(items)} episodes and updated {DATA_JSON.relative_to(REPO_ROOT)}")

    if args.check or args.rebuild_all or args.from_receipt or args.from_pc_dir:
        errors = run_checks()
        if errors:
            for err in errors:
                print(f"ERROR: {err}", file=sys.stderr)
            return 1
        print("CHECK PASS: 0 privacy leaks, 0 dash violations, all episodes/JSON/demos valid.")
        return 0

    parser.print_help()
    return 1


if __name__ == "__main__":
    raise SystemExit(main())

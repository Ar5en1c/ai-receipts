# Qwen4 35B on a 12 GB GPU: 8 Apps Tested, 2 Set Up From Zero

- **Date:** 2026-12-23
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11 (Linux apps in WSL2)
- **Video:** [Watch on YouTube](https://youtu.be/T95qu8sjOds)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-qwen4-35b-eight-apps-12gb)

> The same model on the same card, in eight apps: Basalt writes code at 241 tok/s, qwen4_fast at 200, Strata at 169 once it is set up. Four apps passed all 57 hidden tests twice, and the three fastest came out too close to call on 175 coding problems.

If Qwen4 35B feels slow on your PC, it may be the app. Six apps ran the full test, three rounds each, and the middle round is shown. LM Studio and Ollama were tested for speed only. For an RTX 50 card, start with Basalt. For another NVIDIA card, start with Strata and change its settings. AMD and Mac were not tested.

**The claim we tested:** If one app runs the same model that much faster, it must be giving you worse code.

## Exact Reproducible Commands

### Basalt 0.10 on Windows (RTX 50 cards), the setup from the video
- **Engine:** Basalt 0.10.0
- **Model:** `Qwen4-35B-A3B-NVFP4.basalt (34.4 GB, its own 4-bit pack)`

```bash
curl.exe -LO https://github.com/jesdga95/basalt/releases/download/v0.10.0/basalt-v0.10.0-windows-x64.zip
tar -xf basalt-v0.10.0-windows-x64.zip
cd basalt-v0.10.0-windows-x64
uv sync
curl.exe -LO https://developer.download.nvidia.com/compute/cuda/redist/libcublas/windows-x86_64/libcublas-windows-x86_64-13.10.0.20-archive.zip
tar -xf libcublas-windows-x86_64-13.10.0.20-archive.zip
copy libcublas*\bin\x64\cublas*.dll bin
.\bin\basalt.exe doctor
uv tool run --from huggingface-hub hf download jesdga/Qwen4-35B-A3B-Basalt Qwen4-35B-A3B-NVFP4.basalt --local-dir models
.\bin\basalt.exe serve --config basalt_config.json
```

### Basalt: save this as basalt_config.json (raise max-context for long files, tested up to 65536)
- **Engine:** Basalt 0.10.0
- **Model:** `Qwen4-35B-A3B-NVFP4.basalt`

```bash
{"version":2,"models":[{"model":"models/Qwen4-35B-A3B-NVFP4.basalt","alias":"qwen4","gpu":0,"kv":"int8","max-context":8192}],"server":{"port":8080}}
```

### Strata: add these two parts to strata-qwen4-35b-a3b-ud-iq4_xs.json (settings by @TarkDanielACC; keep every backslash doubled)
- **Engine:** Strata app 0.2.38, engine 0.1.89
- **Model:** `Unsloth UD-IQ4_XS (34.7 GB), picked in the app`

```bash
{"user_args": ["--pool-cores", "2,4,6,8,10,12,14", "--pool-workers", "7", "--host-core", "first", "--resident-experts", "--ram-keep-gib", "5", "--mtp-q4", "all", "--mtp-draft-vocab", "<your AppData Local folder>\\Programs\\Strata\\control\\data\\draft_vocab_en.bin", "--spec", "3", "--spec-min-p", "0.5", "--lookup-chain", "4", "--vram-reserve-mib", "1024", "--adapt-every", "2", "--adapt-swaps", "192", "--adapt-decay", "0.85"], "env": {"STRATA_ADAPT_SIGNAL": "copy", "STRATA_ADAPT_OVERLAP": "1", "STRATA_PIN_BY_NEED": "1", "STRATA_SM120_PERF": "1"}}
```

### qwen4_fast 0.4.1 on Linux
- **Engine:** qwen4_fast 0.4.1 (WSL2 Ubuntu 24.04)
- **Model:** `its own 3-bit pack + DFlash2 + engram IQ4_NL`

```bash
./qwen4_fast_iq --model qwen4_iq.q4iq --ple-gguf Qwen4-35B-A3B-ngram-IQ4_NL.gguf --dflash dflash2_q4.q4iq --expert-profile expert_profile_q4ep.bin --ple-io direct --max-seq 65536 --kv int8 --mode hybrid
```

### llama.cpp b13489, 64K context
- **Engine:** llama.cpp b13489 (Windows)
- **Model:** `Unsloth UD-IQ4_XS + engram IQ4_NL`

```bash
llama-server -m Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 65536 -ctk q8_0 -ctv q8_0 --parallel 1 --load-mode mmap --lazy-mode on -ngl 999 -cmoe --moe-cache-mib 7680 --cache-ram 0
```

### LM Studio 0.4.32: load settings
- **Engine:** LM Studio 0.4.32
- **Model:** `lmstudio-community Q4_K_M (37.0 GB), its own pick`

```bash
Context length 65536, GPU offload 41, max concurrent 1, MoE layers on CPU 41, expert cache 7168, speculative decoding MTP 1, KV cache Q8_0
```

### Ollama 0.40: the one setting that fixes the empty answer
- **Engine:** Ollama 0.40.25
- **Model:** `qwen4 (Q4_K_M, 36.1 GB), its own download`

```bash
Settings, Context length: drag from 4k to 64k
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Basalt 0.10 | Basalt 0.10.0 | its own 4-bit pack | 241 | - | - | 4.7 s to the first word (54,631-token prompt) | - | Middle of 3 rounds (204 to 296), writing 198. RTX 50 cards only. |
| qwen4_fast 0.4.1 (Linux) | qwen4_fast 0.4.1 | its own 3-bit pack | 200 | - | - | - | 11,224 MiB | Middle of 3 rounds (190 to 233), writing 165. Its Windows build did not start on this PC. |
| Strata, tuned | Strata 0.2.38 | Unsloth 4-bit UD-IQ4_XS | 169 | - | - | 10.0 s to the first word (54,631-token prompt) | 10,456 MiB | Middle of 3 rounds (163 to 178), writing 161. A clean install with these settings ran at 140 and 154. |
| Polystrata | Polystrata | Unsloth 4-bit UD-IQ4_XS | 143 | - | - | - | 10,677 MiB | Middle of 3 rounds (131 to 152), writing 129. Ran in Docker for the long test. Has its own Windows installer. |
| FLACT 0.1.0 (Linux) | FLACT 0.1.0 | its own mix, mostly 3-bit on this card | 128 | - | - | - | 11,242 MiB | Middle of 3 rounds (103 to 155), writing 104. Built from a 4-bit file. An older page here called it 4-bit, that was wrong. |
| llama.cpp b13489 | llama.cpp b13489 | Unsloth 4-bit UD-IQ4_XS | 82 | - | - | 92.8 s to the first word (54,631-token prompt) | 11,459 MiB | Middle of 3 rounds (78 to 90), writing 89. |

## As installed, then set up (code / writing, tokens per second, one session each)

| App | As installed | With our settings |
| --- | --- | --- |
| Basalt 0.10 | 237 / 201 | 241 / 198 |
| Polystrata, its Windows installer | 145 / 118 | 144 / 117 |
| Strata app | 88 / 66 (its Compact file) | 169 / 161 (UD-IQ4_XS and the settings on this page) |
| Ollama 0.40 | 45 / 39 | 81 / 86 |
| LM Studio 0.4.32 | 31 / 31 | 83 / 81 |
| qwen4_fast 0.4.1 on Windows | did not start on this PC | runs in Linux |

## The same 3-bit file in three apps (tokens per second, one session each)

| App | Code | Writing |
| --- | --- | --- |
| qwen4_fast | 203 | 163 |
| Polystrata | 175 | 156 |
| llama.cpp | 91 | 91 |

## The builds: minutes per page (middle of three rounds)

| App | Kart race | Coral reef | First tries with no errors |
| --- | --- | --- | --- |
| Basalt 0.10 | 1.9 | 0.7 | 5 of 6 |
| qwen4_fast 0.4.1 | 2.2 | 0.9 | 1 of 6 |
| Strata | 2.5 | 1.0 | 5 of 6 |
| Polystrata | 2.6 | 1.3 | 5 of 6 |
| llama.cpp | 5.3 | 2.0 | 5 of 6 |
| FLACT 0.1.0 | 8.3 | 1.9 | 3 of 6 |

## The hard job: write a small programming language, checked by 57 hidden tests (two rounds)

| App | Passed | Minutes |
| --- | --- | --- |
| Basalt 0.10 | 57 / 57 | 11.9 / 7.5 |
| qwen4_fast 0.4.1 | 57 / 57 | 14.0 / 7.9 |
| Strata | 57 / 57 | 21.3 / 13.5 |
| llama.cpp | 57 / 57 | 36.9 / 41.0 |
| FLACT 0.1.0 | 57 / 55 | 46.8 / 40.2 |
| Polystrata | best program 56, then out of room / 56 | 27.9 / 34.2 |

## 175 coding problems with hidden tests, one try each (the three fastest apps)

| App | Solved | Easy (43) | Medium (52) | Hard (80) | Ran out of room | Minutes |
| --- | --- | --- | --- | --- | --- | --- |
| Strata, 4-bit file | 108 | 41 | 40 | 27 | 58 | 161.8 |
| Basalt, own 4-bit pack | 99 | 41 | 38 | 20 | 57 | 117.7 |
| qwen4_fast, 3-bit file | 99 | 39 | 33 | 27 | 60 | 142.1 |

## Key Catches & Fixes

- **Ollama gives an empty answer at its default 4K context:** It thought for 82.9 seconds and returned nothing, with no error. At 64K the same prompt gave a working game.
- **Strata needs its settings changed:** 88 tok/s as installed, 169 with another file, the settings on this page and a smaller draft layer we made earlier. A clean install that builds its own draft layer ran at 140 and 154. The pool-cores are for an i7-14700KF, so use the fast cores of your own CPU.
- **Basalt needs one more NVIDIA file on Windows:** Its doctor command found that cuBLAS was missing. The commands on this page download it and copy it into the bin folder.
- **FLACT is not full 4-bit on a 12 GB card:** It starts from a 4-bit file, but on this card it runs most of the model at 3-bit. We called it 4-bit before, and that was our mistake.
- **No winner on the kart races:** All 18 karts were driven again with nobody on the keys. Six finished the race on the first try, spread over most of the apps.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Brick breaker (Basalt 0.10), the game from the first seconds of the video | 2D Game | Basalt 0.10 | 6.8 s | 1,708 tok | first try | [basalt_brick_breaker.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/basalt_brick_breaker.html) |
| Kart race (Basalt 0.10) | 3D Game | Basalt 0.10 | 1.92 min | 21,485 tok | 227.0 tok/s | first try | [basalt_kart.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/basalt_kart.html) |
| Kart race (qwen4_fast 0.4.1) | 3D Game | qwen4_fast 0.4.1 | 2.23 min | 30,317 tok | 1 fix | [qwen4_fast_kart.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/qwen4_fast_kart.html) |
| Kart race (Strata) | 3D Game | Strata | 2.46 min | 25,233 tok | 171.3 tok/s | first try | [strata_kart.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/strata_kart.html) |
| Kart race (Polystrata) | 3D Game | Polystrata | 2.58 min | 23,956 tok | 155.1 tok/s | first try | [polystrata_kart.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/polystrata_kart.html) |
| Kart race (llama.cpp b13489) | 3D Game | llama.cpp b13489 | 5.28 min | 25,387 tok | 80.4 tok/s | first try | [llamacpp_kart.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/llamacpp_kart.html) |
| Kart race (FLACT 0.1.0) | 3D Game | FLACT 0.1.0 | 8.29 min | 50,120 tok | 101.0 tok/s | first try | [flact_kart.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/flact_kart.html) |
| Coral reef (Basalt 0.10) | 3D Scene | Basalt 0.10 | 0.69 min | 10,055 tok | 246.0 tok/s | first try | [basalt_coral.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/basalt_coral.html) |
| Coral reef (qwen4_fast 0.4.1) | 3D Scene | qwen4_fast 0.4.1 | 0.92 min | 14,046 tok | 1 fix | [qwen4_fast_coral.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/qwen4_fast_coral.html) |
| Coral reef (Strata) | 3D Scene | Strata | 0.98 min | 10,156 tok | 173.1 tok/s | first try | [strata_coral.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/strata_coral.html) |
| Coral reef (Polystrata) | 3D Scene | Polystrata | 1.29 min | 12,992 tok | 169.1 tok/s | first try | [polystrata_coral.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/polystrata_coral.html) |
| Coral reef (llama.cpp b13489) | 3D Scene | llama.cpp b13489 | 2.01 min | 9,717 tok | 81.0 tok/s | first try | [llamacpp_coral.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/llamacpp_coral.html) |
| Coral reef (FLACT 0.1.0) | 3D Scene | FLACT 0.1.0 | 1.90 min | 13,769 tok | 121.5 tok/s | first try | [flact_coral.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-eight-apps-12gb/flact_coral.html) |

## Sources & Links

- [The video](https://youtu.be/T95qu8sjOds)
- [Basalt](https://github.com/jesdga95/basalt)
- [Strata releases](https://github.com/Niko1221/Strata/releases)
- [qwen4_fast](https://github.com/chenwainuo/qwen4_fast)
- [Polystrata](https://github.com/simplexai-labs/PolyStrata)
- [FLACT](https://github.com/fashffffffff/flact)
- [llama.cpp](https://github.com/ggml-org/llama.cpp)
- [Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Our earlier test: Strata vs llama.cpp on one file](https://youtu.be/oGmrIOjkVwA)

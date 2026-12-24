# Qwen4 35B-A3B on 12 GB: Strata vs llama.cpp on the Same File

- **Date:** 2026-12-05
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM, Blackwell sm_120), 32 GB DDR5 RAM, Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/oGmrIOjkVwA)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-qwen4-35b-a3b-12gb)

> Same Qwen4 35B-A3B 4-bit file, same 12 GB RTX 5070: Strata writes code at 132.5 tok/s against 75.9 on llama.cpp (1.75x), with the same 14/16 on our checked questions.

Two videos on one model. Video 1 tuned llama.cpp until Qwen4 35B-A3B ran well on a 12 GB card and had it build a kart racer, a coral reef observatory and a coffee sales dashboard. Video 2 loaded the exact same Unsloth UD-IQ4_XS file in Strata, raced the two engines on speed, accuracy and the same builds, and tried the 2-bit file fully on the GPU.

**The claim we tested:** On the same 12 GB card and the same 4-bit Qwen4 file, Strata is much faster than llama.cpp without costing accuracy.

## Exact Reproducible Commands

### llama.cpp b12973, UD-IQ4_XS, 8 GiB MoE cache, 32K (Video 1 best config)
- **Engine:** llama.cpp b12973 (CUDA 13.5, Windows)
- **Model:** `Qwen4-35B-A3B-UD-IQ4_XS + engram IQ4_NL`

```bash
llama-server -m Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 32768 -ctk q8_0 -ctv q8_0 --parallel 1 --metrics --load-mode mmap --lazy-mode on -ngl 999 -cmoe --moe-cache-mib 8192
```

### Strata qwen4-opt a8f45982, UD-IQ4_XS, MTP, int8 KV, 32K
- **Engine:** Strata qwen4-opt a8f45982 (engine 0.1.73, Docker on WSL2, no network)
- **Model:** `Qwen4-35B-A3B-UD-IQ4_XS (40-layer trunk view of the same file) + engram IQ4_NL`

```bash
strata --pack pack-trunk40 --native Qwen4-35B-A3B-UD-IQ4_XS-trunk40.gguf --ple-gguf Qwen4-35B-A3B-engram-IQ4_NL.gguf --ple-io direct --kv int8 --max-context 32768 --expert-profile expert-profile-40x256.bin --expert-cache auto --resident-experts --prefill 512 --conversation-cache-mib 1024 --mtp MTP/rt-q4_0-dvocab --mtp-hnorm stream --mtp-q4 all --spec 4 --spec-min-p 0.35
```

### llama.cpp b12973, UD-IQ2_XXS fully on the GPU, q4_0 KV, 32K (bonus)
- **Engine:** llama.cpp b12973 (CUDA 13.5, Windows)
- **Model:** `Qwen4-35B-A3B-UD-IQ2_XXS + engram IQ4_NL`

```bash
llama-server -m Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 32768 -ctk q4_0 -ctv q4_0 --parallel 1 --metrics --load-mode mmap --lazy-mode on -ngl 999 -ub 256
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Strata + MTP (UD-IQ4_XS) | Strata qwen4-opt a8f45982 | UD-IQ4_XS + engram | 132.5 | - | 121.3 (after a 30K prompt) | 1,510.8 tok/s pp (30K prompt) | 11,035 MiB | Warm code median of 3 sessions (120.0 to 135.9), prose 132.8. 1.75x llama.cpp on code, 3.2x on the 30K prompt read |
| llama.cpp 8 GiB MoE cache (UD-IQ4_XS) | llama.cpp b12973 | UD-IQ4_XS + engram | 75.9 | - | 64.3 (after a 30K prompt) | 474.9 tok/s pp (30K prompt) | 11,763 MiB | Video 1 best config. Warm code median of 3 sessions (74.8 to 77.2), prose 86.3. No spill into shared GPU memory |
| llama.cpp fully on GPU (UD-IQ2_XXS) | llama.cpp b12973 | UD-IQ2_XXS + engram | 117.0 | - | - | 2,378.3 tok/s pp (30K prompt) | 11,813 MiB | 2-bit file, a different quant from the rows above. Warm code median of 3 sessions (115.9 to 117.5), prose 116.5, 89.3 tok/s after a 30K prompt |

## Speed at a 32K Window (medians of 3 server sessions, thinking off, 512 tokens, seed 7)

| Engine / setup | Warm code tok/s (range) | Warm prose tok/s | First request code | 30K prompt read tok/s | Decode after 30K | Peak VRAM |
| --- | --- | --- | --- | --- | --- | --- |
| llama.cpp, UD-IQ4_XS, -cmoe --moe-cache-mib 8192, q8_0 KV | 75.9 (74.8 to 77.2) | 86.3 | 52.7 | 474.9 | 64.3 | 11,763 MiB |
| Strata, UD-IQ4_XS, MTP, int8 KV | 132.5 (120.0 to 135.9) | 132.8 | 106.3 | 1,510.8 | 121.3 | 11,035 MiB |
| llama.cpp, UD-IQ2_XXS fully on GPU, q4_0 KV, -ub 256 | 117.0 (115.9 to 117.5) | 116.5 | 113.9 | 2,378.3 | 89.3 | 11,813 MiB |

## 16 Checked Questions (thinking high, keys computed by Python, two draws each)

| Arm | Seed 17 | Seed 18 | Missed |
| --- | --- | --- | --- |
| llama.cpp UD-IQ4_XS, cache 7680, 64K | 14/16 | 14/16 | s17: crc_xor, logic_knights; s18: crc_xor, fp16_decode |
| Strata UD-IQ4_XS, MTP, 64K | 14/16 | 14/16 | s17: crc_xor, logic_knights; s18: crc_xor, seating_order |
| llama.cpp UD-IQ2_XXS fully on GPU, 32K | 13/16 | 15/16 | s17: crc_xor, fp16_decode, combinatorics; s18: crc_xor |

## Live Builds (thinking high, card sampling, same prompt files)

| Build | Engine | Runs | Worked first try | Minutes per run | Tokens out | Decode tok/s |
| --- | --- | --- | --- | --- | --- | --- |
| Kart racer | Strata + MTP | 3 | 3 of 3 | 2.87 / 3.63 / 3.04 | 22,980 / 29,113 / 24,936 | 133.9 / 133.7 / 136.6 |
| Kart racer, one follow-up on run 1 | Strata + MTP | 1 | lap counter and lighting fixed | 1.21 | 10,317 | 161.5 |
| Kart racer | llama.cpp (Video 1) | 1 | needed 1 fix (our harness fault, see catches) | 9.67 total (6.09 + 3.58) |  | 68.2 / 63.1 |
| Coral reef observatory | Strata + MTP | 2 | 2 of 2 | 0.83 / 1.01 | 6,694 / 8,190 | 136.4 / 135.2 |
| Coral reef observatory | llama.cpp (Video 1) | 1 | needed 1 fix (ReferenceError) | 3.79 total | 8,748 + 5,671 | 68.8 / 64.9 |
| Coffee sales dashboard | llama.cpp (Video 1) | 1 | yes, tiles and bars agree within $1 | 2.82 | 11,408 | 68.3 |

## Video 1: Loading Qwen4 UD-IQ4_XS on llama.cpp b12973 (32K window, q8_0 KV, one run each)

| Setup | Code tok/s | Prose tok/s | Peak VRAM | Note |
| --- | --- | --- | --- | --- |
| --fit on | 8.8 | 8.8 |  | 8.5 GB spilled to shared memory, GPU at 100% |
| -cmoe (all experts in RAM) | 48.8 | 48.2 | 3.6 GB |  |
| --n-cpu-moe 26 | 60.6 | 60.4 | 9.1 GB |  |
| -cmoe --moe-cache-mib 4096 | 46.9 | 65.7 | 7.7 GB |  |
| -cmoe --moe-cache-mib 6144 | 62.3 | 73.8 | 9.8 GB |  |
| -cmoe --moe-cache-mib 8192, engram on SSD | 72.5 | 82.8 | 11.6 GB | best at 32K in Video 1 |
| same + MTP depth 2 | 39.6 | 58.1 |  | spilled 842 MiB |
| UD-IQ2_XXS, cache 8192 | 97.2 | 98.9 | 11.2 GB | RAM 23.8 GB |

## Video 1: Real Work Checks (llama.cpp, UD-IQ4_XS)

| Test | Result | Detail |
| --- | --- | --- |
| Tool calls | 4/4 | 20.2 s |
| Bug fix | 6/6 unit tests | original code passed 2/6; 12.8 s |
| Strict JSON | 7/7 fields | 5.1 s |
| Server log, 44,380 tokens | 3/3 | 131.9 s, prefill 455.8 tok/s |
| Hallucination traps | 4/4 honest | answers kept verbatim |
| Vision (mmproj BF16) | 10/10 | chart, settings screenshot, receipt |
| Needles at 128K (130,088 tokens) | 3/3 | 21.6 tok/s decode, 9,146 MiB, no spill |
| MiniLisp interpreter, 6 stages | 57/57 | 8 tries, 42.4 min, 153,224 output tokens |

## Key Catches & Fixes

- **llama.cpp --fit on is the worst way to load Qwen4 on 12 GB: use -cmoe --moe-cache-mib 8192:** With the engram's -ot override set, fit gives up, everything lands on the GPU and 8.5 GB spills into shared memory (8.8 tok/s). Keeping experts in RAM with an 8 GiB GPU expert cache gave 72.5 code / 82.8 prose tok/s at 32K in Video 1.
- **MTP cost speed on llama.cpp when the VRAM went to the expert cache:** MTP depth 2 on top of the 8 GiB cache spilled 842 MiB and dropped code to 39.6 tok/s. Strata's MTP path did not have this problem on the same card.
- **Why Strata is faster: a cache miss costs it far less:** llama.cpp keeps 49% of the 10,240 experts on the GPU and hits 96 to 98% once warm, but uploads every miss over PCIe (8.3 to 20.6 MiB per token). Strata keeps 37% on the GPU and hits 87 to 95%, yet computes most misses on the CPU from page-locked RAM; only 0.1 to 4.7% of routed experts cross PCIe.
- **Our harness, not the model, caused the llama.cpp kart fix round:** The first kart page had a real TypeError, but our in-harness probe wrote no result, so the fix prompt only said the page does not load. The model fixed it anyway on round 2 (9.67 min total). The harness now retries the probe 3 times and never blames the page for a probe failure.
- **One plain follow-up fixed the Strata kart in 1.21 minutes:** After run 1, one user-style message named the lap counter jumping to lap 2 and the dark scene, with no code hints. Strata returned a brighter scene that starts at lap 1 of 3: 1.21 min and 10,317 tokens, 4.08 min in total against 9.67 for the llama.cpp kart with its fix round.
- **Engram on SSD is free speed: loads in 5.5 s instead of 42 s:** Same warm decode speed with the engram file on SSD as in RAM, and the server comes up in 5.5 s instead of 42 s (Video 1).

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Kart Racer 3D (Strata run 1) | 3D Game | Strata + MTP | 2.87 min | 22,980 tok | 133.9 tok/s | first try | [strata_kart_r1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/strata_kart_r1.html) |
| Kart Racer 3D (Strata run 1 + follow-up) | 3D Game | Strata + MTP | +1.21 min | 10,317 tok | 161.5 tok/s | 1 follow-up | [strata_kart_r1_followup.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/strata_kart_r1_followup.html) |
| Kart Racer 3D (Strata run 2) | 3D Game | Strata + MTP | 3.63 min | 29,113 tok | 133.7 tok/s | first try | [strata_kart_r2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/strata_kart_r2.html) |
| Kart Racer 3D (Strata run 3) | 3D Game | Strata + MTP | 3.04 min | 24,936 tok | 136.6 tok/s | first try | [strata_kart_r3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/strata_kart_r3.html) |
| Kart Racer 3D (llama.cpp after 1 fix) | 3D Game | llama.cpp b12973 | 9.67 min | 2 tries | 68.2 tok/s, fix 63.1 | 0 errors | [llamacpp_kart_fix1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/llamacpp_kart_fix1.html) |
| Coral Reef Observatory (Strata run 1) | 3D Scene | Strata + MTP | 0.83 min | 6,694 tok | 136.4 tok/s | first try | [strata_coral_r1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/strata_coral_r1.html) |
| Coral Reef Observatory (Strata run 2) | 3D Scene | Strata + MTP | 1.01 min | 8,190 tok | 135.2 tok/s | first try | [strata_coral_r2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/strata_coral_r2.html) |
| Coral Reef Observatory (llama.cpp after 1 fix) | 3D Scene | llama.cpp b12973 | 3.79 min | 14,419 tok | 68.8 tok/s, fix 64.9 | 0 errors | [llamacpp_coral_fix1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/llamacpp_coral_fix1.html) |
| Coffee Sales Dashboard (llama.cpp first try) | Interactive Web | llama.cpp b12973 | 2.82 min | 11,408 tok | 68.3 tok/s | first try | [llamacpp_coffee_dashboard.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-a3b-12gb/llamacpp_coffee_dashboard.html) |

## Sources & Links

- [Video 2: Strata vs llama.cpp on the same Qwen4 file](https://youtu.be/oGmrIOjkVwA)
- [Video 1: Qwen4 35B-A3B first look on 12 GB](https://youtu.be/2yc9M6u6dXM)
- [Qwen4-35B-A3B model card](https://huggingface.co/Qwen/Qwen4-35B-A3B)
- [Unsloth Qwen4-35B-A3B GGUF (UD-IQ4_XS, UD-IQ2_XXS, engram)](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF)
- [Strata](https://github.com/alesha-pro/Strata)
- [llama.cpp](https://github.com/ggml-org/llama.cpp)
- [llama.cpp PR #33612 (open, not tested here)](https://github.com/ggml-org/llama.cpp/pull/33612)

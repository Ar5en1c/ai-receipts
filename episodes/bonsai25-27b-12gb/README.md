# Ternary Bonsai 2.5 27B on 12 GB (6.23 GB File, MTP 1.68x Speedup, Driven Karts)

- **Date:** 2026-11-25
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB, i7-14700KF, 32 GB DDR5, Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/dr2iaJgpcEk)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-bonsai25-27b-12gb)

> 119.1 tok/s at 8K and 98.0 tok/s at 32K (1.53x to 1.68x MTP speedup) in 10.08 GB VRAM, plus 21/21 Claude Code unit tests.

Standalone RTX 5070 12 GB test of PrismML Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf (6.23 GB) on prism-b12178-03ec600 vs stock llama.cpp b12530, including Claude Code, 4-slot swarm, and driven 3D kart pages.

**The claim we tested:** A ternary 27B model packed into a 6.23 GB file runs fast on 12 GB and still writes working code.

## Exact Reproducible Commands

### PrismML Fork prism-b12178 + MTP Draft Head (64K, f16/q8 KV)
- **Engine:** PrismML llama.cpp fork (prism-b12178-03ec600, CUDA 13.3)
- **Model:** `Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf (6.23 GB)`

```bash
llama-server -m Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf --host 127.0.0.1 --port 8091 --jinja -ngl 99 -fa on -c 65536 -np 1 --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 --spec-type draft-mtp --spec-draft-n-min 0 --spec-draft-n-max 3 --spec-draft-p-min 0.1
```

### Stock llama.cpp b12530 + Q2_0 (Reference)
- **Engine:** llama.cpp b12530
- **Model:** `Ternary-Bonsai-2.5-27B-Q2_0.gguf (7.67 GB)`

```bash
llama-server -m Ternary-Bonsai-2.5-27B-Q2_0.gguf --jinja -ngl 99 -fa on -c 65536 -np 1 --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| PrismML Fork + MTP on (40K f16 KV) | prism-b12178 | PTQ1_0-mtp (6.23 GB) | 117.0 | 119.1 | 98.0 | 1,181 tok/s pp | 10,077 MiB | 1.53x-1.68x MTP speedup (268 MiB shared); 134.0 code card, 100.3 build card |
| PrismML Fork, MTP off (40K f16 KV) | prism-b12178 | PTQ1_0-mtp (6.23 GB) | 76.4 | 70.7 | 58.7 | 1,240 tok/s pp | 9,102 MiB | 160 MiB shared GPU memory; faster short prefill than MTP on (391 vs 248 tok/s) |
| PrismML Fork, MTP off (40K Q8 KV) | prism-b12178 | PTQ1_0-mtp (6.23 GB) | 71.1 | 71.8 | 61.1 | - | - | 1.28x-1.44x faster than stock llama.cpp Q2_0; 160 MiB shared |
| Stock llama.cpp b12530 (40K Q8 KV) | llama.cpp b12530 | Q2_0 (7.67 GB) | 55.7 | 52.7 | 42.5 | - | - | 224 MiB shared; 1.4 GB larger file than PTQ1_0 |

## 4-Slot Swarm Throughput (196,608 Shared Window = 48K/slot, 4-bit KV, Medium Effort)

| Slots | MTP On (agg / per-slot tok/s) | MTP Off (agg / per-slot tok/s) |
| --- | --- | --- |
| 1 | 156.8 / 168.5 | 79.3 / 81.3 |
| 2 | 154.1 / 85.1 | 137.4 / 72.2 |
| 4 | 214.0 / 64.2 | 221.4 / 60.0 |
| 8 | INVALID (24.1 / 3.5, 2,676 MiB shared spill) | 225.0 / 30.7 |

## Claude Code & Driven 3D Builds

| Task | Result | Wall Time / Notes |
| --- | --- | --- |
| Claude Code todo (empty sandbox) | 21/21 unittest PASS | 2.3 min (Write 2, Bash 3) |
| Claude Code fixbug (shop.py) | 8/8 unittest PASS | 1.0 min |
| Cherry Island 3D (default) | Works 1-shot | 5.8 min, 42,207 tok, Judge 11/12 |
| Pagoda Island 3D (default) | Works 1-shot | 8.4 min, 58,862 tok, Judge 6/12 |
| Kart 3D (1 chat, medium, 1 fix) | Drives 94-130 km/h | 8.0 min, 53,835 tok, Judge 9/12 |
| Kart 3D (Best of 4, a3) | Drives up to 130 km/h | 14.9 min all 4 (a3 Judge 7/12) |

## Key Catches & Fixes

- **Chat-page get_datetime stall:** After long thinking in Llama Chat, the model occasionally emitted a get_datetime tool call and paused waiting for user Allow once / Deny. Clicking Allow ran the tool but left the chat idle until the user sent the next message.
- **MTP slows short prefill and spills at 8 slots / 64K f16 KV:** MTP draft head reduced short prefill (248 vs 391 tok/s) and spilled at 64K f16 KV (380 MiB shared) or 8 parallel slots (2,676 MiB shared). Use 4-bit or 8-bit KV for 64K+ windows.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Cherry Blossom Sky Island 3D (1-Shot) | 3D Scene | PrismML prism-b12178 | 5.8 min | 42,207 tok | Judge 11/12 | 0 errors | [bonsai_cherry_try.html](https://ar5en1c.github.io/ai-receipts/demos/bonsai25-27b-12gb/bonsai_cherry_try.html) |
| Pagoda Sky Island 3D (1-Shot) | 3D Scene | PrismML prism-b12178 | 8.4 min | 58,862 tok | Judge 6/12 | 0 errors | [bonsai_pagoda_try.html](https://ar5en1c.github.io/ai-receipts/demos/bonsai25-27b-12gb/bonsai_pagoda_try.html) |
| Harbor Cup 3D Kart (One Chat Medium, Fixed) | 3D Game | PrismML prism-b12178 (MTP on) | 8.0 min | 53,835 tok | Judge 9/12 | 94-130 km/h | [bonsai_kart_single_fix.html](https://ar5en1c.github.io/ai-receipts/demos/bonsai25-27b-12gb/bonsai_kart_single_fix.html) |
| Harbor Cup 3D Kart (Best-of-4 Attempt 3) | 3D Game | PrismML prism-b12178 (4-slot swarm) | 14.9 min (4 at once) | Judge 7/12 | up to 130 km/h | [bonsai_kart_bestof4_a3.html](https://ar5en1c.github.io/ai-receipts/demos/bonsai25-27b-12gb/bonsai_kart_bestof4_a3.html) |

## Sources & Links

- [Ternary-Bonsai-2.5-27B-GGUF](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF)
- [PrismML llama.cpp release (prism-b12178-03ec600)](https://github.com/PrismML-Eng/llama.cpp/releases/tag/prism-b12178-03ec600)
- [Bonsai-demo repo](https://github.com/PrismML-Eng/Bonsai-demo)
- [3-Way Follow-up Video (Inkling vs Bonsai vs Saluki)](https://youtu.be/dr2iaJgpcEk)

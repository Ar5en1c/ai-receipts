# Caveling 2 Mini 3-Bit Surgical Graft on 12 GB (50.8 Min Faster on MiniLisp)

- **Date:** 2026-12-01
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB RAM, Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/BmXTF40eCSE)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-caveling-2-mini-12gb)

> Half the thinking tokens (41-70% reduction), 57/57 on MiniLisp 50.8 min faster, and 6/6 solvable ARC logic at full 128K context on 12 GB.

Head-to-head test of jimbothigpen's 10.87 GB 168-layer Caveling-GSQ-RCO-IQ3_XXS-attnQ8_0 surgical GGUF splice against ISTA 3.5-bit IQ3_S on mainline llama.cpp b12864 at 128K context.

**The claim we tested:** Grafting 168 higher-precision attention tensors onto 3-bit Inkling 2 Mini cuts its thinking tokens without costing correctness.

## Exact Reproducible Commands

### Caveling 2 Mini IQ3_XXS-attnQ8_0 (128K, Loop Layers on GPU)
- **Engine:** llama.cpp b12864 (CUDA 13.5, inkling2_loop)
- **Model:** `Inkling-2-Mini-Caveling-GSQ-RCO-IQ3_XXS-attnQ8_0.gguf (10.87 GB)`

```bash
llama-server -m Inkling-2-Mini-Caveling-GSQ-RCO-IQ3_XXS-attnQ8_0.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 131072 -ub 256 -ot "blk\.([0-5]|1[89]|2[0-3])\.ffn_.*_exps\.weight=CPU"
```

### Baseline ISTA 3.5-bit IQ3_S (128K, Identical Flags)
- **Engine:** llama.cpp b12864 (CUDA 13.5, inkling2_loop)
- **Model:** `Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (11.43 GB)`

```bash
llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 131072 -ub 256 -ot "blk\.([0-5]|1[89]|2[0-3])\.ffn_.*_exps\.weight=CPU"
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Caveling IQ3_XXS-attnQ8_0 | llama.cpp b12864 | 10.87 GB (168 Q8_0/BF16 attn) | 53.28 | 51.17 | 47.57 | 539.4 tok/s pp | 9,790 MiB | 128K clean (2,220 MiB free); 57/57 MiniLisp in 72.2 min (-41.7% tok) |
| ISTA GSQ-RCO IQ3_S | llama.cpp b12864 | 11.43 GB (base attn) | 54.52 | 52.77 | 49.48 | 506.7 tok/s pp | 9,510 MiB | 128K clean (1,948 MiB free); 57/57 MiniLisp in 123.0 min; richer 3D Pagoda visuals |

## Real-World Task Comparison (Same 128K Window, Same Engine)

| Benchmark | ISTA 3.5-bit Baseline | Caveling IQ3_XXS-attnQ8_0 | Delta |
| --- | --- | --- | --- |
| Pagoda Sky Island 3D | 8.7 min (14,407 think tok) | 4.6 min (6,451 think tok, 219 meshes) | 1.89x faster (-55.2% think tok), simpler scene |
| Harbor Cup 3D Kart | 15.3 min R1 (29,553 think tok) / 23.6 min R2 | 9.5 min total (5,093 think tok, 38-96 km/h) | -82.8% think tok vs R1, 2.48x faster vs R2 |
| 2-Round Scheduler Debug (14 tests) | 12.6 min (0/14 -> 14/14, 35,103 think tok) | 4.8 min (13/14 -> 14/14, 10,667 think tok) | 2.65x faster (-69.6% think tok) |
| 3-Seed ARC Grid Logic (6 solvable) | 5/6 pass (45,374 think tok, 873.8s) | 6/6 pass (30,157 think tok, 586.9s) | +1 pass, -33.6% think tok |
| MiniLisp 57-Test Compiler Suite | 57/57 in 123.0 min (355,050 tok) | 57/57 in 72.2 min (207,151 tok) | 50.8 min faster (-41.7% total tok) |

## 12 GB VRAM Context Ladder (Caveling IQ3_XXS-attnQ8_0)

| Context | Load Time | nvidia-smi Used | Free VRAM | Short Decode | Fits 12 GB? |
| --- | --- | --- | --- | --- | --- |
| 8K | 5.1 s | 7,198 MiB | 4,746 MiB | 51.12 tok/s | YES |
| 32K | 3.5 s | 7,642 MiB | 4,302 MiB | 50.62 tok/s | YES |
| 64K | 3.5 s | 8,284 MiB | 3,660 MiB | 52.15 tok/s | YES |
| 128K | 3.5 s | 9,724 MiB | 2,220 MiB | 51.92 tok/s | YES (128K clean) |

## Key Catches & Fixes

- **Unsolvable spirals are not cured:** On arc_gravity_swap (above both models' ceiling), Caveling still burned all 11,998 thinking tokens across all 3 seeds (0/3), tying ISTA (0/3).
- **Visual polish trade-off on 3D scenes:** ISTA 3.5-bit Pagoda looks visibly richer (deeper sunset sky, dark-eave tower, waterfall), whereas Caveling builds simpler scenes in roughly half the wall time.
- **+250 MiB VRAM for Q8_0/BF16 attention tensors:** Keeping all 168 attention tensors at Q8_0/BF16 adds ~250 MiB VRAM at 128K (9,724 vs 9,474 MiB) and ~1.5 tok/s lower raw decode, in exchange for 41-70% fewer thinking tokens.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Harbor Cup 3D Kart (Caveling R1 + 1-Line Fix) | 3D Game | llama.cpp b12864 | 9.5 min total | 5,093 think tok | 0 errors | up to 96 km/h | [cav_kart_r1_fix.html](https://ar5en1c.github.io/ai-receipts/demos/caveling-2-mini-12gb/cav_kart_r1_fix.html) |
| Pagoda Sky Island 3D (Caveling 1-Shot) | 3D Scene | llama.cpp b12864 | 4.6 min | 6,451 think tok | 219 meshes | 0 errors | [cav_pagoda_r1.html](https://ar5en1c.github.io/ai-receipts/demos/caveling-2-mini-12gb/cav_pagoda_r1.html) |

## Sources & Links

- [Surgical 3-bit GGUF Graft](https://huggingface.co/jimbothigpen/Inkling-2-Mini-Caveling-GSQ-RCO-GGUF)
- [Original Caveling 2 Mini](https://huggingface.co/caveman-so/caveling-2-mini)
- [YouTube Episode](https://youtu.be/BmXTF40eCSE)

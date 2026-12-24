# Inkling 2 Mini at 3.5 Bits on 12 GB (ISTA-DASLab GSQ-RCO vs Unsloth 3-Bit)

- **Date:** 2026-11-30
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB system RAM, Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/NcEcRrpAFfk)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-inkling2-mini-ista-12gb)

> Mainline b12864 + ISTA 3.5-bit cuts the CUDA compute buffer 5.9x, unlocking full 128K context, +26% faster decode, and 57/57 on MiniLisp.

Head-to-head comparison of ISTA-DASLab's 3.5-bit Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (11.43 GB, inkling2_loop) on mainline llama.cpp b12864 vs Unsloth UD-IQ3_XXS (11.66 GB) on b12588.

**The claim we tested:** ISTA-DASLab's 3.5-bit GSQ-RCO file on mainline llama.cpp beats the older Unsloth 3-bit file on a 12 GB card.

## Exact Reproducible Commands

### New ISTA 3.5-bit IQ3_S (Mainline b12864, 128K Context)
- **Engine:** llama.cpp b12864 (CUDA 13.5, inkling2_loop)
- **Model:** `Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (11.43 GB)`

```bash
llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 131072 -ot "blk\.[0-5]\.ffn_.*_exps\.weight=CPU,blk\.(1[89]|2[0-3])\.ffn_.*_exps\.weight=CPU" -ub 256
```

### Old Unsloth 3-bit UD-IQ3_XXS (Unsloth b12588, 64K Max)
- **Engine:** llama.cpp Unsloth b12588 (inkling2)
- **Model:** `Inkling-2-Mini-UD-IQ3_XXS.gguf (11.66 GB)`

```bash
llama-server -m Inkling-2-Mini-UD-IQ3_XXS.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 65536 -ot "blk\.[0-5]\.ffn_.*_exps\.weight=CPU,blk\.(1[89]|2[0-3])\.ffn_.*_exps\.weight=CPU" -ub 256
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| ISTA 3.5-bit IQ3_S (128K) | llama.cpp b12864 | 11.43 GB (inkling2_loop) | 54.52 | 52.77 | 49.48 | 506.68 tok/s pp | 9,510 MiB | 5.9x smaller CUDA compute buffer (574 vs 3,368 MiB at 64K); 57/57 MiniLisp in 123.0 min |
| Unsloth 3-bit IQ3_XXS (64K) | Unsloth b12588 | 11.66 GB (inkling2) | 43.54 | 41.68 | 39.30 | 432.43 tok/s pp | 11,106 MiB | Spills past 64K; 56/57 MiniLisp in 161.1 min; kart builds hit 64K context wall |

## 3D Builds in Llama Chat (High Effort, 2 Runs Per Prompt Per File)

| Build | Arm | Rounds | Wall Time | Tokens Out | Decode tok/s | Peak VRAM | Result |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ista_kart_r1 | New ista_128k | 1 | 15.3 min | 43,454 | 48.40 | 9,729 MiB | Clean pass, moved (1-shot, 0 errors, 151 meshes) |
| ista_kart_r2 | New ista_128k | 2 (1 fix) | 23.6 min | 62,361 | 48.85 | 10,285 MiB | Clean pass, moved (0 errors after fix, 215 meshes) |
| ista_pagoda_r1 | New ista_128k | 1 | 8.7 min | 25,213 | 49.68 | 9,750 MiB | Clean pass (1-shot, 0 errors) |
| ista_pagoda_r2 | New ista_128k | 1 | 11.8 min | 33,878 | 48.88 | 9,849 MiB | Clean pass (1-shot, 0 errors, 295 meshes) |
| iq3_kart_r1 | Old iq3_64k | 1 (64K wall) | 28.3 min | 64,607 | 38.45 | 11,261 MiB | Incomplete (cut off mid-HTML at 65,536 n_ctx) |
| iq3_pagoda_r2 | Old iq3_64k | 1 | 22.6 min | 52,236 | 39.01 | 11,361 MiB | Clean pass (0 errors, 351 meshes) |

## MiniLisp 57-Hidden-Test Compiler Suite

| Metric | New ista_128k (b12864) | Old iq3_64k (b12588) |
| --- | --- | --- |
| Hidden tests passed | 57 / 57 (100%) | 56 / 57 (Stage 5: 7/8) |
| Wall time | 123.0 min (-23.7%) | 161.1 min |
| Tokens out | 355,050 | 367,946 |
| Peak VRAM | 9,644 MiB (-2.22 GB) | 11,866 MiB |

## Key Catches & Fixes

- **Engine Split Between Old and New GGUFs:** Old Inkling-2-Mini-UD-IQ3_XXS.gguf uses pre-merge inkling2 (48-block) and fails on mainline b12864 (tensor blk.24.attn_q.weight not found). New ISTA IQ3_S uses inkling2_loop (24-block) and fails on Unsloth b12588 (unknown model architecture inkling2_loop).

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Harbor Cup 3D Kart (ISTA 128K R1, 1-Shot) | 3D Game | llama.cpp b12864 | 15.3 min | 43,454 tok | 48.40 tok/s | 151 meshes | 0 errors | [ista_kart_r1.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-ista-12gb/ista_kart_r1.html) |
| Harbor Cup 3D Kart (ISTA 128K R2, Fixed) | 3D Game | llama.cpp b12864 | 23.6 min | 62,361 tok | 48.85 tok/s | 215 meshes | 0 errors | [ista_kart_r2_fix.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-ista-12gb/ista_kart_r2_fix.html) |
| Pagoda Sky Island 3D (ISTA 3.5-bit R2) | 3D Scene | llama.cpp b12864 | 11.8 min | 33,878 tok | 48.88 tok/s | 295 meshes | 0 errors | [ista_pagoda_r2.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-ista-12gb/ista_pagoda_r2.html) |
| Pagoda Sky Island 3D (Unsloth 3-bit R2) | 3D Scene | Unsloth llama.cpp b12588 | 22.6 min | 52,236 tok | 39.01 tok/s | 351 meshes | 0 errors | [iq3_pagoda_r2.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-ista-12gb/iq3_pagoda_r2.html) |

## Sources & Links

- [ISTA-DASLab 3.5-bit GSQ-RCO GGUF](https://huggingface.co/ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF)
- [Unsloth UD-IQ3_XXS GGUF](https://huggingface.co/unsloth/Inkling-2-Mini-GGUF)
- [Inkling 2 Mini Base Model](https://huggingface.co/thinkingmachines/Inkling-2-Mini)
- [YouTube Episode](https://youtu.be/NcEcRrpAFfk)

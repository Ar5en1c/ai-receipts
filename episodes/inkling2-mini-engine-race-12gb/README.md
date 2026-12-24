# Inkling 2 Mini Engine Race on 12 GB (Basalt vs Strata vs llama.cpp)

- **Date:** 2026-12-02
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM, Blackwell sm_120), 32 GB DDR5 RAM, Windows 11
- **Video:** [AI Receipts on YouTube](https://www.youtube.com/@AIReceiptsShow)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-inkling2-mini-engine-race-12gb)

> 2.4x faster decode (122.5 vs 50.3 tok/s) and 10.8x faster prefill (5,416 vs 501 tok/s) at 32K context on the same 12 GB RTX 5070.

Same RTX 5070 12 GB GPU, same Inkling 2 Mini model, three engines raced head-to-head on speed ladders plus two live visual builds (Pagoda Sky Island 3D and VeloGrid interactive website).

**The claim we tested:** On the same 12 GB card and the same Inkling 2 Mini, the engine you pick changes speed more than anything else.

## Exact Reproducible Commands

### Basalt v0.6.2 + DSpark (Winner, 64K NVFP4 KV)
- **Engine:** Basalt v0.6.2
- **Model:** `Inkling-2-Mini-NVFP4-MX8.basalt (19.6 GB)`

```bash
basalt serve Inkling-2-Mini-NVFP4-MX8.basalt --alias inkling-2-mini-basalt --host 127.0.0.1 --port 8096 --max-context 65536 --kv nvfp4 --vram-reserve-mib 512
```

### Basalt v0.6.2 (No Draft, FP8 KV)
- **Engine:** Basalt v0.6.2
- **Model:** `Inkling-2-Mini-NVFP4-MX8.basalt (19.6 GB)`

```bash
basalt serve Inkling-2-Mini-NVFP4-MX8.basalt --alias inkling-2-mini-basalt --host 127.0.0.1 --port 8096 --max-context 65536 --kv fp8 --spec 1
```

### Strata 0.1.72 Tuned vram65 (3.6x 32K Fix)
- **Engine:** Strata v0.2.24 (strata-inkling 0.1.72)
- **Model:** `Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (10.64 GiB)`

```bash
strata-inkling --serve --native Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --kv auto --vram-experts-gb 6.5 --max-context 131072 --kv-offload off --draft off
```

### llama.cpp b12864 Baseline (128K q8_0 KV)
- **Engine:** llama.cpp b12864 (CUDA 13.5)
- **Model:** `Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (10.64 GiB)`

```bash
llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --host 127.0.0.1 --port 8096 -c 131072 -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --jinja --n-gpu-layers 99 -ub 256 -ot "blk\.([0-5]|1[89]|2[0-3])\.ffn_.*_exps\.weight=CPU"
```

### llama.cpp b12864 + pi-adapted LoRA (26.8 MB)
- **Engine:** llama.cpp b12864 (CUDA 13.5)
- **Model:** `Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf + Inkling-2-Mini-pi-adapted-lora-F16.gguf`

```bash
llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --lora Inkling-2-Mini-pi-adapted-lora-F16.gguf --host 127.0.0.1 --port 8096 -c 131072 -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --jinja --n-gpu-layers 99 -ub 256 -ot "blk\.([0-5]|1[89]|2[0-3])\.ffn_.*_exps\.weight=CPU"
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Basalt v0.6.2 + DSpark | Basalt v0.6.2 | NVFP4-MX8 (19.6 GB) | 111.4 | 127.2 | 122.5 | 5.22s (5,416 pp) | 11,527 MiB | Winner: 144.3 peak tok/s, 73% DSpark accept on 3D code, 93.8% GPU expert cache hit |
| Basalt v0.6.2 (no draft) | Basalt v0.6.2 | NVFP4-MX8 (19.6 GB) | 96.4 | 95.9 | 88.2 | 5.50s (5,153 pp) | 11,342 MiB | 10.1x faster prefill than llama.cpp; 94.3% GPU expert cache hit, 0.0% PCIe stall |
| Strata 0.1.72 (vram65 tuned) | Strata 0.1.72 | ISTA IQ3_S GGUF | 85.1 | 79.8 | 73.0 | 30.9s (897 pp) | 10,554 MiB | 3.6x 32K fix via --vram-experts-gb 6.5 --kv-offload off; +45% faster decode than llama.cpp |
| Strata 0.1.72 (default) | Strata 0.1.72 | ISTA IQ3_S GGUF | 86.2 | 79.6 | 20.3 | 33.7s (822 pp) | 11,062 MiB | 32K cliff: packs 2,697/3,072 experts in VRAM, leaving only 7,424 GPU KV tokens |
| llama.cpp b12864 baseline | llama.cpp b12864 | ISTA IQ3_S GGUF | 54.8 | 53.2 | 50.3 | 55.3s (501 pp) | 10,043 MiB | Lowest VRAM across 128K; 12/24 layers experts offloaded to CPU |
| llama.cpp + pi-adapted LoRA | llama.cpp b12864 | ISTA IQ3_S + F16 LoRA | 52.0 | 50.5 | 48.3 | 56.2s (493 pp) | 10,093 MiB | Loads in 4.1s; ~4% LoRA compute overhead; -27% tokens on Pagoda but cloud clipping drift |

## Live Visual Build #1: Pagoda Sky Island 3D (High Effort, Headless Chrome CDP)

| Arm | Wall Time | Tokens Out | Sustained Decode | HTML Size | Console Errors | Visual Notes |
| --- | --- | --- | --- | --- | --- | --- |
| Basalt v0.6.2 + DSpark | 4.76 min (285.7s) | 33,208 | 116.5 tok/s (~145 code, 73% accept) | 24,862 B | 0 | Cleanest framing: golden sun, 5-tier pagoda, lanterns, waterfall, 4 orbiting islands |
| Strata 0.1.72 (vram65) | 3.93 min (235.6s) | 18,707 | 79.7 tok/s | 23,384 B | 0 | Rich pagoda + mini-pagoda floating island + pines + purple-gold sunset |
| llama.cpp + pi-adapted LoRA | 7.11 min (426.5s) | 21,516 (-27%) | 50.6 tok/s | 21,390 B | 0 | Real token cut, but oversized cloud bank clips island base on 3.5-bit base |
| llama.cpp baseline (ref) | 8.7-11.8 min (10.25m avg) | 25,213-33,878 | 48.9-49.7 tok/s | 20-26 KB | 0 | 2.48x slower wall-clock than Basalt on equal ~33K builds |

## Live Visual Build #2: VeloGrid Studio Interactive Website (Medium Effort, 60K Cap)

| Arm | Wall Time | Tokens Out | Sustained Decode | HTML Size | Console Errors | Peak VRAM |
| --- | --- | --- | --- | --- | --- | --- |
| Basalt v0.6.2 + DSpark | 2.70 min (162.2s) | 21,211 | 131.3 tok/s | 46,549 B | 0 | 11,628 MiB |
| Strata 0.1.72 (vram65) | 4.99 min (299.3s) | 23,697 | 79.6 tok/s | 46,344 B | 0 | 10,330 MiB |
| llama.cpp b12864 baseline | 7.98 min (478.5s) | 25,848 | 54.2 tok/s | 50,667 B | 0 | 9,950 MiB |

## Key Catches & Fixes

- **Basalt + DSpark on 32 GB RAM: switch --kv fp8 to --kv nvfp4 --vram-reserve-mib 512:** Default --kv fp8 + DSpark tripped Basalt's 2048 MiB free-RAM guard on our 32 GB system (1,945 MiB free). Switching to --kv nvfp4 --vram-reserve-mib 512 cleared the guard and unlocked 122.5 tok/s at 32K.
- **Strata 32K Context Cliff: pass --vram-experts-gb 6.5 --kv-offload off:** Default Strata packed 2,697/3,072 experts into VRAM, leaving only 7,424 GPU KV tokens and spilling KV to host RAM (20.3 tok/s at 32K). Capping expert VRAM at 6.5 GB and disabling KV offload jumped 32K decode 3.6x to 73.0 tok/s.
- **RightNow-Mini 729.6 tok/s audit:** RightNowAI/RightNow-Mini requires vLLM Docker + 20.19 GB safetensors + DFlash2 in VRAM. Verified incompatible with 12 GB consumer cards.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Pagoda Sky Island 3D (Basalt + DSpark) | 3D Scene | Basalt v0.6.2 + DSpark | 4.76 min | 33,208 tok | 116.5 tok/s | 0 errors | [basalt_dspark_pagoda.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/basalt_dspark_pagoda.html) |
| Pagoda Sky Island 3D (Strata vram65) | 3D Scene | Strata 0.1.72 (vram65) | 3.93 min | 18,707 tok | 79.7 tok/s | 0 errors | [strata_vram65_pagoda.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/strata_vram65_pagoda.html) |
| Pagoda Sky Island 3D (llama.cpp + pi-adapted LoRA) | 3D Scene | llama.cpp b12864 + pi-adapted LoRA | 7.11 min | 21,516 tok | 50.6 tok/s | 0 errors | [llamacpp_pi_lora_pagoda.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/llamacpp_pi_lora_pagoda.html) |
| VeloGrid Studio Website (Basalt + DSpark, Medium) | Interactive Web | Basalt v0.6.2 + DSpark | 2.70 min | 21,211 tok | 131.3 tok/s | 0 errors | [basalt_dspark_website_m.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/basalt_dspark_website_m.html) |
| VeloGrid Studio Website (Strata vram65, Medium) | Interactive Web | Strata 0.1.72 (vram65) | 4.99 min | 23,697 tok | 79.6 tok/s | 0 errors | [strata_vram65_website_m.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/strata_vram65_website_m.html) |
| VeloGrid Studio Website (Strata vram65, High 66KB) | Interactive Web | Strata 0.1.72 (vram65) | 7.63 min | 35,527 tok | 77.8 tok/s | 0 errors | [strata_vram65_website.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/strata_vram65_website.html) |
| VeloGrid Studio Website (llama.cpp b12864, Medium) | Interactive Web | llama.cpp b12864 | 7.98 min | 25,848 tok | 54.2 tok/s | 0 errors | [llamacpp_ista_website_m.html](https://ar5en1c.github.io/ai-receipts/demos/inkling2-mini-engine-race-12gb/llamacpp_ista_website_m.html) |

## Sources & Links

- [Basalt (MIT)](https://github.com/jesdga95/basalt)
- [Inkling-2-Mini-Basalt Pack](https://huggingface.co/jesdga/Inkling-2-Mini-Basalt)
- [Strata (MIT)](https://github.com/Niko1221/Strata)
- [ISTA-DASLab GSQ-RCO GGUF](https://huggingface.co/ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF)
- [llama.cpp](https://github.com/ggml-org/llama.cpp)
- [pi-adapted LoRA](https://huggingface.co/harness-hub/Inkling-2-Mini-pi-adapted-GGUF)

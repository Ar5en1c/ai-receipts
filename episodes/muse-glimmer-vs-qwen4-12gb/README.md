# Muse Glimmer 1.5 30B vs Qwen4 35B, Mellum 2.1 and Minico M2.1 on a 12 GB GPU

- **Date:** 2026-12-29
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/gmQxeIuAdW8)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-muse-glimmer-vs-qwen4-12gb)

> Muse Glimmer 1.5 at 3-bit uses 11.2 GB of a 12 GB card and built both flying games with one fix each. Qwen4 35B built them faster and first try, and it needs 32 GB of normal memory too.

Four models, the same prompts, a 64K window, each maker's own sampling, thinking on high (Mellum has no such setting). Two runs of every build and the bug hunt, one run of the trick questions and the language project.

**The claim we tested:** ISTA says its 3-bit Muse keeps 99.7 percent of the original's score. We could not run the original here to check.

## Exact Reproducible Commands

### Muse Glimmer 1.5 30B
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `ISTA GSQ-RCO IQ3_XXS (12.63 GB)`

```bash
llama-server -m Muse-Glimmer-1.5-30B-GSQ-RCO-IQ3_XXS.gguf -ngl 99 -c 65536 -ctk q8_0 -ctv q8_0 -fa on -np 1 --cache-ram 0 --jinja --temp 1.0 --top-p 0.95 --top-k 64 --min-p 0
```

### Qwen4 35B
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `Unsloth UD-IQ4_XS`

```bash
llama-server -m Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU -c 65536 -ctk q8_0 -ctv q8_0 -fa on -np 1 -ngl 999 -cmoe --moe-cache-mib 7680 --load-mode mmap --lazy-mode on --cache-ram 0 --jinja --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0
```

### Mellum 2.1 12B
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `Q6_K (10.88 GB)`

```bash
llama-server -m Mellum2.1-12B-A2.5B-Thinking-Q6_K.gguf -ngl 99 -c 65536 -ctk q8_0 -ctv q8_0 -fa on -np 1 --cache-ram 0 --jinja --temp 0.6 --top-p 0.95 --top-k 20 --min-p 0
```

### Minico M2.1 1.7B
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `Q6_K (1.43 GB)`

```bash
llama-server -m Minico-M2.1-1.7B-Q6_K.gguf -ngl 99 -c 65536 -fa on -np 1 --cache-ram 0 --jinja --no-reasoning-preserve --temp 0.6 --top-p 0.95 --top-k 0 --min-p 0.05
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Muse Glimmer 1.5 30B | llama.cpp b13728 | ISTA GSQ-RCO IQ3_XXS (12.63 GB) | 49.57 | - | - | - | 11,178 MiB | Both flying games work, one fix each. 57 of 57 hidden tests |
| Qwen4 35B | llama.cpp b13728 | Unsloth UD-IQ4_XS | 83.06 | - | - | - | 11,646 MiB | Both flying games work first try. 57 of 57. Needs 32 GB of RAM |
| Mellum 2.1 12B | llama.cpp b13728 | Q6_K (10.88 GB) | 204.55 | - | - | - | 11,560 MiB | Fast. Neither flying game works |
| Minico M2.1 1.7B | llama.cpp b13728 | Q6_K (1.43 GB) | 265.75 | - | - | - | 2,901 MiB | Fastest and smallest. None of its builds worked |

## Every test

| Test | Muse Glimmer 1.5 30B | Qwen4 35B | Mellum 2.1 12B | Minico M2.1 1.7B |
| --- | --- | --- | --- | --- |
| Flying game, minutes | 8.5, 10.9 (1 fix each) | 3.1, 3.9 (first try) | did not work, twice | did not work, twice |
| Music visualizer, minutes | 6.3, 5.7 (first try) | 4.2, 4.1 (first try) | 2.2, 1.2 (1 fix), very bare | did not work, twice |
| Add a tunnel, minutes | 5.4, 12.5 (1 fix) | 3.7, 3.5 (first try) | 1.8, 2.8 (1 fix each) | nothing to change |
| Bug hunt, hidden tests of 12 | 12, 12 | 12, 12 | 11, 12 | 10, 10 |
| Bug hunt, seconds | 82, 93 | 40, 44 | 60, 67 | 99, 90 |
| 16 trick questions, right inside 8K / 4K tokens | 15 / 13 | 14 / 12 | 12 / 10 | 10 / 3 |
| Language project, hidden tests of 57 | 57 | 57 | 22 | 8 |
| Language project, minutes | 50 | 66 | stopped after stage 2 | stopped after stage 2 |

## Key Catches & Fixes

- **Muse is bigger than the card and still fits:** The file is 12.63 GB. 2.69 GB of it, the word table, always sits in normal memory, so the card holds 11.2 GB with a 64K window.
- **Minico writes its token counter into the code:** Lines like 'Token check: about 8,000 used.' land in the middle of the page: 7 of 8 flying game pages on high, 5 of 8 on medium.
- **Mellum's second flying game asks for a file that does not exist:** We put a working three.js link in a copy, and it runs: a white block, rings and balls. That copy is here and is not counted as a result.
- **Our page checker had faults:** They went both ways. We fixed them and judged every finished page again with the same version.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Flying game (Muse Glimmer 1.5 30B, run 2) | 3D Game | Muse Glimmer 1.5 30B | 10.9 min | 29,438 tok | 1 fix | [muse_flying_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/muse_flying_2.html) |
| Flying game (Muse Glimmer 1.5 30B, run 1) | 3D Game | Muse Glimmer 1.5 30B | 8.5 min | 23,112 tok | 1 fix | [muse_flying_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/muse_flying_1.html) |
| Flying game (Qwen4 35B, run 1) | 3D Game | Qwen4 35B | 3.1 min | 15,063 tok | first try | [qwen4_flying_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/qwen4_flying_1.html) |
| Flying game (Qwen4 35B, run 2) | 3D Game | Qwen4 35B | 3.9 min | 17,189 tok | first try | [qwen4_flying_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/qwen4_flying_2.html) |
| Flying game (Mellum 2.1 12B, run 1) | 3D Game | Mellum 2.1 12B | 4.9 min | 50,714 tok | never worked, 3 fixes | [mellum_flying_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/mellum_flying_1.html) |
| Flying game (Mellum 2.1 12B, run 2) | 3D Game | Mellum 2.1 12B | 5.2 min | 52,877 tok | never worked, 3 fixes | [mellum_flying_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/mellum_flying_2.html) |
| Flying game (Minico M2.1 1.7B, run 1) | 3D Game | Minico M2.1 1.7B | 4.5 min | 67,844 tok | never worked, 3 fixes | [minico_flying_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/minico_flying_1.html) |
| Music visualizer (Muse Glimmer 1.5 30B, run 1) | Web App | Muse Glimmer 1.5 30B | 6.2 min | 17,365 tok | first try | [muse_music_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/muse_music_1.html) |
| Music visualizer (Muse Glimmer 1.5 30B, run 2) | Web App | Muse Glimmer 1.5 30B | 5.7 min | 15,778 tok | first try | [muse_music_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/muse_music_2.html) |
| Music visualizer (Qwen4 35B, run 1) | Web App | Qwen4 35B | 4.2 min | 19,908 tok | first try | [qwen4_music_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/qwen4_music_1.html) |
| Music visualizer (Qwen4 35B, run 2) | Web App | Qwen4 35B | 4.1 min | 18,816 tok | first try | [qwen4_music_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/qwen4_music_2.html) |
| Music visualizer (Mellum 2.1 12B, run 1) | Web App | Mellum 2.1 12B | 2.2 min | 23,274 tok | first try | [mellum_music_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/mellum_music_1.html) |
| Music visualizer with a tunnel (Muse Glimmer 1.5 30B, run 1) | Web App | Muse Glimmer 1.5 30B | 5.4 min | 14,216 tok | first try | [muse_tunnel_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/muse_tunnel_1.html) |
| Music visualizer with a tunnel (Muse Glimmer 1.5 30B, run 2) | Web App | Muse Glimmer 1.5 30B | 12.5 min | 31,249 tok | 1 fix | [muse_tunnel_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/muse_tunnel_2.html) |
| Music visualizer with a tunnel (Qwen4 35B, run 1) | Web App | Qwen4 35B | 3.7 min | 14,656 tok | first try | [qwen4_tunnel_1.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/qwen4_tunnel_1.html) |
| Music visualizer with a tunnel (Qwen4 35B, run 2) | Web App | Qwen4 35B | 3.5 min | 13,065 tok | first try | [qwen4_tunnel_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/qwen4_tunnel_2.html) |
| Music visualizer with a tunnel (Mellum 2.1 12B, run 2) | Web App | Mellum 2.1 12B | 2.8 min | 29,041 tok | 1 fix | [mellum_tunnel_2.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/mellum_tunnel_2.html) |
| Flying game (Mellum 2.1 12B, run 2, with a working link put in by us) | 3D Game | Mellum 2.1 12B | changed by hand, not a result | [mellum_flying_2_link_fixed_by_us.html](https://ar5en1c.github.io/ai-receipts/demos/muse-glimmer-vs-qwen4-12gb/mellum_flying_2_link_fixed_by_us.html) |

## Sources & Links

- [Muse Glimmer 1.5 30B, ISTA's small versions](https://huggingface.co/ISTA-DASLab/Muse-Glimmer-1.5-30B-GSQ-RCO-GGUF)
- [Mellum 2.1 12B](https://huggingface.co/JetBrains/Mellum2.1-12B-A2.5B-Thinking-GGUF)
- [Minico M2.1 1.7B](https://huggingface.co/Mincofficial/Minico-M2.1-1.7B-GGUF)
- [Qwen4 35B full settings: the eight-app test](https://youtu.be/T95qu8sjOds)

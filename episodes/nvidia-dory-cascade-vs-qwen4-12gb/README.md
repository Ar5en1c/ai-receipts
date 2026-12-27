# NVIDIA Dory 2.0 4B and Cascade 3 30B vs Qwen4 35B on a 12 GB GPU

- **Date:** 2026-12-26
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11 (Dory in WSL2)
- **Video:** [Watch on YouTube](https://youtu.be/HE21VYvpcrA)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-nvidia-dory-cascade-vs-qwen4-12gb)

> NVIDIA's two new local models fix code well and get lost on an empty page. Qwen4 built the block world three times out of three. Cascade 3 and Dory 2.0 did not finish one.

Same prompts, 64K window, up to 56,000 tokens a reply, each maker's own sampling, and up to three fix rounds for every model. With one loop, Dory missed hidden bug-fix tests in all three runs. With two loops it passed them all. NVIDIA's strongest Dory scores are in math, and math was not tested here.

**The claim we tested:** NVIDIA's chart puts a looped 4B model just above Qwen3.6 35B-A3B.

## Exact Reproducible Commands

### Cascade 3 30B (--load-mode none took it from 29 to 92 tok/s here)
- **Engine:** llama.cpp b13489 (Windows)
- **Model:** `Xylolabs IQ4_XS (17.9 GB)`

```bash
llama-server -m Nemotron-Labs-Cascade-3-30B-A3B-IQ4_XS.gguf -ngl 99 -cmoe --moe-cache-mib 7680 --cache-ram 0 --load-mode none -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --jinja --override-kv tokenizer.ggml.add_bos_token=bool:false --temp 1.0 --top-p 0.95
```

### Dory 2.0: build NVIDIA's version of llama.cpp first (its change, PR 32766, was still a draft on Dec 25)
- **Engine:** llama.cpp branch at c7a20095 (WSL2, CUDA)
- **Model:** `-`

```bash
git clone https://github.com/shan18/llama.cpp dory-llama
cd dory-llama
git checkout c7a2009584dce855eb7dece379010e89f1ceb521
cmake -B build -DCMAKE_BUILD_TYPE=Release -DGGML_CUDA=ON
cmake --build build --target llama-server -j
```

### Dory 2.0 4B with two loops (change num_loops to 1 or 4 to try the others)
- **Engine:** that build
- **Model:** `NVIDIA BF16 (8.2 GB)`

```bash
./build/bin/llama-server -m NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf -ngl 999 --ctx-size 65536 --parallel 1 --batch-size 512 --ubatch-size 512 --cache-type-k f16 --cache-type-v f16 --flash-attn on --no-context-shift --jinja --reasoning on --temp 1.0 --top-p 0.95 --top-k 0 --min-p 0 --repeat-penalty 1 --load-mode none --override-kv "dory2.num_loops=int:2,dory2.recurrent_kv_cache_mode=str:per_loop"
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Cascade 3 30B | llama.cpp b13489 | IQ4_XS | 92 | - | - | - | - | Writing 95. Spills into normal memory. |
| Dory 2.0, 1 loop | NVIDIA's branch | BF16 | 66 | - | - | - | - | Fits the card whole. |
| Dory 2.0, 2 loops | NVIDIA's branch | BF16 | 47 | - | - | - | - | NVIDIA's default, and the one to use. |
| Dory 2.0, 4 loops | NVIDIA's branch | BF16 | 30 | - | - | - | - | Slower, no better at the builds. |

## Every job, every run

| Job | Qwen4 35B | Cascade 3 30B | Dory 2.0, 2 loops |
| --- | --- | --- | --- |
| Breakout, works after fixes | 3 of 3 (1.2, 2.1, 1.1 min) | 3 of 3 (8.4, 5.5, 1.6 min) | 1 of 3 (13.9, 16.8, 17.5 min) |
| Block world, works after fixes | 3 of 3 (3.3, 4.1, 5.6 min) | 0 of 3 (6.4, 7.7, 6.4 min) | 0 of 3 (48.8, 50.0, 55.6 min) |
| Bug fix, hidden tests of 12 | 12, 12, 12 | 12, 12, 12 | 12, 12, 12 |
| Spreadsheet, hidden tests of 60 | 54, 58, 60 | 8, 3, 0 | 0, 6 |
| MiniLisp, hidden tests of 57 | 57, 57 (last video) | 55 (one run) | 20 (one run, stopped at stage 2 of 6) |
| Website, one run, first try | 3.4 min | 2.3 min | 21.2 min |

## What Dory's loops change

| Loops | Tokens per second | Bug fix, hidden tests of 12 | Block world |
| --- | --- | --- | --- |
| 1 | 66 | 10, 9, 11 | 0 of 2 |
| 2 | 47 | 12, 12, 12 | 0 of 3 |
| 4 | 30 | 12, 12, 12 | 0 of 1 |

## Key Catches & Fixes

- **Cascade 3 reads from the disk by default:** llama.cpp could keep only part of the model in RAM, so it kept reading the file again: 29 tok/s. With --load-mode none it ran at 92.
- **Dory can think until it runs out of room:** With two loops, all three first tries at the block world used the full 56,000 tokens before the page was finished.
- **Our own test had faults, and those runs were redone:** The Breakout player gave wrong feedback in some fix rounds, and Cascade's fix chats first left out its earlier thinking. The affected runs were repeated before the video.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Breakout (Qwen4 35B, run 1) | 2D Game | Qwen4 35B | 1.2 min | 5,132 tok | first try | [qwen4_breakout_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/qwen4_breakout_1.html) |
| Breakout (Cascade 3 30B, run 2) | 2D Game | Cascade 3 30B | 5.5 min | 27,049 tok | 1 fix | [cascade3_breakout_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/cascade3_breakout_2.html) |
| Breakout (Dory 2.0 4B, 2 loops, run 1) | 2D Game | Dory 2.0 4B, 2 loops | 13.9 min | 38,064 tok | 2 fixes | [dory_2loops_breakout_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_breakout_1.html) |
| Breakout (Dory 2.0 4B, 2 loops, run 2) | 2D Game | Dory 2.0 4B, 2 loops | 16.8 min | 45,949 tok | 3 fixes, still broken | [dory_2loops_breakout_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_breakout_2.html) |
| Breakout (Dory 2.0 4B, 2 loops, run 3) | 2D Game | Dory 2.0 4B, 2 loops | 17.5 min | 47,595 tok | 3 fixes, still broken | [dory_2loops_breakout_3.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_breakout_3.html) |
| Block world (Qwen4 35B, run 1) | 3D Game | Qwen4 35B | 3.3 min | 15,209 tok | first try | [qwen4_voxel_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/qwen4_voxel_1.html) |
| Block world (Qwen4 35B, run 2) | 3D Game | Qwen4 35B | 4.0 min | 19,680 tok | first try | [qwen4_voxel_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/qwen4_voxel_2.html) |
| Block world (Qwen4 35B, run 3) | 3D Game | Qwen4 35B | 5.5 min | 23,203 tok | 1 fix | [qwen4_voxel_3.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/qwen4_voxel_3.html) |
| Block world (Cascade 3 30B, run 2) | 3D Game | Cascade 3 30B | 7.7 min | 39,309 tok | 3 fixes, still broken | [cascade3_voxel_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/cascade3_voxel_2.html) |
| Block world (Cascade 3 30B, run 3) | 3D Game | Cascade 3 30B | 6.4 min | 32,721 tok | 3 fixes, still broken | [cascade3_voxel_3.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/cascade3_voxel_3.html) |
| Block world (Dory 2.0 4B, 2 loops, run 1) | 3D Game | Dory 2.0 4B, 2 loops | 48.8 min | 128,075 tok | 3 fixes, still broken | [dory_2loops_voxel_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_voxel_1.html) |
| Block world (Dory 2.0 4B, 2 loops, run 2) | 3D Game | Dory 2.0 4B, 2 loops | 50.0 min | 130,807 tok | 3 fixes, still broken | [dory_2loops_voxel_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_voxel_2.html) |
| Block world (Dory 2.0 4B, 4 loops, run 1) | 3D Game | Dory 2.0 4B, 4 loops | 55.5 min | 91,015 tok | 3 fixes, still broken | [dory_4loops_voxel_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_4loops_voxel_1.html) |
| Spreadsheet (Qwen4 35B, run 2) | Web App | Qwen4 35B | 4.8 min | 24,297 tok | first try | [qwen4_sheet_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/qwen4_sheet_2.html) |
| Spreadsheet (Cascade 3 30B, run 2) | Web App | Cascade 3 30B | 10.9 min | 53,309 tok | 3 fixes, still broken | [cascade3_sheet_2.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/cascade3_sheet_2.html) |
| Spreadsheet (Dory 2.0 4B, 2 loops, run 1) | Web App | Dory 2.0 4B, 2 loops | 28.3 min | 74,533 tok | 3 fixes, still broken | [dory_2loops_sheet_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_sheet_1.html) |
| Desk lamp shop page (Qwen4 35B, run 1) | Website | Qwen4 35B | 3.4 min | 14,859 tok | first try | [qwen4_site_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/qwen4_site_1.html) |
| Desk lamp shop page (Cascade 3 30B, run 1) | Website | Cascade 3 30B | 2.3 min | 12,697 tok | first try | [cascade3_site_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/cascade3_site_1.html) |
| Desk lamp shop page (Dory 2.0 4B, 2 loops, run 1) | Website | Dory 2.0 4B, 2 loops | 21.2 min | 55,191 tok | first try | [dory_2loops_site_1.html](https://ar5en1c.github.io/ai-receipts/demos/nvidia-dory-cascade-vs-qwen4-12gb/dory_2loops_site_1.html) |

## Sources & Links

- [NVIDIA on Dory 2.0](https://research.nvidia.com/labs/nemotron/dory2.0/)
- [NVIDIA on Cascade 3](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/)
- [Dory 2.0 4B GGUF](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF)
- [Cascade 3 30B model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B)
- [Dory support in llama.cpp (draft)](https://github.com/ggml-org/llama.cpp/pull/32766)
- [Qwen4 35B settings: the eight-app test](https://youtu.be/T95qu8sjOds)

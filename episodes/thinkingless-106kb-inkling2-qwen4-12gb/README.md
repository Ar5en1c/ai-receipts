# A 106 KB file on Inkling 2 Mini and Qwen4 35B: does it stop the overthinking? (12 GB GPU)

- **Date:** 2026-12-28
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/ukaX0rT3nrE)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-thinkingless-106kb-inkling2-qwen4-12gb)

> With the small file, Inkling 2 Mini wrote the first driving game in 4.1 minutes instead of 13.3, and passed all 57 hidden tests of a small language where the plain model stopped at 40. On Qwen4 it is a small extra.

One model file, loaded three ways: plain, with the small file, and with the maker's own fake file of the same size. Same prompts, 64K context, the maker's sampling, thinking on high. The driving game and the bug fix ran twice (once with the fake file), everything else once.

**The claim we tested:** The maker says the file cuts thinking tokens by 35 percent on a science test, without training a single weight.

## Exact Reproducible Commands

### Inkling 2 Mini, plain
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `Unsloth UD-IQ3_XXS (11.7 GB)`

```bash
llama-server -m Inkling-2-Mini-UD-IQ3_XXS.gguf -fit on -fitt 400 --cache-ram 0 -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --jinja --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0
```

### Inkling 2 Mini with the small file (adapters/thinkingless_lora.gguf, 106 KB, from the maker's Inkling GGUF page)
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `Unsloth UD-IQ3_XXS (11.7 GB)`

```bash
llama-server -m Inkling-2-Mini-UD-IQ3_XXS.gguf --lora thinkingless_lora.gguf -fit on -fitt 400 --cache-ram 0 -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --jinja --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0
```

### Qwen4 35B: add this to your normal command (same file name, but from the maker's Qwen4 page)
- **Engine:** llama.cpp b13728 (Windows)
- **Model:** `Unsloth UD-IQ4_XS`

```bash
--lora-scaled thinkingless_lora.gguf:2.0
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Inkling 2 Mini, plain | llama.cpp b13728 | UD-IQ3_XXS | - | - | - | - | 11,076 MiB | Driving game in 13.3 and 8.9 min. Small language 40 of 57 |
| Inkling 2 Mini + small file | llama.cpp b13728 | UD-IQ3_XXS | - | - | - | - | 11,076 MiB | Driving game in 4.1 and 7.9 min. Small language 57 of 57 |
| Qwen4 35B + small file | llama.cpp b13728 | UD-IQ4_XS | - | - | - | - | 11,487 MiB | Drum machine in 2.7 min, 3.4 without it. One run each |

## Every test

| Test | Plain | Small file | Fake file |
| --- | --- | --- | --- |
| Driving game, minutes to working | 13.3, 8.9 | 4.1, 7.9 (1 fix) | 12.9 (1 fix) |
| Driving game, thinking tokens in the first answer | 35,353, 23,187 | 5,460, 5,652 | 20,612 |
| Bug fix, hidden tests of 12 | 12, 12 | 12, 12 | 12 |
| Bug fix, seconds | 58, 76 | 40, 33 | 41 |
| 16 trick questions, right | 15 | 15 | 14 |
| Thinking on 15 of them (all three ran out of room on one) | 42,665 | 35,830 (16% less) | 42,338 (1% less) |
| Small language, hidden tests of 57 | 40 (out of room 7 times) | 57 (41 min) | not run |
| Qwen4 drum machine, minutes | 3.4 | 2.7 | 3.9 |

## Key Catches & Fixes

- **Keep the thinking on high:** On the maker's own science test, the small file makes Inkling worse when thinking is set to none: 87% down to 77%.
- **Two files, one name:** The Inkling file and the Qwen4 file are both called thinkingless_lora.gguf. Keep them in separate folders.
- **One of our own checks missed a fault:** Plain Qwen4's first drum machine had buttons too thin to click and our checker let it through. We set that run aside and did it again. Both pages are here.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Night driving game (Inkling 2 Mini, plain, run 1) | 3D Game | Inkling 2 Mini, plain | 13.2 min | 49,409 tok | first try | [inkling_plain_driving_1.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/inkling_plain_driving_1.html) |
| Night driving game (Inkling 2 Mini + small file, run 1) | 3D Game | Inkling 2 Mini + small file | 4.1 min | 16,663 tok | first try | [inkling_small_file_driving_1.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/inkling_small_file_driving_1.html) |
| Night driving game (Inkling 2 Mini, plain, run 2) | 3D Game | Inkling 2 Mini, plain | 8.9 min | 35,308 tok | first try | [inkling_plain_driving_2.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/inkling_plain_driving_2.html) |
| Night driving game (Inkling 2 Mini + small file, run 2) | 3D Game | Inkling 2 Mini + small file | 7.9 min | 29,159 tok | 1 fix | [inkling_small_file_driving_2.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/inkling_small_file_driving_2.html) |
| Night driving game (Inkling 2 Mini + fake file, run 1) | 3D Game | Inkling 2 Mini + fake file | 12.8 min | 48,403 tok | 1 fix | [inkling_fake_file_driving_1.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/inkling_fake_file_driving_1.html) |
| Drum machine (Qwen4 35B, plain, run 1) | Web App | Qwen4 35B, plain | 3.4 min | 14,524 tok | first try | [qwen4_plain_drums_1.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/qwen4_plain_drums_1.html) |
| Drum machine (Qwen4 35B + small file, run 1) | Web App | Qwen4 35B + small file | 2.7 min | 12,673 tok | first try | [qwen4_small_file_drums_1.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/qwen4_small_file_drums_1.html) |
| Drum machine (Qwen4 35B + fake file, run 1) | Web App | Qwen4 35B + fake file | 3.9 min | 18,150 tok | first try | [qwen4_fake_file_drums_1.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/qwen4_fake_file_drums_1.html) |
| Drum machine (Qwen4 35B, plain, the set-aside run) | Web App | Qwen4 35B, plain | first try, buttons too thin to click | [qwen4_plain_drums_set_aside.html](https://ar5en1c.github.io/ai-receipts/demos/thinkingless-106kb-inkling2-qwen4-12gb/qwen4_plain_drums_set_aside.html) |

## Sources & Links

- [The small file for Inkling 2 Mini (adapters folder)](https://huggingface.co/Ash-Eriga/Inkling-2-Mini-Thinkingless-GGUF)
- [The small file for Qwen4 35B (adapters folder)](https://huggingface.co/Ash-Eriga/Qwen4-35B-A3B-Thinkingless)
- [How the maker built it](https://huggingface.co/Ash-Eriga/Inkling-2-Mini-Thinkingless)
- [Inkling 2 Mini GGUF](https://huggingface.co/unsloth/Inkling-2-Mini-GGUF)
- [Qwen4 35B full settings: the eight-app test](https://youtu.be/T95qu8sjOds)

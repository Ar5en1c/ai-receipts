# Qwen4 35B on an 8 GB card and a 12 GB card

- **Date:** 2027-01-01
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11. For the 8 GB runs another program held 4,032 MiB or more of the card the whole time.
- **Video:** [Watch on YouTube](https://youtu.be/GBeOx2b4DHM)
- **Playable Demos:** [Play them in your browser](https://ar5en1c.github.io/ai-receipts/#receipt-qwen4-35b-8gb-vs-12gb)

> With 4 GB taken away, Qwen4 35B still built every game. It wrote about 103 tokens a second instead of 172, and it filled almost all of 32 GB of normal memory.

One model, three setups, the same prompts, a 64K window, the maker's own sampling, thinking on high. Three runs of the kart game and the sea scene, two of the flying game, bug hunt, questions and language project, one of the 175 coding problems. Up to three fixes per build.

**The claim we tested:** Unsloth's own table puts the 2-bit file level with the full model on normal coding, and lower on long agent tests.

## Exact Reproducible Commands

### 12 GB, 4-bit file
- **Engine:** Strata (Windows)
- **Model:** `Unsloth UD-IQ4_XS (32 GB download)`

```bash
Strata app, Qwen4 35B A3B, UD-IQ4_XS, 64K window, expert cache on auto
```

### 8 GB, same 4-bit file
- **Engine:** Strata (Windows)
- **Model:** `Unsloth UD-IQ4_XS (32 GB download)`

```bash
Strata app, Qwen4 35B A3B, UD-IQ4_XS, 64K window, --expert-cache 1700 (about 7 GB of the card)
```

### 8 GB, 2-bit file
- **Engine:** llama.cpp b13728
- **Model:** `Unsloth UD-IQ2_XS (24.5 GB download)`

```bash
llama-server -m Qwen4-35B-A3B-UD-IQ2_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --load-mode mmap --lazy-mode on -ngl 999 -cmoe --moe-cache-mib 3584 --cache-ram 0
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| 12 GB, 4-bit file | Strata (Windows) | Unsloth UD-IQ4_XS (32 GB download) | 149.6 | 155 | 159 | 5.4 s | 10,143 MiB | The fastest of the three |
| 8 GB, same 4-bit file | Strata (Windows) | Unsloth UD-IQ4_XS (32 GB download) | 108.74 | 95 | 96 | 7.2 s | 7,044 MiB | The same file, slower. Needs 32 GB of RAM |
| 8 GB, 2-bit file | llama.cpp b13728 | Unsloth UD-IQ2_XS (24.5 GB download) | 73.6 | 76 | 77 | 44.5 s | 7,016 MiB | Slow to start on long documents, easier on normal memory |

## Every test

| Test | 12 GB, 4-bit file | 8 GB, same 4-bit file | 8 GB, 2-bit file |
| --- | --- | --- | --- |
| Speed while building, tok/s | 172 | 103 | 79 |
| 54,631-token document, first word | 10 s | 13 s | 81 s |
| Kart game, minutes | 10.2 (2 fix), 2.9, 2.1 | 4.1, 5.5, 2.8 | 7.2, 6.2, 6.9 |
| Deep sea scene, minutes | 1.0, 0.9, 0.9 (1 fix) | 3.5 (2 fix), 2.1, 1.6 | 1.7, 1.7, 2.5 |
| Flying game, minutes | 2.8, 1.8 | 2.2, 3.9 (1 fix) | 4.0, 3.9 |
| Bug hunt, hidden tests of 12 | 12, 12 | 12, 12 | 12, 12 |
| Trick questions, right of 16 | 13, 14 | 15, 14 | 14, 16 |
| Language project, hidden tests of 57 | 56, 57 | 57, 47 | 57, 54 |
| 175 coding problems | 108 (December 23) | same file, not run | 102 |
| Normal memory left at the worst moment, of 32 GB | 7.1 GB | 0.2 GB | 3.7 GB |

## Speed when another program holds 8 GB of normal memory

| Setup | Before | With 8 GB held |
| --- | --- | --- |
| 12 GB, 4-bit file | 179.2 | 173.5 |
| 8 GB, same 4-bit file | 93.8 | 68.1 |
| 8 GB, 2-bit file | 86.1 | 82.8 |

## Key Catches & Fixes

- **It is not a real 8 GB card:** It is a 12 GB card with 4 GB taken away, logged after every test. A real 8 GB card is usually a slower chip too, so expect longer waits. A PC with 16 GB of normal memory was not tested.
- **The long wait is the app, not the 2-bit file:** In llama.cpp the 4-bit file waited even longer for the same document, 93 seconds with the whole card.
- **102 and 108 of 175 is no clear difference:** A paired sign test gives p = 0.29. That does not prove they are equal either.
- **One kart game has nobody to race:** In the 12 GB setup's third kart game the other karts never leave the start line. We found that after the runs were counted, so it is listed here. It is not in the video.
- **Strata's automatic size did not see our other program:** It took too much of the card, so those first runs were thrown away and the size was set by hand.

## Playable HTML Builds

| Build | Kind | Engine | Measured Result | File |
| --- | --- | --- | --- | --- |
| Kart game (12 GB, 4-bit file, run 1) | 3D Game | Qwen4 35B, 12 GB, 4-bit file | 10.2 min | 103,422 tok | 2 fixes | [kart_12gb_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_12gb_1.html) |
| Kart game (12 GB, 4-bit file, run 2) | 3D Game | Qwen4 35B, 12 GB, 4-bit file | 2.9 min | 29,932 tok | first try | [kart_12gb_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_12gb_2.html) |
| Kart game (12 GB, 4-bit file, run 3) | 3D Game | Qwen4 35B, 12 GB, 4-bit file | 2.1 min | 21,721 tok | first try | [kart_12gb_3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_12gb_3.html) |
| Deep sea scene (12 GB, 4-bit file, run 1) | 3D Scene | Qwen4 35B, 12 GB, 4-bit file | 1.0 min | 10,433 tok | first try | [coral_12gb_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_12gb_1.html) |
| Deep sea scene (12 GB, 4-bit file, run 2) | 3D Scene | Qwen4 35B, 12 GB, 4-bit file | 0.9 min | 9,650 tok | first try | [coral_12gb_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_12gb_2.html) |
| Deep sea scene (12 GB, 4-bit file, run 3) | 3D Scene | Qwen4 35B, 12 GB, 4-bit file | 0.9 min | 10,897 tok | 1 fix | [coral_12gb_3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_12gb_3.html) |
| Flying game (12 GB, 4-bit file, run 1) | 3D Game | Qwen4 35B, 12 GB, 4-bit file | 2.8 min | 28,023 tok | first try | [flight_12gb_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/flight_12gb_1.html) |
| Flying game (12 GB, 4-bit file, run 2) | 3D Game | Qwen4 35B, 12 GB, 4-bit file | 1.8 min | 17,659 tok | first try | [flight_12gb_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/flight_12gb_2.html) |
| Kart game (8 GB, same 4-bit file, run 1) | 3D Game | Qwen4 35B, 8 GB, same 4-bit file | 4.1 min | 24,942 tok | first try | [kart_8gb_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_8gb_1.html) |
| Kart game (8 GB, same 4-bit file, run 2) | 3D Game | Qwen4 35B, 8 GB, same 4-bit file | 5.5 min | 33,820 tok | first try | [kart_8gb_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_8gb_2.html) |
| Kart game (8 GB, same 4-bit file, run 3) | 3D Game | Qwen4 35B, 8 GB, same 4-bit file | 2.8 min | 18,170 tok | first try | [kart_8gb_3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_8gb_3.html) |
| Deep sea scene (8 GB, same 4-bit file, run 1) | 3D Scene | Qwen4 35B, 8 GB, same 4-bit file | 3.5 min | 23,205 tok | 2 fixes | [coral_8gb_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_8gb_1.html) |
| Deep sea scene (8 GB, same 4-bit file, run 2) | 3D Scene | Qwen4 35B, 8 GB, same 4-bit file | 2.1 min | 12,127 tok | first try | [coral_8gb_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_8gb_2.html) |
| Deep sea scene (8 GB, same 4-bit file, run 3) | 3D Scene | Qwen4 35B, 8 GB, same 4-bit file | 1.6 min | 9,889 tok | first try | [coral_8gb_3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_8gb_3.html) |
| Flying game (8 GB, same 4-bit file, run 1) | 3D Game | Qwen4 35B, 8 GB, same 4-bit file | 2.2 min | 12,841 tok | first try | [flight_8gb_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/flight_8gb_1.html) |
| Flying game (8 GB, same 4-bit file, run 2) | 3D Game | Qwen4 35B, 8 GB, same 4-bit file | 3.9 min | 24,064 tok | 1 fix | [flight_8gb_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/flight_8gb_2.html) |
| Kart game (8 GB, 2-bit file, run 1) | 3D Game | Qwen4 35B, 8 GB, 2-bit file | 7.2 min | 34,456 tok | first try | [kart_8gb_small_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_8gb_small_1.html) |
| Kart game (8 GB, 2-bit file, run 2) | 3D Game | Qwen4 35B, 8 GB, 2-bit file | 6.2 min | 28,641 tok | first try | [kart_8gb_small_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_8gb_small_2.html) |
| Kart game (8 GB, 2-bit file, run 3) | 3D Game | Qwen4 35B, 8 GB, 2-bit file | 6.9 min | 33,231 tok | first try | [kart_8gb_small_3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/kart_8gb_small_3.html) |
| Deep sea scene (8 GB, 2-bit file, run 1) | 3D Scene | Qwen4 35B, 8 GB, 2-bit file | 1.7 min | 8,040 tok | first try | [coral_8gb_small_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_8gb_small_1.html) |
| Deep sea scene (8 GB, 2-bit file, run 2) | 3D Scene | Qwen4 35B, 8 GB, 2-bit file | 1.7 min | 8,128 tok | first try | [coral_8gb_small_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_8gb_small_2.html) |
| Deep sea scene (8 GB, 2-bit file, run 3) | 3D Scene | Qwen4 35B, 8 GB, 2-bit file | 2.5 min | 12,002 tok | first try | [coral_8gb_small_3.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/coral_8gb_small_3.html) |
| Flying game (8 GB, 2-bit file, run 1) | 3D Game | Qwen4 35B, 8 GB, 2-bit file | 4.0 min | 19,224 tok | first try | [flight_8gb_small_1.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/flight_8gb_small_1.html) |
| Flying game (8 GB, 2-bit file, run 2) | 3D Game | Qwen4 35B, 8 GB, 2-bit file | 3.9 min | 18,796 tok | first try | [flight_8gb_small_2.html](https://ar5en1c.github.io/ai-receipts/demos/qwen4-35b-8gb-vs-12gb/flight_8gb_small_2.html) |

## Sources & Links

- [Unsloth's Qwen4 35B A3B files](https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF)
- [Unsloth's own scores](https://unsloth.ai/docs/basics/dynamic-3.0-ggufs/unsloth-dynamic-3.5-ggufs)
- [Strata](https://github.com/Niko1221/Strata)
- [Qwen4 35B full settings: the eight-app test](https://youtu.be/T95qu8sjOds)

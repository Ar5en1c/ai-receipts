# Cortheon v2 on 12 GB: 2-Bit Local Model From 26.7% to 80.0% on AIME 2025

- **Date:** 2026-12-01
- **Hardware:** NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), Windows 11
- **Video:** [Watch on YouTube](https://youtu.be/p1F9Mg2RPeE)

> Turns frozen 2-bit Qwen3.8-27B-UD-IQ2_S from 4/15 (26.7%) to 12/15 (80.0%, McNemar p = 0.00781) on AIME 2025 Part I, at a 4.62x latency cost.

Independent Windows 11 + RTX 5070 12 GB + llama-server b12864 verification of ashhart/Cortheon v2 on MathArena AIME 2025 Part I, cortheon showdown, PR #13 reasoning_budget_tokens, and native Windows sandbox security.

**The claim we tested:** Cortheon v2 can lift a frozen 2-bit 27B model on hard competition math without touching its weights.

## Exact Reproducible Commands

### llama.cpp b12864 (4 Parallel Slots x 8K ctx for Cortheon B=4)
- **Engine:** llama.cpp b12864 (CUDA 13.5)
- **Model:** `Qwen3.8-27B-UD-IQ2_S.gguf (7.84 GB)`

```bash
llama-server -m Qwen3.8-27B-UD-IQ2_S.gguf -ngl 99 -c 32768 -np 4 -fa on -ctk q8_0 -ctv q8_0 --reasoning-budget -1
```

## Measured Speed & Fit Scoreboard

| Arm | Engine | Model | Short tok/s | 8K tok/s | 32K tok/s | 32K Prefill / TTFT | Peak VRAM | Notes |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| Cortheon v2 (ReasonForge W1+W2) | llama.cpp b12864 (np=4) | Qwen3.8-27B-UD-IQ2_S | 32.3/slot (~129 agg) | 12/15 AIME (80.0%) | 363.0s avg/prob | 33,078 tok avg | 9,973-10,307 MiB | +8/-0 vs Vanilla (p=0.00781), +6/-0 vs Maj@4 (p=0.03125), 6/9 on hardest #7-#15 |
| Maj@4 Parallel Prose Voting | llama.cpp b12864 (np=4) | Qwen3.8-27B-UD-IQ2_S | 32.3/slot | 6/15 AIME (40.0%) | 81.4s avg/prob | 8,972 tok avg | 9,973-10,307 MiB | +3/-1 vs Vanilla (p=0.625 ns), 0/9 on hardest half #7-#15 |
| Vanilla Single Prose Call | llama.cpp b12864 | Qwen3.8-27B-UD-IQ2_S | 51.8 (1-slot) | 4/15 AIME (26.7%) | 78.5s avg/prob | 4,160 tok avg | 9,973-10,307 MiB | Baseline: 1/9 on hardest half #7-#15 |

## Official MathArena/aime_2025 Part I Summary (15/15 Paired Problems)

| Arm | Accuracy [95% Wilson CI] | Avg Wall | Avg Calls | Avg Tokens | Total Wall | McNemar p |
| --- | --- | --- | --- | --- | --- | --- |
| vanilla_b1 (tb=1500) | 4/15 (26.7%) [10.9, 52.0] | 78.5 s | 1.00 | 4,160 | 19.6 min | Baseline |
| maj4_prose (B=4) | 6/15 (40.0%) [19.8, 64.2] | 81.4 s | 4.00 | 8,972 | 20.3 min | 0.6250 vs Vanilla |
| cortheon_full (Wave 1+2) | 12/15 (80.0%) [54.8, 93.0] | 363.0 s | 9.53 | 33,078 | 90.7 min | 0.00781 vs Vanilla / 0.03125 vs Maj@4 |

## Live cortheon showdown (3 Built-In Knockout Duels)

| Duel | Vanilla (Qwen3.8-27B-UD-IQ2_S) | Cortheon v2 (B=4, Same Weights) |
| --- | --- | --- |
| 1. Automaton Combinatorics (L=14) | FAIL (1773, 34.6 s) | PASS (54662, 52.1 s) |
| 2. Weighted Constrained 4-Coloring | FAIL (82, 40.0 s) | PASS (88, 39.0 s) |
| 3. Exact Rational Parser | PASS (45.8 s) | PASS (204.6 s) |
| Total | 1/3 (120.4 s) | 3/3 (295.7 s) |

## Key Catches & Fixes

- **4.62x Latency and 7.95x Token Tax:** Cortheon averaged 363.0 s, 33,078 tokens, and 9.53 LLM calls per problem, including a 17.1-min (1,023.5 s, 20 calls, 91,005 tok) failure spiral on AIME25_11.
- **Zero OS Sandbox on Native Windows (commit 193971e):** Stock sandbox_backend() reported POSIX rlimit on Windows where Python's resource module does not exist. Sandboxed scripts read ~/.gitconfig (237 bytes), wrote outside tempdir, and bound TCP sockets once SYSTEMROOT was restored. Run inside WSL2 with bwrap or Docker.
- **Stock Windows Timeout Crash (flash_forge/sandbox.py:99,413):** Stock timeout cleanup calls Unix os.killpg(proc.pid, signal.SIGKILL) inside except OSError:, raising AttributeError on Windows and crashing TemporaryDirectory cleanup with WinError 32. Changing both blocks to except (AttributeError, OSError): proc.kill() fixes timeouts.

## Sources & Links

- [ashhart/Cortheon (MIT, commit 193971e)](https://github.com/ashhart/Cortheon)
- [YouTube Episode](https://youtu.be/p1F9Mg2RPeE)

# Contributing to AI Receipts

Thanks for sharing real hardware benchmarks and reproducible local AI receipts.

## Ways to Contribute

1. **Submit your GPU receipt:** Run `python scripts/run_receipt.py --url http://127.0.0.1:8080` and open the link it prints, or open a GitHub Discussion with the **Submit Your GPU Receipt** template and fill in your exact GPU, VRAM, OS, engine version, CLI flags, model/quant, decode tok/s, and prefill tok/s.
2. **Request tomorrow's test:** Open a GitHub Discussion using the **Request Next Test** template and tell us which model, engine, or tool matters for 8 GB to 32 GB consumer GPUs.
3. **Add or fix a receipt via Pull Request:**
   - Use `python3 scripts/import_episode.py` to generate episode markdown and update `docs/data/episodes.json`.
   - Always run `python3 scripts/import_episode.py --check` before committing.

## Leaderboard scores

[The leaderboard](https://ar5en1c.github.io/ai-receipts/leaderboard.html) reads the `results` list in each `episodes/<slug>/receipt.json`. Add a row there, run `python3 scripts/import_episode.py --from-receipt episodes/<slug>/receipt.json`, and the page ranks it. Only episodes with `"status": "published"` count.

```json
"results": [
  {"job": "minilisp", "model": "Qwen4 35B", "setup": "Strata, 4-bit, our settings", "tier": "12gb",
   "runs": [{"passed": 57, "of": 57, "minutes": 21.3}, {"passed": 57, "of": 57, "minutes": 13.5}], "speed": 169}
]
```

- `job`: `minilisp` (57 tests), `sheet` (60) or `bugfix` (12).
- `tier`: `8gb`, `12gb` or `mac`. Use the memory the run was really held to.
- `model`: spell it the same way every time, or it shows up as two models.
- List every run, zeros too. `minutes`, `speed` and `note` are optional.

## Ground Rules

- **Real numbers only:** Every tok/s, TTFT, VRAM, and pass/fail metric must come from a real run on real hardware. Include your exact CLI flags and engine build/version.
- **No personal paths or IPs:** Strip usernames, personal home folders, local LAN IPs, and tokens before committing.
- **1 GPU job at a time:** Note if anything else was using VRAM or system RAM during your run, or if shared GPU memory spilled into host RAM.

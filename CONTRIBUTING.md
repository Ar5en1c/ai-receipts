# Contributing to AI Receipts

Thanks for sharing real hardware benchmarks and reproducible local AI receipts.

## Ways to Contribute

1. **Submit your GPU receipt:** Run `python scripts/run_receipt.py --url http://127.0.0.1:8080` and open the link it prints, or open a GitHub Discussion with the **Submit Your GPU Receipt** template and fill in your exact GPU, VRAM, OS, engine version, CLI flags, model/quant, decode tok/s, and prefill tok/s.
2. **Request tomorrow's test:** Open a GitHub Discussion using the **Request Next Test** template and tell us which model, engine, or tool matters for 8 GB to 32 GB consumer GPUs.
3. **Add or fix a receipt via Pull Request:**
   - Use `python3 scripts/import_episode.py` to generate episode markdown and update `docs/data/episodes.json`.
   - Always run `python3 scripts/import_episode.py --check` before committing.

## Ground Rules

- **Real numbers only:** Every tok/s, TTFT, VRAM, and pass/fail metric must come from a real run on real hardware. Include your exact CLI flags and engine build/version.
- **No personal paths or IPs:** Strip usernames, personal home folders, local LAN IPs, and tokens before committing.
- **1 GPU job at a time:** Note if anything else was using VRAM or system RAM during your run, or if shared GPU memory spilled into host RAM.

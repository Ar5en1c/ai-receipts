window.__AI_RECEIPTS_DATA__ = {
  "channel": "@AIReceiptsShow",
  "channel_url": "https://www.youtube.com/@AIReceiptsShow",
  "episode_count": 11,
  "demo_count": 109,
  "episodes": [
    {
      "slug": "qwen4-35b-8gb-vs-12gb",
      "title": "Qwen4 35B on an 8 GB card and a 12 GB card",
      "short_title": "Qwen4 35B on 8 GB vs 12 GB",
      "date": "2027-01-01",
      "status": "published",
      "youtube_url": "https://youtu.be/GBeOx2b4DHM",
      "youtube_id": "GBeOx2b4DHM",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11. For the 8 GB runs another program held 4,032 MiB or more of the card the whole time.",
      "tags": [
        "8GB VRAM",
        "12GB VRAM",
        "RTX 5070",
        "Qwen4 35B-A3B",
        "Strata",
        "llama.cpp",
        "Unsloth",
        "Three.js"
      ],
      "headline": "With 4 GB taken away, Qwen4 35B still built every game. It wrote about 103 tokens a second instead of 172, and it filled almost all of 32 GB of normal memory.",
      "summary": "One model, three setups, the same prompts, a 64K window, the maker's own sampling, thinking on high. Three runs of the kart game and the sea scene, two of the flying game, bug hunt, questions and language project, one of the 175 coding problems. Up to three fixes per build.",
      "claim": "Unsloth's own table puts the 2-bit file level with the full model on normal coding, and lower on long agent tests.",
      "best_decode_tok_s": 149.6,
      "peak_vram_mib": 10143,
      "commands": [
        {
          "label": "12 GB, 4-bit file",
          "engine": "Strata (Windows)",
          "model": "Unsloth UD-IQ4_XS (32 GB download)",
          "command": "Strata app, Qwen4 35B A3B, UD-IQ4_XS, 64K window, expert cache on auto"
        },
        {
          "label": "8 GB, same 4-bit file",
          "engine": "Strata (Windows)",
          "model": "Unsloth UD-IQ4_XS (32 GB download)",
          "command": "Strata app, Qwen4 35B A3B, UD-IQ4_XS, 64K window, --expert-cache 1700 (about 7 GB of the card)"
        },
        {
          "label": "8 GB, 2-bit file",
          "engine": "llama.cpp b13728",
          "model": "Unsloth UD-IQ2_XS (24.5 GB download)",
          "command": "llama-server -m Qwen4-35B-A3B-UD-IQ2_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --load-mode mmap --lazy-mode on -ngl 999 -cmoe --moe-cache-mib 3584 --cache-ram 0"
        }
      ],
      "scoreboard": [
        {
          "arm": "12 GB, 4-bit file",
          "engine": "Strata (Windows)",
          "model": "Unsloth UD-IQ4_XS (32 GB download)",
          "short_tok_s": "149.6",
          "tok_s_8k": "155",
          "tok_s_32k": "159",
          "ttft_32k": "5.4 s",
          "vram": "10,143 MiB",
          "notes": "The fastest of the three",
          "command_index": 0
        },
        {
          "arm": "8 GB, same 4-bit file",
          "engine": "Strata (Windows)",
          "model": "Unsloth UD-IQ4_XS (32 GB download)",
          "short_tok_s": "108.74",
          "tok_s_8k": "95",
          "tok_s_32k": "96",
          "ttft_32k": "7.2 s",
          "vram": "7,044 MiB",
          "notes": "The same file, slower. Needs 32 GB of RAM",
          "command_index": 1
        },
        {
          "arm": "8 GB, 2-bit file",
          "engine": "llama.cpp b13728",
          "model": "Unsloth UD-IQ2_XS (24.5 GB download)",
          "short_tok_s": "73.6",
          "tok_s_8k": "76",
          "tok_s_32k": "77",
          "ttft_32k": "44.5 s",
          "vram": "7,016 MiB",
          "notes": "Slow to start on long documents, easier on normal memory",
          "command_index": 2
        }
      ],
      "tables": [
        {
          "title": "Every test",
          "columns": [
            "Test",
            "12 GB, 4-bit file",
            "8 GB, same 4-bit file",
            "8 GB, 2-bit file"
          ],
          "rows": [
            [
              "Speed while building, tok/s",
              "172",
              "103",
              "79"
            ],
            [
              "54,631-token document, first word",
              "10 s",
              "13 s",
              "81 s"
            ],
            [
              "Kart game, minutes",
              "10.2 (2 fix), 2.9, 2.1",
              "4.1, 5.5, 2.8",
              "7.2, 6.2, 6.9"
            ],
            [
              "Deep sea scene, minutes",
              "1.0, 0.9, 0.9 (1 fix)",
              "3.5 (2 fix), 2.1, 1.6",
              "1.7, 1.7, 2.5"
            ],
            [
              "Flying game, minutes",
              "2.8, 1.8",
              "2.2, 3.9 (1 fix)",
              "4.0, 3.9"
            ],
            [
              "Bug hunt, hidden tests of 12",
              "12, 12",
              "12, 12",
              "12, 12"
            ],
            [
              "Trick questions, right of 16",
              "13, 14",
              "15, 14",
              "14, 16"
            ],
            [
              "Language project, hidden tests of 57",
              "56, 57",
              "57, 47",
              "57, 54"
            ],
            [
              "175 coding problems",
              "108 (December 23)",
              "same file, not run",
              "102"
            ],
            [
              "Normal memory left at the worst moment, of 32 GB",
              "7.1 GB",
              "0.2 GB",
              "3.7 GB"
            ]
          ]
        },
        {
          "title": "Speed when another program holds 8 GB of normal memory",
          "columns": [
            "Setup",
            "Before",
            "With 8 GB held"
          ],
          "rows": [
            [
              "12 GB, 4-bit file",
              179.2,
              173.5
            ],
            [
              "8 GB, same 4-bit file",
              93.8,
              68.1
            ],
            [
              "8 GB, 2-bit file",
              86.1,
              82.8
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "It is not a real 8 GB card",
          "detail": "It is a 12 GB card with 4 GB taken away, logged after every test. A real 8 GB card is usually a slower chip too, so expect longer waits. A PC with 16 GB of normal memory was not tested."
        },
        {
          "title": "The long wait is the app, not the 2-bit file",
          "detail": "In llama.cpp the 4-bit file waited even longer for the same document, 93 seconds with the whole card."
        },
        {
          "title": "102 and 108 of 175 is no clear difference",
          "detail": "A paired sign test gives p = 0.29. That does not prove they are equal either."
        },
        {
          "title": "One kart game has nobody to race",
          "detail": "In the 12 GB setup's third kart game the other karts never leave the start line. We found that after the runs were counted, so it is listed here. It is not in the video."
        },
        {
          "title": "Strata's automatic size did not see our other program",
          "detail": "It took too much of the card, so those first runs were thrown away and the size was set by hand."
        }
      ],
      "sources": [
        {
          "label": "Unsloth's Qwen4 35B A3B files",
          "url": "https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF"
        },
        {
          "label": "Unsloth's own scores",
          "url": "https://unsloth.ai/docs/basics/dynamic-3.0-ggufs/unsloth-dynamic-3.5-ggufs"
        },
        {
          "label": "Strata",
          "url": "https://github.com/Niko1221/Strata"
        },
        {
          "label": "Qwen4 35B full settings: the eight-app test",
          "url": "https://youtu.be/T95qu8sjOds"
        }
      ],
      "demos": [
        {
          "title": "Kart game (12 GB, 4-bit file, run 1)",
          "file": "kart_12gb_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "10.2 min | 103,422 tok | 2 fixes",
          "notes": "The first try was a blank white page. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (12 GB, 4-bit file, run 2)",
          "file": "kart_12gb_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "2.9 min | 29,932 tok | first try",
          "notes": "The middle run, in the video. The big GO sign never goes away. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (12 GB, 4-bit file, run 3)",
          "file": "kart_12gb_3.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "2.1 min | 21,721 tok | first try",
          "notes": "You can drive it, but the other three karts never leave the start line, and the self-driving mode jerks left and right. Add #demo to the address and it plays itself."
        },
        {
          "title": "Deep sea scene (12 GB, 4-bit file, run 1)",
          "file": "coral_12gb_1.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "1.0 min | 10,433 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Deep sea scene (12 GB, 4-bit file, run 2)",
          "file": "coral_12gb_2.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "0.9 min | 9,650 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Deep sea scene (12 GB, 4-bit file, run 3)",
          "file": "coral_12gb_3.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "0.9 min | 10,897 tok | 1 fix",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Flying game (12 GB, 4-bit file, run 1)",
          "file": "flight_12gb_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "2.8 min | 28,023 tok | first try",
          "notes": "Fly through the gates. Add #demo to the address and it plays itself."
        },
        {
          "title": "Flying game (12 GB, 4-bit file, run 2)",
          "file": "flight_12gb_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 12 GB, 4-bit file",
          "metrics": "1.8 min | 17,659 tok | first try",
          "notes": "Little pine trees, and it flies the whole course by itself. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (8 GB, same 4-bit file, run 1)",
          "file": "kart_8gb_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "4.1 min | 24,942 tok | first try",
          "notes": "The middle run, in the video. Very dark. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (8 GB, same 4-bit file, run 2)",
          "file": "kart_8gb_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "5.5 min | 33,820 tok | first try",
          "notes": "One of the best looking ones. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (8 GB, same 4-bit file, run 3)",
          "file": "kart_8gb_3.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "2.8 min | 18,170 tok | first try",
          "notes": "Dark, with cranes over the water. Add #demo to the address and it plays itself."
        },
        {
          "title": "Deep sea scene (8 GB, same 4-bit file, run 1)",
          "file": "coral_8gb_1.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "3.5 min | 23,205 tok | 2 fixes",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Deep sea scene (8 GB, same 4-bit file, run 2)",
          "file": "coral_8gb_2.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "2.1 min | 12,127 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Deep sea scene (8 GB, same 4-bit file, run 3)",
          "file": "coral_8gb_3.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "1.6 min | 9,889 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Flying game (8 GB, same 4-bit file, run 1)",
          "file": "flight_8gb_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "2.2 min | 12,841 tok | first try",
          "notes": "A yellow marker sits on top of the plane. Add #demo to the address and it plays itself."
        },
        {
          "title": "Flying game (8 GB, same 4-bit file, run 2)",
          "file": "flight_8gb_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, same 4-bit file",
          "metrics": "3.9 min | 24,064 tok | 1 fix",
          "notes": "The first try opened almost empty. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (8 GB, 2-bit file, run 1)",
          "file": "kart_8gb_small_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "7.2 min | 34,456 tok | first try",
          "notes": "The kerb stripes go straight across the road. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (8 GB, 2-bit file, run 2)",
          "file": "kart_8gb_small_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "6.2 min | 28,641 tok | first try",
          "notes": "Very dark, and the timer and speed are drawn twice, because it left two drafts of its code in one page. Add #demo to the address and it plays itself."
        },
        {
          "title": "Kart game (8 GB, 2-bit file, run 3)",
          "file": "kart_8gb_small_3.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "6.9 min | 33,231 tok | first try",
          "notes": "The middle run, in the video. Big finish arch and colored containers. Add #demo to the address and it plays itself."
        },
        {
          "title": "Deep sea scene (8 GB, 2-bit file, run 1)",
          "file": "coral_8gb_small_1.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "1.7 min | 8,040 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Deep sea scene (8 GB, 2-bit file, run 2)",
          "file": "coral_8gb_small_2.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "1.7 min | 8,128 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Deep sea scene (8 GB, 2-bit file, run 3)",
          "file": "coral_8gb_small_3.html",
          "kind": "3D Scene",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "2.5 min | 12,002 tok | first try",
          "notes": "Three buttons: light, glow and camera."
        },
        {
          "title": "Flying game (8 GB, 2-bit file, run 1)",
          "file": "flight_8gb_small_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "4.0 min | 19,224 tok | first try",
          "notes": "Rivers and islands. When it flies itself, it circles the second ring. Add #demo to the address and it plays itself."
        },
        {
          "title": "Flying game (8 GB, 2-bit file, run 2)",
          "file": "flight_8gb_small_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B, 8 GB, 2-bit file",
          "metrics": "3.9 min | 18,796 tok | first try",
          "notes": "Flies itself around the course. Add #demo to the address and it plays itself."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "Strata, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 56,
              "of": 57,
              "minutes": 32.7
            },
            {
              "passed": 57,
              "of": 57,
              "minutes": 14.2
            }
          ],
          "speed": 149.6
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "Strata, 4-bit",
          "tier": "8gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 27.3
            },
            {
              "passed": 47,
              "of": 57,
              "minutes": 31.4
            }
          ],
          "speed": 108.7
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 2-bit",
          "tier": "8gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 34.4
            },
            {
              "passed": 54,
              "of": 57,
              "minutes": 70.8
            }
          ],
          "speed": 73.6
        },
        {
          "job": "bugfix",
          "model": "Qwen4 35B",
          "setup": "Strata, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.3
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.2
            }
          ],
          "speed": 149.6
        },
        {
          "job": "bugfix",
          "model": "Qwen4 35B",
          "setup": "Strata, 4-bit",
          "tier": "8gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.5
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.4
            }
          ],
          "speed": 108.7
        },
        {
          "job": "bugfix",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 2-bit",
          "tier": "8gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.7
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.7
            }
          ],
          "speed": 73.6
        }
      ]
    },
    {
      "slug": "muse-glimmer-vs-qwen4-12gb",
      "title": "Muse Glimmer 1.5 30B vs Qwen4 35B, Mellum 2.1 and Minico M2.1 on a 12 GB GPU",
      "short_title": "Muse Glimmer 1.5 vs Qwen4 on 12 GB",
      "date": "2026-12-29",
      "status": "published",
      "youtube_url": "https://youtu.be/gmQxeIuAdW8",
      "youtube_id": "gmQxeIuAdW8",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Muse Glimmer 1.5",
        "Qwen4 35B-A3B",
        "Mellum 2.1",
        "Minico M2.1",
        "llama.cpp",
        "Three.js"
      ],
      "headline": "Muse Glimmer 1.5 at 3-bit uses 11.2 GB of a 12 GB card and built both flying games with one fix each. Qwen4 35B built them faster and first try, and it needs 32 GB of normal memory too.",
      "summary": "Four models, the same prompts, a 64K window, each maker's own sampling, thinking on high (Mellum has no such setting). Two runs of every build and the bug hunt, one run of the trick questions and the language project.",
      "claim": "ISTA says its 3-bit Muse keeps 99.7 percent of the original's score. We could not run the original here to check.",
      "best_decode_tok_s": 265.75,
      "peak_vram_mib": 11646,
      "commands": [
        {
          "label": "Muse Glimmer 1.5 30B",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "ISTA GSQ-RCO IQ3_XXS (12.63 GB)",
          "command": "llama-server -m Muse-Glimmer-1.5-30B-GSQ-RCO-IQ3_XXS.gguf -ngl 99 -c 65536 -ctk q8_0 -ctv q8_0 -fa on -np 1 --cache-ram 0 --jinja --temp 1.0 --top-p 0.95 --top-k 64 --min-p 0"
        },
        {
          "label": "Qwen4 35B",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "Unsloth UD-IQ4_XS",
          "command": "llama-server -m Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU -c 65536 -ctk q8_0 -ctv q8_0 -fa on -np 1 -ngl 999 -cmoe --moe-cache-mib 7680 --load-mode mmap --lazy-mode on --cache-ram 0 --jinja --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0"
        },
        {
          "label": "Mellum 2.1 12B",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "Q6_K (10.88 GB)",
          "command": "llama-server -m Mellum2.1-12B-A2.5B-Thinking-Q6_K.gguf -ngl 99 -c 65536 -ctk q8_0 -ctv q8_0 -fa on -np 1 --cache-ram 0 --jinja --temp 0.6 --top-p 0.95 --top-k 20 --min-p 0"
        },
        {
          "label": "Minico M2.1 1.7B",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "Q6_K (1.43 GB)",
          "command": "llama-server -m Minico-M2.1-1.7B-Q6_K.gguf -ngl 99 -c 65536 -fa on -np 1 --cache-ram 0 --jinja --no-reasoning-preserve --temp 0.6 --top-p 0.95 --top-k 0 --min-p 0.05"
        }
      ],
      "scoreboard": [
        {
          "arm": "Muse Glimmer 1.5 30B",
          "engine": "llama.cpp b13728",
          "model": "ISTA GSQ-RCO IQ3_XXS (12.63 GB)",
          "short_tok_s": "49.57",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,178 MiB",
          "notes": "Both flying games work, one fix each. 57 of 57 hidden tests",
          "command_index": 0
        },
        {
          "arm": "Qwen4 35B",
          "engine": "llama.cpp b13728",
          "model": "Unsloth UD-IQ4_XS",
          "short_tok_s": "83.06",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,646 MiB",
          "notes": "Both flying games work first try. 57 of 57. Needs 32 GB of RAM",
          "command_index": 1
        },
        {
          "arm": "Mellum 2.1 12B",
          "engine": "llama.cpp b13728",
          "model": "Q6_K (10.88 GB)",
          "short_tok_s": "204.55",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,560 MiB",
          "notes": "Fast. Neither flying game works",
          "command_index": 2
        },
        {
          "arm": "Minico M2.1 1.7B",
          "engine": "llama.cpp b13728",
          "model": "Q6_K (1.43 GB)",
          "short_tok_s": "265.75",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "2,901 MiB",
          "notes": "Fastest and smallest. None of its builds worked",
          "command_index": 3
        }
      ],
      "tables": [
        {
          "title": "Every test",
          "columns": [
            "Test",
            "Muse Glimmer 1.5 30B",
            "Qwen4 35B",
            "Mellum 2.1 12B",
            "Minico M2.1 1.7B"
          ],
          "rows": [
            [
              "Flying game, minutes",
              "8.5, 10.9 (1 fix each)",
              "3.1, 3.9 (first try)",
              "did not work, twice",
              "did not work, twice"
            ],
            [
              "Music visualizer, minutes",
              "6.3, 5.7 (first try)",
              "4.2, 4.1 (first try)",
              "2.2, 1.2 (1 fix), very bare",
              "did not work, twice"
            ],
            [
              "Add a tunnel, minutes",
              "5.4, 12.5 (1 fix)",
              "3.7, 3.5 (first try)",
              "1.8, 2.8 (1 fix each)",
              "nothing to change"
            ],
            [
              "Bug hunt, hidden tests of 12",
              "12, 12",
              "12, 12",
              "11, 12",
              "10, 10"
            ],
            [
              "Bug hunt, seconds",
              "82, 93",
              "40, 44",
              "60, 67",
              "99, 90"
            ],
            [
              "16 trick questions, right inside 8K / 4K tokens",
              "15 / 13",
              "14 / 12",
              "12 / 10",
              "10 / 3"
            ],
            [
              "Language project, hidden tests of 57",
              "57",
              "57",
              "22",
              "8"
            ],
            [
              "Language project, minutes",
              "50",
              "66",
              "stopped after stage 2",
              "stopped after stage 2"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Muse is bigger than the card and still fits",
          "detail": "The file is 12.63 GB. 2.69 GB of it, the word table, always sits in normal memory, so the card holds 11.2 GB with a 64K window."
        },
        {
          "title": "Minico writes its token counter into the code",
          "detail": "Lines like 'Token check: about 8,000 used.' land in the middle of the page: 7 of 8 flying game pages on high, 5 of 8 on medium."
        },
        {
          "title": "Mellum's second flying game asks for a file that does not exist",
          "detail": "We put a working three.js link in a copy, and it runs: a white block, rings and balls. That copy is here and is not counted as a result."
        },
        {
          "title": "Our page checker had faults",
          "detail": "They went both ways. We fixed them and judged every finished page again with the same version."
        }
      ],
      "sources": [
        {
          "label": "Muse Glimmer 1.5 30B, ISTA's small versions",
          "url": "https://huggingface.co/ISTA-DASLab/Muse-Glimmer-1.5-30B-GSQ-RCO-GGUF"
        },
        {
          "label": "Mellum 2.1 12B",
          "url": "https://huggingface.co/JetBrains/Mellum2.1-12B-A2.5B-Thinking-GGUF"
        },
        {
          "label": "Minico M2.1 1.7B",
          "url": "https://huggingface.co/Mincofficial/Minico-M2.1-1.7B-GGUF"
        },
        {
          "label": "Qwen4 35B full settings: the eight-app test",
          "url": "https://youtu.be/T95qu8sjOds"
        }
      ],
      "demos": [
        {
          "title": "Flying game (Muse Glimmer 1.5 30B, run 2)",
          "file": "muse_flying_2.html",
          "kind": "3D Game",
          "engine": "Muse Glimmer 1.5 30B",
          "metrics": "10.9 min | 29,438 tok | 1 fix",
          "notes": "The mountain one from the opening. Add #demo to the address and it flies itself."
        },
        {
          "title": "Flying game (Muse Glimmer 1.5 30B, run 1)",
          "file": "muse_flying_1.html",
          "kind": "3D Game",
          "engine": "Muse Glimmer 1.5 30B",
          "metrics": "8.5 min | 23,112 tok | 1 fix",
          "notes": "Snowy hills and big gates."
        },
        {
          "title": "Flying game (Qwen4 35B, run 1)",
          "file": "qwen4_flying_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B",
          "metrics": "3.1 min | 15,063 tok | first try",
          "notes": "A wide green valley."
        },
        {
          "title": "Flying game (Qwen4 35B, run 2)",
          "file": "qwen4_flying_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B",
          "metrics": "3.9 min | 17,189 tok | first try",
          "notes": "The second try, also a green valley."
        },
        {
          "title": "Flying game (Mellum 2.1 12B, run 1)",
          "file": "mellum_flying_1.html",
          "kind": "3D Game",
          "engine": "Mellum 2.1 12B",
          "metrics": "4.9 min | 50,714 tok | never worked, 3 fixes",
          "notes": "Does not work: the camera sits under the ground."
        },
        {
          "title": "Flying game (Mellum 2.1 12B, run 2)",
          "file": "mellum_flying_2.html",
          "kind": "3D Game",
          "engine": "Mellum 2.1 12B",
          "metrics": "5.2 min | 52,877 tok | never worked, 3 fixes",
          "notes": "Does not work: it asks for a three.js file that does not exist."
        },
        {
          "title": "Flying game (Minico M2.1 1.7B, run 1)",
          "file": "minico_flying_1.html",
          "kind": "3D Game",
          "engine": "Minico M2.1 1.7B",
          "metrics": "4.5 min | 67,844 tok | never worked, 3 fixes",
          "notes": "Does not work: its own token counter is in the middle of its code."
        },
        {
          "title": "Music visualizer (Muse Glimmer 1.5 30B, run 1)",
          "file": "muse_music_1.html",
          "kind": "Web App",
          "engine": "Muse Glimmer 1.5 30B",
          "metrics": "6.2 min | 17,365 tok | first try",
          "notes": "Press play. It has sound."
        },
        {
          "title": "Music visualizer (Muse Glimmer 1.5 30B, run 2)",
          "file": "muse_music_2.html",
          "kind": "Web App",
          "engine": "Muse Glimmer 1.5 30B",
          "metrics": "5.7 min | 15,778 tok | first try",
          "notes": "Press play. Three color themes."
        },
        {
          "title": "Music visualizer (Qwen4 35B, run 1)",
          "file": "qwen4_music_1.html",
          "kind": "Web App",
          "engine": "Qwen4 35B",
          "metrics": "4.2 min | 19,908 tok | first try",
          "notes": "Press play. It has sound."
        },
        {
          "title": "Music visualizer (Qwen4 35B, run 2)",
          "file": "qwen4_music_2.html",
          "kind": "Web App",
          "engine": "Qwen4 35B",
          "metrics": "4.1 min | 18,816 tok | first try",
          "notes": "Press play. It has sound."
        },
        {
          "title": "Music visualizer (Mellum 2.1 12B, run 1)",
          "file": "mellum_music_1.html",
          "kind": "Web App",
          "engine": "Mellum 2.1 12B",
          "metrics": "2.2 min | 23,274 tok | first try",
          "notes": "Works, with three flat dots."
        },
        {
          "title": "Music visualizer with a tunnel (Muse Glimmer 1.5 30B, run 1)",
          "file": "muse_tunnel_1.html",
          "kind": "Web App",
          "engine": "Muse Glimmer 1.5 30B",
          "metrics": "5.4 min | 14,216 tok | first try",
          "notes": "Press the scene button for the tunnel."
        },
        {
          "title": "Music visualizer with a tunnel (Muse Glimmer 1.5 30B, run 2)",
          "file": "muse_tunnel_2.html",
          "kind": "Web App",
          "engine": "Muse Glimmer 1.5 30B",
          "metrics": "12.5 min | 31,249 tok | 1 fix",
          "notes": "The first try hid the play button."
        },
        {
          "title": "Music visualizer with a tunnel (Qwen4 35B, run 1)",
          "file": "qwen4_tunnel_1.html",
          "kind": "Web App",
          "engine": "Qwen4 35B",
          "metrics": "3.7 min | 14,656 tok | first try",
          "notes": "Press the scene button for the tunnel."
        },
        {
          "title": "Music visualizer with a tunnel (Qwen4 35B, run 2)",
          "file": "qwen4_tunnel_2.html",
          "kind": "Web App",
          "engine": "Qwen4 35B",
          "metrics": "3.5 min | 13,065 tok | first try",
          "notes": "Press the scene button for the tunnel."
        },
        {
          "title": "Music visualizer with a tunnel (Mellum 2.1 12B, run 2)",
          "file": "mellum_tunnel_2.html",
          "kind": "Web App",
          "engine": "Mellum 2.1 12B",
          "metrics": "2.8 min | 29,041 tok | 1 fix",
          "notes": "Not really a tunnel."
        },
        {
          "title": "Flying game (Mellum 2.1 12B, run 2, with a working link put in by us)",
          "file": "mellum_flying_2_link_fixed_by_us.html",
          "kind": "3D Game",
          "engine": "Mellum 2.1 12B",
          "metrics": "changed by hand, not a result",
          "notes": "A white block, rings and balls."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Muse Glimmer 1.5 30B",
          "setup": "llama.cpp, 3-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 50.4
            }
          ],
          "speed": 49.6
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 4-bit, newer build",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 65.6
            }
          ],
          "speed": 83.1
        },
        {
          "job": "minilisp",
          "model": "Mellum 2.1 12B",
          "setup": "llama.cpp, 6-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 22,
              "of": 57,
              "minutes": 19.3,
              "note": "stopped after stage 2 of 6"
            }
          ],
          "speed": 204.6
        },
        {
          "job": "minilisp",
          "model": "Minico M2.1 1.7B",
          "setup": "llama.cpp, 6-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 8,
              "of": 57,
              "minutes": 5.6,
              "note": "stopped after stage 2 of 6"
            }
          ],
          "speed": 265.8
        },
        {
          "job": "bugfix",
          "model": "Muse Glimmer 1.5 30B",
          "setup": "llama.cpp, 3-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 1.4
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 1.5
            }
          ],
          "speed": 49.6
        },
        {
          "job": "bugfix",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 4-bit, newer build",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.7
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.7
            }
          ],
          "speed": 83.1
        },
        {
          "job": "bugfix",
          "model": "Mellum 2.1 12B",
          "setup": "llama.cpp, 6-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 11,
              "of": 12,
              "minutes": 1.0
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 1.1
            }
          ],
          "speed": 204.6
        },
        {
          "job": "bugfix",
          "model": "Minico M2.1 1.7B",
          "setup": "llama.cpp, 6-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 10,
              "of": 12,
              "minutes": 1.7
            },
            {
              "passed": 10,
              "of": 12,
              "minutes": 1.5
            }
          ],
          "speed": 265.8
        }
      ]
    },
    {
      "slug": "thinkingless-106kb-inkling2-qwen4-12gb",
      "title": "A 106 KB file on Inkling 2 Mini and Qwen4 35B: does it stop the overthinking? (12 GB GPU)",
      "short_title": "Thinkingless 106 KB on Inkling 2 Mini and Qwen4",
      "date": "2026-12-28",
      "status": "published",
      "youtube_url": "https://youtu.be/ukaX0rT3nrE",
      "youtube_id": "ukaX0rT3nrE",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Inkling 2 Mini",
        "Qwen4 35B-A3B",
        "Thinkingless",
        "llama.cpp",
        "LoRA",
        "Three.js"
      ],
      "headline": "With the small file, Inkling 2 Mini wrote the first driving game in 4.1 minutes instead of 13.3, and passed all 57 hidden tests of a small language where the plain model stopped at 40. On Qwen4 it is a small extra.",
      "summary": "One model file, loaded three ways: plain, with the small file, and with the maker's own fake file of the same size. Same prompts, 64K context, the maker's sampling, thinking on high. The driving game and the bug fix ran twice (once with the fake file), everything else once.",
      "claim": "The maker says the file cuts thinking tokens by 35 percent on a science test, without training a single weight.",
      "best_decode_tok_s": null,
      "peak_vram_mib": null,
      "commands": [
        {
          "label": "Inkling 2 Mini, plain",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "Unsloth UD-IQ3_XXS (11.7 GB)",
          "command": "llama-server -m Inkling-2-Mini-UD-IQ3_XXS.gguf -fit on -fitt 400 --cache-ram 0 -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --jinja --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0"
        },
        {
          "label": "Inkling 2 Mini with the small file (adapters/thinkingless_lora.gguf, 106 KB, from the maker's Inkling GGUF page)",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "Unsloth UD-IQ3_XXS (11.7 GB)",
          "command": "llama-server -m Inkling-2-Mini-UD-IQ3_XXS.gguf --lora thinkingless_lora.gguf -fit on -fitt 400 --cache-ram 0 -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --jinja --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0"
        },
        {
          "label": "Qwen4 35B: add this to your normal command (same file name, but from the maker's Qwen4 page)",
          "engine": "llama.cpp b13728 (Windows)",
          "model": "Unsloth UD-IQ4_XS",
          "command": "--lora-scaled thinkingless_lora.gguf:2.0"
        }
      ],
      "scoreboard": [
        {
          "arm": "Inkling 2 Mini, plain",
          "engine": "llama.cpp b13728",
          "model": "UD-IQ3_XXS",
          "short_tok_s": "-",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,076 MiB",
          "notes": "Driving game in 13.3 and 8.9 min. Small language 40 of 57",
          "command_index": 0
        },
        {
          "arm": "Inkling 2 Mini + small file",
          "engine": "llama.cpp b13728",
          "model": "UD-IQ3_XXS",
          "short_tok_s": "-",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,076 MiB",
          "notes": "Driving game in 4.1 and 7.9 min. Small language 57 of 57",
          "command_index": 1
        },
        {
          "arm": "Qwen4 35B + small file",
          "engine": "llama.cpp b13728",
          "model": "UD-IQ4_XS",
          "short_tok_s": "-",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,487 MiB",
          "notes": "Drum machine in 2.7 min, 3.4 without it. One run each",
          "command_index": 2
        }
      ],
      "tables": [
        {
          "title": "Every test",
          "columns": [
            "Test",
            "Plain",
            "Small file",
            "Fake file"
          ],
          "rows": [
            [
              "Driving game, minutes to working",
              "13.3, 8.9",
              "4.1, 7.9 (1 fix)",
              "12.9 (1 fix)"
            ],
            [
              "Driving game, thinking tokens in the first answer",
              "35,353, 23,187",
              "5,460, 5,652",
              "20,612"
            ],
            [
              "Bug fix, hidden tests of 12",
              "12, 12",
              "12, 12",
              "12"
            ],
            [
              "Bug fix, seconds",
              "58, 76",
              "40, 33",
              "41"
            ],
            [
              "16 trick questions, right",
              "15",
              "15",
              "14"
            ],
            [
              "Thinking on 15 of them (all three ran out of room on one)",
              "42,665",
              "35,830 (16% less)",
              "42,338 (1% less)"
            ],
            [
              "Small language, hidden tests of 57",
              "40 (out of room 7 times)",
              "57 (41 min)",
              "not run"
            ],
            [
              "Qwen4 drum machine, minutes",
              "3.4",
              "2.7",
              "3.9"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Keep the thinking on high",
          "detail": "On the maker's own science test, the small file makes Inkling worse when thinking is set to none: 87% down to 77%."
        },
        {
          "title": "Two files, one name",
          "detail": "The Inkling file and the Qwen4 file are both called thinkingless_lora.gguf. Keep them in separate folders."
        },
        {
          "title": "One of our own checks missed a fault",
          "detail": "Plain Qwen4's first drum machine had buttons too thin to click and our checker let it through. We set that run aside and did it again. Both pages are here."
        }
      ],
      "sources": [
        {
          "label": "The small file for Inkling 2 Mini (adapters folder)",
          "url": "https://huggingface.co/Ash-Eriga/Inkling-2-Mini-Thinkingless-GGUF"
        },
        {
          "label": "The small file for Qwen4 35B (adapters folder)",
          "url": "https://huggingface.co/Ash-Eriga/Qwen4-35B-A3B-Thinkingless"
        },
        {
          "label": "How the maker built it",
          "url": "https://huggingface.co/Ash-Eriga/Inkling-2-Mini-Thinkingless"
        },
        {
          "label": "Inkling 2 Mini GGUF",
          "url": "https://huggingface.co/unsloth/Inkling-2-Mini-GGUF"
        },
        {
          "label": "Qwen4 35B full settings: the eight-app test",
          "url": "https://youtu.be/T95qu8sjOds"
        }
      ],
      "demos": [
        {
          "title": "Night driving game (Inkling 2 Mini, plain, run 1)",
          "file": "inkling_plain_driving_1.html",
          "kind": "3D Game",
          "engine": "Inkling 2 Mini, plain",
          "metrics": "13.2 min | 49,409 tok | first try",
          "notes": "13 minutes, and most of it was thinking."
        },
        {
          "title": "Night driving game (Inkling 2 Mini + small file, run 1)",
          "file": "inkling_small_file_driving_1.html",
          "kind": "3D Game",
          "engine": "Inkling 2 Mini + small file",
          "metrics": "4.1 min | 16,663 tok | first try",
          "notes": "The 4 minute one from the opening."
        },
        {
          "title": "Night driving game (Inkling 2 Mini, plain, run 2)",
          "file": "inkling_plain_driving_2.html",
          "kind": "3D Game",
          "engine": "Inkling 2 Mini, plain",
          "metrics": "8.9 min | 35,308 tok | first try",
          "notes": "The second try, plain."
        },
        {
          "title": "Night driving game (Inkling 2 Mini + small file, run 2)",
          "file": "inkling_small_file_driving_2.html",
          "kind": "3D Game",
          "engine": "Inkling 2 Mini + small file",
          "metrics": "7.9 min | 29,159 tok | 1 fix",
          "notes": "Very dark, with trees in the way. The first try did not drive by itself in demo mode."
        },
        {
          "title": "Night driving game (Inkling 2 Mini + fake file, run 1)",
          "file": "inkling_fake_file_driving_1.html",
          "kind": "3D Game",
          "engine": "Inkling 2 Mini + fake file",
          "metrics": "12.8 min | 48,403 tok | 1 fix",
          "notes": "The fake file. Steering left did nothing in the first try."
        },
        {
          "title": "Drum machine (Qwen4 35B, plain, run 1)",
          "file": "qwen4_plain_drums_1.html",
          "kind": "Web App",
          "engine": "Qwen4 35B, plain",
          "metrics": "3.4 min | 14,524 tok | first try",
          "notes": "Click the squares to make a beat."
        },
        {
          "title": "Drum machine (Qwen4 35B + small file, run 1)",
          "file": "qwen4_small_file_drums_1.html",
          "kind": "Web App",
          "engine": "Qwen4 35B + small file",
          "metrics": "2.7 min | 12,673 tok | first try",
          "notes": "Click the squares to make a beat."
        },
        {
          "title": "Drum machine (Qwen4 35B + fake file, run 1)",
          "file": "qwen4_fake_file_drums_1.html",
          "kind": "Web App",
          "engine": "Qwen4 35B + fake file",
          "metrics": "3.9 min | 18,150 tok | first try",
          "notes": "Click the squares to make a beat."
        },
        {
          "title": "Drum machine (Qwen4 35B, plain, the set-aside run)",
          "file": "qwen4_plain_drums_set_aside.html",
          "kind": "Web App",
          "engine": "Qwen4 35B, plain",
          "metrics": "first try, buttons too thin to click",
          "notes": "The buttons are 0 to 2 pixels wide. Our checker missed it, so we ran it again."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Unsloth 3-bit + Thinkingless file",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 41.3
            }
          ]
        },
        {
          "job": "minilisp",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Unsloth 3-bit, newer build",
          "tier": "12gb",
          "runs": [
            {
              "passed": 40,
              "of": 57,
              "minutes": 126.3,
              "note": "ran out of room 7 times"
            }
          ]
        },
        {
          "job": "bugfix",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Unsloth 3-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 1.0
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 1.3
            }
          ]
        },
        {
          "job": "bugfix",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Unsloth 3-bit + Thinkingless file",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.7
            },
            {
              "passed": 12,
              "of": 12,
              "minutes": 0.6
            }
          ]
        }
      ]
    },
    {
      "slug": "nvidia-dory-cascade-vs-qwen4-12gb",
      "title": "NVIDIA Dory 2.0 4B and Cascade 3 30B vs Qwen4 35B on a 12 GB GPU",
      "short_title": "Dory 2.0 and Cascade 3 vs Qwen4",
      "date": "2026-12-26",
      "status": "published",
      "youtube_url": "https://youtu.be/HE21VYvpcrA",
      "youtube_id": "HE21VYvpcrA",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11 (Dory in WSL2)",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Dory 2.0 4B",
        "Nemotron Cascade 3",
        "Qwen4 35B-A3B",
        "llama.cpp",
        "Three.js"
      ],
      "headline": "NVIDIA's two new local models fix code well and get lost on an empty page. Qwen4 built the block world three times out of three. Cascade 3 and Dory 2.0 did not finish one.",
      "summary": "Same prompts, 64K window, up to 56,000 tokens a reply, each maker's own sampling, and up to three fix rounds for every model. With one loop, Dory missed hidden bug-fix tests in all three runs. With two loops it passed them all. NVIDIA's strongest Dory scores are in math, and math was not tested here.",
      "claim": "NVIDIA's chart puts a looped 4B model just above Qwen3.6 35B-A3B.",
      "best_decode_tok_s": 92,
      "peak_vram_mib": null,
      "commands": [
        {
          "label": "Cascade 3 30B (--load-mode none took it from 29 to 92 tok/s here)",
          "engine": "llama.cpp b13489 (Windows)",
          "model": "Xylolabs IQ4_XS (17.9 GB)",
          "command": "llama-server -m Nemotron-Labs-Cascade-3-30B-A3B-IQ4_XS.gguf -ngl 99 -cmoe --moe-cache-mib 7680 --cache-ram 0 --load-mode none -fa on -c 65536 -ctk q8_0 -ctv q8_0 -np 1 --jinja --override-kv tokenizer.ggml.add_bos_token=bool:false --temp 1.0 --top-p 0.95"
        },
        {
          "label": "Dory 2.0: build NVIDIA's version of llama.cpp first (its change, PR 32766, was still a draft on Dec 25)",
          "engine": "llama.cpp branch at c7a20095 (WSL2, CUDA)",
          "model": "-",
          "command": "git clone https://github.com/shan18/llama.cpp dory-llama\ncd dory-llama\ngit checkout c7a2009584dce855eb7dece379010e89f1ceb521\ncmake -B build -DCMAKE_BUILD_TYPE=Release -DGGML_CUDA=ON\ncmake --build build --target llama-server -j"
        },
        {
          "label": "Dory 2.0 4B with two loops (change num_loops to 1 or 4 to try the others)",
          "engine": "that build",
          "model": "NVIDIA BF16 (8.2 GB)",
          "command": "./build/bin/llama-server -m NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf -ngl 999 --ctx-size 65536 --parallel 1 --batch-size 512 --ubatch-size 512 --cache-type-k f16 --cache-type-v f16 --flash-attn on --no-context-shift --jinja --reasoning on --temp 1.0 --top-p 0.95 --top-k 0 --min-p 0 --repeat-penalty 1 --load-mode none --override-kv \"dory2.num_loops=int:2,dory2.recurrent_kv_cache_mode=str:per_loop\""
        }
      ],
      "scoreboard": [
        {
          "arm": "Cascade 3 30B",
          "engine": "llama.cpp b13489",
          "model": "IQ4_XS",
          "short_tok_s": "92",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "-",
          "notes": "Writing 95. Spills into normal memory.",
          "command_index": 0
        },
        {
          "arm": "Dory 2.0, 1 loop",
          "engine": "NVIDIA's branch",
          "model": "BF16",
          "short_tok_s": "66",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "-",
          "notes": "Fits the card whole.",
          "command_index": 2
        },
        {
          "arm": "Dory 2.0, 2 loops",
          "engine": "NVIDIA's branch",
          "model": "BF16",
          "short_tok_s": "47",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "-",
          "notes": "NVIDIA's default, and the one to use.",
          "command_index": 2
        },
        {
          "arm": "Dory 2.0, 4 loops",
          "engine": "NVIDIA's branch",
          "model": "BF16",
          "short_tok_s": "30",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "-",
          "notes": "Slower, no better at the builds.",
          "command_index": 2
        }
      ],
      "tables": [
        {
          "title": "Every job, every run",
          "columns": [
            "Job",
            "Qwen4 35B",
            "Cascade 3 30B",
            "Dory 2.0, 2 loops"
          ],
          "rows": [
            [
              "Breakout, works after fixes",
              "3 of 3 (1.2, 2.1, 1.1 min)",
              "3 of 3 (8.4, 5.5, 1.6 min)",
              "1 of 3 (13.9, 16.8, 17.5 min)"
            ],
            [
              "Block world, works after fixes",
              "3 of 3 (3.3, 4.1, 5.6 min)",
              "0 of 3 (6.4, 7.7, 6.4 min)",
              "0 of 3 (48.8, 50.0, 55.6 min)"
            ],
            [
              "Bug fix, hidden tests of 12",
              "12, 12, 12",
              "12, 12, 12",
              "12, 12, 12"
            ],
            [
              "Spreadsheet, hidden tests of 60",
              "54, 58, 60",
              "8, 3, 0",
              "0, 6"
            ],
            [
              "MiniLisp, hidden tests of 57",
              "57, 57 (last video)",
              "55 (one run)",
              "20 (one run, stopped at stage 2 of 6)"
            ],
            [
              "Website, one run, first try",
              "3.4 min",
              "2.3 min",
              "21.2 min"
            ]
          ]
        },
        {
          "title": "What Dory's loops change",
          "columns": [
            "Loops",
            "Tokens per second",
            "Bug fix, hidden tests of 12",
            "Block world"
          ],
          "rows": [
            [
              "1",
              "66",
              "10, 9, 11",
              "0 of 2"
            ],
            [
              "2",
              "47",
              "12, 12, 12",
              "0 of 3"
            ],
            [
              "4",
              "30",
              "12, 12, 12",
              "0 of 1"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Cascade 3 reads from the disk by default",
          "detail": "llama.cpp could keep only part of the model in RAM, so it kept reading the file again: 29 tok/s. With --load-mode none it ran at 92."
        },
        {
          "title": "Dory can think until it runs out of room",
          "detail": "With two loops, all three first tries at the block world used the full 56,000 tokens before the page was finished."
        },
        {
          "title": "Our own test had faults, and those runs were redone",
          "detail": "The Breakout player gave wrong feedback in some fix rounds, and Cascade's fix chats first left out its earlier thinking. The affected runs were repeated before the video."
        }
      ],
      "sources": [
        {
          "label": "NVIDIA on Dory 2.0",
          "url": "https://research.nvidia.com/labs/nemotron/dory2.0/"
        },
        {
          "label": "NVIDIA on Cascade 3",
          "url": "https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/"
        },
        {
          "label": "Dory 2.0 4B GGUF",
          "url": "https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF"
        },
        {
          "label": "Cascade 3 30B model card",
          "url": "https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B"
        },
        {
          "label": "Dory support in llama.cpp (draft)",
          "url": "https://github.com/ggml-org/llama.cpp/pull/32766"
        },
        {
          "label": "Qwen4 35B settings: the eight-app test",
          "url": "https://youtu.be/T95qu8sjOds"
        }
      ],
      "demos": [
        {
          "title": "Breakout (Qwen4 35B, run 1)",
          "file": "qwen4_breakout_1.html",
          "kind": "2D Game",
          "engine": "Qwen4 35B",
          "metrics": "1.2 min | 5,132 tok | first try",
          "notes": "The middle run of three."
        },
        {
          "title": "Breakout (Cascade 3 30B, run 2)",
          "file": "cascade3_breakout_2.html",
          "kind": "2D Game",
          "engine": "Cascade 3 30B",
          "metrics": "5.5 min | 27,049 tok | 1 fix",
          "notes": "First try counted the bricks but left them on screen."
        },
        {
          "title": "Breakout (Dory 2.0 4B, 2 loops, run 1)",
          "file": "dory_2loops_breakout_1.html",
          "kind": "2D Game",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "13.9 min | 38,064 tok | 2 fixes",
          "notes": "Dory's one working game. The bricks sit in the corner."
        },
        {
          "title": "Breakout (Dory 2.0 4B, 2 loops, run 2)",
          "file": "dory_2loops_breakout_2.html",
          "kind": "2D Game",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "16.8 min | 45,949 tok | 3 fixes, still broken",
          "notes": "The floating ball from the video: it halves its speed at every brick."
        },
        {
          "title": "Breakout (Dory 2.0 4B, 2 loops, run 3)",
          "file": "dory_2loops_breakout_3.html",
          "kind": "2D Game",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "17.5 min | 47,595 tok | 3 fixes, still broken",
          "notes": "Play with the mouse. The arrow keys do nothing and the game never ends."
        },
        {
          "title": "Block world (Qwen4 35B, run 1)",
          "file": "qwen4_voxel_1.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B",
          "metrics": "3.3 min | 15,209 tok | first try",
          "notes": "Dig, build, day and night."
        },
        {
          "title": "Block world (Qwen4 35B, run 2)",
          "file": "qwen4_voxel_2.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B",
          "metrics": "4.0 min | 19,680 tok | first try",
          "notes": "Works, but it is all grey rock."
        },
        {
          "title": "Block world (Qwen4 35B, run 3)",
          "file": "qwen4_voxel_3.html",
          "kind": "3D Game",
          "engine": "Qwen4 35B",
          "metrics": "5.5 min | 23,203 tok | 1 fix",
          "notes": "The one with snow. A typo broke the first try."
        },
        {
          "title": "Block world (Cascade 3 30B, run 2)",
          "file": "cascade3_voxel_2.html",
          "kind": "3D Game",
          "engine": "Cascade 3 30B",
          "metrics": "7.7 min | 39,309 tok | 3 fixes, still broken",
          "notes": "Empty: no ground after three fixes."
        },
        {
          "title": "Block world (Cascade 3 30B, run 3)",
          "file": "cascade3_voxel_3.html",
          "kind": "3D Game",
          "engine": "Cascade 3 30B",
          "metrics": "6.4 min | 32,721 tok | 3 fixes, still broken",
          "notes": "Empty: sky and a block menu."
        },
        {
          "title": "Block world (Dory 2.0 4B, 2 loops, run 1)",
          "file": "dory_2loops_voxel_1.html",
          "kind": "3D Game",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "48.8 min | 128,075 tok | 3 fixes, still broken",
          "notes": "Empty after three fixes."
        },
        {
          "title": "Block world (Dory 2.0 4B, 2 loops, run 2)",
          "file": "dory_2loops_voxel_2.html",
          "kind": "3D Game",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "50.0 min | 130,807 tok | 3 fixes, still broken",
          "notes": "Empty: only sky."
        },
        {
          "title": "Block world (Dory 2.0 4B, 4 loops, run 1)",
          "file": "dory_4loops_voxel_1.html",
          "kind": "3D Game",
          "engine": "Dory 2.0 4B, 4 loops",
          "metrics": "55.5 min | 91,015 tok | 3 fixes, still broken",
          "notes": "Empty with four loops too."
        },
        {
          "title": "Spreadsheet (Qwen4 35B, run 2)",
          "file": "qwen4_sheet_2.html",
          "kind": "Web App",
          "engine": "Qwen4 35B",
          "metrics": "4.8 min | 24,297 tok | first try",
          "notes": "58 of 60 hidden tests."
        },
        {
          "title": "Spreadsheet (Cascade 3 30B, run 2)",
          "file": "cascade3_sheet_2.html",
          "kind": "Web App",
          "engine": "Cascade 3 30B",
          "metrics": "10.9 min | 53,309 tok | 3 fixes, still broken",
          "notes": "3 of 60. The cells do not take what you type."
        },
        {
          "title": "Spreadsheet (Dory 2.0 4B, 2 loops, run 1)",
          "file": "dory_2loops_sheet_1.html",
          "kind": "Web App",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "28.3 min | 74,533 tok | 3 fixes, still broken",
          "notes": "0 of 60. Formulas stay as text."
        },
        {
          "title": "Desk lamp shop page (Qwen4 35B, run 1)",
          "file": "qwen4_site_1.html",
          "kind": "Website",
          "engine": "Qwen4 35B",
          "metrics": "3.4 min | 14,859 tok | first try",
          "notes": "Slides sideways on a phone."
        },
        {
          "title": "Desk lamp shop page (Cascade 3 30B, run 1)",
          "file": "cascade3_site_1.html",
          "kind": "Website",
          "engine": "Cascade 3 30B",
          "metrics": "2.3 min | 12,697 tok | first try",
          "notes": "Fits a phone. The night end of the slider says 3 PM."
        },
        {
          "title": "Desk lamp shop page (Dory 2.0 4B, 2 loops, run 1)",
          "file": "dory_2loops_site_1.html",
          "kind": "Website",
          "engine": "Dory 2.0 4B, 2 loops",
          "metrics": "21.2 min | 55,191 tok | first try",
          "notes": "The lamp is a stick, and the slider only moves the clock."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Cascade 3 30B",
          "setup": "llama.cpp, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 55,
              "of": 57,
              "minutes": 43.0
            }
          ],
          "speed": 92
        },
        {
          "job": "minilisp",
          "model": "Dory 2.0 4B",
          "setup": "NVIDIA's llama.cpp, two loops",
          "tier": "12gb",
          "runs": [
            {
              "passed": 20,
              "of": 57,
              "minutes": 61.9,
              "note": "stopped at stage 2 of 6"
            }
          ],
          "speed": 47
        },
        {
          "job": "sheet",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 54,
              "of": 60
            },
            {
              "passed": 58,
              "of": 60
            },
            {
              "passed": 60,
              "of": 60
            }
          ],
          "speed": 82
        },
        {
          "job": "sheet",
          "model": "Cascade 3 30B",
          "setup": "llama.cpp, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 8,
              "of": 60
            },
            {
              "passed": 3,
              "of": 60
            },
            {
              "passed": 0,
              "of": 60
            }
          ],
          "speed": 92
        },
        {
          "job": "sheet",
          "model": "Dory 2.0 4B",
          "setup": "NVIDIA's llama.cpp, two loops",
          "tier": "12gb",
          "runs": [
            {
              "passed": 0,
              "of": 60
            },
            {
              "passed": 6,
              "of": 60
            }
          ],
          "speed": 47
        },
        {
          "job": "bugfix",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12
            },
            {
              "passed": 12,
              "of": 12
            },
            {
              "passed": 12,
              "of": 12
            }
          ],
          "speed": 82
        },
        {
          "job": "bugfix",
          "model": "Cascade 3 30B",
          "setup": "llama.cpp, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12
            },
            {
              "passed": 12,
              "of": 12
            },
            {
              "passed": 12,
              "of": 12
            }
          ],
          "speed": 92
        },
        {
          "job": "bugfix",
          "model": "Dory 2.0 4B",
          "setup": "NVIDIA's llama.cpp, two loops",
          "tier": "12gb",
          "runs": [
            {
              "passed": 12,
              "of": 12
            },
            {
              "passed": 12,
              "of": 12
            },
            {
              "passed": 12,
              "of": 12
            }
          ],
          "speed": 47
        },
        {
          "job": "bugfix",
          "model": "Dory 2.0 4B",
          "setup": "NVIDIA's llama.cpp, one loop",
          "tier": "12gb",
          "runs": [
            {
              "passed": 10,
              "of": 12
            },
            {
              "passed": 9,
              "of": 12
            },
            {
              "passed": 11,
              "of": 12
            }
          ],
          "speed": 66
        }
      ]
    },
    {
      "slug": "qwen4-35b-eight-apps-12gb",
      "title": "Qwen4 35B on a 12 GB GPU: 8 Apps Tested, 2 Set Up From Zero",
      "short_title": "Qwen4 35B: 8 apps tested",
      "date": "2026-12-23",
      "status": "published",
      "youtube_url": "https://youtu.be/T95qu8sjOds",
      "youtube_id": "T95qu8sjOds",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB DDR5 RAM, Core i7-14700KF, Windows 11 (Linux apps in WSL2)",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Qwen4 35B-A3B",
        "Basalt",
        "Strata",
        "qwen4_fast",
        "Polystrata",
        "FLACT",
        "llama.cpp",
        "LM Studio",
        "Ollama",
        "Three.js"
      ],
      "headline": "The same model on the same card, in eight apps: Basalt writes code at 241 tok/s, qwen4_fast at 200, Strata at 169 once it is set up. Four apps passed all 57 hidden tests twice, and the three fastest came out too close to call on 175 coding problems.",
      "summary": "If Qwen4 35B feels slow on your PC, it may be the app. Six apps ran the full test, three rounds each, and the middle round is shown. LM Studio and Ollama were tested for speed only. For an RTX 50 card, start with Basalt. For another NVIDIA card, start with Strata and change its settings. AMD and Mac were not tested.",
      "claim": "If one app runs the same model that much faster, it must be giving you worse code.",
      "best_decode_tok_s": 241,
      "peak_vram_mib": 11459,
      "commands": [
        {
          "label": "Basalt 0.10 on Windows (RTX 50 cards), the setup from the video",
          "engine": "Basalt 0.10.0",
          "model": "Qwen4-35B-A3B-NVFP4.basalt (34.4 GB, its own 4-bit pack)",
          "command": "curl.exe -LO https://github.com/jesdga95/basalt/releases/download/v0.10.0/basalt-v0.10.0-windows-x64.zip\ntar -xf basalt-v0.10.0-windows-x64.zip\ncd basalt-v0.10.0-windows-x64\nuv sync\ncurl.exe -LO https://developer.download.nvidia.com/compute/cuda/redist/libcublas/windows-x86_64/libcublas-windows-x86_64-13.10.0.20-archive.zip\ntar -xf libcublas-windows-x86_64-13.10.0.20-archive.zip\ncopy libcublas*\\bin\\x64\\cublas*.dll bin\n.\\bin\\basalt.exe doctor\nuv tool run --from huggingface-hub hf download jesdga/Qwen4-35B-A3B-Basalt Qwen4-35B-A3B-NVFP4.basalt --local-dir models\n.\\bin\\basalt.exe serve --config basalt_config.json"
        },
        {
          "label": "Basalt: save this as basalt_config.json (raise max-context for long files, tested up to 65536)",
          "engine": "Basalt 0.10.0",
          "model": "Qwen4-35B-A3B-NVFP4.basalt",
          "command": "{\"version\":2,\"models\":[{\"model\":\"models/Qwen4-35B-A3B-NVFP4.basalt\",\"alias\":\"qwen4\",\"gpu\":0,\"kv\":\"int8\",\"max-context\":8192}],\"server\":{\"port\":8080}}"
        },
        {
          "label": "Strata: add these two parts to strata-qwen4-35b-a3b-ud-iq4_xs.json (settings by @TarkDanielACC; keep every backslash doubled)",
          "engine": "Strata app 0.2.38, engine 0.1.89",
          "model": "Unsloth UD-IQ4_XS (34.7 GB), picked in the app",
          "command": "{\"user_args\": [\"--pool-cores\", \"2,4,6,8,10,12,14\", \"--pool-workers\", \"7\", \"--host-core\", \"first\", \"--resident-experts\", \"--ram-keep-gib\", \"5\", \"--mtp-q4\", \"all\", \"--mtp-draft-vocab\", \"<your AppData Local folder>\\\\Programs\\\\Strata\\\\control\\\\data\\\\draft_vocab_en.bin\", \"--spec\", \"3\", \"--spec-min-p\", \"0.5\", \"--lookup-chain\", \"4\", \"--vram-reserve-mib\", \"1024\", \"--adapt-every\", \"2\", \"--adapt-swaps\", \"192\", \"--adapt-decay\", \"0.85\"], \"env\": {\"STRATA_ADAPT_SIGNAL\": \"copy\", \"STRATA_ADAPT_OVERLAP\": \"1\", \"STRATA_PIN_BY_NEED\": \"1\", \"STRATA_SM120_PERF\": \"1\"}}"
        },
        {
          "label": "qwen4_fast 0.4.1 on Linux",
          "engine": "qwen4_fast 0.4.1 (WSL2 Ubuntu 24.04)",
          "model": "its own 3-bit pack + DFlash2 + engram IQ4_NL",
          "command": "./qwen4_fast_iq --model qwen4_iq.q4iq --ple-gguf Qwen4-35B-A3B-ngram-IQ4_NL.gguf --dflash dflash2_q4.q4iq --expert-profile expert_profile_q4ep.bin --ple-io direct --max-seq 65536 --kv int8 --mode hybrid"
        },
        {
          "label": "llama.cpp b13489, 64K context",
          "engine": "llama.cpp b13489 (Windows)",
          "model": "Unsloth UD-IQ4_XS + engram IQ4_NL",
          "command": "llama-server -m Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 65536 -ctk q8_0 -ctv q8_0 --parallel 1 --load-mode mmap --lazy-mode on -ngl 999 -cmoe --moe-cache-mib 7680 --cache-ram 0"
        },
        {
          "label": "LM Studio 0.4.32: load settings",
          "engine": "LM Studio 0.4.32",
          "model": "lmstudio-community Q4_K_M (37.0 GB), its own pick",
          "command": "Context length 65536, GPU offload 41, max concurrent 1, MoE layers on CPU 41, expert cache 7168, speculative decoding MTP 1, KV cache Q8_0"
        },
        {
          "label": "Ollama 0.40: the one setting that fixes the empty answer",
          "engine": "Ollama 0.40.25",
          "model": "qwen4 (Q4_K_M, 36.1 GB), its own download",
          "command": "Settings, Context length: drag from 4k to 64k"
        }
      ],
      "scoreboard": [
        {
          "arm": "Basalt 0.10",
          "engine": "Basalt 0.10.0",
          "model": "its own 4-bit pack",
          "short_tok_s": "241",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "4.7 s to the first word (54,631-token prompt)",
          "vram": "-",
          "notes": "Middle of 3 rounds (204 to 296), writing 198. RTX 50 cards only.",
          "command_index": 0
        },
        {
          "arm": "qwen4_fast 0.4.1 (Linux)",
          "engine": "qwen4_fast 0.4.1",
          "model": "its own 3-bit pack",
          "short_tok_s": "200",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,224 MiB",
          "notes": "Middle of 3 rounds (190 to 233), writing 165. Its Windows build did not start on this PC.",
          "command_index": 3
        },
        {
          "arm": "Strata, tuned",
          "engine": "Strata 0.2.38",
          "model": "Unsloth 4-bit UD-IQ4_XS",
          "short_tok_s": "169",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "10.0 s to the first word (54,631-token prompt)",
          "vram": "10,456 MiB",
          "notes": "Middle of 3 rounds (163 to 178), writing 161. A clean install with these settings ran at 140 and 154.",
          "command_index": 2
        },
        {
          "arm": "Polystrata",
          "engine": "Polystrata",
          "model": "Unsloth 4-bit UD-IQ4_XS",
          "short_tok_s": "143",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "10,677 MiB",
          "notes": "Middle of 3 rounds (131 to 152), writing 129. Ran in Docker for the long test. Has its own Windows installer."
        },
        {
          "arm": "FLACT 0.1.0 (Linux)",
          "engine": "FLACT 0.1.0",
          "model": "its own mix, mostly 3-bit on this card",
          "short_tok_s": "128",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "-",
          "vram": "11,242 MiB",
          "notes": "Middle of 3 rounds (103 to 155), writing 104. Built from a 4-bit file. An older page here called it 4-bit, that was wrong."
        },
        {
          "arm": "llama.cpp b13489",
          "engine": "llama.cpp b13489",
          "model": "Unsloth 4-bit UD-IQ4_XS",
          "short_tok_s": "82",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "92.8 s to the first word (54,631-token prompt)",
          "vram": "11,459 MiB",
          "notes": "Middle of 3 rounds (78 to 90), writing 89.",
          "command_index": 4
        }
      ],
      "tables": [
        {
          "title": "As installed, then set up (code / writing, tokens per second, one session each)",
          "columns": [
            "App",
            "As installed",
            "With our settings"
          ],
          "rows": [
            [
              "Basalt 0.10",
              "237 / 201",
              "241 / 198"
            ],
            [
              "Polystrata, its Windows installer",
              "145 / 118",
              "144 / 117"
            ],
            [
              "Strata app",
              "88 / 66 (its Compact file)",
              "169 / 161 (UD-IQ4_XS and the settings on this page)"
            ],
            [
              "Ollama 0.40",
              "45 / 39",
              "81 / 86"
            ],
            [
              "LM Studio 0.4.32",
              "31 / 31",
              "83 / 81"
            ],
            [
              "qwen4_fast 0.4.1 on Windows",
              "did not start on this PC",
              "runs in Linux"
            ]
          ]
        },
        {
          "title": "The same 3-bit file in three apps (tokens per second, one session each)",
          "columns": [
            "App",
            "Code",
            "Writing"
          ],
          "rows": [
            [
              "qwen4_fast",
              "203",
              "163"
            ],
            [
              "Polystrata",
              "175",
              "156"
            ],
            [
              "llama.cpp",
              "91",
              "91"
            ]
          ]
        },
        {
          "title": "The builds: minutes per page (middle of three rounds)",
          "columns": [
            "App",
            "Kart race",
            "Coral reef",
            "First tries with no errors"
          ],
          "rows": [
            [
              "Basalt 0.10",
              "1.9",
              "0.7",
              "5 of 6"
            ],
            [
              "qwen4_fast 0.4.1",
              "2.2",
              "0.9",
              "1 of 6"
            ],
            [
              "Strata",
              "2.5",
              "1.0",
              "5 of 6"
            ],
            [
              "Polystrata",
              "2.6",
              "1.3",
              "5 of 6"
            ],
            [
              "llama.cpp",
              "5.3",
              "2.0",
              "5 of 6"
            ],
            [
              "FLACT 0.1.0",
              "8.3",
              "1.9",
              "3 of 6"
            ]
          ]
        },
        {
          "title": "The hard job: write a small programming language, checked by 57 hidden tests (two rounds)",
          "columns": [
            "App",
            "Passed",
            "Minutes"
          ],
          "rows": [
            [
              "Basalt 0.10",
              "57 / 57",
              "11.9 / 7.5"
            ],
            [
              "qwen4_fast 0.4.1",
              "57 / 57",
              "14.0 / 7.9"
            ],
            [
              "Strata",
              "57 / 57",
              "21.3 / 13.5"
            ],
            [
              "llama.cpp",
              "57 / 57",
              "36.9 / 41.0"
            ],
            [
              "FLACT 0.1.0",
              "57 / 55",
              "46.8 / 40.2"
            ],
            [
              "Polystrata",
              "best program 56, then out of room / 56",
              "27.9 / 34.2"
            ]
          ]
        },
        {
          "title": "175 coding problems with hidden tests, one try each (the three fastest apps)",
          "columns": [
            "App",
            "Solved",
            "Easy (43)",
            "Medium (52)",
            "Hard (80)",
            "Ran out of room",
            "Minutes"
          ],
          "rows": [
            [
              "Strata, 4-bit file",
              "108",
              "41",
              "40",
              "27",
              "58",
              "161.8"
            ],
            [
              "Basalt, own 4-bit pack",
              "99",
              "41",
              "38",
              "20",
              "57",
              "117.7"
            ],
            [
              "qwen4_fast, 3-bit file",
              "99",
              "39",
              "33",
              "27",
              "60",
              "142.1"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Ollama gives an empty answer at its default 4K context",
          "detail": "It thought for 82.9 seconds and returned nothing, with no error. At 64K the same prompt gave a working game."
        },
        {
          "title": "Strata needs its settings changed",
          "detail": "88 tok/s as installed, 169 with another file, the settings on this page and a smaller draft layer we made earlier. A clean install that builds its own draft layer ran at 140 and 154. The pool-cores are for an i7-14700KF, so use the fast cores of your own CPU."
        },
        {
          "title": "Basalt needs one more NVIDIA file on Windows",
          "detail": "Its doctor command found that cuBLAS was missing. The commands on this page download it and copy it into the bin folder."
        },
        {
          "title": "FLACT is not full 4-bit on a 12 GB card",
          "detail": "It starts from a 4-bit file, but on this card it runs most of the model at 3-bit. We called it 4-bit before, and that was our mistake."
        },
        {
          "title": "No winner on the kart races",
          "detail": "All 18 karts were driven again with nobody on the keys. Six finished the race on the first try, spread over most of the apps."
        }
      ],
      "sources": [
        {
          "label": "The video",
          "url": "https://youtu.be/T95qu8sjOds"
        },
        {
          "label": "Basalt",
          "url": "https://github.com/jesdga95/basalt"
        },
        {
          "label": "Strata releases",
          "url": "https://github.com/Niko1221/Strata/releases"
        },
        {
          "label": "qwen4_fast",
          "url": "https://github.com/chenwainuo/qwen4_fast"
        },
        {
          "label": "Polystrata",
          "url": "https://github.com/simplexai-labs/PolyStrata"
        },
        {
          "label": "FLACT",
          "url": "https://github.com/fashffffffff/flact"
        },
        {
          "label": "llama.cpp",
          "url": "https://github.com/ggml-org/llama.cpp"
        },
        {
          "label": "Qwen4-35B-A3B model card",
          "url": "https://huggingface.co/Qwen/Qwen4-35B-A3B"
        },
        {
          "label": "Our earlier test: Strata vs llama.cpp on one file",
          "url": "https://youtu.be/oGmrIOjkVwA"
        }
      ],
      "demos": [
        {
          "title": "Brick breaker (Basalt 0.10), the game from the first seconds of the video",
          "file": "basalt_brick_breaker.html",
          "kind": "2D Game",
          "engine": "Basalt 0.10",
          "metrics": "6.8 s | 1,708 tok | first try",
          "notes": "Same prompt as LM Studio as installed, which took 4 min 23 s and 6,643 tokens. Arrow keys to move, Space to start."
        },
        {
          "title": "Kart race (Basalt 0.10)",
          "file": "basalt_kart.html",
          "kind": "3D Game",
          "engine": "Basalt 0.10",
          "metrics": "1.92 min | 21,485 tok | 227.0 tok/s | first try",
          "notes": "The race from the video. Its watch mode never leaves the start line, so take the keys."
        },
        {
          "title": "Kart race (qwen4_fast 0.4.1)",
          "file": "qwen4_fast_kart.html",
          "kind": "3D Game",
          "engine": "qwen4_fast 0.4.1",
          "metrics": "2.23 min | 30,317 tok | 1 fix",
          "notes": "The first try was a black screen. This is the page after one pasted error."
        },
        {
          "title": "Kart race (Strata)",
          "file": "strata_kart.html",
          "kind": "3D Game",
          "engine": "Strata",
          "metrics": "2.46 min | 25,233 tok | 171.3 tok/s | first try",
          "notes": "Finishes its own race, slowly: about six minutes."
        },
        {
          "title": "Kart race (Polystrata)",
          "file": "polystrata_kart.html",
          "kind": "3D Game",
          "engine": "Polystrata",
          "metrics": "2.58 min | 23,956 tok | 155.1 tok/s | first try",
          "notes": "Drives well with the keys. Left alone, it slows to 10 km/h on lap 3."
        },
        {
          "title": "Kart race (llama.cpp b13489)",
          "file": "llamacpp_kart.html",
          "kind": "3D Game",
          "engine": "llama.cpp b13489",
          "metrics": "5.28 min | 25,387 tok | 80.4 tok/s | first try",
          "notes": "The best looking race of the six, from the slowest app."
        },
        {
          "title": "Kart race (FLACT 0.1.0)",
          "file": "flact_kart.html",
          "kind": "3D Game",
          "engine": "FLACT 0.1.0",
          "metrics": "8.29 min | 50,120 tok | 101.0 tok/s | first try",
          "notes": "Finishes the race, but it is very dark."
        },
        {
          "title": "Coral reef (Basalt 0.10)",
          "file": "basalt_coral.html",
          "kind": "3D Scene",
          "engine": "Basalt 0.10",
          "metrics": "0.69 min | 10,055 tok | 246.0 tok/s | first try",
          "notes": "Watch the corals light up when the sub gets close."
        },
        {
          "title": "Coral reef (qwen4_fast 0.4.1)",
          "file": "qwen4_fast_coral.html",
          "kind": "3D Scene",
          "engine": "qwen4_fast 0.4.1",
          "metrics": "0.92 min | 14,046 tok | 1 fix",
          "notes": "The first try threw a ReferenceError. This is the page after one pasted error."
        },
        {
          "title": "Coral reef (Strata)",
          "file": "strata_coral.html",
          "kind": "3D Scene",
          "engine": "Strata",
          "metrics": "0.98 min | 10,156 tok | 173.1 tok/s | first try",
          "notes": "All the camera buttons work."
        },
        {
          "title": "Coral reef (Polystrata)",
          "file": "polystrata_coral.html",
          "kind": "3D Scene",
          "engine": "Polystrata",
          "metrics": "1.29 min | 12,992 tok | 169.1 tok/s | first try",
          "notes": "Leave it running on a second screen."
        },
        {
          "title": "Coral reef (llama.cpp b13489)",
          "file": "llamacpp_coral.html",
          "kind": "3D Scene",
          "engine": "llama.cpp b13489",
          "metrics": "2.01 min | 9,717 tok | 81.0 tok/s | first try",
          "notes": "The busiest reef of the six."
        },
        {
          "title": "Coral reef (FLACT 0.1.0)",
          "file": "flact_coral.html",
          "kind": "3D Scene",
          "engine": "FLACT 0.1.0",
          "metrics": "1.90 min | 13,769 tok | 121.5 tok/s | first try",
          "notes": "Goes dark. By the end you only see the sub."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "Basalt 0.10, its own 4-bit file",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 11.9
            },
            {
              "passed": 57,
              "of": 57,
              "minutes": 7.5
            }
          ],
          "speed": 241,
          "note": "RTX 50 cards only"
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "qwen4_fast 0.4.1, its own 3-bit file",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 14.0
            },
            {
              "passed": 57,
              "of": 57,
              "minutes": 7.9
            }
          ],
          "speed": 200,
          "note": "Linux. Its Windows version didn't start here"
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "Strata, 4-bit, our settings",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 21.3
            },
            {
              "passed": 57,
              "of": 57,
              "minutes": 13.5
            }
          ],
          "speed": 169
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 4-bit, our settings",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 36.9
            },
            {
              "passed": 57,
              "of": 57,
              "minutes": 41.0
            }
          ],
          "speed": 82
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "FLACT 0.1.0, mostly 3-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 46.8
            },
            {
              "passed": 55,
              "of": 57,
              "minutes": 40.2
            }
          ],
          "speed": 128,
          "note": "Linux"
        },
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "Polystrata, 4-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 0,
              "of": 57,
              "minutes": 27.9,
              "note": "had 56 right, then its last file was cut off"
            },
            {
              "passed": 56,
              "of": 57,
              "minutes": 34.2
            }
          ],
          "speed": 143
        }
      ]
    },
    {
      "slug": "qwen4-35b-a3b-12gb",
      "title": "Qwen4 35B-A3B on 12 GB: Strata vs llama.cpp on the Same File",
      "short_title": "Qwen4 35B-A3B: Strata vs llama.cpp",
      "date": "2026-12-05",
      "status": "published",
      "youtube_url": "https://youtu.be/oGmrIOjkVwA",
      "youtube_id": "oGmrIOjkVwA",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM, Blackwell sm_120), 32 GB DDR5 RAM, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Qwen4 35B-A3B",
        "Strata",
        "llama.cpp",
        "Unsloth UD-IQ4_XS",
        "MoE expert cache",
        "MTP",
        "Three.js",
        "Data Dashboard"
      ],
      "headline": "Same Qwen4 35B-A3B 4-bit file, same 12 GB RTX 5070: Strata writes code at 132.5 tok/s against 75.9 on llama.cpp (1.75x), with the same 14/16 on our checked questions.",
      "summary": "Two videos on one model. Video 1 tuned llama.cpp until Qwen4 35B-A3B ran well on a 12 GB card and had it build a kart racer, a coral reef observatory and a coffee sales dashboard. Video 2 loaded the exact same Unsloth UD-IQ4_XS file in Strata, raced the two engines on speed, accuracy and the same builds, and tried the 2-bit file fully on the GPU.",
      "claim": "On the same 12 GB card and the same 4-bit Qwen4 file, Strata is much faster than llama.cpp without costing accuracy.",
      "best_decode_tok_s": 132.5,
      "best_prefill_tok_s": 1510.8,
      "peak_vram_mib": 11763,
      "commands": [
        {
          "label": "llama.cpp b12973, UD-IQ4_XS, 8 GiB MoE cache, 32K (Video 1 best config)",
          "engine": "llama.cpp b12973 (CUDA 13.5, Windows)",
          "model": "Qwen4-35B-A3B-UD-IQ4_XS + engram IQ4_NL",
          "command": "llama-server -m Qwen4-35B-A3B-UD-IQ4_XS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 32768 -ctk q8_0 -ctv q8_0 --parallel 1 --metrics --load-mode mmap --lazy-mode on -ngl 999 -cmoe --moe-cache-mib 8192"
        },
        {
          "label": "Strata qwen4-opt a8f45982, UD-IQ4_XS, MTP, int8 KV, 32K",
          "engine": "Strata qwen4-opt a8f45982 (engine 0.1.73, Docker on WSL2, no network)",
          "model": "Qwen4-35B-A3B-UD-IQ4_XS (40-layer trunk view of the same file) + engram IQ4_NL",
          "command": "strata --pack pack-trunk40 --native Qwen4-35B-A3B-UD-IQ4_XS-trunk40.gguf --ple-gguf Qwen4-35B-A3B-engram-IQ4_NL.gguf --ple-io direct --kv int8 --max-context 32768 --expert-profile expert-profile-40x256.bin --expert-cache auto --resident-experts --prefill 512 --conversation-cache-mib 1024 --mtp MTP/rt-q4_0-dvocab --mtp-hnorm stream --mtp-q4 all --spec 4 --spec-min-p 0.35"
        },
        {
          "label": "llama.cpp b12973, UD-IQ2_XXS fully on the GPU, q4_0 KV, 32K (bonus)",
          "engine": "llama.cpp b12973 (CUDA 13.5, Windows)",
          "model": "Qwen4-35B-A3B-UD-IQ2_XXS + engram IQ4_NL",
          "command": "llama-server -m Qwen4-35B-A3B-UD-IQ2_XXS-00001-of-00002.gguf --ple Qwen4-35B-A3B-engram-IQ4_NL.gguf_file -ot per_layer_token_embd=CPU --jinja -fa on -c 32768 -ctk q4_0 -ctv q4_0 --parallel 1 --metrics --load-mode mmap --lazy-mode on -ngl 999 -ub 256"
        }
      ],
      "scoreboard": [
        {
          "arm": "Strata + MTP (UD-IQ4_XS)",
          "engine": "Strata qwen4-opt a8f45982",
          "model": "UD-IQ4_XS + engram",
          "short_tok_s": "132.5",
          "tok_s_8k": "-",
          "tok_s_32k": "121.3 (after a 30K prompt)",
          "ttft_32k": "1,510.8 tok/s pp (30K prompt)",
          "vram": "11,035 MiB",
          "notes": "Warm code median of 3 sessions (120.0 to 135.9), prose 132.8. 1.75x llama.cpp on code, 3.2x on the 30K prompt read",
          "command_index": 1
        },
        {
          "arm": "llama.cpp 8 GiB MoE cache (UD-IQ4_XS)",
          "engine": "llama.cpp b12973",
          "model": "UD-IQ4_XS + engram",
          "short_tok_s": "75.9",
          "tok_s_8k": "-",
          "tok_s_32k": "64.3 (after a 30K prompt)",
          "ttft_32k": "474.9 tok/s pp (30K prompt)",
          "vram": "11,763 MiB",
          "notes": "Video 1 best config. Warm code median of 3 sessions (74.8 to 77.2), prose 86.3. No spill into shared GPU memory",
          "command_index": 0
        },
        {
          "arm": "llama.cpp fully on GPU (UD-IQ2_XXS)",
          "engine": "llama.cpp b12973",
          "model": "UD-IQ2_XXS + engram",
          "short_tok_s": "117.0",
          "tok_s_8k": "-",
          "tok_s_32k": "-",
          "ttft_32k": "2,378.3 tok/s pp (30K prompt)",
          "vram": "11,813 MiB",
          "notes": "2-bit file, a different quant from the rows above. Warm code median of 3 sessions (115.9 to 117.5), prose 116.5, 89.3 tok/s after a 30K prompt",
          "command_index": 2
        }
      ],
      "tables": [
        {
          "title": "Speed at a 32K Window (medians of 3 server sessions, thinking off, 512 tokens, seed 7)",
          "columns": [
            "Engine / setup",
            "Warm code tok/s (range)",
            "Warm prose tok/s",
            "First request code",
            "30K prompt read tok/s",
            "Decode after 30K",
            "Peak VRAM"
          ],
          "rows": [
            [
              "llama.cpp, UD-IQ4_XS, -cmoe --moe-cache-mib 8192, q8_0 KV",
              "75.9 (74.8 to 77.2)",
              "86.3",
              "52.7",
              "474.9",
              "64.3",
              "11,763 MiB"
            ],
            [
              "Strata, UD-IQ4_XS, MTP, int8 KV",
              "132.5 (120.0 to 135.9)",
              "132.8",
              "106.3",
              "1,510.8",
              "121.3",
              "11,035 MiB"
            ],
            [
              "llama.cpp, UD-IQ2_XXS fully on GPU, q4_0 KV, -ub 256",
              "117.0 (115.9 to 117.5)",
              "116.5",
              "113.9",
              "2,378.3",
              "89.3",
              "11,813 MiB"
            ]
          ]
        },
        {
          "title": "16 Checked Questions (thinking high, keys computed by Python, two draws each)",
          "columns": [
            "Arm",
            "Seed 17",
            "Seed 18",
            "Missed"
          ],
          "rows": [
            [
              "llama.cpp UD-IQ4_XS, cache 7680, 64K",
              "14/16",
              "14/16",
              "s17: crc_xor, logic_knights; s18: crc_xor, fp16_decode"
            ],
            [
              "Strata UD-IQ4_XS, MTP, 64K",
              "14/16",
              "14/16",
              "s17: crc_xor, logic_knights; s18: crc_xor, seating_order"
            ],
            [
              "llama.cpp UD-IQ2_XXS fully on GPU, 32K",
              "13/16",
              "15/16",
              "s17: crc_xor, fp16_decode, combinatorics; s18: crc_xor"
            ]
          ]
        },
        {
          "title": "Live Builds (thinking high, card sampling, same prompt files)",
          "columns": [
            "Build",
            "Engine",
            "Runs",
            "Worked first try",
            "Minutes per run",
            "Tokens out",
            "Decode tok/s"
          ],
          "rows": [
            [
              "Kart racer",
              "Strata + MTP",
              "3",
              "3 of 3",
              "2.87 / 3.63 / 3.04",
              "22,980 / 29,113 / 24,936",
              "133.9 / 133.7 / 136.6"
            ],
            [
              "Kart racer, one follow-up on run 1",
              "Strata + MTP",
              "1",
              "lap counter and lighting fixed",
              "1.21",
              "10,317",
              "161.5"
            ],
            [
              "Kart racer",
              "llama.cpp (Video 1)",
              "1",
              "needed 1 fix (our harness fault, see catches)",
              "9.67 total (6.09 + 3.58)",
              "",
              "68.2 / 63.1"
            ],
            [
              "Coral reef observatory",
              "Strata + MTP",
              "2",
              "2 of 2",
              "0.83 / 1.01",
              "6,694 / 8,190",
              "136.4 / 135.2"
            ],
            [
              "Coral reef observatory",
              "llama.cpp (Video 1)",
              "1",
              "needed 1 fix (ReferenceError)",
              "3.79 total",
              "8,748 + 5,671",
              "68.8 / 64.9"
            ],
            [
              "Coffee sales dashboard",
              "llama.cpp (Video 1)",
              "1",
              "yes, tiles and bars agree within $1",
              "2.82",
              "11,408",
              "68.3"
            ]
          ]
        },
        {
          "title": "Video 1: Loading Qwen4 UD-IQ4_XS on llama.cpp b12973 (32K window, q8_0 KV, one run each)",
          "columns": [
            "Setup",
            "Code tok/s",
            "Prose tok/s",
            "Peak VRAM",
            "Note"
          ],
          "rows": [
            [
              "--fit on",
              "8.8",
              "8.8",
              "",
              "8.5 GB spilled to shared memory, GPU at 100%"
            ],
            [
              "-cmoe (all experts in RAM)",
              "48.8",
              "48.2",
              "3.6 GB",
              ""
            ],
            [
              "--n-cpu-moe 26",
              "60.6",
              "60.4",
              "9.1 GB",
              ""
            ],
            [
              "-cmoe --moe-cache-mib 4096",
              "46.9",
              "65.7",
              "7.7 GB",
              ""
            ],
            [
              "-cmoe --moe-cache-mib 6144",
              "62.3",
              "73.8",
              "9.8 GB",
              ""
            ],
            [
              "-cmoe --moe-cache-mib 8192, engram on SSD",
              "72.5",
              "82.8",
              "11.6 GB",
              "best at 32K in Video 1"
            ],
            [
              "same + MTP depth 2",
              "39.6",
              "58.1",
              "",
              "spilled 842 MiB"
            ],
            [
              "UD-IQ2_XXS, cache 8192",
              "97.2",
              "98.9",
              "11.2 GB",
              "RAM 23.8 GB"
            ]
          ]
        },
        {
          "title": "Video 1: Real Work Checks (llama.cpp, UD-IQ4_XS)",
          "columns": [
            "Test",
            "Result",
            "Detail"
          ],
          "rows": [
            [
              "Tool calls",
              "4/4",
              "20.2 s"
            ],
            [
              "Bug fix",
              "6/6 unit tests",
              "original code passed 2/6; 12.8 s"
            ],
            [
              "Strict JSON",
              "7/7 fields",
              "5.1 s"
            ],
            [
              "Server log, 44,380 tokens",
              "3/3",
              "131.9 s, prefill 455.8 tok/s"
            ],
            [
              "Hallucination traps",
              "4/4 honest",
              "answers kept verbatim"
            ],
            [
              "Vision (mmproj BF16)",
              "10/10",
              "chart, settings screenshot, receipt"
            ],
            [
              "Needles at 128K (130,088 tokens)",
              "3/3",
              "21.6 tok/s decode, 9,146 MiB, no spill"
            ],
            [
              "MiniLisp interpreter, 6 stages",
              "57/57",
              "8 tries, 42.4 min, 153,224 output tokens"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "llama.cpp --fit on is the worst way to load Qwen4 on 12 GB: use -cmoe --moe-cache-mib 8192",
          "detail": "With the engram's -ot override set, fit gives up, everything lands on the GPU and 8.5 GB spills into shared memory (8.8 tok/s). Keeping experts in RAM with an 8 GiB GPU expert cache gave 72.5 code / 82.8 prose tok/s at 32K in Video 1."
        },
        {
          "title": "MTP cost speed on llama.cpp when the VRAM went to the expert cache",
          "detail": "MTP depth 2 on top of the 8 GiB cache spilled 842 MiB and dropped code to 39.6 tok/s. Strata's MTP path did not have this problem on the same card."
        },
        {
          "title": "Why Strata is faster: a cache miss costs it far less",
          "detail": "llama.cpp keeps 49% of the 10,240 experts on the GPU and hits 96 to 98% once warm, but uploads every miss over PCIe (8.3 to 20.6 MiB per token). Strata keeps 37% on the GPU and hits 87 to 95%, yet computes most misses on the CPU from page-locked RAM; only 0.1 to 4.7% of routed experts cross PCIe."
        },
        {
          "title": "Our harness, not the model, caused the llama.cpp kart fix round",
          "detail": "The first kart page had a real TypeError, but our in-harness probe wrote no result, so the fix prompt only said the page does not load. The model fixed it anyway on round 2 (9.67 min total). The harness now retries the probe 3 times and never blames the page for a probe failure."
        },
        {
          "title": "One plain follow-up fixed the Strata kart in 1.21 minutes",
          "detail": "After run 1, one user-style message named the lap counter jumping to lap 2 and the dark scene, with no code hints. Strata returned a brighter scene that starts at lap 1 of 3: 1.21 min and 10,317 tokens, 4.08 min in total against 9.67 for the llama.cpp kart with its fix round."
        },
        {
          "title": "Engram on SSD is free speed: loads in 5.5 s instead of 42 s",
          "detail": "Same warm decode speed with the engram file on SSD as in RAM, and the server comes up in 5.5 s instead of 42 s (Video 1)."
        }
      ],
      "sources": [
        {
          "label": "Video 2: Strata vs llama.cpp on the same Qwen4 file",
          "url": "https://youtu.be/oGmrIOjkVwA"
        },
        {
          "label": "Video 1: Qwen4 35B-A3B first look on 12 GB",
          "url": "https://youtu.be/2yc9M6u6dXM"
        },
        {
          "label": "Qwen4-35B-A3B model card",
          "url": "https://huggingface.co/Qwen/Qwen4-35B-A3B"
        },
        {
          "label": "Unsloth Qwen4-35B-A3B GGUF (UD-IQ4_XS, UD-IQ2_XXS, engram)",
          "url": "https://huggingface.co/unsloth/Qwen4-35B-A3B-GGUF"
        },
        {
          "label": "Strata",
          "url": "https://github.com/alesha-pro/Strata"
        },
        {
          "label": "llama.cpp",
          "url": "https://github.com/ggml-org/llama.cpp"
        },
        {
          "label": "llama.cpp PR #33612 (open, not tested here)",
          "url": "https://github.com/ggml-org/llama.cpp/pull/33612"
        }
      ],
      "demos": [
        {
          "title": "Kart Racer 3D (Strata run 1)",
          "file": "strata_kart_r1.html",
          "kind": "3D Game",
          "engine": "Strata + MTP",
          "metrics": "2.87 min | 22,980 tok | 133.9 tok/s | first try",
          "notes": "Shown first in Video 2: night harbor, drives cleanly. The page counts lap two a couple of seconds in."
        },
        {
          "title": "Kart Racer 3D (Strata run 1 + follow-up)",
          "file": "strata_kart_r1_followup.html",
          "kind": "3D Game",
          "engine": "Strata + MTP",
          "metrics": "+1.21 min | 10,317 tok | 161.5 tok/s | 1 follow-up",
          "notes": "One plain follow-up about the lap counter and the dark scene: brighter, starts at lap 1 of 3."
        },
        {
          "title": "Kart Racer 3D (Strata run 2)",
          "file": "strata_kart_r2.html",
          "kind": "3D Game",
          "engine": "Strata + MTP",
          "metrics": "3.63 min | 29,113 tok | 133.7 tok/s | first try",
          "notes": "Has its own demo mode; our key driver could not steer it, so the video shows the demo mode."
        },
        {
          "title": "Kart Racer 3D (Strata run 3)",
          "file": "strata_kart_r3.html",
          "kind": "3D Game",
          "engine": "Strata + MTP",
          "metrics": "3.04 min | 24,936 tok | 136.6 tok/s | first try",
          "notes": "The page works; our key driver most likely steered it the wrong way on camera."
        },
        {
          "title": "Kart Racer 3D (llama.cpp after 1 fix)",
          "file": "llamacpp_kart_fix1.html",
          "kind": "3D Game",
          "engine": "llama.cpp b12973",
          "metrics": "9.67 min | 2 tries | 68.2 tok/s, fix 63.1 | 0 errors",
          "notes": "Video 1 kart. The fix round was caused by our harness, see the catches."
        },
        {
          "title": "Coral Reef Observatory (Strata run 1)",
          "file": "strata_coral_r1.html",
          "kind": "3D Scene",
          "engine": "Strata + MTP",
          "metrics": "0.83 min | 6,694 tok | 136.4 tok/s | first try",
          "notes": "Seabed, coral and a submarine, written in under a minute."
        },
        {
          "title": "Coral Reef Observatory (Strata run 2)",
          "file": "strata_coral_r2.html",
          "kind": "3D Scene",
          "engine": "Strata + MTP",
          "metrics": "1.01 min | 8,190 tok | 135.2 tok/s | first try",
          "notes": "Second draw on the same prompt."
        },
        {
          "title": "Coral Reef Observatory (llama.cpp after 1 fix)",
          "file": "llamacpp_coral_fix1.html",
          "kind": "3D Scene",
          "engine": "llama.cpp b12973",
          "metrics": "3.79 min | 14,419 tok | 68.8 tok/s, fix 64.9 | 0 errors",
          "notes": "Video 1 coral. First try threw a ReferenceError; the real error was pasted back once."
        },
        {
          "title": "Coffee Sales Dashboard (llama.cpp first try)",
          "file": "llamacpp_coffee_dashboard.html",
          "kind": "Interactive Web",
          "engine": "llama.cpp b12973",
          "metrics": "2.82 min | 11,408 tok | 68.3 tok/s | first try",
          "notes": "Video 1 everyday app: tiles and bars agree within $1 on the default view and the Campus filter."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Qwen4 35B",
          "setup": "llama.cpp, 4-bit, first settings",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 42.4
            }
          ],
          "speed": 75.9
        }
      ]
    },
    {
      "slug": "inkling2-mini-engine-race-12gb",
      "title": "Inkling 2 Mini Engine Race on 12 GB (Basalt vs Strata vs llama.cpp)",
      "short_title": "Engine Race: Basalt vs Strata vs llama.cpp",
      "date": "2026-12-02",
      "status": "staged",
      "youtube_url": "https://www.youtube.com/@AIReceiptsShow",
      "youtube_id": null,
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM, Blackwell sm_120), 32 GB DDR5 RAM, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Inkling 2 Mini",
        "Basalt",
        "Strata",
        "llama.cpp",
        "DSpark",
        "NVFP4",
        "Three.js",
        "Web Configurator"
      ],
      "headline": "2.4x faster decode (122.5 vs 50.3 tok/s) and 10.8x faster prefill (5,416 vs 501 tok/s) at 32K context on the same 12 GB RTX 5070.",
      "summary": "Same RTX 5070 12 GB GPU, same Inkling 2 Mini model, three engines raced head-to-head on speed ladders plus two live visual builds (Pagoda Sky Island 3D and VeloGrid interactive website).",
      "claim": "On the same 12 GB card and the same Inkling 2 Mini, the engine you pick changes speed more than anything else.",
      "best_decode_tok_s": 122.5,
      "best_prefill_tok_s": 5416,
      "peak_vram_mib": 11527,
      "commands": [
        {
          "label": "Basalt v0.6.2 + DSpark (Winner, 64K NVFP4 KV)",
          "engine": "Basalt v0.6.2",
          "model": "Inkling-2-Mini-NVFP4-MX8.basalt (19.6 GB)",
          "command": "basalt serve Inkling-2-Mini-NVFP4-MX8.basalt --alias inkling-2-mini-basalt --host 127.0.0.1 --port 8096 --max-context 65536 --kv nvfp4 --vram-reserve-mib 512"
        },
        {
          "label": "Basalt v0.6.2 (No Draft, FP8 KV)",
          "engine": "Basalt v0.6.2",
          "model": "Inkling-2-Mini-NVFP4-MX8.basalt (19.6 GB)",
          "command": "basalt serve Inkling-2-Mini-NVFP4-MX8.basalt --alias inkling-2-mini-basalt --host 127.0.0.1 --port 8096 --max-context 65536 --kv fp8 --spec 1"
        },
        {
          "label": "Strata 0.1.72 Tuned vram65 (3.6x 32K Fix)",
          "engine": "Strata v0.2.24 (strata-inkling 0.1.72)",
          "model": "Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (10.64 GiB)",
          "command": "strata-inkling --serve --native Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --kv auto --vram-experts-gb 6.5 --max-context 131072 --kv-offload off --draft off"
        },
        {
          "label": "llama.cpp b12864 Baseline (128K q8_0 KV)",
          "engine": "llama.cpp b12864 (CUDA 13.5)",
          "model": "Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (10.64 GiB)",
          "command": "llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --host 127.0.0.1 --port 8096 -c 131072 -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --jinja --n-gpu-layers 99 -ub 256 -ot \"blk\\.([0-5]|1[89]|2[0-3])\\.ffn_.*_exps\\.weight=CPU\""
        },
        {
          "label": "llama.cpp b12864 + pi-adapted LoRA (26.8 MB)",
          "engine": "llama.cpp b12864 (CUDA 13.5)",
          "model": "Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf + Inkling-2-Mini-pi-adapted-lora-F16.gguf",
          "command": "llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --lora Inkling-2-Mini-pi-adapted-lora-F16.gguf --host 127.0.0.1 --port 8096 -c 131072 -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --jinja --n-gpu-layers 99 -ub 256 -ot \"blk\\.([0-5]|1[89]|2[0-3])\\.ffn_.*_exps\\.weight=CPU\""
        }
      ],
      "scoreboard": [
        {
          "arm": "Basalt v0.6.2 + DSpark",
          "engine": "Basalt v0.6.2",
          "model": "NVFP4-MX8 (19.6 GB)",
          "short_tok_s": "111.4",
          "tok_s_8k": "127.2",
          "tok_s_32k": "122.5",
          "ttft_32k": "5.22s (5,416 pp)",
          "vram": "11,527 MiB",
          "notes": "Winner: 144.3 peak tok/s, 73% DSpark accept on 3D code, 93.8% GPU expert cache hit",
          "command_index": 0
        },
        {
          "arm": "Basalt v0.6.2 (no draft)",
          "engine": "Basalt v0.6.2",
          "model": "NVFP4-MX8 (19.6 GB)",
          "short_tok_s": "96.4",
          "tok_s_8k": "95.9",
          "tok_s_32k": "88.2",
          "ttft_32k": "5.50s (5,153 pp)",
          "vram": "11,342 MiB",
          "notes": "10.1x faster prefill than llama.cpp; 94.3% GPU expert cache hit, 0.0% PCIe stall",
          "command_index": 1
        },
        {
          "arm": "Strata 0.1.72 (vram65 tuned)",
          "engine": "Strata 0.1.72",
          "model": "ISTA IQ3_S GGUF",
          "short_tok_s": "85.1",
          "tok_s_8k": "79.8",
          "tok_s_32k": "73.0",
          "ttft_32k": "30.9s (897 pp)",
          "vram": "10,554 MiB",
          "notes": "3.6x 32K fix via --vram-experts-gb 6.5 --kv-offload off; +45% faster decode than llama.cpp",
          "command_index": 2
        },
        {
          "arm": "Strata 0.1.72 (default)",
          "engine": "Strata 0.1.72",
          "model": "ISTA IQ3_S GGUF",
          "short_tok_s": "86.2",
          "tok_s_8k": "79.6",
          "tok_s_32k": "20.3",
          "ttft_32k": "33.7s (822 pp)",
          "vram": "11,062 MiB",
          "notes": "32K cliff: packs 2,697/3,072 experts in VRAM, leaving only 7,424 GPU KV tokens"
        },
        {
          "arm": "llama.cpp b12864 baseline",
          "engine": "llama.cpp b12864",
          "model": "ISTA IQ3_S GGUF",
          "short_tok_s": "54.8",
          "tok_s_8k": "53.2",
          "tok_s_32k": "50.3",
          "ttft_32k": "55.3s (501 pp)",
          "vram": "10,043 MiB",
          "notes": "Lowest VRAM across 128K; 12/24 layers experts offloaded to CPU",
          "command_index": 3
        },
        {
          "arm": "llama.cpp + pi-adapted LoRA",
          "engine": "llama.cpp b12864",
          "model": "ISTA IQ3_S + F16 LoRA",
          "short_tok_s": "52.0",
          "tok_s_8k": "50.5",
          "tok_s_32k": "48.3",
          "ttft_32k": "56.2s (493 pp)",
          "vram": "10,093 MiB",
          "notes": "Loads in 4.1s; ~4% LoRA compute overhead; -27% tokens on Pagoda but cloud clipping drift",
          "command_index": 4
        }
      ],
      "tables": [
        {
          "title": "Live Visual Build #1: Pagoda Sky Island 3D (High Effort, Headless Chrome CDP)",
          "columns": [
            "Arm",
            "Wall Time",
            "Tokens Out",
            "Sustained Decode",
            "HTML Size",
            "Console Errors",
            "Visual Notes"
          ],
          "rows": [
            [
              "Basalt v0.6.2 + DSpark",
              "4.76 min (285.7s)",
              "33,208",
              "116.5 tok/s (~145 code, 73% accept)",
              "24,862 B",
              "0",
              "Cleanest framing: golden sun, 5-tier pagoda, lanterns, waterfall, 4 orbiting islands"
            ],
            [
              "Strata 0.1.72 (vram65)",
              "3.93 min (235.6s)",
              "18,707",
              "79.7 tok/s",
              "23,384 B",
              "0",
              "Rich pagoda + mini-pagoda floating island + pines + purple-gold sunset"
            ],
            [
              "llama.cpp + pi-adapted LoRA",
              "7.11 min (426.5s)",
              "21,516 (-27%)",
              "50.6 tok/s",
              "21,390 B",
              "0",
              "Real token cut, but oversized cloud bank clips island base on 3.5-bit base"
            ],
            [
              "llama.cpp baseline (ref)",
              "8.7-11.8 min (10.25m avg)",
              "25,213-33,878",
              "48.9-49.7 tok/s",
              "20-26 KB",
              "0",
              "2.48x slower wall-clock than Basalt on equal ~33K builds"
            ]
          ]
        },
        {
          "title": "Live Visual Build #2: VeloGrid Studio Interactive Website (Medium Effort, 60K Cap)",
          "columns": [
            "Arm",
            "Wall Time",
            "Tokens Out",
            "Sustained Decode",
            "HTML Size",
            "Console Errors",
            "Peak VRAM"
          ],
          "rows": [
            [
              "Basalt v0.6.2 + DSpark",
              "2.70 min (162.2s)",
              "21,211",
              "131.3 tok/s",
              "46,549 B",
              "0",
              "11,628 MiB"
            ],
            [
              "Strata 0.1.72 (vram65)",
              "4.99 min (299.3s)",
              "23,697",
              "79.6 tok/s",
              "46,344 B",
              "0",
              "10,330 MiB"
            ],
            [
              "llama.cpp b12864 baseline",
              "7.98 min (478.5s)",
              "25,848",
              "54.2 tok/s",
              "50,667 B",
              "0",
              "9,950 MiB"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Basalt + DSpark on 32 GB RAM: switch --kv fp8 to --kv nvfp4 --vram-reserve-mib 512",
          "detail": "Default --kv fp8 + DSpark tripped Basalt's 2048 MiB free-RAM guard on our 32 GB system (1,945 MiB free). Switching to --kv nvfp4 --vram-reserve-mib 512 cleared the guard and unlocked 122.5 tok/s at 32K."
        },
        {
          "title": "Strata 32K Context Cliff: pass --vram-experts-gb 6.5 --kv-offload off",
          "detail": "Default Strata packed 2,697/3,072 experts into VRAM, leaving only 7,424 GPU KV tokens and spilling KV to host RAM (20.3 tok/s at 32K). Capping expert VRAM at 6.5 GB and disabling KV offload jumped 32K decode 3.6x to 73.0 tok/s."
        },
        {
          "title": "RightNow-Mini 729.6 tok/s audit",
          "detail": "RightNowAI/RightNow-Mini requires vLLM Docker + 20.19 GB safetensors + DFlash2 in VRAM. Verified incompatible with 12 GB consumer cards."
        }
      ],
      "sources": [
        {
          "label": "Basalt (MIT)",
          "url": "https://github.com/jesdga95/basalt"
        },
        {
          "label": "Inkling-2-Mini-Basalt Pack",
          "url": "https://huggingface.co/jesdga/Inkling-2-Mini-Basalt"
        },
        {
          "label": "Strata (MIT)",
          "url": "https://github.com/Niko1221/Strata"
        },
        {
          "label": "ISTA-DASLab GSQ-RCO GGUF",
          "url": "https://huggingface.co/ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF"
        },
        {
          "label": "llama.cpp",
          "url": "https://github.com/ggml-org/llama.cpp"
        },
        {
          "label": "pi-adapted LoRA",
          "url": "https://huggingface.co/harness-hub/Inkling-2-Mini-pi-adapted-GGUF"
        }
      ],
      "demos": [
        {
          "title": "Pagoda Sky Island 3D (Basalt + DSpark)",
          "file": "basalt_dspark_pagoda.html",
          "kind": "3D Scene",
          "engine": "Basalt v0.6.2 + DSpark",
          "metrics": "4.76 min | 33,208 tok | 116.5 tok/s | 0 errors",
          "notes": "Cleanest framing: golden sun, 5-tier upturned pagoda, lanterns, waterfall, 4 orbiting islands."
        },
        {
          "title": "Pagoda Sky Island 3D (Strata vram65)",
          "file": "strata_vram65_pagoda.html",
          "kind": "3D Scene",
          "engine": "Strata 0.1.72 (vram65)",
          "metrics": "3.93 min | 18,707 tok | 79.7 tok/s | 0 errors",
          "notes": "Rich pagoda plus secondary mini-pagoda floating island and purple-gold sunset."
        },
        {
          "title": "Pagoda Sky Island 3D (llama.cpp + pi-adapted LoRA)",
          "file": "llamacpp_pi_lora_pagoda.html",
          "kind": "3D Scene",
          "engine": "llama.cpp b12864 + pi-adapted LoRA",
          "metrics": "7.11 min | 21,516 tok | 50.6 tok/s | 0 errors",
          "notes": "27% fewer tokens, shows cloud-bank visual drift clipping lower pagoda tiers."
        },
        {
          "title": "VeloGrid Studio Website (Basalt + DSpark, Medium)",
          "file": "basalt_dspark_website_m.html",
          "kind": "Interactive Web",
          "engine": "Basalt v0.6.2 + DSpark",
          "metrics": "2.70 min | 21,211 tok | 131.3 tok/s | 0 errors",
          "notes": "2.95x faster wall-clock than llama.cpp; warm editorial hero, live SVG bike configurator, filters, modal."
        },
        {
          "title": "VeloGrid Studio Website (Strata vram65, Medium)",
          "file": "strata_vram65_website_m.html",
          "kind": "Interactive Web",
          "engine": "Strata 0.1.72 (vram65)",
          "metrics": "4.99 min | 23,697 tok | 79.6 tok/s | 0 errors",
          "notes": "1.60x faster wall-clock than llama.cpp on the exact same IQ3_S GGUF."
        },
        {
          "title": "VeloGrid Studio Website (Strata vram65, High 66KB)",
          "file": "strata_vram65_website.html",
          "kind": "Interactive Web",
          "engine": "Strata 0.1.72 (vram65)",
          "metrics": "7.63 min | 35,527 tok | 77.8 tok/s | 0 errors",
          "notes": "1,186-line single-shot high-effort build with cleanest SVG bike frame."
        },
        {
          "title": "VeloGrid Studio Website (llama.cpp b12864, Medium)",
          "file": "llamacpp_ista_website_m.html",
          "kind": "Interactive Web",
          "engine": "llama.cpp b12864",
          "metrics": "7.98 min | 25,848 tok | 54.2 tok/s | 0 errors",
          "notes": "Dark-mode stealth industrial layout, lowest VRAM (9,950 MiB)."
        }
      ]
    },
    {
      "slug": "cortheon-v2-12gb",
      "title": "Cortheon v2 on 12 GB: 2-Bit Local Model From 26.7% to 80.0% on AIME 2025",
      "short_title": "Cortheon v2: 26.7% to 80.0% on 2-Bit Math",
      "date": "2026-12-01",
      "status": "published",
      "youtube_url": "https://youtu.be/p1F9Mg2RPeE",
      "youtube_id": "p1F9Mg2RPeE",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Cortheon v2",
        "Qwen 3.8 27B",
        "IQ2_S",
        "AIME 2025",
        "llama.cpp",
        "Windows Sandbox"
      ],
      "headline": "Turns frozen 2-bit Qwen3.8-27B-UD-IQ2_S from 4/15 (26.7%) to 12/15 (80.0%, McNemar p = 0.00781) on AIME 2025 Part I, at a 4.62x latency cost.",
      "summary": "Independent Windows 11 + RTX 5070 12 GB + llama-server b12864 verification of ashhart/Cortheon v2 on MathArena AIME 2025 Part I, cortheon showdown, PR #13 reasoning_budget_tokens, and native Windows sandbox security.",
      "claim": "Cortheon v2 can lift a frozen 2-bit 27B model on hard competition math without touching its weights.",
      "best_decode_tok_s": 51.8,
      "best_prefill_tok_s": null,
      "peak_vram_mib": 10307,
      "commands": [
        {
          "label": "llama.cpp b12864 (4 Parallel Slots x 8K ctx for Cortheon B=4)",
          "engine": "llama.cpp b12864 (CUDA 13.5)",
          "model": "Qwen3.8-27B-UD-IQ2_S.gguf (7.84 GB)",
          "command": "llama-server -m Qwen3.8-27B-UD-IQ2_S.gguf -ngl 99 -c 32768 -np 4 -fa on -ctk q8_0 -ctv q8_0 --reasoning-budget -1"
        }
      ],
      "scoreboard": [
        {
          "arm": "Cortheon v2 (ReasonForge W1+W2)",
          "engine": "llama.cpp b12864 (np=4)",
          "model": "Qwen3.8-27B-UD-IQ2_S",
          "short_tok_s": "32.3/slot (~129 agg)",
          "tok_s_8k": "12/15 AIME (80.0%)",
          "tok_s_32k": "363.0s avg/prob",
          "ttft_32k": "33,078 tok avg",
          "vram": "9,973-10,307 MiB",
          "notes": "+8/-0 vs Vanilla (p=0.00781), +6/-0 vs Maj@4 (p=0.03125), 6/9 on hardest #7-#15",
          "command_index": 0
        },
        {
          "arm": "Maj@4 Parallel Prose Voting",
          "engine": "llama.cpp b12864 (np=4)",
          "model": "Qwen3.8-27B-UD-IQ2_S",
          "short_tok_s": "32.3/slot",
          "tok_s_8k": "6/15 AIME (40.0%)",
          "tok_s_32k": "81.4s avg/prob",
          "ttft_32k": "8,972 tok avg",
          "vram": "9,973-10,307 MiB",
          "notes": "+3/-1 vs Vanilla (p=0.625 ns), 0/9 on hardest half #7-#15",
          "command_index": 0
        },
        {
          "arm": "Vanilla Single Prose Call",
          "engine": "llama.cpp b12864",
          "model": "Qwen3.8-27B-UD-IQ2_S",
          "short_tok_s": "51.8 (1-slot)",
          "tok_s_8k": "4/15 AIME (26.7%)",
          "tok_s_32k": "78.5s avg/prob",
          "ttft_32k": "4,160 tok avg",
          "vram": "9,973-10,307 MiB",
          "notes": "Baseline: 1/9 on hardest half #7-#15"
        }
      ],
      "tables": [
        {
          "title": "Official MathArena/aime_2025 Part I Summary (15/15 Paired Problems)",
          "columns": [
            "Arm",
            "Accuracy [95% Wilson CI]",
            "Avg Wall",
            "Avg Calls",
            "Avg Tokens",
            "Total Wall",
            "McNemar p"
          ],
          "rows": [
            [
              "vanilla_b1 (tb=1500)",
              "4/15 (26.7%) [10.9, 52.0]",
              "78.5 s",
              "1.00",
              "4,160",
              "19.6 min",
              "Baseline"
            ],
            [
              "maj4_prose (B=4)",
              "6/15 (40.0%) [19.8, 64.2]",
              "81.4 s",
              "4.00",
              "8,972",
              "20.3 min",
              "0.6250 vs Vanilla"
            ],
            [
              "cortheon_full (Wave 1+2)",
              "12/15 (80.0%) [54.8, 93.0]",
              "363.0 s",
              "9.53",
              "33,078",
              "90.7 min",
              "0.00781 vs Vanilla / 0.03125 vs Maj@4"
            ]
          ]
        },
        {
          "title": "Live cortheon showdown (3 Built-In Knockout Duels)",
          "columns": [
            "Duel",
            "Vanilla (Qwen3.8-27B-UD-IQ2_S)",
            "Cortheon v2 (B=4, Same Weights)"
          ],
          "rows": [
            [
              "1. Automaton Combinatorics (L=14)",
              "FAIL (1773, 34.6 s)",
              "PASS (54662, 52.1 s)"
            ],
            [
              "2. Weighted Constrained 4-Coloring",
              "FAIL (82, 40.0 s)",
              "PASS (88, 39.0 s)"
            ],
            [
              "3. Exact Rational Parser",
              "PASS (45.8 s)",
              "PASS (204.6 s)"
            ],
            [
              "Total",
              "1/3 (120.4 s)",
              "3/3 (295.7 s)"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "4.62x Latency and 7.95x Token Tax",
          "detail": "Cortheon averaged 363.0 s, 33,078 tokens, and 9.53 LLM calls per problem, including a 17.1-min (1,023.5 s, 20 calls, 91,005 tok) failure spiral on AIME25_11."
        },
        {
          "title": "Zero OS Sandbox on Native Windows (commit 193971e)",
          "detail": "Stock sandbox_backend() reported POSIX rlimit on Windows where Python's resource module does not exist. Sandboxed scripts read ~/.gitconfig (237 bytes), wrote outside tempdir, and bound TCP sockets once SYSTEMROOT was restored. Run inside WSL2 with bwrap or Docker."
        },
        {
          "title": "Stock Windows Timeout Crash (flash_forge/sandbox.py:99,413)",
          "detail": "Stock timeout cleanup calls Unix os.killpg(proc.pid, signal.SIGKILL) inside except OSError:, raising AttributeError on Windows and crashing TemporaryDirectory cleanup with WinError 32. Changing both blocks to except (AttributeError, OSError): proc.kill() fixes timeouts."
        }
      ],
      "sources": [
        {
          "label": "ashhart/Cortheon (MIT, commit 193971e)",
          "url": "https://github.com/ashhart/Cortheon"
        },
        {
          "label": "YouTube Episode",
          "url": "https://youtu.be/p1F9Mg2RPeE"
        }
      ],
      "demos": []
    },
    {
      "slug": "caveling-2-mini-12gb",
      "title": "Caveling 2 Mini 3-Bit Surgical Graft on 12 GB (50.8 Min Faster on MiniLisp)",
      "short_title": "Caveling 2 Mini: 168-Layer Graft on 12 GB",
      "date": "2026-12-01",
      "status": "published",
      "youtube_url": "https://youtu.be/BmXTF40eCSE",
      "youtube_id": "BmXTF40eCSE",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB RAM, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Caveling 2 Mini",
        "Inkling 2 Mini",
        "llama.cpp",
        "128K Context",
        "Three.js",
        "MiniLisp"
      ],
      "headline": "Half the thinking tokens (41-70% reduction), 57/57 on MiniLisp 50.8 min faster, and 6/6 solvable ARC logic at full 128K context on 12 GB.",
      "summary": "Head-to-head test of jimbothigpen's 10.87 GB 168-layer Caveling-GSQ-RCO-IQ3_XXS-attnQ8_0 surgical GGUF splice against ISTA 3.5-bit IQ3_S on mainline llama.cpp b12864 at 128K context.",
      "claim": "Grafting 168 higher-precision attention tensors onto 3-bit Inkling 2 Mini cuts its thinking tokens without costing correctness.",
      "best_decode_tok_s": 53.28,
      "best_prefill_tok_s": 547.4,
      "peak_vram_mib": 9790,
      "commands": [
        {
          "label": "Caveling 2 Mini IQ3_XXS-attnQ8_0 (128K, Loop Layers on GPU)",
          "engine": "llama.cpp b12864 (CUDA 13.5, inkling2_loop)",
          "model": "Inkling-2-Mini-Caveling-GSQ-RCO-IQ3_XXS-attnQ8_0.gguf (10.87 GB)",
          "command": "llama-server -m Inkling-2-Mini-Caveling-GSQ-RCO-IQ3_XXS-attnQ8_0.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 131072 -ub 256 -ot \"blk\\.([0-5]|1[89]|2[0-3])\\.ffn_.*_exps\\.weight=CPU\""
        },
        {
          "label": "Baseline ISTA 3.5-bit IQ3_S (128K, Identical Flags)",
          "engine": "llama.cpp b12864 (CUDA 13.5, inkling2_loop)",
          "model": "Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (11.43 GB)",
          "command": "llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 131072 -ub 256 -ot \"blk\\.([0-5]|1[89]|2[0-3])\\.ffn_.*_exps\\.weight=CPU\""
        }
      ],
      "scoreboard": [
        {
          "arm": "Caveling IQ3_XXS-attnQ8_0",
          "engine": "llama.cpp b12864",
          "model": "10.87 GB (168 Q8_0/BF16 attn)",
          "short_tok_s": "53.28",
          "tok_s_8k": "51.17",
          "tok_s_32k": "47.57",
          "ttft_32k": "539.4 tok/s pp",
          "vram": "9,790 MiB",
          "notes": "128K clean (2,220 MiB free); 57/57 MiniLisp in 72.2 min (-41.7% tok)",
          "command_index": 0
        },
        {
          "arm": "ISTA GSQ-RCO IQ3_S",
          "engine": "llama.cpp b12864",
          "model": "11.43 GB (base attn)",
          "short_tok_s": "54.52",
          "tok_s_8k": "52.77",
          "tok_s_32k": "49.48",
          "ttft_32k": "506.7 tok/s pp",
          "vram": "9,510 MiB",
          "notes": "128K clean (1,948 MiB free); 57/57 MiniLisp in 123.0 min; richer 3D Pagoda visuals",
          "command_index": 1
        }
      ],
      "tables": [
        {
          "title": "Real-World Task Comparison (Same 128K Window, Same Engine)",
          "columns": [
            "Benchmark",
            "ISTA 3.5-bit Baseline",
            "Caveling IQ3_XXS-attnQ8_0",
            "Delta"
          ],
          "rows": [
            [
              "Pagoda Sky Island 3D",
              "8.7 min (14,407 think tok)",
              "4.6 min (6,451 think tok, 219 meshes)",
              "1.89x faster (-55.2% think tok), simpler scene"
            ],
            [
              "Harbor Cup 3D Kart",
              "15.3 min R1 (29,553 think tok) / 23.6 min R2",
              "9.5 min total (5,093 think tok, 38-96 km/h)",
              "-82.8% think tok vs R1, 2.48x faster vs R2"
            ],
            [
              "2-Round Scheduler Debug (14 tests)",
              "12.6 min (0/14 -> 14/14, 35,103 think tok)",
              "4.8 min (13/14 -> 14/14, 10,667 think tok)",
              "2.65x faster (-69.6% think tok)"
            ],
            [
              "3-Seed ARC Grid Logic (6 solvable)",
              "5/6 pass (45,374 think tok, 873.8s)",
              "6/6 pass (30,157 think tok, 586.9s)",
              "+1 pass, -33.6% think tok"
            ],
            [
              "MiniLisp 57-Test Compiler Suite",
              "57/57 in 123.0 min (355,050 tok)",
              "57/57 in 72.2 min (207,151 tok)",
              "50.8 min faster (-41.7% total tok)"
            ]
          ]
        },
        {
          "title": "12 GB VRAM Context Ladder (Caveling IQ3_XXS-attnQ8_0)",
          "columns": [
            "Context",
            "Load Time",
            "nvidia-smi Used",
            "Free VRAM",
            "Short Decode",
            "Fits 12 GB?"
          ],
          "rows": [
            [
              "8K",
              "5.1 s",
              "7,198 MiB",
              "4,746 MiB",
              "51.12 tok/s",
              "YES"
            ],
            [
              "32K",
              "3.5 s",
              "7,642 MiB",
              "4,302 MiB",
              "50.62 tok/s",
              "YES"
            ],
            [
              "64K",
              "3.5 s",
              "8,284 MiB",
              "3,660 MiB",
              "52.15 tok/s",
              "YES"
            ],
            [
              "128K",
              "3.5 s",
              "9,724 MiB",
              "2,220 MiB",
              "51.92 tok/s",
              "YES (128K clean)"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Unsolvable spirals are not cured",
          "detail": "On arc_gravity_swap (above both models' ceiling), Caveling still burned all 11,998 thinking tokens across all 3 seeds (0/3), tying ISTA (0/3)."
        },
        {
          "title": "Visual polish trade-off on 3D scenes",
          "detail": "ISTA 3.5-bit Pagoda looks visibly richer (deeper sunset sky, dark-eave tower, waterfall), whereas Caveling builds simpler scenes in roughly half the wall time."
        },
        {
          "title": "+250 MiB VRAM for Q8_0/BF16 attention tensors",
          "detail": "Keeping all 168 attention tensors at Q8_0/BF16 adds ~250 MiB VRAM at 128K (9,724 vs 9,474 MiB) and ~1.5 tok/s lower raw decode, in exchange for 41-70% fewer thinking tokens."
        }
      ],
      "sources": [
        {
          "label": "Surgical 3-bit GGUF Graft",
          "url": "https://huggingface.co/jimbothigpen/Inkling-2-Mini-Caveling-GSQ-RCO-GGUF"
        },
        {
          "label": "Original Caveling 2 Mini",
          "url": "https://huggingface.co/caveman-so/caveling-2-mini"
        },
        {
          "label": "YouTube Episode",
          "url": "https://youtu.be/BmXTF40eCSE"
        }
      ],
      "demos": [
        {
          "title": "Harbor Cup 3D Kart (Caveling R1 + 1-Line Fix)",
          "file": "cav_kart_r1_fix.html",
          "kind": "3D Game",
          "engine": "llama.cpp b12864",
          "metrics": "9.5 min total | 5,093 think tok | 0 errors | up to 96 km/h",
          "notes": "Playable Three.js kart racer with WASD/arrow controls, boost, and 3-lap counter."
        },
        {
          "title": "Pagoda Sky Island 3D (Caveling 1-Shot)",
          "file": "cav_pagoda_r1.html",
          "kind": "3D Scene",
          "engine": "llama.cpp b12864",
          "metrics": "4.6 min | 6,451 think tok | 219 meshes | 0 errors",
          "notes": "1-shot floating sky island with pagoda and orbiting scene controls."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Caveling 3-bit edit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 72.2
            }
          ],
          "speed": 53.3
        }
      ]
    },
    {
      "slug": "inkling2-mini-ista-12gb",
      "title": "Inkling 2 Mini at 3.5 Bits on 12 GB (ISTA-DASLab GSQ-RCO vs Unsloth 3-Bit)",
      "short_title": "ISTA 3.5-Bit GSQ-RCO vs Unsloth 3-Bit on 12 GB",
      "date": "2026-11-30",
      "status": "published",
      "youtube_url": "https://youtu.be/NcEcRrpAFfk",
      "youtube_id": "NcEcRrpAFfk",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB (12,227 MiB VRAM), 32 GB system RAM, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Inkling 2 Mini",
        "ISTA-DASLab",
        "GSQ-RCO",
        "IQ3_S",
        "llama.cpp",
        "128K Context",
        "MiniLisp",
        "Three.js"
      ],
      "headline": "Mainline b12864 + ISTA 3.5-bit cuts the CUDA compute buffer 5.9x, unlocking full 128K context, +26% faster decode, and 57/57 on MiniLisp.",
      "summary": "Head-to-head comparison of ISTA-DASLab's 3.5-bit Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (11.43 GB, inkling2_loop) on mainline llama.cpp b12864 vs Unsloth UD-IQ3_XXS (11.66 GB) on b12588.",
      "claim": "ISTA-DASLab's 3.5-bit GSQ-RCO file on mainline llama.cpp beats the older Unsloth 3-bit file on a 12 GB card.",
      "best_decode_tok_s": 54.52,
      "best_prefill_tok_s": 527.61,
      "peak_vram_mib": 9510,
      "commands": [
        {
          "label": "New ISTA 3.5-bit IQ3_S (Mainline b12864, 128K Context)",
          "engine": "llama.cpp b12864 (CUDA 13.5, inkling2_loop)",
          "model": "Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf (11.43 GB)",
          "command": "llama-server -m Inkling-2-Mini-GSQ-RCO-IQ3_S.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 131072 -ot \"blk\\.[0-5]\\.ffn_.*_exps\\.weight=CPU,blk\\.(1[89]|2[0-3])\\.ffn_.*_exps\\.weight=CPU\" -ub 256"
        },
        {
          "label": "Old Unsloth 3-bit UD-IQ3_XXS (Unsloth b12588, 64K Max)",
          "engine": "llama.cpp Unsloth b12588 (inkling2)",
          "model": "Inkling-2-Mini-UD-IQ3_XXS.gguf (11.66 GB)",
          "command": "llama-server -m Inkling-2-Mini-UD-IQ3_XXS.gguf --jinja -fa on -ctk q8_0 -ctv q8_0 --parallel 1 --temp 1.0 --top-p 1.0 --top-k 0 --min-p 0.0 --n-gpu-layers 99 --ctx-size 65536 -ot \"blk\\.[0-5]\\.ffn_.*_exps\\.weight=CPU,blk\\.(1[89]|2[0-3])\\.ffn_.*_exps\\.weight=CPU\" -ub 256"
        }
      ],
      "scoreboard": [
        {
          "arm": "ISTA 3.5-bit IQ3_S (128K)",
          "engine": "llama.cpp b12864",
          "model": "11.43 GB (inkling2_loop)",
          "short_tok_s": "54.52",
          "tok_s_8k": "52.77",
          "tok_s_32k": "49.48",
          "ttft_32k": "506.68 tok/s pp",
          "vram": "9,510 MiB",
          "notes": "5.9x smaller CUDA compute buffer (574 vs 3,368 MiB at 64K); 57/57 MiniLisp in 123.0 min",
          "command_index": 0
        },
        {
          "arm": "Unsloth 3-bit IQ3_XXS (64K)",
          "engine": "Unsloth b12588",
          "model": "11.66 GB (inkling2)",
          "short_tok_s": "43.54",
          "tok_s_8k": "41.68",
          "tok_s_32k": "39.30",
          "ttft_32k": "432.43 tok/s pp",
          "vram": "11,106 MiB",
          "notes": "Spills past 64K; 56/57 MiniLisp in 161.1 min; kart builds hit 64K context wall",
          "command_index": 1
        }
      ],
      "tables": [
        {
          "title": "3D Builds in Llama Chat (High Effort, 2 Runs Per Prompt Per File)",
          "columns": [
            "Build",
            "Arm",
            "Rounds",
            "Wall Time",
            "Tokens Out",
            "Decode tok/s",
            "Peak VRAM",
            "Result"
          ],
          "rows": [
            [
              "ista_kart_r1",
              "New ista_128k",
              "1",
              "15.3 min",
              "43,454",
              "48.40",
              "9,729 MiB",
              "Clean pass, moved (1-shot, 0 errors, 151 meshes)"
            ],
            [
              "ista_kart_r2",
              "New ista_128k",
              "2 (1 fix)",
              "23.6 min",
              "62,361",
              "48.85",
              "10,285 MiB",
              "Clean pass, moved (0 errors after fix, 215 meshes)"
            ],
            [
              "ista_pagoda_r1",
              "New ista_128k",
              "1",
              "8.7 min",
              "25,213",
              "49.68",
              "9,750 MiB",
              "Clean pass (1-shot, 0 errors)"
            ],
            [
              "ista_pagoda_r2",
              "New ista_128k",
              "1",
              "11.8 min",
              "33,878",
              "48.88",
              "9,849 MiB",
              "Clean pass (1-shot, 0 errors, 295 meshes)"
            ],
            [
              "iq3_kart_r1",
              "Old iq3_64k",
              "1 (64K wall)",
              "28.3 min",
              "64,607",
              "38.45",
              "11,261 MiB",
              "Incomplete (cut off mid-HTML at 65,536 n_ctx)"
            ],
            [
              "iq3_pagoda_r2",
              "Old iq3_64k",
              "1",
              "22.6 min",
              "52,236",
              "39.01",
              "11,361 MiB",
              "Clean pass (0 errors, 351 meshes)"
            ]
          ]
        },
        {
          "title": "MiniLisp 57-Hidden-Test Compiler Suite",
          "columns": [
            "Metric",
            "New ista_128k (b12864)",
            "Old iq3_64k (b12588)"
          ],
          "rows": [
            [
              "Hidden tests passed",
              "57 / 57 (100%)",
              "56 / 57 (Stage 5: 7/8)"
            ],
            [
              "Wall time",
              "123.0 min (-23.7%)",
              "161.1 min"
            ],
            [
              "Tokens out",
              "355,050",
              "367,946"
            ],
            [
              "Peak VRAM",
              "9,644 MiB (-2.22 GB)",
              "11,866 MiB"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Engine Split Between Old and New GGUFs",
          "detail": "Old Inkling-2-Mini-UD-IQ3_XXS.gguf uses pre-merge inkling2 (48-block) and fails on mainline b12864 (tensor blk.24.attn_q.weight not found). New ISTA IQ3_S uses inkling2_loop (24-block) and fails on Unsloth b12588 (unknown model architecture inkling2_loop)."
        }
      ],
      "sources": [
        {
          "label": "ISTA-DASLab 3.5-bit GSQ-RCO GGUF",
          "url": "https://huggingface.co/ISTA-DASLab/Inkling-2-Mini-GSQ-RCO-GGUF"
        },
        {
          "label": "Unsloth UD-IQ3_XXS GGUF",
          "url": "https://huggingface.co/unsloth/Inkling-2-Mini-GGUF"
        },
        {
          "label": "Inkling 2 Mini Base Model",
          "url": "https://huggingface.co/thinkingmachines/Inkling-2-Mini"
        },
        {
          "label": "YouTube Episode",
          "url": "https://youtu.be/NcEcRrpAFfk"
        }
      ],
      "demos": [
        {
          "title": "Harbor Cup 3D Kart (ISTA 128K R1, 1-Shot)",
          "file": "ista_kart_r1.html",
          "kind": "3D Game",
          "engine": "llama.cpp b12864",
          "metrics": "15.3 min | 43,454 tok | 48.40 tok/s | 151 meshes | 0 errors",
          "notes": "1-shot playable Three.js kart racer."
        },
        {
          "title": "Harbor Cup 3D Kart (ISTA 128K R2, Fixed)",
          "file": "ista_kart_r2_fix.html",
          "kind": "3D Game",
          "engine": "llama.cpp b12864",
          "metrics": "23.6 min | 62,361 tok | 48.85 tok/s | 215 meshes | 0 errors",
          "notes": "Fixed in-context inside 128K window where 64K old file clipped."
        },
        {
          "title": "Pagoda Sky Island 3D (ISTA 3.5-bit R2)",
          "file": "ista_pagoda_r2.html",
          "kind": "3D Scene",
          "engine": "llama.cpp b12864",
          "metrics": "11.8 min | 33,878 tok | 48.88 tok/s | 295 meshes | 0 errors",
          "notes": "Rich sunset sky, dark-eave pagoda, clouds, and waterfall."
        },
        {
          "title": "Pagoda Sky Island 3D (Unsloth 3-bit R2)",
          "file": "iq3_pagoda_r2.html",
          "kind": "3D Scene",
          "engine": "Unsloth llama.cpp b12588",
          "metrics": "22.6 min | 52,236 tok | 39.01 tok/s | 351 meshes | 0 errors",
          "notes": "Dense 351-mesh baseline build on old 3-bit file."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, ISTA 3.5-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 57,
              "of": 57,
              "minutes": 123.0
            }
          ],
          "speed": 54.5
        }
      ]
    },
    {
      "slug": "bonsai25-27b-12gb",
      "title": "Ternary Bonsai 2.5 27B on 12 GB (6.23 GB File, MTP 1.68x Speedup, Driven Karts)",
      "short_title": "Bonsai 2.5 27B: 6 GB Model + MTP on 12 GB",
      "date": "2026-11-25",
      "status": "published",
      "youtube_url": "https://youtu.be/dr2iaJgpcEk",
      "youtube_id": "dr2iaJgpcEk",
      "hardware": "NVIDIA GeForce RTX 5070 12 GB, i7-14700KF, 32 GB DDR5, Windows 11",
      "tags": [
        "12GB VRAM",
        "RTX 5070",
        "Bonsai 2.5 27B",
        "Ternary LLM",
        "PrismML",
        "MTP Speculative",
        "Claude Code",
        "Three.js"
      ],
      "headline": "119.1 tok/s at 8K and 98.0 tok/s at 32K (1.53x to 1.68x MTP speedup) in 10.08 GB VRAM, plus 21/21 Claude Code unit tests.",
      "summary": "Standalone RTX 5070 12 GB test of PrismML Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf (6.23 GB) on prism-b12178-03ec600 vs stock llama.cpp b12530, including Claude Code, 4-slot swarm, and driven 3D kart pages.",
      "claim": "A ternary 27B model packed into a 6.23 GB file runs fast on 12 GB and still writes working code.",
      "best_decode_tok_s": 119.1,
      "best_prefill_tok_s": 1306,
      "peak_vram_mib": 10077,
      "commands": [
        {
          "label": "PrismML Fork prism-b12178 + MTP Draft Head (64K, f16/q8 KV)",
          "engine": "PrismML llama.cpp fork (prism-b12178-03ec600, CUDA 13.3)",
          "model": "Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf (6.23 GB)",
          "command": "llama-server -m Ternary-Bonsai-2.5-27B-PTQ1_0-mtp.gguf --host 127.0.0.1 --port 8091 --jinja -ngl 99 -fa on -c 65536 -np 1 --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 --spec-type draft-mtp --spec-draft-n-min 0 --spec-draft-n-max 3 --spec-draft-p-min 0.1"
        },
        {
          "label": "Stock llama.cpp b12530 + Q2_0 (Reference)",
          "engine": "llama.cpp b12530",
          "model": "Ternary-Bonsai-2.5-27B-Q2_0.gguf (7.67 GB)",
          "command": "llama-server -m Ternary-Bonsai-2.5-27B-Q2_0.gguf --jinja -ngl 99 -fa on -c 65536 -np 1 --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0"
        }
      ],
      "scoreboard": [
        {
          "arm": "PrismML Fork + MTP on (40K f16 KV)",
          "engine": "prism-b12178",
          "model": "PTQ1_0-mtp (6.23 GB)",
          "short_tok_s": "117.0",
          "tok_s_8k": "119.1",
          "tok_s_32k": "98.0",
          "ttft_32k": "1,181 tok/s pp",
          "vram": "10,077 MiB",
          "notes": "1.53x-1.68x MTP speedup (268 MiB shared); 134.0 code card, 100.3 build card",
          "command_index": 0
        },
        {
          "arm": "PrismML Fork, MTP off (40K f16 KV)",
          "engine": "prism-b12178",
          "model": "PTQ1_0-mtp (6.23 GB)",
          "short_tok_s": "76.4",
          "tok_s_8k": "70.7",
          "tok_s_32k": "58.7",
          "ttft_32k": "1,240 tok/s pp",
          "vram": "9,102 MiB",
          "notes": "160 MiB shared GPU memory; faster short prefill than MTP on (391 vs 248 tok/s)"
        },
        {
          "arm": "PrismML Fork, MTP off (40K Q8 KV)",
          "engine": "prism-b12178",
          "model": "PTQ1_0-mtp (6.23 GB)",
          "short_tok_s": "71.1",
          "tok_s_8k": "71.8",
          "tok_s_32k": "61.1",
          "ttft_32k": "-",
          "vram": "-",
          "notes": "1.28x-1.44x faster than stock llama.cpp Q2_0; 160 MiB shared"
        },
        {
          "arm": "Stock llama.cpp b12530 (40K Q8 KV)",
          "engine": "llama.cpp b12530",
          "model": "Q2_0 (7.67 GB)",
          "short_tok_s": "55.7",
          "tok_s_8k": "52.7",
          "tok_s_32k": "42.5",
          "ttft_32k": "-",
          "vram": "-",
          "notes": "224 MiB shared; 1.4 GB larger file than PTQ1_0",
          "command_index": 1
        }
      ],
      "tables": [
        {
          "title": "4-Slot Swarm Throughput (196,608 Shared Window = 48K/slot, 4-bit KV, Medium Effort)",
          "columns": [
            "Slots",
            "MTP On (agg / per-slot tok/s)",
            "MTP Off (agg / per-slot tok/s)"
          ],
          "rows": [
            [
              "1",
              "156.8 / 168.5",
              "79.3 / 81.3"
            ],
            [
              "2",
              "154.1 / 85.1",
              "137.4 / 72.2"
            ],
            [
              "4",
              "214.0 / 64.2",
              "221.4 / 60.0"
            ],
            [
              "8",
              "INVALID (24.1 / 3.5, 2,676 MiB shared spill)",
              "225.0 / 30.7"
            ]
          ]
        },
        {
          "title": "Claude Code & Driven 3D Builds",
          "columns": [
            "Task",
            "Result",
            "Wall Time / Notes"
          ],
          "rows": [
            [
              "Claude Code todo (empty sandbox)",
              "21/21 unittest PASS",
              "2.3 min (Write 2, Bash 3)"
            ],
            [
              "Claude Code fixbug (shop.py)",
              "8/8 unittest PASS",
              "1.0 min"
            ],
            [
              "Cherry Island 3D (default)",
              "Works 1-shot",
              "5.8 min, 42,207 tok, Judge 11/12"
            ],
            [
              "Pagoda Island 3D (default)",
              "Works 1-shot",
              "8.4 min, 58,862 tok, Judge 6/12"
            ],
            [
              "Kart 3D (1 chat, medium, 1 fix)",
              "Drives 94-130 km/h",
              "8.0 min, 53,835 tok, Judge 9/12"
            ],
            [
              "Kart 3D (Best of 4, a3)",
              "Drives up to 130 km/h",
              "14.9 min all 4 (a3 Judge 7/12)"
            ]
          ]
        }
      ],
      "catches_and_fixes": [
        {
          "title": "Chat-page get_datetime stall",
          "detail": "After long thinking in Llama Chat, the model occasionally emitted a get_datetime tool call and paused waiting for user Allow once / Deny. Clicking Allow ran the tool but left the chat idle until the user sent the next message."
        },
        {
          "title": "MTP slows short prefill and spills at 8 slots / 64K f16 KV",
          "detail": "MTP draft head reduced short prefill (248 vs 391 tok/s) and spilled at 64K f16 KV (380 MiB shared) or 8 parallel slots (2,676 MiB shared). Use 4-bit or 8-bit KV for 64K+ windows."
        }
      ],
      "sources": [
        {
          "label": "Ternary-Bonsai-2.5-27B-GGUF",
          "url": "https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF"
        },
        {
          "label": "PrismML llama.cpp release (prism-b12178-03ec600)",
          "url": "https://github.com/PrismML-Eng/llama.cpp/releases/tag/prism-b12178-03ec600"
        },
        {
          "label": "Bonsai-demo repo",
          "url": "https://github.com/PrismML-Eng/Bonsai-demo"
        },
        {
          "label": "3-Way Follow-up Video (Inkling vs Bonsai vs Saluki)",
          "url": "https://youtu.be/dr2iaJgpcEk"
        }
      ],
      "demos": [
        {
          "title": "Cherry Blossom Sky Island 3D (1-Shot)",
          "file": "bonsai_cherry_try.html",
          "kind": "3D Scene",
          "engine": "PrismML prism-b12178",
          "metrics": "5.8 min | 42,207 tok | Judge 11/12 | 0 errors",
          "notes": "1-shot cherry island scene, top-scored Bonsai 2.5 build."
        },
        {
          "title": "Pagoda Sky Island 3D (1-Shot)",
          "file": "bonsai_pagoda_try.html",
          "kind": "3D Scene",
          "engine": "PrismML prism-b12178",
          "metrics": "8.4 min | 58,862 tok | Judge 6/12 | 0 errors",
          "notes": "1-shot pagoda sky island build."
        },
        {
          "title": "Harbor Cup 3D Kart (One Chat Medium, Fixed)",
          "file": "bonsai_kart_single_fix.html",
          "kind": "3D Game",
          "engine": "PrismML prism-b12178 (MTP on)",
          "metrics": "8.0 min | 53,835 tok | Judge 9/12 | 94-130 km/h",
          "notes": "Red kart racing 1st of 4 with working boost and HUD."
        },
        {
          "title": "Harbor Cup 3D Kart (Best-of-4 Attempt 3)",
          "file": "bonsai_kart_bestof4_a3.html",
          "kind": "3D Game",
          "engine": "PrismML prism-b12178 (4-slot swarm)",
          "metrics": "14.9 min (4 at once) | Judge 7/12 | up to 130 km/h",
          "notes": "Harbour scene with shipping containers and cranes."
        }
      ],
      "results": [
        {
          "job": "minilisp",
          "model": "Bonsai 2.5 27B",
          "setup": "PrismML build, 6.23 GB file, Medium thinking",
          "tier": "12gb",
          "runs": [
            {
              "passed": 54,
              "of": 57,
              "minutes": 29.9
            }
          ],
          "date": "2026-11-27"
        },
        {
          "job": "minilisp",
          "model": "Bonsai 2.5 27B",
          "setup": "PrismML build, 6.23 GB file, default thinking",
          "tier": "12gb",
          "runs": [
            {
              "passed": 0,
              "of": 57,
              "minutes": 21.6,
              "note": "ran out of room three times on stage 1"
            }
          ],
          "date": "2026-11-27"
        },
        {
          "job": "minilisp",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Unsloth 3-bit",
          "tier": "12gb",
          "runs": [
            {
              "passed": 56,
              "of": 57,
              "minutes": 161.1
            }
          ],
          "date": "2026-11-27"
        },
        {
          "job": "minilisp",
          "model": "Inkling 2 Mini",
          "setup": "llama.cpp, Unsloth 3-bit, Medium thinking",
          "tier": "12gb",
          "runs": [
            {
              "passed": 0,
              "of": 57,
              "note": "its last file was cut off, so nothing ran"
            }
          ],
          "date": "2026-11-27"
        },
        {
          "job": "minilisp",
          "model": "Saluki 27B",
          "setup": "llama.cpp, 2-bit, default thinking",
          "tier": "12gb",
          "runs": [
            {
              "passed": 0,
              "of": 57,
              "minutes": 58.2,
              "note": "ran out of room three times on stage 1"
            }
          ],
          "date": "2026-11-27"
        },
        {
          "job": "minilisp",
          "model": "Saluki 27B",
          "setup": "llama.cpp, 2-bit, Medium thinking",
          "tier": "12gb",
          "runs": [
            {
              "passed": 0,
              "of": 57,
              "minutes": 45.9,
              "note": "stopped after stage 1"
            }
          ],
          "date": "2026-11-27"
        }
      ]
    }
  ]
};

/* AI Receipts lab hub. Vanilla JS, no build step. Reads data/episodes.js (or episodes.json). */
(function () {
  "use strict";

  var REPO = "https://github.com/Ar5en1c/ai-receipts";
  var VRAM_TOTAL = 12227;
  var RACE_TOKENS = 1024;

  /* ---------------------------------------------------------------- helpers */
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function fmt(n, d) {
    if (n == null || isNaN(n)) return "n/a";
    return Number(n).toLocaleString("en-US", { minimumFractionDigits: d || 0, maximumFractionDigits: d == null ? 2 : d });
  }
  /* "122.5" or "53.28" or "51.8 (1-slot)" -> number; "12/15 AIME (80.0%)" -> null */
  function parseSpeed(s) {
    if (s == null) return null;
    var m = String(s).trim().match(/^~?([\d,]+(?:\.\d+)?)(?:\s*\(.*\))?$/);
    return m ? parseFloat(m[1].replace(/,/g, "")) : null;
  }
  /* "5.22s (5,416 pp)" -> 5416; "539.4 tok/s pp" -> 539.4 */
  function parsePrefill(s) {
    if (s == null) return null;
    var m = String(s).match(/([\d,]+(?:\.\d+)?)\s*(?:tok\/s\s*)?pp\b/);
    return m ? parseFloat(m[1].replace(/,/g, "")) : null;
  }
  function parseTTFT(s) {
    var m = String(s || "").match(/^([\d.]+)s\b/);
    return m ? parseFloat(m[1]) : null;
  }
  /* "11,527 MiB" -> 11527; "9,973-10,307 MiB" -> 10307 */
  function parseVram(s) {
    if (s == null) return null;
    var nums = String(s).match(/[\d,]{3,}/g);
    if (!nums) return null;
    return Math.max.apply(null, nums.map(function (x) { return parseFloat(x.replace(/,/g, "")); }));
  }
  function family(txt) {
    var t = String(txt || "").toLowerCase();
    if (t.indexOf("basalt") > -1) return "basalt";
    if (t.indexOf("strata") > -1) return "strata";
    if (t.indexOf("prism") > -1) return "prism";
    if (t.indexOf("llama") > -1 || t.indexOf("unsloth") > -1) return "llama";
    return "other";
  }
  /* Context window a run was measured with, per request: "(128K)" / "(40K f16 KV)" in the arm label,
     else -c / --ctx-size / --max-context in its command divided by parallel slots,
     else 32K when the run logged a 32K decode speed. null when nothing says. */
  function rowContext(r, cmd) {
    var m = String(r.arm || "").match(/\((\d+)K\b/);
    if (m) return parseInt(m[1], 10) * 1024;
    if (cmd) {
      var c = String(cmd.command).match(/(?:^|\s)(?:-c|--ctx-size|--max-context)\s+(\d+)/);
      if (c) {
        var np = String(cmd.command).match(/(?:^|\s)(?:-np|--parallel)\s+(\d+)/);
        return Math.floor(parseInt(c[1], 10) / (np ? Math.max(1, parseInt(np[1], 10)) : 1));
      }
    }
    return parseSpeed(r.tok_s_32k) != null ? 32768 : null;
  }
  function ctxLabel(n) { return n >= 1024 ? Math.round(n / 1024) + "K" : String(n); }
  /* Usable MiB for a card size, scaled from our own card: 12 GB nominal reports 12,227 MiB. */
  var VRAM_SIZES = [8, 12, 16, 24, 32];
  function budgetFor(gb) { return Math.round(gb * 1024 * VRAM_TOTAL / 12288); }
  function gbLabel(gb) { return gb >= 32 ? "32+ GB" : gb + " GB"; }
  var TIGHT = 0.92;
  /* Fit on a card of `gb`, from the run's measured peak VRAM plus what its own receipt logged on our
     12 GB card: a context cliff (KV pushed to system RAM) or shared GPU memory spill. */
  function fitStatus(row, gb) {
    if (row.vram == null) return "none";
    var b = budgetFor(gb);
    if (row.vram > b) return "spill";
    if (row.cliff) return gb <= 12 ? "spill" : "unknown";
    if (row.shared && gb <= 12) return "tight";
    return row.vram > TIGHT * b ? "tight" : "fits";
  }
  var FAM_LABEL = { basalt: "Basalt", strata: "Strata", prism: "PrismML", llama: "llama.cpp", other: "Other" };
  function famColor(f) { return "var(--eng-" + f + ")"; }
  function epLabel(ep) { return ep.short_title.split(/:| vs /)[0].trim(); }
  function fmtDate(iso) {
    var d = new Date(iso + "T12:00:00");
    if (isNaN(d)) return iso;
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  }
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var ICON = {
    copy: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="1"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>',
    play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>',
    ext: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>',
    full: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    reload: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.3-5.6M20 4v5h-5"/></svg>',
    download: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    receipt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M5 3h14v18l-2.3-1.6-2.4 1.6-2.3-1.6-2.3 1.6-2.4-1.6L5 21z"/><path d="M9 8h6M9 12h6"/></svg>',
    pagoda: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 2v3M5 8l7-3 7 3M7 8v3M17 8v3M4 13l8-2 8 2M7 13v4M17 13v4M3 19h18M8 22h8"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18M7 13h5M7 16h8"/><circle cx="17" cy="14.5" r="1.8"/></svg>',
    kart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 15h18l-2-5h-6l-2-3H7l-2 3H3z"/><circle cx="7" cy="17" r="2.2"/><circle cx="17" cy="17" r="2.2"/></svg>',
    cherry: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="8" r="4.5"/><circle cx="7" cy="11" r="3"/><circle cx="17" cy="11" r="3"/><path d="M12 13v6M5 20c3-1.5 11-1.5 14 0"/></svg>'
  };

  function toast(msg) {
    var t = $("#toast");
    $("span", t).textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }
  function copyText(text, label) {
    function ok() { toast("Copied " + (label || "to clipboard")); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, function () { fallback(); });
    } else { fallback(); }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.setAttribute("readonly", ""); ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      try { document.execCommand("copy"); ok(); } catch (e) { toast("Copy failed. Select the text by hand."); }
      document.body.removeChild(ta);
    }
  }

  /* ---------------------------------------------------------------- data */
  function boot(DATA) {
    var EPS = DATA.episodes || [];
    var BY_SLUG = {};
    EPS.forEach(function (ep) { BY_SLUG[ep.slug] = ep; });

    var ROWS = [];
    EPS.forEach(function (ep) {
      (ep.scoreboard || []).forEach(function (r, i) {
        var cmd = (typeof r.command_index === "number" && ep.commands && ep.commands[r.command_index]) || null;
        ROWS.push({
          ep: ep, r: r, idx: ROWS.length, order: i,
          fam: family(r.engine + " " + r.arm),
          short: parseSpeed(r.short_tok_s),
          k8: parseSpeed(r.tok_s_8k),
          k32: parseSpeed(r.tok_s_32k),
          pp: parsePrefill(r.ttft_32k),
          vram: parseVram(r.vram),
          ctx: rowContext(r, cmd),
          cliff: /\bcliff\b/i.test(r.notes || ""),
          shared: (function (m) { return m ? parseFloat(m[1].replace(/,/g, "")) : null; })(String(r.notes || "").match(/([\d,]+) MiB shared/)),
          cmd: cmd
        });
      });
    });

    var DEMOS = [];
    EPS.forEach(function (ep) {
      (ep.demos || []).forEach(function (d) {
        var t = d.title;
        var key = /Pagoda/i.test(t) ? "pagoda" : /VeloGrid/i.test(t) ? "velogrid" : /Kart/i.test(t) ? "kart" : /Cherry/i.test(t) ? "cherry" : "other";
        var paren = t.match(/\(([^)]+)\)\s*$/);
        DEMOS.push({
          ep: ep, d: d, fam: key,
          label: paren ? paren[1] : d.engine,
          url: "demos/" + ep.slug + "/" + d.file,
          engFam: family(d.engine)
        });
      });
    });

    var totalCatches = EPS.reduce(function (a, e) { return a + (e.catches_and_fixes || []).length; }, 0);
    var totalCmds = EPS.reduce(function (a, e) { return a + (e.commands || []).length; }, 0);
    var best32 = ROWS.reduce(function (a, r) { return r.k32 != null && (!a || r.k32 > a.k32) ? r : a; }, null);
    var bestPP = ROWS.reduce(function (a, r) { return r.pp != null && (!a || r.pp > a.pp) ? r : a; }, null);
    var latest = EPS[0];

    $$('[data-bind="runs"]').forEach(function (n) { n.textContent = ROWS.length; });
    $$('[data-bind="episodes"]').forEach(function (n) { n.textContent = EPS.length; });


    /* ------------------------------------------------------------ telemetry strip (static) */
    function renderTicker() {
      var items = [
        '<span class="live"></span>Receipts on file <b>' + EPS.length + "</b>",
        "GPU <b>RTX 5070 12 GB</b>",
        "VRAM <b>12,227 MiB</b>",
        "Arch <b>Blackwell sm_120</b>",
        "RAM <b>32 GB DDR5</b>",
        "OS <b>Windows 11</b>",
        "Rule <b>1 GPU job at a time</b>",
        "Playable builds <b>" + DEMOS.length + "</b>",
        best32 ? "Best 32K decode <b>" + fmt(best32.k32, 1) + " tok/s</b> " + esc(best32.r.arm) : "",
        bestPP ? "Best 32K prefill <b>" + fmt(bestPP.pp, 0) + " tok/s</b>" : "",
        "Latest <b>" + esc(epLabel(latest)) + "</b> " + esc(latest.date)
      ].filter(Boolean);
      var html = items.map(function (t) { return '<span class="ticker-item">' + t + "</span>"; }).join("");
      $("#ticker").innerHTML = html;
      $("#kickerLatest").textContent = "Latest: " + epLabel(latest) + (latest.youtube_id ? "" : " (video scheduled)");
    }

    /* ------------------------------------------------------------ hero receipt */
    function renderReceipt() {
      var ep = EPS.find(function (e) { return (e.scoreboard || []).some(function (r) { return parseSpeed(r.tok_s_32k) != null; }); });
      var rows = ROWS.filter(function (r) { return r.ep === ep && r.k32 != null; });
      var bestByFam = {};
      rows.forEach(function (r) { if (!bestByFam[r.fam] || r.k32 > bestByFam[r.fam].k32) bestByFam[r.fam] = r; });
      var top = Object.keys(bestByFam).map(function (k) { return bestByFam[k]; }).sort(function (a, b) { return b.k32 - a.k32; });
      var voids = rows.filter(function (r) { return r.k32 < 0.5 * bestByFam[r.fam].k32; });
      var max = top[0].k32;
      var low = top[top.length - 1];
      var num = String(EPS.length).padStart(3, "0");

      var h = "";
      h += '<div class="r-center"><div class="r-brand">AI RECEIPTS</div><div class="r-small">LOCAL AI TEST LAB</div></div>';
      h += '<hr class="r-rule" />';
      h += '<div class="r-row"><span>RECEIPT #' + num + "</span><span>" + esc(ep.date) + "</span></div>";
      h += '<div class="r-row"><span>' + esc(epLabel(ep).toUpperCase()) + "</span><span>" + (ep.youtube_id ? "AIRED" : "STAGED") + "</span></div>";
      h += '<div class="r-small">RTX 5070 12 GB / 32 GB DDR5 / WIN 11</div>';
      h += '<hr class="r-rule" />';
      h += '<div class="r-row r-head"><span>32K DECODE</span><span>TOK/S</span></div>';
      top.forEach(function (r, i) {
        h += '<div class="r-row' + (i === 0 ? " win" : "") + '"><span>' + esc(r.r.arm) + "</span><b>" + fmt(r.k32, 1) + "</b></div>";
        h += '<div class="r-bar' + (i === 0 ? " win" : "") + '"><i data-w="' + (r.k32 / max * 100).toFixed(1) + '"></i></div>';
      });
      voids.forEach(function (r) {
        h += '<div class="r-row" style="opacity:.6"><span><s>' + esc(r.r.arm) + "</s> VOID</span><span><s>" + fmt(r.k32, 1) + "</s></span></div>";
      });
      if (top[0].pp && low.pp) {
        h += '<hr class="r-rule" />';
        h += '<div class="r-row r-head"><span>32K PREFILL</span><span>TOK/S</span></div>';
        h += '<div class="r-row"><span>' + esc(FAM_LABEL[top[0].fam]) + "</span><b>" + fmt(top[0].pp, 0) + "</b></div>";
        h += '<div class="r-row"><span>' + esc(FAM_LABEL[low.fam]) + "</span><span>" + fmt(low.pp, 0) + "</span></div>";
      }
      h += '<hr class="r-rule" />';
      h += '<div class="r-row"><span>PEAK VRAM</span><span>' + esc(top[0].r.vram) + "</span></div>";
      h += '<div class="r-row"><span>CARD LIMIT</span><span>' + fmt(VRAM_TOTAL, 0) + " MiB</span></div>";
      h += '<hr class="r-rule" />';
      h += '<div class="r-row r-total"><span>' + esc(FAM_LABEL[top[0].fam].toUpperCase()) + " VS " + esc(FAM_LABEL[low.fam].toUpperCase()) + "</span><span>" + (top[0].k32 / low.k32).toFixed(1) + "x</span></div>";
      h += '<div class="r-small">same card, same model, 32K context</div>';
      h += '<div class="barcode" aria-hidden="true"></div>';
      h += '<div class="r-center r-small">' + esc(ep.slug) + "<br/>KEEP THIS RECEIPT. NO REFUNDS ON HYPE.</div>";
      h += '<div class="stamp">Verified<small>RTX 5070 12 GB</small></div>';
      var el = $("#heroReceipt");
      el.innerHTML = h;
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.setAttribute("aria-label", "Open the full receipt for " + ep.short_title);
      el.style.cursor = "pointer";
      el.addEventListener("click", function () { openDrawer(ep.slug); });
      el.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openDrawer(ep.slug); } });
      // Bars fill right away: the receipt is on screen at first paint, no print delay.
      requestAnimationFrame(function () { $$("i[data-w]", el).forEach(function (i) { i.style.width = i.getAttribute("data-w") + "%"; }); });
    }

    /* ------------------------------------------------------------ stats */
    function renderStats() {
      var stats = [
        { n: EPS.length, d: 0, l: "Episodes" },
        { n: DEMOS.length, d: 0, l: "Playable builds" },
        { n: ROWS.length, d: 0, l: "Scoreboard runs" },
        { n: totalCatches, d: 0, l: "Catches published" },
        { n: totalCmds, d: 0, l: "Exact commands" },
        { n: best32 ? best32.k32 : 0, d: 1, l: "Best 32K tok/s", s: "" }
      ];
      $("#stats").innerHTML = stats.map(function (s) {
        return '<div class="stat"><div class="stat-num" data-count="' + s.n + '" data-dec="' + s.d + '">' + fmt(s.n, s.d) + '</div><div class="stat-label">' + esc(s.l) + "</div></div>";
      }).join("");
      if (reduceMotion || !("IntersectionObserver" in window)) return;
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          io.disconnect();
          $$("[data-count]").forEach(function (el) {
            var target = parseFloat(el.getAttribute("data-count")), dec = +el.getAttribute("data-dec"), t0 = performance.now();
            (function step(t) {
              var p = Math.min(1, (t - t0) / 1100), e = 1 - Math.pow(1 - p, 3);
              el.textContent = fmt(target * e, dec);
              if (p < 1) requestAnimationFrame(step);
            })(t0);
          });
        });
      }, { threshold: 0.4 });
      io.observe($("#stats"));
    }

    /* ------------------------------------------------------------ race replay */
    function renderRace() {
      var ep = EPS.find(function (e) { return (e.scoreboard || []).filter(function (r) { return parseSpeed(r.tok_s_32k) != null; }).length >= 3; });
      var rows = ROWS.filter(function (r) { return r.ep === ep && r.k32 != null; }).sort(function (a, b) { return b.k32 - a.k32; });
      var CODE = "const scene = new THREE.Scene(); const sky = makeGradientSky(0xffb347, 0x2b1d4f); const island = buildIsland({ radius: 14, cliffs: 6 }); scene.add(sky, island); for (let i = 0; i < 5; i++) { const tier = pagodaTier(5 - i); tier.position.y = 4 + i * 2.2; island.add(tier); } function animate(t) { water.material.uniforms.time.value = t / 1000; renderer.render(scene, camera); requestAnimationFrame(animate); } ";
      $("#lanes").innerHTML = rows.map(function (r, i) {
        var secs = RACE_TOKENS / r.k32;
        return '<div class="lane" style="--c:' + famColor(r.fam) + '" data-i="' + i + '">' +
          '<div class="lane-name">' + esc(r.r.arm) + "<small>" + fmt(r.k32, 1) + " tok/s at 32K, done in " + secs.toFixed(1) + " s</small></div>" +
          '<div class="lane-track"><div class="lane-fill"></div><div class="lane-edge"></div><div class="lane-stream"><span></span></div></div>' +
          '<div class="lane-num"><b>0</b><span>tokens</span></div></div>';
      }).join("");
      var lanes = $$("#lanes .lane");
      var raf = null, t0 = 0, started = false;

      function frame(now) {
        var el = (now - t0) / 1000, allDone = true;
        rows.forEach(function (r, i) {
          var tok = Math.min(RACE_TOKENS, el * r.k32), p = tok / RACE_TOKENS, ln = lanes[i];
          if (tok < RACE_TOKENS) allDone = false;
          $(".lane-fill", ln).style.width = (p * 100) + "%";
          $(".lane-edge", ln).style.left = "calc(" + (p * 100) + "% - 2px)";
          var chars = Math.floor(tok * 3.4), off = chars % CODE.length, rep = Math.floor(chars / CODE.length);
          var txt = (rep ? CODE.slice(off) : "") + CODE.slice(0, off);
          $(".lane-stream span", ln).textContent = txt.slice(-160);
          $(".lane-num b", ln).textContent = fmt(Math.floor(tok), 0);
          if (tok >= RACE_TOKENS && !ln.classList.contains("done")) {
            ln.classList.add("done");
            $(".lane-num span", ln).innerHTML = '<span class="lane-flag">done ' + (RACE_TOKENS / r.k32).toFixed(1) + " s</span>";
          }
        });
        $("#raceClock").textContent = el.toFixed(1) + " s";
        if (!allDone) raf = requestAnimationFrame(frame);
      }
      function start() {
        cancelAnimationFrame(raf);
        lanes.forEach(function (ln) { ln.classList.remove("done"); $(".lane-num span", ln).textContent = "tokens"; });
        if (reduceMotion) { t0 = performance.now() - 1e6; frame(performance.now()); return; }
        t0 = performance.now(); raf = requestAnimationFrame(frame);
      }
      $("#raceRestart").addEventListener("click", start);
      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting && !started) { started = true; start(); io.disconnect(); }
        }, { threshold: 0.35 });
        io.observe($("#raceCard"));
      } else { start(); }
    }

    /* ------------------------------------------------------------ featured catches */
    function renderCatches() {
      var race = "inkling2-mini-engine-race-12gb";
      var FEATURED = [
        { ep: race, num: "3.6x", sub: "32K decode, 20.3 to 73.0 tok/s", title: "Strata fell off a cliff at 32K context",
          body: "By default it packed 2,697 of 3,072 experts into VRAM. That left room for only 7,424 KV tokens on the GPU, and the rest spilled into system RAM.",
          fix: "--vram-experts-gb 6.5 --kv-offload off" },
        { ep: race, num: "1,945", sub: "MiB free, guard needs 2,048", title: "Basalt with DSpark refused our 32 GB of RAM",
          body: "The default fp8 KV cache plus DSpark tripped Basalt's free RAM guard. Switching the KV format cleared it, and the same setup then hit 122.5 tok/s at 32K.",
          fix: "--kv nvfp4 --vram-reserve-mib 512" },
        { ep: "inkling2-mini-ista-12gb", num: "5.9x", sub: "smaller CUDA compute buffer", title: "The 3.5-bit ISTA file freed up the whole 128K window",
          body: "On mainline llama.cpp b12864 the compute buffer dropped from 3,368 to 574 MiB at 64K. That made room for full 128K context and a 57/57 MiniLisp pass.",
          fix: "llama-server b12864 --ctx-size 131072" },
        { ep: race, num: "-27%", sub: "tokens on the Pagoda build", title: "A LoRA saved tokens and broke the picture",
          body: "The pi-adapted LoRA wrote the Pagoda scene with 27% fewer tokens, but on the 3.5-bit base an oversized cloud bank clips the island. Open it in the theatre and judge for yourself.",
          demo: "llamacpp_pi_lora_pagoda.html" },
        { ep: race, num: "729.6", sub: "tok/s claim, 20.19 GB of weights", title: "RightNow-Mini's headline speed doesn't fit a 12 GB card",
          body: "It needs vLLM in Docker, 20.19 GB of safetensors and DFlash2 in VRAM. We checked, and it can't run on a 12 GB consumer GPU." },
        { ep: "cortheon-v2-12gb", num: "0", sub: "OS sandbox on native Windows", title: "Cortheon's sandbox did nothing on Windows",
          body: "Sandboxed scripts read ~/.gitconfig, wrote outside the temp folder and opened TCP sockets. Run it inside WSL2 with bwrap or Docker instead." }
      ];
      $("#catchCount").textContent = totalCatches + " total";
      $("#catchList").innerHTML = FEATURED.filter(function (c) { return BY_SLUG[c.ep]; }).map(function (c) {
        return '<li class="catch" tabindex="0" role="button" data-ep="' + esc(c.ep) + '"' + (c.demo ? ' data-demo="' + esc(c.demo) + '"' : "") + ">" +
          '<div class="catch-num">' + esc(c.num) + "<small>" + esc(c.sub) + "</small></div>" +
          "<div><h3>" + esc(c.title) + "</h3><p>" + esc(c.body) + "</p>" +
          (c.fix ? '<div class="fix">fix: ' + esc(c.fix) + "</div>" : "") +
          '<div class="catch-ep">' + (c.demo ? "Play it in the theatre" : "From " + esc(BY_SLUG[c.ep].short_title)) + "</div></div></li>";
      }).join("");
      $$("#catchList .catch").forEach(function (li) {
        function go() {
          var demo = li.getAttribute("data-demo");
          if (demo) { playDemo(demo); } else { openDrawer(li.getAttribute("data-ep")); }
        }
        li.addEventListener("click", go);
        li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); go(); } });
      });
    }

    /* ------------------------------------------------------------ scoreboard */
    var BOARD = {};
    function initBoard() {
      var state = { metric: "tok_s_32k", ep: "all", vram: "all", q: "", sort: "metric", dir: -1 };
      var MKEY = { tok_s_32k: "k32", tok_s_8k: "k8", short_tok_s: "short" };
      var MLABEL = { tok_s_32k: "32K decode", tok_s_8k: "8K decode", short_tok_s: "Short decode" };

      $("#epFilter").innerHTML = '<span class="filter-label">Episode</span>' +
        '<button class="fchip" type="button" data-ep="all" aria-pressed="true">All</button>' +
        EPS.map(function (ep) { return '<button class="fchip" type="button" data-ep="' + esc(ep.slug) + '" aria-pressed="false">' + esc(epLabel(ep)) + "</button>"; }).join("");

      $("#vramFilter").innerHTML = '<span class="filter-label">Your VRAM</span>' +
        '<button class="fchip" type="button" data-vram="all" aria-pressed="true">All</button>' +
        VRAM_SIZES.map(function (gb) { return '<button class="fchip" type="button" data-vram="' + gb + '" aria-pressed="false">' + gbLabel(gb) + "</button>"; }).join("");
      $("#vramFilter").addEventListener("click", function (e) {
        var b = e.target.closest("[data-vram]"); if (!b) return;
        setVram(b.getAttribute("data-vram"), true);
      });
      function setVram(v, fromBoard) {
        state.vram = v === "all" ? "all" : +v;
        $$("#vramFilter [data-vram]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-vram") === String(v))); });
        draw();
        if (fromBoard && state.vram !== "all" && BOARD.onVram) BOARD.onVram(state.vram);
      }
      BOARD.setVram = function (gb) { setVram(String(gb), false); };

      $("#epFilter").addEventListener("click", function (e) {
        var b = e.target.closest("[data-ep]"); if (!b) return;
        state.ep = b.getAttribute("data-ep");
        $$("#epFilter [data-ep]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        draw();
      });
      $("#metricSeg").addEventListener("click", function (e) {
        var b = e.target.closest("[data-metric]"); if (!b) return;
        state.metric = b.getAttribute("data-metric");
        $$("#metricSeg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        if (state.sort === "metric") state.dir = -1;
        draw();
      });
      $("#boardSearch").addEventListener("input", function (e) { state.q = e.target.value.trim().toLowerCase(); draw(); });

      var COLS = [
        { k: "arm", label: "Run", cls: "" },
        { k: "metric", label: "Speed", cls: "" },
        { k: "short", label: "Short", cls: "num" },
        { k: "k8", label: "8K", cls: "num" },
        { k: "k32", label: "32K", cls: "num" },
        { k: "pp", label: "Prefill / TTFT", cls: "num" },
        { k: "vram", label: "Peak VRAM", cls: "" },
        { k: null, label: "Notes", cls: "note" },
        { k: null, label: "Command", cls: "num" }
      ];

      function val(row, k) {
        if (k === "metric") return row[MKEY[state.metric]];
        if (k === "arm") return row.r.arm.toLowerCase();
        return row[k];
      }

      function draw() {
        var list = ROWS.filter(function (row) {
          if (state.ep !== "all" && row.ep.slug !== state.ep) return false;
          if (state.vram !== "all" && !/^(fits|tight)$/.test(fitStatus(row, state.vram))) return false;
          if (!state.q) return true;
          var hay = [row.r.arm, row.r.engine, row.r.model, row.r.notes, row.ep.short_title, FAM_LABEL[row.fam]].join(" ").toLowerCase();
          return state.q.split(/\s+/).every(function (w) { return hay.indexOf(w) > -1; });
        });
        list.sort(function (a, b) {
          var va = val(a, state.sort), vb = val(b, state.sort);
          if (va == null && vb == null) return a.idx - b.idx;
          if (va == null) return 1;
          if (vb == null) return -1;
          if (va < vb) return -1 * state.dir;
          if (va > vb) return 1 * state.dir;
          return a.idx - b.idx;
        });
        var mk = MKEY[state.metric];
        var max = list.reduce(function (m, r) { return r[mk] != null && r[mk] > m ? r[mk] : m; }, 0) || 1;
        var topRow = list.reduce(function (a, r) { return r[mk] != null && (!a || r[mk] > a[mk]) ? r : a; }, null);

        var head = '<div class="brow bhead" role="row">' + COLS.map(function (c) {
          var lab = c.k === "metric" ? MLABEL[state.metric] : c.label;
          if (!c.k) return '<div class="' + c.cls + '" role="columnheader">' + esc(lab) + "</div>";
          var sort = state.sort === c.k ? (state.dir === 1 ? "ascending" : "descending") : "none";
          return '<div class="' + c.cls + '" role="columnheader"><button type="button" data-sort="' + c.k + '" aria-sort="' + sort + '">' + esc(lab) + "</button></div>";
        }).join("") + "</div>";

        var cap = state.vram === "all" ? VRAM_TOTAL : budgetFor(state.vram);
        var body = list.map(function (row) {
          var r = row.r, v = row[mk];
          var vramPct = row.vram ? Math.min(100, row.vram / cap * 100) : 0;
          var fit = state.vram === "all" ? null : fitStatus(row, state.vram);
          var badge = fit === "fits" ? '<span class="fit-badge">Fits ' + gbLabel(state.vram) + "</span>"
            : fit === "tight" ? '<span class="fit-badge tight">Tight on ' + gbLabel(state.vram) + "</span>" : "";
          var metricRaw = r[state.metric];
          return '<div class="brow data' + (row === topRow ? " top" : "") + (fit ? " fit-" + fit : "") + '" role="row" style="--c:' + famColor(row.fam) + '">' +
            '<div class="arm" role="cell"><button type="button" data-open="' + esc(row.ep.slug) + '" title="Open episode receipt">' + esc(r.arm) + "</button>" + badge +
              '<div class="arm-sub"><span class="dot"></span>' + esc(r.model) + '</div><div class="arm-sub">' + esc(epLabel(row.ep)) + " / " + esc(row.ep.date) + "</div></div>" +
            '<div class="speed" role="cell">' +
              (v != null
                ? '<div class="speed-track"><div class="speed-fill" style="width:' + (v / max * 100).toFixed(1) + '%"></div></div><div class="speed-val">' + esc(metricRaw) + "</div>"
                : '<div class="speed-track"></div><div class="speed-val na">' + esc(metricRaw || "not measured") + "</div>") +
            "</div>" +
            cell("Short", r.short_tok_s) + cell("8K", r.tok_s_8k) + cell("32K", r.tok_s_32k) + cell("Prefill / TTFT", r.ttft_32k, true) +
            '<div class="vram" role="cell"><div class="vram-val">' + esc(r.vram && r.vram !== "-" ? r.vram : "n/a") + "</div>" +
              (row.vram ? '<div class="vram-track"><i class="' + (vramPct > TIGHT * 100 ? "hot" : "") + '" style="width:' + vramPct.toFixed(1) + '%"></i></div>' : "") + "</div>" +
            '<div class="note" role="cell">' + esc(r.notes) + "</div>" +
            '<div class="copy-btn" role="cell">' + (row.cmd
              ? '<button class="btn btn-sm" type="button" data-copy-row="' + row.idx + '" title="' + esc(row.cmd.command) + '">' + ICON.copy + "Copy</button>"
              : '<button class="btn btn-sm" type="button" data-open="' + esc(row.ep.slug) + '" title="No exact command for this arm. Open the receipt.">' + ICON.receipt + "Receipt</button>") +
            "</div></div>";
        }).join("");

        var empty = state.vram !== "all" && !ROWS.some(function (row) { return /^(fits|tight)$/.test(fitStatus(row, state.vram)); })
          ? '<div class="board-empty">Nothing on the board fits in ' + gbLabel(state.vram) + " (" + fmt(budgetFor(state.vram), 0) + " MiB) as we measured it. Every run used more on our 12 GB card. Got a card this size? " +
            '<a href="#community">Post a receipt</a> and it\'ll be the first one here.</div>'
          : '<div class="board-empty">No runs match that filter.</div>';
        $("#board").innerHTML = head + (body || empty);
        $("#boardCount").textContent = "Showing " + list.length + " of " + ROWS.length + " runs. Bars: " + MLABEL[state.metric] + ", scaled to the fastest visible run.";
        $("#boardLegend").textContent = state.vram === "all"
          ? "Speeds in tok/s. Peak VRAM bar is out of 12,227 MiB. Rows with no exact published command have no copy button."
          : "Speeds in tok/s. Bars show peak VRAM against your budget: " + fmt(budgetFor(state.vram), 0) + " MiB for " + gbLabel(state.vram) + ". Runs without a VRAM log are hidden.";
      }
      function cell(lbl, raw, dim) {
        var show = raw == null || raw === "-" ? "n/a" : raw;
        return '<div class="cell num' + (dim ? " dim" : "") + '" role="cell"><span class="lbl">' + esc(lbl) + "</span>" + esc(show) + "</div>";
      }

      $("#board").addEventListener("click", function (e) {
        var s = e.target.closest("[data-sort]");
        if (s) {
          var k = s.getAttribute("data-sort");
          if (state.sort === k) state.dir *= -1; else { state.sort = k; state.dir = k === "arm" ? 1 : -1; }
          draw(); return;
        }
        var c = e.target.closest("[data-copy-row]");
        if (c) { var row = ROWS[+c.getAttribute("data-copy-row")]; copyText(row.cmd.command, row.cmd.engine + " command"); return; }
        var o = e.target.closest("[data-open]");
        if (o) openDrawer(o.getAttribute("data-open"));
      });
      draw();
    }

    /* ------------------------------------------------------------ VRAM fit estimator */
    function initFit() {
      var CTXS = [8192, 16384, 32768, 65536, 131072];
      var st = { gb: 12, ctx: 32768 };
      var ORDER = { fits: 0, tight: 1, untested: 2, spill: 3, none: 4 };
      var TAG = { fits: "FITS", tight: "TIGHT", untested: "UNTESTED", spill: "SPILLS", none: "NO LOG" };
      $("#fitVram").innerHTML = VRAM_SIZES.map(function (gb) { return '<button type="button" data-gb="' + gb + '" aria-pressed="' + (gb === st.gb) + '">' + gbLabel(gb) + "</button>"; }).join("");
      $("#fitCtx").innerHTML = CTXS.map(function (c) { return '<button type="button" data-ctx="' + c + '" aria-pressed="' + (c === st.ctx) + '">' + ctxLabel(c) + "</button>"; }).join("");

      function judge(row) {
        var f = fitStatus(row, st.gb), b = budgetFor(st.gb);
        if (f === "none") return { s: "none", why: "Peak VRAM wasn't logged for this run." };
        if (f === "spill" && row.vram > b) return { s: "spill", why: fmt(row.vram - b, 0) + " MiB over your budget. Expect offload to system RAM." };
        if (f === "spill") return { s: "spill", why: "Its receipt logged a context cliff on our 12 GB card, with KV cache pushed into system RAM." };
        if (f === "unknown") return { s: "untested", why: "It spilled KV cache into system RAM on our 12 GB card. Bigger cards not tested yet." };
        if (row.ctx == null) return { s: "untested", why: "The context window wasn't logged for this run." };
        if (st.ctx > row.ctx) return { s: "untested", why: "Measured up to " + ctxLabel(row.ctx) + ". " + ctxLabel(st.ctx) + " not tested yet." };
        if (f === "tight" && row.shared) return { s: "tight", why: "Logged " + fmt(row.shared, 0) + " MiB of shared GPU memory on our 12 GB card." };
        if (f === "tight") return { s: "tight", why: "Only " + fmt(b - row.vram, 0) + " MiB to spare. Close other GPU apps first." };
        return { s: "fits", why: fmt(b - row.vram, 0) + " MiB to spare, measured at " + ctxLabel(row.ctx) + "." };
      }
      function draw() {
        var b = budgetFor(st.gb);
        $("#fitBudget").innerHTML = "<b>Budget " + fmt(b, 0) + " MiB.</b> That's our card's 12,227 usable MiB scaled to your size. Your desktop and drivers take a slice too.";
        var rows = ROWS.map(function (row) { return { row: row, j: judge(row) }; }).sort(function (x, y) {
          return ORDER[x.j.s] - ORDER[y.j.s] || (x.row.vram || 0) - (y.row.vram || 0);
        });
        var count = { fits: 0, tight: 0, untested: 0, spill: 0, none: 0 };
        rows.forEach(function (x) { count[x.j.s]++; });
        var h = '<div class="slip-head"><b>FIT CHECK</b><span>' + gbLabel(st.gb) + " / " + ctxLabel(st.ctx) + " context</span></div>";
        h += '<div class="slip-sum">' + ["fits", "tight", "untested", "spill"].map(function (k) {
          return '<div class="slip-tot s-' + k + '"><b>' + count[k] + "</b><span>" + TAG[k].toLowerCase() + "</span></div>";
        }).join("") + "</div>";
        h += '<ol class="slip-list">' + rows.map(function (x) {
          var row = x.row, pct = row.vram ? Math.min(100, row.vram / b * 100) : 0;
          return '<li class="slip-item s-' + x.j.s + '">' +
            '<div class="slip-top"><span class="slip-name">' + esc(row.r.arm) + '</span><span class="slip-tag">' + TAG[x.j.s] + "</span></div>" +
            '<div class="slip-sub">' + esc(epLabel(row.ep)) + " / " + (row.vram ? fmt(row.vram, 0) + " MiB peak" : "VRAM n/a") + (row.ctx ? " / " + ctxLabel(row.ctx) + " window" : "") + "</div>" +
            (row.vram ? '<div class="slip-bar"><i style="width:' + pct.toFixed(1) + '%"></i><em style="left:' + Math.min(100, TIGHT * 100).toFixed(0) + '%"></em></div>' : "") +
            '<div class="slip-why">' + esc(x.j.why) + "</div></li>";
        }).join("") + "</ol>";
        h += '<div class="slip-foot">' + ROWS.length + " measured runs / RTX 5070 12 GB baseline</div>";
        $("#fitSlip").innerHTML = h;
      }
      function setGb(gb, fromBoard) {
        st.gb = gb;
        $$("#fitVram [data-gb]").forEach(function (x) { x.setAttribute("aria-pressed", String(+x.getAttribute("data-gb") === gb)); });
        draw();
        if (!fromBoard && BOARD.setVram) BOARD.setVram(gb);
      }
      $("#fitVram").addEventListener("click", function (e) { var x = e.target.closest("[data-gb]"); if (x) setGb(+x.getAttribute("data-gb"), false); });
      $("#fitCtx").addEventListener("click", function (e) {
        var x = e.target.closest("[data-ctx]"); if (!x) return;
        st.ctx = +x.getAttribute("data-ctx");
        $$("#fitCtx [data-ctx]").forEach(function (y) { y.setAttribute("aria-pressed", String(y === x)); });
        draw();
      });
      BOARD.onVram = function (gb) { setGb(gb, true); };
      draw();
    }

    /* ------------------------------------------------------------ episodes */
    function renderEpisodes() {
      $("#epGrid").innerHTML = EPS.map(function (ep, i) {
        var n = (ep.demos || []).length;
        var media = ep.youtube_id
          ? '<a class="ep-media" href="' + esc(ep.youtube_url) + '" target="_blank" rel="noopener" aria-label="Watch ' + esc(ep.short_title) + ' on YouTube"><img loading="lazy" src="https://i.ytimg.com/vi/' + esc(ep.youtube_id) + '/hqdefault.jpg" alt="" width="480" height="360" /><span class="play">' + ICON.play + "Watch on YouTube</span></a>"
          : '<div class="ep-media"><div class="sched"><div class="sched-inner"><b>' + esc(epLabel(ep)) + '</b><span class="badge badge-sched">Video scheduled</span></div></div></div>';
        var stats = [
          { v: ep.best_decode_tok_s != null ? fmt(ep.best_decode_tok_s, 2).replace(/\.?0+$/, "") : "n/a", l: "Best decode tok/s" },
          { v: ep.best_prefill_tok_s != null ? fmt(ep.best_prefill_tok_s, 2).replace(/\.?0+$/, "") : "n/a", l: "Best prefill tok/s" },
          { v: ep.peak_vram_mib != null ? fmt(ep.peak_vram_mib, 0) : "n/a", l: "Peak VRAM MiB" }
        ];
        return '<article class="ep reveal' + (i === 0 ? " feature" : "") + '">' + media +
          '<div class="ep-body">' +
            '<div class="ep-meta">' + (ep.youtube_id ? '<span class="badge badge-live">Published</span>' : '<span class="badge badge-sched">Scheduled</span>') +
              "<span>" + esc(fmtDate(ep.date)) + "</span><span>" + n + " build" + (n === 1 ? "" : "s") + "</span><span>" + (ep.catches_and_fixes || []).length + " catches</span></div>" +
            "<h3>" + esc(ep.short_title) + "</h3>" +
            (i === 0 && ep.claim ? '<p class="ep-claim"><small>The claim</small>' + esc(ep.claim) + "</p>" : "") +
            '<p class="ep-headline">' + (i === 0 && ep.claim ? "<b>The receipt:</b> " : "") + esc(ep.headline) + "</p>" +
            '<div class="ep-stats">' + stats.map(function (s) { return '<div class="ep-stat"><b>' + s.v + "</b><span>" + s.l + "</span></div>"; }).join("") + "</div>" +
            '<div class="ep-actions">' +
              '<button class="btn btn-sm btn-ink" type="button" data-open="' + esc(ep.slug) + '">' + ICON.receipt + "Open receipt</button>" +
              (n ? '<button class="btn btn-sm" type="button" data-play-ep="' + esc(ep.slug) + '">' + ICON.play + "Play " + n + " build" + (n === 1 ? "" : "s") + "</button>" : "") +
              (ep.youtube_id ? '<a class="btn btn-sm" href="' + esc(ep.youtube_url) + '" target="_blank" rel="noopener">' + ICON.ext + "Video</a>" : "") +
              '<button class="btn btn-sm" type="button" data-png-ep="' + esc(ep.slug) + '" aria-label="Download PNG receipt card for ' + esc(ep.short_title) + '">' + ICON.download + "PNG card</button>" +
            "</div>" +
          "</div></article>";
      }).join("");
      $("#epGrid").addEventListener("click", function (e) {
        var o = e.target.closest("[data-open]"); if (o) { openDrawer(o.getAttribute("data-open")); return; }
        var p = e.target.closest("[data-play-ep]"); if (p) { playEpisode(p.getAttribute("data-play-ep")); return; }
        var g = e.target.closest("[data-png-ep]"); if (g) downloadReceiptCard(BY_SLUG[g.getAttribute("data-png-ep")]);
      });
    }

    /* ------------------------------------------------------------ shareable PNG receipt card
       Drawn on a canvas in the browser, 1200 x 675 (the X and Reddit preview size). Studio
       obsidian, one receipt slip, signal orange for the one number that matters. Every value
       comes from the episode's own data; nothing leaves the page. */
    function cardFacts(ep) {
      var rows = (ep.scoreboard || []).map(function (r) { return { r: r, k32: parseSpeed(r.tok_s_32k), short: parseSpeed(r.short_tok_s) }; });
      function speedOf(x) { return x ? (x.k32 != null ? x.k32 : x.short) : null; }
      var best = rows.reduce(function (a, x) {
        var v = speedOf(x), av = speedOf(a);
        return v != null && (av == null || v > av) ? x : a;
      }, null) || (rows[0] || null);
      var gpu = String(ep.hardware || "").replace(/^NVIDIA GeForce\s+/i, "").split(/[,(]/)[0].trim() || "RTX 5070 12 GB";
      var builds = (ep.demos || []).length;
      var catches = (ep.catches_and_fixes || []).length;
      return {
        title: ep.short_title || ep.title,
        date: ep.date,
        gpu: gpu,
        engine: best ? best.r.engine : "n/a",
        model: best ? best.r.model : "",
        decode: ep.best_decode_tok_s,
        prefill: ep.best_prefill_tok_s,
        vram: ep.peak_vram_mib,
        verdict: builds + " playable build" + (builds === 1 ? "" : "s") + " / " + catches + " catch" + (catches === 1 ? "" : "es") + " fixed"
      };
    }
    function drawReceiptCard(ep) {
      var f = cardFacts(ep);
      var W = 1200, H = 675, S = 2;
      var c = document.createElement("canvas");
      c.width = W * S; c.height = H * S;
      var x = c.getContext("2d");
      x.scale(S, S);
      var MONO = '"JetBrains Mono", ui-monospace, Menlo, Consolas, monospace';
      var SANS = '"Archivo", "Helvetica Neue", Helvetica, Arial, sans-serif';
      function fit(text, max) { var t = String(text); while (x.measureText(t).width > max && t.length > 4) t = t.slice(0, -2) + "…"; return t; }
      function rule(y, x0, x1, color) { x.save(); x.strokeStyle = color; x.lineWidth = 1; x.setLineDash([5, 5]); x.beginPath(); x.moveTo(x0, y + 0.5); x.lineTo(x1, y + 0.5); x.stroke(); x.restore(); }
      // studio obsidian, hairline frame
      x.fillStyle = "#0E0E0D"; x.fillRect(0, 0, W, H);
      x.strokeStyle = "#2B2A26"; x.lineWidth = 1; x.strokeRect(24.5, 24.5, W - 49, H - 49);
      // left: masthead, title and the headline number
      x.textBaseline = "alphabetic";
      x.fillStyle = "#FF5A1F"; x.fillRect(64, 70, 14, 14);
      x.fillStyle = "#ECE7DC"; x.font = "700 18px " + MONO; x.fillText("AI RECEIPTS", 90, 84);
      x.fillStyle = "#A19B8F"; x.font = "400 15px " + MONO; x.fillText(String(f.date || ""), 90, 108);
      x.fillStyle = "#ECE7DC"; x.font = "800 46px " + SANS;
      var words = String(f.title).split(" "), line = "", ty = 196, lines = 0;
      words.forEach(function (w) {
        var test = line ? line + " " + w : w;
        if (x.measureText(test).width > 600 && line && lines < 2) { x.fillText(line, 64, ty); ty += 54; lines += 1; line = w; } else { line = test; }
      });
      x.fillText(fit(line, 600), 64, ty);
      x.fillStyle = "#FF5A1F"; x.font = "800 132px " + SANS;
      var big = f.decode != null ? fmt(f.decode, 1) : "n/a";
      x.fillText(big, 60, 470);
      var bw = x.measureText(big).width;
      x.fillStyle = "#ECE7DC"; x.font = "700 28px " + MONO; x.fillText("tok/s", 72 + bw, 470);
      x.fillStyle = "#A19B8F"; x.font = "400 16px " + MONO; x.fillText("best decode, measured on one card", 64, 506);
      // right: the thermal paper slip, square to the grid
      var px = 724, py = 70, pw = 412, ph = 535;
      x.fillStyle = "#F2EDE2"; x.fillRect(px, py, pw, ph);
      var l = px + 28, r = px + pw - 28, y = py + 50;
      x.fillStyle = "#1A1916"; x.font = "800 22px " + SANS; x.fillText("BENCH RECEIPT", l, y);
      y += 26; rule(y, l, r, "#1A1916"); y += 34;
      function row(label, value, strong) {
        x.font = "400 13px " + MONO; x.fillStyle = "#5F594E"; x.fillText(label, l, y);
        x.font = (strong ? "700 " : "500 ") + "15px " + MONO; x.fillStyle = "#1A1916";
        var v = fit(value, r - l - 110); x.fillText(v, r - x.measureText(v).width, y);
        y += 34;
      }
      row("GPU", f.gpu, true);
      row("ENGINE", f.engine || "n/a", true);
      if (f.model) row("MODEL", f.model);
      row("DECODE", f.decode != null ? fmt(f.decode, 1) + " tok/s" : "n/a", true);
      row("PREFILL", f.prefill != null ? fmt(f.prefill, 0) + " tok/s" : "n/a");
      row("PEAK VRAM", f.vram != null ? fmt(f.vram, 0) + " / " + fmt(VRAM_TOTAL, 0) + " MiB" : "n/a");
      if (f.vram != null) {
        x.fillStyle = "#DCD3C1"; x.fillRect(l, y - 18, r - l, 8);
        x.fillStyle = f.vram > VRAM_TOTAL ? "#C63C0B" : "#1A1916"; x.fillRect(l, y - 18, (r - l) * Math.min(1, f.vram / VRAM_TOTAL), 8);
        y += 14;
      }
      rule(y - 10, l, r, "#1A1916"); y += 26;
      x.font = "400 13px " + MONO; x.fillStyle = "#5F594E"; x.fillText("BUILD VERDICT", l, y); y += 24;
      x.font = "700 15px " + MONO; x.fillStyle = "#1A1916"; x.fillText(fit(f.verdict, r - l), l, y);
      // stamp, square to the grid
      x.strokeStyle = "#1D6B35"; x.lineWidth = 2; x.strokeRect(l + 0.5, py + ph - 84.5, 168, 48);
      x.fillStyle = "#1D6B35"; x.font = "800 15px " + SANS; x.fillText("VERIFIED", l + 14, py + ph - 60);
      x.font = "700 10px " + MONO; x.fillText(fit(f.gpu.toUpperCase(), 140), l + 14, py + ph - 45);
      // footer watermark
      x.fillStyle = "#A19B8F"; x.font = "400 15px " + MONO;
      x.fillText("ar5en1c.github.io/ai-receipts", 64, H - 62);
      x.fillStyle = "#6F6A60"; x.fillText("@AIReceiptsShow", 64, H - 40);
      return c;
    }
    function downloadReceiptCard(ep) {
      if (!ep) return;
      var ready = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
      ready.then(function () {
        var c = drawReceiptCard(ep);
        c.toBlob(function (blob) {
          if (!blob) { toast("Could not make the image. Try again."); return; }
          var url = URL.createObjectURL(blob);
          var a = document.createElement("a");
          a.href = url; a.download = "ai-receipts-" + ep.slug + ".png";
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
          toast("Saved " + a.download);
        }, "image/png");
      });
    }

    /* ------------------------------------------------------------ drawer */
    var drawer, lastFocus;
    function initDrawer() {
      drawer = $("#drawer");
      $("#drClose").addEventListener("click", closeDrawer);
      drawer.addEventListener("click", function (e) {
        if (e.target === drawer) { closeDrawer(); return; }
        var c = e.target.closest("[data-copy-cmd]");
        if (c) { var ep = BY_SLUG[c.getAttribute("data-slug")], cmd = ep.commands[+c.getAttribute("data-copy-cmd")]; copyText(cmd.command, cmd.label); return; }
        var p = e.target.closest("[data-play]");
        if (p) { closeDrawer(); playDemo(p.getAttribute("data-play")); return; }
        var y = e.target.closest("[data-yt]");
        if (y) {
          var box = y.parentNode;
          box.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + esc(y.getAttribute("data-yt")) + '?autoplay=1&rel=0" title="YouTube video" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
        }
      });
      drawer.addEventListener("close", function () {
        if (location.hash.indexOf("#receipt-") === 0) history.replaceState(null, "", location.pathname + location.search);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
      });
    }
    function closeDrawer() { if (drawer.open) drawer.close(); }
    function splitCatch(title) {
      var i = title.indexOf(": ");
      return i > 0 ? { catch: title.slice(0, i), fix: title.slice(i + 2) } : { catch: title, fix: null };
    }
    function openDrawer(slug) {
      var ep = BY_SLUG[slug]; if (!ep) return;
      lastFocus = document.activeElement;
      $("#drMeta").innerHTML = (ep.youtube_id ? '<span class="badge badge-live">Published</span>' : '<span class="badge badge-sched">Video scheduled</span>') +
        "<span>" + esc(fmtDate(ep.date)) + "</span><span>" + esc(slug) + "</span>";
      $("#drTitle").textContent = ep.title;

      var h = "";
      h += '<p class="dr-meta" style="margin:0">' + esc(ep.hardware) + "</p>";
      h += '<div class="vs"><div class="vs-card claim"><small>The claim</small><p>' + esc(ep.claim || ep.summary) + '</p></div><div class="vs-mid">VS</div>' +
           '<div class="vs-card rcpt"><small>The receipt</small><p>' + esc(ep.headline) + "</p></div></div>";
      if (ep.youtube_id) {
        h += '<div class="dr-yt"><img src="https://i.ytimg.com/vi/' + esc(ep.youtube_id) + '/hqdefault.jpg" alt="" /><button type="button" data-yt="' + esc(ep.youtube_id) + '" aria-label="Play the episode video"><span>' + ICON.play + "Play episode</span></button></div>";
      }
      h += '<div class="dr-sec"><h3>What we ran</h3><p style="margin:0;font-size:16px">' + esc(ep.summary) + "</p></div>";

      if ((ep.catches_and_fixes || []).length) {
        h += '<div class="dr-sec"><h3>The catch and the fix</h3><ul class="fixes">' + ep.catches_and_fixes.map(function (c) {
          var s = splitCatch(c.title);
          return '<li class="fixc"><div class="fixc-catch"><small>Catch</small><b>' + esc(s.catch) + "</b><p>" + esc(c.detail) + "</p></div>" +
            (s.fix ? '<div class="fixc-fix"><small>Fix</small><code>' + esc(s.fix) + "</code></div>" : "") + "</li>";
        }).join("") + "</ul></div>";
      }
      if ((ep.commands || []).length) {
        h += '<div class="dr-sec"><h3>Exact commands</h3><div class="cmds">' + ep.commands.map(function (c, i) {
          return '<div class="cmd"><div class="cmd-head"><div><b>' + esc(c.label) + "</b><span>" + esc(c.engine) + " / " + esc(c.model) + "</span></div>" +
            '<button class="btn btn-sm" type="button" data-copy-cmd="' + i + '" data-slug="' + esc(slug) + '">' + ICON.copy + "Copy</button></div><pre>" + esc(c.command) + "</pre></div>";
        }).join("") + "</div></div>";
      }
      if ((ep.scoreboard || []).length) {
        h += '<div class="dr-sec"><h3>Scoreboard</h3><div class="tbl-wrap"><table class="t"><thead><tr><th>Arm</th><th>Engine</th><th>Model</th><th>Short</th><th>8K</th><th>32K</th><th>Prefill / TTFT</th><th>VRAM</th><th>Notes</th></tr></thead><tbody>' +
          ep.scoreboard.map(function (r) {
            return "<tr><td>" + [r.arm, r.engine, r.model, r.short_tok_s, r.tok_s_8k, r.tok_s_32k, r.ttft_32k, r.vram, r.notes].map(function (x, j) { return (j ? "<td>" : "") + esc(x == null ? "n/a" : x) + "</td>"; }).join("") + "</tr>";
          }).join("") + "</tbody></table></div></div>";
      }
      (ep.tables || []).forEach(function (t) {
        h += '<div class="dr-sec"><h3>' + esc(t.title) + '</h3><div class="tbl-wrap"><table class="t"><thead><tr>' + t.columns.map(function (c) { return "<th>" + esc(c) + "</th>"; }).join("") + "</tr></thead><tbody>" +
          t.rows.map(function (row) { return "<tr>" + row.map(function (c) { return "<td>" + esc(c) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div></div>";
      });
      if ((ep.demos || []).length) {
        h += '<div class="dr-sec"><h3>Playable builds</h3><div class="builds">' + ep.demos.map(function (d) {
          return '<div class="build"><b>' + esc(d.title) + "</b><span>" + esc(d.engine) + "</span><span>" + esc(d.metrics) + '</span><button class="btn btn-sm" type="button" data-play="' + esc(d.file) + '">' + ICON.play + "Play in theatre</button></div>";
        }).join("") + "</div></div>";
      }
      if ((ep.sources || []).length) {
        h += '<div class="dr-sec"><h3>Sources</h3><ul class="srcs">' + ep.sources.map(function (s) {
          return '<li><a href="' + esc(s.url) + '" target="_blank" rel="noopener">' + esc(s.label) + "</a></li>";
        }).join("") + '<li><a href="' + REPO + "/blob/main/episodes/" + esc(slug) + '/README.md" target="_blank" rel="noopener">Full receipt on GitHub</a></li></ul></div>';
      }
      $("#drBody").innerHTML = h;
      if (!drawer.open) { if (drawer.showModal) drawer.showModal(); else drawer.setAttribute("open", ""); }
      drawer.scrollTop = 0; $(".dr-body", drawer).scrollTop = 0;
      history.replaceState(null, "", location.pathname + location.search + "#receipt-" + slug);
    }

    /* ------------------------------------------------------------ theatre */
    var TH = { fam: null, a: null, b: null, split: false, armed: false, panes: [] };
    var FAMS = [
      { k: "pagoda", name: "Pagoda Sky Island", kind: "3D scene", ico: ICON.pagoda },
      { k: "velogrid", name: "VeloGrid Studio", kind: "Interactive website", ico: ICON.web },
      { k: "kart", name: "Harbor Cup Kart", kind: "Drivable 3D game", ico: ICON.kart },
      { k: "cherry", name: "Cherry Blossom Island", kind: "3D scene", ico: ICON.cherry },
      { k: "other", name: "Other builds", kind: "HTML build", ico: ICON.web }
    ];
    function famDemos(k) { return DEMOS.filter(function (d) { return d.fam === k; }); }

    function initTheatre() {
      var fams = FAMS.filter(function (f) { return famDemos(f.k).length; });
      $("#famList").innerHTML = fams.map(function (f) {
        var list = famDemos(f.k), engines = {};
        list.forEach(function (d) { engines[d.engFam] = 1; });
        return '<button class="fam" type="button" data-fam="' + f.k + '" aria-pressed="false"><span class="fam-ico">' + f.ico + '</span><span class="fam-txt"><b>' + esc(f.name) + '</b><span class="fam-sub">' +
          list.length + " build" + (list.length === 1 ? "" : "s") + " / " + Object.keys(engines).length + " engine" + (Object.keys(engines).length === 1 ? "" : "s") + "</span></span></button>";
      }).join("");
      $("#famList").addEventListener("click", function (e) { var b = e.target.closest("[data-fam]"); if (b) selectFam(b.getAttribute("data-fam")); });
      $("#thTabs").addEventListener("click", function (e) { var b = e.target.closest("[data-demo]"); if (b) selectDemo(b.getAttribute("data-demo"), 0); });
      $("#thTabs").addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        var tabs = $$("#thTabs [role=tab]"), i = tabs.indexOf(document.activeElement);
        if (i < 0) return;
        var n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); n.click();
      });
      $("#compareToggle").addEventListener("click", function () {
        TH.split = !TH.split;
        this.setAttribute("aria-pressed", String(TH.split));
        if (TH.split && !TH.b) {
          var list = famDemos(TH.fam), alt = list.find(function (d) { return d !== TH.a; });
          TH.b = alt || TH.a;
        }
        buildPanes();
      });
      selectFam(fams[0].k, true);

      if ("IntersectionObserver" in window) {
        var io = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting) { TH.armed = true; TH.panes.forEach(function (p) { if (!p.loaded) loadPane(p); }); io.disconnect(); }
        }, { rootMargin: "0px 0px -20% 0px", threshold: 0.15 });
        io.observe($("#thPanes"));
      } else { TH.armed = true; }
    }

    function selectFam(k, silent) {
      TH.fam = k;
      $$("#famList [data-fam]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-fam") === k)); });
      var list = famDemos(k);
      TH.a = list[0];
      TH.b = list[1] || null;
      if (!TH.b) { TH.split = false; $("#compareToggle").setAttribute("aria-pressed", "false"); }
      $("#compareToggle").disabled = list.length < 2;
      renderTabs();
      buildPanes();
      var f = FAMS.find(function (x) { return x.k === k; });
      $("#thSummary").innerHTML = "<b>" + esc(f.name) + "</b> / " + esc(f.kind) + " / same prompt, " + list.length + " build" + (list.length === 1 ? "" : "s");
      if (!silent) updateQuery();
    }
    function renderTabs() {
      $("#thTabs").innerHTML = famDemos(TH.fam).map(function (d) {
        var sel = d === TH.a;
        var tps = (d.d.metrics.match(/([\d.]+) tok\/s/) || [])[1];
        return '<button class="tab" type="button" role="tab" aria-selected="' + sel + '" tabindex="' + (sel ? 0 : -1) + '" data-demo="' + esc(d.d.file) + '">' +
          '<b><span class="dot" style="--c:' + famColor(d.engFam) + '"></span>' + esc(d.label) + "</b><span>" + esc(epLabel(d.ep)) + (tps ? " / " + tps + " tok/s" : "") + "</span></button>";
      }).join("");
      var tabsEl = $("#thTabs"), selTab = $("[aria-selected=true]", tabsEl);
      if (selTab) tabsEl.scrollLeft = Math.max(0, selTab.offsetLeft - tabsEl.offsetLeft - 24);
    }
    function findDemo(file) { return DEMOS.find(function (d) { return d.d.file === file; }); }
    function selectDemo(file, paneIdx) {
      var d = findDemo(file); if (!d) return;
      if (d.fam !== TH.fam) selectFam(d.fam, true);
      if (paneIdx === 1) TH.b = d; else TH.a = d;
      renderTabs();
      var p = TH.panes[paneIdx || 0];
      if (p) { p.demo = d; fillPane(p); if (TH.armed) loadPane(p); }
      updateQuery();
    }

    function buildPanes() {
      var host = $("#thPanes");
      host.classList.toggle("split", TH.split);
      var demos = TH.split ? [TH.a, TH.b] : [TH.a];
      host.innerHTML = demos.map(function (_, i) {
        return '<div class="pane" data-pane="' + i + '">' +
          '<div class="pane-bar"><div class="lights" aria-hidden="true"><i></i><i></i><i></i></div>' +
          (TH.split ? '<label class="sr-only" for="paneSel' + i + '">Build in pane ' + (i + 1) + '</label><select class="pane-select" id="paneSel' + i + '"></select>' : "") +
          '<div class="addr"></div>' +
          '<button class="icon-btn" type="button" data-act="reload" title="Reload build" aria-label="Reload build">' + ICON.reload + "</button>" +
          '<button class="icon-btn" type="button" data-act="full" title="Full screen" aria-label="Full screen">' + ICON.full + "</button>" +
          '<a class="icon-btn" data-act="tab" target="_blank" rel="noopener" title="Open in a new tab" aria-label="Open in a new tab">' + ICON.ext + "</a></div>" +
          '<div class="screen"><div class="screen-cover"><div><div class="boot"></div><button class="btn btn-signal cover-play" type="button" data-act="play">' + ICON.play + "Run this build</button></div></div></div>" +
          '<dl class="meta-bar"></dl><div class="pane-note"></div></div>';
      }).join("");
      TH.panes = $$(".pane", host).map(function (el, i) { return { el: el, demo: demos[i], loaded: false, i: i }; });
      TH.panes.forEach(function (p) {
        fillPane(p);
        if (TH.armed) loadPane(p);
        p.el.addEventListener("click", function (e) {
          var a = e.target.closest("[data-act]"); if (!a) return;
          var act = a.getAttribute("data-act");
          if (act === "reload" || act === "play") loadPane(p, true);
          if (act === "full") {
            var sc = $(".screen", p.el);
            if (!p.loaded) loadPane(p, true);
            if (sc.requestFullscreen) {
              var fr = sc.requestFullscreen();
              if (fr && fr.catch) fr.catch(function () { window.open(p.demo.url, "_blank", "noopener"); });
            }
            else if (sc.webkitRequestFullscreen) sc.webkitRequestFullscreen();
            else window.open(p.demo.url, "_blank", "noopener");
          }
          if (act === "receipt") openDrawer(p.demo.ep.slug);
        });
        var sel = $("select", p.el);
        if (sel) {
          sel.addEventListener("change", function () {
            var d = findDemo(sel.value);
            if (p.i === 0) { TH.a = d; renderTabs(); } else TH.b = d;
            p.demo = d; fillPane(p); loadPane(p, true); updateQuery();
          });
        }
      });
    }

    function metaCells(metrics) {
      return String(metrics || "").split("|").map(function (s) { return s.trim(); }).filter(Boolean).map(function (s) {
        var label = "Note", cls = "";
        if (/errors?$/.test(s)) { label = "Console"; cls = /^0 /.test(s) ? "ok" : "bad"; }
        else if (/think tok/.test(s)) label = "Think tokens";
        else if (/tok\/s/.test(s)) label = "Decode";
        else if (/\btok\b/.test(s)) label = "Tokens out";
        else if (/min/.test(s)) label = "Wall time";
        else if (/meshes/.test(s)) label = "Meshes";
        else if (/Judge/.test(s)) label = "Judge";
        else if (/km\/h/.test(s)) label = "Top speed";
        return { label: label, v: s, cls: cls };
      });
    }
    function fillPane(p) {
      var d = p.demo, el = p.el;
      $(".addr", el).innerHTML = "demos/" + esc(d.ep.slug) + "/<b>" + esc(d.d.file) + "</b>";
      $("[data-act=tab]", el).setAttribute("href", d.url);
      var sel = $("select", el);
      if (sel) {
        sel.innerHTML = famDemos(TH.fam).map(function (x) { return '<option value="' + esc(x.d.file) + '"' + (x === d ? " selected" : "") + ">" + esc(x.label) + "</option>"; }).join("");
      }
      var cells = [{ label: "Engine", v: d.d.engine }, { label: "Kind", v: d.d.kind }].concat(metaCells(d.d.metrics));
      $(".meta-bar", el).innerHTML = cells.map(function (c) { return '<div class="meta"><dt>' + esc(c.label) + '</dt><dd class="' + (c.cls || "") + '">' + esc(c.v) + "</dd></div>"; }).join("");
      $(".pane-note", el).innerHTML = '<p><span class="who">' + esc(d.d.title) + ".</span> " + esc(d.d.notes) + "</p>" +
        '<button class="btn btn-sm" type="button" data-act="receipt">' + ICON.receipt + "Episode receipt</button>";
      var cover = $(".screen-cover", el);
      cover.classList.remove("hide");
      var is3d = /3D/.test(d.d.kind);
      $(".boot", el).innerHTML = ["&gt; mount demos/" + esc(d.ep.slug) + "/" + esc(d.d.file),
        "&gt; sandbox: scripts only, no same-origin access",
        is3d ? "&gt; three@0.160.0 from jsDelivr" : "&gt; single-file HTML, no external libraries",
        "&gt; written by " + esc(d.d.engine)].map(function (l) { return "<p>" + l + "</p>"; }).join("");
      var old = $("iframe", el); if (old) old.remove();
      p.loaded = false;
    }
    function loadPane(p, force) {
      if (p.loaded && !force) return;
      var sc = $(".screen", p.el), old = $("iframe", sc);
      if (old) old.remove();
      var f = document.createElement("iframe");
      f.setAttribute("sandbox", "allow-scripts allow-pointer-lock");
      f.setAttribute("title", p.demo.d.title);
      f.setAttribute("loading", "lazy");
      f.setAttribute("allow", "fullscreen");
      var boot = $(".boot", p.el);
      boot.insertAdjacentHTML("beforeend", '<p class="ok">&gt; booting...</p>');
      f.addEventListener("load", function () {
        boot.insertAdjacentHTML("beforeend", '<p class="ok">&gt; ready</p>');
        setTimeout(function () { $(".screen-cover", p.el).classList.add("hide"); }, reduceMotion ? 0 : 350);
      });
      f.src = p.demo.url;
      sc.appendChild(f);
      p.loaded = true;
    }
    function updateQuery() {
      if (!history.replaceState) return;
      var q = new URLSearchParams(location.search);
      q.delete("episode");
      q.set("demo", TH.a.d.file);
      history.replaceState(null, "", location.pathname + "?" + q.toString() + location.hash);
    }

    function playDemo(file) {
      selectDemo(file, 0);
      TH.armed = true;
      TH.panes.forEach(function (p) { if (!p.loaded) loadPane(p); });
      $("#theatre").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
    function playEpisode(slug) {
      var d = DEMOS.find(function (x) { return x.ep.slug === slug; });
      if (d) playDemo(d.d.file); else openDrawer(slug);
    }

    /* ------------------------------------------------------------ routing */
    function routeFromURL() {
      var q = new URLSearchParams(location.search);
      var demo = q.get("demo"), ep = q.get("episode");
      if (demo && findDemo(demo)) { selectDemo(demo, 0); }
      else if (ep && BY_SLUG[ep]) {
        var d = DEMOS.find(function (x) { return x.ep.slug === ep; });
        if (d) { selectDemo(d.d.file, 0); setTimeout(function () { $("#theatre").scrollIntoView(); }, 60); }
        else openDrawer(ep);
      }
      var m = location.hash.match(/^#receipt-(.+)$/);
      if (m && BY_SLUG[decodeURIComponent(m[1])]) openDrawer(decodeURIComponent(m[1]));
    }

    /* ------------------------------------------------------------ run */
    renderTicker();
    renderReceipt();
    renderStats();
    renderRace();
    renderCatches();
    initBoard();
    initFit();
    renderEpisodes();
    initTheatre();
    initDrawer();
    initNav();
    initReveal();
    initCopyButtons();
    routeFromURL();

    $("#footStamp").textContent = "Data: " + EPS.length + " episodes, " + DEMOS.length + " builds, last receipt " + latest.date;
  }

  /* ---------------------------------------------------------------- page chrome */
  function initNav() {
    var t = $("#navToggle"), links = $("#navLinks");
    t.addEventListener("click", function () {
      var open = links.classList.toggle("open");
      t.setAttribute("aria-expanded", String(open));
    });
    links.addEventListener("click", function (e) { if (e.target.closest("a")) { links.classList.remove("open"); t.setAttribute("aria-expanded", "false"); } });
    if (!("IntersectionObserver" in window)) return;
    var map = {};
    $$("#navLinks a").forEach(function (a) { map[a.getAttribute("href").slice(1)] = a; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          $$("#navLinks a").forEach(function (a) { a.removeAttribute("aria-current"); });
          map[en.target.id].setAttribute("aria-current", "true");
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    Object.keys(map).forEach(function (id) { var s = document.getElementById(id); if (s) io.observe(s); });
  }
  function initReveal() {
    var els = $$(".reveal");
    if (reduceMotion || !("IntersectionObserver" in window)) { els.forEach(function (e) { e.classList.add("in"); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });
    els.forEach(function (e) { io.observe(e); });
    /* safety net: never leave content hidden once the reader reaches the bottom */
    window.addEventListener("scroll", function onEnd() {
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 300) {
        els.forEach(function (e) { e.classList.add("in"); });
        window.removeEventListener("scroll", onEnd);
      }
    }, { passive: true });
  }
  function initCopyButtons() {
    $$("[data-copy-target]").forEach(function (b) {
      b.addEventListener("click", function () { copyText($("#" + b.getAttribute("data-copy-target")).textContent, b.getAttribute("data-copy-label") || "import command"); });
    });
  }

  /* ---------------------------------------------------------------- start */
  function fail(msg) {
    var m = document.createElement("p");
    m.style.cssText = "padding:16px;background:#ff5a1f;color:#140700;font-family:monospace;margin:0";
    m.textContent = msg;
    document.body.insertBefore(m, document.body.firstChild);
  }
  if (window.__AI_RECEIPTS_DATA__) {
    boot(window.__AI_RECEIPTS_DATA__);
  } else if (window.fetch) {
    fetch("data/episodes.json").then(function (r) { return r.json(); }).then(boot).catch(function () { fail("Could not load data/episodes.json"); });
  } else {
    fail("This browser is too old to load the receipts.");
  }
})();

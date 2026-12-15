/* Interactive "Can my GPU run it?" page logic. Vanilla JS, zero dependencies. */
(function () {
  "use strict";

  var CAT = window.__AI_RECEIPTS_GPU_CATALOG__;
  if (!CAT) return;

  var REPO = "https://github.com/Ar5en1c/ai-receipts";
  var TIGHT_RATIO = 0.92;
  var SORT_ORDER = { browser: 0, fits: 1, tight: 2, cloud: 3, untested: 4, spill: 5 };
  var BADGE_LABEL = {
    browser: "BROWSER READY",
    fits: "FITS CLEANLY",
    tight: "TIGHT",
    cloud: "0 GB CLOUD",
    untested: "UNTESTED",
    spill: "SPILLS"
  };

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function esc(v) {
    return String(v == null ? "" : v)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function fmt(n) {
    return Number(n).toLocaleString("en-US");
  }

  function toast(msg) {
    var t = $("#toast");
    if (!t) return;
    $("span", t).textContent = msg;
    t.classList.add("show");
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { t.classList.remove("show"); }, 2200);
  }

  function copyText(text, label) {
    function ok() { toast("Copied " + (label || "to clipboard")); }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(ok, fallback);
    } else {
      fallback();
    }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        ok();
      } catch (e) {
        toast("Copy failed. Select the text by hand.");
      }
      document.body.removeChild(ta);
    }
  }

  function findById(list, id, fallback) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].id === id) return list[i];
    }
    return fallback || list[0];
  }

  /* Parse ?gpu=...&ctx=...&rt=...&mac=... or #gpu=... */
  function readInitialState() {
    var params = new URLSearchParams(window.location.search);
    var hashStr = (window.location.hash || "").replace(/^#/, "");
    var hashParams = new URLSearchParams(hashStr.indexOf("=") > -1 ? hashStr : "");

    var rawGpu = (params.get("gpu") || hashParams.get("gpu") || "12gb").toLowerCase();
    if (rawGpu === "m1" || rawGpu === "mac" || rawGpu === "apple-silicon") rawGpu = "apple";
    if (!CAT.tiers.some(function (t) { return t.id === rawGpu; })) rawGpu = "12gb";

    var rawCtx = (params.get("ctx") || hashParams.get("ctx") || "32k").toLowerCase();
    if (!CAT.contexts.some(function (c) { return c.id === rawCtx; })) rawCtx = "32k";

    var rawRt = (params.get("rt") || hashParams.get("rt") || "all").toLowerCase();
    if (!CAT.runtimes.some(function (r) { return r.id === rawRt; })) rawRt = "all";

    var rawMac = parseInt(params.get("mac") || hashParams.get("mac") || "16", 10);
    if (!CAT.macTiers.some(function (m) { return m.gb === rawMac; })) rawMac = 16;

    return { gpu: rawGpu, ctx: rawCtx, rt: rawRt, mac: rawMac };
  }

  var state = readInitialState();

  function syncUrl() {
    var params = new URLSearchParams();
    params.set("gpu", state.gpu);
    params.set("ctx", state.ctx);
    if (state.rt !== "all") params.set("rt", state.rt);
    if (state.gpu === "apple") params.set("mac", String(state.mac));
    var next = window.location.pathname + "?" + params.toString();
    try {
      window.history.replaceState(null, "", next);
    } catch (e) {
      /* ignore */
    }
  }

  function activeTier() { return findById(CAT.tiers, state.gpu); }
  function activeCtx() { return findById(CAT.contexts, state.ctx); }
  function activeMac() {
    for (var i = 0; i < CAT.macTiers.length; i++) {
      if (CAT.macTiers[i].gb === state.mac) return CAT.macTiers[i];
    }
    return CAT.macTiers[1];
  }

  function effectiveVram(model, ctxTokens) {
    if (model.vramByCtx) {
      if (model.vramByCtx[ctxTokens] != null) return model.vramByCtx[ctxTokens];
      var keys = Object.keys(model.vramByCtx).map(Number).sort(function (a, b) { return a - b; });
      for (var i = 0; i < keys.length; i++) {
        if (keys[i] >= ctxTokens) return model.vramByCtx[keys[i]];
      }
      return model.vramByCtx[keys[keys.length - 1]];
    }
    return model.vramMib;
  }

  function effectiveCommand(model, ctxTokens) {
    if (model.commandByCtx && ctxTokens && ctxTokens < 131072) {
      var targetCtx = ctxTokens <= 8192 ? 8192 : ctxTokens;
      return model.command.replace(/--ctx-size\s+\d+/, "--ctx-size " + targetCtx);
    }
    return model.command;
  }

  function evaluateModel(model) {
    var tier = activeTier();
    var ctx = activeCtx();
    var ctxTokens = ctx.tokens;

    if (model.runtime === "webgpu") {
      var isApple = tier.isApple;
      var decodeStr = isApple
        ? model.decodeApple
        : (tier.id === "12gb" ? model.decodeNvidia : (model.decodeNvidia + " (5070 ref)"));
      return {
        status: "browser",
        badge: BADGE_LABEL.browser,
        provenance: isApple ? model.provenanceApple : (tier.id === "12gb" ? model.provenanceNvidia : model.provenanceScaled),
        decode: decodeStr,
        decodeNum: isApple ? model.decodeNumericApple : model.decodeNumericNvidia,
        prefill: isApple ? model.prefillApple : model.prefillNvidia,
        vramDisplay: model.downloadLabel,
        vramPct: 12,
        reason: isApple
          ? "Measured on Apple M1 Chrome 158 (86.4 tok/s Native MTP, 80.7 Wave 0 EAGL1)."
          : "Runs in Chrome/Edge with 32-lane WebGPU subgroups (0 server, 1.13 GB cached)."
      };
    }

    if (model.runtime === "cloud") {
      return {
        status: "cloud",
        badge: BADGE_LABEL.cloud,
        provenance: model.provenanceNvidia,
        decode: model.decodeNvidia,
        decodeNum: 0,
        prefill: model.prefillNvidia,
        vramDisplay: "0 MiB local",
        vramPct: 0,
        reason: "Hosted free cloud endpoint for low-VRAM machines or zero-download fallback."
      };
    }

    /* Native local models */
    if (tier.isApple) {
      var mac = activeMac();
      if (model.platform === "cuda") {
        return {
          status: "untested",
          badge: "CUDA ONLY",
          provenance: model.provenanceNvidia,
          decode: model.decodeNvidia,
          decodeNum: model.decodeNumericNvidia || 0,
          prefill: model.prefillNvidia,
          vramDisplay: fmt(model.vramMib) + " MiB (PC)",
          vramPct: 0,
          reason: "CUDA / Linux-Windows only - use llama.cpp on macOS."
        };
      }
      var reqGb = model.macMinGb || 16;
      if (mac.gb < reqGb) {
        return {
          status: "spill",
          badge: BADGE_LABEL.spill,
          provenance: "Scaled from 12 GB GGUF receipt",
          decode: model.decodeNvidia,
          decodeNum: model.decodeNumericNvidia || 0,
          prefill: model.prefillNvidia,
          vramDisplay: fmt(effectiveVram(model, ctxTokens)) + " MiB",
          vramPct: 100,
          reason: "Needs " + reqGb + "+ GB unified memory on Apple Silicon; " + mac.label + " will swap heavily."
        };
      }
      if (ctxTokens > model.maxTestedCtx) {
        return {
          status: "untested",
          badge: "UNTESTED AT " + ctx.label.toUpperCase(),
          provenance: "Measured up to " + (model.maxTestedCtx >= 1024 ? Math.round(model.maxTestedCtx / 1024) + "K" : model.maxTestedCtx) + " on PC",
          decode: model.decodeNvidia,
          decodeNum: model.decodeNumericNvidia || 0,
          prefill: model.prefillNvidia,
          vramDisplay: fmt(effectiveVram(model, ctxTokens)) + " MiB",
          vramPct: Math.min(100, (effectiveVram(model, ctxTokens) / mac.usableMib) * 100),
          reason: "GGUF fits " + mac.label + " unified memory, but this receipt was only measured up to " + Math.round(model.maxTestedCtx / 1024) + "K."
        };
      }
      var isMacTight = (mac.gb === reqGb && model.vramMib >= 9500);
      return {
        status: isMacTight ? "tight" : "fits",
        badge: isMacTight ? BADGE_LABEL.tight : BADGE_LABEL.fits,
        provenance: "GGUF unified memory (" + mac.label + ")",
        decode: model.decodeNvidia + " (5070 ref)",
        decodeNum: model.decodeNumericNvidia || 0,
        prefill: model.prefillNvidia,
        vramDisplay: fmt(effectiveVram(model, ctxTokens)) + " MiB",
        vramPct: Math.min(100, (effectiveVram(model, ctxTokens) / mac.usableMib) * 100),
        reason: isMacTight
          ? "Fits " + mac.label + " unified memory tightly; close heavy browser tabs first."
          : "GGUF fits " + mac.label + " unified memory via llama.cpp Metal."
      };
    }

    /* NVIDIA / Desktop GPU VRAM tiers */
    var vram = effectiveVram(model, ctxTokens);
    var vramLabel = model.vramDisplayOverride || (fmt(vram) + " MiB");
    var budget = tier.budgetMib;
    var pct = Math.min(100, (vram / budget) * 100);
    var prov = tier.id === "12gb" ? model.provenanceNvidia : model.provenanceScaled;
    var decodeLabel = tier.id === "12gb" ? model.decodeNvidia : (model.decodeNvidia + " (5070 ref)");

    if (vram > budget) {
      return {
        status: "spill",
        badge: BADGE_LABEL.spill,
        provenance: prov,
        decode: decodeLabel,
        decodeNum: model.decodeNumericNvidia || 0,
        prefill: model.prefillNvidia,
        vramDisplay: vramLabel,
        vramPct: 100,
        reason: fmt(vram - budget) + " MiB over " + tier.shortLabel + " budget (" + fmt(budget) + " MiB). Spills to system RAM."
      };
    }

    if (ctxTokens > model.maxTestedCtx) {
      return {
        status: "untested",
        badge: "UNTESTED AT " + ctx.label.toUpperCase(),
        provenance: prov,
        decode: decodeLabel,
        decodeNum: model.decodeNumericNvidia || 0,
        prefill: model.prefillNvidia,
        vramDisplay: vramLabel,
        vramPct: pct,
        reason: "Fits at " + Math.round(model.maxTestedCtx / 1024) + "K, but " + ctx.label + " was not tested in this receipt."
      };
    }

    var isTight = vram > TIGHT_RATIO * budget;
    return {
      status: isTight ? "tight" : "fits",
      badge: isTight ? BADGE_LABEL.tight : BADGE_LABEL.fits,
      provenance: prov,
      decode: decodeLabel,
      decodeNum: model.decodeNumericNvidia || 0,
      prefill: model.prefillNvidia,
      vramDisplay: vramLabel,
      vramPct: pct,
      reason: isTight
        ? "Only " + fmt(budget - vram) + " MiB headroom on " + tier.shortLabel + "; close other GPU apps."
        : fmt(budget - vram) + " MiB to spare on " + tier.shortLabel + " (" + fmt(budget) + " MiB budget)."
    };
  }

  function renderTierButtons() {
    var el = $("#tierGrid");
    el.innerHTML = CAT.tiers.map(function (t) {
      var pressed = t.id === state.gpu;
      var sub = t.isApple ? t.examples : ("Budget " + fmt(t.budgetMib) + " MiB - " + t.examples);
      return '<button class="tier-btn" type="button" data-tier="' + esc(t.id) + '" aria-pressed="' + pressed + '">' +
        "<b>" + esc(t.label) + "</b>" +
        "<span>" + esc(sub) + "</span>" +
        "</button>";
    }).join("");

    var macBar = $("#macSubbar");
    var tier = activeTier();
    if (tier.isApple) {
      macBar.hidden = false;
      $("#macPills").innerHTML = CAT.macTiers.map(function (m) {
        return '<button type="button" data-mac="' + m.gb + '" aria-pressed="' + (m.gb === state.mac) + '">' + esc(m.label) + "</button>";
      }).join("");
      $("#macNote").textContent = activeMac().note;
    } else {
      macBar.hidden = true;
    }
  }

  function renderFilterControls() {
    $("#ctxSeg").innerHTML = CAT.contexts.map(function (c) {
      return '<button type="button" data-ctx="' + esc(c.id) + '" aria-pressed="' + (c.id === state.ctx) + '">' + esc(c.label) + "</button>";
    }).join("");

    $("#rtSeg").innerHTML = CAT.runtimes.map(function (r) {
      return '<button type="button" data-rt="' + esc(r.id) + '" aria-pressed="' + (r.id === state.rt) + '">' + esc(r.label) + "</button>";
    }).join("");
  }

  function renderSummarySlip(allEvaluated) {
    var tier = activeTier();
    var ctx = activeCtx();
    var counts = { fits: 0, tight: 0, browser: 0, spill: 0 };
    allEvaluated.forEach(function (item) {
      var s = item.ev.status;
      if (s === "fits") counts.fits++;
      else if (s === "tight") counts.tight++;
      else if (s === "browser") counts.browser++;
      else if (s === "spill") counts.spill++;
    });

    var subRight = tier.isApple
      ? (activeMac().label + " / " + ctx.label + " ctx")
      : (tier.shortLabel + " / " + ctx.label + " ctx");

    var budgetText = tier.isApple
      ? ("Unified memory (" + fmt(activeMac().usableMib) + " MiB usable)")
      : (fmt(tier.budgetMib) + " MiB usable VRAM");

    var h = '<div class="slip-head"><b>FIT RECEIPT</b><span>' + esc(subRight) + "</span></div>";
    h += '<div class="slip-sum">' +
      '<div class="slip-tot s-fits"><b>' + counts.fits + '</b><span>fits cleanly</span></div>' +
      '<div class="slip-tot s-tight"><b>' + counts.tight + '</b><span>tight</span></div>' +
      '<div class="slip-tot s-fits"><b>' + counts.browser + '</b><span>browser ready</span></div>' +
      '<div class="slip-tot s-spill"><b>' + counts.spill + '</b><span>spills</span></div>' +
      "</div>";

    h += '<ol class="slip-list">' + allEvaluated.map(function (item) {
      var s = item.ev.status;
      var cls = s === "browser" ? "fits" : (s === "cloud" ? "fits" : s);
      return '<li class="slip-item s-' + esc(cls) + '">' +
        '<div class="slip-top"><span class="slip-name">' + esc(item.model.name) + '</span><span class="slip-tag">' + esc(item.ev.badge) + "</span></div>" +
        '<div class="slip-sub">' + esc(item.model.engine) + " / " + esc(item.ev.vramDisplay) + "</div>" +
        (item.ev.vramPct > 0 ? '<div class="slip-bar"><i style="width:' + item.ev.vramPct.toFixed(1) + '%"></i></div>' : "") +
        '<div class="slip-why">' + esc(item.ev.reason) + "</div></li>";
    }).join("") + "</ol>";

    h += '<div class="slip-anchors">';
    h += '<p class="slip-anchor-title">Headroom WebGPU bandwidth anchor</p>';
    CAT.headroomAnchors.forEach(function (a) {
      h += '<div class="slip-anchor-row"><span>' + esc(a.label) + "</span><b>" + esc(a.bandwidth) + "</b></div>";
    });
    h += "</div>";

    h += '<div class="slip-foot">' + esc(budgetText) + " / RTX 5070 12 GB baseline</div>";
    $("#summarySlip").innerHTML = h;
  }

  function renderCards(evaluated) {
    var filtered = evaluated.filter(function (item) {
      return state.rt === "all" || item.model.runtime === state.rt;
    });

    $("#cardsCount").textContent = "Showing " + filtered.length + " of " + evaluated.length + " verified configs, sorted best fit first.";

    if (!filtered.length) {
      $("#cardsGrid").innerHTML = '<div class="board-empty">No models match this runtime filter. Switch back to <b>All</b> to see every receipt.</div>';
      return;
    }

    $("#cardsGrid").innerHTML = filtered.map(function (item) {
      var m = item.model;
      var ev = item.ev;
      var cmdText = effectiveCommand(m, activeCtx().tokens);
      var linksHtml = m.episodeSlug
        ? ('<a href="index.html?episode=' + encodeURIComponent(m.episodeSlug) + '">Open episode receipt</a>' +
           '<a href="' + esc(REPO + "/tree/main/episodes/" + encodeURIComponent(m.episodeSlug)) + '" target="_blank" rel="noopener">GitHub receipt</a>')
        : ('<a href="' + esc(m.repoUrl || REPO) + '" target="_blank" rel="noopener">' + esc(m.repoLabel || "GitHub repo") + "</a>");

      var primaryCta = m.ctaUrl
        ? '<a class="btn btn-sm btn-signal" href="' + esc(m.ctaUrl) + '" target="_blank" rel="noopener">' + esc(m.ctaLabel || "Run in Browser") + "</a>"
        : "";

      return '<article class="mcard st-' + esc(ev.status) + '">' +
        '<div class="mcard-top">' +
          '<div class="mcard-title-wrap">' +
            '<div class="mcard-badges">' +
              '<span class="sbadge sbadge-' + esc(ev.status) + '">' + esc(ev.badge) + "</span>" +
              '<span class="chip">' + esc(ev.provenance) + "</span>" +
            "</div>" +
            '<h2 class="mcard-name">' + esc(m.name) + "</h2>" +
            '<p class="mcard-sub">' + esc(m.subtitle) + " - " + esc(m.quant) + "</p>" +
          "</div>" +
          '<div class="mcard-actions-top">' + primaryCta + "</div>" +
        "</div>" +
        '<dl class="mcard-metrics">' +
          '<div class="mmetric hi"><dt>Decode</dt><dd>' + esc(ev.decode) + "</dd></div>" +
          '<div class="mmetric"><dt>Prefill / TTFT</dt><dd>' + esc(ev.prefill) + "</dd></div>" +
          '<div class="mmetric"><dt>' + (m.runtime === "webgpu" ? "Download" : "Peak VRAM") + '</dt><dd>' + esc(ev.vramDisplay) + "</dd></div>" +
          '<div class="mmetric"><dt>Context tested</dt><dd>' + esc(m.testedCtxLabel) + "</dd></div>" +
        "</dl>" +
        '<p class="mcard-catch"><strong>Fit &amp; catch:</strong> ' + esc(ev.reason) + " " + esc(m.catchNote) + "</p>" +
        '<div class="mcard-cmd">' +
          "<pre><code>" + esc(cmdText) + "</code></pre>" +
          '<button class="btn btn-sm" type="button" data-copy-cmd="' + esc(m.id) + '">Copy command</button>' +
        "</div>" +
        '<div class="mcard-foot">' +
          "<span>" + esc(m.accuracyNote) + "</span>" +
          '<div class="mcard-links">' + linksHtml + "</div>" +
        "</div>" +
      "</article>";
    }).join("");
  }

  function renderAll() {
    renderTierButtons();
    renderFilterControls();

    var evaluated = CAT.models.map(function (m) {
      return { model: m, ev: evaluateModel(m) };
    }).sort(function (a, b) {
      var diff = SORT_ORDER[a.ev.status] - SORT_ORDER[b.ev.status];
      if (diff !== 0) return diff;
      return (b.ev.decodeNum || 0) - (a.ev.decodeNum || 0);
    });

    renderSummarySlip(evaluated);
    renderCards(evaluated);
    syncUrl();
  }

  async function detectGpu() {
    var statusEl = $("#detectStatus");
    var btn = $("#detectGpuBtn");
    statusEl.className = "detect-status";
    if (!navigator.gpu) {
      statusEl.className = "detect-status warn";
      statusEl.innerHTML = "<b>WebGPU unavailable:</b> This browser does not expose <code>navigator.gpu</code>. Use desktop Chrome or Edge, or pick your GPU tier above.";
      return;
    }

    btn.disabled = true;
    statusEl.textContent = "Probing WebGPU adapter...";
    try {
      var adapter = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" });
      if (!adapter) {
        statusEl.className = "detect-status warn";
        statusEl.innerHTML = "<b>No adapter returned:</b> Enable hardware acceleration in Chrome settings, or pick your GPU tier manually.";
        btn.disabled = false;
        return;
      }

      var info = adapter.info;
      if (!info && typeof adapter.requestAdapterInfo === "function") {
        info = await adapter.requestAdapterInfo();
      }
      info = info || {};

      var vendor = String(info.vendor || "").toLowerCase();
      var arch = String(info.architecture || "").toLowerCase();
      var desc = String(info.description || "");
      var hasSubgroups = adapter.features ? adapter.features.has("subgroups") : false;
      var labelParts = [info.vendor, info.architecture, desc].filter(Boolean);
      var adapterLabel = labelParts.length ? labelParts.join(" / ") : "WebGPU adapter";
      var sgLabel = hasSubgroups ? "subgroups supported" : "no subgroups feature";

      if (vendor.indexOf("apple") > -1) {
        state.gpu = "apple";
        renderAll();
        statusEl.className = "detect-status ok";
        statusEl.innerHTML = "<b>Detected Apple Silicon:</b> " + esc(adapterLabel) + " (" + esc(sgLabel) + "). Switched to Apple Silicon; confirm your Mac unified memory (8/16/24/32+ GB).";
      } else if (vendor.indexOf("nvidia") > -1) {
        statusEl.className = "detect-status ok";
        statusEl.innerHTML = "<b>Detected NVIDIA GPU:</b> " + esc(adapterLabel) + " (" + esc(sgLabel) + "). WebGPU hides exact VRAM size for privacy, so select 8 / 12 / 16 / 24 GB above.";
      } else {
        statusEl.className = "detect-status warn";
        statusEl.innerHTML = "<b>Detected:</b> " + esc(adapterLabel) + " (" + esc(sgLabel) + "). Note: Qwen3.5-2B WebGPU requires 32-lane subgroups (NVIDIA or Apple Silicon in Chrome/Edge).";
      }
    } catch (err) {
      statusEl.className = "detect-status warn";
      statusEl.innerHTML = "<b>Detection failed:</b> " + esc(err && err.message ? err.message : "Unable to query WebGPU adapter.");
    } finally {
      btn.disabled = false;
    }
  }

  /* Event listeners */
  $("#tierGrid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tier]");
    if (!b) return;
    state.gpu = b.getAttribute("data-tier");
    renderAll();
  });

  $("#macPills").addEventListener("click", function (e) {
    var b = e.target.closest("[data-mac]");
    if (!b) return;
    state.mac = parseInt(b.getAttribute("data-mac"), 10);
    renderAll();
  });

  $("#ctxSeg").addEventListener("click", function (e) {
    var b = e.target.closest("[data-ctx]");
    if (!b) return;
    state.ctx = b.getAttribute("data-ctx");
    renderAll();
  });

  $("#rtSeg").addEventListener("click", function (e) {
    var b = e.target.closest("[data-rt]");
    if (!b) return;
    state.rt = b.getAttribute("data-rt");
    renderAll();
  });

  $("#cardsGrid").addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy-cmd]");
    if (!b) return;
    var id = b.getAttribute("data-copy-cmd");
    var model = findById(CAT.models, id, null);
    if (model) copyText(effectiveCommand(model, activeCtx().tokens), model.name + " command");
  });

  $("#copyLinkBtn").addEventListener("click", function () {
    syncUrl();
    copyText(window.location.href, "link to this GPU view");
  });

  $("#detectGpuBtn").addEventListener("click", detectGpu);

  var navToggle = $("#navToggle");
  var navLinks = $("#navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", function () {
      var open = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(open));
    });
    navLinks.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        navLinks.classList.remove("open");
        navToggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  renderAll();
})();

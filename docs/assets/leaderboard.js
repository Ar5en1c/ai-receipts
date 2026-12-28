/* Leaderboard. Ranks are worked out here from the "results" list in each episode's receipt.json,
   so importing an episode is all it takes to update this page. */
(function (root) {
  "use strict";

  var JOBS = [
    { id: "minilisp", label: "Hard coding job", of: 57, note: "Write a small programming language in six stages. 57 hidden tests check it, and the model gets three tries a stage." },
    { id: "sheet", label: "Spreadsheet app", of: 60, note: "Build a working spreadsheet in one web page. 60 hidden tests check it." },
    { id: "bugfix", label: "Bug fix", of: 12, note: "Find and fix the bugs in a small shop program. 12 hidden tests check it. Most models get full marks, so this one mainly catches the weak ones." }
  ];
  var TIERS = [
    { id: "8gb", label: "8 GB card", note: "RTX 4060, 3070", maxMib: 7960 },
    { id: "12gb", label: "12 GB card", note: "RTX 5070, 4070, 3060" },
    { id: "mac", label: "Mac", note: "Tested on a 16 GB M1" }
  ];

  function avg(a) { return a.reduce(function (x, y) { return x + y; }, 0) / a.length; }
  function median(a) {
    if (!a.length) return null;
    var s = a.slice().sort(function (x, y) { return x - y; }), m = s.length >> 1;
    return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2;
  }

  /* Every published result as one flat list. */
  function collect(episodes) {
    var out = [];
    (episodes || []).forEach(function (ep) {
      if (ep.status !== "published") return;
      (ep.results || []).forEach(function (r) {
        out.push({
          job: r.job, tier: r.tier, model: r.model, setup: r.setup, note: r.note || "", speed: r.speed == null ? null : r.speed,
          runs: r.runs, date: r.date || ep.date, slug: ep.slug, video: ep.youtube_id ? ep.youtube_url : null,
          share: avg(r.runs.map(function (x) { return x.passed / x.of; })),
          minutes: median(r.runs.filter(function (x) { return x.minutes != null; }).map(function (x) { return x.minutes; }))
        });
      });
    });
    return out;
  }

  /* More tests passed wins, then less time. Equal on both is a tie. */
  function compare(a, b) {
    if (Math.abs(a.share - b.share) > 1e-9) return b.share - a.share;
    if (a.minutes == null || b.minutes == null) return 0;
    return a.minutes - b.minutes;
  }

  function rank(results, job, tier) {
    var by = {};
    results.forEach(function (r) {
      if (r.job === job && r.tier === tier) (by[r.model] = by[r.model] || []).push(r);
    });
    var rows = Object.keys(by).map(function (m) {
      var s = by[m].slice().sort(compare);
      return { model: m, best: s[0], setups: s };
    });
    /* A tie can only be broken by time when every model on that score has a time. */
    rows.sort(function (a, b) { return b.best.share - a.best.share || a.model.localeCompare(b.model); });
    var out = [], i = 0;
    while (i < rows.length) {
      var j = i;
      while (j < rows.length && Math.abs(rows[j].best.share - rows[i].best.share) < 1e-9) j++;
      var g = rows.slice(i, j), timed = g.every(function (x) { return x.best.minutes != null; }) && g[0].best.share > 0;
      if (timed) g.sort(function (a, b) { return a.best.minutes - b.best.minutes; });
      g.forEach(function (x, k) {
        x.rank = timed ? (k && g[k - 1].best.minutes === x.best.minutes ? g[k - 1].rank : i + k + 1) : i + 1;
        x.tied = !timed && g.length > 1;
        out.push(x);
      });
      i = j;
    }
    return out;
  }

  /* Replays the board one date at a time and says what moved. */
  function history(results, job, tier) {
    var rs = results.filter(function (r) { return r.job === job && r.tier === tier; });
    var dates = rs.map(function (r) { return r.date; }).filter(function (d, i, a) { return a.indexOf(d) === i; }).sort();
    var prev = null, out = [];
    dates.forEach(function (d) {
      var now = rank(rs.filter(function (r) { return r.date <= d; }), job, tier);
      var fresh = rs.filter(function (r) { return r.date === d; });
      var was = {}, says = [];
      (prev || []).forEach(function (x) { was[x.model] = x; });
      if (!prev) says.push("First scores. " + now[0].model + " starts in first place.");
      else {
        var lead = now[0], old = prev[0];
        if (lead.model !== old.model) says.push(lead.model + " takes first place from " + old.model + ".");
        now.forEach(function (x) {
          if (!was[x.model]) { if (x !== lead) says.push(x.model + " joins at number " + x.rank + "."); }
          else if (compare(x.best, was[x.model].best) < 0) says.push(x.model + " has a better setup now: " + x.best.setup + ".");
        });
        if (!says.length) says.push(fresh[0].model + " tested again. Nothing moved.");
      }
      out.push({ date: d, text: says.join(" "), slug: fresh[0].slug, video: fresh[0].video });
      prev = now;
    });
    return out.reverse();
  }

  var api = { JOBS: JOBS, TIERS: TIERS, collect: collect, rank: rank, history: history };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; return; }

  function $(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
  function day(iso, year) {
    return new Date(iso + "T12:00:00").toLocaleDateString("en-US", year ? { month: "long", day: "numeric", year: "numeric" } : { month: "short", day: "numeric" });
  }
  function mins(m) { return m == null ? "-" : (m < 10 ? m.toFixed(1) : Math.round(m)) + " min"; }
  function num(n) { return Number.isInteger(n) ? String(n) : n.toFixed(1); }
  function score(r) { return num(avg(r.runs.map(function (x) { return x.passed; }))) + " of " + r.runs[0].of; }
  function runsText(r) { return r.runs.length === 1 ? "1 run" : r.runs.map(function (x) { return x.passed; }).join(", ") + " in " + r.runs.length + " runs"; }
  function notes(r) { return [r.note].concat(r.runs.map(function (x) { return x.note; })).filter(Boolean).map(function (s) { return s.charAt(0).toUpperCase() + s.slice(1); }).join(". "); }

  var ALL = collect((root.__AI_RECEIPTS_DATA__ || {}).episodes);
  var CAT = root.__AI_RECEIPTS_GPU_CATALOG__ || { models: [] };
  var state = { tier: "12gb", job: "minilisp" };
  var hash = location.hash.slice(1).split("/");
  if (TIERS.some(function (t) { return t.id === hash[0]; })) state.tier = hash[0];
  if (JOBS.some(function (j) { return j.id === hash[1]; })) state.job = hash[1];

  function rowHtml(x) {
    var b = x.best, top = x.rank === 1 && b.share > 0;
    return '<li class="lb-row' + (top ? " top" : "") + '"><details><summary>' +
      '<div class="lb-rank">' + x.rank + "</div>" +
      '<div><div class="lb-name">' + esc(x.model) + (b.runs.length === 1 ? '<span class="lb-tag">1 run</span>' : "") + (x.tied ? '<span class="lb-tag">tied</span>' : "") + "</div>" +
      '<div class="lb-setup">' + esc(b.setup) + (b.note ? ". " + esc(b.note) : "") + "</div></div>" +
      '<div><div class="lb-score">' + score(b) + ' tests</div><div class="lb-bar"><i style="width:' + (b.share * 100).toFixed(1) + '%"></i></div></div>' +
      '<div class="lb-num lb-time"><b>' + mins(b.minutes) + "</b><span>" + (b.minutes == null ? "not logged" : "time taken") + "</span></div>" +
      '<div class="lb-num lb-speed"><b>' + (b.speed == null ? "-" : Math.round(b.speed)) + "</b><span>tokens/s</span></div>" +
      '<i class="lb-caret" aria-hidden="true"></i></summary><div class="lb-more">' +
      x.setups.map(function (r) {
        var n = notes(r);
        return '<div class="lb-set"><div>' + esc(r.setup) + (n ? "<small>" + esc(n) + "</small>" : "") + "</div><div>" + score(r) + "<small>" + runsText(r) + "</small></div><div>" + mins(r.minutes) + "</div><div>" + (r.speed == null ? "-" : Math.round(r.speed) + " tok/s") +
          '</div><div><a href="index.html#receipt-' + esc(r.slug) + '">Settings</a></div></div>';
      }).join("") + "</div></details></li>";
  }

  /* No ranked scores for this size yet: show what we've measured fitting in it. */
  function fits(tier) {
    return CAT.models.filter(function (m) {
      if (tier.id === "mac") return m.decodeNumericApple != null;
      return m.runtime === "native" && m.vramMib && m.vramMib <= tier.maxMib && m.decodeNumericNvidia != null;
    }).sort(function (a, b) { return a.vramMib - b.vramMib; });
  }

  function render() {
    var tier = TIERS.filter(function (t) { return t.id === state.tier; })[0];
    var jobs = JOBS.filter(function (j) { return ALL.some(function (r) { return r.job === j.id && r.tier === tier.id; }); });
    if (jobs.length && !jobs.some(function (j) { return j.id === state.job; })) state.job = jobs[0].id;
    $("lbTiers").innerHTML = TIERS.map(function (t) {
      return '<button type="button" class="lb-tier" data-tier="' + t.id + '" aria-pressed="' + (t.id === tier.id) + '"><b>' + t.label + "</b><span>" + t.note + "</span></button>";
    }).join("");
    $("lbJobs").hidden = !jobs.length;
    if (jobs.length) {
      var job = jobs.filter(function (j) { return j.id === state.job; })[0];
      $("lbJobSeg").innerHTML = jobs.map(function (j) { return '<button type="button" data-job="' + j.id + '" aria-pressed="' + (j.id === job.id) + '">' + j.label + "</button>"; }).join("");
      $("lbJobNote").textContent = job.note;
      $("lbBoard").innerHTML = '<ol class="lb-list">' + rank(ALL, job.id, tier.id).map(rowHtml).join("") + "</ol>";
    } else {
      var list = fits(tier), mac = tier.id === "mac";
      $("lbBoard").innerHTML = '<div class="lb-empty"><h2>No ranking here yet</h2><p>' +
        (mac ? "We haven't run the coding tests on a Mac. This is what we've measured on our M1 so far."
             : "We haven't run the coding tests with only 8 GB. These setups used less than 8 GB on our 12 GB card, so they should fit. Expect different speeds on yours.") +
        '</p></div><ul class="lb-fits">' + list.map(function (m) {
          return '<li><div><div class="lb-name">' + esc(m.name) + '</div><div class="lb-setup">' + esc(m.subtitle) + '</div></div><div class="lb-num"><b>' + Math.round(mac ? m.decodeNumericApple : m.decodeNumericNvidia) + " tok/s</b><span>" + (mac ? "on our M1" : "on our RTX 5070") + '</span></div><div class="lb-num"><b>' + (m.vramMib / 1024).toFixed(1) + " GB</b><span>memory used</span></div></li>";
        }).join("") + "</ul>";
    }
    history_();
  }
  function history_() {
    $("lbLog").innerHTML = history(ALL, "minilisp", "12gb").map(function (h) {
      return '<li><time datetime="' + h.date + '">' + day(h.date) + "</time><div>" + esc(h.text) + (h.video ? ' <a href="' + esc(h.video) + '" target="_blank" rel="noopener">Watch</a>' : "") + "</div></li>";
    }).join("");
  }
  function go() { root.history.replaceState(null, "", "#" + state.tier + "/" + state.job); render(); }

  document.addEventListener("click", function (e) {
    var t = e.target.closest("[data-tier],[data-job]");
    if (!t) return;
    var key = t.dataset.tier ? "tier" : "job", val = t.dataset[key];
    state[key] = val; go();
    var again = document.querySelector("[data-" + key + '="' + val + '"]'); if (again) again.focus();
  });
  var nt = $("navToggle"), nl = $("navLinks");
  if (nt && nl) nt.addEventListener("click", function () { nt.setAttribute("aria-expanded", String(nl.classList.toggle("open"))); });

  var last = ALL.map(function (r) { return r.date; }).sort().pop();
  $("lbUpdated").textContent = last ? "Last test added " + day(last, true) : "";
  render();
})(typeof window !== "undefined" ? window : globalThis);

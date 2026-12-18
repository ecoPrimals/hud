(() => {
  // src/hud-redox/nestgate-pullup.ts
  (function() {
    try {
      var q = new URLSearchParams(location.search || "");
      var from = q.get("from") || "";
      var up = q.get("up") || "";
      if (from.indexOf("hud") < 0 && !up && window.top === window) return;
      var href = up || "/senses?sovereign=1&up=1#desks";
      var bar = document.createElement("div");
      bar.id = "ng-pull-up";
      bar.style.cssText = "position:sticky;top:0;z-index:9999;display:flex;flex-wrap:wrap;gap:8px;align-items:center;justify-content:center;padding:8px 12px;background:#0b1220ee;border-bottom:1px solid #7dd3fc66;font:12px/1.3 ui-monospace,monospace;color:#cbd5e1";
      bar.innerHTML = '<span style="color:#94a3b8">INNER nestgate</span><a href="' + href + '" data-strand="desk" data-tf-dive="up" style="border:1px solid #7dd3fc;color:#7dd3fc;border-radius:999px;padding:4px 12px;text-decoration:none">\u2191 PULL UP \xB7 HUD IDE</a><a href="/as/primals.eco/" data-strand="land" style="border:1px solid #86efac;color:#86efac;border-radius:999px;padding:4px 12px;text-decoration:none">\u2191 primals land</a><a href="/static/dual-ide.htm?klein=up&at=home&sovereign=1" style="border:1px solid #fde047;color:#fde047;border-radius:999px;padding:4px 12px;text-decoration:none">\u2191 dual-ide</a><span style="color:#fde68a">o.69.0.96.O</span>';
      document.addEventListener("DOMContentLoaded", function() {
        document.body.insertBefore(bar, document.body.firstChild);
      });
      if (document.body) document.body.insertBefore(bar, document.body.firstChild);
    } catch (_) {
    }
  })();

  // src/hud-redox/nestgate-organs.ts
  var GATE = location.origin;
  var paintings = [
    "gaia-paints-earth-4th-seat",
    "gaia-paints-jupiter-4th-seat",
    "gaia-paints-mars-4th-seat",
    "gaia-paints-luna-4th-seat",
    "gaia-paints-mercury-4th-seat",
    "gaia-paints-neptune-4th-seat",
    "gaia-paints-saturn-4th-seat",
    "gaia-paints-venus-4th-seat",
    "gaia-paints-pluto-4th-seat",
    "gaia-paints-sol-4th-seat",
    "gaia-paints-uranus-4th-seat",
    "gaia-outer-face-planet",
    "gaia-outer-face-sky",
    "gaia-3rd-eye-cross-eyed",
    "gaia-3rd-eye-looking-up",
    "gaia-looking-down-at-feet"
  ];
  window.paintings = paintings;
  var paintIdx = 0;
  async function loadAll(why) {
    ORGAN_LIFE.markLoading(["pulse-data", "reedit-feed", "neuron-list", "sensor-list", "temporal-data", "earth-data", "model-grid"]);
    const stats = document.getElementById("stats");
    try {
      let d = null;
      for (const url of [GATE + "/api/amoeba?vantage=local", GATE + "/api/senses?vantage=local", GATE + "/amoeba.json"]) {
        try {
          const r = await fetch(url, { cache: "no-store" });
          if (!r.ok) continue;
          const j = await r.json();
          if (j && (j.living || j.pulse || j.heart || j.temporal || j.utc)) {
            d = j;
            break;
          }
        } catch (_) {
        }
      }
      if (!d) throw new Error("no living bolus");
      if (!d.pulse && d.heart) {
        d.pulse = {
          heart: { total_beats: d.heart.beats, bpm: d.heart.bpm || 72 },
          lung: { total_breaths: d.heart.breaths },
          total_beats: d.heart.beats,
          bpm: d.heart.bpm || 72,
          total_breaths: d.heart.breaths,
          unique_visitors: 0,
          uptime_secs: d.epoch || 0
        };
      }
      if (!d.temporal && d.utc) {
        d.temporal = { utc: d.utc, sexagesimal: d.utc, golden_phase: 0.618, active_cron_rings: ["R0", "R1", "R3"], sidereal_deg: d.solar && d.solar.lon || 0, phi: 1.61803398 };
        d.sun = d.sun || { phase: "living", elevation_deg: Math.abs(d.solar && d.solar.lat || 0) * 0.3 + 10, chord: "senses" };
      }
      if (!d.sensors) {
        d.sensors = {
          alive: d.primals_alive || 0,
          total_sensors: 15,
          flow: { total_bytes: 0 },
          banks: {
            live_eyes: { alive: d.primals_alive || 0, total: 15, bpm: d.heart && d.heart.bpm || 72 },
            gates: { alive: 4, total: 5 },
            knowledge: { alive: 1, total: 3 }
          }
        };
      }
      if (!d.reedit) d.reedit = { feeds: { science: 0, code: 0 }, total_items: 0, paintings: 365, videos: 0 };
      if (!d.neutron) d.neutron = { boot: { total: 1, messages: [{ author: "senses", body: "wired from /api/senses" }] } };
      if (!d.models) d.models = { data: [{ id: "gaia-hud-rs" }, { id: "senses" }] };
      for (const cell of [
        () => renderPulse(d.pulse),
        () => renderReedit(d.reedit),
        () => renderNeurons(d.neutron),
        () => renderModels(d.models),
        () => renderSensors(d.sensors),
        () => renderTemporal(d.temporal, d.sun),
        () => renderEarth(d.sensors)
      ]) {
        try {
          cell();
        } catch (e) {
        }
      }
      const foot = document.getElementById("footer-info");
      if (foot) foot.textContent = "lub-DUB \xB7 living" + (why ? " \xB7 " + why : "");
      document.body.dataset.living = "1";
      try {
        window.dispatchEvent(new CustomEvent("gaia-body-living", { detail: { why: why || "poll", at: Date.now(), gate: d.gate } }));
      } catch (_) {
      }
    } catch (e) {
      if (stats) stats.textContent = "gate: reconnecting\u2026";
      ["pulse-data", "reedit-feed", "neuron-list", "sensor-list", "temporal-data", "earth-data", "model-grid"].forEach(function(id) {
        ORGAN_LIFE.set(id, "offline", "senses.bolus", Date.now());
        var el = document.getElementById(id);
        if (!el) return;
        var body = el.querySelector(".item, .msg, .model-tag");
        if (!body) {
          var note = document.createElement("div");
          note.className = "item";
          note.textContent = "offline \u2014 senses bolus failed";
          el.appendChild(note);
        }
      });
    }
  }
  function wireCellClicks() {
    if (document.documentElement.dataset.cellWire === "1") return;
    document.documentElement.dataset.cellWire = "1";
    document.addEventListener("click", function(ev) {
      var cell = ev.target.closest(".cell, .organ-chip, .disc, .stage-keys button, .sn-tab");
      if (!cell) return;
      loadAll(cell.id || cell.className || "click");
    }, true);
  }
  var ORGAN_LIFE = {
    STALE_MS: 12e4,
    asOf: {},
    source: {},
    set(id, state, sourceId, asOf) {
      const el = document.getElementById(id);
      if (!el) return;
      const st = String(state || "unavailable").toLowerCase();
      const when = asOf || Date.now();
      this.asOf[id] = when;
      this.source[id] = sourceId || "unknown";
      el.dataset.organStatus = st;
      el.setAttribute("data-status", st);
      el.setAttribute("aria-busy", st === "loading" ? "true" : "false");
      let badge = el.querySelector(":scope > .organ-life");
      if (!badge) {
        badge = document.createElement("div");
        badge.className = "organ-life";
        badge.setAttribute("role", "status");
        el.prepend(badge);
      }
      badge.dataset.status = st;
      const iso = new Date(when).toISOString();
      badge.innerHTML = `<span class="pill">${st}</span><span class="src">${this.source[id]} \xB7 ${iso}</span>`;
    },
    markLoading(ids) {
      (ids || []).forEach((id) => this.set(id, "loading", "shell", Date.now()));
    }
  };
  function renderPulse(d) {
    const el = document.getElementById("pulse-data");
    if (!el) return;
    if (!d) {
      el.innerHTML = '<div class="item">pulse waiting on senses\u2026</div>';
      ORGAN_LIFE.set("pulse-data", "unavailable", "senses.pulse", Date.now());
      return;
    }
    const h = d.heart || {};
    const l = d.lung || {};
    const bpm = Number(h.bpm || d.bpm || 0);
    el.innerHTML = `
    <div>beats: <span class="val">${h.total_beats || d.total_beats || 0}</span></div>
    <div>bpm: <span class="val">${bpm.toFixed(1)}</span></div>
    <div>breaths: <span class="val">${l.total_breaths || d.total_breaths || 0}</span></div>
    <div>visitors: <span class="val">${d.unique_visitors || 0}</span></div>
    <div>primals: <span class="val">${d.total_inferences || 0}/15</span></div>
    <div>uptime: <span class="val">${Math.floor((d.uptime_secs || 0) / 60)}m</span></div>
  `;
    ORGAN_LIFE.set("pulse-data", "live", "senses.pulse", Date.now());
    const st = document.getElementById("stats");
    if (st) st.textContent = `${h.total_beats || 0} beats \xB7 ${bpm.toFixed(0)} bpm \xB7 living senses \xB7 BODY`;
  }
  function renderReedit(d) {
    const el = document.getElementById("reedit-feed");
    if (!el) return;
    if (!d) {
      el.innerHTML = '<div class="item">reedit waiting on senses\u2026</div>';
      ORGAN_LIFE.set("reedit-feed", "unavailable", "senses.reedit", Date.now());
      return;
    }
    const feeds = d.feeds || {};
    const cats = { science: "cat-science", code: "cat-code", philosophy: "cat-philosophy", legal: "cat-legal" };
    let html = "";
    for (const [feed, count] of Object.entries(feeds)) {
      const cat = cats[feed] || "cat-science";
      html += `<div class="item"><span class="cat ${cat}"></span>${feed}: ${count} items</div>`;
    }
    html += `<div class="item" style="color:#2ecc71">${d.total_items || 0} total \xB7 ${d.paintings || 0} paintings \xB7 ${d.videos || 0} videos</div>`;
    el.innerHTML = html || '<div class="item">reedit tract quiet</div>';
    ORGAN_LIFE.set("reedit-feed", "live", "senses.reedit", Date.now());
  }
  function renderNeurons(d) {
    const el = document.getElementById("neuron-list");
    if (!el) return;
    if (!d) {
      el.innerHTML = '<div class="msg">neurons waiting on senses\u2026</div>';
      ORGAN_LIFE.set("neuron-list", "unavailable", "senses.neutron", Date.now());
      return;
    }
    let html = "";
    for (const ch of ["inbox", "boot", "notes", "chat"]) {
      const info = d[ch] || {};
      const msgs = info.messages || [];
      if (msgs.length > 0) {
        html += `<div class="msg" style="color:#2ecc71">[${ch}] ${info.total || msgs.length} msgs</div>`;
        for (const m of msgs.slice(-3)) {
          html += `<div class="msg"><span class="author">[${m.author || "?"}]</span> ${(m.body || "").slice(0, 55)}</div>`;
        }
      }
    }
    el.innerHTML = html || '<div class="msg">no neurons yet \xB7 click to ping senses</div>';
    ORGAN_LIFE.set("neuron-list", "live", "senses.neutron", Date.now());
  }
  function renderModels(d) {
    const el = document.getElementById("model-grid");
    if (!el) return;
    if (!d || !d.data) {
      el.innerHTML = '<span class="model-tag">models waiting\u2026</span>';
      ORGAN_LIFE.set("model-grid", "unavailable", "senses.models", Date.now());
      return;
    }
    if (!d.data.length) {
      el.innerHTML = '<span class="model-tag">none listed by this gate</span>';
      return;
    }
    el.innerHTML = d.data.map((m) => {
      const name = m.id || "?";
      const isGaia = name.toLowerCase().includes("gaia") || name.includes("Primal") || name.includes("nestgate") || name.includes("senses");
      return `<span class="model-tag ${isGaia ? "gaia" : ""}">${name.split(":")[0]}</span>`;
    }).join("");
    ORGAN_LIFE.set("model-grid", "live", "senses.models", Date.now());
  }
  function renderSensors(d) {
    const el = document.getElementById("sensor-list");
    if (!el) return;
    if (!d || !d.banks) {
      el.innerHTML = '<div class="item">live sensors waiting on senses\u2026</div>';
      ORGAN_LIFE.set("sensor-list", "unavailable", "senses.sensors", Date.now());
      return;
    }
    const bytes = (d.flow || {}).total_bytes || 0;
    let html = `<div class="item" style="color:#2ecc71">${d.alive || 0}/${d.total_sensors || 0} alive \u2014 ${(bytes / 1024 / 1024).toFixed(1)}MB \xB7 sensation</div>`;
    const icons = { earth: "\u{1F30D}", space: "\u{1F52D}", knowledge: "\u{1F9E0}", old_web: "\u{1F4DC}", live_eyes: "\u{1F441}\uFE0F", ocean: "\u{1F30A}", gates: "\u{1F6AA}" };
    for (const [bank, sensors] of Object.entries(d.banks)) {
      if (!Array.isArray(sensors)) {
        const b = sensors || {};
        const say = b.total != null ? `${b.alive || 0}/${b.total}` : b.bpm != null ? `${Number(b.bpm).toFixed(0)} bpm` : b.phase ? `${b.phase} ${b.elevation_deg != null ? b.elevation_deg + "\xB0" : ""}` : `${Object.keys(b).length} readings`;
        html += `<div class="item">${icons[bank] || "\u{1F4E1}"} ${bank}: ${say}</div>`;
        continue;
      }
      const alive = sensors.filter((s) => s.code === 200 || s.sense).length;
      html += `<div class="item">${icons[bank] || "\u{1F4E1}"} ${bank}: ${alive}/${sensors.length}</div>`;
      for (const s of sensors.slice(0, 1)) {
        if (s.latest && s.latest[0]) {
          const t = s.latest[0].title || s.latest[0].place || "";
          if (t) html += `<div class="item" style="color:#576574;padding-left:10px">\u2192 ${t.slice(0, 50)}</div>`;
        }
      }
    }
    el.innerHTML = html;
    ORGAN_LIFE.set("sensor-list", "live", "senses.sensors", Date.now());
  }
  function renderTemporal(t, sun) {
    const el = document.getElementById("temporal-data");
    if (!el) return;
    if (!t) {
      el.innerHTML = "<div>temporal waiting on senses\u2026</div>";
      ORGAN_LIFE.set("temporal-data", "unavailable", "senses.temporal", Date.now());
      return;
    }
    const rings = t.active_cron_rings || [];
    sun = sun || {};
    el.innerHTML = `
    <div>UTC: <span class="val">${t.utc || "?"}</span></div>
    <div>base-12: <span class="val">${t.sexagesimal || "?"}</span></div>
    <div>cron rings: <span class="val">[${rings.join(",")}]</span></div>
    <div>\u03C6 phase: <span class="val">${t.golden_phase}</span></div>
    <div>sidereal: <span class="val">${t.sidereal_deg}\xB0</span></div>
    <div>sun: <span class="val">${sun.phase || "?"} ${sun.elevation_deg ?? sun.elevation ?? 0}\xB0 ${sun.chord || ""}</span></div>
    <div style="color:#576574;font-size:9px">\u03C6=${Number(t.phi || 0).toFixed(8)} \xB7 sensation clock</div>
  `;
    ORGAN_LIFE.set("temporal-data", "live", "senses.temporal", Date.now());
  }
  function renderEarth(d) {
    const el = document.getElementById("earth-data");
    if (!el) return;
    if (!d || !d.banks) {
      el.innerHTML = '<div class="item">earth waiting on senses\u2026</div>';
      ORGAN_LIFE.set("earth-data", "unavailable", "senses.earth", Date.now());
      return;
    }
    if (!Array.isArray(d.banks.earth)) {
      el.innerHTML = '<div class="item">no earth bank from this gate yet \xB7 click to refresh</div>';
      return;
    }
    let html = "";
    for (const s of d.banks.earth) {
      if (s.sense === "seismic" && s.latest) {
        html += `<div class="item" style="color:#e74c3c">\u{1F30B} ${s.quakes || 0} quakes</div>`;
        for (const q of (s.latest || []).slice(0, 2)) html += `<div class="item">M${q.mag} ${(q.place || "").slice(0, 40)}</div>`;
      }
      if (s.sense === "orbital" && s.data) {
        const p = s.data.iss_position || s.data;
        html += `<div class="item">\u{1F6F0}\uFE0F subsolar/ISS: ${p.latitude || "?"}\xB0, ${p.longitude || "?"}\xB0</div>`;
      }
      if (s.sense === "solar_wind" && s.data) html += `<div class="item">\u2600\uFE0F wind: ${s.data.WindSpeed || s.data.speed || "?"} km/s</div>`;
    }
    el.innerHTML = html || '<div class="item">sensors warming\u2026</div>';
    ORGAN_LIFE.set("earth-data", "live", "senses.earth", Date.now());
  }
  function rotatePainting() {
    paintIdx = (paintIdx + 1) % paintings.length;
    document.getElementById("painting-img").src = `/data/paintings/${paintings[paintIdx]}.jpg`;
    document.getElementById("painting-label").textContent = paintings[paintIdx];
  }
  wireCellClicks();
  loadAll("boot");
  setInterval(function() {
    loadAll("poll");
  }, 15e3);
  setInterval(rotatePainting, 2e4);

  // src/hud-redox/nestgate-body.ts
  (function() {
    var SKIN = "/senses";
    var HUDS = [
      // id, label, what it is, layer, face, url — deduped · real faces only · AGAINST HUD
      ["hud-skin", "HUD \xB7 IDE", "persistent human-browser IDE \xB7 skin above this body", "skin", "cis", SKIN + "?from=nest-body&organ=skin"],
      ["github", "GitHub \u2191", "ABOVE the SKIN \xB7 written UPPER", "skin", "trans", "https://github.com/ecoPrimals"],
      ["desk", "desk \u2191", "SKIN desk pore \xB7 sovereign", "brain", "trans", SKIN + "?sovereign=1&up=1#desks"],
      ["kevin", "kevin \xB7 ME", "ME face on the heart ring", "heart", "cis", "/as/kevin.primals.eco/"],
      ["primals", "primals \xB7 land", "LANDING ABOVE water \xB7 NEAR this BODY", "guts", "cis", "/as/primals.eco/"],
      ["water", "water", "BELOW land \xB7 Old Faithful", "guts", "trans", "/as/water.primals.eco/"],
      ["detroit", "detroit", "public record", "muscle", "trans", "/as/detroit.primals.eco/"],
      ["dissolve", "DISSOLVE", "hud.primals.eco dissolve page", "skin", "trans", "/as/hud.primals.eco/"]
    ].map(function(h) {
      return { id: h[0], label: h[1], say: h[2], layer: h[3], face: h[4], url: h[5], state: 0 };
    });
    (function() {
      var seen = {};
      for (var i = HUDS.length - 1; i >= 0; i--) {
        var key = String(HUDS[i].url || "").replace(/[?#].*$/, "").replace(/\/$/, "").toLowerCase();
        if (!key || seen[key]) HUDS.splice(i, 1);
        else seen[key] = 1;
      }
    })();
    var CELLS = [
      // the page's own cells, by the id they fill, and the word they carry on the corona
      ["painting-cell", "painting"],
      ["sensor-list", "sensors"],
      ["neuron-list", "neurons"],
      ["pulse-data", "pulse"],
      ["reedit-feed", "reedit"],
      ["temporal-data", "time"],
      ["model-grid", "models"],
      ["earth-data", "earth"]
    ];
    var ORDER = ["skin", "head", "brain", "heart", "guts", "metabolism", "muscle", "ground"];
    var WANDER = [
      // Earth-centric AU order later; size/colour here. Luna closest · WP Lunar distance 0.00257 au
      ["moon", 9, "#c8d6e5"],
      ["sun", 13, "#ffd93d"],
      ["mercury", 4, "#a8a8a8"],
      ["venus", 5.5, "#f5e6c8"],
      ["mars", 4.5, "#ff6b6b"],
      ["jupiter", 7, "#d4a574"],
      ["saturn", 6.5, "#e8d090"],
      ["uranus", 5, "#7fdbda"],
      ["neptune", 5, "#4d96ff"]
    ];
    var AU_EARTH_MEAN = { moon: 257e-5, sun: 1, mercury: 1.039, venus: 1.138, mars: 1.688, jupiter: 5.203, saturn: 9.555, uranus: 19.182, neptune: 30.058 };
    var NS = "http://www.w3.org/2000/svg", C = 500, SHELL0 = 132, STEP = 37, GAP = 10, SPAN = 168 * Math.PI / 180, VIRTUAL_W = 1280, VIRTUAL_H = 800;
    var board = document.getElementById("body-board"), back = document.getElementById("body-back"), say = document.getElementById("sphere-say"), stage = document.getElementById("stage"), discs = document.getElementById("discs"), gHalves = document.getElementById("sp-halves"), gRings = document.getElementById("sp-rings"), gTri = document.getElementById("sp-tri"), gSky = document.getElementById("sp-sky"), gDots = document.getElementById("sp-dots"), kAll = document.getElementById("key-all"), kNone = document.getElementById("key-none"), kKlein = document.getElementById("key-klein"), kLayers = document.getElementById("key-layers"), bNear = document.getElementById("bar-near"), bFar = document.getElementById("bar-far");
    var calm = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    var klein = false, view = "corona", anchorLon = null, told = null, rest = "";
    var LAYERS = {}, ITEMS = [];
    Array.prototype.forEach.call(board.querySelectorAll(".layer"), function(el) {
      LAYERS[el.getAttribute("data-layer")] = { name: el.getAttribute("data-layer"), el, huds: [], spot: null };
    });
    function svg(tag, attrs, text) {
      var e = document.createElementNS(NS, tag);
      for (var k in attrs) e.setAttribute(k, attrs[k]);
      if (text != null) e.textContent = text;
      return e;
    }
    function clear(g) {
      while (g.firstChild) g.removeChild(g.firstChild);
    }
    function tell(words) {
      told = words;
      say.textContent = words || rest;
    }
    function pressable(el, fn) {
      el.addEventListener("click", fn);
      el.addEventListener("keydown", function(e) {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          fn(e);
        }
      });
    }
    function shell(name) {
      var j = name === "sky" ? 9 : name === "geosync" ? 8 : 7 - ORDER.indexOf(name);
      return SHELL0 + STEP * (klein ? 9 - j : j);
    }
    HUDS.forEach(function(h, n) {
      var L = LAYERS[h.layer];
      if (!L) return;
      var card = document.createElement("div"), head = document.createElement("h3"), chip = document.createElement("button"), what = document.createElement("span"), view_ = document.createElement("div"), disc = document.createElement("div"), name = document.createElement("span");
      card.className = "cell organ";
      chip.type = "button";
      chip.className = "organ-chip";
      chip.textContent = h.label;
      what.className = "organ-say";
      what.textContent = h.say;
      view_.className = "organ-view";
      head.appendChild(chip);
      head.appendChild(what);
      card.appendChild(head);
      card.appendChild(view_);
      L.el.querySelector(".face." + h.face).appendChild(card);
      L.huds.push(h);
      disc.className = "disc";
      disc.setAttribute("role", "button");
      disc.tabIndex = 0;
      disc.setAttribute("data-layer", h.layer);
      name.className = "name";
      name.textContent = h.label;
      disc.appendChild(name);
      discs.appendChild(disc);
      h.card = card;
      h.chip = chip;
      h.view = view_;
      h.disc = disc;
      h.frame = null;
      ITEMS.push({ layer: h.layer, face: h.face, D: 80, h, n });
      chip.addEventListener("click", function() {
        set(h, h.state ? 0 : 1);
      });
      view_.addEventListener("click", function() {
        if (h.state === 1) set(h, 2);
      });
      pressable(disc, function() {
        set(h, h.state ? 2 : 1);
      });
      disc.addEventListener("keydown", function(e) {
        if (e.key === "Delete" || e.key === "Backspace") set(h, 0);
      });
      function words() {
        tell(h.layer + " \xB7 " + h.face + " \xB7 " + h.label + " \u2014 " + h.say);
      }
      disc.addEventListener("mouseenter", words);
      disc.addEventListener("focus", words);
      disc.addEventListener("mouseleave", function() {
        tell(null);
      });
      disc.addEventListener("blur", function() {
        tell(null);
      });
    });
    CELLS.forEach(function(c, n) {
      var el = document.getElementById(c[0]);
      if (!el) return;
      var L = el.closest(".layer"), F = el.closest(".face");
      if (!L || !F) return;
      ITEMS.push({ layer: L.getAttribute("data-layer"), face: F.getAttribute("data-face"), D: 46, cell: el.closest(".cell") || el, word: c[1], n });
    });
    Array.prototype.forEach.call(board.querySelectorAll(".face"), function(f) {
      if (!f.querySelector(".cell")) {
        var n = document.createElement("p");
        n.className = "null";
        n.textContent = "\u2205";
        n.title = "nothing is sorted here yet";
        f.appendChild(n);
      }
    });
    function layout() {
      ["cis", "trans"].forEach(function(face) {
        var list = ITEMS.filter(function(i) {
          return i.face === face;
        }).sort(function(a, b) {
          return ORDER.indexOf(a.layer) - ORDER.indexOf(b.layer) || (a.cell ? 0 : 1) - (b.cell ? 0 : 1) || a.n - b.n;
        });
        var s = 1, tot;
        for (; ; ) {
          tot = 0;
          list.forEach(function(i) {
            i.r = shell(i.layer);
            i.a = (i.D * s + GAP) / i.r;
            tot += i.a;
          });
          if (tot <= SPAN || s < 0.4) break;
          s *= 0.94;
        }
        var at = -tot / 2, side = face === "cis" !== klein ? -1 : 1;
        list.forEach(function(i) {
          var m = at + i.a / 2;
          at += i.a;
          i.x = C + side * i.r * Math.cos(m);
          i.y = C + i.r * Math.sin(m);
          i.d = i.D * s;
        });
      });
    }
    function onSky(lon, r, sky) {
      var t = (sky.meridian - lon) * Math.PI / 180;
      return [C + (klein ? -1 : 1) * r * Math.sin(t), C - r * Math.cos(t)];
    }
    function drawBody() {
      var awake = [];
      clear(gHalves);
      clear(gRings);
      clear(gTri);
      clear(gDots);
      var cisLeft = !klein, rim = 484;
      gHalves.appendChild(svg("path", { d: "M500," + (C - rim) + " A" + rim + "," + rim + " 0 0 0 500," + (C + rim) + " Z", fill: cisLeft ? "#00bfa5" : "#ff9100", "fill-opacity": ".045" }));
      gHalves.appendChild(svg("path", { d: "M500," + (C - rim) + " A" + rim + "," + rim + " 0 0 1 500," + (C + rim) + " Z", fill: cisLeft ? "#ff9100" : "#00bfa5", "fill-opacity": ".045" }));
      gHalves.appendChild(svg("text", { x: 8, y: 22, style: "fill:" + (cisLeft ? "#00bfa5" : "#ff9100") }, cisLeft ? "cis \xB7 in" : "trans \xB7 out"));
      gHalves.appendChild(svg("text", { x: 992, y: 22, "text-anchor": "end", style: "fill:" + (cisLeft ? "#ff9100" : "#00bfa5") }, cisLeft ? "out \xB7 trans" : "in \xB7 cis"));
      ORDER.forEach(function(name) {
        var L = LAYERS[name];
        if (!L) return;
        var r = shell(name), g = svg("g", { "class": "spot", "data-layer": name, tabindex: 0, role: "button", "aria-label": "go to the " + name + " layer" });
        g.appendChild(svg("circle", { "class": "hit", cx: C, cy: C, r }));
        g.appendChild(svg("circle", { "class": "ring", cx: C, cy: C, r }));
        g.appendChild(svg("text", { "class": "halo", x: C, y: C - r + 5, "text-anchor": "middle" }, name));
        if (L.huds.some(function(h) {
          return h.state > 0;
        })) g.classList.add("lit");
        if (L.el.classList.contains("folded")) g.classList.add("folded");
        pressable(g, function() {
          go(L);
        });
        gRings.appendChild(g);
        L.spot = g;
      });
      var cuts = ORDER.map(shell).concat([shell("geosync")]).sort(function(a, b) {
        return a - b;
      }), from = 96;
      cuts.forEach(function(r) {
        if (r - 11 > from) {
          gTri.appendChild(svg("line", { "class": "unit-out", x1: C, y1: C - from, x2: C, y2: C - (r - 11) }));
          gTri.appendChild(svg("line", { "class": "unit-out", x1: C, y1: C + from, x2: C, y2: C + (r - 11) }));
        }
        from = r + 11;
      });
      var rimPole = 484;
      if (from < rimPole) {
        gTri.appendChild(svg("line", { "class": "unit-out", x1: C, y1: C - from, x2: C, y2: C - rimPole }));
        gTri.appendChild(svg("line", { "class": "unit-out", x1: C, y1: C + from, x2: C, y2: C + rimPole }));
      }
      var rg = shell("geosync");
      gRings.appendChild(svg("circle", { "class": "geo", cx: C, cy: C, r: rg }));
      gRings.appendChild(svg("text", { "class": "halo", x: C, y: C - rg + 5, "text-anchor": "middle", style: "fill:#576574" }, "geosync"));
      ITEMS.forEach(function(i) {
        if (!i.cell) return;
        var g = svg("g", { "class": "dot", "data-layer": i.layer, tabindex: 0, role: "button", "aria-label": "go to " + i.word + " in the " + i.layer + " layer" });
        g.appendChild(svg("rect", { x: i.x - 7, y: i.y - 7, width: 14, height: 14, rx: 2, transform: "rotate(45 " + i.x + " " + i.y + ")" }));
        g.appendChild(svg("text", { "class": "halo", x: i.x, y: i.y + 24, "text-anchor": "middle" }, i.word));
        pressable(g, function() {
          var L = LAYERS[i.layer];
          if (L) go(L, i.cell);
        });
        gDots.appendChild(g);
      });
      ITEMS.forEach(function(i) {
        if (i.h && i.h.state > 0) awake.push(i);
      });
      awake.sort(function(a, b) {
        return Math.atan2(a.y - C, a.x - C) - Math.atan2(b.y - C, b.x - C);
      });
      awake.forEach(function(i, n) {
        gTri.appendChild(svg("line", { "class": "tri", x1: i.x, y1: i.y, x2: C, y2: C }));
        var o = awake[(n + 1) % awake.length];
        if (awake.length > 1 && (awake.length > 2 || n === 0)) gTri.appendChild(svg("line", { "class": "tri", x1: i.x, y1: i.y, x2: o.x, y2: o.y }));
      });
    }
    function mapAuR(au) {
      if (window.gaiaSky && window.gaiaSky.mapAuRadius) return window.gaiaSky.mapAuRadius(au, 40);
      return Math.log(1 + Math.max(0, au)) / Math.log(41);
    }
    function skyRadius(au, rInner, rOuter) {
      var t = Math.max(0.06, Math.min(1, mapAuR(au)));
      return rInner + (rOuter - rInner) * t;
    }
    function drawSky() {
      var S0 = window.gaiaSky, O = window.gaiaOne, rOuter = shell("sky"), rInner = shell("geosync") + 16;
      var awake = HUDS.filter(function(h) {
        return h.state > 0;
      });
      clear(gSky);
      gSky.appendChild(svg("circle", { "class": "skyring", cx: C, cy: C, r: rOuter }));
      gSky.appendChild(svg("circle", { "class": "skyring", cx: C, cy: C, r: rInner, "stroke-opacity": ".25" }));
      if (!S0 || !S0.wander) {
        rest = (awake.length ? awake.length + " awake \xB7 " : "one body \xB7 eight layers \xB7 ") + "the sky is not here: /static/sky.js did not load \xB7 AU rings need sky.js";
        if (!told) say.textContent = rest;
        return;
      }
      var ahead = O ? O.state.ahead : 0, place = O && O.state.place, ms = Date.now() + ahead, moonName = S0.moonName;
      var sky = S0.wander(ms, place ? place.lon : anchorLon || 0);
      var auOf = function(name) {
        if (S0.auFromEarth) return S0.auFromEarth(name, sky);
        return sky.au && sky.au[name] != null ? sky.au[name] : AU_EARTH_MEAN[name] || 1;
      };
      [["moon", 257e-5], ["sun", 1], ["jupiter", 5.203]].forEach(function(g) {
        var rr = skyRadius(g[1], rInner, rOuter);
        gSky.appendChild(svg("circle", { "class": "skyring", cx: C, cy: C, r: rr, "stroke-dasharray": "2 6", "stroke-opacity": ".22" }));
        gSky.appendChild(svg("text", { "class": "halo", x: C + 4, y: C - rr + 4, style: "fill:#576574;font-size:9px" }, g[0] + " " + g[1] + " au"));
      });
      for (var t = 0; t < 360; t += 30) {
        var p = onSky(t, rOuter - 5, sky), q = onSky(t, rOuter + 5, sky);
        gSky.appendChild(svg("line", { "class": "tick", x1: p[0], y1: p[1], x2: q[0], y2: q[1] }));
      }
      var moonAu = auOf("moon"), sunAu = auOf("sun");
      var S = onSky(sky.sun, skyRadius(sunAu, rInner, rOuter), sky), M = onSky(sky.moon, skyRadius(moonAu, rInner, rOuter), sky);
      gSky.appendChild(svg("path", { "class": "syz", d: "M" + C + "," + C + " L" + S[0] + "," + S[1] + " L" + M[0] + "," + M[1] + " Z" }));
      var last = null, stack = 0;
      WANDER.map(function(w) {
        var au = auOf(w[0]);
        return { name: w[0], size: w[1], colour: w[2], lon: sky[w[0]], au, r: skyRadius(au, rInner, rOuter) };
      }).sort(function(a, b) {
        return a.au - b.au || a.lon - b.lon;
      }).forEach(function(w) {
        var p2 = onSky(w.lon, w.r, sky), g = svg("g", { "class": "wander", "data-au": String(w.au) });
        stack = last != null && Math.abs(w.lon - last) < 9 ? stack + 1 : 0;
        last = w.lon;
        var toward = p2[0] < C ? 1 : -1;
        g.appendChild(svg("circle", { cx: p2[0], cy: p2[1], r: w.size, fill: w.colour, "fill-opacity": w.name === "moon" ? (0.3 + 0.7 * sky.lit).toFixed(2) : ".95" }));
        g.appendChild(svg(
          "text",
          { "class": "halo", x: p2[0] + toward * (w.size + 6), y: p2[1] + 4 + stack * 14, "text-anchor": toward > 0 ? "start" : "end" },
          w.name === "moon" ? "luna" : w.name
        ));
        g.appendChild(svg("title", {}, (w.name === "moon" ? "Luna" : w.name) + " \xB7 " + w.au.toFixed(w.au < 0.01 ? 5 : 3) + " au from Earth \xB7 lon " + w.lon.toFixed(1) + "\xB0" + (w.name === "moon" ? " \xB7 " + moonName(sky.elong) + ", " + Math.round(sky.lit * 100) + "% lit" : "")));
        gSky.appendChild(g);
      });
      rest = (awake.length ? awake.length + " awake \xB7 " : "one body \xB7 eight layers \xB7 ") + "luna " + moonAu.toFixed(5) + " au \xB7 sun " + sunAu.toFixed(3) + " au \xB7 " + moonName(sky.elong) + " " + Math.round(sky.lit * 100) + "% \xB7 " + (place ? "the meridian over " + String(place.name).split(" \u2014 ")[0] + " up" : anchorLon == null ? "Greenwich meridian up" : "the meridian over the anchor up") + (ahead ? " \xB7 " + S0.stamp(ms, true) : "") + (klein ? " \xB7 inverted" : "") + " \xB7 radius = Earth AU (log) \xB7 WP+FootPrint";
      if (!told) say.textContent = rest;
    }
    function draw() {
      drawBody();
      drawSky();
    }
    function home(h) {
      return view === "layers" ? h.view : h.disc;
    }
    function fit(h) {
      if (!h.frame) return;
      var inDisc = h.frame.parentNode === h.disc;
      h.frame.style.setProperty("--k", String(inDisc ? (h.disc.clientHeight || 56) / VIRTUAL_H : (h.view.clientWidth || 320) / VIRTUAL_W));
    }
    function paint() {
      var front = null, awake = [];
      board.classList.toggle("klein", klein);
      board.classList.toggle("layers", view === "layers");
      kKlein.setAttribute("aria-pressed", klein ? "true" : "false");
      kLayers.setAttribute("aria-pressed", view === "layers" ? "true" : "false");
      bNear.setAttribute("aria-pressed", klein ? "false" : "true");
      bFar.setAttribute("aria-pressed", klein ? "true" : "false");
      stage.classList.toggle("small", stage.clientWidth < 520);
      layout();
      HUDS.forEach(function(h) {
        if (!h.card) return;
        var st = h.state === 2 ? " touch" : h.state === 1 ? " see" : "";
        h.card.className = "cell organ" + st;
        h.chip.setAttribute("aria-pressed", h.state ? "true" : "false");
        h.chip.title = h.label + (h.state === 2 ? " - in front, takes the mouse" : h.state === 1 ? " - awake; click to let it sleep" : " - asleep");
        if (h.state && !h.frame) {
          var src = h.url || "";
          var selfBody = /nestgate\.io/i.test(src) && !/hud\.primals\.eco/i.test(src);
          if (selfBody || !src || src === "hud" || src === "/hud") {
            h.state = 0;
            return;
          }
          var f = document.createElement("iframe");
          f.className = "hud-mini";
          f.title = h.label + (h.id === "hud-skin" ? " \xB7 AGAINST HUD" : "");
          f.src = src;
          f.setAttribute("data-organ", h.id);
          f.setAttribute("data-against", h.id === "hud-skin" ? "hud" : "");
          f.addEventListener("load", function() {
            try {
              f.contentWindow.addEventListener("keydown", esc);
            } catch (e) {
            }
          });
          home(h).appendChild(f);
          h.frame = f;
          void f.offsetWidth;
        }
        if (h.frame && !h.state) {
          h.frame.parentNode.removeChild(h.frame);
          h.frame = null;
        }
        if (h.frame && h.frame.parentNode !== home(h)) home(h).appendChild(h.frame);
        if (h.frame) h.frame.className = "hud-mini on" + (h.state === 2 ? " touch" : "");
        h.disc.className = "disc" + st + (h.frame && h.frame.parentNode === h.disc ? " live" : "");
        h.disc.setAttribute("aria-pressed", h.state ? "true" : "false");
        h.disc.setAttribute("aria-label", h.label + ", " + h.layer + " layer, " + h.face + (h.state === 2 ? ", in front" : h.state === 1 ? ", awake - press to bring it to the front" : ", asleep - press to wake"));
        h.disc.title = h.label + " \u2014 " + h.say;
        fit(h);
        if (h.state) awake.push(h);
        if (h.state === 2) front = h;
      });
      ITEMS.forEach(function(i) {
        if (!i.h) return;
        var s = i.h.disc.style;
        s.setProperty("--x", (i.x / 10).toFixed(3) + "%");
        s.setProperty("--y", (i.y / 10).toFixed(3) + "%");
        s.setProperty("--d", (i.d / 10).toFixed(3) + "%");
      });
      draw();
      Object.keys(LAYERS).forEach(function(k) {
        var L = LAYERS[k], folded = L.el.classList.contains("folded");
        Array.prototype.forEach.call(L.el.querySelectorAll(".fold"), function(b) {
          b.setAttribute("aria-expanded", folded ? "false" : "true");
        });
      });
      back.hidden = !front;
      if (front) back.textContent = "\u25C9 back to the body \u2014 " + front.label + " (Esc)";
      document.documentElement.style.overflow = front ? "hidden" : "";
      var parts = [], tag = awake.map(function(h) {
        return h.id + (h.state === 2 ? "!" : "");
      }).join(",");
      if (tag) parts.push("huds=" + tag);
      if (klein) parts.push("klein");
      if (view === "layers") parts.push("layers");
      var want = parts.length ? "#" + parts.join("&") : "";
      if (location.hash !== want && (want || /^#(huds=|klein|layers)/.test(location.hash))) history.replaceState(null, "", location.pathname + location.search + want);
      if (typeof paintFocusMarks === "function" && focusMeHour > 0) paintFocusMarks();
    }
    function set(h, s) {
      if (s === 2) HUDS.forEach(function(o) {
        if (o !== h && o.state === 2) o.state = 1;
      });
      h.state = s;
      paint();
    }
    function esc(e) {
      if (e.key === "Escape") {
        HUDS.forEach(function(h) {
          if (h.state === 2) h.state = 1;
        });
        paint();
      }
    }
    function go(L, at) {
      L.el.classList.remove("folded");
      paint();
      at = at || L.el.querySelector(".face-head");
      if (at && at.scrollIntoView) at.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: "center" });
      L.el.classList.add("here");
      setTimeout(function() {
        L.el.classList.remove("here");
      }, 2400);
    }
    function fromHash() {
      var names = null, k = false, v = "corona", ours = false;
      location.hash.slice(1).split("&").forEach(function(t) {
        if (/^huds=/.test(t)) {
          names = decodeURIComponent(t.slice(5)).split(",");
          ours = true;
        } else if (t === "klein") {
          k = true;
          ours = true;
        } else if (t === "layers") {
          v = "layers";
          ours = true;
        }
      });
      if (!ours) return false;
      klein = k;
      view = v;
      names = names || [];
      var fronted = false;
      HUDS.forEach(function(h) {
        h.state = names.indexOf("all") >= 0 || names.indexOf(h.id) >= 0 ? 1 : names.indexOf(h.id + "!") >= 0 && !fronted ? 2 : 0;
        if (h.state === 2) fronted = true;
        if (h.state && LAYERS[h.layer]) LAYERS[h.layer].el.classList.remove("folded");
      });
      paint();
      return true;
    }
    Object.keys(LAYERS).forEach(function(k) {
      var L = LAYERS[k];
      Array.prototype.forEach.call(L.el.querySelectorAll(".fold"), function(b) {
        b.title = "fold or open the " + k + " layer";
        b.addEventListener("click", function() {
          L.el.classList.toggle("folded");
          paint();
        });
      });
    });
    kAll.addEventListener("click", function() {
      HUDS.forEach(function(h) {
        if (!h.state) h.state = 1;
      });
      paint();
    });
    kNone.addEventListener("click", function() {
      HUDS.forEach(function(h) {
        h.state = 0;
      });
      paint();
    });
    kKlein.addEventListener("click", function() {
      klein = !klein;
      paint();
    });
    kLayers.addEventListener("click", function() {
      view = view === "layers" ? "corona" : "layers";
      paint();
    });
    pressable(bNear, function() {
      if (klein) {
        klein = false;
        paint();
      }
    });
    pressable(bFar, function() {
      if (!klein) {
        klein = true;
        paint();
      }
    });
    Array.prototype.forEach.call(stage.querySelectorAll(".bar[data-say]"), function(b) {
      function words() {
        tell(b.getAttribute("data-say"));
      }
      b.addEventListener("mouseenter", words);
      b.addEventListener("focus", words);
      b.addEventListener("mouseleave", function() {
        tell(null);
      });
      b.addEventListener("blur", function() {
        tell(null);
      });
    });
    try {
      Array.prototype.forEach.call(stage.querySelectorAll(".pole"), function(p) {
        (p.getAnimations ? p.getAnimations() : []).forEach(function(a) {
          a.startTime = 0;
        });
      });
    } catch (e) {
    }
    back.addEventListener("click", function() {
      esc({ key: "Escape" });
    });
    document.addEventListener("keydown", esc);
    window.addEventListener("hashchange", fromHash);
    var fill = window.renderTemporal;
    if (typeof fill === "function") window.renderTemporal = function(t, sun) {
      try {
        var lon = sun && sun.anchor && sun.anchor.lon;
        if (typeof lon === "number" && lon !== anchorLon) {
          anchorLon = lon;
          drawSky();
        }
      } catch (e) {
      }
      return fill.apply(this, arguments);
    };
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function() {
        stage.classList.toggle("small", stage.clientWidth < 520);
        HUDS.forEach(fit);
      });
      ro.observe(board);
      ro.observe(stage);
      HUDS.forEach(function(h) {
        if (h.disc) ro.observe(h.disc);
      });
    } else window.addEventListener("resize", function() {
      HUDS.forEach(fit);
    });
    setInterval(drawSky, 6e4);
    if (window.gaiaOne) window.gaiaOne.on(function() {
      drawSky();
    });
    var CLOCK_NODES = [
      { n: 12, utc: "00", node: "painting", layer: "skin" },
      { n: 1, utc: "02", node: "sensors", layer: "head" },
      { n: 2, utc: "04", node: "neurons", layer: "brain" },
      { n: 3, utc: "06", node: "pulse", layer: "heart" },
      { n: 4, utc: "08", node: "kevin", layer: "heart" },
      { n: 5, utc: "10", node: "reedit", layer: "guts" },
      { n: 6, utc: "12", node: "earth", layer: "ground" },
      { n: 7, utc: "14", node: "time", layer: "metabolism" },
      { n: 8, utc: "16", node: "models", layer: "muscle" },
      { n: 9, utc: "18", node: "detroit", layer: "muscle" },
      { n: 10, utc: "20", node: "water", layer: "guts" },
      { n: 11, utc: "22", node: "primals", layer: "skin" }
    ];
    var focusMeHour = -1, focusGaiaHour = -1, focusMeLayer = "";
    function hourFromDeg(deg) {
      var d = (deg % 360 + 360) % 360;
      var n = Math.round(d / 30) % 12;
      return n === 0 ? 12 : n;
    }
    function markForHour(n) {
      for (var i = 0; i < CLOCK_NODES.length; i++) if (CLOCK_NODES[i].n === n) return CLOCK_NODES[i];
      return CLOCK_NODES[0];
    }
    function paintClockTicks() {
      var g = document.getElementById("clock-ticks");
      if (!g) return;
      while (g.firstChild) g.removeChild(g.firstChild);
      CLOCK_NODES.forEach(function(mark) {
        var a = mark.n % 12 * 30 * Math.PI / 180;
        var major = mark.n % 3 === 0, r0 = major ? 448 : 462, r1 = 484;
        g.appendChild(svg("line", {
          "class": major ? "tick major" : "tick",
          x1: C + r0 * Math.sin(a),
          y1: C - r0 * Math.cos(a),
          x2: C + r1 * Math.sin(a),
          y2: C - r1 * Math.cos(a)
        }));
        var rl = 420, xl = C + rl * Math.sin(a), yl = C - rl * Math.cos(a);
        var pm = String((parseInt(mark.utc, 10) + 12) % 24).padStart(2, "0");
        g.appendChild(svg("text", { "class": "hour-num", x: xl, y: yl - 8, "text-anchor": "middle" }, String(mark.n)));
        g.appendChild(svg("text", { "class": "hour-node", x: xl, y: yl + 5, "text-anchor": "middle" }, mark.node));
        g.appendChild(svg("text", { "class": "hour-utc", x: xl, y: yl + 16, "text-anchor": "middle" }, mark.utc + "/" + pm));
      });
    }
    var focusGaiaLayer = "";
    function paintFocusMarks() {
      var meMark = markForHour(focusMeHour), gaiaMark = markForHour(focusGaiaHour);
      var meL = meMark.layer, gaiaL = gaiaMark.layer;
      Object.keys(LAYERS).forEach(function(k) {
        var spot = LAYERS[k].spot;
        LAYERS[k].el.classList.toggle("body-focus", k === meL);
        LAYERS[k].el.classList.toggle("body-focus-gaia", k === gaiaL && gaiaL !== meL);
        if (spot) {
          spot.classList.toggle("body-focus", k === meL);
          spot.classList.toggle("focus-me", k === meL);
          spot.classList.toggle("focus-gaia", k === gaiaL);
        }
      });
      Array.prototype.forEach.call(document.querySelectorAll("#clock-overlay .clock-leaf"), function(img) {
        var h = Number(img.dataset.hour);
        img.classList.toggle("focus-me", h === focusMeHour);
        img.classList.toggle("focus-gaia", h === focusGaiaHour);
      });
    }
    function setBodyFocus(layer, who) {
      paintFocusMarks();
      if (who === "me" && layer && LAYERS[layer] && layer !== focusMeLayer) {
        focusMeLayer = layer;
        go(LAYERS[layer]);
        tell("ME \xB7 orange \u2192 " + layer + " \xB7 face " + focusMeHour + " \xB7 " + (markForHour(focusMeHour).node || ""));
      }
      if (who === "gaia" && layer && LAYERS[layer] && layer !== focusGaiaLayer) {
        focusGaiaLayer = layer;
        LAYERS[layer].el.classList.remove("folded");
        tell("Gaia \xB7 blue \u2192 " + layer + " \xB7 face " + focusGaiaHour + " \xB7 " + (markForHour(focusGaiaHour).node || ""));
      }
    }
    function tickClock() {
      var now = /* @__PURE__ */ new Date(), ms = now.getUTCMilliseconds();
      var s = now.getUTCSeconds() + ms / 1e3;
      var m = now.getUTCMinutes() + s / 60;
      var h24 = now.getUTCHours() + m / 60;
      var degHour = h24 * 15;
      var degMin = m * 6;
      var hh = document.getElementById("hand-hour");
      var hm = document.getElementById("hand-minute");
      var hs = document.getElementById("hand-second");
      var utcEl = document.getElementById("clock-utc");
      if (hh) hh.setAttribute("transform", "rotate(" + degHour + " 500 500)");
      if (hm) hm.setAttribute("transform", "rotate(" + degMin + " 500 500)");
      if (hs) hs.setAttribute("transform", "rotate(" + (calm ? Math.floor(s) : s) * 6 + " 500 500)");
      if (utcEl) {
        var pad = function(n) {
          return String(n).padStart(2, "0");
        };
        utcEl.textContent = "UTC " + pad(now.getUTCHours()) + ":" + pad(now.getUTCMinutes()) + ":" + pad(now.getUTCSeconds());
      }
      var armMe = document.getElementById("arm-me");
      var armGaia = document.getElementById("arm-gaia");
      if (armMe) armMe.setAttribute("transform", "rotate(" + degMin + " 50 50)");
      if (armGaia) armGaia.setAttribute("transform", "rotate(" + degHour + " 50 50)");
      var meH = hourFromDeg(degMin), gaiaH = hourFromDeg(degHour);
      if (meH !== focusMeHour || gaiaH !== focusGaiaHour) {
        var meChanged = meH !== focusMeHour, gaiaChanged = gaiaH !== focusGaiaHour;
        focusMeHour = meH;
        focusGaiaHour = gaiaH;
        if (meChanged) setBodyFocus(markForHour(meH).layer, "me");
        if (gaiaChanged) setBodyFocus(markForHour(gaiaH).layer, "gaia");
      }
    }
    function localFaceSrcs() {
      var list = window.paintings || [];
      return list.slice(0, 12).map(function(name) {
        return { url: "/data/paintings/" + name + ".jpg", title: name };
      });
    }
    function paintClockOverlay() {
      var ov = document.getElementById("clock-overlay");
      if (!ov) return;
      document.documentElement.classList.add("nestgate-clock");
      var srcs = Array.prototype.map.call(document.querySelectorAll("#sn-ygg-leaves img"), function(img) {
        return { url: img.getAttribute("src") || img.getAttribute("data-ygg"), title: img.getAttribute("title") || "" };
      }).filter(function(s) {
        return s.url;
      });
      function place(list) {
        if (!list || !list.length) list = localFaceSrcs();
        if (!list.length) return;
        while (list.length < 12) list = list.concat(list);
        list = list.slice(0, 12);
        var arms = '<svg class="ygg-arms" viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><circle cx="50" cy="50" r="38" fill="none" stroke="#4ade80" stroke-width="0.45" stroke-dasharray="2.5 1.2" opacity=".55"/><g id="arm-me" class="arm-me" transform="rotate(0 50 50)"><line x1="50" y1="50" x2="50" y2="14" stroke="#fb923c" stroke-width="1.6" opacity=".9" stroke-linecap="round"/><circle cx="50" cy="14" r="3.6" fill="#fb923c55" stroke="#fb923c" stroke-width="0.7"/><text x="50" y="10" text-anchor="middle" fill="#fb923c" font-size="3.2">ME</text></g><g id="arm-gaia" class="arm-gaia" transform="rotate(0 50 50)"><line x1="50" y1="50" x2="50" y2="16" stroke="#60a5fa" stroke-width="1.3" opacity=".85" stroke-linecap="round"/><circle cx="50" cy="16" r="3.2" fill="#60a5fa55" stroke="#60a5fa" stroke-width="0.6"/><text x="50" y="12" text-anchor="middle" fill="#60a5fa" font-size="3">Gaia</text></g><line x1="50" y1="50" x2="22" y2="74" stroke="#c084fc" stroke-width="0.55" opacity=".4"/><line x1="50" y1="50" x2="78" y2="76" stroke="#4ade80" stroke-width="0.55" opacity=".4"/><circle cx="50" cy="50" r="2.6" fill="#2ecc71" stroke="#0a0a0a" stroke-width="0.4"/></svg>';
        var leaves = CLOCK_NODES.map(function(mark, i) {
          var a = mark.n % 12 * 30 * Math.PI / 180, pct = 38;
          var left = 50 + pct * Math.sin(a), top = 50 - pct * Math.cos(a);
          var src = list[i] || list[0];
          return '<img class="clock-leaf" data-hour="' + mark.n + '" data-node="' + mark.node + '" data-layer="' + mark.layer + '" data-ygg="' + src.url + '" src="' + src.url + '" title="' + mark.n + " \xB7 " + mark.node + " \xB7 " + mark.layer + " \xB7 UTC " + mark.utc + '" alt="' + mark.node + '" style="left:' + left.toFixed(2) + "%;top:" + top.toFixed(2) + '%"/>';
        }).join("");
        ov.innerHTML = arms + leaves;
        Array.prototype.forEach.call(ov.querySelectorAll(".clock-leaf"), function(img) {
          img.addEventListener("click", function(e) {
            e.preventDefault();
            var layer = img.dataset.layer;
            if (layer && LAYERS[layer]) {
              focusMeHour = Number(img.dataset.hour);
              focusMeLayer = "";
              setBodyFocus(layer, "me");
            }
            if (window.GaiaEctodermLightbox) window.GaiaEctodermLightbox.open({
              canonical: "CLOCK \xB7 " + img.dataset.node,
              title: img.title,
              url: img.dataset.ygg,
              band: "green",
              dim: "breath \xB7 life",
              tissue: "ectoderm",
              silo: "clock-overlay",
              deg: Number(img.dataset.hour) || 0
            });
          });
        });
        focusMeHour = -1;
        focusGaiaHour = -1;
        focusMeLayer = "";
        focusGaiaLayer = "";
        tickClock();
      }
      if (srcs.length) place(srcs);
      else fetch("/api/paintings?band=green").then(function(r) {
        return r.json();
      }).then(function(d) {
        var re = /ignition|feelings|investigation|equatorial|multiverse|null-port|yggdrasil|opens-eyes|harmonics|aurora/;
        var pick = (d.paintings || []).filter(function(p) {
          return re.test(p.name || p.url || "");
        }).slice(0, 12);
        if (!pick.length) pick = (d.paintings || []).slice(0, 12);
        place(pick.map(function(p) {
          return { url: p.url, title: p.title || p.name || "" };
        }));
      }).catch(function() {
        place(localFaceSrcs());
      });
    }
    paintClockTicks();
    paintClockOverlay();
    setTimeout(paintClockOverlay, 1200);
    setTimeout(paintClockOverlay, 3500);
    tickClock();
    if (calm) setInterval(tickClock, 1e3);
    else (function loop() {
      tickClock();
      requestAnimationFrame(loop);
    })();
    if (!fromHash()) paint();
  })();

  // src/hud-redox/nestgate-layer-boot.ts
  (function() {
    try {
      var q = new URLSearchParams(location.search);
      var layer = q.get("layer");
      var face = q.get("face");
      if (!layer && !face) return;
      window.addEventListener("load", function() {
        setTimeout(function() {
          if (face === "trans" || face === "out") {
            var k = document.getElementById("key-klein");
            if (k && !document.documentElement.dataset.klein) k.click();
          }
          if (layer) {
            var spot = document.querySelector('.spot[data-layer="' + layer + '"], .layer[data-layer="' + layer + '"]');
            if (spot) spot.click();
            var ly = document.querySelector('.layer[data-layer="' + layer + '"]');
            if (ly) ly.scrollIntoView({ block: "nearest", behavior: "smooth" });
          }
        }, 400);
      });
    } catch (e) {
    }
  })();
})();
//# sourceMappingURL=nestgate-body-redox.js.map

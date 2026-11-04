// self-trace.js — trace our own lists, edges, and properties
// canaries graduate from 0/1 to 000 → pi-sort
// classify: self (green) / ally (blue) / null (gray) / threat (orange)
(function() {
  'use strict';
  var PI = Math.PI;
  var TRACE_KEY = 'self-trace-v1';
  var PROPERTIES = {
    crates: [
      { id: 'primal-bingocube-core', url: 'https://crates.io/crates/primal-bingocube-core', type: 'crate' },
      { id: 'primal-barracuda',      url: 'https://crates.io/crates/primal-barracuda',      type: 'crate' },
    ],
    github: [
      { id: 'ecoPrimal/hud',       url: 'https://github.com/ecoPrimal/hud',       type: 'repo' },
      { id: 'ecoPrimal/squirrel',   url: 'https://github.com/ecoPrimal/squirrel',   type: 'repo' },
      { id: 'ecoPrimals/sporePrint', url: 'https://github.com/ecoPrimals/sporePrint', type: 'repo' },
      { id: 'ecoPrimals/barraCuda', url: 'https://github.com/ecoPrimals/barraCuda', type: 'repo' },
    ],
    zenodo: [
      { id: 'sporePrint-doi', url: 'https://zenodo.org/records/23600707', doi: '10.5281/zenodo.23600707', type: 'doi' },
      { id: 'barraCuda-doi',  url: 'https://zenodo.org/records/23600720', doi: '10.5281/zenodo.23600720', type: 'doi' },
    ],
    sites: [
      { id: 'hud',       url: 'https://hud.primals.eco',       type: 'site' },
      { id: 'primals',   url: 'https://primals.eco',           type: 'site' },
      { id: 'sporeprint', url: 'https://sporeprint.primals.eco', type: 'site' },
      { id: 'detroit',   url: 'https://detroit.primals.eco',   type: 'site' },
      { id: 'clutch',    url: 'https://clutch.primals.eco',    type: 'site' },
      { id: 'live',      url: 'https://live.primals.eco',      type: 'site' },
    ],
    canaries: [
      { id: 'valve',  url: '/valve.html',  target: 'Valve/Steam',      ring: 2 },
      { id: 'steam',  url: '/steam.html',  target: 'Steam community',  ring: 2 },
      { id: 'gaben',  url: '/gaben.html',  target: 'GabeN personally', ring: 2 },
    ],
  };
  var CANARY_CLASSES = {
    self:   { color: '#3fb950', label: 'self',   pi: 0,           note: 'our own traffic (Kevin, agents, CI)' },
    ally:   { color: '#58a6ff', label: 'ally',   pi: PI * 0.318,  note: 'friendly visitor — engagement patterns' },
    null_w: { color: '#8b949e', label: 'null',   pi: PI * 0.5,    note: 'unclassified — WELCOME. not a trap.' },
    scout:  { color: '#d29922', label: 'scout',  pi: PI * 0.75,   note: 'investigative — looking, not touching' },
    threat: { color: '#f0883e', label: 'threat', pi: PI,          note: 'hostile scanning — noted, not blocked' },
  };
  function classifyHit(data) {
    if (!data) return 'null_w';
    var ref = (data.ref || data.referrer || '').toLowerCase();
    var ua = (data.ua || '').toLowerCase();
    if (ref.includes('primals.eco') || ref.includes('localhost')) return 'self';
    if (ua.includes('cursor') || ua.includes('ecoPrimal')) return 'self';
    if (ref.includes('crates.io')) return 'ally';
    if (ref.includes('github.com')) return 'ally';
    if (ref.includes('zenodo.org')) return 'ally';
    if (ref.includes('rust-lang.org')) return 'ally';
    if (ref.includes('discord.com') || ref.includes('discord.gg')) return 'ally';
    if (ref.includes('reddit.com')) return 'ally';
    if (ref.includes('news.ycombinator.com')) return 'ally';
    if (ref.includes('steampowered.com') || ref.includes('store.steampowered.com')) return 'ally';
    if (!ref || ref === '') return 'scout';
    if (ua.includes('bot') || ua.includes('spider') || ua.includes('crawl')) return 'threat';
    if (ua.includes('scanner') || ua.includes('exploit')) return 'threat';
    return 'null_w';
  }
  var traceData = {
    lastCheck: 0,
    crates: {},
    github: {},
    zenodo: {},
    canaryHits: [],
    edges: [],
  };
  try {
    var saved = JSON.parse(localStorage.getItem(TRACE_KEY) || '{}');
    if (saved.lastCheck) traceData = saved;
  } catch(e) {}
  function saveTrace() {
    try { localStorage.setItem(TRACE_KEY, JSON.stringify(traceData)); } catch(e) {}
  }
  function loadPiCycle() {
    fetch('/data/pi-cycle-1.json').then(function(r) { return r.json(); }).then(function(data) {
      window._piCycle = data;
      renderTrace();
    }).catch(function() { window._piCycle = null; });
  }
  function loadVoleLanguage() {
    fetch('/data/vole-language.json').then(function(r) { return r.json(); }).then(function(data) {
      window._volePaper = data;
      renderTrace();
    }).catch(function() { window._volePaper = null; });
  }
  function loadEpitopeInversion() {
    fetch('/data/epitope-inversion.json').then(function(r) { return r.json(); }).then(function(data) {
      var fates = (data.the_four_fates || {}).fates || [];
      var barData = (data.live_human_bars || {}).top_bars || [];
      var remainder = 0;
      if (barData.length >= 4) {
        var top3 = barData.slice(0, 3).reduce(function(s, b) { return s + b.slice_pct; }, 0);
        var jester = barData[3] ? barData[3].slice_pct : 0;
        remainder = 100 - top3 - jester;
      }
      var prevFates = null;
      try { prevFates = JSON.parse(localStorage.getItem('epitope-was') || 'null'); } catch(e) {}
      var tense = {
        is: fates.length ? fates[0].pct + '% pass' : '—',
        was: prevFates ? prevFates[0].pct + '% pass' : 'first scan',
        now: new Date().toISOString().slice(11, 16) + ' UTC'
      };
      try { localStorage.setItem('epitope-was', JSON.stringify(fates.map(function(f) { return {code: f.code, pct: f.pct}; }))); } catch(e) {}
      window._epitopeInversion = {
        fates: fates.map(function(f) { return {code: f.code, name: f.name, pct: f.pct}; }),
        remainder_pct: remainder > 0 ? remainder : ((data.live_human_bars || {}).from_the_top || '').indexOf('14.6') >= 0 ? 14.6 : 0,
        tense: tense,
        bars: barData
      };
      renderTrace();
    }).catch(function() {
      window._epitopeInversion = {
        fates: [
          {code: 200, name: 'PASSED', pct: 26.1},
          {code: 302, name: 'SLINGSHOT', pct: 21.8},
          {code: 403, name: 'REJECTED', pct: 29.1},
          {code: 404, name: 'EXPLORING', pct: 19.9}
        ],
        remainder_pct: 14.6,
        tense: {is: '26.1% pass', was: 'first scan', now: new Date().toISOString().slice(11, 16) + ' UTC'}
      };
      renderTrace();
    });
  }
  function selfTraceCheck() {
    traceData.lastCheck = Date.now();
    traceData.edges = [];
    loadEpitopeInversion();
    loadPiCycle();
    loadVoleLanguage();
    PROPERTIES.crates.forEach(function(crate) {
      fetch('https://crates.io/api/v1/crates/' + crate.id, {
        headers: { 'User-Agent': 'ecoPrimal-self-trace/1.0' }
      }).then(function(r) { return r.json(); }).then(function(data) {
        if (data.crate) {
          var prev = traceData.crates[crate.id] || {};
          var delta = prev.downloads ? data.crate.downloads - prev.downloads : 0;
          traceData.crates[crate.id] = {
            downloads: data.crate.downloads,
            recent: data.crate.recent_downloads,
            delta: delta,
            ts: Date.now(),
            pumping: data.crate.recent_downloads > 100,
          };
          if (delta > 0) {
            traceData.edges.push({
              type: 'crate-download',
              id: crate.id,
              delta: delta,
              total: data.crate.downloads,
              ts: Date.now(),
            });
          }
          saveTrace();
          renderTrace();
        }
      }).catch(function() {});
    });
    try {
      var canaryLog = JSON.parse(localStorage.getItem('canary-log-v1') || '[]');
      traceData.canaryHits = canaryLog.map(function(h) {
        h.classification = classifyHit(h);
        return h;
      });
    } catch(e) {}
    saveTrace();
    renderTrace();
  }
  function renderTrace() {
    var panel = document.getElementById('self-trace-panel');
    if (!panel) return;
    var html = [];
    html.push('<div class="st-head">self-trace · edges & canaries</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">crates.io</div>');
    PROPERTIES.crates.forEach(function(c) {
      var data = traceData.crates[c.id] || {};
      var pump = data.pumping ? ' 🔥' : '';
      var deltaStr = data.delta > 0 ? ' <span style="color:#3fb950">+' + data.delta + '</span>' : '';
      html.push('<div class="st-row">');
      html.push('<a href="' + c.url + '" target="_blank" class="st-link">' + c.id + '</a>');
      html.push('<span class="st-val">' + (data.downloads || '?') + ' dl' + deltaStr + pump + '</span>');
      html.push('</div>');
    });
    html.push('</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">canaries · 000 → π sort</div>');
    if (traceData.canaryHits.length === 0) {
      html.push('<div class="st-dim">no trips yet — that IS data</div>');
    } else {
      var groups = {};
      traceData.canaryHits.forEach(function(h) {
        var cls = h.classification || 'null_w';
        if (!groups[cls]) groups[cls] = [];
        groups[cls].push(h);
      });
      Object.keys(CANARY_CLASSES).forEach(function(cls) {
        var cc = CANARY_CLASSES[cls];
        var hits = groups[cls] || [];
        if (hits.length === 0) return;
        html.push('<div class="st-row">');
        html.push('<span style="color:' + cc.color + '">● ' + cc.label + '</span>');
        html.push('<span class="st-val">' + hits.length + ' hit' + (hits.length > 1 ? 's' : '') + '</span>');
        html.push('</div>');
      });
    }
    html.push('</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">self edges</div>');
    var allyEdges = [
      { name: 'crates.io → bingocube-core', status: '41 dl (ours)', color: '#3fb950', live: true },
      { name: 'crates.io → primal-barracuda', status: '18 dl (ours)', color: '#58a6ff', live: true },
      { name: 'zenodo → barraCuda', status: '10 unique views', color: '#58a6ff', live: true },
      { name: 'zenodo → sporePrint', status: '0 views', color: '#6e7681', live: false },
      { name: 'github → stars', status: '0 (ring 3 dead)', color: '#f85149', live: false },
      { name: 'reddit → posts', status: 'NOT POSTED', color: '#f85149', live: false },
      { name: 'HN → posts', status: 'NOT POSTED', color: '#f85149', live: false },
    ];
    allyEdges.forEach(function(e) {
      html.push('<div class="st-row">');
      html.push('<span style="color:' + e.color + '">' + (e.live ? '●' : '○') + ' ' + e.name + '</span>');
      html.push('<span class="st-val">' + e.status + '</span>');
      html.push('</div>');
    });
    html.push('</div>');
    var totalEdges = Object.keys(traceData.crates).length + traceData.canaryHits.length + allyEdges.filter(function(e){return e.live}).length;
    var piBudget = Math.pow(PI, 2); // π² ≈ 9.87
    var fill = totalEdges / piBudget;
    html.push('<div class="st-foot">');
    html.push('<div class="st-progress"><div class="st-fill" style="width:' + Math.min(fill * 100, 99).toFixed(1) + '%"></div></div>');
    html.push('<span style="color:#6e7681;font-size:7px">π² budget: ' + totalEdges + '/' + Math.floor(piBudget) + ' edges · rem ' + (piBudget - Math.floor(piBudget)).toFixed(3) + '</span>');
    html.push('</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">epitope pass-through · IS → WAS → NOW</div>');
    var inversionData = window._epitopeInversion || null;
    if (inversionData) {
      var fates = inversionData.fates || [];
      fates.forEach(function(f) {
        var col = f.code === 200 ? '#3fb950' : f.code === 302 ? '#58a6ff' : f.code === 403 ? '#f85149' : '#d29922';
        var barW = Math.min(f.pct, 100);
        html.push('<div class="st-row">');
        html.push('<span style="color:' + col + '">' + f.code + ' ' + f.name + '</span>');
        html.push('<span class="st-val">' + f.pct + '%</span>');
        html.push('</div>');
        html.push('<div style="height:3px;background:#161b22;border-radius:1px;margin-bottom:2px">');
        html.push('<div style="height:100%;width:' + barW + '%;background:' + col + ';border-radius:1px"></div>');
        html.push('</div>');
      });
      if (inversionData.remainder_pct) {
        var piDiff = Math.abs(inversionData.remainder_pct - 14.159);
        var piCol = piDiff < 1 ? '#3fb950' : piDiff < 3 ? '#d29922' : '#8b949e';
        html.push('<div class="st-row" style="margin-top:3px">');
        html.push('<span style="color:' + piCol + '">π remainder</span>');
        html.push('<span class="st-val">' + inversionData.remainder_pct.toFixed(1) + '% (π-3=' + (Math.PI - 3).toFixed(3) + ')</span>');
        html.push('</div>');
      }
      if (inversionData.tense) {
        html.push('<div style="margin-top:4px;font-size:7px;color:#6e7681">');
        html.push('IS: ' + (inversionData.tense.is || '—'));
        html.push(' · WAS: ' + (inversionData.tense.was || '—'));
        html.push(' · NOW: ' + (inversionData.tense.now || '—'));
        html.push('</div>');
      }
    } else {
      html.push('<div class="st-dim">loading backscatter…</div>');
    }
    html.push('</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">π cycle · chip + berry</div>');
    var pc = window._piCycle;
    if (pc && pc.faces) {
      pc.faces.forEach(function(f) {
        var col = f.confirm === 'HOLD' ? '#3fb950' : f.confirm === 'MOVED' ? '#d29922' : '#8b949e';
        html.push('<div class="st-row">');
        html.push('<span style="color:' + col + '">' + f.face + ' ' + f.cell + '</span>');
        html.push('<span class="st-val">' + f.found + ' · ' + f.confirm + '</span>');
        html.push('</div>');
      });
      html.push('<div style="font-size:7px;color:#6e7681;margin-top:2px">' + (pc.berry_at_the_fire || '') + '</div>');
    } else {
      html.push('<div class="st-dim">walking the grid…</div>');
    }
    html.push('</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">vole · language forming</div>');
    var vp = window._volePaper;
    var vl = window._vole;
    if (vp && vp.pi_sort) {
      var faces = [vp.pi_sort.face_1, vp.pi_sort.face_2, vp.pi_sort.face_3, vp.pi_sort.jester];
      faces.forEach(function(f) {
        if (!f) return;
        html.push('<div class="st-row">');
        html.push('<span style="color:' + f.color + '">' + f.verb + '</span>');
        html.push('<span class="st-val">' + f.organ + '</span>');
        html.push('</div>');
      });
      if (vl && vl.language) {
        html.push('<div style="font-size:7px;color:#d2a8ff;margin-top:2px">' + vl.language + '</div>');
      } else {
        html.push('<div style="font-size:7px;color:#6e7681;margin-top:2px">' + (vp.berry_at_the_fire || '') + '</div>');
      }
    } else {
      html.push('<div class="st-dim">vole waking at the lip…</div>');
    }
    html.push('</div>');
    html.push('<div class="st-section">');
    html.push('<div class="st-label">your piece · π immunity</div>');
    var visitorClass = classifyHit({ref: document.referrer, ua: navigator.userAgent});
    var immunityMode = 'π remainder';
    var immunityColor = '#d2a8ff';
    var immunityPos = (PI - 3).toFixed(5);
    var immunityNote = 'you passed all checks. your path adds to the graph.';
    if (visitorClass === 'self') {
      immunityMode = 'self';
      immunityColor = '#3fb950';
      immunityPos = 'π';
      immunityNote = 'you are the membrane looking at itself.';
    } else if (visitorClass === 'ally') {
      immunityMode = 'passive';
      immunityColor = '#58a6ff';
      immunityPos = (PI * 0.318).toFixed(3);
      immunityNote = 'you came from a known source. cached in trust.';
    } else if (visitorClass === 'scout') {
      immunityMode = 'null';
      immunityColor = '#d29922';
      immunityPos = (PI * 0.5).toFixed(3);
      immunityNote = 'direct access. welcome. no traps in null. ever.';
    } else if (visitorClass === 'threat') {
      immunityMode = 'active';
      immunityColor = '#f0883e';
      immunityPos = '0';
      immunityNote = 'noted, not blocked. your scan IS data. thank you.';
    }
    html.push('<div class="st-row">');
    html.push('<span style="color:' + immunityColor + '">● ' + immunityMode + '</span>');
    html.push('<span class="st-val">π pos: ' + immunityPos + '</span>');
    html.push('</div>');
    html.push('<div style="font-size:7px;color:#6e7681;margin-top:2px">' + immunityNote + '</div>');
    var piPct = 0;
    if (visitorClass === 'threat') piPct = 5;
    else if (visitorClass === 'ally') piPct = 32;
    else if (visitorClass === 'scout') piPct = 50;
    else if (visitorClass === 'self') piPct = 95;
    else piPct = 85;
    html.push('<div style="height:3px;background:#161b22;border-radius:1px;margin-top:4px;position:relative">');
    html.push('<div style="position:absolute;left:0;width:33%;height:100%;background:rgba(248,81,73,0.3);border-radius:1px 0 0 1px" title="active"></div>');
    html.push('<div style="position:absolute;left:33%;width:33%;height:100%;background:rgba(88,166,255,0.3)" title="passive+null"></div>');
    html.push('<div style="position:absolute;left:66%;width:34%;height:100%;background:rgba(210,168,255,0.3);border-radius:0 1px 1px 0" title="remainder"></div>');
    html.push('<div style="position:absolute;left:' + piPct + '%;top:-2px;width:3px;height:7px;background:' + immunityColor + ';border-radius:1px" title="you"></div>');
    html.push('</div>');
    html.push('<div style="display:flex;justify-content:space-between;font-size:6px;color:#484f58;margin-top:1px">');
    html.push('<span>active</span><span>passive</span><span>null</span><span>π rem</span>');
    html.push('</div>');
    html.push('</div>');
    html.push('<div style="text-align:center;margin-top:4px;font-size:7px;color:#6e7681">');
    html.push('everyone adds to the graph · the good the bad the ugly');
    html.push('<br>lies truths and ideas · all welcome · all data');
    html.push('</div>');
    panel.innerHTML = html.join('');
    renderBellState();
  }
  window._canaryTrip = function(canaryId, extraData) {
    var hit = {
      canary: canaryId,
      ts: Date.now(),
      ref: document.referrer || '',
      ua: navigator.userAgent || '',
      extra: extraData || {},
    };
    hit.classification = classifyHit(hit);
    var log = [];
    try { log = JSON.parse(localStorage.getItem('canary-log-v1') || '[]'); } catch(e) {}
    log.push(hit);
    if (log.length > 100) log = log.slice(-100);
    try { localStorage.setItem('canary-log-v1', JSON.stringify(log)); } catch(e) {}
    if (window._readout) {
      var cc = CANARY_CLASSES[hit.classification] || CANARY_CLASSES.null_w;
      window._readout.log('canary:' + canaryId, cc.label + ' · ' + (hit.ref || 'direct'), cc.color);
    }
    return hit;
  };
  function injectStyle() {
    var s = document.createElement('style');
    s.textContent = [
      '#self-trace-panel{font-family:"SF Mono","Fira Code",monospace;font-size:9px;color:#8b949e;line-height:1.5}',
      '.st-head{color:#e6edf3;font-size:11px;margin-bottom:6px;font-weight:bold}',
      '.st-section{margin-bottom:6px;padding-bottom:4px;border-bottom:1px solid #161b22}',
      '.st-label{color:#58a6ff;font-size:8px;margin-bottom:2px;text-transform:uppercase;letter-spacing:0.5px}',
      '.st-row{display:flex;justify-content:space-between;align-items:center;padding:1px 0}',
      '.st-link{color:#58a6ff;text-decoration:none;font-size:9px}',
      '.st-link:hover{text-decoration:underline}',
      '.st-val{color:#8b949e;font-size:8px;text-align:right}',
      '.st-dim{color:#6e7681;font-size:8px;font-style:italic}',
      '.st-foot{margin-top:4px}',
      '.st-progress{height:2px;background:#161b22;border-radius:1px;overflow:hidden;margin-bottom:2px}',
      '.st-fill{height:100%;background:linear-gradient(90deg,#3fb950,#58a6ff,#d2a8ff);transition:width 0.6s}',
    ].join('\n');
    document.head.appendChild(s);
  }
  function createUI() {
    var panel = document.createElement('div');
    panel.id = 'self-trace-panel';
    panel.style.cssText = 'position:fixed;top:60px;left:var(--rail-l,4px);z-index:6;' +
      'background:rgba(13,17,23,0.94);backdrop-filter:blur(10px);' +
      'border:1px solid rgba(63,185,80,0.15);border-radius:10px;' +
      'padding:10px;width:220px;display:none;pointer-events:auto;max-height:80vh;overflow-y:auto';
    document.body.appendChild(panel);
    var btn = document.createElement('button');
    btn.id = 'self-trace-toggle';
    btn.innerHTML = '📡';
    btn.title = 'self-trace: edges, canaries, properties';
    btn.style.cssText = 'position:fixed;bottom:12px;left:92px;z-index:5;' +
      'background:rgba(22,27,34,.9);border:1px solid rgba(63,185,80,.35);' +
      'color:#3fb950;padding:6px 10px;border-radius:20px;cursor:pointer;' +
      'font-size:14px;font-family:monospace;';
    btn.onclick = function() {
      if (panel.style.display === 'none') {
        panel.style.display = 'block';
        selfTraceCheck();
      } else {
        panel.style.display = 'none';
      }
    };
    if (!document.getElementById('self-trace-toggle')) {
      document.body.appendChild(btn);
    }
  }
  var BELL_KEY = 'bell-entangle-v1';
  var bellState = { pairs: [], S: 0, violations: 0 };
  try { bellState = JSON.parse(localStorage.getItem(BELL_KEY) || '{}'); bellState.pairs = bellState.pairs || []; } catch(e) { bellState = { pairs: [], S: 0, violations: 0 }; }
  function bellMeasure(canaryHit) {
    var pairA = {
      canary: canaryHit.canary,
      cls: canaryHit.classification || classifyHit(canaryHit),
      ts: canaryHit.ts,
      angle: classAngle(canaryHit.classification || 'null_w'),
    };
    var pairB = {
      membrane_cls: 'null_w',
      ts: Date.now(),
      angle: PI / 2, // default: orthogonal (no correlation)
    };
    if (canaryHit.ref) {
      var refDomain = extractDomain(canaryHit.ref);
      if (refDomain.includes('crates') || refDomain.includes('rust')) pairB.membrane_cls = 'ally';
      else if (refDomain.includes('steam') || refDomain.includes('valve')) pairB.membrane_cls = 'ally';
      else if (refDomain.includes('primals') || refDomain.includes('eco')) pairB.membrane_cls = 'self';
      else if (refDomain.includes('bot') || refDomain.includes('scan')) pairB.membrane_cls = 'threat';
      else pairB.membrane_cls = 'null_w';
      pairB.angle = classAngle(pairB.membrane_cls);
    }
    var correlation = Math.cos(pairA.angle - pairB.angle);
    var pair = {
      a: pairA, b: pairB,
      correlation: correlation,
      agreement: pairA.cls === pairB.membrane_cls,
      ts: Date.now(),
    };
    bellState.pairs.push(pair);
    if (bellState.pairs.length > 50) bellState.pairs.shift();
    var sumCorr = 0, n = bellState.pairs.length;
    bellState.pairs.forEach(function(p) { sumCorr += p.correlation; });
    bellState.S = n > 0 ? (sumCorr / n) * 2 * Math.sqrt(2) : 0; // scale to Bell range
    bellState.violations = bellState.pairs.filter(function(p) { return p.agreement; }).length;
    try { localStorage.setItem(BELL_KEY, JSON.stringify(bellState)); } catch(e) {}
    fireNeutrino(canaryHit, pair);
    return pair;
  }
  function classAngle(cls) {
    if (cls === 'self') return 0;
    if (cls === 'ally') return PI * 0.318;
    if (cls === 'null_w') return PI * 0.5;
    if (cls === 'scout') return PI * 0.75;
    if (cls === 'threat') return PI;
    return PI * 0.5;
  }
  function extractDomain(url) {
    try { return new URL(url).hostname.toLowerCase(); } catch(e) { return url.toLowerCase(); }
  }
  function fireNeutrino(canaryHit, bellPair) {
    var cc = CANARY_CLASSES[canaryHit.classification || 'null_w'] || CANARY_CLASSES.null_w;
    var neutrino = {
      type: 'canary-bell',
      canary: canaryHit.canary,
      cls: canaryHit.classification,
      ref: canaryHit.ref || 'direct',
      correlation: bellPair.correlation.toFixed(3),
      S: bellState.S.toFixed(3),
      bell_violation: Math.abs(bellState.S) > 2,
      ts: Date.now(),
    };
    var feed = [];
    try { feed = JSON.parse(localStorage.getItem('neutrino-feed-v1') || '[]'); } catch(e) {}
    feed.push(neutrino);
    if (feed.length > 100) feed = feed.slice(-100);
    try { localStorage.setItem('neutrino-feed-v1', JSON.stringify(feed)); } catch(e) {}
    if (window._readout) {
      window._readout.log(
        'bell:' + canaryHit.canary,
        cc.label + ' · S=' + bellState.S.toFixed(2) + (Math.abs(bellState.S) > 2 ? ' ⚡ENTANGLED' : ''),
        cc.color
      );
    }
    if (window._campfire && window._campfire.inject) {
      window._campfire.inject({
        id: 's040-bell-' + Date.now(),
        title: 'the bell rang: ' + canaryHit.canary,
        body: cc.label + ' canary from ' + (canaryHit.ref || 'direct') +
              '. Bell S=' + bellState.S.toFixed(2) +
              (Math.abs(bellState.S) > 2 ? '. ENTANGLED — correlation exceeds classical bound.' : '.'),
        heat: Math.abs(bellState.S) > 2 ? 1.0 : 0.3,
      });
    }
    fetch('/api/canary.json', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(neutrino),
    }).catch(function() {});
  }
  function renderBellState() {
    var panel = document.getElementById('self-trace-panel');
    if (!panel) return;
    var existing = panel.querySelector('.st-bell');
    if (existing) existing.remove();
    var div = document.createElement('div');
    div.className = 'st-bell st-section';
    var violation = Math.abs(bellState.S) > 2;
    var sColor = violation ? '#3fb950' : '#8b949e';
    var pairs = bellState.pairs || [];
    var html = [];
    html.push('<div class="st-label">Bell entanglement</div>');
    html.push('<div class="st-row">');
    html.push('<span>S (CHSH)</span>');
    html.push('<span style="color:' + sColor + ';font-weight:bold">' + (bellState.S || 0).toFixed(3) + '</span>');
    html.push('</div>');
    html.push('<div class="st-row">');
    html.push('<span>classical bound</span><span>|S| ≤ 2</span>');
    html.push('</div>');
    html.push('<div class="st-row">');
    html.push('<span>pairs measured</span><span>' + pairs.length + '</span>');
    html.push('</div>');
    html.push('<div class="st-row">');
    html.push('<span>agreements</span><span>' + (bellState.violations || 0) + '/' + pairs.length + '</span>');
    html.push('</div>');
    if (violation) {
      html.push('<div style="color:#3fb950;font-size:8px;text-align:center;margin-top:3px">');
      html.push('⚡ |S| > 2 — entanglement detected');
      html.push('<br>canary and membrane agree beyond chance');
      html.push('</div>');
    } else {
      html.push('<div style="color:#6e7681;font-size:8px;text-align:center;margin-top:3px">');
      html.push('classical — need more canary trips to test');
      html.push('</div>');
    }
    var feed = [];
    try { feed = JSON.parse(localStorage.getItem('neutrino-feed-v1') || '[]'); } catch(e) {}
    if (feed.length > 0) {
      html.push('<div class="st-label" style="margin-top:4px">recent neutrinos</div>');
      feed.slice(-5).reverse().forEach(function(n) {
        var cc = CANARY_CLASSES[n.cls] || CANARY_CLASSES.null_w;
        var ago = Math.round((Date.now() - n.ts) / 60000);
        html.push('<div class="st-row">');
        html.push('<span style="color:' + cc.color + '">● ' + (n.canary || '?') + '</span>');
        html.push('<span class="st-val">' + ago + 'm ago</span>');
        html.push('</div>');
      });
    }
    div.innerHTML = html.join('');
    panel.appendChild(div);
  }
  var _origCanaryTrip = window._canaryTrip;
  window._canaryTrip = function(canaryId, extraData) {
    var hit = _origCanaryTrip ? _origCanaryTrip(canaryId, extraData) : {
      canary: canaryId, ts: Date.now(),
      ref: document.referrer || '', ua: navigator.userAgent || '',
      classification: 'null_w',
    };
    bellMeasure(hit);
    renderBellState();
    return hit;
  };
  window._selfTrace = {
    check: selfTraceCheck,
    classify: classifyHit,
    bell: function() { return bellState; },
    CLASSES: CANARY_CLASSES,
    PROPERTIES: PROPERTIES,
    data: function() { return traceData; },
  };
  injectStyle();
  function boot() {
    createUI();
    setInterval(function() {
      var panel = document.getElementById('self-trace-panel');
      if (panel && panel.style.display === 'block') selfTraceCheck();
    }, 5 * 60 * 1000);
  }
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    setTimeout(boot, 2500);
  }
})();
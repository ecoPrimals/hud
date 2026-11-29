/**
 * nestgate-hud-bridge.js
 * Unifies https://nestgate.io, https://nestgate.io/chipmunk, and https://hud.primals.eco
 *
 * 1. Tries all 8 NestGate Body Layers (skin, head, brain, heart, guts, metabolism, muscle, ground)
 *    with cis (inward) + trans (outward) faces, live corona rings, and nestgate.io/chipmunk into hud.primals.eco.
 * 2. Implements the ? / ?? / ??? Hook Grammar for buttons and toggles:
 *      ?   = 1D Button / Single-Action / Pulse-Wake Hook (pulls hook-keys.js, wakes organ disc)
 *      ??  = 2D Bi-State Toggle / Cis↔Trans Klein Fold Hook (toggles sort, panel, or Klein inversion)
 *      ??? = 3D Deep 3-State Cycle Hook (asleep → see [round bubble] → touch [φ 38.2% pane] + GA evolve)
 * 3. Implements the O (O / ○ / ◉ / ◯) Circle Hook:
 *      Hooks active Cron Rings (temporal.active_cron_rings + base-12 + Beat/Breath epoch)
 *      AND expanding circular bubbles (.ng-bubble --z:1→2.75, #irreducible, #guess-bubble, bubble-pop.js).
 */
(function (global) {
  'use strict';

  var LAYER_META = [
    { id: 'skin',       idx: 1, color: '#5aad72', cisLabel: 'chipmunk · signal',  transLabel: 'outer · ghost · painting' },
    { id: 'head',       idx: 2, color: '#ff8c6b', cisLabel: 'senses · eyes · ear', transLabel: 'space deck · mouth' },
    { id: 'brain',      idx: 3, color: '#9b7ed4', cisLabel: 'neurons · cortex',    transLabel: 'klein triad · fold' },
    { id: 'heart',      idx: 4, color: '#e056fd', cisLabel: 'pulse · big band',    transLabel: 'polaris · north star' },
    { id: 'guts',       idx: 5, color: '#ffd93d', cisLabel: 'reedit · intake',     transLabel: 'cis◉trans hub · tract' },
    { id: 'metabolism', idx: 6, color: '#f0883e', cisLabel: 'cron rings · O',      transLabel: 'beats+breaths HOTP' },
    { id: 'muscle',     idx: 7, color: '#d45b5b', cisLabel: 'neural APU · 17 rust', transLabel: 'spacedock · models' },
    { id: 'ground',     idx: 8, color: '#58a6ff', cisLabel: 'earth · seismic',     transLabel: 'terra 1.00 · mesh' }
  ];

  // Every NestGate organ + chipmunk + Big Band + biomeOS Neural APU sorted onto the 8 rings
  var ORGANS = [
    { id: 'chipmunk', label: 'chipmunk',   say: 'membrane sorter & entity deck (nestgate.io/chipmunk)', layer: 'skin',       face: 'cis',   url: '/chipmunk',           hook: '??' },
    { id: 'signal',   label: 'signal',     say: 'observatory: what touches the membrane',              layer: 'skin',       face: 'cis',   url: '/signal',             hook: '?' },
    { id: 'outer',    label: 'outer face', say: 'the face the houses show (out.nestgate.io)',          layer: 'skin',       face: 'trans', url: '/outer-face',         hook: '??' },
    { id: 'ghost',    label: 'ghost',      say: 'the thin veil over any face',                         layer: 'skin',       face: 'trans', url: '/ghost',              hook: '?' },
    { id: 'senses',   label: 'all senses', say: 'every sense at once (in.nestgate.io / hud)',          layer: 'head',       face: 'cis',   url: '/static/atlas.html?face', hook: '???' },
    { id: 'windows',  label: 'windows',    say: 'observation windows: the eyes',                       layer: 'head',       face: 'cis',   url: '/spacedeck',          hook: '?' },
    { id: 'room',     label: 'room face',  say: 'the ear in the room',                                 layer: 'head',       face: 'cis',   url: '/static/tv-face.html', hook: '?' },
    { id: 'deck',     label: 'space deck', say: 'the mouth & command bridge',                          layer: 'head',       face: 'trans', url: '/static/deck.html',   hook: '??' },
    { id: 'neurons',  label: 'neurons',    say: 'inbox · boot · notes · synapse wire',                 layer: 'brain',      face: 'cis',   url: '/neural',             hook: '?' },
    { id: 'klein',    label: 'klein',      say: 'sensation: the klein triad //\\\\ fold',              layer: 'brain',      face: 'trans', url: '/static/klein.html',  hook: '??' },
    { id: 'bigband',  label: 'big band',   say: 'rapping chipmunk · 6-VPS GA sorter · beat/breath OTP', layer: 'heart',     face: 'cis',   url: '/chipmunk-song-live.html', hook: '???' },
    { id: 'polaris',  label: 'polaris',    say: 'north star: heartbeat, compute, tissues',             layer: 'heart',      face: 'trans', url: '/polaris',            hook: '?' },
    { id: 'reedit',   label: 'reedit',     say: 'fermented RSS/science/code/legal bolus',              layer: 'guts',       face: 'cis',   url: '/reedit',             hook: '?' },
    { id: 'hub',      label: 'cis◉trans',  say: 'the tract: what came in, where it goes',              layer: 'guts',       face: 'trans', url: '/static/hub.html',    hook: '???' },
    { id: 'crons',    label: 'cron · O',   say: 'active cron rings, base-12 sexagesimal & φ phase',    layer: 'metabolism', face: 'cis',   url: '/nestgate#layers',    hook: 'O' },
    { id: 'hotp',     label: 'beat·breath', say: 'RFC 4226 Beat+Breath OsRng-whitened OTP gate',       layer: 'metabolism', face: 'trans', url: '/chipmunk-song-live.html', hook: 'O' },
    { id: 'apu',      label: 'neural APU', say: 'biomeOS Neural APU → 17 Rust primals (quorum 13)',    layer: 'muscle',     face: 'cis',   url: '/neural',             hook: '???' },
    { id: 'dock',     label: 'space dock', say: 'the gallery: models & what the hands made',           layer: 'muscle',     face: 'trans', url: '/spacedock',          hook: '??' },
    { id: 'earth',    label: 'earth',      say: 'seismic quakes, ISS orbit & solar wind',              layer: 'ground',     face: 'cis',   url: '/static/atlas.html',  hook: 'O' },
    { id: 'terra',    label: 'terra 1.00', say: 'core 1.00 / .55 / .19 & MERCATOR house mesh',         layer: 'ground',     face: 'trans', url: '/nestgate',           hook: 'O' }
  ];

  // Canonical 7 Cron Rings hooked by `O`
  var CRON_RING_DEFS = [
    { id: 'r0-pulse',   ring: 0, period: '1s',    label: 'lub-DUB heartbeat', color: '#e056fd' },
    { id: 'r1-breath',  ring: 1, period: '4b',    label: 'lung breath step',  color: '#f778ba' },
    { id: 'r2-pi',      ring: 2, period: 'π min', label: 'squirrel π scan',   color: '#5aad72' },
    { id: 'r3-phi',     ring: 3, period: 'φ hr',  label: 'golden phase',      color: '#ffd93d' },
    { id: 'r4-reedit',  ring: 4, period: '15m',   label: 'reedit bolus',      color: '#f0883e' },
    { id: 'r5-braid',   ring: 5, period: '1h',    label: 'sweetGrass braid',  color: '#9b7ed4' },
    { id: 'r6-sidereal',ring: 6, period: '23h56m',label: 'sidereal sky',      color: '#58a6ff' }
  ];

  // Explicit ? / ?? / ??? Hook-to-Hook & Hook-to-O-Ring Link Mesh across all 20 organs + GIS Earth anchors
  var HOOK_LINKS = {
    chipmunk: { hooks: [['?', 'signal'], ['??', 'klein'], ['???', 'bigband']], rings: [0, 2], gis: { pin: 'pictured-rocks', label: '🐿️ Pictured Rocks (46.6°N)' } },
    signal:   { hooks: [['??', 'chipmunk'], ['?', 'windows'], ['???', 'senses']], rings: [2, 6], gis: { pin: 'shelf-lansing', label: '🏠 Home · Lansing (42.7°N)' } },
    outer:    { hooks: [['?', 'ghost'], ['??', 'deck'], ['???', 'senses']], rings: [3, 6], gis: { lat: 26, lon: -84.55, label: '🌍 Outer Skin Sphere' } },
    ghost:    { hooks: [['??', 'outer'], ['?', 'signal'], ['??', 'klein']], rings: [2, 5], gis: { pin: 'skellig', label: '🪨 Skellig · Sun Edge' } },
    senses:   { hooks: [['?', 'windows'], ['??', 'chipmunk'], ['???', 'apu']], rings: [0, 1, 2], gis: { lat: 0, lon: -84.55, label: '🧭 Null Plumb Sphere' } },
    windows:  { hooks: [['?', 'room'], ['??', 'deck'], ['???', 'senses']], rings: [1, 6], gis: { pin: 'wayne-county', label: '👁️ Detroit · Wayne (42.3°N)' } },
    room:     { hooks: [['?', 'windows'], ['??', 'deck'], ['???', 'bigband']], rings: [0, 1], gis: { pin: 'shelf-lansing', label: '👂 Room · House 1' } },
    deck:     { hooks: [['?', 'windows'], ['??', 'outer'], ['???', 'dock']], rings: [3, 5], gis: { pin: 'olympus', label: '🛸 Space Deck · Olympus' } },
    neurons:  { hooks: [['??', 'klein'], ['???', 'apu'], ['?', 'reedit']], rings: [2, 5], gis: { pin: 'yellowstone', label: '🧠 WetSpring · Yellowstone' } },
    klein:    { hooks: [['??', 'chipmunk'], ['?', 'neurons'], ['???', 'hub']], rings: [2, 3], gis: { lat: 0, lon: -84.55, label: '∞ Klein Null Center (0.00)' } },
    bigband:  { hooks: [['??', 'chipmunk'], ['?', 'polaris'], ['O', 'hotp']], rings: [0, 1, 3], gis: { pin: 'pictured-rocks', label: '🎺 6-VPS Big Band' } },
    polaris:  { hooks: [['?', 'bigband'], ['??', 'terra'], ['O', 'crons']], rings: [0, 6], gis: { lat: 89.5, lon: -84.55, label: '🔭 +90°N North Pole OUT' } },
    reedit:   { hooks: [['???', 'hub'], ['?', 'neurons'], ['O', 'crons']], rings: [4, 5], gis: { pin: 'alexandria', label: '📚 Alexandria · HotSpring' } },
    hub:      { hooks: [['?', 'reedit'], ['??', 'klein'], ['???', 'apu']], rings: [4, 5], gis: { lat: 0, lon: -84.55, label: '◉ Cis↔Trans Lumen' } },
    crons:    { hooks: [['O', 'hotp'], ['?', 'polaris'], ['??', 'earth']], rings: [0, 1, 2, 3, 4, 5, 6], gis: { lat: 26, lon: -84.55, label: '◯ 7 Cron O-Rings' } },
    hotp:     { hooks: [['O', 'crons'], ['???', 'bigband'], ['?', 'polaris']], rings: [0, 1, 3], gis: { pin: 'wayne-county', label: '🔐 Beat+Breath OTP' } },
    apu:      { hooks: [['?', 'neurons'], ['??', 'dock'], ['???', 'bigband']], rings: [0, 2, 5], gis: { pin: 'alexandria', label: '⚡ 17-Primal Neural APU' } },
    dock:     { hooks: [['??', 'deck'], ['???', 'apu'], ['?', 'outer']], rings: [3, 5], gis: { pin: 'dublin', label: '🏗️ Far Cloud · Dublin' } },
    earth:    { hooks: [['O', 'terra'], ['??', 'chipmunk'], ['?', 'polaris']], rings: [2, 6], gis: { lat: 26, lon: -84.55, label: '🌍 WGS84 GIS Intermesh' } },
    terra:    { hooks: [['O', 'earth'], ['?', 'polaris'], ['??', 'klein']], rings: [0, 3, 6], gis: { lat: -89.5, lon: -84.55, label: '🔬 -90°S South Pole OUT' } }
  };

  // What Gaia's SKIN (TRANS · OUT) is actively rotating through & looking at!
  var GAIA_VISIONS = [
    { id: 'gaia-outer-face-sky',        title: 'gaia-outer-face-sky',        seat: 'Outer Sky · Binocular Aurora',   gis: { lat: 46.56, lon: -86.35, k: 5.5, label: 'Pictured Rocks · Aurora Sky' }, hueA: '#1d4ed8', hueB: '#3fb950' },
    { id: 'gaia-paints-earth-4th-seat', title: 'gaia-paints-earth-4th-seat', seat: 'Earth · 4th Seat (1.00 Sphere)', gis: { lat: 26.0,  lon: -84.55, k: 1.05, label: 'Earth Sphere · Null Plumb' }, hueA: '#0ea5e9', hueB: '#22c55e' },
    { id: 'gaia-3rd-eye-cross-eyed',    title: 'gaia-3rd-eye-cross-eyed',    seat: 'Optic Chiasm · L+R Stereo Lock', gis: { lat: 42.73, lon: -84.55, k: 14,   label: 'Me · Home Chiasm (MI)' },     hueA: '#8b5cf6', hueB: '#ec4899' },
    { id: 'gaia-3rd-eye-looking-up',    title: 'gaia-3rd-eye-looking-up',    seat: '+90°N North Pole · Telescope',   gis: { lat: 89.4,  lon: -84.55, k: 1.3,  label: '+90°N · Null→North OUT' },    hueA: '#38bdf8', hueB: '#818cf8' },
    { id: 'gaia-looking-down-at-feet',  title: 'gaia-looking-down-at-feet',  seat: '-90°S South Pole · Microscope',  gis: { lat: -89.4, lon: -84.55, k: 1.3,  label: '-90°S · Null→South OUT' },    hueA: '#f59e0b', hueB: '#ef4444' },
    { id: 'gaia-outer-face-planet',     title: 'gaia-outer-face-planet',     seat: 'Planetary Membrane · Cloud',     gis: { lat: 36.0,  lon: -32.0,  k: 0.96, label: 'Cloud Triangle · Atlantic' }, hueA: '#14b8a6', hueB: '#eab308' },
    { id: 'gaia-paints-luna-4th-seat',  title: 'gaia-paints-luna-4th-seat',  seat: 'Luna · White Paper Mirror',      gis: { lat: 51.77, lon: -10.54, k: 8.0,  label: 'Skellig · Moon & Sun' },      hueA: '#94a3b8', hueB: '#38bdf8' },
    { id: 'gaia-paints-sol-4th-seat',   title: 'gaia-paints-sol-4th-seat',   seat: 'Sol · Gold Meridian Hand',       gis: { lat: 31.20, lon: 29.91,  k: 5.0,  label: 'Alexandria · Backscatter' },  hueA: '#facc15', hueB: '#f97316' },
    { id: 'gaia-paints-jupiter-4th-seat',title:'gaia-paints-jupiter-4th-seat',seat:'Jupiter · Great Band',           gis: { lat: 44.46, lon: -110.8, k: 5.5,  label: 'Yellowstone · WetSpring' },   hueA: '#d97706', hueB: '#a855f7' },
    { id: 'gaia-paints-saturn-4th-seat', title:'gaia-paints-saturn-4th-seat', seat:'Saturn · O Cron Rings',          gis: { lat: 53.35, lon: -6.26,  k: 7.0,  label: 'Dublin · Far Witness' },      hueA: '#eab308', hueB: '#6366f1' }
  ];

  var state = {
    klein: false,
    unrolled: false,
    organState: {}, // id -> 0 (asleep), 1 (see: live expanding circle), 2 (touch: φ minor pane)
    foldedLayers: {},
    activeCronRings: [0, 1, 2],
    sexagesimal: '—',
    goldenPhase: '0.618',
    beats: 0,
    breaths: 0,
    bpm: 102,
    toggleMap: {},
    circleDrawerOpen: false,
    activeHookOrgan: 'chipmunk',
    activeHookMark: '??',
    hookHistory: ['?? chipmunk'],
    visionIdx: 0,
    skinAutoRotate: true,
    tubeSpineMode: 'both', // 'corona' | 'nestgate' | 'both' — nestgate.io as the central Tube Body spine!
    crossPoleShift: false, // 90° Cross-Pole perspective shift (L 0° Axial ⟳ ⊥ R 90° Cross ⇄ = SAME ONE EYE!)
    atlasGaze: { lat: 26.0, lon: -84.55, k: 1.04, nearName: 'Home · Michigan', core: true }
  };

  // PULL ALL 8 LAYERS UP BY DEFAULT: wake the anchor organ on every one of the 8 layers!
  ORGANS.forEach(function (o) { state.organState[o.id] = 0; });
  ['chipmunk', 'senses', 'klein', 'bigband', 'hub', 'crons', 'apu', 'terra'].forEach(function (id) {
    state.organState[id] = 1;
  });

  function byId(id) { return document.getElementById(id); }

  function resolveOrganUrl(url) {
    return url;
  }

  function syncOutToGaiaOne(hookEvt) {
    if (!global.gaiaOne || !global.gaiaOne.set) return;
    var woken = ORGANS.filter(function (o) { return state.organState[o.id] > 0; }).map(function (o) { return o.id; });
    var front = null;
    ORGANS.forEach(function (o) { if (state.organState[o.id] === 2) front = o.id; });
    var payload = {
      klein: state.klein,
      woken: woken,
      front: front,
      crons: state.activeCronRings.map(String)
    };
    if (hookEvt) payload.hook = hookEvt;
    global.gaiaOne.set(payload);
  }

  // =========================================================================
  // THE ? / ?? / ??? / O HOOK ENGINE
  // =========================================================================
  function pullHook(mark, target, opts) {
    opts = opts || {};
    var norm = String(mark || '?').trim();
    if (norm === '○' || norm === '◉' || norm === '◯' || norm === '0') norm = 'O';
    var organ = ORGANS.find(function (o) { return o.id === target || o.layer === target; }) || ORGANS[0];
    var ts = Date.now();
    state.activeHookOrgan = organ.id;
    state.activeHookMark = norm;
    var tag = norm + ' ' + organ.id;
    if (state.hookHistory[0] !== tag) {
      state.hookHistory.unshift(tag);
      if (state.hookHistory.length > 6) state.hookHistory.length = 6;
    }
    var linkDef = HOOK_LINKS[organ.id];
    if (linkDef && Array.isArray(linkDef.rings)) {
      linkDef.rings.forEach(function (r) {
        if (state.activeCronRings.indexOf(r) < 0) state.activeCronRings.push(r);
      });
    }
    if (!opts.skipGis && linkDef && linkDef.gis && global.hudGis && typeof global.hudGis.send === 'function') {
      if (linkDef.gis.pin) global.hudGis.send({ op: 'pin', id: linkDef.gis.pin, k: 12 });
      else if (typeof linkDef.gis.lat === 'number') global.hudGis.send({ op: 'fly', lat: linkDef.gis.lat, lon: linkDef.gis.lon, k: 1.15, dial: false, core: true });
    }

    // Forward into hook-keys.js if loaded on hud.primals.eco
    if (global._hooks && typeof global._hooks.call === 'function' && norm.charAt(0) === '?') {
      try {
        global._hooks.call({ hooks: norm.split(''), body: target || organ.id, raw: norm + ' ' + (target || organ.id) }, 'human');
      } catch (_) {}
    }

    if (norm === '?') {
      // 1-MARK HOOK: Button / 1D immediate pulse + wake organ circle on corona
      if (state.organState[organ.id] === 0) state.organState[organ.id] = 1;
      announceHook('? button hook → woke ' + organ.label + ' on ' + organ.layer + ' (' + organ.face + ')', '#58a6ff');
    } else if (norm === '??') {
      // 2-MARK HOOK: Bi-state toggle + Cis↔Trans Klein fold
      var key = target || 'klein';
      state.toggleMap[key] = !state.toggleMap[key];
      if (key === 'klein' || opts.foldKlein) {
        state.klein = !state.klein;
      } else {
        state.organState[organ.id] = state.organState[organ.id] ? 0 : 1;
      }
      if (opts.buttonEl) {
        opts.buttonEl.setAttribute('aria-pressed', state.toggleMap[key] ? 'true' : 'false');
        opts.buttonEl.classList.toggle('ng-hook-on', !!state.toggleMap[key]);
      }
      announceHook('?? toggle hook → ' + key + ' ' + (state.toggleMap[key] ? 'ON (folded)' : 'OFF (upright)'), '#bc8cff');
    } else if (norm === '???') {
      // 3-MARK HOOK: Deep 3-state cycle (0 asleep → 1 round bubble → 2 φ 38.2% minor pane) + Big Band GA sort
      var nextState = ((state.organState[organ.id] || 0) + 1) % 3;
      if (nextState === 2) {
        ORGANS.forEach(function (o) { if (o.id !== organ.id && state.organState[o.id] === 2) state.organState[o.id] = 1; });
      }
      state.organState[organ.id] = nextState;
      if (global.ChipmunkBigBandHUD && global._ngBigBandSynth) {
        try { global._ngBigBandSynth.evolveNow(); } catch (_) {}
      }
      var modeNames = ['asleep', 'see (live bubble)', 'touch (φ 38.2% pane)'];
      announceHook('??? deep hook → ' + organ.label + ' → ' + modeNames[nextState], '#3fb950');
    } else if (norm === 'O') {
      // O CIRCLE HOOK: Hooks active Cron Rings + Expanding Bubbles (nestgate.io discs / bubble-pop / irreducible)
      if (target === 'pop' && global._bubblePop && typeof global._bubblePop.activate === 'function') {
        global._bubblePop.activate();
      } else if (target === 'irreducible') {
        var irr = byId('irreducible');
        if (irr) irr.style.display = irr.style.display === 'none' ? 'block' : 'none';
      } else {
        state.circleDrawerOpen = !state.circleDrawerOpen;
        var drawer = byId('ng-circle-drawer');
        if (drawer) drawer.classList.toggle('open', state.circleDrawerOpen);
      }
      announceHook('O circle hook → cron rings [' + state.activeCronRings.join(',') + '] · bubbles ' + (state.circleDrawerOpen ? 'EXPANDED' : 'DOCKED'), '#ffd93d');
    }

    renderAll();
    syncOutToGaiaOne({ mark: norm, target: target || organ.id, layer: organ.layer, mode: String(state.organState[organ.id] || 0), ts: ts });
    return state;
  }

  function announceHook(text, color) {
    var toast = byId('ng-hook-toast');
    if (toast) {
      toast.textContent = text;
      toast.style.borderColor = color || '#5aad72';
      toast.style.color = color || '#e6edf3';
      toast.classList.add('show');
      clearTimeout(toast._t);
      toast._t = setTimeout(function () { toast.classList.remove('show'); }, 3200);
    }
    var log = byId('log');
    if (log) {
      var d = document.createElement('div');
      d.className = 'entry';
      d.innerHTML = '<div class="who chipmunk">hook</div><div class="msg" style="color:' + (color || '#5aad72') + '">' + text + '</div>';
      log.prepend(d);
    }
  }

  // =========================================================================
  // LIVE AMOEBA / PULSE / CRON RING POLLER
  // =========================================================================
  function pollOrganism() {
    fetch('/amoeba')
      .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
      .then(function (d) {
        var t = d.temporal || {};
        var p = d.pulse || {};
        var h = p.heart || {};
        var l = p.lung || {};
        if (Array.isArray(t.active_cron_rings) && t.active_cron_rings.length) {
          state.activeCronRings = t.active_cron_rings;
        }
        if (t.sexagesimal) state.sexagesimal = t.sexagesimal;
        if (t.golden_phase != null) state.goldenPhase = String(t.golden_phase);
        state.beats = h.total_beats || p.total_beats || state.beats + 4;
        state.breaths = l.total_breaths || p.total_breaths || Math.floor(state.beats / 4);
        state.bpm = +(h.bpm || p.bpm || state.bpm).toFixed(1);
        renderCronDrawer();
        syncOutToGaiaOne();
      })
      .catch(function () {
        // Organic local fallback when offline/static: rotate cron phase with beats & breaths
        state.beats += 4;
        state.breaths += 1;
        var step = Math.floor(state.beats / 4) % 7;
        state.activeCronRings = [0, 1, step];
        renderCronDrawer();
      });
  }

  // =========================================================================
  // STYLES & UI SURFACES (8-Layer Corona + Unrolled Board + O Cron Bubble Drawer + φ Minor Pane)
  // =========================================================================
  function injectStyles() {
    if (byId('ng-bridge-styles')) return;
    var st = document.createElement('style');
    st.id = 'ng-bridge-styles';
    st.textContent = [
      '.ng-hook-strip{display:inline-flex;align-items:center;gap:4px;margin-left:4px;flex-wrap:wrap}',
      '.ng-hk-btn{font:700 10px "JetBrains Mono",ui-monospace,monospace;padding:2px 8px;border-radius:999px;border:1px solid #2a3444;background:#0e131b;color:#c9d1d9;cursor:pointer;transition:all .16s;line-height:1.4}',
      '.ng-hk-btn:hover{transform:translateY(-1px);border-color:#58a6ff;color:#fff}',
      '.ng-hk-btn[data-hk="?"]{border-color:rgba(88,166,255,.45);color:#58a6ff}',
      '.ng-hk-btn[data-hk="??"]{border-color:rgba(188,140,255,.45);color:#bc8cff}',
      '.ng-hk-btn[data-hk="???"]{border-color:rgba(63,185,80,.45);color:#3fb950}',
      '.ng-hk-btn[data-hk="O"]{border-color:rgba(255,217,61,.55);color:#ffd93d}',
      '.ng-hk-btn.active,.ng-hook-on{background:rgba(90,173,114,.24)!important;box-shadow:0 0 12px rgba(90,173,114,.35)}',
      '#ng-hook-toast{position:fixed;top:58px;right:14px;z-index:9600;background:rgba(10,14,20,.94);border:1px solid #5aad72;border-radius:999px;padding:5px 13px;font:11px "JetBrains Mono",monospace;color:#e6edf3;pointer-events:none;opacity:0;transform:translateY(-6px);transition:all .2s}',
      '#ng-hook-toast.show{opacity:1;transform:translateY(0)}',
      /* O Circle Cron & Expanding Bubble Drawer */
      '#ng-circle-drawer{position:fixed;right:14px;bottom:52px;z-index:9300;width:min(420px,94vw);background:rgba(10,13,19,.96);border:1px solid rgba(255,217,61,.4);border-radius:16px;padding:12px 14px;color:#e6edf3;font:11px "JetBrains Mono",monospace;box-shadow:0 18px 50px rgba(0,0,0,.7);display:none;backdrop-filter:blur(12px)}',
      '#ng-circle-drawer.open{display:block}',
      '.ng-cron-rings{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}',
      '.ng-cron-pill{display:inline-flex;align-items:center;gap:5px;padding:3px 9px;border-radius:999px;border:1px solid #222a36;background:#0d1117;font-size:9.5px;color:#8b949e;cursor:pointer;transition:all .2s}',
      '.ng-cron-pill.lit{color:#fff;border-color:var(--cc,#ffd93d);box-shadow:0 0 12px color-mix(in srgb,var(--cc,#ffd93d) 40%,transparent);transform:scale(1.05)}',
      '.ng-bubble-strip{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px;align-items:center}',
      '.ng-mini-bubble{width:46px;height:46px;border-radius:50%;border:1.5px solid var(--lc,#5aad72);background:#0b0f16;color:var(--lc,#5aad72);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:8px;cursor:pointer;transition:transform .28s cubic-bezier(.2,.9,.3,1),box-shadow .25s;text-align:center;padding:2px}',
      '.ng-mini-bubble:hover,.ng-mini-bubble.awake{transform:scale(1.26);z-index:4;box-shadow:0 0 18px color-mix(in srgb,var(--lc,#5aad72) 45%,transparent);background:#111923}',
      /* Full NestGate 8-Layer Pulled-Up Tube Body Viewpoint inside hud.primals.eco */
      '#hud-nestgate-layers{padding:10px 12px 64px;color:#e0dcd6;font-family:"JetBrains Mono","Courier New",monospace}',
      '.ng-toolbar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between;margin-bottom:10px;padding:8px 10px;background:#0d1117;border:1px solid rgba(90,173,114,.45);border-radius:10px}',
      /* 3-Column Pulled-Up Layout: CIS (8 layers) | nestgate.io TUBE BODY + CROSS-POLE | TRANS (8 layers) */
      '.ng-pulled-grid{display:grid;grid-template-columns:minmax(230px,1fr) minmax(320px,430px) minmax(230px,1fr);gap:10px;align-items:start}',
      '@media(max-width:1024px){.ng-pulled-grid{grid-template-columns:1fr}}',
      '.ng-col-stack{display:flex;flex-direction:column;gap:6px}',
      '.ng-col-hdr{padding:5px 9px;border-radius:7px;font-size:10px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;display:flex;align-items:center;justify-content:space-between;background:#0b1018;border:1px solid #1f2937}',
      '.ng-col-hdr.cis{border-color:rgba(0,191,165,.5);color:#5eead4}',
      '.ng-col-hdr.trans{border-color:rgba(255,145,0,.5);color:#fdba74}',
      '.ng-tube-spine{position:sticky;top:54px;display:flex;flex-direction:column;gap:8px;background:rgba(9,13,20,.94);border:1.5px solid rgba(90,173,114,.5);border-radius:12px;padding:10px;box-shadow:0 0 28px rgba(90,173,114,.12)}',
      '@media(max-width:1024px){.ng-tube-spine{position:static;order:-1}}',
      '.ng-tube-iframe-wrap{width:100%;height:420px;border-radius:9px;overflow:hidden;border:1px solid rgba(212,175,55,.45);background:#06080c}',
      '.ng-tube-iframe-wrap iframe{width:100%;height:100%;border:0;background:#06080c}',
      /* Phase-Locked 1 Hz Spinning Cross-Pole Bars (ONE bar seen from 4 places: up ⟳, down ⟲, near ⇄, far ⇆) */
      '.ng-pole{transform-box:fill-box;transform-origin:50% 50%}',
      '.ng-pole rect{fill:#576574}',
      '.ng-pole rect.lit{fill:#fde68a}',
      '.ng-pole.north{animation:ng-bar-up 1s linear infinite}',
      '.ng-pole.south{transform:rotate(180deg);animation:ng-bar-down 1s linear infinite}',
      '.ng-pole.near{animation:ng-bar-near 1s cubic-bezier(.37,0,.63,1) infinite}',
      '.ng-pole.far{transform:scaleX(-1);animation:ng-bar-far 1s cubic-bezier(.37,0,.63,1) infinite}',
      '@keyframes ng-bar-up{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}',
      '@keyframes ng-bar-down{from{transform:rotate(180deg)}to{transform:rotate(-180deg)}}',
      '@keyframes ng-bar-near{0%,100%{transform:scaleX(1)}50%{transform:scaleX(-1)}}',
      '@keyframes ng-bar-far{0%,100%{transform:scaleX(-1)}50%{transform:scaleX(1)}}',
      '.ng-bar-hit{cursor:pointer}',
      '.ng-bar-hit:hover text{fill:#fef08a!important}',
      '.ng-inline-spinbar{display:inline-block;width:18px;height:4px;border-radius:2px;background:linear-gradient(90deg,#576574 50%,#fde68a 50%);vertical-align:middle;margin:0 3px;animation:ng-bar-near 1s cubic-bezier(.37,0,.63,1) infinite}',
      '.ng-stage{position:relative;width:100%;aspect-ratio:1;max-width:410px;margin:0 auto}',
      '.ng-stage svg{width:100%;height:100%;display:block;overflow:visible}',
      '.ng-discs{position:absolute;inset:0;pointer-events:none}',
      '.ng-bubble{--z:1;position:absolute;left:calc(var(--x) - var(--d)*var(--z)/2);top:calc(var(--y) - var(--d)*var(--z)/2);width:calc(var(--d)*var(--z));aspect-ratio:1;border-radius:50%;overflow:hidden;pointer-events:auto;cursor:pointer;background:#0d1117;border:1.5px solid var(--lc,#5aad72);color:var(--lc,#5aad72);font:8.5px/1.15 "JetBrains Mono",monospace;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;transition:left .45s ease,top .45s ease,width .45s cubic-bezier(.2,.9,.3,1),box-shadow .3s}',
      '.ng-bubble:hover,.ng-bubble:focus-visible{--z:2.35;z-index:20;box-shadow:0 0 24px rgba(90,173,114,.4)}',
      '.ng-bubble.see{background:#05070c;box-shadow:0 0 14px color-mix(in srgb,var(--lc) 45%,transparent)}',
      '.ng-bubble.touch{--z:2.6;z-index:25;border-width:2.5px}',
      '.ng-bubble iframe{position:absolute;left:0;top:0;width:1280px;height:800px;border:0;transform-origin:0 0;transform:scale(.055);pointer-events:none;opacity:.92}',
      '.ng-bubble .hk-tag{font-size:7px;opacity:.75;color:#e6edf3}',
      '.ng-face-card{background:#0d1117;border:1px solid #1e2430;border-left:3px solid var(--lc,#5aad72);border-radius:6px;padding:7px 9px}',
      '.ng-face-card.trans{border-left:1px solid #1e2430;border-right:3px solid var(--lc,#5aad72)}',
      '.ng-face-head{display:flex;justify-content:space-between;font-size:9.5px;text-transform:uppercase;letter-spacing:.1em;color:#8b949e;margin-bottom:5px}',
      '.ng-organ-chip{display:inline-flex;align-items:center;gap:4px;margin:2px 3px 2px 0;padding:2px 8px;border-radius:999px;border:1px solid #252d3a;background:#121720;color:#c9d1d9;font:9.5px "JetBrains Mono",monospace;cursor:pointer}',
      '.ng-organ-chip.awake{border-color:var(--lc);color:var(--lc);background:rgba(90,173,114,.1)}',
      /* φ 38.2% Minor Pane when an organ bubble is expanded to state 2 (touch) */
      '#ng-phi-pane{position:fixed;top:0;right:0;width:min(38.2vw,540px);height:100vh;z-index:9400;background:#08090b;border-left:2px solid #5aad72;display:none;flex-direction:column;box-shadow:-16px 0 48px rgba(0,0,0,.75)}',
      '#ng-phi-pane.open{display:flex}',
      '#ng-phi-head{display:flex;align-items:center;justify-content:space-between;padding:6px 10px;background:#0d1117;border-bottom:1px solid #1e2228;font:10px "JetBrains Mono",monospace;color:#8b949e}',
      '#ng-phi-frame{flex:1;width:100%;border:0;background:#08090b}',
      /* Live Hook-Link Chain Bar & Rotating SKIN Gaze Viewport */
      '#ng-hook-chain{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin:4px auto 8px;padding:6px 10px;max-width:1100px;background:rgba(11,15,22,.92);border:1px solid rgba(88,166,255,.32);border-radius:10px;font:10px "JetBrains Mono",ui-monospace,monospace;color:#c9d1d9}',
      '#ng-hook-chain .hc-lbl{color:#8b949e;font-size:9px;text-transform:uppercase;letter-spacing:.08em}',
      '#ng-hook-chain .hc-sep{color:#30363d}',
      '.ng-organ-row{display:flex;flex-wrap:wrap;align-items:center;gap:3px;margin:3px 0}',
      '.ng-mini-hk{font:700 8.5px "JetBrains Mono",monospace;padding:1px 5px;border-radius:999px;border:1px solid #263142;background:#0a0e14;color:#8b949e;cursor:pointer}',
      '.ng-mini-hk:hover{border-color:#58a6ff;color:#fff}',
      '.ng-skin-card{grid-column:1 / -1;background:#080c12;border:1px solid rgba(90,173,114,.5);border-radius:8px;padding:8px 10px;display:grid;grid-template-columns:168px 1fr;gap:10px;align-items:center}',
      '@media(max-width:560px){.ng-skin-card{grid-template-columns:1fr}}',
      '.ng-skin-frame{position:relative;width:100%;height:102px;border-radius:6px;overflow:hidden;border:1px solid rgba(90,173,114,.45);background:#050810}',
      '.ng-skin-frame img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:2}',
      '.ng-skin-badge{position:absolute;left:5px;bottom:5px;z-index:3;background:rgba(5,8,14,.86);border:1px solid rgba(90,173,114,.55);color:#7ee787;padding:1px 6px;border-radius:4px;font-size:8.5px}'
    ].join('\n');
    document.head.appendChild(st);
  }

  function ensureGlobalChrome() {
    injectStyles();

    if (!byId('ng-hook-toast')) {
      var toast = document.createElement('div');
      toast.id = 'ng-hook-toast';
      document.body.appendChild(toast);
    }

    if (!byId('ng-phi-pane')) {
      var pane = document.createElement('aside');
      pane.id = 'ng-phi-pane';
      pane.setAttribute('aria-label', 'NestGate φ 38.2% Organ Bubble Pane');
      pane.innerHTML =
        '<div id="ng-phi-head">' +
          '<span id="ng-phi-title">φ 38.2% · organ bubble</span>' +
          '<div style="display:flex;gap:6px">' +
            '<a id="ng-phi-ext" href="/nestgate" target="_blank" rel="noopener" style="color:#58a6ff;text-decoration:none">↗ open</a>' +
            '<button type="button" id="ng-phi-close" style="background:#161b22;border:1px solid #30363d;color:#e6edf3;border-radius:6px;padding:1px 8px;cursor:pointer;font:inherit">Esc ×</button>' +
          '</div>' +
        '</div>' +
        '<iframe id="ng-phi-frame" title="Expanded NestGate Organ Bubble" src="about:blank"></iframe>';
      document.body.appendChild(pane);
      byId('ng-phi-close').onclick = function () {
        ORGANS.forEach(function (o) { if (state.organState[o.id] === 2) state.organState[o.id] = 1; });
        renderAll();
        syncOutToGaiaOne();
      };
    }

    if (!byId('ng-circle-drawer')) {
      var dr = document.createElement('div');
      dr.id = 'ng-circle-drawer';
      dr.innerHTML =
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">' +
          '<span style="color:#ffd93d;font-weight:700">◯ CRON RINGS &amp; EXPANDING BUBBLES (O HOOK)</span>' +
          '<button type="button" id="ng-drawer-close" style="background:none;border:0;color:#8b949e;cursor:pointer;font-size:14px">×</button>' +
        '</div>' +
        '<div style="font-size:9.5px;color:#8b949e" id="ng-cron-meta">sexagesimal — · φ — · beats 0 · breaths 0</div>' +
        '<div class="ng-cron-rings" id="ng-cron-list"></div>' +
        '<div style="font-size:9px;color:#6e7681;margin-top:4px">EXPANDING NESTGATE LAYER BUBBLES (hover grows · click wakes · 2nd click opens φ pane):</div>' +
        '<div class="ng-bubble-strip" id="ng-drawer-bubbles"></div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">' +
          '<button type="button" class="ng-hk-btn" data-hk="O" id="ng-trig-pop">◯ Bubble Pop (n-gon → π)</button>' +
          '<button type="button" class="ng-hk-btn" data-hk="??" id="ng-trig-klein">?? Invert Klein (cis↔trans)</button>' +
          '<button type="button" class="ng-hk-btn" data-hk="???" id="ng-trig-layers">??? Open All 8 Layers</button>' +
          '<a href="/chipmunk" class="ng-hk-btn" style="text-decoration:none;color:#5aad72;border-color:#5aad72">🐿️ /chipmunk</a>' +
        '</div>';
      document.body.appendChild(dr);
      byId('ng-drawer-close').onclick = function () {
        state.circleDrawerOpen = false;
        dr.classList.remove('open');
      };
      byId('ng-trig-pop').onclick = function () { pullHook('O', 'pop'); };
      byId('ng-trig-klein').onclick = function () { pullHook('??', 'klein', { foldKlein: true }); };
      byId('ng-trig-layers').onclick = function () {
        if (global.hudOne && typeof global.hudOne.show === 'function') global.hudOne.show('layers');
        state.circleDrawerOpen = false;
        dr.classList.remove('open');
      };
    }

    // Mount Hook Strip into #hud-one top bar on hud.primals.eco (senses.html)
    var hudBar = byId('hud-one');
    if (hudBar && !byId('ng-topbar-hooks')) {
      var strip = document.createElement('span');
      strip.id = 'ng-topbar-hooks';
      strip.className = 'ng-hook-strip';
      strip.innerHTML =
        '<button type="button" class="ng-hk-btn" data-hk="?" title="? Hook — 1D Button/Pulse: wake organ &amp; pull hook-keys">?</button>' +
        '<button type="button" class="ng-hk-btn" data-hk="??" title="?? Cross-Pole Hook — 90° Cross-Perspective Shift (near ⇄ ↔ far ⇆ / cis↔trans)"><span class="ng-inline-spinbar"></span>?? cross-pole</button>' +
        '<button type="button" class="ng-hk-btn" data-hk="???" title="??? Hook — Pull All 8 Layers Up around nestgate.io Tube Body">⬆ 8 layers · tube</button>' +
        '<button type="button" class="ng-hk-btn" data-hk="O" title="O Hook — Active Cron Rings &amp; Expanding NestGate Bubbles">O · crons</button>' +
        '<button type="button" class="ng-hk-btn" id="ng-bigband-pill" title="Rapping Chipmunk &amp; 6-VPS Sovereign Big Band (Beat+Breath OTP)" style="border-color:rgba(63,185,80,.55);color:#56d364">🐿️🎤 band</button>';
      var tabs = byId('hud-tabs');
      if (tabs) hudBar.insertBefore(strip, tabs);
      else hudBar.appendChild(strip);

      var btns = strip.querySelectorAll('button[data-hk]');
      btns[0].onclick = function () { pullHook('?', 'chipmunk', { buttonEl: this }); };
      btns[1].onclick = function () {
        state.crossPoleShift = !state.crossPoleShift;
        pullHook('??', 'klein', { foldKlein: true, buttonEl: this });
        document.dispatchEvent(new CustomEvent('gaia-cross-pole', { detail: { klein: state.klein, crossPoleShift: state.crossPoleShift } }));
      };
      btns[2].onclick = function () {
        ORGANS.forEach(function (o) { if (!state.organState[o.id]) state.organState[o.id] = 1; });
        if (global.hudOne && typeof global.hudOne.show === 'function') global.hudOne.show('layers');
        pullHook('???', 'senses', { buttonEl: this });
      };
      btns[3].onclick = function () { pullHook('O', 'crons', { buttonEl: this }); };
      byId('ng-bigband-pill').onclick = function () {
        if (global.ChipmunkBigBandHUD) {
          var bd = byId('cb-portal-backdrop');
          if (bd) bd.classList.remove('cb-docked');
          else global._ngBigBandSynth = global.ChipmunkBigBandHUD.mountEntryPortal();
        } else {
          pullHook('???', 'bigband');
        }
      };

      // Mount Live Hook-Link Chain & Skin Gaze Strip right below #hud-one!
      if (!byId('ng-hook-chain') && hudBar.parentNode) {
        var chain = document.createElement('div');
        chain.id = 'ng-hook-chain';
        chain.setAttribute('aria-label', 'Linked ? ?? ??? Hooks, O Cron Rings, and Rotating Gaia Skin Gaze');
        hudBar.parentNode.insertBefore(chain, hudBar.nextSibling);
      }
    }
  }

  // =========================================================================
  // =========================================================================
  // FULL 8-LAYER PULLED-UP TUBE BODY + SPINNING CROSS-POLE FOR hud.primals.eco
  // =========================================================================
  function lockSpinningBarsPhase(root) {
    try {
      (root || document).getAnimations({ subtree: true }).forEach(function (a) {
        if (a.animationName && a.animationName.indexOf('ng-bar-') === 0) {
          a.startTime = 0;
        }
      });
    } catch (_) {}
  }

  function resolveNestGateTubeUrl() {
    return '/nestgate#layers';
  }

  function buildHudLayersSection() {
    var sec = byId('hud-nestgate-layers');
    if (!sec) return;
    var tubeUrl = resolveNestGateTubeUrl();
    var extTubeUrl = 'https://nestgate.io/#layers';
    sec.innerHTML =
      '<div class="ng-toolbar">' +
        '<div>' +
          '<strong style="color:#5aad72">🪼 ALL 8 LAYERS PULLED UP · nestgate.io TUBE BODY &amp; ✚ SPINNING CROSS-POLE (??)</strong> ' +
          '<span style="font-size:10px;color:#8b949e" id="ng-corona-status">8/8 layers awake · cis ⇄ | ✚ tube 1.00 | ⇆ trans</span>' +
        '</div>' +
        '<div style="display:flex;flex-wrap:wrap;gap:5px;align-items:center">' +
          '<button type="button" class="ng-hk-btn" data-hk="?" id="ng-wake-all" title="Pull &amp; wake all 16 cis+trans organ bubbles across all 8 layers">⬆ Pull All 8 Layers Awake</button>' +
          '<button type="button" class="ng-hk-btn" id="ng-sleep-all">fold</button>' +
          '<button type="button" class="ng-hk-btn" data-hk="??" id="ng-invert-btn" title="Bind Cross-Pole ?? — Shift 90° Cross Perspective (near ⇄ ↔ far ⇆)"><span class="ng-inline-spinbar"></span>?? Cross-Pole Shift</button>' +
          '<button type="button" class="ng-hk-btn" data-hk="O" id="ng-crons-btn">O cron rings</button>' +
          '<button type="button" class="ng-hk-btn" id="ng-spine-mode-btn" style="border-color:rgba(212,175,55,.6);color:#fde68a" title="Cycle Tube Spine: Corona + nestgate.io / Corona Only / Live nestgate.io Only">🪼 Spine: Both</button>' +
          '<a href="' + extTubeUrl + '" target="_blank" rel="noopener" class="ng-hk-btn" style="text-decoration:none;color:#fde68a;border-color:#d4af37">↗ nestgate.io Tube</a>' +
          '<a href="/chipmunk" class="ng-hk-btn" style="text-decoration:none;color:#56d364;border-color:#56d364">🐿️ /chipmunk</a>' +
        '</div>' +
      '</div>' +
      '<div style="margin-bottom:9px;padding:6px 10px;border-radius:8px;background:rgba(15,23,42,.78);border:1px solid rgba(188,140,255,.35);font-size:10px;color:#cbd5e1;display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between">' +
        '<span><strong style="color:#d2a8ff">✚ ONE EYE · 90° CROSS-PERSPECTIVE SHIFT:</strong> Mobile <b style="color:#5eead4">L (0° Axial · ⟳ rings)</b> &amp; Browser <b style="color:#fdba74">R (90° Cross · ⇄ bars)</b> are <b>THE SAME ONE EYE</b> looking down vs across the <b>nestgate.io Tube Body</b>!</span>' +
        '<span style="color:#fde68a;font-weight:700">1 Hz Phase-Locked Bars: up ⟳ · down ⟲ · near ⇄ · ⇆ far</span>' +
      '</div>' +
      '<div class="ng-pulled-grid">' +
        '<div class="ng-col-stack">' +
          '<div class="ng-col-hdr cis" id="ng-hdr-left"><span>◀ CIS · IN · near ⇄ (8 Layers)</span><span>Mobile 0° ⟳</span></div>' +
          '<div class="ng-col-stack" id="ng-col-left"></div>' +
        '</div>' +
        '<div class="ng-tube-spine" id="ng-tube-spine">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:6px;padding:2px 4px;border-bottom:1px solid rgba(90,173,114,.25)">' +
            '<strong style="font-size:10.5px;color:#86efac;letter-spacing:.06em">🪼 THE TUBE BODY · nestgate.io</strong>' +
            '<span style="font-size:9.5px;color:#fde68a" id="ng-crosspole-readout">✚ CROSS-POLE: 0° CIS ⇄</span>' +
          '</div>' +
          '<div class="ng-stage" id="ng-stage">' +
            '<svg viewBox="0 0 1000 1000" id="ng-corona-svg" aria-label="8 NestGate layers, 1 Hz spinning cross-pole bars, cron rings, and expanding organ bubbles"></svg>' +
            '<div class="ng-discs" id="ng-discs"></div>' +
          '</div>' +
          '<div class="ng-tube-iframe-wrap" id="ng-tube-iframe-wrap">' +
            '<iframe id="ng-tube-body-iframe" src="' + tubeUrl + '" loading="lazy" title="nestgate.io — The Tube Body (8 Pulled-Up Layers &amp; Spinning Cross-Pole)"></iframe>' +
          '</div>' +
          '<div id="ng-skin-slot"></div>' +
        '</div>' +
        '<div class="ng-col-stack">' +
          '<div class="ng-col-hdr trans" id="ng-hdr-right"><span>TRANS · OUT · ⇆ far (8 Layers) ▶</span><span>Browser 90° ⇄</span></div>' +
          '<div class="ng-col-stack" id="ng-col-right"></div>' +
        '</div>' +
      '</div>';

    byId('ng-wake-all').onclick = function () {
      ORGANS.forEach(function (o) { if (!state.organState[o.id]) state.organState[o.id] = 1; });
      pullHook('?', 'chipmunk');
    };
    byId('ng-sleep-all').onclick = function () {
      ORGANS.forEach(function (o) { state.organState[o.id] = 0; });
      ['chipmunk', 'senses', 'klein', 'bigband', 'hub', 'crons', 'apu', 'terra'].forEach(function (id) { state.organState[id] = 1; });
      renderAll();
      syncOutToGaiaOne();
    };
    byId('ng-invert-btn').onclick = function () {
      state.crossPoleShift = !state.crossPoleShift;
      pullHook('??', 'klein', { foldKlein: true, buttonEl: this });
      document.dispatchEvent(new CustomEvent('gaia-cross-pole', { detail: { klein: state.klein, crossPoleShift: state.crossPoleShift } }));
    };
    byId('ng-crons-btn').onclick = function () {
      pullHook('O', 'crons', { buttonEl: this });
    };
    byId('ng-spine-mode-btn').onclick = function () {
      var modes = ['both', 'corona', 'nestgate'];
      var labels = { both: '🪼 Spine: Both', corona: '✚ Spine: Cross-Pole', nestgate: '🪼 Spine: nestgate.io' };
      state.tubeSpineMode = modes[(modes.indexOf(state.tubeSpineMode) + 1) % modes.length];
      this.textContent = labels[state.tubeSpineMode];
      var stg = byId('ng-stage'), ifw = byId('ng-tube-iframe-wrap');
      if (stg) stg.style.display = state.tubeSpineMode === 'nestgate' ? 'none' : '';
      if (ifw) {
        ifw.style.display = state.tubeSpineMode === 'corona' ? 'none' : '';
        ifw.style.height = state.tubeSpineMode === 'nestgate' ? '640px' : '420px';
      }
    };
  }

  function renderFaceCardHtml(L, actualFace) {
    var organsHere = ORGANS.filter(function (o) { return o.layer === L.id && o.face === actualFace; });
    var layerIdx = LAYER_META.findIndex(function (x) { return x.id === L.id; }) + 1;
    var chips = organsHere.map(function (o) {
      var st = state.organState[o.id] || 0;
      var isAct = state.activeHookOrgan === o.id;
      return '<div class="ng-organ-row">' +
        '<button type="button" class="ng-organ-chip' + (st > 0 ? ' awake' : '') + '" style="--lc:' + L.color + (isAct ? ';box-shadow:0 0 10px ' + L.color : '') + '" data-oid="' + o.id + '" title="' + o.say + '">' +
          '<span>' + o.label + (st === 2 ? ' ◉' : st === 1 ? ' ○' : '') + '</span>' +
        '</button>' +
        '<button type="button" class="ng-mini-hk" data-mhk="?" data-moid="' + o.id + '" title="? Wake &amp; link ' + o.label + '">?</button>' +
        '<button type="button" class="ng-mini-hk" data-mhk="??" data-moid="' + o.id + '" title="?? Cross-Pole toggle ' + o.label + '">??</button>' +
        '<button type="button" class="ng-mini-hk" data-mhk="???" data-moid="' + o.id + '" title="??? Expand φ-pane for ' + o.label + '">???</button>' +
        '<button type="button" class="ng-mini-hk" data-mhk="O" data-moid="' + o.id + '" title="O Link ' + o.label + ' to Cron &amp; GIS O-Rings">O</button>' +
      '</div>';
    }).join('');
    return '<div class="ng-face-card ' + actualFace + '" style="--lc:' + L.color + '">' +
      '<div class="ng-face-head"><span>L' + layerIdx + ' · ' + L.id + '</span><span>' + actualFace + (actualFace === 'cis' ? ' · in ⇄' : ' · out ⇆') + '</span></div>' +
      '<div>' + chips + '</div>' +
    '</div>';
  }

  function renderCoronaAndBoard() {
    var svgEl = byId('ng-corona-svg');
    var discsEl = byId('ng-discs');
    var leftCol = byId('ng-col-left');
    var rightCol = byId('ng-col-right');
    var skinSlot = byId('ng-skin-slot');
    if (!svgEl || !discsEl || !leftCol || !rightCol) return;

    var C = 500;
    var cisLeft = !state.klein;
    var parts = [];
    // Cis / Trans hemispheres
    parts.push('<path d="M500,38 A462,462 0 0 0 500,962 Z" fill="' + (cisLeft ? '#00bfa5' : '#ff9100') + '" fill-opacity="0.05"/>');
    parts.push('<path d="M500,38 A462,462 0 0 1 500,962 Z" fill="' + (cisLeft ? '#ff9100' : '#00bfa5') + '" fill-opacity="0.05"/>');
    // Equatorial Cross-Pole Axis (near ⇄ ↔ 0 · NULL ↔ ⇆ far)
    parts.push('<line x1="38" y1="500" x2="962" y2="500" stroke="#bc8cff" stroke-width="1.8" stroke-dasharray="5 5" stroke-opacity="0.65"/>');

    // 8 Layer Rings + 8 Edge-On Swinging Tube Bars along the central axis (showing Circle ⟳ = Bar ⇄ across 90° shift!)
    var ordered = state.klein ? LAYER_META.slice().reverse() : LAYER_META;
    var ringRadiusByLayer = {};
    ordered.forEach(function (L, i) {
      var r = 132 + i * 39;
      ringRadiusByLayer[L.id] = r;
      var anyAwake = ORGANS.some(function (o) { return o.layer === L.id && state.organState[o.id] > 0; });
      parts.push('<circle cx="500" cy="500" r="' + r + '" fill="none" stroke="' + L.color + '" stroke-opacity="' + (anyAwake ? '0.84' : '0.3') + '" stroke-width="' + (anyAwake ? '2.4' : '1.3') + '"/>');
      parts.push('<text x="500" y="' + (500 - r + 13) + '" text-anchor="middle" fill="' + L.color + '" font-size="13" font-family="monospace">' + L.id + '</text>');
      // Edge-on swinging bar at the top & bottom tube positions for each layer (90° cross-perspective projection!)
      var barY = 128 + i * 98;
      var barW = 34 + i * 8;
      parts.push(
        '<g class="ng-pole ' + (i % 2 === 0 ? 'near' : 'far') + '" opacity="0.52">' +
          '<rect x="' + (500 - barW) + '" y="' + (barY - 2) + '" width="' + barW + '" height="4" rx="2" fill="' + L.color + '"/>' +
          '<rect class="lit" x="500" y="' + (barY - 2) + '" width="' + barW + '" height="4" rx="2"/>' +
        '</g>'
      );
    });

    // Precompute every organ bubble's Corona (x, y) so we can draw live ? / ?? / ??? / O Hook-Link Nerve Arcs!
    var organCoords = {};
    ['cis', 'trans'].forEach(function (face) {
      var list = ORGANS.filter(function (o) { return o.face === face; });
      var side = (face === 'cis') !== state.klein ? -1 : 1;
      list.forEach(function (o, idx) {
        var r = ringRadiusByLayer[o.layer] || 220;
        var span = 0.82 * Math.PI;
        var m = -span / 2 + ((idx + 0.5) / list.length) * span;
        organCoords[o.id] = { x: C + side * r * Math.cos(m), y: C + r * Math.sin(m) };
      });
    });

    // Outer Active Cron Ring (O Hook)
    var cronR = 462;
    var cronCoords = {};
    parts.push('<circle cx="500" cy="500" r="' + cronR + '" fill="none" stroke="#ffd93d" stroke-opacity="0.35" stroke-dasharray="4 6"/>');
    CRON_RING_DEFS.forEach(function (cr, idx) {
      var ang = (idx / CRON_RING_DEFS.length) * Math.PI * 2 - Math.PI / 2;
      var cx = C + Math.cos(ang) * cronR;
      var cy = C + Math.sin(ang) * cronR;
      cronCoords[cr.ring] = { x: cx, y: cy, color: cr.color };
      var isLit = state.activeCronRings.indexOf(cr.ring) >= 0;
      parts.push('<circle cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" r="' + (isLit ? 10 : 5.5) + '" fill="' + cr.color + '" fill-opacity="' + (isLit ? '0.95' : '0.3') + '"><title>O cron ring ' + cr.ring + ': ' + cr.label + ' (' + cr.period + ')</title></circle>');
    });

    // Plumb Null-Polar Tube Axis (NULL 0.00 -> +90°N North Pole UP & -90°S South Pole DOWN)
    parts.push('<line x1="500" y1="500" x2="500" y2="54" stroke="#58a6ff" stroke-width="2.4" stroke-dasharray="6 4"/>');
    parts.push('<line x1="500" y1="500" x2="500" y2="946" stroke="#f0a968" stroke-width="2.4" stroke-dasharray="6 4"/>');

    // Live Hook-to-Hook & Hook-to-O-Ring Nerve Arcs from activeHookOrgan!
    var activeCoord = organCoords[state.activeHookOrgan];
    var activeLinks = HOOK_LINKS[state.activeHookOrgan];
    if (activeCoord && activeLinks) {
      (activeLinks.hooks || []).forEach(function (pair) {
        var peer = organCoords[pair[1]];
        if (peer) {
          var stroke = pair[0] === '?' ? '#58a6ff' : pair[0] === '??' ? '#bc8cff' : pair[0] === '???' ? '#3fb950' : '#ffd93d';
          parts.push('<path d="M' + activeCoord.x.toFixed(1) + ',' + activeCoord.y.toFixed(1) + ' Q500,500 ' + peer.x.toFixed(1) + ',' + peer.y.toFixed(1) + '" fill="none" stroke="' + stroke + '" stroke-width="2.2" stroke-opacity="0.84"/>');
        }
      });
      (activeLinks.rings || []).forEach(function (rIdx) {
        var rc = cronCoords[rIdx];
        if (rc) {
          parts.push('<line x1="' + activeCoord.x.toFixed(1) + '" y1="' + activeCoord.y.toFixed(1) + '" x2="' + rc.x.toFixed(1) + '" y2="' + rc.y.toFixed(1) + '" stroke="#ffd93d" stroke-width="1.5" stroke-dasharray="4 4" stroke-opacity="0.72"/>');
        }
      });
    }

    // =====================================================================
    // THE 4 PHASE-LOCKED 1 Hz SPINNING CROSS-POLE BARS (ONE BAR FROM 4 SEATS)
    // =====================================================================
    // 1. NORTH POLE: up ⟳ (+90°N)
    parts.push(
      '<g class="ng-bar-hit" data-pole-act="north">' +
        '<title>up ⟳ (+90°N North Pole) — 1 Hz clockwise axial bar · click to aim North Pole</title>' +
        '<circle cx="500" cy="36" r="26" fill="#090d16" fill-opacity="0.9" stroke="#58a6ff" stroke-width="1.6"/>' +
        '<g class="ng-pole north"><rect x="478" y="33" width="22" height="6" rx="3"/><rect class="lit" x="500" y="33" width="22" height="6" rx="3"/></g>' +
        '<text x="536" y="41" fill="#93c5fd" font-size="16" font-family="monospace" font-weight="bold">up ⟳ +90°N</text>' +
      '</g>'
    );
    // 2. SOUTH POLE: down ⟲ (-90°S)
    parts.push(
      '<g class="ng-bar-hit" data-pole-act="south">' +
        '<title>down ⟲ (-90°S South Pole) — 1 Hz counter-clockwise axial bar · click to aim South Pole</title>' +
        '<circle cx="500" cy="964" r="26" fill="#090d16" fill-opacity="0.9" stroke="#f0a968" stroke-width="1.6"/>' +
        '<g class="ng-pole south"><rect x="478" y="961" width="22" height="6" rx="3"/><rect class="lit" x="500" y="961" width="22" height="6" rx="3"/></g>' +
        '<text x="536" y="969" fill="#fdba74" font-size="16" font-family="monospace" font-weight="bold">down ⟲ -90°S</text>' +
      '</g>'
    );
    // 3. LEFT CROSS-POLE: near ⇄ (CIS / Mobile 0° -> Edge-on Cross Bar)
    parts.push(
      '<g class="ng-bar-hit" data-pole-act="near">' +
        '<title>near ⇄ (Cross-Pole ??) — Same 1 Hz bar seen edge-on from CIS / near · click for ?? Cross-Pole Shift</title>' +
        '<rect x="6" y="476" width="96" height="48" rx="10" fill="#090d16" fill-opacity="0.92" stroke="' + (cisLeft ? '#2dd4bf' : '#fb923c') + '" stroke-width="1.6"/>' +
        '<g class="ng-pole near"><rect x="30" y="497" width="24" height="6" rx="3"/><rect class="lit" x="54" y="497" width="24" height="6" rx="3"/></g>' +
        '<text x="54" y="466" text-anchor="middle" fill="' + (cisLeft ? '#5eead4' : '#fdba74') + '" font-size="15" font-family="monospace" font-weight="bold">' + (cisLeft ? 'near ⇄ cis' : 'near ⇄ trans') + '</text>' +
      '</g>'
    );
    // 4. RIGHT CROSS-POLE: ⇆ far (TRANS / Browser 90° -> Mirrored Edge-on Cross Bar)
    parts.push(
      '<g class="ng-bar-hit" data-pole-act="far">' +
        '<title>⇆ far (Cross-Pole ??) — Same 1 Hz bar seen from TRANS / far · click for ?? Cross-Pole Shift</title>' +
        '<rect x="898" y="476" width="96" height="48" rx="10" fill="#090d16" fill-opacity="0.92" stroke="' + (cisLeft ? '#fb923c' : '#2dd4bf') + '" stroke-width="1.6"/>' +
        '<g class="ng-pole far"><rect x="922" y="497" width="24" height="6" rx="3"/><rect class="lit" x="946" y="497" width="24" height="6" rx="3"/></g>' +
        '<text x="946" y="466" text-anchor="middle" fill="' + (cisLeft ? '#fdba74' : '#5eead4') + '" font-size="15" font-family="monospace" font-weight="bold">' + (cisLeft ? '⇆ far trans' : '⇆ far cis') + '</text>' +
      '</g>'
    );

    // Terra 1.00 / .55 / .19 + NULL 0.00 + BOUND CENTRAL CROSS-POLE (✚ ??)
    parts.push('<g class="ng-bar-hit" data-pole-act="cross">' +
      '<title>✚ BOUND CROSS-POLE (??) — Null 0.00 Tube Core · Click to shift 90° Cross Perspective</title>' +
      '<circle cx="500" cy="500" r="84" fill="#143a66" fill-opacity="0.6" stroke="#5aad72" stroke-width="2.2"/>' +
      '<circle cx="500" cy="500" r="48" fill="none" stroke="#d4af37" stroke-opacity="0.78" stroke-width="1.8"/>' +
      '<g class="ng-pole north" opacity="0.88"><rect x="466" y="498" width="34" height="4" rx="2"/><rect class="lit" x="500" y="498" width="34" height="4" rx="2"/></g>' +
      '<g class="ng-pole near" opacity="0.92"><rect x="498" y="466" width="4" height="34" rx="2" fill="#2dd4bf"/><rect x="498" y="500" width="4" height="34" rx="2" fill="#fde68a"/></g>' +
      '<circle cx="500" cy="500" r="18" fill="#090d14" stroke="#fde68a" stroke-opacity="0.95" stroke-width="2.2"/>' +
      '<text x="500" y="489" text-anchor="middle" fill="#fde68a" font-size="13" font-family="monospace" font-weight="bold">✚ ?? POLE</text>' +
      '<text x="500" y="528" text-anchor="middle" fill="#e8f6ee" font-size="13" font-family="monospace">tube 1.00</text>' +
    '</g>');

    svgEl.setAttribute('data-polar-locked', '1');
    svgEl.innerHTML = parts.join('');
    lockSpinningBarsPhase(svgEl);

    svgEl.querySelectorAll('.ng-bar-hit').forEach(function (g) {
      g.onclick = function () {
        var act = g.getAttribute('data-pole-act');
        if (act === 'north') {
          if (global.hudGis) global.hudGis.send({ op: 'fly', lat: 89.9, lon: 0, k: 1.45, dial: false, core: true });
          pullHook('?', 'senses', { skipGis: true });
        } else if (act === 'south') {
          if (global.hudGis) global.hudGis.send({ op: 'fly', lat: -89.9, lon: 0, k: 1.45, dial: false, core: true });
          pullHook('?', 'terra', { skipGis: true });
        } else {
          state.crossPoleShift = !state.crossPoleShift;
          pullHook('??', 'klein', { foldKlein: true });
          document.dispatchEvent(new CustomEvent('gaia-cross-pole', { detail: { klein: state.klein, crossPoleShift: state.crossPoleShift, pole: act } }));
        }
      };
    });

    // Expanding Organ Bubbles (.ng-bubble) on each ring
    ['cis', 'trans'].forEach(function (face) {
      var list = ORGANS.filter(function (o) { return o.face === face; });
      list.forEach(function (o) {
        var pt = organCoords[o.id] || { x: C, y: C };
        var x = pt.x, y = pt.y;
        var layerColor = (LAYER_META.find(function (l) { return l.id === o.layer; }) || {}).color || '#5aad72';
        var el = byId('ng-bub-' + o.id);
        if (!el) {
          el = document.createElement('div');
          el.id = 'ng-bub-' + o.id;
          el.className = 'ng-bubble';
          el.tabIndex = 0;
          el.setAttribute('role', 'button');
          el.onclick = function () {
            var next = ((state.organState[o.id] || 0) + 1) % 3;
            if (next === 2) {
              ORGANS.forEach(function (other) { if (other.id !== o.id && state.organState[other.id] === 2) state.organState[other.id] = 1; });
            }
            state.organState[o.id] = next;
            announceHook(o.hook + ' bubble → ' + o.label + ' (' + ['asleep', 'see', 'touch φ-pane'][next] + ')', layerColor);
            renderAll();
            syncOutToGaiaOne();
          };
          discsEl.appendChild(el);
        }
        var st = state.organState[o.id] || 0;
        el.className = 'ng-bubble' + (st === 1 ? ' see' : st === 2 ? ' touch' : '');
        el.style.setProperty('--lc', layerColor);
        el.style.setProperty('--x', (x / 10).toFixed(2) + '%');
        el.style.setProperty('--y', (y / 10).toFixed(2) + '%');
        el.style.setProperty('--d', '7.2%');
        el.title = o.layer + ' · ' + o.face + ' · ' + o.label + ' [' + o.hook + '] — ' + o.say;

        if (st > 0 && !el.querySelector('iframe')) {
          el.innerHTML = '<iframe src="' + resolveOrganUrl(o.url) + '" loading="lazy" title="' + o.label + '"></iframe>';
        } else if (st === 0 && el.querySelector('iframe')) {
          el.innerHTML = '';
        }
        if (st === 0) {
          el.innerHTML = '<span class="hk-tag">' + o.hook + '</span><span>' + o.label + '</span>';
        }
      });
    });

    // Update Column Headers + All 8 Pulled-Up CIS & TRANS Layer Stacks around the Tube Body!
    var leftFace = state.klein ? 'trans' : 'cis';
    var rightFace = state.klein ? 'cis' : 'trans';
    var hdrL = byId('ng-hdr-left'), hdrR = byId('ng-hdr-right'), cpRead = byId('ng-crosspole-readout');
    if (hdrL) {
      hdrL.className = 'ng-col-hdr ' + leftFace;
      hdrL.innerHTML = leftFace === 'cis'
        ? '<span>◀ CIS · IN · near ⇄ (8 Layers)</span><span>Mobile 0° ⟳</span>'
        : '<span>◀ TRANS · OUT · near ⇄ (Klein Inverted)</span><span>Shifted 90° ⇄</span>';
    }
    if (hdrR) {
      hdrR.className = 'ng-col-hdr ' + rightFace;
      hdrR.innerHTML = rightFace === 'trans'
        ? '<span>TRANS · OUT · ⇆ far (8 Layers) ▶</span><span>Browser 90° ⇄</span>'
        : '<span>CIS · IN · ⇆ far (Klein Inverted) ▶</span><span>Shifted 0° ⟳</span>';
    }
    if (cpRead) {
      cpRead.textContent = state.klein
        ? '✚ CROSS-POLE: 90°/180° SHIFTED (TRANS ⇄ CIS)'
        : '✚ CROSS-POLE: 0° UPRIGHT (CIS ⇄ TRANS)';
    }

    leftCol.innerHTML = ordered.map(function (L) { return renderFaceCardHtml(L, leftFace); }).join('');
    rightCol.innerHTML = ordered.map(function (L) { return renderFaceCardHtml(L, rightFace); }).join('');

    [leftCol, rightCol].forEach(function (col) {
      col.querySelectorAll('.ng-organ-chip').forEach(function (btn) {
        btn.onclick = function () {
          var oid = btn.getAttribute('data-oid');
          var o = ORGANS.find(function (x) { return x.id === oid; });
          if (o) pullHook(o.hook || '???', o.id);
        };
      });
      col.querySelectorAll('.ng-mini-hk').forEach(function (btn) {
        btn.onclick = function () {
          pullHook(btn.getAttribute('data-mhk'), btn.getAttribute('data-moid'), { buttonEl: btn });
        };
      });
    });

    // Rotating SKIN Gaze Card docked cleanly in #ng-skin-slot inside the central Tube Body spine
    var vis = GAIA_VISIONS[state.visionIdx % GAIA_VISIONS.length];
    var gz = state.atlasGaze || {};
    var gzText = (gz.nearName ? gz.nearName + ' · ' : '') +
      (typeof gz.lat === 'number' ? Math.abs(gz.lat).toFixed(1) + '°' + (gz.lat < 0 ? 'S ' : 'N ') + Math.abs(gz.lon).toFixed(1) + '°' + (gz.lon < 0 ? 'W' : 'E') : 'Earth Sphere');

    if (skinSlot) {
      skinSlot.innerHTML =
        '<div class="ng-skin-card" style="grid-column:auto;margin-bottom:0">' +
          '<div class="ng-skin-frame" style="background:radial-gradient(circle at 32% 36%,' + vis.hueA + ' 0%,#090d16 58%),radial-gradient(circle at 72% 32%,' + vis.hueB + ' 0%,transparent 52%)">' +
            '<svg viewBox="0 0 180 104" style="position:absolute;inset:0;width:100%;height:100%;opacity:.85">' +
              '<ellipse cx="56" cy="44" rx="22" ry="13" fill="none" stroke="#ffd93d" stroke-width="1.2" opacity=".8"/>' +
              '<circle cx="56" cy="44" r="4" fill="#ffd93d"/>' +
              '<ellipse cx="124" cy="42" rx="22" ry="13" fill="none" stroke="#58a6ff" stroke-width="1.2" opacity=".85"/>' +
              '<circle cx="124" cy="42" r="4" fill="#58a6ff"/>' +
              '<path d="M46,74 Q90,94 134,74" fill="none" stroke="#5aad72" stroke-width="1.8" opacity=".85"/>' +
            '</svg>' +
            '<img src="https://nestgate.io/data/paintings/' + vis.id + '.jpg" alt="' + vis.title + '" onerror="this.style.display=\'none\'">' +
            '<span class="ng-skin-badge">' + vis.title + '</span>' +
          '</div>' +
          '<div>' +
            '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;flex-wrap:wrap">' +
              '<strong style="color:#5aad72;font-size:10px">👁️ SKIN · OUT — GAIA GAZE</strong>' +
              '<span style="font-size:9px;color:#8b949e">' + (state.skinAutoRotate ? '⟳ 12s' : '⏸') + ' · ' + ((state.visionIdx % GAIA_VISIONS.length) + 1) + '/' + GAIA_VISIONS.length + '</span>' +
            '</div>' +
            '<div style="font-size:9.5px;color:#e6edf3;margin:3px 0">' + vis.seat + ' <span style="color:#58a6ff">· ' + gzText + '</span></div>' +
            '<div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:4px">' +
              '<button type="button" class="ng-hk-btn" id="ng-skin-prev">◀</button>' +
              '<button type="button" class="ng-hk-btn" id="ng-skin-next">▶</button>' +
              '<button type="button" class="ng-hk-btn" data-hk="?" id="ng-skin-aim">? Aim (' + vis.gis.label + ')</button>' +
              '<button type="button" class="ng-hk-btn" data-hk="??" id="ng-skin-lock">' + (state.skinAutoRotate ? '?? Lock' : '?? Rotate') + '</button>' +
            '</div>' +
          '</div>' +
        '</div>';
    }

    var prevB = byId('ng-skin-prev'), nextB = byId('ng-skin-next'), aimB = byId('ng-skin-aim'), lockB = byId('ng-skin-lock');
    if (prevB) prevB.onclick = function () { state.visionIdx = (state.visionIdx + GAIA_VISIONS.length - 1) % GAIA_VISIONS.length; renderAll(); };
    if (nextB) nextB.onclick = function () { state.visionIdx = (state.visionIdx + 1) % GAIA_VISIONS.length; renderAll(); };
    if (aimB) aimB.onclick = function () {
      if (global.hudGis) global.hudGis.send({ op: 'fly', lat: vis.gis.lat, lon: vis.gis.lon, k: vis.gis.k || 1.3, dial: false, core: true });
      pullHook('?', 'outer', { skipGis: true });
    };
    if (lockB) lockB.onclick = function () { state.skinAutoRotate = !state.skinAutoRotate; renderAll(); };

    var statusEl = byId('ng-corona-status');
    if (statusEl) {
      var awakeCnt = ORGANS.filter(function (o) { return state.organState[o.id] > 0; }).length;
      statusEl.textContent = '8/8 layers pulled up · ' + awakeCnt + '/' + ORGANS.length + ' organs awake · ' +
        (state.klein ? 'CROSS-SHIFTED (trans↔cis)' : 'UPRIGHT (cis↔trans)') +
        ' · crons [' + state.activeCronRings.join(',') + ']';
    }
  }

  function renderCronDrawer() {
    var meta = byId('ng-cron-meta');
    if (meta) {
      meta.textContent = 'base-12 ' + state.sexagesimal + ' · φ ' + state.goldenPhase +
        ' · beats ' + state.beats + ' · breaths ' + state.breaths + ' (' + state.bpm + ' bpm)';
    }
    var list = byId('ng-cron-list');
    if (list) {
      list.innerHTML = CRON_RING_DEFS.map(function (cr) {
        var lit = state.activeCronRings.indexOf(cr.ring) >= 0;
        return '<button type="button" class="ng-cron-pill' + (lit ? ' lit' : '') + '" style="--cc:' + cr.color + '" data-cring="' + cr.ring + '">' +
          '<span>' + (lit ? '◉' : '○') + '</span>' +
          '<span>R' + cr.ring + ' ' + cr.label + ' (' + cr.period + ')</span>' +
        '</button>';
      }).join('');
      list.querySelectorAll('.ng-cron-pill').forEach(function (b) {
        b.onclick = function () {
          var r = +b.getAttribute('data-cring');
          var idx = state.activeCronRings.indexOf(r);
          if (idx >= 0) state.activeCronRings.splice(idx, 1);
          else state.activeCronRings.push(r);
          renderAll();
          syncOutToGaiaOne({ mark: 'O', target: 'cron-' + r, layer: 'metabolism', mode: 'toggle', ts: Date.now() });
        };
      });
    }
    var bStrip = byId('ng-drawer-bubbles');
    if (bStrip) {
      bStrip.innerHTML = ORGANS.slice(0, 12).map(function (o) {
        var col = (LAYER_META.find(function (l) { return l.id === o.layer; }) || {}).color || '#5aad72';
        var awake = state.organState[o.id] > 0;
        return '<button type="button" class="ng-mini-bubble' + (awake ? ' awake' : '') + '" style="--lc:' + col + '" data-oid="' + o.id + '" title="' + o.layer + ' · ' + o.say + '">' +
          '<span style="font-size:7px;color:#fff">' + o.hook + '</span>' +
          '<span>' + o.label.slice(0, 7) + '</span>' +
        '</button>';
      }).join('');
      bStrip.querySelectorAll('.ng-mini-bubble').forEach(function (b) {
        b.onclick = function () { pullHook('???', b.getAttribute('data-oid')); };
      });
    }
  }

  function renderPhiPane() {
    var pane = byId('ng-phi-pane');
    var frame = byId('ng-phi-frame');
    if (!pane || !frame) return;
    var front = ORGANS.find(function (o) { return state.organState[o.id] === 2; });
    if (!front) {
      pane.classList.remove('open');
      return;
    }
    var url = resolveOrganUrl(front.url);
    byId('ng-phi-title').textContent = 'φ 38.2% · ' + front.layer + ' · ' + front.face + ' · ' + front.label + ' [' + front.hook + ']';
    byId('ng-phi-ext').href = url;
    if (frame.getAttribute('data-loaded') !== url) {
      frame.src = url;
      frame.setAttribute('data-loaded', url);
    }
    pane.classList.add('open');
  }

  function renderHookChainBar() {
    var el = byId('ng-hook-chain');
    if (!el) return;
    var actOrg = ORGANS.find(function (o) { return o.id === state.activeHookOrgan; }) || ORGANS[0];
    var links = HOOK_LINKS[actOrg.id] || HOOK_LINKS.chipmunk;
    var vis = GAIA_VISIONS[state.visionIdx % GAIA_VISIONS.length];
    var gz = state.atlasGaze || {};
    var peerBtns = (links.hooks || []).map(function (p) {
      return '<button type="button" class="ng-hk-btn" data-hk="' + p[0] + '" data-chain-hk="' + p[0] + '" data-chain-to="' + p[1] + '" title="Jump hook chain → ' + p[0] + ' ' + p[1] + '">' + p[0] + ' ' + p[1] + '</button>';
    }).join('');
    var ringBtns = (links.rings || []).map(function (rIdx) {
      var cr = CRON_RING_DEFS[rIdx] || { ring: rIdx, label: 'ring ' + rIdx, color: '#ffd93d' };
      var lit = state.activeCronRings.indexOf(rIdx) >= 0;
      return '<button type="button" class="ng-hk-btn' + (lit ? ' active' : '') + '" data-hk="O" data-chain-ring="' + rIdx + '" title="Toggle linked O Cron Ring R' + rIdx + ' (' + cr.label + ')">O·R' + rIdx + ' ' + cr.label.split(' ')[0] + '</button>';
    }).join('');

    el.innerHTML =
      '<span class="hc-lbl">HOOKED:</span>' +
      '<strong style="color:#7ee787">[' + state.activeHookMark + ' ' + actOrg.label + ' · ' + actOrg.layer + ']</strong>' +
      '<span class="hc-sep">→</span>' +
      '<span class="hc-lbl">LINKED ? HOOKS:</span>' + peerBtns +
      '<span class="hc-sep">→</span>' +
      '<span class="hc-lbl">O RINGS:</span>' + ringBtns +
      (links.gis ? '<button type="button" class="ng-hk-btn" data-hk="?" id="ng-chain-gis" title="Fly GIS Globe to ' + links.gis.label + '">' + links.gis.label + '</button>' : '') +
      '<span class="hc-sep">|</span>' +
      '<span class="hc-lbl" style="color:#5aad72">SKIN GAZE:</span>' +
      '<button type="button" class="ng-hk-btn" id="ng-chain-skin" style="border-color:rgba(90,173,114,.55);color:#7ee787" title="Click to step what Gaia Skin is looking at &amp; aim GIS Globe">👁️ ' + vis.title.replace('gaia-', '') + (gz.nearName ? ' · ' + gz.nearName : '') + ' ⟳</button>';

    el.querySelectorAll('[data-chain-to]').forEach(function (b) {
      b.onclick = function () {
        pullHook(b.getAttribute('data-chain-hk'), b.getAttribute('data-chain-to'), { buttonEl: b });
      };
    });
    el.querySelectorAll('[data-chain-ring]').forEach(function (b) {
      b.onclick = function () {
        var r = +b.getAttribute('data-chain-ring');
        var idx = state.activeCronRings.indexOf(r);
        if (idx >= 0) state.activeCronRings.splice(idx, 1);
        else state.activeCronRings.push(r);
        announceHook('O ring linked → R' + r + ' (' + (idx >= 0 ? 'resting' : 'LIT') + ')', '#ffd93d');
        renderAll();
      };
    });
    var gBtn = byId('ng-chain-gis');
    if (gBtn && links.gis) {
      gBtn.onclick = function () {
        if (global.hudOne && typeof global.hudOne.show === 'function') global.hudOne.show('centre');
        if (global.hudGis) {
          if (links.gis.pin) global.hudGis.send({ op: 'pin', id: links.gis.pin, k: 14 });
          else global.hudGis.send({ op: 'fly', lat: links.gis.lat, lon: links.gis.lon, k: 1.2, dial: false, core: true });
        }
      };
    }
    var sBtn = byId('ng-chain-skin');
    if (sBtn) {
      sBtn.onclick = function () {
        state.visionIdx = (state.visionIdx + 1) % GAIA_VISIONS.length;
        var nv = GAIA_VISIONS[state.visionIdx];
        if (global.hudGis) global.hudGis.send({ op: 'fly', lat: nv.gis.lat, lon: nv.gis.lon, k: nv.gis.k || 1.2, dial: false, core: true });
        announceHook('👁️ SKIN gaze → ' + nv.title + ' (' + nv.seat + ')', '#5aad72');
        renderAll();
      };
    }
  }

  function renderAll() {
    renderCoronaAndBoard();
    renderCronDrawer();
    renderPhiPane();
    renderHookChainBar();
  }

  // =========================================================================
  // BIND EXISTING ? / ?? / ??? / O RING BUTTONS ON senses.html & chipmunk.html
  // =========================================================================
  function bindExistingDomHooks() {
    var buttons = document.querySelectorAll('.ring-btn, [data-hook]');
    buttons.forEach(function (btn) {
      if (btn._ngBound) return;
      btn._ngBound = true;
      var iconEl = btn.querySelector('.icon');
      var lblEl = btn.querySelector('.lbl');
      var explicitHook = btn.getAttribute('data-hook');
      var rawIcon = iconEl ? iconEl.textContent.trim() : '';
      var lbl = lblEl ? lblEl.textContent.trim().toLowerCase() : '';

      var hookMark = explicitHook || null;
      if (!hookMark) {
        if (/^\?{1,3}$/.test(rawIcon)) hookMark = rawIcon;
        else if (rawIcon === '○' || rawIcon === '◉' || rawIcon === '◯' || rawIcon === 'O') hookMark = 'O';
        else if (btn.getAttribute('data-dim') === '1d') hookMark = '?';
        else if (btn.getAttribute('data-dim') === '2d') hookMark = '??';
        else if (btn.getAttribute('data-dim') === '3d') hookMark = '???';
      }
      if (!hookMark) return;

      btn.setAttribute('data-hook', hookMark);
      var targetMap = {
        speed: 'polaris',
        sort: 'klein',
        neutron: 'hub',
        pipeline: 'hub',
        membrane: 'signal',
        humans: 'chipmunk',
        braids: 'crons',
        trace: 'signal',
        energy: 'hotp',
        eyes: 'windows',
        above: 'outer',
        green: 'irreducible',
        'you are here': 'terra'
      };
      var target = btn.getAttribute('data-hook-target') || targetMap[lbl] || 'chipmunk';
      btn.addEventListener('click', function () {
        pullHook(hookMark, target, { buttonEl: btn });
      });
    });
  }

  function init() {
    ensureGlobalChrome();
    buildHudLayersSection();
    bindExistingDomHooks();
    renderAll();
    pollOrganism();
    setInterval(pollOrganism, 15000);
    // Rotate Gaia SKIN outer-face vision every 12 seconds unless paused
    setInterval(function () {
      if (!state.skinAutoRotate) return;
      state.visionIdx = (state.visionIdx + 1) % GAIA_VISIONS.length;
      renderCoronaAndBoard();
      renderHookChainBar();
    }, 12000);

    // Receive live WGS84 Earth Gaze from #hud-face (atlas.html?face) so SKIN reflects what Gaia is looking at!
    global.addEventListener('message', function (e) {
      if (!e.data || !e.data.gaiaAtlasGaze) return;
      state.atlasGaze = e.data.gaiaAtlasGaze;
      renderHookChainBar();
    });

    // Esc closes φ minor pane or circle drawer
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        var anyFront = false;
        ORGANS.forEach(function (o) { if (state.organState[o.id] === 2) { state.organState[o.id] = 1; anyFront = true; } });
        if (anyFront || state.circleDrawerOpen) {
          state.circleDrawerOpen = false;
          var dr = byId('ng-circle-drawer');
          if (dr) dr.classList.remove('open');
          renderAll();
          syncOutToGaiaOne();
        }
      }
    });

    // Listen to incoming cross-face state from nestgate.io or nestgate.io/chipmunk
    if (global.gaiaOne && global.gaiaOne.on) {
      global.gaiaOne.on(function (st, changed, wasHeard) {
        if (!wasHeard) return;
        if (changed.klein) state.klein = !!st.klein;
        if (changed.woken && Array.isArray(st.woken)) {
          ORGANS.forEach(function (o) {
            state.organState[o.id] = st.woken.indexOf(o.id) >= 0 ? 1 : 0;
          });
        }
        if (changed.front) {
          if (st.front && state.organState[st.front] != null) state.organState[st.front] = 2;
        }
        if (changed.crons && Array.isArray(st.crons)) {
          state.activeCronRings = st.crons.map(Number).filter(function (n) { return !isNaN(n); });
        }
        renderAll();
      });
    }

    // Listen to Cross-Pole Perspective Shift from Stereo Chiasm (L 0° Axial ⟳ ⊥ R 90° Cross ⇄)
    document.addEventListener('gaia-stereo-cross-pole', function (ev) {
      var wantShift = ev && ev.detail && typeof ev.detail.crossShift === 'boolean' ? ev.detail.crossShift : !state.klein;
      if (state.klein !== wantShift) {
        state.klein = wantShift;
        state.crossPoleShift = wantShift;
        renderAll();
        syncOutToGaiaOne({ mark: '??', target: 'klein', layer: 'brain', mode: 'cross-pole', ts: Date.now() });
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  global.NestGateHooks = {
    LAYERS: LAYER_META,
    ORGANS: ORGANS,
    CRON_RINGS: CRON_RING_DEFS,
    pull: pullHook,
    shiftCrossPole: function (forceVal) {
      var next = typeof forceVal === 'boolean' ? forceVal : !state.klein;
      state.klein = next;
      state.crossPoleShift = next;
      announceHook('✚ ?? Cross-Pole Shift → ' + (next ? '90° Cross (TRANS ⇄ CIS)' : '0° Axial (CIS ⇄ TRANS)'), '#bc8cff');
      renderAll();
      syncOutToGaiaOne({ mark: '??', target: 'klein', layer: 'brain', mode: 'cross-pole', ts: Date.now() });
      document.dispatchEvent(new CustomEvent('gaia-cross-pole', { detail: { klein: state.klein, crossPoleShift: state.crossPoleShift } }));
      return state.klein;
    },
    pullAllLayersUp: function () {
      ORGANS.forEach(function (o) { if (!state.organState[o.id]) state.organState[o.id] = 1; });
      if (global.hudOne && typeof global.hudOne.show === 'function') global.hudOne.show('layers');
      renderAll();
      syncOutToGaiaOne();
    },
    state: function () { return state; },
    render: renderAll
  };
})(window);

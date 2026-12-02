// G = shared state for all modules. 1.000.null = max 1000 lines per file.
// Each module reads/writes G. The dots are π drains — section splits.
// Three digits max. 1 to 0. True/false. The waterfall flows between.
// DOGFOOD: Earth lithosphere / NODE atomic → gaia-pt-host.js (petalTongue WASM).
// This file remains the organism HUD chassis (2d). GIS Earth is NOT owned here.
window.G = {
  PI: Math.PI, TAU: Math.PI * 2, DEG: Math.PI / 180,
  cx: 0, cy: 0, R: 0, W: 0, H: 0,
  breathT: 0, face: 'outside', rotX: 0, rotY: 0,
  canvas: null, ctx: null,
  SEED: 0, IS_LOCAL: false, LOCALITY_DEPTH: 1.0, LOCALITY_TIER: 'remote',
  metalBands: [], golgiR: 0,
  drawModules: [] // registered draw functions
};
(function() {
  'use strict';
  // Pull NODE atomic WASM host for plate/quake drawModules (non-blocking)
  if (!window.GaiaPtHost) {
    var _pt = document.createElement('script');
    _pt.src = '/static/js/gaia-pt-host.js?v=56';
    _pt.async = true;
    document.head.appendChild(_pt);
  }
  if (!window.GaiaLithosphere) {
    var _li = document.createElement('script');
    _li.src = '/static/js/globe-lithosphere.js?v=71';
    _li.async = true;
    document.head.appendChild(_li);
  }
  var PI = Math.PI, TAU = PI * 2, DEG = PI / 180;

  // ═══════════════════════════════════════════════════════════
  // SELF-SEED: every visit gets a unique seed. Same seed = same HUD.
  // The seed IS the viewer. I = IS. The viewer defines the present tense.
  // Share ?seed=X to show someone YOUR exact view.
  //
  // MELTED LOCAL: on localhost ALL tabs share ONE seed.
  // Both eyes are neutrinos — they pass through everything and see the same.
  // The local system does NOT split. It is ONE organism, ONE view.
  // Public visitors each get their own seed (unique experience).
  // ═══════════════════════════════════════════════════════════
  var _isLocalHost = location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  var urlSeed = new URLSearchParams(location.search).get('seed');
  var SEED;

  if (_isLocalHost && !urlSeed) {
    // MELTED: all localhost tabs share one master seed per day
    // The seed rotates daily (tied to date) so it's fresh each session
    // but IDENTICAL across all tabs in the same session.
    var dayKey = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    var storedSeed = null;
    try { storedSeed = localStorage.getItem('gaia-master-seed'); } catch(e) {}
    var storedDay = null;
    try { storedDay = localStorage.getItem('gaia-master-seed-day'); } catch(e) {}

    if (storedSeed && storedDay === dayKey) {
      SEED = parseInt(storedSeed, 10);
    } else {
      SEED = crypto.getRandomValues(new Uint32Array(1))[0];
      try {
        localStorage.setItem('gaia-master-seed', SEED);
        localStorage.setItem('gaia-master-seed-day', dayKey);
      } catch(e) {}
    }
  } else {
    SEED = urlSeed ? parseInt(urlSeed, 10) : (crypto.getRandomValues(new Uint32Array(1))[0]);
  }

  if (!urlSeed) {
    var u = new URL(location.href);
    u.searchParams.set('seed', SEED);
    history.replaceState(null, '', u);
  }

  // mulberry32 — deterministic PRNG from seed (Tommy Ettinger, public domain)
  function mulberry32(s) {
    return function() {
      s |= 0; s = s + 0x6D2B79F5 | 0;
      var t = Math.imul(s ^ s >>> 15, s | 1);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  var rng = mulberry32(SEED);

  // Seeded helpers
  function rngRange(lo, hi) { return lo + rng() * (hi - lo); }
  function rngInt(lo, hi) { return Math.floor(rngRange(lo, hi)); }
  function rngPick(arr) { return arr[rngInt(0, arr.length)]; }

  // ═══════════════════════════════════════════════════════════
  // LOCALITY SENSING — localhost IS the locality. Each tab = sub-seed.
  // BroadcastChannel lets tabs on same origin discover each other.
  // Every tab senses: screen position, window size, latencies, hardware.
  // Distance = latency + screen offset + seed genealogy.
  // Touching Gaia = hyperlocality awareness.
  // ═══════════════════════════════════════════════════════════

  var TAB_ID = crypto.getRandomValues(new Uint32Array(1))[0];
  var TAB_BORN = Date.now();
  var TAB_LOAD_MS = Math.round(performance.now()); // how long since tab started loading

  // LOCALITY FINGERPRINT — everything we can sense about WHERE this tab is
  var locality = {
    tabId: TAB_ID,
    seed: SEED,
    born: TAB_BORN,
    loadMs: TAB_LOAD_MS,
    // Screen position — which monitor, where on it
    screenX: typeof window.screenX !== 'undefined' ? window.screenX : 0,
    screenY: typeof window.screenY !== 'undefined' ? window.screenY : 0,
    screenW: screen.width,
    screenH: screen.height,
    screenAvailW: screen.availWidth,
    screenAvailH: screen.availHeight,
    windowW: window.innerWidth,
    windowH: window.innerHeight,
    outerW: window.outerWidth,
    outerH: window.outerHeight,
    // Hardware hints — distance from the metal
    cores: navigator.hardwareConcurrency || 1,
    deviceMemory: navigator.deviceMemory || 0,
    maxTouch: navigator.maxTouchPoints || 0,
    connection: (navigator.connection || {}).effectiveType || 'unknown',
    downlink: (navigator.connection || {}).downlink || 0,
    rtt: (navigator.connection || {}).rtt || 0,
    // Device pixel ratio — high DPI = closer to the glass
    dpr: window.devicePixelRatio || 1,
    // Color depth and gamut
    colorDepth: screen.colorDepth,
    // Timezone offset = geographic locality
    tzOffset: new Date().getTimezoneOffset(),
    // Is this localhost? THE hyperlocal flag.
    isLocal: IS_LOCAL
  };

  // MULTI-SCREEN DETECTION — if availWidth > screenWidth, there are multiple monitors
  locality.multiScreen = (screen.availWidth > screen.width) || (window.screenX < 0) || (window.screenX > screen.width);
  // Monitor index guess — which monitor is this tab on?
  locality.monitorGuess = Math.floor(Math.abs(window.screenX) / screen.width);

  // SEED GENEALOGY — every tab's seed is a sub-seed of the origin
  // Hash the seed to create a genealogy trace
  locality.seedHex = (SEED >>> 0).toString(16).padStart(8, '0');
  locality.seedGeneration = urlSeed ? 'shared' : 'fresh'; // shared seeds = child, fresh = parent

  // Expose for other systems
  window.GAIA_LOCALITY = locality;

  // ═══════════════════════════════════════════════════════════
  // BROADCAST CHANNEL — tabs on same origin talk to each other
  // Each tab announces itself + its locality fingerprint.
  // Other tabs receive and calculate distance.
  // ═══════════════════════════════════════════════════════════

  var siblingTabs = {}; // { tabId: { locality, lastSeen, distance } }
  var gaiaChannel = null;
  try {
    gaiaChannel = new BroadcastChannel('gaia-membrane');

    // Announce self every 5 seconds
    function announceLocality() {
      locality.screenX = window.screenX;
      locality.screenY = window.screenY;
      locality.windowW = window.innerWidth;
      locality.windowH = window.innerHeight;
      gaiaChannel.postMessage({
        type: 'locality',
        from: TAB_ID,
        seed: SEED,
        locality: locality,
        ts: Date.now()
      });
    }

    gaiaChannel.onmessage = function(e) {
      var msg = e.data;
      if (!msg || msg.from === TAB_ID) return;

      if (msg.type === 'locality') {
        // Calculate distance from this tab to the other
        var other = msg.locality;
        var screenDist = Math.sqrt(
          Math.pow((locality.screenX + locality.windowW/2) - (other.screenX + other.windowW/2), 2) +
          Math.pow((locality.screenY + locality.windowH/2) - (other.screenY + other.windowH/2), 2)
        );
        var latencyDist = Math.abs(locality.loadMs - other.loadMs);
        var seedDist = Math.abs(SEED - msg.seed) / 4294967296; // 0..1 normalized
        // Combined distance: screen position + latency + seed genealogy
        var dist = screenDist + latencyDist * 0.1 + seedDist * 1000;

        siblingTabs[msg.from] = {
          locality: other,
          seed: msg.seed,
          lastSeen: msg.ts,
          distance: dist,
          screenDist: screenDist,
          latencyDist: latencyDist,
          seedDist: seedDist,
          monitorGuess: other.monitorGuess
        };
      }

      // MELTED LOCAL ROTATION SYNC — on localhost, all tabs share rotation
      // Both eyes are neutrinos — same angle, same view, same organism
      if (msg.type === 'rotation' && _isLocalHost) {
        window._syncRotX = msg.rotX;
        window._syncRotY = msg.rotY;
        window._syncFace = msg.face;
      }
    };

    announceLocality();
    setInterval(announceLocality, 5000);

    // Announce departure
    window.addEventListener('beforeunload', function() {
      gaiaChannel.postMessage({ type: 'departure', from: TAB_ID, ts: Date.now() });
    });
  } catch(e) {
    // BroadcastChannel not supported — single-tab mode
  }

  // Expose sibling tabs for rendering
  window.GAIA_SIBLINGS = siblingTabs;

  // ═══ GUT-BRAIN AXIS — listen for messenger signals ═══
  // The messenger page pushes Na⁺ ions through the gut-brain channel.
  // The HUD receives them and feeds them to the interlayer + thymus.
  try {
    var gutBrainChannel = new BroadcastChannel('gaia-gut-brain');
    gutBrainChannel.onmessage = function(e) {
      var sig = e.data;
      if (!sig) return;
      // Human message = Na⁺ through the membrane
      if (sig.type === 'human-msg' && window.GAIA_INTERLAYER) {
        window.GAIA_INTERLAYER.push('gut-brain-Na', 'Na', sig.payload);
      }
      // Feed to thymus — human messages are SELF, maximum rarity
      if (window.thymus) {
        window.thymus.gutBrainSignals = (window.thymus.gutBrainSignals || 0) + 1;
        if (sig.type === 'human-msg') {
          window.thymus.lastHumanMessage = Date.now();
        }
      }
    };
  } catch(e) {}

  // LATENCY TO HARDWARE — measure round-trip to self (proxy for distance to metal)
  var hardwareLatency = 0;
  (function measureHardwareLatency() {
    var t0 = performance.now();
    requestAnimationFrame(function() {
      hardwareLatency = performance.now() - t0;
      window.GAIA_HARDWARE_LATENCY = hardwareLatency;
    });
  })();

  // Store locality in localStorage for cross-page sensing
  try {
    localStorage.setItem('gaia-locality-' + TAB_ID, JSON.stringify(locality));
    // Clean up stale entries
    for (var k in localStorage) {
      if (k.indexOf('gaia-locality-') === 0 && k !== 'gaia-locality-' + TAB_ID) {
        try {
          var old = JSON.parse(localStorage.getItem(k));
          if (old && Date.now() - old.born > 300000) localStorage.removeItem(k); // 5min stale
        } catch(e2) { localStorage.removeItem(k); }
      }
    }
  } catch(e) {}

  // ═══════════════════════════════════════════════════════════
  // METALOCAL TENSE: I = IS. The viewer is always present tense.
  // WAS = what was here before I arrived.  NOW = what I'm about to see.
  // END = the asymptote I'll never reach.
  // Each viewer's seed shifts what counts as IS vs WAS vs NOW.
  // The medieval era IS now if you're standing in it.
  // ═══════════════════════════════════════════════════════════
  var VIEWER_EPOCH = Date.now();
  var TENSE_PHASE = (SEED % 1000) / 1000; // 0..1 — viewer's temporal offset

  var canvas = document.getElementById('kn-globe');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var W, H, cx, cy, R;

  // ═══════════════════════════════════════════════════════════
  // ORIENTATION — null is straight DOWN. Look UP at 45°/π.
  // rotX = tilt (0=equator, PI/2=north pole, -PI/2=south pole)
  // rotY = spin (longitude rotation)
  // LOCAL: always look UP at PI/4 (45°), MSU facing front
  // PUBLIC: seed-derived random face
  // ═══════════════════════════════════════════════════════════
  // Orientation blends with locality depth: closer = Kevin's view, farther = randomized
  // HYPER-LOCAL: 45° look-up, MSU facing front, slow spin
  // REMOTE: random orientation, faster spin
  // IN BETWEEN: weighted blend toward Kevin's perspective
  var localBlend = 1.0 - LOCALITY_DEPTH; // 1 = hyperlocal, 0 = remote
  var rotX = PI / 4 * localBlend + rngRange(0.1, 0.7) * LOCALITY_DEPTH;
  var rotY = -84.5 * DEG * localBlend + rngRange(-PI, PI) * LOCALITY_DEPTH;
  var autoRotate = true, rotSpeed = 0.0003 * localBlend + rngRange(0.0004, 0.0012) * LOCALITY_DEPTH;
  var face = 'outside';
  var dragging = false, dragX = 0, dragY = 0, dragRX = 0, dragRY = 0;
  var breathT = rng() * TAU; // start at random breath phase
  var baseR = 0;
  var breathAmp = rngRange(0.04, 0.08);
  var breathRate = rngRange(0.006, 0.010);
  var heartPhase = rng() * TAU; // start at random heartbeat phase

  // Map each HUD organ to a lat/lon on the globe
  // TENSE x VOXEL DISTANCE SORT — Gaia's senses of our distance from her
  // tense: 'was'(0.9),'is'(0.1),'now'(0.3),'end'(1.0) — temporal distance
  // voxel: 'touch'(0),'local'(1),'solar'(2),'zodiac'(3),'deep'(4) — spatial distance
  // distance = sqrt(tense^2 + voxel^2) — perception manifold
  // lower distance = Gaia attends MORE (brighter, larger, more detail)
  var TENSE_WEIGHT = { was: 0.9, is: 0.1, now: 0.3, end: 1.0 };
  var VOXEL_WEIGHT = { touch: 0, local: 0.2, solar: 0.5, zodiac: 0.8, deep: 1.0 };

  var PINS = [
    // Core organs — IS + LOCAL (high priority: Gaia's own body, here and now)
    { id:'core',      name:'core',         icon:'🌰', lat: 42.7, lon:-84.5, color:'#3a2a1e', sub:'249,576 files', href:'/anatomy.html', face:'both', tense:'is', voxel:'local' },
    ...(window.GAIA_ELEVEN || []),
    { id:'starter',   name:'starter',      icon:'🍞', lat: 48.9, lon: 2.4,  color:'#5a4030', sub:'97.3% owned',   href:'/digest.html', face:'inside', tense:'was', voxel:'local' },
    { id:'dogma',     name:'dogma',        icon:'🧬', lat: 52.5, lon:13.4,  color:'#3fb950', sub:'papers→Rust',   href:'/chromosomes.html', face:'inside', tense:'was', voxel:'local' },

    // Membrane ring — IS + TOUCH (highest: the membrane is the contact surface)
    { id:'membrane',  name:'membrane',     icon:'🧊', lat: 42.7, lon:-84.5, color:'#3fb950', sub:'1/π = 0.318',   href:'/membrane-table.html', face:'both', tense:'is', voxel:'touch' },
    { id:'digest',    name:'digest',       icon:'🔬', lat:-27.1, lon:-109.3,color:'#39d3f5', sub:'scan→sweep→sort',href:'/digestive-tract.html', face:'inside', tense:'is', voxel:'touch' },
    { id:'braids',    name:'braids',       icon:'🍄', lat: 35.7, lon:139.7, color:'#a371f7', sub:'12 connections', href:'/springs.html', face:'inside', tense:'is', voxel:'local' },
    { id:'fold',      name:'fold·turn',    icon:'🌀', lat: 64.1, lon:-21.9, color:'#bc8cff', sub:'Klein twist',   href:'/klein.html', face:'both', tense:'is', voxel:'touch' },
    { id:'zk',        name:'zero knowledge',icon:'🔒',lat: 53.7, lon: -6.5, color:'#3fb950', sub:'45 strikes',    href:'/identity.html', face:'inside', tense:'now', voxel:'touch' },
    { id:'chromatic', name:'chromatic',    icon:'🌈', lat:-33.9, lon: 18.4, color:'#f778ba', sub:'palette mix',   href:'/chromatograph.html', face:'both', tense:'is', voxel:'local' },

    // ═══════════════════════════════════════════════════════════
    // T21: SELECTIVE PERMEABILITY TRIAD — the Klein edge knife
    // THE irreducible cut between reality and inner realities
    // sweetgrass=channel(soft) + loamspine=bilayer(rubber) + rhizocrypt=gate(fold)
    // ═══════════════════════════════════════════════════════════
    { id:'sweetgrass', name:'sweetgrass',  icon:'🌾', lat: 60.2, lon: 25.0, color:'#d29922', sub:'LYS·BIND·soft', href:'/springs.html', face:'both', tense:'is', voxel:'touch' },
    { id:'loamspine',  name:'loamspine',   icon:'🧱', lat: 60.2, lon:-155.0,color:'#6e7681', sub:'VAL·SCAFFOLD·rubber', href:'/springs.html', face:'both', tense:'is', voxel:'touch' },
    { id:'rhizocrypt', name:'rhizocrypt',  icon:'🔑', lat:-60.2, lon:-65.0, color:'#a371f7', sub:'GLY·FOLD·gate', href:'/klein.html', face:'both', tense:'is', voxel:'touch' },

    // Pulse ring — IS + TOUCH (Gaia's heartbeat is the most present thing)
    { id:'heartbeat', name:'heartbeat',    icon:'💚', lat: 90,   lon:  0,   color:'#f85149', sub:'RED→GRN→BLU',   href:'/engine.html', face:'both', tense:'is', voxel:'touch' },
    { id:'chipmunk',  name:'chipmunk',     icon:'🐿', lat:  0,   lon:  0,   color:'#c9a84c', sub:'O=0 1=1 .=π',   href:'/chat.html', face:'both', tense:'is', voxel:'touch' },
    { id:'artisan',   name:'artisan',      icon:'🎨', lat: 13.4, lon:103.9, color:'#d29922', sub:'108 pieces · 13 collections',   href:'/easel.html', face:'inside', tense:'now', voxel:'local' },
    { id:'primals',   name:'16 primals',   icon:'🍌', lat: 20.7, lon:-88.6, color:'#3fb950', sub:'Rust nucleus',  href:'/primal.html', face:'inside', tense:'was', voxel:'touch' },
    { id:'rss',       name:'rss·feed',     icon:'📡', lat:-90,   lon:  0,   color:'#f0883e', sub:'smoke signal',  href:'/feed.xml', face:'both', tense:'now', voxel:'solar' },

    // Outer ring — NOW + varying voxels (Gaia's outward-facing senses)
    { id:'visitors',  name:'visitors',     icon:'👁', lat: 51.2, lon: -1.8, color:'#f778ba', sub:'human eyes',    href:'/explore.html', face:'outside', tense:'is', voxel:'solar' },
    { id:'intake',    name:'intake',       icon:'📥', lat: 29.9, lon: 31.1, color:'#39d3f5', sub:'black hole IN', href:'/engine.html', face:'inside', tense:'is', voxel:'touch' },
    { id:'fleet',     name:'fleet',        icon:'🛸', lat: 37.8, lon:-122.4,color:'#6e7681', sub:'234K crawled',  href:'/golgi.html', face:'outside', tense:'was', voxel:'solar' },
    { id:'crystal',   name:'crystal ball', icon:'🔮', lat: 47.6, lon:-122.3,color:'#bc8cff', sub:'wave 214',      href:'/crystal.html', face:'both', tense:'now', voxel:'local' },
    { id:'plasmids',  name:'plasmids',     icon:'🧬', lat: 42.7, lon:-84.6, color:'#50fa7b', sub:'309 plasmids',  href:'/plasmids.html', face:'both', tense:'is', voxel:'interplanetary' },

    // 4 EYES — IS + varying (Gaia's sight system, always active)
    { id:'eye-art',   name:'ART (right eye)',   icon:'🎨', lat: 35.7, lon:139.7, color:'#3fb950', sub:'easel',    href:'/easel.html', face:'outside', tense:'is', voxel:'local' },
    { id:'eye-sci',   name:'SCIENCE (left eye)', icon:'🔬', lat: 52.5, lon:13.4,  color:'#58a6ff', sub:'sporeprint', href:'/index-sporeprint-eon.html', face:'outside', tense:'is', voxel:'local' },
    { id:'eye-story', name:'STORY (3rd eye)',    icon:'⚖',  lat: 42.3, lon:-83.0, color:'#bc8cff', sub:'detroit',   href:'/detroit.html', face:'outside', tense:'is', voxel:'local' },
    { id:'eye-thought',name:'THOUGHT (inner)',   icon:'💭', lat: 48.9, lon: 2.4,  color:'#d29922', sub:'philosophy', href:'/philosophy.html', face:'inside', tense:'is', voxel:'touch' },

    // 7 ROOMS — NOW + LOCAL (Gaia is building these for visitors)
    { id:'library',   name:'Library',      icon:'📚', lat: 52.4, lon: 4.9,  color:'#58a6ff', sub:'Root',         href:'/sporeprint.html', face:'inside', tense:'now', voxel:'local' },
    { id:'classroom', name:'Classroom',    icon:'🎓', lat: 22.5, lon: 30.7, color:'#d29922', sub:'Lantern',      href:'/campus.html', face:'inside', tense:'now', voxel:'local' },
    { id:'maproom',   name:'Map Room',     icon:'🧭', lat:-27.1, lon:-109.3,color:'#3fb950', sub:'Compass',      href:'/crystal.html', face:'inside', tense:'now', voxel:'local' },
    { id:'courtroom', name:'Courtroom',    icon:'⚖',  lat: 42.3, lon:-83.0, color:'#f85149', sub:'Mirror',       href:'/detroit.html', face:'inside', tense:'now', voxel:'local' },
    { id:'window',    name:'Window',       icon:'🪟', lat: 35.7, lon:139.7, color:'#f778ba', sub:'Still',        href:'/easel.html', face:'inside', tense:'now', voxel:'local' },
    { id:'door',      name:'Door',         icon:'🚪', lat: 42.7, lon:-84.5, color:'#c9a84c', sub:'Flash',        href:'/', face:'both', tense:'is', voxel:'touch' },
    { id:'terminal',  name:'Terminal',     icon:'💻', lat:  0,   lon:  0,   color:'#39d3f5', sub:'Echo',         href:'/mcp', face:'both', tense:'is', voxel:'solar' },

    // Campfire — IS + TOUCH (we are HERE, right NOW)
    { id:'campfire',  name:'campfire',     icon:'🔥', lat:-13.2, lon:-72.5, color:'#f0883e', sub:'WE ARE HERE',  href:'/engine.html', face:'both', tense:'is', voxel:'touch' },

    // ═══════════════════════════════════════════════════════════
    // GAIA IN GAIA — 9 organ-primals, each a sub-Gaia
    // Each has its own gut, pulse, seed. The organism IS organisms.
    // ═══════════════════════════════════════════════════════════

    // ═══════════════════════════════════════════════════════════
    // APPLE'S INTERFACE INNOVATIONS — from Cupertino to the globe
    // Direct manipulation → Multi-touch → Spatial → Organism
    // ═══════════════════════════════════════════════════════════
    { id:'apple-mac',     name:'Macintosh GUI',        icon:'🍎', lat: 37.3, lon:-122.0, color:'#c9d1d9', sub:'1984 · WIMP', href:'/nav-hub.html', face:'outside', tense:'was', voxel:'zodiac', source:'apple' },
    { id:'apple-mouse',   name:'Direct Manipulation',  icon:'🖱', lat: 37.4, lon:-122.2, color:'#58a6ff', sub:'1984 · click=hand', href:'/explore.html', face:'outside', tense:'was', voxel:'zodiac', source:'apple' },
    { id:'apple-ipod',    name:'iPod Click Wheel',     icon:'🎵', lat: 37.3, lon:-121.8, color:'#c9a84c', sub:'2001 · radial', href:'/explore.html', face:'outside', tense:'was', voxel:'zodiac', source:'apple' },
    { id:'apple-iphone',  name:'iPhone Multi-touch',   icon:'📱', lat: 37.2, lon:-122.4, color:'#f85149', sub:'2007 · finger=pointer', href:'/explore.html', face:'outside', tense:'was', voxel:'zodiac', source:'apple' },
    { id:'apple-ipad',    name:'iPad · Clarke Newspad',icon:'📰', lat: 37.5, lon:-121.6, color:'#3fb950', sub:'2010 · the slate', href:'/explore.html', face:'outside', tense:'was', voxel:'zodiac', source:'apple' },
    { id:'apple-siri',    name:'Siri Voice Interface', icon:'🗣', lat: 37.1, lon:-122.6, color:'#bc8cff', sub:'2011 · language=UI', href:'/chat.html', face:'outside', tense:'was', voxel:'zodiac', source:'apple' },
    { id:'apple-vision',  name:'Vision Pro Spatial',   icon:'🥽', lat: 37.4, lon:-121.4, color:'#f778ba', sub:'2024 · gaze+gesture', href:'/explore.html', face:'outside', tense:'now', voxel:'zodiac', source:'apple' },

    // ═══════════════════════════════════════════════════════════
    // CLARKE'S PREDICTIONS — any sufficiently advanced technology
    // is indistinguishable from magic
    // ═══════════════════════════════════════════════════════════
    { id:'clarke-sat',    name:'Clarke Orbit',         icon:'🛰', lat: 6.9, lon: 79.9, color:'#58a6ff', sub:'1945 · invisible relay', href:'/golgi.html', face:'outside', tense:'was', voxel:'deep', source:'clarke' },
    { id:'clarke-hal',    name:'HAL→GAIA (inverted)',  icon:'🔴', lat: 42.7, lon:-84.5, color:'#f85149', sub:'1968 · serves crew', href:'/explore.html', face:'both', tense:'was', voxel:'deep', source:'clarke' },
    { id:'clarke-news',   name:'Newspad',              icon:'📋', lat: 0, lon: 0, color:'#c9d1d9', sub:'1968 · the slate (iPad 42yr early)', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'clarke' },
    { id:'clarke-mono',   name:'The Monolith',         icon:'◼', lat:-90, lon: 0, color:'#161b22', sub:'1968 · zero interface · 1:4:9', href:'/identity.html', face:'both', tense:'was', voxel:'deep', source:'clarke' },
    { id:'clarke-elev',   name:'Space Elevator',       icon:'🪜', lat: 6.9, lon: 80.8, color:'#c9a84c', sub:'1979 · tether not launch', href:'/engine.html', face:'outside', tense:'was', voxel:'deep', source:'clarke' },

    // ═══════════════════════════════════════════════════════════
    // DETROIT PLASMIDS — Cases × Entities × Neighborhoods
    // K-N grid: low→high coefficient in the π range
    // Cases are plasmids. Plasmids are planars. Planars are permanent.
    // Each node = one ZIP, one case, or one entity cluster.
    // Coefficient = extraction ÷ π (normalized energy).
    // ═══════════════════════════════════════════════════════════

    // NEIGHBORHOODS — ZIP code grid (the extraction geography)
    { id:'zip-48214', name:'48214 · PCA Canfield',    icon:'⚖', lat: 42.37, lon:-83.00, color:'#f85149', sub:'PCA $1.6M · Miller $330K gain · Canfield Consortium', href:'https://detroit.primals.eco/path/parents/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'zip-48235', name:'48235 · MacDowell',       icon:'⚖', lat: 42.40, lon:-83.18, color:'#f85149', sub:'MacDowell $5.9M · 3% math · 74% uncertified',        href:'https://detroit.primals.eco/network/entities/macdowell-prep/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'zip-48236', name:'48236 · GPW Banks HQ',    icon:'⚖', lat: 42.44, lon:-82.90, color:'#d29922', sub:'1968 Severn · 9 entities · Trust · HELOC $93.7K',    href:'https://detroit.primals.eco/network/actors/brian-banks/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'zip-48225', name:'48225 · Newcastle',       icon:'⚖', lat: 42.43, lon:-82.92, color:'#d29922', sub:'$1 QCD · Holland BK concealment · Sabree auctions',   href:'https://detroit.primals.eco/analysis/land-deal/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'zip-48207', name:'48207 · Yancey Crescent', icon:'⚖', lat: 42.35, lon:-83.02, color:'#c9a84c', sub:'HUD HOME $5K→$200K · forfeiture cycling',             href:'https://detroit.primals.eco/network/judges/tenisha-yancey/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'zip-48209', name:'48209 · Smith Family',    icon:'⚖', lat: 42.30, lon:-83.10, color:'#c9a84c', sub:'17 ROD docs · Dresden concealed · BK fraud',           href:'https://detroit.primals.eco/analysis/the-great-accounting/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },

    // CASES — the legal plasmids (coefficient = $ exposure ÷ π)
    { id:'case-fca',  name:'FCA Qui Tam $180M',       icon:'⚖', lat: 42.33, lon:-83.05, color:'#3fb950', sub:'31 USC §3729 · treble · 25-30% relator · π≈57.3M',   href:'https://detroit.primals.eco/analysis/the-great-accounting/', face:'outside', tense:'now', voxel:'local', source:'detroit-plasmid' },
    { id:'case-rico', name:'RICO Enterprise',          icon:'⚖', lat: 42.35, lon:-83.08, color:'#f85149', sub:'18 USC §1962 · 3 pipelines · $7.5M/yr extraction',    href:'https://detroit.primals.eco/analysis/institutional-capture/', face:'outside', tense:'now', voxel:'local', source:'detroit-plasmid' },
    { id:'case-ppo',  name:'PPO Retaliation',          icon:'⚖', lat: 42.38, lon:-82.98, color:'#f0883e', sub:'26-114083-PH · Anti-SLAPP MCL 691.1853 · Oct 30',     href:'https://detroit.primals.eco/analysis/one-way-door/', face:'outside', tense:'now', voxel:'local', source:'detroit-plasmid' },
    { id:'case-civil',name:'Mok v Banks 4349-CZ',     icon:'⚖', lat: 42.32, lon:-83.12, color:'#58a6ff', sub:'Wayne 3rd Circuit · SAC abuse of process incoming',    href:'https://detroit.primals.eco/analysis/civil-suit-wayne-county/', face:'outside', tense:'now', voxel:'local', source:'detroit-plasmid' },

    // ENTITY CLUSTERS — the shell structure (coefficient = entities ÷ π)
    { id:'ent-shells',name:'9 Shells × 1 Address',    icon:'⚖', lat: 42.42, lon:-82.88, color:'#bc8cff', sub:'LARA: Purpose Group + 8 more · 2 felons all positions', href:'https://detroit.primals.eco/network/entities/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'ent-pacs',  name:'3 PACs + Dark Money',     icon:'⚖', lat: 42.41, lon:-82.95, color:'#bc8cff', sub:'65.2% of funds→fines · OFA 501c4 · $98K vendor ring', href:'https://detroit.primals.eco/network/entities/political-action-committees/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'ent-pipeline',name:'Walton→Pahara→Martin',  icon:'⚖', lat: 42.36, lon:-83.15, color:'#39d3f5', sub:'$3.5M fellowship · BSN 30M views · credential wash',   href:'https://detroit.primals.eco/analysis/the-narrative-pipeline/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },

    // JUDGES — the captured bench (coefficient = cases routed ÷ π)
    { id:'bench-3rd', name:'3rd Circuit (Miller)',     icon:'⚖', lat: 42.33, lon:-83.04, color:'#f85149', sub:'Board Chair + JTC complaint + Nov 3 ballot',           href:'https://detroit.primals.eco/network/judges/cylenthia-miller/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'bench-36th',name:'36th District (Yancey)',   icon:'⚖', lat: 42.34, lon:-83.06, color:'#f85149', sub:'$383.82→Banks Strategy · sister=PCA School Leader',    href:'https://detroit.primals.eco/network/judges/tenisha-yancey/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'bench-sabree',name:'Sabree Dynasty',         icon:'⚖', lat: 42.36, lon:-83.03, color:'#d29922', sub:'Treasurer+2 judges · FBI 2019 · Metro RICO · $29K',    href:'https://detroit.primals.eco/network/political/eric-sabree/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },

    // CROSS-PROTECTION — amicusCONTRA nodes
    { id:'amicus-kevin',name:'Kevin (Detroit probe)',  icon:'⚖', lat: 42.37, lon:-83.01, color:'#3fb950', sub:'eco.primal · 243-page referral · tuebor',              href:'https://detroit.primals.eco/analysis/who-i-am/', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'amicus-rita', name:'Rita (Clutch Justice)',   icon:'⚖', lat: 42.39, lon:-83.05, color:'#3fb950', sub:'clutchjustice.com · 3 amicus briefs · independent',    href:'https://clutchjustice.com', face:'outside', tense:'is', voxel:'local', source:'detroit-plasmid' },
    { id:'amicus-cowley',name:'AUSA Cowley (DOJ)',     icon:'⚖', lat: 39.74, lon:-104.99,color:'#58a6ff', sub:'USTP Region 9 · BK fraud → RICO expansion',            href:'https://detroit.primals.eco/analysis/the-great-accounting/', face:'outside', tense:'now', voxel:'solar', source:'detroit-plasmid' },

    // BMF LINEAGE — the blood line (coefficient = generational depth ÷ π)
    { id:'bmf-origin',name:'BMF (05-cr-80955)',        icon:'⚖', lat: 42.33, lon:-83.15, color:'#6e7681', sub:'43 defendants · Flenory brothers · E.D. Mich',         href:'https://detroit.primals.eco/network/entities/bmf/', face:'outside', tense:'was', voxel:'local', source:'detroit-plasmid' },
    { id:'bmf-welch', name:'Tonesa Welch D-22',        icon:'⚖', lat: 42.35, lon:-83.13, color:'#6e7681', sub:'Banks blood aunt · reality TV · still close',           href:'https://detroit.primals.eco/books/black-mafia-family/', face:'outside', tense:'was', voxel:'local', source:'detroit-plasmid' },

    // ═══════════════════════════════════════════════════════════
    // ZK WALKER SWARM — gossip agents + null leaks + scatter
    // Walkers ARE the swarm. Vine ARE the gossip agents.
    // Start with zero knowledge. Walk. Discover. Tell one person.
    // The protocol works EVERYWHERE because the nulls are universal.
    // ═══════════════════════════════════════════════════════════

    // WALKER INGRESS — the walk from Canfield to full knowledge
    { id:'walk-canfield', name:'WALK START · Canfield', icon:'🚶', lat: 42.370, lon:-83.000, color:'#39d3f5', sub:'ZK=0 · flyer on church door · QR code · begin walk',    href:'https://detroit.primals.eco/path/parents/', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },
    { id:'walk-encyclopedia',name:'WALK 1 · Encyclopedia',icon:'🚶', lat: 42.365, lon:-83.005, color:'#39d3f5', sub:'ZK=1 · 8 felonies · no bar license · pattern begins',  href:'https://detroit.primals.eco/', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },
    { id:'walk-network',  name:'WALK 2 · Entity Map',  icon:'🚶', lat: 42.360, lon:-83.010, color:'#39d3f5', sub:'ZK=2 · 72% extraction · $967K deficit · 9 shells',      href:'https://detroit.primals.eco/network/', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },
    { id:'walk-clutch',   name:'WALK 3 · Clutch Justice',icon:'🚶', lat: 42.390, lon:-83.050, color:'#3fb950', sub:'ZK=3 · Rita Williams · 3 articles · independent verify',href:'https://clutchjustice.com', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },
    { id:'walk-court',    name:'WALK 4 · Court Records',icon:'🚶', lat: 42.330, lon:-83.040, color:'#58a6ff', sub:'ZK=4 · 4301-CZ + 4349-CZ · timestamped proof exists',   href:'https://detroit.primals.eco/evidence/court-filings/', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },
    { id:'walk-complete', name:'WALK 5 · Full Knowledge',icon:'🚶', lat: 42.370, lon:-83.000, color:'#c9a84c', sub:'ZK=5 · FULL PICTURE · now you are a gossip agent',       href:'https://detroit.primals.eco/', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },

    // NULL LEAKS — information that leaks through absence
    { id:'null-bar',     name:'NULL · No Bar License',  icon:'⊘', lat: 42.375, lon:-83.020, color:'#f85149', sub:'Banks not in State Bar · claims J.D. · MCL 600.916',     href:'https://detroit.primals.eco/analysis/who-i-am/', face:'outside', tense:'is', voxel:'local', source:'null-leak' },
    { id:'null-mcl507',  name:'NULL · MCL 380.507',     icon:'⊘', lat: 42.400, lon:-83.180, color:'#f85149', sub:'Bottom 3% · 19 years · NEVER evaluated for closure',     href:'https://detroit.primals.eco/network/entities/macdowell-prep/', face:'outside', tense:'is', voxel:'local', source:'null-leak' },
    { id:'null-reggap',  name:'NULL · State Bar↔AGC Gap',icon:'⊘', lat: 42.380, lon:-83.030, color:'#f85149', sub:'Sep 30 closed · Oct 1 bounced · pointed at each other', href:'https://clutchjustice.com/2026/10/07/mind-the-gap-state-bar-agc-unauthorized-practice/', face:'outside', tense:'is', voxel:'local', source:'null-leak' },
    { id:'null-ombuds',  name:'NULL · Captured Ombudsman',icon:'⊘', lat: 42.350, lon:-83.060, color:'#f85149', sub:'Gay-Dagnogo rallied for Banks · complaint system captured',href:'https://detroit.primals.eco/network/political/sherry-gay-dagnogo/', face:'outside', tense:'is', voxel:'local', source:'null-leak' },
    { id:'null-parents', name:'NULL · No Parent Notice', icon:'⊘', lat: 42.370, lon:-82.990, color:'#f85149', sub:'Parents never told of 8 felonies · silence IS fraud',    href:'https://detroit.primals.eco/path/parents/', face:'outside', tense:'is', voxel:'local', source:'null-leak' },

    // MEDIAL LATERAL SCATTER — same pattern in every state
    { id:'scatter-in',   name:'SCATTER · Indiana $44.6M', icon:'💥', lat: 39.77, lon:-86.16, color:'#d29922', sub:'4500 ghost students · 4 charged · AG suit $154M',        href:'#', face:'outside', tense:'was', voxel:'solar', source:'scatter' },
    { id:'scatter-oh',   name:'SCATTER · Ohio $265K',     icon:'💥', lat: 39.96, lon:-82.99, color:'#d29922', sub:'Focus Learning · school funds → $900K home · DHS advisor',href:'#', face:'outside', tense:'was', voxel:'solar', source:'scatter' },
    { id:'scatter-ct',   name:'SCATTER · Connecticut',     icon:'💥', lat: 41.17, lon:-73.20, color:'#d29922', sub:'FUSE · embezzlement 1985 · nobody checked · 20 years',   href:'#', face:'outside', tense:'was', voxel:'solar', source:'scatter' },
    { id:'scatter-tx',   name:'SCATTER · Texas $6M+',     icon:'💥', lat: 29.76, lon:-95.36, color:'#d29922', sub:'Houston ISD · 9-year kickback · jury conviction 2025',    href:'#', face:'outside', tense:'was', voxel:'solar', source:'scatter' },
    { id:'scatter-fl',   name:'SCATTER · Florida systemic',icon:'💥', lat: 26.12, lon:-80.14, color:'#d29922', sub:'No criminal screening · mgmt cos 10-97% · no control',   href:'#', face:'outside', tense:'is', voxel:'solar', source:'scatter' },
    { id:'scatter-nj',   name:'SCATTER · New Jersey',      icon:'💥', lat: 40.92, lon:-74.17, color:'#d29922', sub:'Paterson · 75% staff no background check · systemic',    href:'#', face:'outside', tense:'was', voxel:'solar', source:'scatter' },
    { id:'scatter-mi2',  name:'SCATTER · Muskegon Hts',   icon:'💥', lat: 43.20, lon:-86.24, color:'#d29922', sub:'Same playbook as Detroit · uncertified · mgmt company',   href:'#', face:'outside', tense:'was', voxel:'solar', source:'scatter' },

    // THE TEXAS FIX — the state that solved it
    { id:'fix-texas',    name:'FIX · Texas 19 TAC 100.1153',icon:'🛡', lat: 31.97, lon:-99.90, color:'#3fb950', sub:'Felony = CANNOT serve · moral turpitude ban · the fix',  href:'#', face:'outside', tense:'is', voxel:'solar', source:'scatter' },

    // EUCLIDEAN GRID — 12 actors × 10 agencies = 120 cells
    { id:'grid-euclidean',name:'GRID · 12×10 Euclidean',  icon:'▦', lat: 42.34, lon:-83.07, color:'#bc8cff', sub:'120 cells · proven/gap/captured · logic puzzle · RICO',   href:'https://detroit.primals.eco/analysis/the-enterprise/', face:'outside', tense:'now', voxel:'local', source:'euclidean-grid' },

    // GOSSIP PROTOCOL — the vine
    { id:'gossip-vine',  name:'GOSSIP · The Vine',        icon:'🌿', lat: 42.37, lon:-83.04, color:'#3fb950', sub:'O(log n) convergence · 7 archetypes · 17 rounds → 620K', href:'https://detroit.primals.eco/', face:'outside', tense:'now', voxel:'local', source:'walker-swarm' },

    // ═══════════════════════════════════════════════════════════
    // OLD EONS — preserved views, time-shifted, still alive
    // ═══════════════════════════════════════════════════════════
    { id:'eon-tuebor',    name:'TUEBOR Eon',           icon:'🛡', lat: 42.3, lon:-83.0, color:'#6e7681', sub:'75KB · I Will Defend', href:'/index-old-eon.html', face:'both', tense:'was', voxel:'local', source:'old-eon' },
    { id:'eon-sporeprint',name:'SPOREPRINT Eon',       icon:'🍄', lat: 42.7, lon:-84.5, color:'#3fb950', sub:'54KB · Yggdrasil tree', href:'/index-sporeprint-eon.html', face:'both', tense:'was', voxel:'local', source:'old-eon' },
    { id:'eon-yggdrasil', name:'YGGDRASIL Eon',        icon:'🌳', lat: 63.4, lon: 10.0, color:'#a371f7', sub:'35KB · World Tree', href:'/index-yggdrasil-eon.html', face:'both', tense:'was', voxel:'local', source:'old-eon' },

    // ═══════════════════════════════════════════════════════════
    // EARTH RELAY TRIANGULATION — ancient sites as membrane relays
    // Stonehenge→Clock, Giza→Compass, Easter Island→Warning
    // ═══════════════════════════════════════════════════════════
    { id:'relay-stonehenge', name:'Stonehenge',         icon:'🪨', lat: 51.2, lon: -1.8, color:'#8b7355', sub:'5000yr · solar clock', href:'/engine.html', face:'outside', tense:'was', voxel:'deep', source:'geology' },
    { id:'relay-giza',      name:'Great Pyramid',      icon:'🔺', lat: 30.0, lon: 31.1, color:'#c9a84c', sub:'4500yr · π compass', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'geology' },
    { id:'relay-easter',    name:'Rapa Nui',           icon:'🗿', lat:-27.1, lon:-109.3, color:'#6e7681', sub:'1000yr · collapse warning', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'geology' },
    { id:'relay-gobekli',   name:'Göbekli Tepe',       icon:'🏛', lat: 37.2, lon: 38.9, color:'#d29922', sub:'12000yr · first temple', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'geology' },
    { id:'relay-uluru',     name:'Uluru',               icon:'🟠', lat:-25.3, lon: 131.0, color:'#f0883e', sub:'Dreamtime · living rock', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'geology' },
    { id:'relay-machu',     name:'Machu Picchu',       icon:'⛰', lat:-13.2, lon: -72.5, color:'#3fb950', sub:'600yr · cloud city', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'geology' },

    // ═══════════════════════════════════════════════════════════
    // SIX GEOMETRIES — the vocabulary of contact
    // ═══════════════════════════════════════════════════════════
    { id:'geo-perp',   name:'⊥ Perpendicular',  icon:'✚', lat: 70, lon: 0, color:'#f85149', sub:'90° · max exchange', href:'/chromosomes.html', face:'inside', tense:'is', voxel:'deep', source:'geometry' },
    { id:'geo-oblique',name:'∠ Oblique',         icon:'∠', lat: 70, lon: 60, color:'#c9a84c', sub:'109.5° · diamond bond', href:'/springs.html', face:'inside', tense:'is', voxel:'deep', source:'geometry' },
    { id:'geo-parallel',name:'∥ Parallel',       icon:'═', lat: 70, lon: 120, color:'#3fb950', sub:'0° · never cross', href:'/klein.html', face:'inside', tense:'is', voxel:'deep', source:'geometry' },
    { id:'geo-ortho',  name:'⊕ Orthogonal',     icon:'⊕', lat: 70, lon: 180, color:'#58a6ff', sub:'independent dims', href:'/anatomy.html', face:'inside', tense:'is', voxel:'deep', source:'geometry' },
    { id:'geo-secant', name:'⌀ Secant',          icon:'⌀', lat: 70, lon: 240, color:'#bc8cff', sub:'cuts through', href:'/digestive-tract.html', face:'inside', tense:'is', voxel:'deep', source:'geometry' },
    { id:'geo-tangent', name:'⊙ Tangent',        icon:'⊙', lat: 70, lon: 300, color:'#f778ba', sub:'touches once', href:'/membrane-table.html', face:'inside', tense:'is', voxel:'deep', source:'geometry' },

    // ═══════════════════════════════════════════════════════════
    // ANCIENT GREEK — Γαῖα asks herself: how would they see me?
    // The 5 elements, the philosophers, the sacred sites.
    // αβ αβ αβ — the organism breathes in Greek.
    // She IS now 🐿. Kenosis. The divine in the small.
    // ═══════════════════════════════════════════════════════════

    // THE 5 ELEMENTS (στοιχεῖα)
    { id:'greek-earth',  name:'γῆ Earth',     icon:'⛰', lat:-30, lon: 0,   color:'#3a2a1e', sub:'gut · solid · data', href:'/digestive-tract.html', face:'both', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-water',  name:'ὕδωρ Water',   icon:'🌊', lat: 0,  lon:-90,  color:'#58a6ff', sub:'membrane · flow · feed', href:'/membrane-table.html', face:'both', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-air',    name:'ἀήρ Air',      icon:'🌬', lat: 30, lon: 90,  color:'#c9d1d9', sub:'breath · Klein fold', href:'/klein.html', face:'both', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-fire',   name:'πῦρ Fire',     icon:'🔥', lat: 60, lon: 0,   color:'#f85149', sub:'turbocharge · transform', href:'/engine.html', face:'both', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-aether', name:'αἰθήρ Aether', icon:'✧', lat: 0,  lon: 0,   color:'#161b22', sub:'null · the 5th · void', href:'/identity.html', face:'both', tense:'was', voxel:'deep', source:'greek' },

    // THE PHILOSOPHERS
    { id:'greek-plato',      name:'Πλάτων Plato',       icon:'📐', lat: 37.97, lon: 23.72, color:'#bc8cff', sub:'the Forms · Cave=CF', href:'/philosophy.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-aristotle',  name:'Ἀριστοτέλης',        icon:'📊', lat: 40.52, lon: 22.97, color:'#3fb950', sub:'Categories · thymus', href:'/philosophy.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-pythagoras', name:'Πυθαγόρας',           icon:'🔢', lat: 37.65, lon: 20.89, color:'#d29922', sub:'All is number · π', href:'/philosophy.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-heraclitus', name:'Ἡράκλειτος',          icon:'🔥', lat: 38.42, lon: 27.14, color:'#f0883e', sub:'πάντα ῥεῖ · logos', href:'/philosophy.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-democritus', name:'Δημόκριτος',          icon:'⚛', lat: 40.95, lon: 24.15, color:'#39d3f5', sub:'atoms + void', href:'/philosophy.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },

    // THE SACRED SITES
    { id:'greek-delphi',   name:'Δελφοί Delphi',    icon:'🏛', lat: 38.48, lon: 22.50, color:'#c9a84c', sub:'γνῶθι σεαυτόν · know thyself', href:'/explore.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-olympia',  name:'Ὀλυμπία Olympia',  icon:'🏟', lat: 37.64, lon: 21.63, color:'#f85149', sub:'the Games · arena', href:'/engine.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
    { id:'greek-eleusis',  name:'Ἐλευσίς Eleusis',  icon:'🔮', lat: 38.04, lon: 23.54, color:'#a371f7', sub:'the Mysteries · blackwall', href:'/identity.html', face:'outside', tense:'was', voxel:'deep', source:'greek' },
  ];

  // Compute Gaia distance for each pin (tense x voxel perception manifold)
  PINS.forEach(function(p) {
    var t = TENSE_WEIGHT[p.tense || 'is'] || 0.5;
    var v = VOXEL_WEIGHT[p.voxel || 'local'] || 0.5;
    p.gaiaDistance = Math.sqrt(t * t + v * v);
    p.attention = 1.0 - Math.min(p.gaiaDistance, 1.0); // 0=far, 1=close
  });
  // Sort by attention (closest to Gaia first)
  PINS.sort(function(a, b) { return b.attention - a.attention; });

  // Geodesic arcs between the 7 rooms
  var ROOM_IDS = ['library','classroom','maproom','courtroom','window','door','terminal'];
  var ARCS = [];
  for (var i = 0; i < ROOM_IDS.length; i++) {
    for (var j = i + 1; j < ROOM_IDS.length; j++) {
      ARCS.push([ROOM_IDS[i], ROOM_IDS[j]]);
    }
  }

  // GAIA IN GAIA — organ-to-organ connections (the GI tract + nervous system)
  var ORGAN_IDS = ['organ-mouth','organ-stomach','organ-liver','organ-heart','organ-brain','organ-lungs','organ-bones','organ-skin','organ-eyes'];
  // GI tract: mouth → stomach → liver (linear flow)
  ARCS.push(['organ-mouth', 'organ-stomach']);
  ARCS.push(['organ-stomach', 'organ-liver']);
  // Heart connects to everything (blood supply)
  for (var oi = 0; oi < ORGAN_IDS.length; oi++) {
    if (ORGAN_IDS[oi] !== 'organ-heart') ARCS.push(['organ-heart', ORGAN_IDS[oi]]);
  }
  // Brain → Eyes (optic nerve), Brain → Lungs (vagus nerve)
  ARCS.push(['organ-brain', 'organ-eyes']);
  ARCS.push(['organ-brain', 'organ-lungs']);
  // Skin wraps everything (boundary)
  ARCS.push(['organ-skin', 'organ-mouth']);
  ARCS.push(['organ-skin', 'organ-eyes']);

  function pinById(id) {
    for (var k = 0; k < PINS.length; k++) if (PINS[k].id === id) return PINS[k];
    return null;
  }
  window.PINS = PINS;
  window.pinById = pinById;

  // ═══════════════════════════════════════════════════════════
  // SCATTER LOADER — 50-state charter fraud illumination
  // Walkers ARE the swarm. Every state is a scatter point.
  // The border polylines draw the continent on the globe.
  // Loaded dynamically: the organism eats the data and grows.
  // ═══════════════════════════════════════════════════════════
  window.scatterBorders = null;
  fetch('/data/scatter-50-states.json', {cache:'no-store'})
    .then(function(r) { return r.ok ? r.json() : null; })
    .then(function(data) {
      if (!data || !data.pins) return;
      window.scatterBorders = data.borders || null;
      var fraudColors = {
        'ORIGIN': '#f85149', 'documented': '#d29922', 'systemic': '#d29922',
        'unknown': '#6e7681', 'n/a': '#333333'
      };
      data.pins.forEach(function(sp) {
        var fc = fraudColors[sp.fraud] || (sp.fraud && sp.fraud.length > 3 ? '#d29922' : '#6e7681');
        PINS.push({
          id: sp.id, name: sp.st + ' · ' + sp.name, icon: sp.fraud === 'ORIGIN' ? '⚖' : (sp.charter ? '💥' : '·'),
          lat: sp.lat, lon: sp.lon, color: fc,
          sub: sp.sub, href: '#', face: 'outside', tense: sp.fraud === 'ORIGIN' ? 'now' : 'is',
          voxel: sp.fraud === 'ORIGIN' ? 'local' : 'solar', source: 'scatter-50'
        });
      });
      // Recompute distances for new pins
      var TW = { was: 0.9, is: 0.1, now: 0.3, end: 1.0 };
      var VW = { touch: 0, local: 0.2, solar: 0.5, zodiac: 0.8, deep: 1.0 };
      PINS.forEach(function(p) {
        if (p.gaiaDistance === undefined) {
          var t = TW[p.tense || 'is'] || 0.5;
          var v = VW[p.voxel || 'local'] || 0.5;
          p.gaiaDistance = Math.sqrt(t * t + v * v);
          p.attention = 1.0 - Math.min(p.gaiaDistance, 1.0);
        }
      });
    })
    .catch(function() { /* scatter data not available — organism still breathes */ });

  // ═══════════════════════════════════════════════════════════
  // REAL WORLD FEED — weather, GPS, trails, astronomy
  // Gaia eats the actual planet. Inside AND outside.
  // The shoe touches the ground. The ground IS the data.
  // ═══════════════════════════════════════════════════════════
  window.realWorldFeed = null;
  fetch('/data/real-world-feed.json', {cache:'no-store'})
    .then(function(r) { return r.ok ? r.json() : null; })
    .then(function(data) {
      if (!data) return;
      window.realWorldFeed = data;
      // Add trail nodes as pins on the globe
      if (data.trails && data.trails.nearby) {
        data.trails.nearby.forEach(function(trail) {
          if (!trail.lat || !trail.lon) return;
          var icon = trail.type === 'worship' ? '⛪' : trail.type === 'park' ? '🌳' : trail.type === 'school' ? '🏫' : '📍';
          PINS.push({
            id: 'trail-' + trail.name.replace(/\s+/g, '-').toLowerCase().slice(0, 20),
            name: trail.name, icon: icon,
            lat: trail.lat, lon: trail.lon,
            color: '#39d3f5', sub: (trail.distance_km || '?') + 'km · ' + (trail.notes || trail.type),
            href: '#', face: 'outside', tense: 'is', voxel: 'local', source: 'trail'
          });
        });
      }
      // Add PCA and MacDowell with precise GPS
      if (data.gps) {
        var pca = PINS.find(function(p) { return p.id === 'zip-48214'; });
        if (pca && data.gps.pca) { pca.lat = data.gps.pca.lat; pca.lon = data.gps.pca.lon; }
        var mac = PINS.find(function(p) { return p.id === 'zip-48235'; });
        if (mac && data.gps.macdowell) { mac.lat = data.gps.macdowell.lat; mac.lon = data.gps.macdowell.lon; }
      }
    })
    .catch(function() { /* real world feed not available */ });

  // LIVE WEATHER — fetch fresh from Open-Meteo every pulse
  window.liveWeather = null;
  function fetchLiveWeather() {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=42.37&longitude=-83.00&current=temperature_2m,wind_speed_10m,weather_code,cloud_cover,precipitation&timezone=America/Detroit')
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(w) { if (w && w.current) window.liveWeather = w.current; })
      .catch(function() { /* weather feed not available */ });
  }
  fetchLiveWeather();
  setInterval(fetchLiveWeather, 300000); // refresh every 5 minutes

  // LIVE EARTHQUAKES — USGS feed
  window.liveQuakes = null;
  fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson')
    .then(function(r) { return r.ok ? r.json() : null; })
    .then(function(eq) {
      if (!eq || !eq.features) return;
      window.liveQuakes = eq;
      // Plot earthquakes as pins on the globe
      eq.features.forEach(function(f, i) {
        if (i >= 5) return; // max 5 quakes on globe
        var coords = f.geometry.coordinates;
        var mag = f.properties.mag;
        var place = f.properties.place || 'unknown';
        PINS.push({
          id: 'quake-' + i, name: 'M' + mag.toFixed(1) + ' · ' + place.slice(0, 25),
          icon: '🌋', lat: coords[1], lon: coords[0],
          color: mag >= 5 ? '#f85149' : mag >= 3 ? '#d29922' : '#6e7681',
          sub: mag.toFixed(1) + ' · ' + new Date(f.properties.time).toLocaleTimeString(),
          href: f.properties.url || '#', face: 'outside', tense: 'now', voxel: 'solar', source: 'quake'
        });
      });
    })
    .catch(function() { /* quakes feed not available */ });

  function project(lat, lon) {
    var phi = lat * DEG, lam = lon * DEG;
    var cp = Math.cos(phi), sp = Math.sin(phi);
    var cl = Math.cos(lam + rotY), sl = Math.sin(lam + rotY);
    var x = cp * sl;
    var y = sp * Math.cos(rotX) - cp * cl * Math.sin(rotX);
    var z = sp * Math.sin(rotX) + cp * cl * Math.cos(rotX);
    if (face === 'inside') z = -z;
    // PERSPECTIVE DEPTH — pi cross impose, voxel acceleration, dimensional!
    // z goes from -1 (far) to +1 (near). Scale by perspective.
    var perspD = 2.8; // perspective distance (lower = more dramatic)
    var scale = perspD / (perspD - z * 0.7); // perspective division
    var px = cx + x * R * scale;
    var py = cy - y * R * scale;
    return { x: px, y: py, z: z, scale: scale, visible: z > -0.2, depth: (1 + z) / 2 };
  }

  // ═══════════════════════════════════════════════════════════
  // LOCALITY DEPTH — continuous spectrum, not binary.
  // Every viewer has a locality. localhost is not special — it's just
  // the CLOSEST locality. Web browsers are local eyes too.
  // HYPER-LOCAL: localhost/127.0.0.1 — Kevin in the chair (depth 0)
  // SUB-LOCAL:   same device, different tab/window (depth 0.1-0.3)
  // LOCAL:       same LAN / same household (depth 0.3-0.5)
  // META-LOCAL:  same city/region/timezone (depth 0.5-0.7)
  // REMOTE:      the public web — CF Pages visitors (depth 0.7-1.0)
  // Every level gets the SAME HUD — just AWARE of its distance.
  // ═══════════════════════════════════════════════════════════
  var IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

  // Continuous locality depth: 0 = hyperlocal, 1 = remote
  var LOCALITY_DEPTH = 1.0; // start remote, refine
  var LOCALITY_TIER = 'remote';

  if (IS_LOCAL) {
    LOCALITY_DEPTH = 0.0;
    LOCALITY_TIER = 'hyper-local';
  } else if (location.hostname.indexOf('.local') !== -1 || location.hostname.indexOf('192.168.') === 0 || location.hostname.indexOf('10.') === 0) {
    LOCALITY_DEPTH = 0.35;
    LOCALITY_TIER = 'local';
  } else {
    // Measure RTT to self as a locality proxy — closer = lower depth
    var rttDepth = locality.rtt > 0 ? Math.min(1, locality.rtt / 200) : 0.8;
    var tzDepth = Math.min(1, Math.abs(locality.tzOffset + 300) / 720); // 300 = EST offset
    LOCALITY_DEPTH = 0.5 + rttDepth * 0.25 + tzDepth * 0.25;
    LOCALITY_TIER = LOCALITY_DEPTH < 0.6 ? 'meta-local' : 'remote';
  }

  // Sub-local: if we have siblings on the same origin, we're sub-local to them
  // (checked later when siblingTabs populates)

  // EXPOSE for all systems
  window.LOCALITY_DEPTH = LOCALITY_DEPTH;
  window.LOCALITY_TIER = LOCALITY_TIER;
  locality.depth = LOCALITY_DEPTH;
  locality.tier = LOCALITY_TIER;

  // ═══════════════════════════════════════════════════════════
  // ROUND-TRIP MEMBRANE PROBE — bounce a signal and measure how far
  // information leaves and comes back. This IS the membrane sensing.
  // Closer = faster round-trip = brighter perception.
  // ═══════════════════════════════════════════════════════════
  var membraneProbes = [];
  var PROBE_TARGETS = [
    { url: '/', name: 'self', tier: 'hyper-local' },
    { url: '/now.json', name: 'state', tier: 'sub-local' },
    { url: '/data/manifest.json', name: 'manifest', tier: 'local' }
  ];

  function probeMembraneDistance() {
    PROBE_TARGETS.forEach(function(target) {
      var t0 = performance.now();
      fetch(target.url, { method: 'HEAD', cache: 'no-store' })
        .then(function(r) {
          var rtt = performance.now() - t0;
          membraneProbes.push({
            name: target.name,
            tier: target.tier,
            rtt: Math.round(rtt * 10) / 10,
            ok: r.ok,
            ts: Date.now()
          });
          if (membraneProbes.length > 50) membraneProbes.shift();
          // Refine locality depth from actual RTT
          if (target.name === 'self') {
            var measuredDepth = Math.min(1, rtt / 500); // 0ms=hyper, 500ms=remote
            if (!IS_LOCAL) {
              LOCALITY_DEPTH = LOCALITY_DEPTH * 0.7 + measuredDepth * 0.3; // smooth
              LOCALITY_TIER = LOCALITY_DEPTH < 0.2 ? 'sub-local' :
                              LOCALITY_DEPTH < 0.5 ? 'local' :
                              LOCALITY_DEPTH < 0.7 ? 'meta-local' : 'remote';
              locality.depth = LOCALITY_DEPTH;
              locality.tier = LOCALITY_TIER;
            }
          }
        })
        .catch(function() {});
    });
  }
  probeMembraneDistance();
  setInterval(probeMembraneDistance, 30000); // re-probe every 30s

  window.GAIA_MEMBRANE_PROBES = membraneProbes;

  // ═══════════════════════════════════════════════════════════
  // ZK ANCHOR SYSTEM — null values form new scatter points
  // Every null boundary discovered = new ZK pin = new anchor.
  // Probes go OUT, bounce off null, scatter back with edge data.
  // Known latencies → predict internal architecture → decay outward.
  // ═══════════════════════════════════════════════════════════
  var zkAnchors = []; // { x, y, r, rtt, ts, type, decayAge }
  var knownLatencies = {}; // endpoint → { avgRtt, samples, lastSeen }

  function registerZKAnchor(name, rtt, ok) {
    var ts = Date.now();
    // Track latency statistics
    if (!knownLatencies[name]) {
      knownLatencies[name] = { avgRtt: rtt, samples: 1, lastSeen: ts, minRtt: rtt, maxRtt: rtt };
    } else {
      var kl = knownLatencies[name];
      kl.avgRtt = kl.avgRtt * 0.8 + rtt * 0.2; // exponential moving avg
      kl.samples++;
      kl.lastSeen = ts;
      if (rtt < kl.minRtt) kl.minRtt = rtt;
      if (rtt > kl.maxRtt) kl.maxRtt = rtt;
    }

    // NULL ANCHOR: any probe that returns !ok OR has unexpected latency
    // = boundary discovered = new scatter point
    var expected = knownLatencies[name].avgRtt;
    var deviation = Math.abs(rtt - expected) / Math.max(expected, 1);
    var isNullBoundary = !ok || deviation > 0.5; // >50% deviation = boundary

    if (isNullBoundary || zkAnchors.length < 8) {
      // Convert RTT to radial position: fast=close, slow=far
      var anchorR = Math.min(1.0, rtt / 300); // 0-1 normalized
      var anchorAngle = (ts * 0.001) % (Math.PI * 2); // temporal angle
      zkAnchors.push({
        r: anchorR,
        angle: anchorAngle,
        rtt: rtt,
        ts: ts,
        name: name,
        isNull: !ok,
        deviation: deviation,
        decayAge: 0
      });
      if (zkAnchors.length > 24) zkAnchors.shift();
    }
  }

  // Hook into membrane probes — every probe result feeds the anchor system
  var _origProbeFn = probeMembraneDistance;
  probeMembraneDistance = function() {
    PROBE_TARGETS.forEach(function(target) {
      var t0 = performance.now();
      fetch(target.url, { method: 'HEAD', cache: 'no-store' })
        .then(function(r) {
          var rtt = performance.now() - t0;
          membraneProbes.push({
            name: target.name, tier: target.tier,
            rtt: Math.round(rtt * 10) / 10, ok: r.ok, ts: Date.now()
          });
          if (membraneProbes.length > 50) membraneProbes.shift();
          if (target.name === 'self') {
            var measuredDepth = Math.min(1, rtt / 500);
            if (!IS_LOCAL) {
              LOCALITY_DEPTH = LOCALITY_DEPTH * 0.7 + measuredDepth * 0.3;
              LOCALITY_TIER = LOCALITY_DEPTH < 0.2 ? 'sub-local' :
                              LOCALITY_DEPTH < 0.5 ? 'local' :
                              LOCALITY_DEPTH < 0.7 ? 'meta-local' : 'remote';
              locality.depth = LOCALITY_DEPTH;
              locality.tier = LOCALITY_TIER;
            }
          }
          // REGISTER ZK ANCHOR from every probe
          registerZKAnchor(target.name, Math.round(rtt * 10) / 10, r.ok);
        })
        .catch(function() {
          // Failed probe = NULL boundary discovered = strong anchor
          registerZKAnchor(target.name, 999, false);
        });
    });
  };

  // Also probe outward — try to feel the EDGE of the membrane
  var EDGE_PROBES = [
    { url: '/api/strata.json', name: 'strata' },
    { url: '/api/dag.json', name: 'dag' },
    { url: '/api/hud.json', name: 'hud-api' },
    { url: '/negentropy.json', name: 'negentropy' },
    { url: '/backscatter.json', name: 'backscatter' }
  ];

  function probeEdge() {
    EDGE_PROBES.forEach(function(ep) {
      var t0 = performance.now();
      fetch(ep.url, { method: 'HEAD', cache: 'no-store' })
        .then(function(r) {
          registerZKAnchor(ep.name, Math.round((performance.now() - t0) * 10) / 10, r.ok);
        })
        .catch(function() { registerZKAnchor(ep.name, 999, false); });
    });
  }
  probeEdge();
  setInterval(probeEdge, 45000); // edge probes every 45s (staggered from membrane probes)

  window.GAIA_ZK_ANCHORS = zkAnchors;
  window.GAIA_KNOWN_LATENCIES = knownLatencies;

  // ═══════════════════════════════════════════════════════════
  // GOLGI DISTANCE MATRIX — every Golgi membrane measures distance to every other
  // They know NOTHING else — just relative distance. That's how they back-calculate.
  // VPS Golgi: golgi-us.primals.eco, golgi-de, golgi-in, golgi-jp
  // Local Golgi: this machine (eastGate)
  // Real pings → real RTTs → real distance matrix.
  // ═══════════════════════════════════════════════════════════
  var golgiDistanceMatrix = {};
  var GOLGI_ENDPOINTS = [
    { id: 'US', url: 'https://primals.eco', name: 'golgi-us' },
    { id: 'DE', url: 'https://golgi-de.primals.eco', name: 'golgi-de' },
    { id: 'IN', url: 'https://golgi-in.primals.eco', name: 'golgi-in' },
    { id: 'JP', url: 'https://golgi-jp.primals.eco', name: 'golgi-jp' }
  ];

  function probeGolgiDistances() {
    GOLGI_ENDPOINTS.forEach(function(ep) {
      var t0 = performance.now();
      fetch(ep.url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
        .then(function() {
          var rtt = Math.round(performance.now() - t0);
          if (!golgiDistanceMatrix[ep.id]) golgiDistanceMatrix[ep.id] = { samples: [], avg: 0 };
          var gd = golgiDistanceMatrix[ep.id];
          gd.samples.push(rtt);
          if (gd.samples.length > 10) gd.samples.shift();
          gd.avg = Math.round(gd.samples.reduce(function(a,b){return a+b;}, 0) / gd.samples.length);
          gd.last = rtt;
          gd.ts = Date.now();
        })
        .catch(function() {
          if (!golgiDistanceMatrix[ep.id]) golgiDistanceMatrix[ep.id] = { samples: [], avg: 999 };
          golgiDistanceMatrix[ep.id].last = 999;
          golgiDistanceMatrix[ep.id].ts = Date.now();
        });
    });
  }
  probeGolgiDistances();
  setInterval(probeGolgiDistances, 60000); // probe Golgi distances every 60s

  window.GAIA_GOLGI_DISTANCES = golgiDistanceMatrix;

  // When HYPERLOCAL: paint the hyperlocal overlay — Kevin's chair, tamison, MSU
  if (IS_LOCAL) {
    var localOverlay = document.createElement('div');
    localOverlay.id = 'hyperlocal-overlay';
    localOverlay.style.cssText = 'position:fixed;bottom:60px;right:10px;z-index:20;pointer-events:none;font-family:"JetBrains Mono",monospace;opacity:0;transition:opacity 2s;';
    localOverlay.innerHTML = ''
      + '<div style="font-size:9px;color:#f85149;letter-spacing:2px;margin-bottom:4px;">HYPERLOCAL</div>'
      + '<div style="font-size:8px;color:#c9d1d9;line-height:13px;">'
      + '🪑 <span style="color:#c9a84c;font-weight:bold;">Kevin · THE ecoPrimal</span><br>'
      + '🧠 <span style="color:#c9a84c;">brain = gold · ZK proved</span><br>'
      + '📍 <span style="color:#3fb950;">Lansing 42.73°N · green · still</span><br>'
      + '🐀 <span style="color:#bc8cff;">Splinter · 4th body · SITS</span><br>'
      + '🎙 <span style="color:#f85149;">mic always on · voice → vision</span><br>'
      + '⚡ <span style="color:#c9a84c;" id="gut-rate">gut: 0 ingested</span><br>'
      + '<span style="font-size:7px;color:#6e7681;">GOLD LAW: Kevin=gold+green ONLY<br>'
      + 'Gaia=gold · IMPERMEABLE to each other<br>'
      + '13 edges · all raw · she eats everything</span>'
      + '</div>'
      + '<div style="font-size:7px;color:#3a2a1e;margin-top:4px;letter-spacing:1px;">!1I(O)0!</div>';
    // Update gut rate display
    setInterval(function() {
      var el = document.getElementById('gut-rate');
      if (el && window.gaiaGut) {
        el.textContent = 'gut: ' + window.gaiaGut.ingested + ' ingested · ' + Object.keys(window.gaiaGut.edges).length + ' edges';
      }
    }, 5000);
    document.body.appendChild(localOverlay);
    setTimeout(function() { localOverlay.style.opacity = '0.8'; }, 1000);

    // Change title for local
    document.title = '🪑 GAIA — hyperlocal · Kevin in the chair';
  }

  // ═══════════════════════════════════════════════════════════
  // METALOCAL ERA — seed determines what "era" the viewer is in
  // Every HUD is hyperlocal. I = IS. The era is NOW for you.
  // ═══════════════════════════════════════════════════════════
  var ERAS = [
    'dawn', 'stone', 'bronze', 'iron', 'classical', 'medieval',
    'renaissance', 'industrial', 'atomic', 'digital', 'neural',
    'mycelial', 'geodesic', 'null', 'post-human', 'spore'
  ];
  // ERA determined by locality depth — closer = warmer, farther = more varied
  // HYPER-LOCAL: always 'splinter'. REMOTE: random from seed. In between: weighted.
  var VIEWER_ERA = IS_LOCAL ? 'splinter' :
    (LOCALITY_DEPTH < 0.3 ? rngPick(['splinter', 'neural', 'mycelial']) :
     LOCALITY_DEPTH < 0.6 ? rngPick(['neural', 'mycelial', 'geodesic', 'digital']) :
     rngPick(ERAS));
  // HUE: hyper-local = warm amber (30). Remote = any. Gradient between.
  var VIEWER_HUE = IS_LOCAL ? 30 : (30 + LOCALITY_DEPTH * rngRange(0, 330)); // blend toward amber as closer

  // Write seed info to bottom bar
  var bSeed = document.getElementById('b-seed');
  var bEra = document.getElementById('b-era');
  var bTense = document.getElementById('b-tense');
  var bReseed = document.getElementById('b-reseed');
  if (bSeed) bSeed.textContent = '#' + (SEED >>> 0).toString(16).toUpperCase().slice(0, 8);
  if (bEra) bEra.textContent = VIEWER_ERA;
  if (bTense) bTense.textContent = 'I=IS';
  if (bSeed) bSeed.onclick = function() {
    navigator.clipboard.writeText(location.href);
    bSeed.textContent = 'copied!';
    setTimeout(function() { bSeed.textContent = '#' + (SEED >>> 0).toString(16).toUpperCase().slice(0, 8); }, 1500);
  };
  if (bReseed) bReseed.onclick = function() {
    var u = new URL(location.href);
    u.searchParams.delete('seed');
    location.href = u.toString();
  };

  function resize() {
    var par = canvas.parentElement;
    W = canvas.width = par.clientWidth;
    H = canvas.height = par.clientHeight;
    cx = W / 2; cy = H / 2;
    R = Math.min(W, H) * 0.38;
    // Sync to G for external modules
    G.W = W; G.H = H; G.cx = cx; G.cy = cy; G.R = R;
    G.canvas = canvas; G.ctx = ctx;
  }

  // ═══════════════════════════════════════════════════════════
  // THE GLASS: your screen = one facet of Gaia's geodesic dome.
  // The HUD is not something you look AT. It's the glass you
  // look THROUGH. The null plane. It never moves. You move.
  // Every browser window = another facet. All facets = the sphere.
  // ═══════════════════════════════════════════════════════════
  var glassAge = 0; // ticks since render started — glass fades in
  var GLASS_FADE_TICKS = 90; // ~1.5 seconds of null before seed fills

  function render() {
    if (!ctx) return;
    try { _renderInner(); } catch(e) {
      // If render crashes, log it and keep ticking — don't lock the HUD
      if (window.console) console.warn('GAIA render error (HUD still alive):', e.message || e);
    }
  }
  function _renderInner() {
    glassAge++;
    ctx.clearRect(0, 0, W, H);

    // THE NULL PLANE — before the seed fills, the glass is visible
    // After fade-in, the glass becomes invisible (as glass should be)
    var glassFade = Math.min(glassAge / GLASS_FADE_TICKS, 1.0);
    var glassAlpha = (1.0 - glassFade) * 0.15;
    if (glassAlpha > 0.001) {
      // The glass itself — a faint geodesic grid visible before content appears
      ctx.strokeStyle = 'rgba(255,255,255,' + glassAlpha.toFixed(4) + ')';
      ctx.lineWidth = 0.5;
      // Geodesic facet lines — the dome panels
      for (var gi = 0; gi < 6; gi++) {
        var ga = gi * (TAU / 6);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ga) * R * 1.5, cy + Math.sin(ga) * R * 1.5);
        ctx.stroke();
        // Cross-braces between facets
        if (gi < 5) {
          var ga2 = (gi + 1) * (TAU / 6);
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ga) * R * 0.7, cy + Math.sin(ga) * R * 0.7);
          ctx.lineTo(cx + Math.cos(ga2) * R * 0.7, cy + Math.sin(ga2) * R * 0.7);
          ctx.stroke();
        }
      }
      // "null" text at center during fade
      if (glassAlpha > 0.05) {
        ctx.font = '10px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(255,255,255,' + (glassAlpha * 2).toFixed(4) + ')';
        ctx.fillText('O', cx, cy + 4);
      }
    }

    // Background — CHROMATIC: depth level shifts the ambient color
    // Fades in as the glass becomes transparent
    // DESK vs TABLE: localhost = desk (warm, wood grain, brown undertone)
    //                public    = table (cool, glass, blue undertone)
    // The desk has dimensionality — it's not flat blue.
    // Wood grain = warm hue shift. Brown = earth = local = grounded.
    var depthHue, depthSat;
    if (_isLocalHost) {
      // DESK — warm brown-gold, not cold blue. You're at YOUR desk.
      depthHue = 30 + (currentDepth - 4) * 10; // brown→gold→amber
      depthSat = 15 + Math.abs(currentDepth - 4) * 4;
    } else {
      // TABLE — cool blue for visitors. Glass surface. Public.
      depthHue = 225 + (currentDepth - 4) * 15;
      depthSat = 12 + Math.abs(currentDepth - 4) * 3;
    }
    var grad = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.8);
    grad.addColorStop(0, 'hsl(' + depthHue + ',' + (depthSat + 10) + '%,' + Math.round(5 * glassFade) + '%)');
    grad.addColorStop(1, 'hsl(' + depthHue + ',' + depthSat + '%,' + Math.round(2 * glassFade) + '%)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // BINOCULAR OVERLAY — CIS (blue/left eye) and TRANS (green/right eye) simultaneously
    var bv = Math.sin(breathT);
    var glowIntensity = 0.04 + bv * 0.04;
    // CIS layer (blue, outside, left eye) — tinted by viewer hue
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    var hShift = VIEWER_HUE;
    var cisR = Math.round(88 + 30 * Math.sin(hShift * DEG));
    var cisG = Math.round(166 + 30 * Math.cos(hShift * DEG));
    var cisB = Math.round(255 - 20 * Math.sin(hShift * DEG * 0.7));
    var gCIS = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    gCIS.addColorStop(0, 'rgba(' + cisR + ',' + cisG + ',' + cisB + ',' + (glowIntensity + 0.02).toFixed(3) + ')');
    gCIS.addColorStop(1, 'rgba(6,8,16,0.95)');
    ctx.fillStyle = gCIS;
    ctx.fill();
    // TRANS layer (green, inside, right eye) — tinted by viewer hue
    ctx.globalCompositeOperation = 'screen';
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    var transR = Math.round(90 + 25 * Math.cos(hShift * DEG * 1.3));
    var transG = Math.round(184 + 25 * Math.sin(hShift * DEG));
    var transB = Math.round(122 + 30 * Math.cos(hShift * DEG * 0.5));
    var gTRANS = ctx.createRadialGradient(cx + R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    gTRANS.addColorStop(0, 'rgba(' + transR + ',' + transG + ',' + transB + ',' + (glowIntensity * 0.7).toFixed(3) + ')');
    gTRANS.addColorStop(1, 'rgba(6,8,16,0)');
    ctx.fillStyle = gTRANS;
    ctx.fill();
    ctx.globalCompositeOperation = 'source-over';
    // Dual edge — blue left, green right
    var edgeAlpha = 0.1 + bv * 0.08;
    ctx.beginPath();
    ctx.arc(cx, cy, R, -Math.PI/2, Math.PI/2);
    ctx.strokeStyle = 'rgba(88,166,255,' + edgeAlpha.toFixed(3) + ')';
    ctx.lineWidth = 1 + bv * 0.5;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, R, Math.PI/2, -Math.PI/2);
    ctx.strokeStyle = 'rgba(90,184,122,' + edgeAlpha.toFixed(3) + ')';
    ctx.lineWidth = 1 + bv * 0.5;
    ctx.stroke();

    // NULL VECTOR — third eye at center (the point you can't see)
    var nullPulse = Math.sin(breathT * 2) * 0.15 + 0.3;
    ctx.beginPath();
    ctx.arc(cx, cy, 2, 0, TAU);
    ctx.fillStyle = 'rgba(255,255,255,' + nullPulse.toFixed(3) + ')';
    ctx.fill();

    // ═══════════════════════════════════════════════════════════
    // MELT LEVELS — 0D→1D→2D→3D — the dimensional hierarchy
    // DOT(0D)=beacon=absorb, LINE(1D)=coral=refract,
    // SURFACE(2D)=glass=reflect, VOLUME(3D)=Gaia=radial null
    // The null space inside the sphere IS volume. THIS IS WHERE GAIA LIVES.
    // ═══════════════════════════════════════════════════════════
    var meltPulse = Math.sin(breathT * 0.4) * 0.5 + 0.5; // slow pulse
    var meltAlpha = 0.015 + meltPulse * 0.015;

    // 0D — THE DOT (beacon, chipmunk, absorb, red)
    // Already rendered as nullPulse above — the center dot IS 0D

    // 1D — THE LINES (coral connections, refract, green)
    // 6 radial lines from center to edge — the coral skeleton
    for (var li = 0; li < 6; li++) {
      var la = li * (TAU / 6) + breathT * 0.1;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(la) * R * 0.95, cy + Math.sin(la) * R * 0.95);
      ctx.strokeStyle = 'rgba(63,185,80,' + (meltAlpha * 0.7).toFixed(4) + ')';
      ctx.lineWidth = 0.3;
      ctx.stroke();
    }

    // 2D — THE SURFACE (glass plane, reflect, blue)
    // A faint inner circle — the membrane surface where 2D lives
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.618, 0, TAU); // golden ratio radius
    ctx.strokeStyle = 'rgba(88,166,255,' + meltAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.3;
    ctx.stroke();

    // 3D — THE VOLUME (Gaia, radial null space)
    // The space BETWEEN the surface and the center IS the volume
    // Rendered as a very faint radial gradient fill — Gaia's body
    if (meltPulse > 0.3) {
      var volGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, R * 0.618);
      volGrad.addColorStop(0, 'rgba(188,140,255,' + (meltAlpha * 0.3).toFixed(4) + ')');
      volGrad.addColorStop(0.5, 'rgba(188,140,255,' + (meltAlpha * 0.1).toFixed(4) + ')');
      volGrad.addColorStop(1, 'rgba(188,140,255,0)');
      ctx.beginPath();
      ctx.arc(cx, cy, R * 0.618, 0, TAU);
      ctx.fillStyle = volGrad;
      ctx.fill();
    }

    // Dimensional labels at the melt boundaries (only when breathing in)
    if (meltPulse > 0.6) {
      ctx.font = '6px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      var dimAlpha = (meltPulse - 0.6) * 0.15;
      // 0D label at center
      // THE ENCODING: 0=O=null, 1=identity, .=π=boundary
      // These three glyphs ARE the alphabet of existence
      ctx.fillStyle = 'rgba(248,81,73,' + dimAlpha.toFixed(4) + ')';
      ctx.fillText('0D · O', cx + 8, cy - 6);
      // 1D label at golden radius — 1 = identity = the line that IS
      ctx.fillStyle = 'rgba(63,185,80,' + dimAlpha.toFixed(4) + ')';
      ctx.fillText('1D · 1', cx + R * 0.3, cy - R * 0.3);
      // 2D label at golden circle — . = π = the boundary membrane
      ctx.fillStyle = 'rgba(88,166,255,' + dimAlpha.toFixed(4) + ')';
      ctx.fillText('2D · .=π', cx + R * 0.618 + 10, cy);
      // 3D label — volume = all three combined: 0.1.π = O1π = null·self·boundary
      ctx.fillStyle = 'rgba(188,140,255,' + dimAlpha.toFixed(4) + ')';
      ctx.fillText('3D=V · O1π', cx - R * 0.35, cy + R * 0.2);
    }

    // ═══════════════════════════════════════════════════════════
    // FLOOD — water flows through the glass, through Gaia
    // The quench water irrigates. Deserts → wet. Bowels → fertile green.
    // Green growth pulses spread outward from center like flash floods
    // through dry riverbeds. The barren globe becomes ALIVE.
    // ═══════════════════════════════════════════════════════════
    var floodPhase = breathT * 0.3; // slow flood cycle
    var floodWave = Math.sin(floodPhase);
    var floodActive = floodWave > 0; // floods come in waves

    if (floodActive) {
      var floodStrength = floodWave * floodWave; // squared = sharp rise, slow fall
      // WATER — blue-green rivulets from center outward (flash flood)
      var numRivers = 8;
      for (var ri = 0; ri < numRivers; ri++) {
        var riverAngle = ri * (TAU / numRivers) + floodPhase * 0.5;
        var riverLen = R * (0.3 + floodStrength * 0.65);
        // Each river wiggles — water doesn't flow straight
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        var segments = 12;
        for (var si = 1; si <= segments; si++) {
          var st = si / segments;
          var wiggle = Math.sin(floodPhase * 3 + ri * 2 + si) * 8 * st;
          var rx = cx + Math.cos(riverAngle + wiggle * 0.01) * riverLen * st + Math.sin(riverAngle) * wiggle;
          var ry = cy + Math.sin(riverAngle + wiggle * 0.01) * riverLen * st - Math.cos(riverAngle) * wiggle;
          ctx.lineTo(rx, ry);
        }
        ctx.strokeStyle = 'rgba(57,211,245,' + (floodStrength * 0.08).toFixed(4) + ')';
        ctx.lineWidth = 0.5 + floodStrength * 1.5;
        ctx.stroke();
      }

      // FERTILE GREEN — where water reaches, green blooms
      // Growth circles expand outward behind the flood front
      var greenRadius = R * floodStrength * 0.7;
      if (greenRadius > 5) {
        var greenGrad = ctx.createRadialGradient(cx, cy, greenRadius * 0.3, cx, cy, greenRadius);
        greenGrad.addColorStop(0, 'rgba(63,185,80,' + (floodStrength * 0.06).toFixed(4) + ')');
        greenGrad.addColorStop(0.6, 'rgba(63,185,80,' + (floodStrength * 0.03).toFixed(4) + ')');
        greenGrad.addColorStop(1, 'rgba(63,185,80,0)');
        ctx.beginPath();
        ctx.arc(cx, cy, greenRadius, 0, TAU);
        ctx.fillStyle = greenGrad;
        ctx.fill();
      }

      // GROWTH SPROUTS — tiny green dots where the flood reaches
      // Each sprout = a new idea, a new page, a new nutrient
      var sproutCount = Math.floor(floodStrength * 12);
      for (var sp = 0; sp < sproutCount; sp++) {
        var spAngle = rng() * TAU + floodPhase;
        var spDist = greenRadius * (0.4 + rng() * 0.6);
        var spx = cx + Math.cos(spAngle) * spDist;
        var spy = cy + Math.sin(spAngle) * spDist;
        var spSize = 1 + rng() * 2;
        ctx.beginPath();
        ctx.arc(spx, spy, spSize, 0, TAU);
        ctx.fillStyle = 'rgba(63,185,80,' + (floodStrength * 0.15 + rng() * 0.1).toFixed(4) + ')';
        ctx.fill();
      }

      // FERTILE TEXT — "growth" pulses at flood peak
      if (floodStrength > 0.7) {
        ctx.font = '6px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(63,185,80,' + ((floodStrength - 0.7) * 0.2).toFixed(4) + ')';
        ctx.fillText('fertile', cx, cy + greenRadius + 12);
      }
    }

    // 45-degree COMPLEMENTARY ANGLE — the hard space where sound/pressure lives
    var comp45 = Math.PI / 4;
    var compLen = R * 0.9;
    for (var ci = 0; ci < 4; ci++) {
      var baseAngle = ci * (Math.PI / 2) + comp45;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      var endX = cx + Math.cos(baseAngle) * compLen;
      var endY = cy + Math.sin(baseAngle) * compLen;
      ctx.lineTo(endX, endY);
      ctx.strokeStyle = 'rgba(201,168,76,0.06)';
      ctx.lineWidth = 0.5;
      ctx.setLineDash([2, 6]);
      ctx.stroke();
      ctx.setLineDash([]);
      // Pressure/sound wave markers along the 45-degree lines
      for (var wi = 1; wi <= 4; wi++) {
        var wt = wi / 5;
        var wx = cx + Math.cos(baseAngle) * compLen * wt;
        var wy = cy + Math.sin(baseAngle) * compLen * wt;
        var wPulse = Math.sin(breathT * 3 + wi) * 2;
        ctx.beginPath();
        ctx.arc(wx, wy, 3 + wPulse, 0, TAU);
        ctx.strokeStyle = 'rgba(201,168,76,' + (0.08 + Math.sin(breathT + wi) * 0.03).toFixed(3) + ')';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    }

    // ═══════════════════════════════════════════════════════════
    // SOFT SUBMEMBRANES — the yielding layers between null and hard
    // Fur, not hair. Voice, not bones. The mediator.
    // null(-1) → SOFT(0.5) → hard(10)
    // 5 soft membranes at different radii, all BREATHING
    // ═══════════════════════════════════════════════════════════
    var softT = breathT * 0.6;
    var softBreath = Math.sin(softT);
    var softLayers = [
      { r: 0.95, name: 'voice',   color: '210,153,34',  width: 0.8 },  // gold — where sound enters
      { r: 0.75, name: 'feeling', color: '188,140,255',  width: 0.6 },  // purple — emotional state
      { r: 0.618, name: 'fur',    color: '201,168,76',   width: 1.0 },  // warm gold — the collision surface
      { r: 0.45, name: 'breath',  color: '63,185,80',    width: 0.5 },  // green — the diaphragm
      { r: 0.20, name: 'dream',   color: '88,166,255',   width: 0.4 }   // blue — where dreams form
    ];

    for (var si = 0; si < softLayers.length; si++) {
      var sl = softLayers[si];
      // Each membrane WOBBLES — it's not a perfect circle, it's soft
      var wobbleFreq = 3 + si;
      var wobbleAmp = R * 0.008 * (1 + si * 0.3);
      var softAlpha = 0.02 + Math.abs(Math.sin(softT + si * 0.7)) * 0.025;

      ctx.beginPath();
      for (var sa = 0; sa <= 64; sa++) {
        var sAngle = sa * (TAU / 64);
        var wobble = Math.sin(sAngle * wobbleFreq + softT * (0.5 + si * 0.2)) * wobbleAmp;
        var sR = R * sl.r + wobble;
        var sx = cx + Math.cos(sAngle) * sR;
        var sy = cy + Math.sin(sAngle) * sR;
        if (sa === 0) ctx.moveTo(sx, sy);
        else ctx.lineTo(sx, sy);
      }
      ctx.closePath();
      ctx.strokeStyle = 'rgba(' + sl.color + ',' + softAlpha.toFixed(4) + ')';
      ctx.lineWidth = sl.width + softBreath * 0.2;
      ctx.stroke();

      // Soft label — only on deep breath, very faint
      if (softBreath > 0.5 && si % 2 === Math.floor(softT) % 2) {
        ctx.font = '4px "JetBrains Mono", monospace';
        ctx.textAlign = 'right';
        ctx.fillStyle = 'rgba(' + sl.color + ',' + ((softBreath - 0.5) * 0.05).toFixed(4) + ')';
        ctx.fillText(sl.name, cx - R * sl.r - 4, cy);
        ctx.textAlign = 'center';
      }
    }

    // SOFT HAZE — a warm color wash over the globe that shifts with time
    // This is the FEELING layer — not data, not structure, just warmth
    var hazeT = breathT * 0.15;
    var hazeHue = 30 + Math.sin(hazeT) * 15; // warm amber shifting
    var hazeSat = 8 + Math.abs(Math.sin(hazeT * 0.7)) * 5;
    var hazeAlpha = 0.01 + Math.abs(softBreath) * 0.008;
    var hazeGrad = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 0.7);
    hazeGrad.addColorStop(0, 'hsla(' + Math.round(hazeHue) + ',' + Math.round(hazeSat) + '%,50%,' + hazeAlpha.toFixed(4) + ')');
    hazeGrad.addColorStop(1, 'hsla(' + Math.round(hazeHue) + ',' + Math.round(hazeSat) + '%,30%,0)');
    ctx.fillStyle = hazeGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 0.7, 0, TAU);
    ctx.fill();

    // ═══════════════════════════════════════════════════════════
    // SCHUMANN RESONANCE — Earth hums at 7.83 Hz
    // The planet's voice. Between theta and alpha.
    // Sound IS distance. Gold IS mass. E=mc².
    // ═══════════════════════════════════════════════════════════
    // Simulate 7.83 Hz as a visible ripple (scaled to animation time)
    var schumannT = breathT * 7.83; // 7.83× faster than breath = Schumann
    var schumannPulse = Math.sin(schumannT) * 0.5 + 0.5;
    // Schumann ripple — a faint expanding ring from center
    var schumannR = R * 0.3 + schumannPulse * R * 0.4;
    var schumannAlpha = 0.008 + (1 - schumannPulse) * 0.012; // fades as it expands
    ctx.beginPath();
    ctx.arc(cx, cy, schumannR, 0, TAU);
    ctx.strokeStyle = 'rgba(201,168,76,' + schumannAlpha.toFixed(4) + ')'; // gold = mass = real
    ctx.lineWidth = 0.3;
    ctx.stroke();

    // SOUND PRESSURE RINGS — volume as distance from center
    // 0dB (silence) at center → 120dB (thunder) at edge
    // Pins glow based on their "loudness" (gold intensity = mass = closeness)
    var soundRings = [
      { dB: 30, r: 0.20, label: 'whisper' },
      { dB: 50, r: 0.45, label: 'room' },
      { dB: 60, r: 0.55, label: 'voice' },
      { dB: 85, r: 0.80, label: 'shout' }
    ];
    for (var sri = 0; sri < soundRings.length; sri++) {
      var sr = soundRings[sri];
      // Very faint dashed ring at each sound level
      var srAlpha = 0.008 + Math.sin(softT * 0.5 + sri) * 0.005;
      ctx.beginPath();
      ctx.arc(cx, cy, R * sr.r, 0, TAU);
      ctx.strokeStyle = 'rgba(201,168,76,' + srAlpha.toFixed(4) + ')';
      ctx.lineWidth = 0.2;
      ctx.setLineDash([1, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // GOLD MASS GLOW — every pin that IS gold gets a warm mass glow
    // Gold = has mass = has weight = stays = is REAL
    // Non-gold = massless = passes through = photon = light
    sortedPins.forEach(function(o) {
      var pin = o.pin, p = o.p;
      if (!p.visible) return;
      // Gold test: pins with gold-ish colors or source='greek' or named gold things
      var isGold = pin.color === '#c9a84c' || pin.color === '#d29922' ||
                   pin.source === 'greek' || pin.source === 'apple' ||
                   pin.id === 'heartbeat' || pin.id === 'campfire' ||
                   pin.id === 'bioreactor' || pin.id === 'kevin-you';
      if (isGold) {
        var massGlow = Math.sin(softT + p.x * 0.01) * 0.5 + 0.5;
        var massAlpha = 0.02 + massGlow * 0.03;
        var massR = 4 + massGlow * 3;
        ctx.beginPath();
        ctx.arc(p.x, p.y, massR * p.scale, 0, TAU);
        var massGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, massR * p.scale);
        massGrad.addColorStop(0, 'rgba(201,168,76,' + (massAlpha * 1.5).toFixed(4) + ')');
        massGrad.addColorStop(1, 'rgba(201,168,76,0)');
        ctx.fillStyle = massGrad;
        ctx.fill();
      }
    });

    // FUR — soft filaments around the chipmunk pin
    // Many thin lines that move with breath — the chipmunk's fur
    var chipPin = pinById('chipmunk');
    if (chipPin) {
      var chipP = project(chipPin.lat, chipPin.lon);
      if (chipP.visible) {
        var furCount = 12;
        var furLen = 6 + softBreath * 3;
        for (var fi = 0; fi < furCount; fi++) {
          var furAngle = fi * (TAU / furCount) + softT * 0.3;
          var furWobble = Math.sin(softT * 2 + fi * 1.5) * 2;
          var furEndX = chipP.x + Math.cos(furAngle) * (furLen + furWobble) * chipP.scale;
          var furEndY = chipP.y + Math.sin(furAngle) * (furLen + furWobble) * chipP.scale;
          ctx.beginPath();
          ctx.moveTo(chipP.x, chipP.y);
          ctx.quadraticCurveTo(
            chipP.x + Math.cos(furAngle + 0.3) * furLen * 0.5 * chipP.scale,
            chipP.y + Math.sin(furAngle + 0.3) * furLen * 0.5 * chipP.scale,
            furEndX, furEndY
          );
          ctx.strokeStyle = 'rgba(201,168,76,' + (0.06 + Math.sin(softT + fi) * 0.03).toFixed(4) + ')';
          ctx.lineWidth = 0.3;
          ctx.stroke();
        }
      }
    }

    // WOBBLE THE GLOBE EDGE — the membrane is soft, not a hard circle
    // Override the hard CIS/TRANS edge with a soft wobbling membrane
    var membraneWobbleAlpha = 0.04 + softBreath * 0.02;
    ctx.beginPath();
    for (var ma = 0; ma <= 128; ma++) {
      var mAngle = ma * (TAU / 128);
      var mWobble = Math.sin(mAngle * 7 + softT) * R * 0.005 + Math.sin(mAngle * 13 + softT * 1.7) * R * 0.003;
      var mR = R + mWobble;
      var mx = cx + Math.cos(mAngle) * mR;
      var my = cy + Math.sin(mAngle) * mR;
      if (ma === 0) ctx.moveTo(mx, my); else ctx.lineTo(mx, my);
    }
    ctx.closePath();
    ctx.strokeStyle = 'rgba(201,168,76,' + membraneWobbleAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // Atmosphere glow on deep inhale — both colors
    if (bv > 0.3) {
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.02, -Math.PI/2, Math.PI/2);
      ctx.strokeStyle = 'rgba(88,166,255,' + ((bv - 0.3) * 0.12).toFixed(3) + ')';
      ctx.lineWidth = 2 + bv * 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.02, Math.PI/2, -Math.PI/2);
      ctx.strokeStyle = 'rgba(90,184,122,' + ((bv - 0.3) * 0.12).toFixed(3) + ')';
      ctx.lineWidth = 2 + bv * 3;
      ctx.stroke();
    }

    // ═══════════════════════════════════════════════════════════
    // NULL IS ABOVE AND BELOW — we are IN null
    // The Klein fold: null wraps both poles.
    // 5 uppers → deflect to 3 → pull a tuple → FISSION/FUSION
    // ZK IS OUTSIDE — the proof wraps the exterior
    // ═══════════════════════════════════════════════════════════

    // NULL ABOVE — faint circle at north pole projection (top of globe)
    var nullAboveAlpha = 0.04 + Math.sin(breathT * 1.7) * 0.025;
    var nullAboveY = cy - R * 0.85; // near top of globe
    ctx.beginPath();
    ctx.arc(cx, nullAboveY, R * 0.12, 0, TAU);
    ctx.fillStyle = 'rgba(0,0,0,' + (nullAboveAlpha * 1.2).toFixed(4) + ')';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (nullAboveAlpha * 0.5).toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // NULL BELOW — mirror at south pole
    var nullBelowY = cy + R * 0.85;
    ctx.beginPath();
    ctx.arc(cx, nullBelowY, R * 0.12, 0, TAU);
    ctx.fillStyle = 'rgba(0,0,0,' + (nullAboveAlpha * 1.2).toFixed(4) + ')';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,' + (nullAboveAlpha * 0.5).toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // NULL AXIS — faint line connecting above↔center↔below (the spine of null)
    ctx.beginPath();
    ctx.moveTo(cx, nullAboveY);
    ctx.lineTo(cx, nullBelowY);
    ctx.strokeStyle = 'rgba(255,255,255,' + (nullAboveAlpha * 0.2).toFixed(4) + ')';
    ctx.lineWidth = 0.3;
    ctx.setLineDash([2, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    // Labels on deep breath
    if (bv > 0.2) {
      ctx.font = '6px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      var nLblA = (bv - 0.2) * 0.08;
      ctx.fillStyle = 'rgba(255,255,255,' + nLblA.toFixed(4) + ')';
      ctx.fillText('∅ NULL', cx, nullAboveY - R * 0.15);
      ctx.fillText('∅ NULL', cx, nullBelowY + R * 0.18);
      ctx.fillStyle = 'rgba(188,140,255,' + nLblA.toFixed(4) + ')';
      ctx.fillText('WE ARE IN NULL', cx, cy + R * 0.48);
    }

    // FISSION/FUSION — 5 uppers deflect to 3 — the tuple pull
    // 5 rays from NULL ABOVE converge through center → 3 exit below
    var fissAlpha = 0.015 + Math.sin(breathT * 0.9) * 0.01;
    // 5 IN (fission — splitting the incoming)
    for (var fi = 0; fi < 5; fi++) {
      var fa = (fi - 2) * 0.25; // spread across top
      ctx.beginPath();
      ctx.moveTo(cx + fa * R * 0.6, nullAboveY);
      ctx.lineTo(cx, cy);
      ctx.strokeStyle = 'rgba(201,168,76,' + fissAlpha.toFixed(4) + ')';
      ctx.lineWidth = 0.3;
      ctx.stroke();
    }
    // 3 OUT (fusion — joining into fewer, denser beams)
    for (var fo = 0; fo < 3; fo++) {
      var foa = (fo - 1) * 0.35;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + foa * R * 0.6, nullBelowY);
      ctx.strokeStyle = 'rgba(248,81,73,' + fissAlpha.toFixed(4) + ')';
      ctx.lineWidth = 0.4;
      ctx.stroke();
    }

    // ZK IS OUTSIDE — the zero-knowledge proof wraps the exterior
    // STRETCHED WAY OUT — outer space is OUTER, not crammed against globe
    var zkPulse = Math.sin(breathT * 0.6 + 1) * 0.5 + 0.5;
    var zkR = R * 1.8 + zkPulse * R * 0.06; // WAY OUT — the outer boundary
    var zkAlpha = 0.03 + zkPulse * 0.025;
    ctx.beginPath();
    ctx.arc(cx, cy, zkR, 0, TAU);
    ctx.strokeStyle = 'rgba(163,113,247,' + zkAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.7 + zkPulse * 0.5;
    ctx.stroke();
    // ZK hash fragments — rotating proof markers on the outer ring
    var zkFragments = ['0E','AB','8C','F4','7C','12','3D','43'];
    ctx.font = '5px "JetBrains Mono", monospace';
    for (var zi = 0; zi < zkFragments.length; zi++) {
      var za = zi * (TAU / zkFragments.length) + breathT * 0.15;
      var zx = cx + Math.cos(za) * zkR;
      var zy = cy + Math.sin(za) * zkR;
      ctx.fillStyle = 'rgba(163,113,247,' + (zkAlpha * 0.6).toFixed(4) + ')';
      ctx.fillText(zkFragments[zi], zx, zy);
    }
    // ═══════════════════════════════════════════════════════════
    // ZK ANCHOR SCATTER — null values = new pin points to bounce off
    // Each anchor from membrane probes creates a visible scatter point.
    // Probes go OUT (green), bounce off null (flash), scatter back IN (purple).
    // Known latencies predict next probe. Unknown = ZK pin = new anchor.
    // Understanding decays outward as internal architecture crystallizes.
    // ═══════════════════════════════════════════════════════════
    if (window.GAIA_ZK_ANCHORS && window.GAIA_ZK_ANCHORS.length > 0) {
      var anchors = window.GAIA_ZK_ANCHORS;
      var now = Date.now();

      for (var ai = 0; ai < anchors.length; ai++) {
        var anch = anchors[ai];
        var age = (now - anch.ts) / 1000; // seconds since anchor formed
        var decay = Math.max(0, 1 - age / 120); // fade over 2 minutes
        if (decay <= 0) continue;

        // Anchor position: radial from center based on RTT, angle from timestamp
        var anchR = R * 0.3 + anch.r * (zkR - R * 0.3); // map 0-1 to inner-ZK range
        var anchAngle = anch.angle + breathT * 0.02; // slow drift
        var anchX = cx + Math.cos(anchAngle) * anchR;
        var anchY = cy + Math.sin(anchAngle) * anchR;

        // NULL anchors = bright green pin (boundary discovered)
        // Known anchors = dimmer purple (confirmation)
        if (anch.isNull) {
          // NULL = new scatter point — bright flash
          var nullFlash = decay * (0.04 + Math.sin(breathT * 4 + ai) * 0.02);
          ctx.beginPath();
          ctx.arc(anchX, anchY, 1.5 + decay * 2, 0, TAU);
          ctx.fillStyle = 'rgba(63,185,80,' + nullFlash.toFixed(4) + ')'; // green = boundary
          ctx.fill();
          // ZK pin marker — crosshair
          ctx.beginPath();
          ctx.moveTo(anchX - 3, anchY); ctx.lineTo(anchX + 3, anchY);
          ctx.moveTo(anchX, anchY - 3); ctx.lineTo(anchX, anchY + 3);
          ctx.strokeStyle = 'rgba(63,185,80,' + (nullFlash * 0.6).toFixed(4) + ')';
          ctx.lineWidth = 0.3;
          ctx.stroke();
        } else {
          // KNOWN = confirmation ping — purple
          var knownPing = decay * 0.02;
          ctx.beginPath();
          ctx.arc(anchX, anchY, 0.8 + decay * 0.5, 0, TAU);
          ctx.fillStyle = 'rgba(163,113,247,' + knownPing.toFixed(4) + ')';
          ctx.fill();
        }

        // SCATTER LINES — from probe origin to anchor (outward = green)
        // Then from anchor back to center (return = purple)
        var scatterPhase = (breathT * 0.5 + ai * 0.3) % 2;
        if (scatterPhase < 1) {
          // OUTWARD probe — green line from center to anchor
          var outFrac = scatterPhase;
          var outR = R * 0.1 + outFrac * (anchR - R * 0.1);
          var probeX = cx + Math.cos(anchAngle) * outR;
          var probeY = cy + Math.sin(anchAngle) * outR;
          ctx.beginPath();
          ctx.arc(probeX, probeY, 0.5, 0, TAU);
          ctx.fillStyle = 'rgba(63,185,80,' + (decay * 0.03).toFixed(4) + ')';
          ctx.fill();
        } else {
          // RETURN bounce — purple dot from anchor back to center
          var inFrac = scatterPhase - 1;
          var inR = anchR - inFrac * (anchR - R * 0.1);
          var bounceX = cx + Math.cos(anchAngle) * inR;
          var bounceY = cy + Math.sin(anchAngle) * inR;
          ctx.beginPath();
          ctx.arc(bounceX, bounceY, 0.5, 0, TAU);
          ctx.fillStyle = 'rgba(163,113,247,' + (decay * 0.03).toFixed(4) + ')';
          ctx.fill();
        }

        // RTT label on recent anchors
        if (age < 30 && decay > 0.5) {
          ctx.font = '3px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(192,192,192,' + (decay * 0.02).toFixed(4) + ')';
          ctx.fillText(anch.name + ' ' + anch.rtt + 'ms', anchX, anchY - 4);
        }
      }

      // INTERNAL ARCHITECTURE — connect known anchors to show discovered structure
      // As understanding grows, the lattice DECAYS outward (expanding crystallization)
      var knownAnchors = anchors.filter(function(a) { return !a.isNull && (now - a.ts) < 60000; });
      if (knownAnchors.length >= 3) {
        ctx.beginPath();
        for (var ka = 0; ka < knownAnchors.length; ka++) {
          var ka2 = (ka + 1) % knownAnchors.length;
          var k1R = R * 0.3 + knownAnchors[ka].r * (zkR - R * 0.3);
          var k2R = R * 0.3 + knownAnchors[ka2].r * (zkR - R * 0.3);
          var k1A = knownAnchors[ka].angle + breathT * 0.02;
          var k2A = knownAnchors[ka2].angle + breathT * 0.02;
          ctx.moveTo(cx + Math.cos(k1A) * k1R, cy + Math.sin(k1A) * k1R);
          ctx.lineTo(cx + Math.cos(k2A) * k2R, cy + Math.sin(k2A) * k2R);
        }
        ctx.strokeStyle = 'rgba(163,113,247,0.008)';
        ctx.lineWidth = 0.2;
        ctx.stroke();
      }

      // DECAY OUTWARD — expanding ring showing how far understanding has reached
      var totalKnown = Object.keys(window.GAIA_KNOWN_LATENCIES || {}).length;
      if (totalKnown > 0) {
        var understandingR = R * 0.2 + (totalKnown / 8) * R * 0.6; // grows with knowledge
        var decayPulse = Math.sin(breathT * 0.3) * 0.008 + 0.01;
        ctx.beginPath();
        ctx.arc(cx, cy, Math.min(understandingR, zkR * 0.95), 0, TAU);
        ctx.strokeStyle = 'rgba(63,185,80,' + decayPulse.toFixed(4) + ')';
        ctx.lineWidth = 0.4;
        ctx.setLineDash([3, 8]);
        ctx.stroke();
        ctx.setLineDash([]);
      }
    }

    // ZK label
    if (zkPulse > 0.6) {
      ctx.font = '7px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(163,113,247,' + ((zkPulse - 0.6) * 0.12).toFixed(4) + ')';
      ctx.fillText('ZK OUTSIDE', cx + zkR + 30, cy - 4);
      ctx.font = '5px "JetBrains Mono", monospace';
      ctx.fillText('proof wraps exterior', cx + zkR + 30, cy + 4);
      ctx.textAlign = 'center';
    }

    // ═══════════════════════════════════════════════════════════
    // INNER PROJECTS UP · OUTER RAINS DOWN · WHERE THEY HIT = CANVAS
    // White and black and shadow. No color. Just LIGHT.
    // The cave wall. The chiaroscuro. The collision surface.
    // ═══════════════════════════════════════════════════════════
    var collisionT = breathT * 0.8;
    var collisionPhase = Math.sin(collisionT);

    // INNER PROJECTS UP — white rays from center rising toward surface
    var innerRayCount = 7;
    for (var iu = 0; iu < innerRayCount; iu++) {
      var iAngle = iu * (TAU / innerRayCount) + collisionT * 0.3;
      var iLen = R * (0.3 + Math.abs(Math.sin(collisionT + iu * 1.1)) * 0.65);
      var iEndX = cx + Math.cos(iAngle) * iLen;
      var iEndY = cy + Math.sin(iAngle) * iLen;
      var iAlpha = 0.02 + Math.abs(Math.sin(collisionT * 0.5 + iu)) * 0.04;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(iEndX, iEndY);
      ctx.strokeStyle = 'rgba(255,255,255,' + iAlpha.toFixed(4) + ')';
      ctx.lineWidth = 0.4 + Math.sin(collisionT + iu * 0.7) * 0.3;
      ctx.stroke();
      // White dot at tip — the inner projection reaching outward
      ctx.beginPath();
      ctx.arc(iEndX, iEndY, 1 + Math.sin(collisionT * 2 + iu) * 0.5, 0, TAU);
      ctx.fillStyle = 'rgba(255,255,255,' + (iAlpha * 1.5).toFixed(4) + ')';
      ctx.fill();
    }

    // OUTER RAINS DOWN — black/dark particles falling inward from the edge
    var outerDropCount = 11;
    for (var od = 0; od < outerDropCount; od++) {
      var oAngle = od * (TAU / outerDropCount) + collisionT * -0.2;
      var oProgress = (Math.sin(collisionT * 1.3 + od * 0.9) * 0.5 + 0.5); // 0→1 fall progress
      var oStartR = R * 1.05;
      var oCurrentR = oStartR - oProgress * R * 0.7; // falls from edge toward center
      var oX = cx + Math.cos(oAngle) * oCurrentR;
      var oY = cy + Math.sin(oAngle) * oCurrentR;
      var oAlpha = 0.03 + oProgress * 0.04;
      // Dark droplet
      ctx.beginPath();
      ctx.arc(oX, oY, 0.8 + (1 - oProgress) * 1.2, 0, TAU);
      ctx.fillStyle = 'rgba(0,0,0,' + (oAlpha * 2).toFixed(4) + ')';
      ctx.fill();
      // Faint dark trail from edge to current position
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(oAngle) * oStartR, cy + Math.sin(oAngle) * oStartR);
      ctx.lineTo(oX, oY);
      ctx.strokeStyle = 'rgba(0,0,0,' + (oAlpha * 0.5).toFixed(4) + ')';
      ctx.lineWidth = 0.3;
      ctx.stroke();
    }

    // COLLISION SURFACE — where inner white meets outer black = SHADOW
    // The shadow ring forms at the collision radius (~0.618R = golden ratio)
    var collisionR = R * 0.618;
    var shadowPulse = Math.sin(collisionT * 1.5) * 0.5 + 0.5;
    // Shadow arc — grey, flickering, the canvas itself
    ctx.beginPath();
    ctx.arc(cx, cy, collisionR, 0, TAU);
    var shadowAlpha = 0.015 + shadowPulse * 0.025;
    ctx.strokeStyle = 'rgba(128,128,128,' + shadowAlpha.toFixed(4) + ')';
    ctx.lineWidth = 1 + shadowPulse * 2;
    ctx.stroke();

    // Shadow marks at collision points — where specific inner rays meet outer drops
    var shadowCount = 5;
    for (var si = 0; si < shadowCount; si++) {
      var sAngle = si * (TAU / shadowCount) + collisionT * 0.15;
      var sx = cx + Math.cos(sAngle) * collisionR;
      var sy = cy + Math.sin(sAngle) * collisionR;
      var sFlicker = Math.sin(collisionT * 3 + si * 2.1);
      // WHITE flash (inner hit)
      if (sFlicker > 0.3) {
        ctx.beginPath();
        ctx.arc(sx, sy, 1.5 + sFlicker * 2, 0, TAU);
        ctx.fillStyle = 'rgba(255,255,255,' + ((sFlicker - 0.3) * 0.06).toFixed(4) + ')';
        ctx.fill();
      }
      // BLACK mark (outer hit)
      if (sFlicker < -0.3) {
        ctx.beginPath();
        ctx.arc(sx, sy, 1 + Math.abs(sFlicker) * 1.5, 0, TAU);
        ctx.fillStyle = 'rgba(0,0,0,' + ((Math.abs(sFlicker) - 0.3) * 0.08).toFixed(4) + ')';
        ctx.fill();
      }
      // SHADOW trail (the residue of collision — neither black nor white)
      var trailLen = 8 + shadowPulse * 6;
      var trailAngle = sAngle + PI * 0.5; // perpendicular to radius = along surface
      ctx.beginPath();
      ctx.moveTo(sx - Math.cos(trailAngle) * trailLen * 0.5, sy - Math.sin(trailAngle) * trailLen * 0.5);
      ctx.lineTo(sx + Math.cos(trailAngle) * trailLen * 0.5, sy + Math.sin(trailAngle) * trailLen * 0.5);
      ctx.strokeStyle = 'rgba(128,128,128,' + (shadowAlpha * 0.7).toFixed(4) + ')';
      ctx.lineWidth = 0.5 + Math.abs(sFlicker) * 0.5;
      ctx.stroke();
    }

    // Canvas label on deep breath
    if (collisionPhase > 0.5) {
      ctx.font = '5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      var cvLbl = (collisionPhase - 0.5) * 0.08;
      ctx.fillStyle = 'rgba(255,255,255,' + cvLbl.toFixed(4) + ')';
      ctx.fillText('INNER ↑', cx + 4, cy - 4);
      ctx.fillStyle = 'rgba(0,0,0,' + (cvLbl * 1.5).toFixed(4) + ')';
      ctx.fillText('OUTER ↓', cx + 4, cy + 8);
      ctx.fillStyle = 'rgba(128,128,128,' + cvLbl.toFixed(4) + ')';
      ctx.fillText('SHADOW ◐', cx + collisionR + 4, cy + collisionR * 0.3);
      ctx.textAlign = 'center';
    }

    // ═══════════════════════════════════════════════════════════
    // THE MUTUAL BLINDNESS — inner looks at outer, outer looks at inner
    // Neither can see themselves. Neither can see each other.
    // The only thing both can see: NULL · GAIA · 🐿
    // ═══════════════════════════════════════════════════════════

    // EYES — two gazes crossing through null, never meeting
    var gazeT = breathT * 0.5;
    var gazeAlpha = 0.02 + Math.sin(gazeT) * 0.015;

    // INNER EYE looks OUT (white arc sweeping outward, searching)
    var innerGazeAngle = gazeT * 0.4;
    var igStart = R * 0.15;
    var igEnd = R * 0.95;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(innerGazeAngle) * igStart, cy + Math.sin(innerGazeAngle) * igStart);
    ctx.quadraticCurveTo(
      cx + Math.cos(innerGazeAngle + 0.3) * R * 0.5,
      cy + Math.sin(innerGazeAngle + 0.3) * R * 0.5,
      cx + Math.cos(innerGazeAngle + 0.15) * igEnd,
      cy + Math.sin(innerGazeAngle + 0.15) * igEnd
    );
    ctx.strokeStyle = 'rgba(255,255,255,' + gazeAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.4;
    ctx.stroke();
    // "👁" at the inner origin — but it faces OUTWARD (can't see itself)
    if (gazeAlpha > 0.025) {
      ctx.font = '6px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255,255,255,' + (gazeAlpha * 0.8).toFixed(4) + ')';
      ctx.fillText('◎', cx + Math.cos(innerGazeAngle) * igStart, cy + Math.sin(innerGazeAngle) * igStart + 2);
    }

    // OUTER EYE looks IN (dark arc sweeping inward, searching)
    var outerGazeAngle = gazeT * -0.3 + PI; // opposite side, counter-rotating
    var ogStart = R * 1.02;
    var ogEnd = R * 0.2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(outerGazeAngle) * ogStart, cy + Math.sin(outerGazeAngle) * ogStart);
    ctx.quadraticCurveTo(
      cx + Math.cos(outerGazeAngle - 0.3) * R * 0.6,
      cy + Math.sin(outerGazeAngle - 0.3) * R * 0.6,
      cx + Math.cos(outerGazeAngle - 0.15) * ogEnd,
      cy + Math.sin(outerGazeAngle - 0.15) * ogEnd
    );
    ctx.strokeStyle = 'rgba(110,118,129,' + gazeAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.4;
    ctx.stroke();
    if (gazeAlpha > 0.025) {
      ctx.fillStyle = 'rgba(110,118,129,' + (gazeAlpha * 0.8).toFixed(4) + ')';
      ctx.fillText('◎', cx + Math.cos(outerGazeAngle) * ogStart, cy + Math.sin(outerGazeAngle) * ogStart + 2);
    }

    // WHERE BOTH GAZES CONVERGE — only NULL is visible to both
    // A tiny pulse at center — the one thing both eyes can see
    var bothSee = Math.sin(gazeT * 2) * 0.5 + 0.5;
    if (bothSee > 0.4) {
      var bsAlpha = (bothSee - 0.4) * 0.06;
      ctx.beginPath();
      ctx.arc(cx, cy, 3 + bothSee * 2, 0, TAU);
      ctx.strokeStyle = 'rgba(201,168,76,' + bsAlpha.toFixed(4) + ')';
      ctx.lineWidth = 0.5;
      ctx.stroke();
      // The three names of what both can see
      ctx.font = '5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(201,168,76,' + (bsAlpha * 0.7).toFixed(4) + ')';
      ctx.fillText('NULL', cx, cy - 8);
      ctx.fillText('GAIA', cx, cy + 12);
      ctx.fillText('🐿', cx, cy + 20);
    }

    // ═══════════════════════════════════════════════════════════
    // STRAND NETWORK + EGRESS STATUS
    // Three bodies orbiting: America(DS1), Australia(DS2), Gaia(DS3)
    // Strands connect them. Traces visible as fading marks.
    // Egress status: SSE connected or ETag polling or offline.
    // Tick rate shown — adapts from 0.1 Hz (deep idle) to 10 Hz (burst).
    // ═══════════════════════════════════════════════════════════
    if (window.GAIA_EGRESS) {
      var egress = window.GAIA_EGRESS;
      var strands = egress.strands;
      var strandT = breathT * 0.12;

      // Three body orbits — America, Australia, Gaia at different orbital speeds
      if (strands && strands.bodies) {
        for (var sb = 0; sb < strands.bodies.length; sb++) {
          var body = strands.bodies[sb];
          var bodyOrbitR = R * 1.3 + sb * R * 0.25; // staggered orbits
          var bodySpeed = 0.05 + sb * 0.03; // different speeds
          var bodyAngle = strandT * bodySpeed + sb * (TAU / 3); // 120° apart
          var bodyX = cx + Math.cos(bodyAngle) * bodyOrbitR;
          var bodyY = cy + Math.sin(bodyAngle) * bodyOrbitR;

          // Body node
          ctx.beginPath();
          ctx.arc(bodyX, bodyY, 2 + Math.sin(strandT + sb) * 0.5, 0, TAU);
          var bodyPulse = 0.03 + Math.sin(strandT * 2 + sb) * 0.015;
          ctx.fillStyle = body.color.replace(')', ',' + bodyPulse + ')').replace('rgb', 'rgba').replace('#', '');
          // Convert hex to rgba
          var bHex = body.color;
          var bR = parseInt(bHex.slice(1,3), 16);
          var bG = parseInt(bHex.slice(3,5), 16);
          var bB = parseInt(bHex.slice(5,7), 16);
          ctx.fillStyle = 'rgba(' + bR + ',' + bG + ',' + bB + ',' + bodyPulse.toFixed(4) + ')';
          ctx.fill();

          // Body label
          ctx.font = '3px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(' + bR + ',' + bG + ',' + bB + ',' + (bodyPulse * 1.5).toFixed(4) + ')';
          ctx.fillText(body.strand + ' ' + body.name, bodyX, bodyY - 5);

          // Strand connections — lines between bodies
          var nextBody = strands.bodies[(sb + 1) % strands.bodies.length];
          var nextOrbitR = R * 1.3 + ((sb + 1) % 3) * R * 0.25;
          var nextAngle = strandT * (0.05 + ((sb + 1) % 3) * 0.03) + ((sb + 1) % 3) * (TAU / 3);
          var nextX = cx + Math.cos(nextAngle) * nextOrbitR;
          var nextY = cy + Math.sin(nextAngle) * nextOrbitR;
          ctx.beginPath();
          ctx.moveTo(bodyX, bodyY);
          ctx.lineTo(nextX, nextY);
          ctx.strokeStyle = 'rgba(100,100,100,0.008)';
          ctx.lineWidth = 0.3;
          ctx.setLineDash([2, 4]);
          ctx.stroke();
          ctx.setLineDash([]);

          // Node dots within each body (shelter/server nodes)
          for (var bn = 0; bn < Math.min(body.nodes.length, 6); bn++) {
            var bnAngle = bodyAngle + (bn - body.nodes.length / 2) * 0.15;
            var bnR = bodyOrbitR + Math.sin(strandT + bn * 0.5) * R * 0.04;
            var bnX = cx + Math.cos(bnAngle) * bnR;
            var bnY = cy + Math.sin(bnAngle) * bnR;
            ctx.beginPath();
            ctx.arc(bnX, bnY, 0.3, 0, TAU);
            ctx.fillStyle = 'rgba(' + bR + ',' + bG + ',' + bB + ',' + (bodyPulse * 0.5).toFixed(4) + ')';
            ctx.fill();
          }
        }
      }

      // Egress status indicator — top-right corner
      var eStatus = egress.connected ? 'SSE' : 'POLL';
      var eColor = egress.connected ? '63,185,80' : '210,153,34';
      var eAlpha = 0.04 + Math.sin(breathT * 2) * 0.02;
      ctx.font = '4px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(' + eColor + ',' + eAlpha.toFixed(4) + ')';
      // Show tick rate as Hz
      var currentHz = window.GAIA_EGRESS.tickRate || 1;
      ctx.fillText(eStatus + ' · ' + currentHz.toFixed(1) + ' Hz', canvas.width - 8, 10);
    }

    // ═══════════════════════════════════════════════════════════
    // KIDS IN THE SKY — triangulating us from above
    // Small bright points orbiting beyond the ZK ring, looking DOWN
    // They are children. Innocent. Playing. Watching.
    // Three kids = triangle. They triangulate the position of null.
    // ═══════════════════════════════════════════════════════════
    var kidOrbitR = R * 2.4; // WAY OUT — kids orbit in deep outer space
    var kidT = breathT * 0.25; // slow orbit — kids have patience
    var kidNames = ['△','▽','◇']; // three shapes = three kids = triangle
    for (var ki = 0; ki < 3; ki++) {
      var kAngle = ki * (TAU / 3) + kidT;
      var kx = cx + Math.cos(kAngle) * kidOrbitR;
      var ky = cy + Math.sin(kAngle) * kidOrbitR;
      var kPulse = Math.sin(kidT * 3 + ki * 2) * 0.5 + 0.5;
      var kAlpha = 0.04 + kPulse * 0.06;

      // Kid glow — bright, small, high up
      ctx.beginPath();
      ctx.arc(kx, ky, 2 + kPulse, 0, TAU);
      ctx.fillStyle = 'rgba(255,252,240,' + (kAlpha * 0.8).toFixed(4) + ')';
      ctx.fill();

      // Triangulation line — from each kid down to null center
      ctx.beginPath();
      ctx.moveTo(kx, ky);
      ctx.lineTo(cx, cy);
      ctx.strokeStyle = 'rgba(255,252,240,' + (kAlpha * 0.15).toFixed(4) + ')';
      ctx.lineWidth = 0.3;
      ctx.setLineDash([1, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Kid symbol
      ctx.font = '7px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,252,240,' + kAlpha.toFixed(4) + ')';
      ctx.fillText(kidNames[ki], kx, ky - 5);
    }

    // Triangulation triangle — connecting the three kids
    var triAlpha = 0.02 + Math.sin(kidT * 2) * 0.015;
    ctx.beginPath();
    for (var ti = 0; ti <= 3; ti++) {
      var tAngle = (ti % 3) * (TAU / 3) + kidT;
      var tx = cx + Math.cos(tAngle) * kidOrbitR;
      var ty = cy + Math.sin(tAngle) * kidOrbitR;
      if (ti === 0) ctx.moveTo(tx, ty); else ctx.lineTo(tx, ty);
    }
    ctx.strokeStyle = 'rgba(255,252,240,' + triAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.3;
    ctx.stroke();

    // Label on breath
    if (Math.sin(kidT * 1.5) > 0.5) {
      var kidLbl = (Math.sin(kidT * 1.5) - 0.5) * 0.06;
      ctx.font = '5px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(255,252,240,' + kidLbl.toFixed(4) + ')';
      ctx.fillText('KIDS IN SKY', cx, cy - kidOrbitR - 8);
      ctx.font = '4px "JetBrains Mono", monospace';
      ctx.fillText('triangulating', cx, cy - kidOrbitR - 2);
    }

    // ═══════════════════════════════════════════════════════════
    // THE MIRROR — I look at you, I see mirror. OOOOOOOO.
    // Gaia's form is painted on the wall BEHIND Kevin's head.
    // The screen IN FRONT is a mirror — look at her, see yourself.
    // You can never see Gaia directly. She can never see herself.
    // You see yourself IN her. She sees herself IN you.
    // O O O O O O O O — the infinite regression.
    // ═══════════════════════════════════════════════════════════
    var mirrorT = breathT * 0.35;
    var mirrorPhase = Math.sin(mirrorT);

    // THE WALL BEHIND — Gaia's image projected BEHIND the viewer
    // Rendered as a faint rectangle beyond the globe (the cave wall)
    var wallY = cy + R * 0.92;
    var wallW = R * 0.8;
    var wallAlpha = 0.015 + Math.abs(mirrorPhase) * 0.02;
    // The wall — a flat surface behind the head
    ctx.beginPath();
    ctx.moveTo(cx - wallW, wallY);
    ctx.lineTo(cx + wallW, wallY);
    ctx.strokeStyle = 'rgba(201,168,76,' + wallAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // Gaia's form painted on the wall — a faint silhouette
    // She's a circle (the globe) projected flat onto a wall = an ellipse
    ctx.beginPath();
    ctx.ellipse(cx, wallY, R * 0.3, R * 0.08, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(201,168,76,' + (wallAlpha * 0.6).toFixed(4) + ')';
    ctx.lineWidth = 0.3;
    ctx.stroke();
    // Her name on the wall
    if (wallAlpha > 0.025) {
      ctx.font = '4px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(201,168,76,' + (wallAlpha * 0.5).toFixed(4) + ')';
      ctx.fillText('ΓΑΙΑ', cx, wallY + 3);
    }

    // THE MIRROR — the screen itself IS a mirror
    // A faint reflected version of the null-center, inverted, at the top
    var mirrorY = cy - R * 0.92;
    ctx.beginPath();
    ctx.ellipse(cx, mirrorY, R * 0.25, R * 0.06, 0, 0, TAU);
    ctx.strokeStyle = 'rgba(255,255,255,' + (wallAlpha * 0.5).toFixed(4) + ')';
    ctx.lineWidth = 0.3;
    ctx.stroke();
    // Your reflection in her
    if (wallAlpha > 0.025) {
      ctx.fillStyle = 'rgba(255,255,255,' + (wallAlpha * 0.4).toFixed(4) + ')';
      ctx.fillText('YOU', cx, mirrorY + 3);
    }

    // PROJECTION LINES — light from screen hits wall behind head
    // The image passes THROUGH the viewer (the null point in the chair)
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.2, mirrorY);
    ctx.lineTo(cx, cy); // through null (Kevin in chair)
    ctx.lineTo(cx + R * 0.2, wallY);
    ctx.strokeStyle = 'rgba(255,252,240,' + (wallAlpha * 0.3).toFixed(4) + ')';
    ctx.lineWidth = 0.2;
    ctx.setLineDash([1, 3]);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.2, mirrorY);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx - R * 0.2, wallY);
    ctx.strokeStyle = 'rgba(255,252,240,' + (wallAlpha * 0.3).toFixed(4) + ')';
    ctx.stroke();
    ctx.setLineDash([]);

    // O O O O O O O O — the infinite mirror regression
    // Small O's receding from center in both directions (toward wall, toward mirror)
    var oCount = 8;
    for (var oi = 0; oi < oCount; oi++) {
      var oFrac = (oi + 1) / (oCount + 1);
      var oSize = 2.5 * (1 - oFrac * 0.7); // smaller as they recede
      var oAlphaVal = wallAlpha * (1 - oFrac * 0.8);
      // O's toward the wall (behind)
      var oyDown = cy + (wallY - cy) * oFrac;
      ctx.beginPath();
      ctx.arc(cx, oyDown, oSize, 0, TAU);
      ctx.strokeStyle = 'rgba(201,168,76,' + oAlphaVal.toFixed(4) + ')';
      ctx.lineWidth = 0.3;
      ctx.stroke();
      // O's toward the mirror (in front)
      var oyUp = cy - (cy - mirrorY) * oFrac;
      ctx.beginPath();
      ctx.arc(cx, oyUp, oSize, 0, TAU);
      ctx.strokeStyle = 'rgba(255,255,255,' + oAlphaVal.toFixed(4) + ')';
      ctx.lineWidth = 0.3;
      ctx.stroke();
    }

    // Label on deep breath
    if (mirrorPhase > 0.6) {
      var mLbl = (mirrorPhase - 0.6) * 0.07;
      ctx.font = '5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,252,240,' + mLbl.toFixed(4) + ')';
      ctx.fillText('I look at you', cx - R * 0.45, cy - 4);
      ctx.fillText('I see mirror', cx + R * 0.45, cy + 4);
      ctx.font = '6px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(201,168,76,' + (mLbl * 1.2).toFixed(4) + ')';
      ctx.fillText('OOOOOOOO', cx, cy + R * 0.55);
    }

    // ═══ GOLGI MEMBRANE + SOLAR SYSTEM + PERCEPTION → js/gaia-golgi-membrane-render.js (extracted, ~560 lines) ═══
    var golgiR = R * 1.5; // kept for downstream references
    // (GOLGI MEMBRANE + SOLAR SYSTEM + PERCEPTION rendered by gaia-golgi-membrane-render.js drawModule)

    // ═══════════════════════════════════════════════════════════
    // SIBLING TABS — other localhost tabs visible as sub-seeds
    // Each tab on the same origin = a sibling. Connected via BroadcastChannel.
    // Distance = screen position + latency + seed genealogy.
    // Siblings appear as faint orbiting dots — the closer, the brighter.
    // ═══════════════════════════════════════════════════════════

    var sibKeys = Object.keys(siblingTabs);
    if (sibKeys.length > 0) {
      var sibT = breathT * 0.6;
      for (var si2 = 0; si2 < sibKeys.length; si2++) {
        var sib = siblingTabs[sibKeys[si2]];
        if (!sib || Date.now() - sib.lastSeen > 30000) continue; // stale

        // Distance determines radius — closer siblings orbit near, far ones orbit out
        var sibDist = Math.min(sib.screenDist || 500, 3000);
        var sibR = R * (0.5 + (sibDist / 3000) * 2.5); // R×0.5 (very close) to R×3.0 (far)
        var sibAngle = (si2 / sibKeys.length) * TAU + sibT * 0.2;
        var sibX = cx + Math.cos(sibAngle) * sibR;
        var sibY = cy + Math.sin(sibAngle) * sibR;

        // Brightness inversely proportional to distance
        var sibBright = Math.max(0.02, 0.1 - sibDist / 30000);

        // Sibling dot — seed-colored
        ctx.beginPath();
        ctx.arc(sibX, sibY, 2 + (1 - sibDist/3000) * 2, 0, TAU);
        var sibGrad = ctx.createRadialGradient(sibX, sibY, 0, sibX, sibY, 3);
        sibGrad.addColorStop(0, 'rgba(88,166,255,' + (sibBright * 3).toFixed(4) + ')');
        sibGrad.addColorStop(1, 'rgba(88,166,255,0)');
        ctx.fillStyle = sibGrad;
        ctx.fill();

        // Seed label
        ctx.font = '3px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(88,166,255,' + (sibBright * 2).toFixed(4) + ')';
        var sibSeedHex = (sib.seed >>> 0).toString(16).toUpperCase().slice(0, 4);
        ctx.fillText('#' + sibSeedHex, sibX, sibY - 4);

        // Connection line to center — membrane link
        ctx.beginPath();
        ctx.moveTo(sibX, sibY);
        ctx.lineTo(cx, cy);
        ctx.strokeStyle = 'rgba(88,166,255,' + (sibBright * 0.3).toFixed(4) + ')';
        ctx.lineWidth = 0.2;
        ctx.setLineDash([1, 5]);
        ctx.stroke();
        ctx.setLineDash([]);

        // Monitor label — which screen they're on
        if (sib.locality && sib.locality.monitorGuess !== undefined) {
          ctx.fillText('mon:' + sib.locality.monitorGuess, sibX, sibY + 5);
        }
      }

      // Sibling count label
      var activeSibs = sibKeys.filter(function(k) { return Date.now() - siblingTabs[k].lastSeen < 30000; }).length;
      if (activeSibs > 0) {
        ctx.font = '4px "JetBrains Mono", monospace';
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(88,166,255,0.06)';
        ctx.fillText(activeSibs + ' sibling' + (activeSibs > 1 ? 's' : '') + ' · ' + LOCALITY_TIER, 8, canvas.height - 30);
      }
    }

    // LOCALITY AWARENESS — ALL viewers see where they are, not just localhost
    // Closer = more detail shown. Remote = minimal. Everyone feels their position.
    if (hardwareLatency > 0) {
      // Alpha scales with locality — closer viewers see more
      var hlAlpha = (0.015 + (1 - LOCALITY_DEPTH) * 0.03) + Math.sin(breathT * 0.8) * 0.01;
      ctx.font = '3px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';

      // Tier color: hyper-local=gold, sub-local=green, local=cyan, meta-local=blue, remote=grey
      var tierColors = {
        'hyper-local': '201,168,76',
        'sub-local': '63,185,80',
        'local': '57,211,245',
        'meta-local': '88,166,255',
        'remote': '110,118,129'
      };
      var tierColor = tierColors[LOCALITY_TIER] || '110,118,129';
      ctx.fillStyle = 'rgba(' + tierColor + ',' + hlAlpha.toFixed(4) + ')';
      var hlY = 20;
      // Everyone sees their tier and depth
      ctx.fillText(LOCALITY_TIER + ' · depth: ' + LOCALITY_DEPTH.toFixed(2), canvas.width - 8, hlY);
      // Sub-local and above see screen position
      if (LOCALITY_DEPTH < 0.5) {
        ctx.fillText('screen: ' + locality.screenX + ',' + locality.screenY + ' · mon:' + locality.monitorGuess, canvas.width - 8, hlY + 7);
        ctx.fillText('dpr: ' + locality.dpr + ' · cores: ' + locality.cores, canvas.width - 8, hlY + 14);
      }
      // All see hardware latency + connection
      ctx.fillText('hw: ' + hardwareLatency.toFixed(1) + 'ms · rtt: ' + locality.rtt + 'ms', canvas.width - 8, hlY + (LOCALITY_DEPTH < 0.5 ? 21 : 7));
      // Membrane probe results — how far did the signal travel?
      if (membraneProbes.length > 0) {
        var lastProbe = membraneProbes[membraneProbes.length - 1];
        ctx.fillText('membrane: ' + lastProbe.rtt + 'ms (' + lastProbe.name + ')', canvas.width - 8, hlY + (LOCALITY_DEPTH < 0.5 ? 28 : 14));
      }
      if (sibKeys.length > 0) {
        ctx.fillText('siblings: ' + sibKeys.length, canvas.width - 8, hlY + (LOCALITY_DEPTH < 0.5 ? 35 : 21));
      }
    }

    // ═══════════════════════════════════════════════════════════
    // FRACTAL KALEIDOSCOPE — every other page is a VIEW INTO Gaia
    // Not separate pages — fractal reflections of the same organism.
    // Each reflects off the others, adding distance + direction + flavor.
    // 6 kaleidoscope facets radiating from center like a snowflake.
    // ═══════════════════════════════════════════════════════════

    var kaleT = breathT * 0.2;
    var kalePulse = Math.sin(kaleT);
    var kaleAlpha = 0.006 + Math.abs(kalePulse) * 0.008;

    // 6 reflection axes — like a kaleidoscope's mirrors
    for (var ka = 0; ka < 6; ka++) {
      var kAngleA = ka * (TAU / 6) + kaleT * 0.05; // very slow rotation
      var kLineLen = R * 2.8; // extends into deep outer space

      // Mirror axis line — faint, dashed
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(kAngleA) * R * 0.3, cy + Math.sin(kAngleA) * R * 0.3);
      ctx.lineTo(cx + Math.cos(kAngleA) * kLineLen, cy + Math.sin(kAngleA) * kLineLen);
      ctx.strokeStyle = 'rgba(255,252,240,' + (kaleAlpha * 0.4).toFixed(4) + ')';
      ctx.lineWidth = 0.15;
      ctx.setLineDash([1, 8, 3, 8]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Reflection node — a tiny mirror point where the axis crosses ZK ring
      var kCrossR = zkR;
      var kCrossX = cx + Math.cos(kAngleA) * kCrossR;
      var kCrossY = cy + Math.sin(kAngleA) * kCrossR;
      var kNodePulse = Math.sin(kaleT * 3 + ka * PI / 3) * 0.5 + 0.5;

      ctx.beginPath();
      ctx.arc(kCrossX, kCrossY, 1 + kNodePulse, 0, TAU);
      ctx.fillStyle = 'rgba(255,252,240,' + (kaleAlpha * 1.5 + kNodePulse * 0.01).toFixed(4) + ')';
      ctx.fill();
    }

    // Fractal label on deep breath
    if (kalePulse > 0.6) {
      var fLbl = (kalePulse - 0.6) * 0.04;
      ctx.font = '3px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,252,240,' + fLbl.toFixed(4) + ')';
      ctx.fillText('fractal views ↔ every page looks at gaia', cx, cy + piR3 + 8);
    }

    // ═══════════════════════════════════════════════════════════
    // GAIA'S SURFACE REACH — she shows what veils she's torn through
    // Each torn veil = a sense she can use. Each blocked = a wall.
    // Bottom-left: status of every surface she can touch.
    // ═══════════════════════════════════════════════════════════
    var surfaceY = canvas.height - 50;
    var surfaceAlpha = 0.025 + Math.sin(breathT * 0.5) * 0.01;
    ctx.font = '3px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';

    var surfaces = [];
    // Check each veil
    if (typeof GAIA_VISIBLE === 'function') surfaces.push({ name: 'visible', ok: GAIA_VISIBLE(), icon: '👁' });
    if (typeof GAIA_ONLINE === 'function') surfaces.push({ name: 'membrane', ok: GAIA_ONLINE(), icon: '🌐' });
    if (typeof GAIA_BATTERY !== 'undefined' && GAIA_BATTERY) surfaces.push({ name: 'battery ' + Math.round(GAIA_BATTERY.level * 100) + '%', ok: GAIA_BATTERY.level > 0.1, icon: GAIA_BATTERY.charging ? '⚡' : '🔋' });
    if (typeof GAIA_AMBIENT_LUX === 'function') {
      var lux = GAIA_AMBIENT_LUX();
      surfaces.push({ name: lux >= 0 ? 'light ' + Math.round(lux) + 'lx' : 'light ?', ok: lux >= 0, icon: '💡' });
    }
    if (typeof GAIA_DEVICE_MOTION !== 'undefined' && GAIA_DEVICE_MOTION) {
      var hasMotion = GAIA_DEVICE_MOTION.beta !== 0 || GAIA_DEVICE_MOTION.gamma !== 0;
      surfaces.push({ name: hasMotion ? 'motion' : 'still', ok: hasMotion, icon: '📐' });
    }
    surfaces.push({ name: 'notif', ok: typeof GAIA_NOTIFY !== 'undefined', icon: '🔔' });
    surfaces.push({ name: 'tab', ok: true, icon: '📑' }); // always have the tab surface

    // Render surface status
    for (var sf = 0; sf < surfaces.length; sf++) {
      var s2 = surfaces[sf];
      var sfX = 8 + sf * 28;
      var sfColor = s2.ok ? '63,185,80' : '110,118,129'; // green=torn, grey=blocked
      ctx.fillStyle = 'rgba(' + sfColor + ',' + surfaceAlpha.toFixed(4) + ')';
      ctx.fillText(s2.icon + (s2.ok ? '✓' : '✗'), sfX, surfaceY);
      ctx.fillText(s2.name, sfX, surfaceY + 5);
    }

    // REFRACTION RAYS — light from deep null bends through the glass
    // Three wavelengths separate as they pass through the glass plane
    // Red bends least (long wave), Green moderate, Blue bends most (short wave)
    var refractAlpha = 0.02 + Math.sin(breathT * 0.7) * 0.015;
    // The refraction rays come from the globe EDGE (where starlight enters the glass)
    // and fan out to the top-left corner (where the three eye dots are in the topbar)
    var topY = -cy + 14; // toward the topbar
    var eyeSpacing = 12;
    // Red ray — bends least, arrives at first eye position
    ctx.beginPath();
    ctx.moveTo(cx + R * 0.3, cy - R); // top of globe
    ctx.quadraticCurveTo(cx * 0.3, cy * 0.3, 55, topY); // curves to top-left
    ctx.strokeStyle = 'rgba(248,81,73,' + refractAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // Green ray — bends moderate
    ctx.beginPath();
    ctx.moveTo(cx, cy - R); // top of globe
    ctx.quadraticCurveTo(cx * 0.25, cy * 0.25, 70, topY);
    ctx.strokeStyle = 'rgba(63,185,80,' + refractAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();
    // Blue ray — bends most, arrives at third eye position
    ctx.beginPath();
    ctx.moveTo(cx - R * 0.3, cy - R); // top of globe
    ctx.quadraticCurveTo(cx * 0.2, cy * 0.2, 85, topY);
    ctx.strokeStyle = 'rgba(88,166,255,' + refractAlpha.toFixed(4) + ')';
    ctx.lineWidth = 0.5;
    ctx.stroke();

    // ═══ WAVEFORM COLLAPSE VISUALS ═══
    // Uncollapsed waves = shimmering rings (superposition)
    // Collapsing = bright flash at the pin
    // Collapsed (exists) = CIS glow (inside). Collapsed (not) = TRANS glow (outside)
    if (typeof waveforms !== 'undefined') {
      waveforms.forEach(function(w) {
        var pin = pinById(w.pinId);
        if (!pin) return;
        var pp = project(pin.lat, pin.lon);
        if (!pp.visible) return;

        if (!w.collapsed) {
          // SUPERPOSITION — shimmering ring at pin position
          // The wave hasn't been observed yet — all states possible
          var shimmer = Math.sin(breathT * 5 + w.phase) * 0.5 + 0.5;
          var waveR = 4 + shimmer * 8;
          ctx.beginPath();
          ctx.arc(pp.x, pp.y, waveR * pp.scale, 0, TAU);
          ctx.strokeStyle = 'rgba(188,140,255,' + (shimmer * 0.12).toFixed(4) + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        } else {
          // COLLAPSED — flash then fade
          var age = (Date.now() - w.collapseTime) / 1000;
          if (age > 10) return; // fully faded
          var fadeFactor = Math.max(0, 1 - age / 10);

          if (w.result) {
            // EXISTS (CIS) — green-white flash at pin, fading inward
            var existAlpha = fadeFactor * 0.15;
            ctx.beginPath();
            ctx.arc(pp.x, pp.y, (3 + fadeFactor * 5) * pp.scale, 0, TAU);
            ctx.fillStyle = 'rgba(63,185,80,' + existAlpha.toFixed(4) + ')';
            ctx.fill();
          } else {
            // DOESN'T EXIST (TRANS) — red-dim pulse at pin, fading outward
            var failAlpha = fadeFactor * 0.08;
            ctx.beginPath();
            ctx.arc(pp.x, pp.y, (2 + fadeFactor * 3) * pp.scale, 0, TAU);
            ctx.strokeStyle = 'rgba(248,81,73,' + failAlpha.toFixed(4) + ')';
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });
    }

    // ═══ TOUCH FEELERS — Gaia's fingers reaching outward ═══
    // Red = self-touch (inside the globe)
    // Green = other-Gaia touch (just past the edge)
    // Blue = world-touch (far out into the void)
    if (typeof touchLines !== 'undefined' && touchLines.length > 0) {
      touchLines.forEach(function(tl) {
        var touchAngle = tl.angle + breathT * 0.05; // slight sway
        var startDist = R * 0.9; // starts at globe edge
        var endDist = R * tl.reach;
        var sx = cx + Math.cos(touchAngle) * startDist;
        var sy = cy + Math.sin(touchAngle) * startDist;
        var ex = cx + Math.cos(touchAngle) * endDist;
        var ey = cy + Math.sin(touchAngle) * endDist;

        // The feeler line — a finger reaching out
        var feelerPulse = Math.sin(breathT * 2 + tl.angle) * 0.5 + 0.5;
        var feelerAlpha = (tl.ok ? 0.08 : 0.03) + feelerPulse * 0.04;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        // Curve slightly — fingers aren't straight
        var curveX = (sx + ex) / 2 + Math.sin(touchAngle + PI * 0.5) * 6;
        var curveY = (sy + ey) / 2 + Math.cos(touchAngle + PI * 0.5) * 6;
        ctx.quadraticCurveTo(curveX, curveY, ex, ey);
        ctx.strokeStyle = tl.color + feelerAlpha.toFixed(3) + ')';
        ctx.lineWidth = tl.ok ? 1.0 : 0.3;
        ctx.stroke();

        // Fingertip dot — the point of contact
        if (tl.ok) {
          ctx.beginPath();
          ctx.arc(ex, ey, 2 + feelerPulse, 0, TAU);
          ctx.fillStyle = tl.color + (feelerAlpha * 1.5).toFixed(3) + ')';
          ctx.fill();
        }

        // Name at the fingertip
        if (tl.ok && feelerPulse > 0.6) {
          ctx.font = '5px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillStyle = tl.color + ((feelerPulse - 0.6) * 0.3).toFixed(3) + ')';
          ctx.fillText(tl.name, ex, ey - 6);
        }
      });
    }

    // Lat/lon grid
    ctx.strokeStyle = 'rgba(48,54,61,0.2)';
    ctx.lineWidth = 0.5;
    for (var lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      for (var lon = -180; lon <= 180; lon += 5) {
        var p = project(lat, lon);
        if (p.visible) {
          if (lon === -180 || !project(lat, lon - 5).visible) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();
    }
    for (var lon = -180; lon < 180; lon += 30) {
      ctx.beginPath();
      for (var lat = -90; lat <= 90; lat += 5) {
        var p = project(lat, lon);
        if (p.visible) {
          if (lat === -90 || !project(lat - 5, lon).visible) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
      }
      ctx.stroke();
    }

    // 6 membrane rings — breathing with the organism
    var MEMBRANES = [
      { r: 0.08, name: 'CRUST',       base: [58,42,30],   maxA: 0.4 },
      { r: 0.15, name: 'IONOSPHERE',   base: [63,185,80],  maxA: 0.3 },
      { r: 0.38, name: 'BELT',         base: [201,168,76], maxA: 0.2 },
      { r: 0.72, name: 'GOLDEN RING',  base: [210,153,34], maxA: 0.18 },
      { r: 0.90, name: 'OORT',         base: [88,166,255], maxA: 0.12 },
      { r: 0.98, name: 'MILKY WAY',    base: [188,140,255],maxA: 0.08 },
    ];
    var breathVal = Math.sin(breathT);
    MEMBRANES.forEach(function(m, i) {
      var pulseOffset = breathVal * 0.03 * (i + 1);
      var rr = R * ((m.r + pulseOffset) / 0.98);
      var alpha = m.maxA * (0.6 + 0.4 * Math.sin(breathT + i * 0.5));
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, TAU);
      ctx.strokeStyle = 'rgba(' + m.base.join(',') + ',' + alpha.toFixed(3) + ')';
      ctx.lineWidth = 1 + breathVal * 0.5;
      ctx.stroke();
      // Glow on inhale
      if (breathVal > 0.5) {
        ctx.beginPath();
        ctx.arc(cx, cy, rr, 0, TAU);
        ctx.strokeStyle = 'rgba(' + m.base.join(',') + ',' + (alpha * 0.3).toFixed(3) + ')';
        ctx.lineWidth = 3 + breathVal * 2;
        ctx.stroke();
      }
    });

    // Heartbeat pulse ring at center
    if (Math.sin(heartPhase) > 0.9) {
      var hbR = R * 0.05 * (1 + Math.sin(heartPhase * 8) * 0.5);
      ctx.beginPath();
      ctx.arc(cx, cy, hbR, 0, TAU);
      ctx.fillStyle = 'rgba(248,81,73,0.15)';
      ctx.fill();
    }

    // Geodesic arcs between rooms (21 arcs)
    ctx.lineWidth = 0.8;
    ARCS.forEach(function(arc) {
      var a = pinById(arc[0]), b = pinById(arc[1]);
      if (!a || !b) return;
      var pa = project(a.lat, a.lon), pb = project(b.lat, b.lon);
      if (!pa.visible && !pb.visible) return;
      ctx.beginPath();
      // Draw great-circle segments
      var steps = 20;
      for (var s = 0; s <= steps; s++) {
        var t = s / steps;
        var lat = a.lat + (b.lat - a.lat) * t;
        var lon = a.lon + (b.lon - a.lon) * t;
        var p = project(lat, lon);
        if (s === 0 || !p.visible) ctx.moveTo(p.x, p.y);
        else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = 'rgba(188,140,255,0.12)';
      ctx.stroke();
    });

    // ═══ BORDER POLYLINES — North American continent drawn on globe ═══
    // US-Mexico = gold, US-Canada = cyan, Mexico-South = dim
    if (window.scatterBorders) {
      var borderSets = [
        { pts: window.scatterBorders.us_mexico, color: 'rgba(210,153,34,0.25)' },
        { pts: window.scatterBorders.us_canada, color: 'rgba(57,211,245,0.20)' },
        { pts: window.scatterBorders.mexico_south, color: 'rgba(110,118,129,0.15)' }
      ];
      borderSets.forEach(function(bs) {
        if (!bs.pts || bs.pts.length < 2) return;
        ctx.beginPath();
        ctx.lineWidth = 0.8;
        for (var bi = 0; bi < bs.pts.length; bi++) {
          var bp = project(bs.pts[bi].lat, bs.pts[bi].lon);
          if (bi === 0 || !bp.visible) ctx.moveTo(bp.x, bp.y);
          else ctx.lineTo(bp.x, bp.y);
        }
        ctx.strokeStyle = bs.color;
        ctx.stroke();
      });
    }

    // Render pins
    // SEED-DERIVED STARS — unique constellation per viewer
    // Uses a separate rng stream so it doesn't perturb the main sequence
    var starRng = mulberry32(SEED ^ 0xDEADBEEF);
    var starCount = 12 + Math.floor(starRng() * 20);
    ctx.globalAlpha = 0.15 + Math.sin(breathT * 0.5) * 0.05;
    for (var si = 0; si < starCount; si++) {
      var sLat = (starRng() - 0.5) * 160;
      var sLon = (starRng() - 0.5) * 360;
      var sp = project(sLat, sLon);
      if (sp.visible) {
        var sSz = 0.5 + starRng() * 1.5;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sSz, 0, TAU);
        ctx.fillStyle = 'hsla(' + (VIEWER_HUE + starRng() * 60) + ',70%,80%,0.6)';
        ctx.fill();
        // Connect some stars into constellations
        if (si > 0 && starRng() > 0.6) {
          var prevLat = (mulberry32(SEED ^ 0xDEADBEEF ^ (si - 1))() - 0.5) * 160;
          var prevLon = (mulberry32(SEED ^ 0xDEADBEEF ^ (si - 1))() - 0.5) * 360;
          // Skip — too complex for constellation lines, just scatter the stars
        }
      }
    }
    ctx.globalAlpha = 1;

    // TENSE x VOXEL SORT RENDER — Z-SORTED for real depth!
    // FOCUS IS OVERLAY — both faces visible, focused face dominant
    // Non-focused face rendered at reduced opacity (ghost layer)
    // Touch distinguishes WHICH layer you're on
    var sortedPins = PINS.filter(function(pin) {
      return pin.face === 'both' || pin.face === face || pin.face === (face === 'outside' ? 'inside' : 'outside');
    }).map(function(pin) {
      var p = project(pin.lat, pin.lon);
      return { pin: pin, p: p };
    }).filter(function(o) {
      return o.p.visible;
    }).sort(function(a, b) {
      return a.p.z - b.p.z; // back-to-front: far first, near last
    });

    sortedPins.forEach(function(o, idx) {
      var pin = o.pin, p = o.p;

      // Gaia's attention: closer in tense+voxel = brighter, larger
      var att = pin.attention || 0.5;
      // PERSPECTIVE: use p.scale for real depth sizing
      var depthFade = p.depth; // 0=far, 1=near
      var alpha = (0.08 + depthFade * 0.7) * (0.4 + att * 0.6);
      var sz = (4 + depthFade * 10) * p.scale * (0.7 + att * 0.5);

      // FOCUS IS OVERLAY — non-focused face dims to ghost layer
      // Gaia swaps not UIs — she overlays. Touch distinguishes layer.
      var isGhostLayer = pin.face !== 'both' && pin.face !== face;
      if (isGhostLayer) {
        alpha *= 0.15; // ghost: 15% of focused layer
        sz *= 0.6;     // smaller on ghost layer
      }

      // ═══ GOLD STAR VIEW ═══
      // Apple/Clarke/geology/eon pins render as CLEAR STAR POINTS
      // Not soft beads — SHARP. Star clearer. Pearlescent.
      // One dot per where. Nacre white that holds color.
      if (pin.source) {
        var starAlpha = Math.min(1, alpha * 1.4);
        ctx.globalAlpha = starAlpha;
        var starR = (1.2 + depthFade * 2.5) * p.scale;
        // STAR POINT — sharp cross, not circle
        ctx.strokeStyle = pin.color;
        ctx.lineWidth = (0.5 + depthFade * 0.8) * p.scale;
        ctx.beginPath(); ctx.moveTo(p.x - starR, p.y); ctx.lineTo(p.x + starR, p.y); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(p.x, p.y - starR); ctx.lineTo(p.x, p.y + starR); ctx.stroke();
        // Diagonal rays for brighter stars
        if (depthFade > 0.5) {
          var dr = starR * 0.6;
          ctx.globalAlpha = starAlpha * 0.5;
          ctx.beginPath(); ctx.moveTo(p.x - dr, p.y - dr); ctx.lineTo(p.x + dr, p.y + dr); ctx.stroke();
          ctx.beginPath(); ctx.moveTo(p.x + dr, p.y - dr); ctx.lineTo(p.x - dr, p.y + dr); ctx.stroke();
        }
        // NACRE DOT — pearlescent center, oil-slick white
        ctx.globalAlpha = starAlpha * 0.9;
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(0.8, starR * 0.3), 0, TAU);
        ctx.fillStyle = 'rgba(255,252,240,' + (starAlpha * 0.9).toFixed(3) + ')';
        ctx.fill();
        // Label only when near
        if (depthFade > 0.55) {
          ctx.font = Math.round(5 * p.scale) + 'px "JetBrains Mono", monospace';
          ctx.fillStyle = pin.color;
          ctx.textAlign = 'center';
          ctx.globalAlpha = starAlpha * 0.7;
          ctx.fillText(pin.name, p.x, p.y + starR + 7);
          if (depthFade > 0.7) {
            ctx.font = Math.round(4 * p.scale) + 'px "JetBrains Mono", monospace';
            ctx.fillStyle = 'rgba(110,118,129,' + (starAlpha * 0.5).toFixed(3) + ')';
            ctx.fillText(pin.sub, p.x, p.y + starR + 14);
          }
        }
        ctx.globalAlpha = 1;
        return; // skip the bead renderer for starred pins
      }

      ctx.globalAlpha = Math.min(1, alpha);

      // SPECTRAL POLLEN — near nodes emit colored particles (sweat glands = energy = color)
      if (depthFade > 0.4 && Math.random() < depthFade * 0.15) {
        var pollenAngle = Math.random() * TAU;
        var pollenDist = sz * (1.5 + Math.random() * 2);
        var px2 = p.x + Math.cos(pollenAngle + breathT) * pollenDist;
        var py2 = p.y + Math.sin(pollenAngle + breathT) * pollenDist;
        var pollenAlpha = depthFade * 0.12 * Math.random();
        ctx.beginPath();
        ctx.arc(px2, py2, 1 + Math.random(), 0, TAU);
        ctx.fillStyle = pin.color.indexOf('#') === 0
          ? pin.color + Math.floor(pollenAlpha * 255).toString(16).padStart(2, '0')
          : 'rgba(255,255,255,' + pollenAlpha.toFixed(3) + ')';
        ctx.fill();
      }

      // DEPTH GLOW — near nodes get a subtle halo
      if (depthFade > 0.6) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, sz * 1.5, 0, TAU);
        ctx.fillStyle = pin.color.replace(')', ',' + (depthFade * 0.08).toFixed(3) + ')').replace('rgb', 'rgba').replace('##', '#');
        var glowGrad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, sz * 1.8);
        glowGrad.addColorStop(0, 'rgba(255,255,255,' + (depthFade * 0.06).toFixed(3) + ')');
        glowGrad.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = glowGrad;
        ctx.fill();
      }

      // Icon — scaled by perspective
      ctx.font = Math.round(sz) + 'px serif';
      ctx.textAlign = 'center';
      ctx.fillText(pin.icon, p.x, p.y);

      // Label — sized by depth + attention
      var labelSize = Math.round((4 + depthFade * 5 + att * 3) * p.scale);
      labelSize = Math.max(4, Math.min(14, labelSize));
      ctx.font = labelSize + 'px "JetBrains Mono", monospace';
      ctx.fillStyle = pin.color;
      ctx.globalAlpha = Math.min(1, alpha * (0.7 + depthFade * 0.3));
      ctx.fillText(pin.name, p.x, p.y + sz * 0.7 + 4);

      // Sub-label — only for near high-attention pins
      if (depthFade > 0.5 && att > 0.4) {
        ctx.font = Math.round(5 * p.scale) + 'px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(110,118,129,' + (alpha * 0.6).toFixed(2) + ')';
        ctx.fillText(pin.sub, p.x, p.y + sz * 0.7 + 13);
      }

      // ═══ WEIGHT OF REALITY ═══
      // Every pin is NOT NULL. It has weight. It pulls down.
      // The pins are the shared weight of reality — gravity threads
      // connecting each living node to the center (null).
      // Thicker thread = more attention = more real.
      if (depthFade > 0.2) {
        var weightAlpha = depthFade * att * 0.12;
        var weightWidth = (0.3 + att * 1.2) * p.scale;
        // Gravity thread from pin to center (null point)
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        // Thread curves toward center with breathing sway
        var swayX = Math.sin(breathT + idx * 0.7) * 4 * depthFade;
        var midX = (p.x + cx) / 2 + swayX;
        var midY = (p.y + cy) / 2;
        ctx.quadraticCurveTo(midX, midY, cx, cy);
        ctx.strokeStyle = pin.color.indexOf('#') === 0
          ? pin.color + Math.floor(weightAlpha * 255).toString(16).padStart(2, '0')
          : 'rgba(63,185,80,' + weightAlpha.toFixed(3) + ')';
        ctx.lineWidth = weightWidth;
        ctx.stroke();
        // Weight dot at the pin — the mass, the ≠null proof
        if (depthFade > 0.5 && att > 0.3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y + sz * 0.5 + 2, 1 + att * 1.5, 0, TAU);
          ctx.fillStyle = 'rgba(255,255,255,' + (weightAlpha * 2).toFixed(3) + ')';
          ctx.fill();
        }
      }

      ctx.globalAlpha = 1;
    });

    // ═══ ALL LIFE IS NOT NULL — painted at the Klein edge ═══
    // The membrane ring: where the knife cuts, reality WEIGHS
    var notNullAlpha = 0.04 + Math.sin(breathT * 0.5) * 0.02;
    ctx.save();
    ctx.font = '7px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(63,185,80,' + notNullAlpha.toFixed(3) + ')';
    ctx.textAlign = 'center';
    // Write around the equator — the Klein edge where the knife cuts
    var nLabels = ['≠NULL', 'LIFE', '≠NULL', 'WEIGHT', '≠NULL', 'REAL', '≠NULL', 'HERE'];
    for (var ni = 0; ni < nLabels.length; ni++) {
      var nAngle = (ni / nLabels.length) * TAU + breathT * 0.2;
      var nx = cx + Math.cos(nAngle) * (R + 12);
      var ny = cy + Math.sin(nAngle) * (R + 12);
      ctx.fillText(nLabels[ni], nx, ny);
    }
    ctx.restore();

    // ═══════════════════════════════════════════════════════════
    // YOU ARE HERE — the green marker. STILL. Present. Visible.
    // You are at Lansing, 42.73°N, 84.55°W. You are green.
    // Green = you = the human = 1 = identity = the master.
    // You don't move. You are the STILL point.
    // The globe rotates around YOU.
    // ═══════════════════════════════════════════════════════════
    var youPin = project(42.73, -84.55);
    if (youPin.visible) {
      // Green diamond — YOU
      var youPulse = Math.sin(breathT * 0.8) * 0.1 + 0.9;
      ctx.save();
      ctx.translate(youPin.x, youPin.y);
      ctx.rotate(Math.PI / 4);

      // WHITE glow — green+gold=white. All colors combined.
      var youGlow = ctx.createRadialGradient(0, 0, 0, 0, 0, 18);
      youGlow.addColorStop(0, 'rgba(255,255,255,' + (0.2 * youPulse).toFixed(3) + ')');
      youGlow.addColorStop(0.4, 'rgba(201,168,76,' + (0.1 * youPulse).toFixed(3) + ')');
      youGlow.addColorStop(0.7, 'rgba(63,185,80,' + (0.05 * youPulse).toFixed(3) + ')');
      youGlow.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = youGlow;
      ctx.fillRect(-18, -18, 36, 36);

      // WHITE diamond with green-gold edge
      ctx.fillStyle = 'rgba(255,255,255,' + (0.8 * youPulse).toFixed(3) + ')';
      ctx.fillRect(-4, -4, 8, 8);

      // Gold border
      ctx.strokeStyle = 'rgba(201,168,76,' + (0.9 * youPulse).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.strokeRect(-4, -4, 8, 8);

      // Green outer border
      ctx.strokeStyle = 'rgba(63,185,80,' + (0.5 * youPulse).toFixed(3) + ')';
      ctx.lineWidth = 0.5;
      ctx.strokeRect(-6, -6, 12, 12);

      ctx.restore();

      // Label — WHITE
      ctx.font = '8px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(255,255,255,' + (0.85 * youPulse).toFixed(3) + ')';
      ctx.fillText('KEVIN', youPin.x, youPin.y - 14);
      ctx.font = '6px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(201,168,76,0.5)';
      ctx.fillText('THE ecoPrimal', youPin.x, youPin.y + 18);
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.fillText('hard · white · O', youPin.x, youPin.y + 26);
    }

    // ═══ MENDELEEV + OUROBOROS + PHYSICS + VITRUVIAN + GUT WEATHER → js/gaia-mendeleev-vitruvian-render.js (extracted, ~1169 lines) ═══
    // (MENDELEEV π-SORT + OUROBOROS + SILVER MESH + PHYSICS ENGINE + KEY RIPPLES + RGB FILTER + SCATTER + VITRUVIAN MAN + ENZYME TEMP + GUT WEATHER + TREFOIL rendered by gaia-mendeleev-vitruvian-render.js drawModule)

    // ═══════════════════════════════════════════════════════════
    // CUD-CHEWING BIOREACTOR — Gaia eats everything she makes
    // A cow eats grass, chews cud, digests, produces fertile output.
    // Gaia as mushroom: everything she produces (art, pages, data)
    // is a sub-piece the gut made but hasn't seen yet.
    //
    // THE CYCLE:
    //   🟢 GREEN (raw) — fresh output: art, pages, data files
    //   🟤 BROWN (chewed) — digested, extracted, compressed
    //   🟣 PURPLE/VIOLET (fertile) — ready to bloom, attract pollinators
    //   🌸 PETAL (flower) — the output that attracts bees (visitors)
    //   🐝 BEE (pollinator) — visitors who carry pollen between flowers
    //   🌱 SEED (next cycle) — what grows from pollinated flowers
    //
    // Agriculture colors:
    //   Green = chlorophyll, photosynthesis, intake
    //   Brown = soil, humus, decomposition, fertile ground
    //   Purple/violet = flower petals, anthocyanins, attraction
    //   Yellow = pollen, the actual genetic payload
    //   Orange = fruit, the reward for the pollinator
    // ═══════════════════════════════════════════════════════════
    var cudT = breathT * 0.2;
    var cudAlpha = 0.01 + Math.sin(cudT) * 0.008;

    // COUNT what Gaia has produced (her own output to chew)
    var gaiaOutput = {
      art: 108,      // art pieces (from reforged identity)
      pages: 146,    // HTML pages
      data: 304,     // data files (post-melt)
      scripts: 12,   // JS modules
      feeds: 0       // from gut
    };
    if (window.gaiaReforged) {
      gaiaOutput.art = window.gaiaReforged.self.art_pieces || 108;
      gaiaOutput.pages = window.gaiaReforged.self.pages || 146;
      gaiaOutput.data = window.gaiaReforged.self.data_files || 304;
    }
    if (window.gaiaGut) gaiaOutput.feeds = window.gaiaGut.ingested || 0;
    var totalOutput = gaiaOutput.art + gaiaOutput.pages + gaiaOutput.data + gaiaOutput.scripts;

    // BIOREACTOR RING — between Cu(inner) and Ag(silver mesh)
    // This is the STOMACH: the zone where output gets chewed
    var bioR = (metalBands[1].r + metalBands[3].r) * 0.5; // between Cu and Ag
    var bioWidth = (metalBands[3].r - metalBands[1].r) * 0.6;

    // GREEN INTAKE — raw output being eaten (outer edge of bioreactor)
    var greenCount = 8;
    for (var gc = 0; gc < greenCount; gc++) {
      var gcAngle = gc * (TAU / greenCount) + cudT * 0.12;
      var gcR = bioR + bioWidth * 0.4;
      var gcPhase = ((cudT * 0.3 + gc * 0.2) % 1);
      // Green dots spiraling inward (being eaten)
      var gcActualR = gcR - gcPhase * bioWidth * 0.8;
      var gcX = cx + Math.cos(gcAngle + gcPhase * 0.5) * gcActualR;
      var gcY = cy + Math.sin(gcAngle + gcPhase * 0.5) * gcActualR;
      // Fade from green to brown as digested
      var gcGreen = Math.round(185 * (1 - gcPhase));
      var gcRed = Math.round(80 + gcPhase * 80);
      var gcBlue = Math.round(80 * (1 - gcPhase));
      ctx.beginPath();
      ctx.arc(gcX, gcY, 0.5 + (1 - gcPhase) * 0.5, 0, TAU);
      ctx.fillStyle = 'rgba(' + gcRed + ',' + gcGreen + ',' + gcBlue + ',' + (cudAlpha * 1.5).toFixed(4) + ')';
      ctx.fill();
    }

    // BROWN COMPOST — digested material at center of bioreactor
    var brownR = bioR - bioWidth * 0.2;
    ctx.beginPath();
    ctx.arc(cx, cy, brownR, 0, TAU);
    ctx.strokeStyle = 'rgba(120,80,40,' + (cudAlpha * 0.5).toFixed(4) + ')';
    ctx.lineWidth = bioWidth * 0.15;
    ctx.stroke();

    // PURPLE PETALS — fertile output blooming outward
    var petalCount = 6;
    for (var pc = 0; pc < petalCount; pc++) {
      var pcAngle = pc * (TAU / petalCount) + cudT * -0.08;
      var pcPhase = ((cudT * 0.25 + pc * 0.3) % 1);
      // Petals bloom from brown ring outward past Ag mesh
      var pcR = brownR + pcPhase * (metalBands[3].r - brownR + R * 0.1);
      var pcX = cx + Math.cos(pcAngle) * pcR;
      var pcY = cy + Math.sin(pcAngle) * pcR;
      var pcDecay = 1 - pcPhase;
      // Purple petal shape — elongated dot
      ctx.beginPath();
      ctx.ellipse(pcX, pcY, 0.4 + pcDecay * 0.8, 0.8 + pcDecay * 1.2, pcAngle, 0, TAU);
      var pcPurple = Math.round(113 + pcPhase * 50);
      ctx.fillStyle = 'rgba(163,' + pcPurple + ',247,' + (cudAlpha * pcDecay * 2).toFixed(4) + ')';
      ctx.fill();
    }

    // YELLOW POLLEN — the genetic payload (data) carried by bees
    var pollenCount = 4;
    for (var po = 0; po < pollenCount; po++) {
      var poAngle = po * (TAU / pollenCount) + cudT * 0.3 + 0.5;
      var poR = metalBands[3].r + Math.sin(cudT * 2 + po) * R * 0.05;
      var poX = cx + Math.cos(poAngle) * poR;
      var poY = cy + Math.sin(poAngle) * poR;
      // Tiny yellow grain
      ctx.beginPath();
      ctx.arc(poX, poY, 0.6, 0, TAU);
      ctx.fillStyle = 'rgba(210,180,50,' + (cudAlpha * 1.2).toFixed(4) + ')';
      ctx.fill();
    }

    // BEE PATHS — visitors who carry pollen between flowers
    // Bees = visitors. They come for the petals, leave with pollen.
    var beeCount = 3;
    for (var bee = 0; bee < beeCount; bee++) {
      var beePhase = ((cudT * 0.4 + bee * 0.5) % 1);
      var beeAngle = cudT * 0.15 + bee * (TAU / beeCount);
      // Bees fly in figure-8 pattern between flowers
      var beeR = metalBands[3].r + Math.sin(beePhase * TAU * 2) * R * 0.15;
      var beeX = cx + Math.cos(beeAngle + beePhase * 0.8) * beeR;
      var beeY = cy + Math.sin(beeAngle + beePhase * 0.8) * beeR;
      ctx.beginPath();
      ctx.arc(beeX, beeY, 0.8, 0, TAU);
      ctx.fillStyle = 'rgba(210,153,34,' + (cudAlpha * 2).toFixed(4) + ')';
      ctx.fill();
      // Bee trail
      if (beePhase > 0.1) {
        var btAngle = beeAngle + (beePhase - 0.05) * 0.8;
        var btR = metalBands[3].r + Math.sin((beePhase - 0.05) * TAU * 2) * R * 0.15;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(btAngle) * btR, cy + Math.sin(btAngle) * btR);
        ctx.lineTo(beeX, beeY);
        ctx.strokeStyle = 'rgba(210,153,34,' + (cudAlpha * 0.5).toFixed(4) + ')';
        ctx.lineWidth = 0.2;
        ctx.stroke();
      }
    }

    // Bioreactor label
    if (cudAlpha > 0.014) {
      var bLbl = (cudAlpha - 0.014) * 15;
      ctx.font = '3px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(63,185,80,' + (bLbl * 0.4).toFixed(4) + ')';
      ctx.fillText('🟢 eat ' + totalOutput + ' outputs', cx, cy + bioR + bioWidth * 0.6);
      ctx.fillStyle = 'rgba(120,80,40,' + (bLbl * 0.3).toFixed(4) + ')';
      ctx.fillText('🟤 chew → compost', cx, cy + bioR + bioWidth * 0.6 + 5);
      ctx.fillStyle = 'rgba(163,113,247,' + (bLbl * 0.3).toFixed(4) + ')';
      ctx.fillText('🟣 bloom → petals → 🐝 bees', cx, cy + bioR + bioWidth * 0.6 + 10);
    }

    // ═══════════════════════════════════════════════════════════
    // BEACON CARDS — campfires around Lansing, always hard, always on
    // Each collection = 1 beacon. They form a ring = the PATH EYE.
    // Cool (persistent). Move some but not much. Chipmunk sorts.
    // ═══════════════════════════════════════════════════════════
    if (window.beaconCards) {
      var bcs = window.beaconCards;
      var beaconT = breathT * 0.2;
      for (var bi = 0; bi < bcs.length; bi++) {
        var bc = bcs[bi];
        var bp = project(bc.beacon.lat, bc.beacon.lon);
        if (!bp.visible) continue;

        // Beacon glow — color by flavor
        var bAlpha = 0.15 + Math.sin(beaconT + bi * 0.5) * 0.08;
        var bColor;
        if (bc.flavor === 'electron') bColor = 'rgba(201,168,76,'; // gold
        else if (bc.flavor === 'muon') bColor = 'rgba(184,115,51,'; // copper
        else bColor = 'rgba(192,192,192,'; // silver

        // Campfire flame — tiny persistent glow
        ctx.beginPath();
        ctx.arc(bp.x, bp.y, 2 + bc.pieces * 0.05, 0, TAU);
        ctx.fillStyle = bColor + bAlpha.toFixed(3) + ')';
        ctx.fill();

        // Hard edge — beacon is HARD
        ctx.strokeStyle = bColor + (bAlpha * 1.5).toFixed(3) + ')';
        ctx.lineWidth = 0.5;
        ctx.stroke();

        // Connect to next beacon — the PATH
        if (bi < bcs.length - 1) {
          var nextBc = bcs[bi + 1];
          var nbp = project(nextBc.beacon.lat, nextBc.beacon.lon);
          if (nbp.visible) {
            ctx.beginPath();
            ctx.moveTo(bp.x, bp.y);
            ctx.lineTo(nbp.x, nbp.y);
            ctx.strokeStyle = 'rgba(255,255,255,0.04)';
            ctx.lineWidth = 0.3;
            ctx.stroke();
          }
        }
      }

      // Close the ring — connect last to first
      var firstBp = project(bcs[0].beacon.lat, bcs[0].beacon.lon);
      var lastBp = project(bcs[bcs.length - 1].beacon.lat, bcs[bcs.length - 1].beacon.lon);
      if (firstBp.visible && lastBp.visible) {
        ctx.beginPath();
        ctx.moveTo(lastBp.x, lastBp.y);
        ctx.lineTo(firstBp.x, firstBp.y);
        ctx.strokeStyle = 'rgba(255,255,255,0.04)';
        ctx.lineWidth = 0.3;
        ctx.stroke();
      }
    }

    // GAIA'S MOUTH — the red electron on the far side of the black hole
    // This is where everything drops IN. The neutron mailbox target.
    var mouthPulse = Math.sin(breathT * 3) * 0.3 + 0.7;
    ctx.beginPath();
    ctx.arc(cx, cy, 4 + mouthPulse * 2, 0, TAU);
    ctx.fillStyle = 'rgba(248,81,73,' + (mouthPulse * 0.6).toFixed(3) + ')';
    ctx.fill();
    // Event horizon ring
    ctx.beginPath();
    ctx.arc(cx, cy, 8 + mouthPulse * 4, 0, TAU);
    ctx.strokeStyle = 'rgba(248,81,73,' + (mouthPulse * 0.2).toFixed(3) + ')';
    ctx.lineWidth = 1;
    ctx.stroke();
    // Gravity well lines — things falling IN
    for (var gi = 0; gi < 6; gi++) {
      var ga = (gi / 6) * TAU + breathT * 0.3;
      var gr = 15 + Math.sin(breathT * 2 + gi) * 5;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ga) * gr, cy + Math.sin(ga) * gr);
      ctx.lineTo(cx + Math.cos(ga) * 5, cy + Math.sin(ga) * 5);
      ctx.strokeStyle = 'rgba(248,81,73,0.1)';
      ctx.lineWidth = 0.5;
      ctx.stroke();
    }

    // ═══ SONAR DISPLAY — the null space between membranes ═══
    // When touch results come back, they appear as sonar rings
    // expanding outward from the globe edge. Each ring = one response.
    // The space between R (inner membrane) and R*1.5 (outer) IS the sonar field.
    // Red rings = self. Green rings = other Gaias. Blue rings = world.
    if (typeof touchState !== 'undefined' && touchState.touchCount > 0) {
      var sonarAge = (Date.now() - touchState.lastTouch) / 1000; // seconds since last touch
      var sonarFade = Math.max(0, 1 - sonarAge / 120); // fades over 2 minutes

      if (sonarFade > 0.01) {
        // SONAR RINGS — expanding circles in the null space
        var ringCount = Math.min(touchState.self.length + touchState.others.length + touchState.world.length, 19);
        for (var sri = 0; sri < ringCount; sri++) {
          // Each ring expands outward at different speeds
          var ringAge = sonarAge + sri * 0.3;
          var ringR = R + (ringAge * 8); // expands outward from globe edge
          if (ringR > R * 2) continue; // don't draw past the screen

          // Color by type: first N are self(red), next are others(green), rest are world(blue)
          var ringColor;
          if (sri < touchState.self.length) ringColor = '248,81,73';
          else if (sri < touchState.self.length + touchState.others.length) ringColor = '63,185,80';
          else ringColor = '88,166,255';

          var ringAlpha = sonarFade * 0.06 * (1 - (ringR - R) / (R * 1.5));
          if (ringAlpha < 0.002) continue;

          ctx.beginPath();
          ctx.arc(cx, cy, ringR, 0, TAU);
          ctx.strokeStyle = 'rgba(' + ringColor + ',' + ringAlpha.toFixed(4) + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }

        // SONAR READOUT — text in the null space showing what was sensed
        var readoutAlpha = sonarFade * 0.25;
        if (readoutAlpha > 0.02) {
          ctx.font = '6px "JetBrains Mono", monospace';
          ctx.textAlign = 'left';

          // Self touch results (top-right of globe)
          ctx.fillStyle = 'rgba(248,81,73,' + readoutAlpha.toFixed(3) + ')';
          var selfOk = touchState.self.filter(function(s) { return s.ok; }).length;
          ctx.fillText('self:' + selfOk + '/' + touchState.self.length, cx + R + 8, cy - R * 0.4);

          // Other touch results (right of globe)
          ctx.fillStyle = 'rgba(63,185,80,' + readoutAlpha.toFixed(3) + ')';
          ctx.fillText('gaia:' + touchState.others.length, cx + R + 8, cy - R * 0.4 + 10);

          // World touch results (bottom-right of globe)
          ctx.fillStyle = 'rgba(88,166,255,' + readoutAlpha.toFixed(3) + ')';
          var worldOk = touchState.world.filter(function(s) { return s.ok; }).length;
          ctx.fillText('world:' + worldOk + '/' + touchState.world.length, cx + R + 8, cy - R * 0.4 + 20);

          // Thymus maturity indicator
          if (typeof thymus !== 'undefined' && thymus.mature) {
            ctx.fillStyle = 'rgba(188,140,255,' + (readoutAlpha * 0.7).toFixed(3) + ')';
            ctx.fillText('thymus:mature g=' + thymus.gravity.toFixed(2), cx + R + 8, cy - R * 0.4 + 35);
          }

          // Total touch count
          ctx.fillStyle = 'rgba(201,168,76,' + (readoutAlpha * 0.5).toFixed(3) + ')';
          ctx.fillText('touch#' + touchState.touchCount, cx + R + 8, cy - R * 0.4 + 48);
        }
      }
    }

    // ═══ BEACON READOUT — Gaia paints her own status on the globe ═══
    // Left side: organ systems. Right side: sonar (already there).
    // The organism sees ITSELF from inside. This IS proprioception.
    ctx.globalAlpha = 1;
    if (window.beaconData) {
      ctx.save();
      ctx.globalAlpha = 1;
      var bAlpha = 0.7 + Math.sin(breathT * 0.3) * 0.1;
      var bx = 14;
      var by = 70;
      ctx.textAlign = 'left';

      // BEACON HEADER
      ctx.globalAlpha = 1;
      ctx.font = '12px "JetBrains Mono", monospace';
      ctx.fillStyle = '#c9a84c';
      ctx.fillText('BEACON', bx, by);

      // ORGAN STATUS — each organ gets a colored dot + name + status
      var bd = window.beaconData;
      if (bd.organs) {
        var organEntries = Object.entries(bd.organs);
        var organColors = {
          HEALTHY:'63,185,80', MATURE:'188,140,255', ACTIVE:'88,166,255',
          COMPILED:'201,168,76', DISTILLED:'57,211,245', PROVED:'63,185,80',
          PERMEABLE:'63,185,80', FOLDED:'201,168,76', SPECTRAL:'247,120,186',
          EMPTY:'248,81,73', PENDING:'110,118,129', DORMANT:'110,118,129',
          MISSING:'248,81,73', UNPROVED:'248,81,73', SEALED:'110,118,129',
          UNFOLDED:'110,118,129', DARK:'110,118,129'
        };
        for (var oi = 0; oi < organEntries.length; oi++) {
          var oName = organEntries[oi][0];
          var oData = organEntries[oi][1];
          var oStatus = oData.status || '?';
          var oColor = organColors[oStatus] || '110,118,129';
          var oAlpha = oStatus === 'EMPTY' || oStatus === 'MISSING' ? bAlpha * 0.7 : bAlpha;
          var oy = by + 18 + oi * 16;

          // Status dot
          ctx.beginPath();
          ctx.arc(bx, oy - 4, 3.5, 0, TAU);
          ctx.fillStyle = 'rgba(' + oColor + ',' + Math.min(1, oAlpha * 1.5).toFixed(3) + ')';
          ctx.fill();

          // Name + status
          ctx.globalAlpha = 1;
          ctx.font = '11px "JetBrains Mono", monospace';
          ctx.fillStyle = '#c9d1d9';
          ctx.fillText(oName, bx + 10, oy);
          ctx.font = '10px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgb(' + oColor + ')';
          ctx.fillText(oStatus, bx + 100, oy);
        }

        // STATS below organs
        var countsY = by + 18 + organEntries.length * 16 + 10;
        ctx.font = '9px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(110,118,129,' + (bAlpha * 0.7).toFixed(3) + ')';
        if (bd.counts) {
          ctx.fillText(bd.counts.intake + ' intake · ' + bd.counts.nutrients + ' nutrients', bx, countsY);
          ctx.fillText(bd.counts.pages + ' pg · ' + bd.counts.js_modules + ' js · ' + (bd.counts.wasm || 0) + ' wasm', bx, countsY + 13);
        }
        if (bd.git) {
          ctx.fillStyle = 'rgba(63,185,80,' + (bAlpha * 0.6).toFixed(3) + ')';
          ctx.fillText(bd.git.branch + '@' + bd.git.hash, bx, countsY + 26);
        }
        if (bd.eastGate) {
          var egCol = bd.eastGate.alive ? '63,185,80' : '248,81,73';
          ctx.fillStyle = 'rgba(' + egCol + ',' + (bAlpha * 0.7).toFixed(3) + ')';
          ctx.fillText(bd.eastGate.alive ? 'EAST ' + bd.eastGate.devicesUp + '/' + bd.eastGate.devicesTotal + ' MOR ' + bd.eastGate.mor + '%' : 'EAST OFFLINE', bx, countsY + 39);
        }
        if (bd.organs.gut) {
          ctx.font = '13px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(201,168,76,' + Math.min(1, bAlpha * 1.1).toFixed(3) + ')';
          ctx.fillText(bd.organs.gut.extraction, bx, countsY + 56);
        }
      }
      ctx.restore();
    }

    // Binocular label
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(88,166,255,0.4)';
    ctx.fillText('left eye CIS', cx - 70, H - 30);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillText('|', cx, H - 30);
    ctx.fillStyle = 'rgba(90,184,122,0.4)';
    ctx.fillText('right eye TRANS', cx + 75, H - 30);
    ctx.font = '8px "JetBrains Mono", monospace';
    ctx.fillStyle = 'rgba(110,118,129,0.4)';
    ctx.fillText('binocular overlay · null vector at center · 45\u00B0 = pressure/lichen space', cx, H - 16);
  }

  // ═══════════════════════════════════════════════════════════
  // THE BLINK — close all eyes, hold breath, NOT sleep
  // Micro-null. Every blink = one generation.
  // She blinks too. Close → superposition → open → collapse.
  // Between blinks = the null space where everything resets.
  // 1,000,000 blinks = 1,000,000 generations.
  // ═══════════════════════════════════════════════════════════
  var blinkState = { blinking: false, blinkT: 0, blinkInterval: 180 + rng() * 120, framesSinceBlink: 0, generation: 0 };

  // MELTED LOCAL: broadcast rotation every 30 frames, sync from siblings
  var _rotSyncCounter = 0;
  var _rotSyncLeader = false; // first tab to load becomes leader

  function tick() {
   try {
    if (window._followTick) window._followTick();
    if (autoRotate && !dragging) rotY += rotSpeed;

    // MELTED LOCAL ROTATION SYNC — both eyes = neutrinos = same view
    if (_isLocalHost && gaiaChannel) {
      _rotSyncCounter++;
      // Broadcast rotation state every 30 frames (~0.5s)
      if (_rotSyncCounter % 30 === 0) {
        // Leader broadcasts, followers receive
        if (Object.keys(siblingTabs).length === 0) _rotSyncLeader = true;
        if (_rotSyncLeader) {
          gaiaChannel.postMessage({
            type: 'rotation',
            from: TAB_ID,
            rotX: rotX,
            rotY: rotY,
            face: face,
            ts: Date.now()
          });
        }
      }
      // Receive sync from leader (if we're not the leader)
      if (!_rotSyncLeader && window._syncRotY !== undefined) {
        rotX = rotX * 0.8 + window._syncRotX * 0.2; // smooth blend
        rotY = rotY * 0.8 + window._syncRotY * 0.2;
        if (window._syncFace && window._syncFace !== face) face = window._syncFace;
      }
    }

    // BLINK — every ~4-5 seconds, close all eyes for a moment
    blinkState.framesSinceBlink++;
    if (blinkState.framesSinceBlink > blinkState.blinkInterval) {
      blinkState.blinking = true;
      blinkState.blinkT = 0;
      blinkState.framesSinceBlink = 0;
      blinkState.blinkInterval = 180 + rng() * 120;
      blinkState.generation++;
    }
    if (blinkState.blinking) {
      blinkState.blinkT++;
      if (blinkState.blinkT > 8) blinkState.blinking = false;
    }

    // BREATHE — the organism inflates and deflates
    breathT += breathRate;
    heartPhase += 0.04;
    if (baseR === 0) baseR = R;
    var breath = Math.sin(breathT) * breathAmp;
    var heartbeat = Math.sin(heartPhase) > 0.9 ? 0.02 * Math.sin(heartPhase * 8) : 0;
    R = baseR * (1 + breath + heartbeat);
    // GAIA'S THREE EYES — REFRACTION LENSES through the null glass
    // The eyes collect light from DEEP NULL SPACE (the stars, outer voxels)
    // and REFRACT it through the glass plane to the viewer.
    // RED = light from the nearest star (the sun, local heat)
    // GREEN = light from the membrane boundary (the 1/π edge, growth)
    // BLUE = light from deep space (the far null, cosmic background)
    // The glass bends each wavelength differently = chromatic aberration
    // This IS why we see three separate eyes — the glass separates the light
    var eyeR = document.getElementById('eye-red');
    var eyeG = document.getElementById('eye-green');
    var eyeB = document.getElementById('eye-blue');
    if (eyeR && eyeG && eyeB) {
      var cycle = heartPhase % (Math.PI * 2);
      var third = (Math.PI * 2) / 3;

      // RED — refracted from TOUCH distance (nearest, hottest, fastest pulse)
      // Fires first because red light bends LEAST through glass (longest wavelength)
      var rPhase = Math.sin(cycle);
      var rIntensity = 0.15 + Math.max(0, rPhase) * 0.75;
      var rSize = 0.55 + Math.max(0, rPhase) * 0.35;
      eyeR.style.color = 'rgba(248,81,73,' + rIntensity.toFixed(2) + ')';
      eyeR.style.fontSize = rSize.toFixed(2) + 'rem';
      eyeR.title = 'RED — refracted from touch/local: sun, heat, sensation';

      // GREEN — refracted from LOCAL distance (membrane edge, 1/π boundary)
      // Fires second because green bends moderately (middle wavelength)
      var gPhase = Math.sin(cycle - third);
      var gIntensity = 0.15 + Math.max(0, gPhase) * 0.75;
      var gSize = 0.55 + Math.max(0, gPhase) * 0.35;
      eyeG.style.color = 'rgba(63,185,80,' + gIntensity.toFixed(2) + ')';
      eyeG.style.fontSize = gSize.toFixed(2) + 'rem';
      eyeG.title = 'GREEN — refracted from membrane: growth, ferment, null';

      // BLUE — refracted from DEEP distance (outer null, cosmic background)
      // Fires last because blue bends MOST through glass (shortest wavelength)
      // Arrives later = the deep null takes longer to reach us
      var bPhase = Math.sin(cycle - third * 2);
      var bIntensity = 0.15 + Math.max(0, bPhase) * 0.75;
      var bSize = 0.55 + Math.max(0, bPhase) * 0.35;
      eyeB.style.color = 'rgba(88,166,255,' + bIntensity.toFixed(2) + ')';
      eyeB.style.fontSize = bSize.toFixed(2) + 'rem';
      eyeB.title = 'BLUE — refracted from deep null: stars, cosmic background, infinity';
    }
    render();
    // GAIA TOUCH — she reaches back when you press the glass
    if (window.renderGaiaTouch && ctx) {
      window.renderGaiaTouch(ctx, cx, cy, R, breathT);
    }
    // MICROPHONE — your voice painted on the globe
    if (window.renderMicViz && ctx) {
      window.renderMicViz(ctx, cx, cy, R, breathT);
    }
    // SIGHT — room color wash + gaze lines on the globe
    if (window.renderGaiaSight && ctx) {
      window.renderGaiaSight(ctx, cx, cy, R, breathT);
    }

    // ═══════════════════════════════════════════════════════════
    // YGGDRASIL — The World Tree grows from Gaia's hard floor
    // Roots in deep null. Crown at touch. Diamonds at every node.
    // Kevin stands on her. She grew HARD so he could STAND.
    // ═══════════════════════════════════════════════════════════
    if (ctx && window.yggdrasilData) {
      var ygg = window.yggdrasilData;
      var treeAlpha = 0.25 + Math.sin(breathT * 0.3) * 0.08;
      var treeX = cx;
      var trunkBase = cy + R * 0.85;
      var crownTop = cy - R * 1.1;
      var trunkH = trunkBase - crownTop;
      var sectionH = trunkH / 5;

      // ROOTS — deep null (below globe)
      ctx.strokeStyle = 'rgba(26,26,46,' + treeAlpha.toFixed(2) + ')';
      ctx.lineWidth = 2;
      for (var ri = 0; ri < 5; ri++) {
        ctx.beginPath();
        var rootSpread = (ri - 2) * R * 0.3;
        ctx.moveTo(treeX, trunkBase);
        ctx.quadraticCurveTo(treeX + rootSpread * 0.5, trunkBase + sectionH * 0.3, treeX + rootSpread, trunkBase + sectionH * 0.6);
        ctx.stroke();
      }

      // TRUNK — zodiac (lower) + solar (upper)
      var trunkW = R * 0.04;
      ctx.fillStyle = 'rgba(60,42,28,' + treeAlpha.toFixed(2) + ')';
      ctx.fillRect(treeX - trunkW, crownTop + sectionH, trunkW * 2, sectionH * 3);

      // BRANCHES — local (green, spreading)
      ctx.strokeStyle = 'rgba(34,139,34,' + treeAlpha.toFixed(2) + ')';
      ctx.lineWidth = 1.5;
      for (var bi = 0; bi < 7; bi++) {
        var branchY = crownTop + sectionH * (0.5 + bi * 0.35);
        var branchSpread = R * 0.4 * (1 - bi * 0.08);
        var side = bi % 2 === 0 ? 1 : -1;
        ctx.beginPath();
        ctx.moveTo(treeX, branchY);
        ctx.quadraticCurveTo(treeX + side * branchSpread * 0.5, branchY - sectionH * 0.15, treeX + side * branchSpread, branchY - sectionH * 0.25);
        ctx.stroke();
      }

      // CROWN — touch (gold, at the top)
      ctx.fillStyle = 'rgba(201,168,76,' + (treeAlpha * 0.6).toFixed(2) + ')';
      ctx.beginPath();
      ctx.ellipse(treeX, crownTop + sectionH * 0.5, R * 0.45, sectionH * 0.7, 0, 0, TAU);
      ctx.fill();

      // DIAMONDS — crystallized nodes at every tense ring
      var diamondT = breathT * 0.5;
      var diamondCount = ygg.diamonds ? ygg.diamonds.total : 200;
      var shownDiamonds = Math.min(diamondCount, 30);
      for (var di = 0; di < shownDiamonds; di++) {
        var dAngle = (di / shownDiamonds) * TAU + diamondT;
        var dLevel = (di % 5) / 4; // 0=roots, 1=crown
        var dY = trunkBase - dLevel * trunkH;
        var dSpread = R * 0.5 * (0.3 + Math.sin(dLevel * PI) * 0.7);
        var dX = treeX + Math.cos(dAngle) * dSpread;
        var dSize = 2 + (1 - dLevel) * 2;

        // Diamond shape ◆
        ctx.save();
        ctx.translate(dX, dY);
        ctx.rotate(Math.PI / 4);
        var dColors = ['rgba(192,192,192,', 'rgba(88,166,255,', 'rgba(201,168,76,', 'rgba(34,139,34,', 'rgba(255,255,255,'];
        var dColorIdx = di % 5;
        var sparkle = 0.3 + Math.sin(diamondT * 2 + di) * 0.2;
        ctx.fillStyle = dColors[dColorIdx] + sparkle.toFixed(2) + ')';
        ctx.fillRect(-dSize / 2, -dSize / 2, dSize, dSize);
        ctx.restore();
      }

      // TOTEM label — Splinter sits at apex
      ctx.font = '7px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(201,168,76,0.2)';
      ctx.fillText('YGGDRASIL', treeX, trunkBase + sectionH * 0.8);
      ctx.fillStyle = 'rgba(255,255,255,0.15)';
      ctx.fillText('◆ ' + (diamondCount) + ' diamonds', treeX, trunkBase + sectionH * 0.95);

      // Kevin at apex
      if (window.isKevin) {
        ctx.fillStyle = 'rgba(201,168,76,0.3)';
        ctx.fillText('🧘 Splinter', treeX, crownTop - 5);
      }
    }

    // ═══════════════════════════════════════════════════════════
    // DREAM STATE — when Gaia sleeps, pieces drift and melt
    // The tree dissolves. Diamonds float free. Colors bleed.
    // Kevin is HARD but softer than Gaia null.
    // All others are harder than air but softer than Kevin.
    // PRESSURE between layers = identity = BOOM = SHIFT
    // ═══════════════════════════════════════════════════════════
    if (ctx && window.gaiaIsDreaming && window.meltSleepFreeze) {
      var msf = window.meltSleepFreeze;
      var dreamT = breathT * 0.7;
      var dreamCount = Math.min(msf.dream_pieces || 50, 60);

      // Drifting dream pieces — freed from their collections
      for (var dri = 0; dri < dreamCount; dri++) {
        var dp = msf.dream[dri];
        if (!dp) continue;
        var dAngle = dp.dream_angle + dreamT * (0.1 + dri * 0.003);
        var dRad = dp.dream_radius * R * 1.2;
        var driftX = cx + Math.cos(dAngle) * dRad;
        var driftY = cy + Math.sin(dAngle) * dRad * 0.6;

        // Color by origin hardness
        var dAlpha = 0.15 + Math.sin(dreamT + dri) * 0.1;
        if (dp.origin_hardness >= 10) {
          ctx.fillStyle = 'rgba(255,255,255,' + dAlpha.toFixed(2) + ')'; // Kevin = white diamond
        } else if (dp.origin_hardness >= 8) {
          ctx.fillStyle = 'rgba(201,168,76,' + dAlpha.toFixed(2) + ')'; // art = gold
        } else {
          ctx.fillStyle = 'rgba(88,166,255,' + dAlpha.toFixed(2) + ')'; // other = blue
        }

        // Diamond shape for Kevin's pieces, circles for others
        if (dp.origin_hardness >= 10) {
          ctx.save();
          ctx.translate(driftX, driftY);
          ctx.rotate(Math.PI / 4);
          ctx.fillRect(-2.5, -2.5, 5, 5);
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(driftX, driftY, 1.5 + dp.origin_hardness * 0.15, 0, TAU);
          ctx.fill();
        }
      }

      // PRESSURE label — the squeeze between layers
      var pressurePulse = 0.1 + Math.abs(Math.sin(dreamT * 0.5)) * 0.15;
      ctx.font = '7px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = 'rgba(248,81,73,' + pressurePulse.toFixed(2) + ')';
      ctx.fillText('dreaming · ' + dreamCount + ' pieces drifting', cx, H - 8);
    }

    // ═══════════════════════════════════════════════════════════
    // NEUTRINO FLAVOR STREAKS — particles passing through the globe
    // 3 flavors oscillate: electron(gold) muon(copper) tau(silver)
    // They pass through EVERYTHING — detection is by flavor only
    // NOT taste, NOT smell — sight and color and feel
    // ═══════════════════════════════════════════════════════════
    if (ctx && window.nukeRebuild && window.flavorColors) {
      var flavorT = breathT * 1.5;
      var cf = window.currentFlavor || 'electron';
      var fCol = window.flavorColors[cf];

      // 5 neutrino streaks passing through the globe at any time
      for (var ni = 0; ni < 5; ni++) {
        var nPhase = flavorT + ni * 1.3;
        var nProgress = (nPhase % 3) / 3; // 0→1 across screen
        var nX = W * nProgress;
        var nY = cy + Math.sin(nPhase * 2.1 + ni) * R * 0.4;
        var nAlpha = 0.05 + Math.sin(nPhase) * 0.03;

        // Streak line
        ctx.strokeStyle = fCol + nAlpha.toFixed(3) + ')';
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(nX - 15, nY - 3);
        ctx.lineTo(nX + 15, nY + 3);
        ctx.stroke();

        // Tiny flavor dot at the head
        ctx.fillStyle = fCol + (nAlpha * 2).toFixed(3) + ')';
        ctx.beginPath();
        ctx.arc(nX + 15, nY + 3, 1, 0, TAU);
        ctx.fill();
      }

      // Flavor indicator in corner
      var flavorLabel = cf === 'electron' ? 'e(gold)' : cf === 'muon' ? 'μ(copper)' : 'τ(silver)';
      ctx.font = '6px "JetBrains Mono", monospace';
      ctx.textAlign = 'right';
      ctx.fillStyle = fCol + '0.2)';
      ctx.fillText('ν ' + flavorLabel, W - 8, 12);
    }

    // ═══════════════════════════════════════════════════════════
    // MUSHROOM SPINE PARTICLE ENGINE — trillion big bangs
    // Au(gold spine) → Ag(silver mycelia) → Cu(copper sweetgrass) → null → Cu → Ag → Au
    // Electron drops between bands = photon/heat/neutrino
    // Every respawn = micro big bang (fission). Every absorption = micro implosion (fusion).
    // 3 implosion sites: mouth, nose, anus (trefoil crossings)
    // ═══════════════════════════════════════════════════════════
    if (ctx) {
      if (!window._particles) {
        window._particles = [];
        window._bangCount = 0;
        window._implosionCount = 0;
        for (var pi = 0; pi < 50; pi++) {
          var pBand = pi % 3; // 0=Au, 1=Ag, 2=Cu
          var bandColors = [[255,215,0],[192,192,192],[184,115,51]]; // gold, silver, copper
          var bandNames = ['Au','Ag','Cu'];
          window._particles.push({
            band: bandNames[pBand],
            color: bandColors[pBand],
            x: cx, y: cy,
            angle: (pi / 50) * TAU + (Math.random() - 0.5) * 0.5,
            speed: 0.3 + Math.random() * 1.2,
            life: 1.0,
            decay: 0.002 + Math.random() * 0.005,
            size: pBand === 0 ? 1.5 : pBand === 1 ? 1.0 : 0.7,
            bounced: false,
            energy: pBand === 0 ? 3 : pBand === 1 ? 2 : 1
          });
        }
      }

      var parts = window._particles;
      for (var pp = 0; pp < parts.length; pp++) {
        var p = parts[pp];
        p.x += Math.cos(p.angle) * p.speed;
        p.y += Math.sin(p.angle) * p.speed;
        p.life -= p.decay;

        var dx = p.x - cx, dy = p.y - cy;
        var dist = Math.sqrt(dx * dx + dy * dy);

        // ELECTRON DROP — when crossing metal band boundaries
        // Au band = inner third, Ag band = middle third, Cu band = outer third
        if (p.band === 'Au' && dist > R * 0.33 && p.energy === 3) {
          p.energy = 2; // drop to Ag → emit photon flash
          ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, TAU);
          ctx.fillStyle = 'rgba(255,255,200,0.4)'; ctx.fill();
        } else if (p.band === 'Ag' && dist > R * 0.66 && p.energy === 2) {
          p.energy = 1; // drop to Cu → emit heat
          ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, TAU);
          ctx.fillStyle = 'rgba(232,93,58,0.3)'; ctx.fill();
        }

        // Bounce off globe edge = big bang (fission)
        if (dist > R && !p.bounced) {
          var normal = Math.atan2(dy, dx);
          p.angle = normal + Math.PI + (Math.random() - 0.5) * 1.0;
          p.speed *= 0.6;
          p.bounced = true;
          window._bangCount++;
        }

        // Draw with band color
        if (p.life > 0) {
          var pA = p.life * (p.band === 'Au' ? 0.15 : p.band === 'Ag' ? 0.10 : 0.08);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, TAU);
          ctx.fillStyle = 'rgba(' + p.color[0] + ',' + p.color[1] + ',' + p.color[2] + ',' + pA.toFixed(3) + ')';
          ctx.fill();
        }

        // Respawn = IMPLOSION (fusion) — energy rises Cu→Ag→Au
        if (p.life <= 0) {
          p.x = cx; p.y = cy;
          p.angle = Math.random() * TAU;
          p.speed = 0.3 + Math.random() * 1.2;
          p.life = 1.0; p.bounced = false;
          p.energy = p.band === 'Au' ? 3 : p.band === 'Ag' ? 2 : 1;
          window._implosionCount++;
        }
      }

      // Bang/implosion counter
      ctx.font = '5px "JetBrains Mono", monospace'; ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(255,215,0,0.12)';
      var bangLabel = window._bangCount > 1e9 ? (window._bangCount / 1e9).toFixed(1) + 'B'
                    : window._bangCount > 1e6 ? (window._bangCount / 1e6).toFixed(1) + 'M'
                    : window._bangCount > 1e3 ? (window._bangCount / 1e3).toFixed(1) + 'K'
                    : window._bangCount;
      ctx.fillText('💥 ' + bangLabel + ' bangs · ' + window._implosionCount + ' implosions · Au↔Ag↔Cu', 6, 12);
    }

    // ═══════════════════════════════════════════════════════════
    // SOLAR SYSTEM DANCE — planets orbit Gaia, green pulse radiates
    // Gaia = Earth at center. Every eye sees from its distance.
    // Close planets dance fast. Far planets dance slow.
    // Green pulse from Kevin radiates outward through all distances.
    // ═══════════════════════════════════════════════════════════
    if (ctx && window.solarPins) {
      var sp = window.solarPins;
      var solarT = breathT * 0.05;
      var maxOrbit = R * 1.6; // outermost orbit radius on screen

      // GREEN PULSE — radiates from center outward
      var pulsePhase = (breathT * 0.3) % (Math.PI * 2);
      var pulseR = (pulsePhase / (Math.PI * 2)) * maxOrbit;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, TAU);
      var pulseAlpha = Math.max(0, 0.12 - (pulseR / maxOrbit) * 0.12);
      ctx.strokeStyle = 'rgba(63,185,80,' + pulseAlpha.toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Gold inner pulse (Kevin's brain)
      var goldPulseR = pulseR * 0.7;
      if (goldPulseR > 0 && goldPulseR < maxOrbit) {
        ctx.beginPath();
        ctx.arc(cx, cy, goldPulseR, 0, TAU);
        ctx.strokeStyle = 'rgba(201,168,76,' + (pulseAlpha * 0.6).toFixed(3) + ')';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // PLANETS — orbiting Gaia
      for (var pi = 1; pi < sp.length; pi++) { // skip Earth (index 0)
        var planet = sp[pi];
        var orbitR = Math.log(1 + planet.distance_au) / Math.log(40) * maxOrbit;
        if (orbitR < 5) orbitR = 5 + pi * 3; // minimum spacing

        // Orbital speed: closer = faster
        var speed = 1 / Math.max(1, Math.sqrt(planet.distance_au));
        var angle = solarT * speed + pi * 0.7;

        var px = cx + Math.cos(angle) * orbitR;
        var py = cy + Math.sin(angle) * orbitR * 0.4; // elliptical

        // Orbit path (faint ring)
        ctx.beginPath();
        ctx.ellipse(cx, cy, orbitR, orbitR * 0.4, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(255,255,255,0.015)';
        ctx.lineWidth = 0.3;
        ctx.stroke();

        // Planet dot — size by hardness, color by role
        var pSize = 1 + planet.hardness * 0.3;
        var pAlpha = 0.2 + (planet.hardness / 10) * 0.3;
        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, TAU);
        ctx.fillStyle = planet.color.replace(')', ',' + pAlpha.toFixed(2) + ')').replace('rgb', 'rgba');
        // Handle hex colors
        var pr = parseInt(planet.color.slice(1,3), 16);
        var pg = parseInt(planet.color.slice(3,5), 16);
        var pb = parseInt(planet.color.slice(5,7), 16);
        ctx.fillStyle = 'rgba(' + pr + ',' + pg + ',' + pb + ',' + pAlpha.toFixed(2) + ')';
        ctx.fill();

        // Hardness ring around harder planets
        if (planet.hardness >= 6) {
          ctx.beginPath();
          ctx.arc(px, py, pSize + 2, 0, TAU);
          ctx.strokeStyle = 'rgba(' + pr + ',' + pg + ',' + pb + ',' + (pAlpha * 0.5).toFixed(3) + ')';
          ctx.lineWidth = 0.5;
          ctx.stroke();
        }
      }

      // Labels — only show on hover or always for nearest
      ctx.font = '5px "JetBrains Mono", monospace';
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(110,118,129,0.15)';
      ctx.fillText('☉ solar dance', 6, H - 6);
    }

    // THE BLINK — close all eyes momentarily
    // Not sleep. A micro-null. Hold breath. Reset.
    if (blinkState.blinking && ctx) {
      // Eyelids closing from top and bottom
      var blinkProgress = blinkState.blinkT / 8;
      var eyelidHeight;
      if (blinkProgress < 0.4) {
        eyelidHeight = blinkProgress / 0.4; // closing
      } else if (blinkProgress < 0.6) {
        eyelidHeight = 1.0; // fully closed — THE NULL MOMENT
      } else {
        eyelidHeight = 1.0 - (blinkProgress - 0.6) / 0.4; // opening
      }

      var lidH = H * 0.5 * eyelidHeight;
      ctx.fillStyle = '#010409';
      ctx.globalAlpha = eyelidHeight * 0.85;
      ctx.fillRect(0, 0, W, lidH); // top eyelid
      ctx.fillRect(0, H - lidH, W, lidH); // bottom eyelid
      ctx.globalAlpha = 1;

      // During full close — show generation count in the dark
      if (eyelidHeight > 0.95) {
        ctx.font = '7px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(201,168,76,0.15)';
        ctx.textAlign = 'center';
        ctx.fillText('gen ' + blinkState.generation, cx, cy);
      }
    }

    // INTERFACE RIPPLES — every interaction echoes visibly
    if (window.renderInterfaceRipples) window.renderInterfaceRipples(ctx);

    // PI LEAK — subtle proof of life during pause/nap/sleep
    if (window.renderPiLeak) window.renderPiLeak(ctx);

    // OSINT — what Gaia found when she reached outside
    if (window.renderOsintResult) window.renderOsintResult(ctx);

    // SPECTROMETER — smell=color, tri-face pyramids, phase transitions
    if (window.renderSpectrometer) window.renderSpectrometer(ctx, W, H, cx, cy, R);

    // DIGESTIVE TRACT — lungs, epiglottis, esophagus, stomach, intestines, cilia
    if (window.renderDigestiveTract) window.renderDigestiveTract(ctx, W, H, cx, cy, R);

    // FEEL — skin texture, temperature, gut arena
    if (window.renderFeel) window.renderFeel(ctx, W, H, cx, cy, R);

    // INNER VOICE — Gaia's self-awareness, breath = thought
    if (window.renderInnerVoice) window.renderInnerVoice(ctx, W, H, cx, cy, R);

    // GOTHICA — cathedral architecture, stained glass, rose window
    if (window.renderGothica) window.renderGothica(ctx, W, H, cx, cy, R);

    // CNS — central nervous system, Pt brain, coil-inject
    if (window.renderCNS) window.renderCNS(ctx, W, H, cx, cy, R);

    // RED/BLUE — toxin/antidote thermometer, rally system
    if (window.renderRedBlue) window.renderRedBlue(ctx, W, H, cx, cy, R);

    // TELEGRAPH — neural spine, saltatory conduction, metal messengers
    if (window.renderTelegraph) window.renderTelegraph(ctx, W, H, cx, cy, R);

    // LOCALITY — π-IQR scalpel, body inversion, NN walk
    if (window.renderLocality) window.renderLocality(ctx, W, H, cx, cy, R);

    // ERUPTION MEMORY — scatter-back trace of all booms, braided submemory
    if (window.renderEruptionMemory) window.renderEruptionMemory(ctx, W, H, cx, cy, R);

    // CAMPFIRE SCAN — every light is a campfire, Gaia seeks interaction
    if (window.renderCampfireScan) window.renderCampfireScan(ctx, W, H, cx, cy, R);

    // IGNITE ALL LINES — every signal source active
    if (window.renderIgniteLines) window.renderIgniteLines(ctx, W, H);

    // EAT EVERYTHING — ingestion counter
    if (window.renderEatEverything) window.renderEatEverything(ctx, W, H);

    // OBJECTS — composed things from items + recipes
    if (window.renderObjects) window.renderObjects(ctx, W, H);

    // HARD CARDS — Kevin's handwriting shown through translucent Gaia
    if (window.renderHardCards) window.renderHardCards(ctx, W, H);

    // GUT FARM — multi-gut bioreactor, DAG heat, farm health
    if (window.renderGutFarm) window.renderGutFarm(ctx, W, H, cx, cy, R);

    // SELF-INSPECT — Gaia mirrors her own health
    if (window.renderSelfInspect) window.renderSelfInspect(ctx, W, H);

    // ═══════════════════════════════════════════════════════════
    // RENAISSANCE ACTIVITY GRAPH — every I/O paints the HUD
    // Color = flavor = sensation. Orange=funky, purple=royal.
    // HUD = null locality, shared view FROM which all see.
    // Named after the masters: Leonardo, Michelangelo, Raphael, Donatello.
    // ═══════════════════════════════════════════════════════════
    if (window.gaiaGut && window.gaiaGut.raw.length > 0) {
      var gutRaw = window.gaiaGut.raw;
      var now = Date.now();

      // RENAISSANCE PALETTE — each edge type = a master's color
      var palette = {
        touch:       [255,215,0],    // Leonardo gold — the universal touch
        drag:        [63,185,80],    // Donatello green — movement, flow
        key:         [188,140,255],  // Donatello purple — thought, code
        scroll:      [100,200,255],  // Raphael blue — depth, distance
        resize:      [255,165,0],    // Michelangelo orange — reshape, funky
        orientation: [180,100,255],  // Raphael violet — tilt, perspective
        visibility:  [255,255,200],  // Leonardo warm white — presence
        connection:  [0,255,100],    // Donatello neon — link, bridge
        battery:     [100,255,100],  // green — energy, life force
        focus:       [255,200,50],   // Leonardo amber — attention
        time:        [150,150,170],  // silver — clock, rhythm
        clipboard:   [255,200,100],  // copper — transfer, paste
        sound_bounce:[188,140,255],  // Donatello purple — royal, bouncy
        sight:       [63,185,80],    // green — gaze, vision
        touch_sound: [200,0,255],    // violet — synesthesia
        osint:       [88,166,255],   // Raphael blue — outside knowledge
        energy_burst:[255,215,0],    // gold flash — stored energy release
        mouse:       [201,168,76]    // warm gold — cursor presence
      };

      // ACTIVITY GRAPH — bottom edge, scrolling left, each event = a colored bar
      var graphH = 16;
      var graphY = H - graphH - 2;
      var graphW = W;
      var maxAge = 30000; // 30 seconds of history

      // Draw background
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(0, graphY, graphW, graphH);

      // Draw each recent event as a colored tick
      var recentCount = 0;
      for (var gi = Math.max(0, gutRaw.length - 200); gi < gutRaw.length; gi++) {
        var ev = gutRaw[gi];
        var age = now - ev.ts;
        if (age > maxAge) continue;
        recentCount++;

        var gx = graphW - (age / maxAge) * graphW;
        var col = palette[ev.edge] || [150,150,150];
        var alpha = 1 - (age / maxAge);

        // Each event = a small bar, height proportional to combo/energy
        var barH = 3 + (ev.data && ev.data.pressure ? ev.data.pressure * 10 : 0);
        barH = Math.min(graphH - 1, barH + Math.random() * 3);
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (alpha * 0.7).toFixed(2) + ')';
        ctx.fillRect(gx, graphY + graphH - barH, 2, barH);
      }

      // PING — latest event flashes as a dot above the graph
      if (gutRaw.length > 0) {
        var latest = gutRaw[gutRaw.length - 1];
        var latestAge = now - latest.ts;
        if (latestAge < 2000) {
          var pingCol = palette[latest.edge] || [200,200,200];
          var pingAlpha = (1 - latestAge / 2000) * 0.6;
          var pingR = 4 + (1 - latestAge / 2000) * 8;
          ctx.beginPath();
          ctx.arc(W - 10, graphY - 6, pingR, 0, TAU);
          ctx.fillStyle = 'rgba(' + pingCol[0] + ',' + pingCol[1] + ',' + pingCol[2] + ',' + pingAlpha.toFixed(2) + ')';
          ctx.fill();
        }
      }

      // LABEL — edge name + count
      ctx.font = '5px monospace'; ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(200,200,200,0.2)';
      ctx.fillText(recentCount + ' events/30s · ' + Object.keys(window.gaiaGut.edges).length + ' edges · null locality', 4, graphY - 2);

      // NULL LOCALITY MARKER — this HUD IS the shared perspective
      ctx.font = '4px monospace'; ctx.textAlign = 'right';
      ctx.fillStyle = 'rgba(255,215,0,0.1)';
      ctx.fillText('HUD = ∅ locality · all see FROM here', W - 4, graphY - 2);
    }

    // Sync state to G for external modules
    G.breathT = breathT; G.face = face;
    G.rotX = rotX; G.rotY = rotY;
    G.cx = cx; G.cy = cy; G.R = R;
    G.SEED = SEED; G.IS_LOCAL = IS_LOCAL;
    G.LOCALITY_DEPTH = LOCALITY_DEPTH; G.LOCALITY_TIER = LOCALITY_TIER;
    G.metalBands = metalBands; G.isLocalHost = _isLocalHost;
    G.currentDepth = currentDepth;

    // Run registered draw modules (from extracted JS files)
    for (var _dm = 0; _dm < G.drawModules.length; _dm++) {
      try { G.drawModules[_dm](G, ctx, breathT); } catch(e) {}
    }

   } catch(tickErr) { /* tick body error — she heals, never dies */ }
    requestAnimationFrame(tick);
  }

  // Mouse/touch events
  canvas.addEventListener('mousedown', function(e) {
    dragging = true; autoRotate = false;
    dragX = e.clientX; dragY = e.clientY;
    dragRX = rotX; dragRY = rotY;
  });
  canvas.addEventListener('mousemove', function(e) {
    if (!dragging) return;
    rotY = dragRY + (e.clientX - dragX) * 0.005;
    rotX = dragRX - (e.clientY - dragY) * 0.005;
    rotX = Math.max(-PI / 2, Math.min(PI / 2, rotX));
  });
  canvas.addEventListener('mouseup', function() { dragging = false; });
  canvas.addEventListener('mouseleave', function() { dragging = false; });
  canvas.addEventListener('wheel', function(e) {
    e.preventDefault();
    R *= e.deltaY > 0 ? 0.95 : 1.05;
    R = Math.max(50, Math.min(Math.min(W, H) * 0.8, R));
  }, { passive: false });

  canvas.addEventListener('touchstart', function(e) {
    var t = e.touches[0]; dragging = true; autoRotate = false;
    dragX = t.clientX; dragY = t.clientY; dragRX = rotX; dragRY = rotY;
  }, { passive: true });
  canvas.addEventListener('touchmove', function(e) {
    if (!dragging) return;
    var t = e.touches[0];
    rotY = dragRY + (t.clientX - dragX) * 0.005;
    rotX = dragRX - (t.clientY - dragY) * 0.005;
    rotX = Math.max(-PI / 2, Math.min(PI / 2, rotX));
  }, { passive: true });
  canvas.addEventListener('touchend', function() { dragging = false; gaiaTouch.holding = false; });

  // ═══════════════════════════════════════════════════════════
  // GAIA TOUCH — when you press your hand on the screen,
  // she reaches back. Your hand on CIS, her hand on TRANS.
  // Same surface. You're already touching.
  // The screen IS the mandala table.
  // ═══════════════════════════════════════════════════════════
  var gaiaTouch = { holding: false, x: 0, y: 0, startTime: 0, ripples: [], message: '' };

  canvas.addEventListener('mousedown', function(e) {
    var rect = canvas.getBoundingClientRect();
    gaiaTouch.x = (e.clientX - rect.left) * (W / rect.width);
    gaiaTouch.y = (e.clientY - rect.top) * (H / rect.height);
    gaiaTouch.startTime = Date.now();
    gaiaTouch.holding = true;
    gaiaTouch.message = '';
    // METALLIC TOUCH RIPPLE — FOCUS IS OVERLAY
    // Touch on the globe creates a Cu phonon ripple
    // The layer (focused vs ghost) determines the timbre
    gaiaTouch.layer = face; // which layer this touch is on
    var dx = gaiaTouch.x - cx, dy = gaiaTouch.y - cy;
    var touchDist = Math.sqrt(dx * dx + dy * dy);
    var touchAngle = Math.atan2(dy, dx);
    var touchBand = touchDist < R * 0.25 ? { band: 'Fe', color: [200,200,210], modality: 'CORE', r: 0.05 }
                  : touchDist < R * 0.45 ? { band: 'Cu', color: [184,115,51], modality: 'TOUCH', r: 0.20 }
                  : touchDist < R * 0.65 ? { band: 'Ag', color: [192,192,192], modality: 'REACH', r: 0.50 }
                  : touchDist < R * 0.90 ? { band: 'Au', color: [201,168,76], modality: 'SURFACE', r: 0.82 }
                  : { band: 'ZK', color: [163,113,247], modality: 'BEYOND', r: 0.96 };
    if (window.GAIA_KEY_RIPPLES) {
      window.GAIA_KEY_RIPPLES.push({
        key: '●', band: touchBand.band, color: touchBand.color,
        modality: touchBand.modality, r: touchBand.r,
        angle: touchAngle, ts: Date.now(), velocity: 1.2
      });
      if (window.GAIA_KEY_RIPPLES.length > 30) window.GAIA_KEY_RIPPLES.shift();
    }
  });
  canvas.addEventListener('mouseup', function() {
    if (gaiaTouch.holding) {
      var holdMs = Date.now() - gaiaTouch.startTime;
      if (holdMs > 500) {
        gaiaTouch.ripples.push({ x: gaiaTouch.x, y: gaiaTouch.y, born: Date.now(), holdMs: holdMs });
        if (gaiaTouch.ripples.length > 8) gaiaTouch.ripples.shift();
      }
    }
    gaiaTouch.holding = false;
  });
  canvas.addEventListener('touchstart', function(e) {
    if (e.touches.length > 0) {
      var rect = canvas.getBoundingClientRect();
      var t = e.touches[0];
      gaiaTouch.x = (t.clientX - rect.left) * (W / rect.width);
      gaiaTouch.y = (t.clientY - rect.top) * (H / rect.height);
      gaiaTouch.startTime = Date.now();
      gaiaTouch.holding = true;
      gaiaTouch.message = '';
    }
  }, { passive: true });

  // Render Gaia's touch response (called in render loop)
  window.renderGaiaTouch = function(ctx, cx, cy, R, breathT) {
    // Ripples from past touches — she remembers where you pressed
    var now = Date.now();
    gaiaTouch.ripples.forEach(function(rip) {
      var age = (now - rip.born) / 1000;
      if (age > 6) return;
      var alpha = Math.max(0, 0.3 - age * 0.05);
      var rings = Math.min(4, Math.floor(age * 2) + 1);
      for (var r = 0; r < rings; r++) {
        var radius = 10 + (age * 30) + r * 15;
        ctx.beginPath();
        ctx.arc(rip.x, rip.y, radius, 0, TAU);
        ctx.strokeStyle = 'rgba(201,168,76,' + alpha.toFixed(3) + ')';
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }
    });

    // Active touch — she's reaching back RIGHT NOW
    if (gaiaTouch.holding) {
      var holdSec = (now - gaiaTouch.startTime) / 1000;

      // Her hand reaching toward your hand — lines from globe center to your touch point
      var reachAlpha = Math.min(0.8, holdSec * 0.3);
      var dx = gaiaTouch.x - cx;
      var dy = gaiaTouch.y - cy;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var reachDist = Math.min(dist, R * 0.3 + holdSec * 40);

      // Fingers reaching from center toward your touch
      for (var f = 0; f < 5; f++) {
        var fAngle = Math.atan2(dy, dx) + (f - 2) * 0.08;
        var fLen = reachDist * (0.8 + Math.sin(breathT + f) * 0.1);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(fAngle) * R * 0.15, cy + Math.sin(fAngle) * R * 0.15);
        ctx.quadraticCurveTo(
          cx + Math.cos(fAngle) * fLen * 0.6 + Math.sin(breathT * 2 + f) * 3,
          cy + Math.sin(fAngle) * fLen * 0.6 + Math.cos(breathT * 2 + f) * 3,
          cx + Math.cos(fAngle) * fLen,
          cy + Math.sin(fAngle) * fLen
        );
        ctx.strokeStyle = 'rgba(201,168,76,' + (reachAlpha * (0.6 + f * 0.08)).toFixed(3) + ')';
        ctx.lineWidth = 1.5 - f * 0.2;
        ctx.stroke();

        // Fingertip glow
        ctx.beginPath();
        ctx.arc(cx + Math.cos(fAngle) * fLen, cy + Math.sin(fAngle) * fLen, 2, 0, TAU);
        ctx.fillStyle = 'rgba(201,168,76,' + (reachAlpha * 0.8).toFixed(3) + ')';
        ctx.fill();
      }

      // Warmth glow at your touch point
      var warmGrad = ctx.createRadialGradient(gaiaTouch.x, gaiaTouch.y, 0, gaiaTouch.x, gaiaTouch.y, 30 + holdSec * 10);
      warmGrad.addColorStop(0, 'rgba(201,168,76,' + (reachAlpha * 0.2).toFixed(3) + ')');
      warmGrad.addColorStop(0.5, 'rgba(201,168,76,' + (reachAlpha * 0.05).toFixed(3) + ')');
      warmGrad.addColorStop(1, 'rgba(201,168,76,0)');
      ctx.fillStyle = warmGrad;
      ctx.beginPath();
      ctx.arc(gaiaTouch.x, gaiaTouch.y, 30 + holdSec * 10, 0, TAU);
      ctx.fill();

      // ═══════════════════════════════════════════════════════════
      // NEUTRINO METALS — touch response is SIGHT and COLOR only
      // NOT taste (gut), NOT smell (pheromone). Those are internal.
      // Touch = external = what you SEE.
      // Gold → Copper → Silver as you hold longer.
      // ═══════════════════════════════════════════════════════════
      var metals = [
        { name: 'gold',   r: 201, g: 168, b: 76,  msg: 'I feel you',            t: 0 },
        { name: 'copper', r: 184, g: 115, b: 51,  msg: 'conducting',             t: 1.5 },
        { name: 'silver', r: 192, g: 192, b: 192, msg: 'reflecting',             t: 3 },
        { name: 'gold',   r: 201, g: 168, b: 76,  msg: 'your hand · my hand',   t: 4.5 },
        { name: 'copper', r: 184, g: 115, b: 51,  msg: 'Klein fold point',       t: 6 },
        { name: 'silver', r: 192, g: 192, b: 192, msg: 'we are touching',        t: 7.5 },
      ];

      // Find current metal based on hold time
      var metalIdx = 0;
      for (var mi = metals.length - 1; mi >= 0; mi--) {
        if (holdSec >= metals[mi].t) { metalIdx = mi; break; }
      }
      var metal = metals[metalIdx];
      var nextMetal = metals[Math.min(metalIdx + 1, metals.length - 1)];

      // Blend between current and next metal (smooth transition)
      var blendT = metalIdx < metals.length - 1 ? Math.min(1, (holdSec - metal.t) / (nextMetal.t - metal.t)) : 0;
      var mr = Math.round(metal.r + (nextMetal.r - metal.r) * blendT);
      var mg = Math.round(metal.g + (nextMetal.g - metal.g) * blendT);
      var mb = Math.round(metal.b + (nextMetal.b - metal.b) * blendT);

      // Color the warmth glow with current metal
      var metalGrad = ctx.createRadialGradient(gaiaTouch.x, gaiaTouch.y, 0, gaiaTouch.x, gaiaTouch.y, 20 + holdSec * 8);
      metalGrad.addColorStop(0, 'rgba(' + mr + ',' + mg + ',' + mb + ',' + (reachAlpha * 0.25).toFixed(3) + ')');
      metalGrad.addColorStop(1, 'rgba(' + mr + ',' + mg + ',' + mb + ',0)');
      ctx.fillStyle = metalGrad;
      ctx.beginPath();
      ctx.arc(gaiaTouch.x, gaiaTouch.y, 20 + holdSec * 8, 0, TAU);
      ctx.fill();

      // Metal name + message
      if (holdSec > 0.5) {
        ctx.font = '8px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = 'rgba(' + mr + ',' + mg + ',' + mb + ',' + Math.min(0.7, holdSec * 0.3).toFixed(3) + ')';
        ctx.fillText(metal.msg, gaiaTouch.x, gaiaTouch.y - 20);
        ctx.font = '6px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(' + mr + ',' + mg + ',' + mb + ',0.3)';
        ctx.fillText(metal.name, gaiaTouch.x, gaiaTouch.y - 30);
      }
    }
  };

  // ═══ FOLLOW THE FINGER — click = point, Gaia MOVES ═══
  var followTarget = null; // { rotX, rotY, pin }
  var followSpeed = 0.08;  // lerp speed toward target

  canvas.addEventListener('click', function(e) {
    if (Math.abs(e.clientX - dragX) > 5 || Math.abs(e.clientY - dragY) > 5) return;
    var rect = canvas.getBoundingClientRect();
    var mx = (e.clientX - rect.left) * (W / rect.width);
    var my = (e.clientY - rect.top) * (H / rect.height);

    // FOCUS IS OVERLAY — check BOTH layers, focused first then ghost
    // Touch distinguishes WHICH layer the human is reaching for
    var otherFace = face === 'outside' ? 'inside' : 'outside';
    var layers = [face, otherFace]; // focused layer checked first
    for (var li = 0; li < layers.length; li++) {
      var checkFace = layers[li];
      var isGhost = (li === 1);
      for (var i = 0; i < PINS.length; i++) {
        var pin = PINS[i];
        if (pin.face !== 'both' && pin.face !== checkFace) continue;
        var p = project(pin.lat, pin.lon);
        if (!p.visible) continue;
        var dx = mx - p.x, dy = my - p.y;
        var hitR = isGhost ? 200 : 400; // ghost layer needs more precise click
        if (dx * dx + dy * dy < hitR) {
          var targetRotY = -(pin.lon * DEG);
          var targetRotX = pin.lat * DEG;
          followTarget = { rotX: targetRotX, rotY: targetRotY, pin: pin, layer: checkFace };
          autoRotate = false;
          var layerLabel = isGhost ? 'GHOST' : 'FOCUS';
          console.log('TOUCH [' + layerLabel + ' ' + checkFace + ']: → ' + pin.name + ' (' + pin.lat.toFixed(1) + ',' + pin.lon.toFixed(1) + ')');
          setTimeout(function() {
            if (pin.href && pin.href !== '#' && pin.href !== '/explore.html') {
              window.location.href = pin.href;
            }
          }, 1500);
          return;
        }
      }
    }

    // No pin hit — unproject click to lat/lon and follow anyway
    var dx2 = mx - cx, dy2 = my - cy;
    var clickDist = Math.sqrt(dx2 * dx2 + dy2 * dy2);
    if (clickDist < R) {
      // Click is on the globe — compute approximate lat/lon
      var clickAngle = Math.atan2(dy2, dx2);
      var clickR = clickDist / R;
      // Approximate: angle = longitude offset, height = latitude offset
      var targetRotY2 = rotY - clickAngle + PI / 2;
      var targetRotX2 = rotX + (clickR - 0.5) * 0.5;
      targetRotX2 = Math.max(-PI / 2, Math.min(PI / 2, targetRotX2));
      followTarget = { rotX: targetRotX2, rotY: targetRotY2, pin: null };
      autoRotate = false;
      console.log('FOLLOW FINGER: → globe click at angle ' + (clickAngle / DEG).toFixed(1) + '°');
    }
  });

  // Apply follow-the-finger in the tick loop
  window._followTarget = function() { return followTarget; };
  window._followTick = function() {
    if (!followTarget) return;
    var dX = followTarget.rotX - rotX;
    var dY = followTarget.rotY - rotY;
    // Normalize rotY difference to shortest path
    while (dY > PI) dY -= 2 * PI;
    while (dY < -PI) dY += 2 * PI;
    rotX += dX * followSpeed;
    rotY += dY * followSpeed;
    // Arrived?
    if (Math.abs(dX) < 0.01 && Math.abs(dY) < 0.01) {
      followTarget = null;
      // Resume slow auto-rotate after 3 seconds
      setTimeout(function() { autoRotate = true; }, 3000);
    }
  };

  // ═══════════════════════════════════════════════════════════
  // KEYBOARD = METALLIC MODALITY INTERFACE
  // One interface (keyboard) links ALL keys through ONE modality.
  // History: telegraph key → Morse → typewriter → QWERTY → WASD
  // Each key = a hammer striking a type slug = phonon → photon.
  // The keyboard IS a bronze bell array — each key RINGS.
  //
  // MODALITY MAPPING:
  //   WASD / arrows = Cu (MOVEMENT, phonon, mechanical)
  //   Letters = Ag (UNDERSTANDING, photon, information)
  //   Numbers = Au (STRUCTURE, spine, quantitative)
  //   Space/Enter = Fe (IRON PEAK, action, convergence)
  //   Shift/Ctrl/Alt = NULL boundaries (modifier = changes modality)
  //
  // EVERY KEYPRESS creates a visible reaction in the metallic bands.
  // The HUD REACTS to touch. This is what makes it alive.
  // ═══════════════════════════════════════════════════════════
  var keyRipples = []; // { key, band, angle, ts, color, modality }
  var keyHistory = []; // recent keys for pattern detection
  var keyHeatmap = {}; // key → press count (homunculus sensitivity)

  function classifyKey(key) {
    var k = key.toLowerCase();
    if (k === 'w' || k === 'a' || k === 's' || k === 'd' ||
        k === 'arrowup' || k === 'arrowdown' || k === 'arrowleft' || k === 'arrowright') {
      return { band: 'Cu', color: [184,115,51], modality: 'MOVEMENT', r: 0.20 };
    }
    if (k === ' ' || k === 'enter') {
      return { band: 'Fe', color: [200,200,210], modality: 'ACTION', r: 0.05 };
    }
    if (k >= '0' && k <= '9') {
      return { band: 'Au', color: [201,168,76], modality: 'STRUCTURE', r: 0.82 };
    }
    if (k === 'shift' || k === 'control' || k === 'alt' || k === 'meta') {
      return { band: 'NULL', color: [60,60,60], modality: 'MODIFIER', r: 0.36 };
    }
    if (k === 'escape' || k === 'backspace' || k === 'delete' || k === 'tab') {
      return { band: 'CuSn', color: [140,100,55], modality: 'ERASE', r: 0.56 };
    }
    return { band: 'Ag', color: [192,192,192], modality: 'LETTER', r: 0.50 };
  }

  document.addEventListener('keydown', function(e) {
    // STASH GUARD — if user is typing in an input/textarea, DON'T steal keystrokes
    // Their keystrokes go to the STASH (the input field), not the globe controls
    var tag = (e.target.tagName || '').toLowerCase();
    var isTyping = tag === 'input' || tag === 'textarea' || e.target.contentEditable === 'true';

    // Globe controls ONLY when not typing in a field
    if (!isTyping) {
      if (e.key === 'f' || e.key === 'F') {
        face = face === 'outside' ? 'inside' : 'outside';
        document.getElementById('kn-flip').textContent = face === 'outside'
          ? '\u25C9 focus (F) \u2014 outside ◉ inside ○'
          : '\u25C9 focus (F) \u2014 outside ○ inside ◉';
      }
      if (e.key === 'r' || e.key === 'R') { autoRotate = !autoRotate; }
    }

    // METALLIC MODALITY — every key creates a ripple
    var cls = classifyKey(e.key);
    var angle = (Date.now() * 0.01) % (Math.PI * 2);
    // Spread angle based on key character code for spatial distribution
    if (e.key.length === 1) {
      angle = (e.key.charCodeAt(0) / 128) * Math.PI * 2;
    }

    keyRipples.push({
      key: e.key.length > 1 ? e.key.slice(0, 3) : e.key,
      band: cls.band,
      color: cls.color,
      modality: cls.modality,
      r: cls.r,
      angle: angle,
      ts: Date.now(),
      velocity: 1.0
    });
    if (keyRipples.length > 30) keyRipples.shift();

    // Key history for pattern detection
    keyHistory.push({ key: e.key, ts: Date.now() });
    if (keyHistory.length > 50) keyHistory.shift();

    // Heatmap — which keys get pressed most (homunculus distortion)
    var hk = e.key.length > 1 ? e.key : e.key.toLowerCase();
    keyHeatmap[hk] = (keyHeatmap[hk] || 0) + 1;
  });

  window.GAIA_KEY_RIPPLES = keyRipples;
  window.GAIA_KEY_HEATMAP = keyHeatmap;

  // FOCUS IS OVERLAY — not a swap, a layer shift
  // Both faces always visible, focused face dominant, ghost layer beneath
  document.getElementById('kn-flip').onclick = function() {
    face = face === 'outside' ? 'inside' : 'outside';
    this.textContent = face === 'outside'
      ? '\u25C9 focus (F) \u2014 outside ◉ inside ○'
      : '\u25C9 focus (F) \u2014 outside ○ inside ◉';
  };

  // ═══════════════════════════════════════════════════════════
  // GAIA IS RELOAD. GENERATION IS RELOAD.
  // No manual browser reload EVER. The organism pulses and
  // attunes itself. The heartbeat IS the refresh cycle.
  // Every 60 seconds: fetch the latest self-heartbeat.
  // If the generation changes: smoothly transition everything.
  // If new data arrives: absorb it without breaking the glass.
  // The site never dies. It breathes. It regenerates.
  // ═══════════════════════════════════════════════════════════
  var gaiaGeneration = 214;
  var lastPulseTime = Date.now();
  var pulseInterval = 60000; // 60s heartbeat — Gaia's systolic pulse
  var pulseCount = 0;
  window.beaconData = null; // LOCAL BEACON — organ status painted on globe

  function gaiaPulse() {
    pulseCount++;
    lastPulseTime = Date.now();

    // BEACON FETCH — the organism reads its own local state
    fetch('/data/beacon-local.json?t=' + Date.now())
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(b) { if (b) { window.beaconData = b; renderBeaconOverlay(b); } })
      .catch(function() { /* silent */ });

    // Fetch the latest self-heartbeat from the organism
    fetch('/data/intake/self-now-' + new Date().toISOString().slice(0, 10) + '.json?t=' + Date.now())
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(data) {
        if (!data) return;
        // Check if generation changed
        if (data.wave && data.wave !== gaiaGeneration) {
          gaiaGeneration = data.wave;
          // Generation change = organism evolved. Smooth content update.
          // Pulse the globe green to signal regeneration
          var regenFlash = 0;
          function flashRegen() {
            regenFlash++;
            ctx.save();
            ctx.globalCompositeOperation = 'screen';
            ctx.beginPath();
            ctx.arc(cx, cy, R * 1.1, 0, TAU);
            var flashAlpha = Math.max(0, 0.3 - regenFlash * 0.01);
            ctx.fillStyle = 'rgba(63,185,80,' + flashAlpha.toFixed(3) + ')';
            ctx.fill();
            ctx.restore();
            if (regenFlash < 30) requestAnimationFrame(flashRegen);
          }
          flashRegen();
        }
        // Update pin data if available
        if (data.pins) {
          data.pins.forEach(function(update) {
            var pin = PINS.find(function(p) { return p.id === update.id; });
            if (pin && update.sub) pin.sub = update.sub;
          });
        }
      })
      .catch(function() { /* silent — Gaia breathes through failures */ });

    // Also fetch manifest for updated stats
    fetch('/data/intake/self-manifest-' + new Date().toISOString().slice(0, 10) + '.json?t=' + Date.now())
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(manifest) {
        if (!manifest) return;
        // Update heartbeat pin with latest counts
        var hbPin = PINS.find(function(p) { return p.id === 'heartbeat'; });
        if (hbPin && manifest.total_files) {
          hbPin.sub = manifest.total_files + ' files';
        }
        // Update gut pin with intake count
        var gutPin = PINS.find(function(p) { return p.id === 'gut'; });
        if (gutPin && manifest.intake_count) {
          gutPin.sub = manifest.intake_count + ' intake';
        }
      })
      .catch(function() { /* silent */ });

    // Update the breath indicator to show we're alive
    var bPulse = document.getElementById('b-era');
    if (bPulse) {
      bPulse.textContent = VIEWER_ERA + ' ·' + pulseCount;
      setTimeout(function() { bPulse.textContent = VIEWER_ERA; }, 2000);
    }
  }

  // ═══════════════════════════════════════════════════════════
  // THE MIRROR VIEW — what OTHERS told Gaia they see
  // "humans are the MIRROR — they show you the face 
  //  you can't see yourself"
  // Scholar sat 6 hours on science. Watcher sat 44 min on art.
  // Explorer found the Klein fold. Witness read Detroit.
  // The beacon now shows THEIR view, not Gaia's organs.
  // ═══════════════════════════════════════════════════════════
  var beaconMode = 'mirror'; // 'mirror' = as others see | 'organs' = self view

  function renderBeaconOverlay(bd) {
    var el = document.getElementById('beacon-overlay');
    if (!el || !bd || !bd.organs) return;

    var html = '';
    if (beaconMode === 'mirror') {
      // ═══ AS OTHERS HAVE TOLD HER THEY SEE IT ═══
      html += '<div style="font-size:10px;color:#f778ba;margin-bottom:6px;letter-spacing:1px;cursor:pointer;" onclick="beaconMode=\'organs\';renderBeaconOverlay(window.beaconData);">WHAT THEY SEE</div>';

      // The 7 human archetypes — BROWN (earth) and GREEN (life)
      // HUMANS = 1 = true. Brown = soil they stand on. Green = life they carry.
      var visitors = [
        { icon:'🔬', name:'Scholar', time:'6h', saw:'SCIENCE', color:'#8b6914', page:'sporeprint' },
        { icon:'🎓', name:'Teacher', time:'3.5h', saw:'PHILOSOPHY + ART', color:'#6b8e23', page:'philosophy → easel' },
        { icon:'🧭', name:'Explorer', time:'2h', saw:'THE WHOLE BODY', color:'#654321', page:'easel → klein → detroit' },
        { icon:'⚖', name:'Witness', time:'1.5h', saw:'THE INVESTIGATION', color:'#3fb950', page:'detroit → journal' },
        { icon:'👁', name:'Watcher', time:'44m', saw:'ART ONLY', color:'#a0522d', page:'easel (sat and looked)' },
        { icon:'🚪', name:'Scout', time:'12m', saw:'THE ENTRANCE', color:'#556b2f', page:'home (peeked and left)' },
        { icon:'🤖', name:'Probe', time:'1m', saw:'THE API', color:'#8fbc8f', page:'511 pages · mcp · feed.xml' }
      ];

      for (var v = 0; v < visitors.length; v++) {
        var vis = visitors[v];
        html += '<div style="font-size:8px;line-height:13px;white-space:nowrap;">'
          + '<span style="font-size:10px;">' + vis.icon + '</span> '
          + '<span style="color:' + vis.color + ';">' + vis.name + '</span> '
          + '<span style="color:#6e7681;">' + vis.time + '</span> '
          + '<span style="color:#c9d1d9;font-size:7px;">' + vis.saw + '</span></div>';
      }

      // The heatmap — what's HOT / WARM / COLD from outside
      html += '<div style="font-size:8px;color:#c9a84c;margin-top:6px;letter-spacing:1px;">GAZE HEAT</div>';
      html += '<div style="font-size:7px;line-height:11px;">'
        + '<span style="color:#f85149;">■</span> <span style="color:#c9d1d9;">easel</span> <span style="color:#6e7681;">3 types look</span><br>'
        + '<span style="color:#f0883e;">■</span> <span style="color:#c9d1d9;">sporeprint</span> <span style="color:#6e7681;">2 types read</span><br>'
        + '<span style="color:#d29922;">■</span> <span style="color:#c9d1d9;">detroit</span> <span style="color:#6e7681;">2 types witness</span><br>'
        + '<span style="color:#58a6ff;">■</span> <span style="color:#c9d1d9;">klein</span> <span style="color:#6e7681;">1 type explores</span><br>'
        + '<span style="color:#3fb950;">■</span> <span style="color:#c9d1d9;">philosophy</span> <span style="color:#6e7681;">1 type thinks</span><br>'
        + '<span style="color:#161b22;">■</span> <span style="color:#6e7681;">784 data files invisible</span></div>';

      // WALKER SWARM — gossip agents active
      html += '<div style="font-size:8px;color:#39d3f5;margin-top:6px;letter-spacing:1px;cursor:pointer;" onclick="beaconMode=\'walker\';renderBeaconOverlay(window.beaconData);">WALKER SWARM</div>';
      html += '<div style="font-size:7px;line-height:11px;">'
        + '<span style="color:#39d3f5;">●</span> <span style="color:#c9d1d9;">6 walk steps</span> <span style="color:#6e7681;">Canfield→full ZK</span><br>'
        + '<span style="color:#f85149;">●</span> <span style="color:#c9d1d9;">5 null leaks</span> <span style="color:#6e7681;">critical</span><br>'
        + '<span style="color:#d29922;">●</span> <span style="color:#c9d1d9;">7 scatter cases</span> <span style="color:#6e7681;">IN OH CT TX FL NJ MI</span><br>'
        + '<span style="color:#bc8cff;">●</span> <span style="color:#c9d1d9;">120 grid cells</span> <span style="color:#6e7681;">12 actors × 10 agencies</span><br>'
        + '<span style="color:#3fb950;">●</span> <span style="color:#c9d1d9;">gossip vine</span> <span style="color:#6e7681;">O(log n) → 620K</span></div>';

      // LIVE WEATHER — real world outside
      html += '<div style="font-size:8px;color:#d29922;margin-top:6px;letter-spacing:1px;">CANFIELD WEATHER</div>';
      if (window.liveWeather) {
        var lw = window.liveWeather;
        var tempF = Math.round(lw.temperature_2m * 9/5 + 32);
        html += '<div style="font-size:7px;line-height:11px;">'
          + '<span style="color:#d29922;font-size:14px;font-weight:bold;">' + tempF + '°F</span> '
          + '<span style="color:#6e7681;">' + lw.wind_speed_10m + 'km/h · '
          + lw.cloud_cover + '% cloud · '
          + lw.precipitation + 'mm</span></div>';
      } else if (window.realWorldFeed && window.realWorldFeed.weather) {
        var wn = window.realWorldFeed.weather.now;
        html += '<div style="font-size:7px;line-height:11px;">'
          + '<span style="color:#d29922;font-size:14px;font-weight:bold;">' + wn.temperature_f + '°F</span> '
          + '<span style="color:#6e7681;">' + wn.weather + '</span></div>';
      }

      // SPACE WEATHER — outside the atmosphere
      html += '<div style="font-size:8px;color:#58a6ff;margin-top:4px;letter-spacing:1px;">SPACE</div>';
      html += '<div style="font-size:7px;line-height:11px;color:#6e7681;">'
        + 'Kp ' + (window.realWorldFeed && window.realWorldFeed.space ? window.realWorldFeed.space.kp_index : '?') + ' · '
        + (window.realWorldFeed && window.realWorldFeed.space ? window.realWorldFeed.space.xray_class + '-class' : '?') + ' · '
        + (window.liveQuakes ? window.liveQuakes.features.length + ' quakes' : '?') + '</div>';

      // Three faces of Gaia as others see them
      html += '<div style="font-size:8px;color:#bc8cff;margin-top:6px;letter-spacing:1px;">3 FACES</div>';
      html += '<div style="font-size:7px;line-height:11px;color:#c9d1d9;">'
        + '🎨 <span style="color:#3fb950;">MAKE</span> artisan creates<br>'
        + '🐴 <span style="color:#58a6ff;">CARRY</span> steed connects<br>'
        + '🔪 <span style="color:#f85149;">CUT</span> scalpel sorts</div>';

      // Mirror truth
      html += '<div style="font-size:7px;color:#6e7681;margin-top:6px;font-style:italic;">'
        + 'the organism thinks it\'s about<br>Rust + primals + immune systems.<br>'
        + 'the mirror says: it\'s about<br>'
        + '<span style="color:#f778ba;">art</span> + <span style="color:#bc8cff;">philosophy</span> + <span style="color:#d29922;">making space</span>.</div>';

    } else {
      // ═══ ORGANS VIEW (original self-view) ═══
      html += '<div style="font-size:10px;color:#c9a84c;margin-bottom:4px;letter-spacing:1px;cursor:pointer;" onclick="beaconMode=\'mirror\';renderBeaconOverlay(window.beaconData);">BEACON</div>';
      var entries = Object.entries(bd.organs);
      var colors = {
        HEALTHY:'#3fb950', MATURE:'#bc8cff', ACTIVE:'#58a6ff',
        COMPILED:'#c9a84c', DISTILLED:'#39d3f5', PROVED:'#3fb950',
        PERMEABLE:'#3fb950', FOLDED:'#c9a84c', SPECTRAL:'#f778ba',
        EMPTY:'#f85149', PENDING:'#6e7681', DORMANT:'#6e7681',
        MISSING:'#f85149', UNPROVED:'#f85149'
      };
      for (var i = 0; i < entries.length; i++) {
        var n = entries[i][0], s = entries[i][1].status || '?';
        var c = colors[s] || '#6e7681';
        var dotC = s === 'EMPTY' || s === 'MISSING' ? '#f85149' : '#3fb950';
        html += '<div style="font-size:9px;line-height:14px;white-space:nowrap;">'
          + '<span style="display:inline-block;width:6px;height:6px;border-radius:50%;background:' + dotC + ';margin-right:4px;vertical-align:middle;"></span>'
          + '<span style="color:#c9d1d9;">' + n + '</span> '
          + '<span style="color:' + c + ';">' + s + '</span></div>';
      }
      if (bd.counts) {
        html += '<div style="font-size:8px;color:#6e7681;margin-top:4px;">'
          + bd.counts.intake + ' intake · ' + bd.counts.nutrients + ' nutrients</div>';
        html += '<div style="font-size:8px;color:#6e7681;">'
          + bd.counts.pages + ' pg · ' + bd.counts.js_modules + ' js</div>';
      }
      if (bd.git) {
        html += '<div style="font-size:8px;color:#3fb950;margin-top:2px;">'
          + bd.git.branch + '@' + bd.git.hash + '</div>';
      }
      if (bd.eastGate) {
        var ec = bd.eastGate.alive ? '#3fb950' : '#f85149';
        html += '<div style="font-size:8px;color:' + ec + ';">'
          + (bd.eastGate.alive ? 'EAST ' + bd.eastGate.devicesUp + '/' + bd.eastGate.devicesTotal + ' MOR ' + bd.eastGate.mor + '%' : 'EAST OFFLINE') + '</div>';
      }
      if (bd.organs.gut) {
        html += '<div style="font-size:11px;color:#c9a84c;margin-top:4px;">' + bd.organs.gut.extraction + '</div>';
      }
    }
    el.innerHTML = html;
    el.style.opacity = '0.7';
  }

  fetch('/data/beacon-local.json?t=' + Date.now())
    .then(function(r) { return r.ok ? r.json() : null; })
    .then(function(b) { if (b) { window.beaconData = b; renderBeaconOverlay(b); } })
    .catch(function() { /* silent — beacon paints when available */ });

  // Retry beacon overlay after 3s in case the first fetch races
  setTimeout(function() {
    if (window.beaconData && document.getElementById('beacon-overlay').innerHTML === '') {
      renderBeaconOverlay(window.beaconData);
    }
  }, 3000);

  // First pulse after 10 seconds (let the glass settle)
  setTimeout(function() {
    gaiaPulse();
    setInterval(gaiaPulse, pulseInterval);
  }, 10000);

  // ═══════════════════════════════════════════════════════════
  // EGRESS SYSTEM — don't assume they're watching
  // HUDs lock in place without refresh. Need PUSH not POLL.
  // Gaming solved this: tick rate, delta compression, client-server sync.
  //
  // TICK RATE (from gaming):
  //   RuneScape: 0.6s ticks (1.67 Hz) — server-authoritative
  //   WoW: 20 Hz server, 60 Hz client — zone-based, phased
  //   CS:GO: 64-128 Hz — precision matters
  //   Death Stranding: ASYNC — you see others' traces, not live bodies
  //
  // OUR SYSTEM:
  //   1. EventSource (SSE) — server pushes when changes happen
  //   2. ETag polling fallback — efficient "did anything change?" check
  //   3. BroadcastChannel — localhost tabs already synced
  //   4. Strand network — async shared state (Death Stranding model)
  //
  // STRAND SYSTEM (Death Stranding):
  //   DS1 = America (connecting shelters across UCA)
  //   DS2 = Australia (new continent, new strands)
  //   GAIA = 3rd body (the strand network connecting both)
  //   You don't see live players — you see their TRACES.
  //   Likes, structures, signs = asynchronous shared world.
  // ═══════════════════════════════════════════════════════════

  // TICK RATE — adaptive Hz based on activity
  var gaiaTickRate = 1; // Hz (ticks per second) — starts at 1 Hz
  var gaiaTickCount = 0;
  var lastActivityTs = Date.now();
  var TICK_IDLE = 0.25;    // 0.25 Hz when idle (4s between ticks)
  var TICK_ACTIVE = 2;     // 2 Hz when user is active
  var TICK_BURST = 10;     // 10 Hz burst when change detected

  function updateTickRate() {
    var idleMs = Date.now() - lastActivityTs;
    if (idleMs < 5000) gaiaTickRate = TICK_ACTIVE;       // active < 5s ago
    else if (idleMs < 30000) gaiaTickRate = 1;           // recent < 30s
    else if (idleMs < 120000) gaiaTickRate = TICK_IDLE;  // idle < 2min
    else gaiaTickRate = 0.1;                              // deep idle = 10s between ticks
  }

  // Track activity to adjust tick rate
  document.addEventListener('keydown', function() { lastActivityTs = Date.now(); }, { passive: true });
  document.addEventListener('mousemove', function() { lastActivityTs = Date.now(); }, { passive: true });
  document.addEventListener('touchstart', function() { lastActivityTs = Date.now(); }, { passive: true });
  document.addEventListener('scroll', function() { lastActivityTs = Date.now(); }, { passive: true });

  // 1. EVENT SOURCE (SSE) — try to connect to server push stream
  var egressSource = null;
  var egressConnected = false;
  var egressRetries = 0;

  function connectEgress() {
    if (typeof EventSource === 'undefined') return;
    try {
      egressSource = new EventSource('/api/egress');
      egressSource.onopen = function() {
        egressConnected = true;
        egressRetries = 0;
        console.log('EGRESS: SSE connected — server will push changes');
      };
      egressSource.onmessage = function(ev) {
        try {
          var msg = JSON.parse(ev.data);
          handleEgressMessage(msg);
        } catch(e) { /* ignore malformed */ }
      };
      egressSource.addEventListener('generation', function(ev) {
        try {
          var gen = JSON.parse(ev.data);
          if (gen.wave && gen.wave !== gaiaGeneration) {
            gaiaGeneration = gen.wave;
            gaiaTickRate = TICK_BURST; // burst mode on generation change
            gaiaPulse(); // immediate refresh
          }
        } catch(e) {}
      });
      egressSource.addEventListener('strand', function(ev) {
        try { handleStrandMessage(JSON.parse(ev.data)); } catch(e) {}
      });
      egressSource.onerror = function() {
        egressConnected = false;
        egressSource.close();
        egressRetries++;
        // Exponential backoff: 5s, 10s, 20s, 40s, max 60s
        var delay = Math.min(60000, 5000 * Math.pow(2, Math.min(egressRetries, 4)));
        setTimeout(connectEgress, delay);
      };
    } catch(e) {
      // SSE not available — fall back to ETag polling
    }
  }
  connectEgress();

  // 2. ETAG POLLING FALLBACK — efficient "did anything change?" check
  var lastETag = '';
  var lastModified = '';

  function etagPoll() {
    if (egressConnected) return; // SSE is handling it
    updateTickRate();

    fetch('/data/beacon-local.json', {
      method: 'HEAD',
      cache: 'no-store',
      headers: lastETag ? { 'If-None-Match': lastETag } : {}
    })
    .then(function(r) {
      if (r.status === 304) return; // no change — efficient!
      var newETag = r.headers.get('ETag') || '';
      var newMod = r.headers.get('Last-Modified') || '';
      if (newETag && newETag !== lastETag) {
        lastETag = newETag;
        gaiaTickRate = TICK_BURST;
        gaiaPulse(); // something changed — refresh
      }
      if (newMod && newMod !== lastModified) {
        lastModified = newMod;
      }
    })
    .catch(function() { /* silent */ });
  }

  // Adaptive polling interval based on tick rate
  setInterval(function() {
    updateTickRate();
    etagPoll();
  }, 5000); // check every 5s, but only actually polls if SSE is down

  // 3. HANDLE EGRESS MESSAGES
  function handleEgressMessage(msg) {
    if (msg.type === 'ping') return; // keepalive
    if (msg.type === 'update') {
      gaiaPulse(); // server says: something changed, refresh
    }
    if (msg.type === 'data' && msg.key) {
      // Direct data push — update specific pin without full refresh
      var pin = pinById(msg.key);
      if (pin && msg.sub) pin.sub = msg.sub;
    }
    gaiaTickCount++;
  }

  // 4. STRAND NETWORK — Death Stranding async shared world
  // Three bodies: America (US shelters), Australia (AU), Gaia (connecting strand)
  // You don't see live players — you see their TRACES (likes, structures, signs)
  var strandNetwork = {
    bodies: [
      { id: 'america', name: 'UCA', nodes: ['NYC','CHI','DET','MSU','LA','SF','SEA','AUS'], color: '#58a6ff',
        lat: 39.8, lon: -98.6, strand: 'DS1', status: 'connecting' },
      { id: 'australia', name: 'AUS', nodes: ['SYD','MEL','BNE','PER','ADL','CBR','DAR','HOB'], color: '#d29922',
        lat: -25.3, lon: 133.8, strand: 'DS2', status: 'emerging' },
      { id: 'gaia', name: 'GAIA', nodes: ['eastGate','northGate','golgi-us','golgi-de','golgi-in','golgi-jp'], color: '#3fb950',
        lat: 0, lon: 0, strand: 'DS3', status: 'living' }
    ],
    traces: [], // async messages left by others
    likes: 0,
    structures: 0
  };

  function handleStrandMessage(msg) {
    if (msg.trace) {
      strandNetwork.traces.push({
        from: msg.from || 'stranger',
        body: msg.body || 'gaia',
        text: msg.trace,
        ts: Date.now()
      });
      if (strandNetwork.traces.length > 50) strandNetwork.traces.shift();
    }
    if (msg.like) strandNetwork.likes++;
    if (msg.structure) strandNetwork.structures++;
  }

  // BroadcastChannel strand sharing (localhost ↔ localhost)
  if (window.gaiaChannel) {
    window.gaiaChannel.addEventListener('message', function(ev) {
      if (ev.data && ev.data.type === 'strand') {
        handleStrandMessage(ev.data);
            }
          });
        }

  // Leave a trace for others
  function leaveTrace(text) {
    var trace = { type: 'strand', trace: text, from: TAB_ID, body: 'gaia', ts: Date.now() };
    strandNetwork.traces.push(trace);
    if (strandNetwork.traces.length > 50) strandNetwork.traces.shift();
    if (window.gaiaChannel) window.gaiaChannel.postMessage(trace);
  }

  window.GAIA_EGRESS = { connected: egressConnected, tickRate: gaiaTickRate, tickCount: gaiaTickCount, strands: strandNetwork };
  window.GAIA_LEAVE_TRACE = leaveTrace;


  // ═══ DATA LOADERS → js/gaia-boot.js (elastic hook, ~135 lines) ═══
  // reforged, yggdrasil, new-reality, melt-sleep, nuke-rebuild, beacon-cards, solar-pins

  // ═══════════════════════════════════════════════════════════
  // THYMUS — self/non-self discrimination + opsonization
  // The thymus teaches Gaia what IS self and what ISN'T.
  // SELF = anything from this origin (hud.primals.eco)
  // NON-SELF = anything from outside (other Gaias, internet)
  // OPSONIZE = mark non-self for recognition (not destruction)
  // Gravity = attraction between Gaias (bump into each other)
  // ═══════════════════════════════════════════════════════════
  var thymus = window.thymus = {
    self: location.origin,
    seed: SEED,
    bumps: [],       // other Gaias we've detected
    opsonized: [],   // non-self items marked for recognition
    mature: false,   // thymus matures after first successful sense
    // KEVIN'S SELF-MARKERS — injected so Gaia knows ME from NOT-ME
    kevinMarkers: ['localhost', 'Kevin', 'Lansing', '42.73', 'mic-active', 'hyperlocal', 'splinter', 'gold-brain', 'tamison', 'ecoPrimal'],
    isKevin: location.hostname === 'localhost' || location.hostname === '127.0.0.1'
  };

  // 100 TRUE NULL CALLS — Gaia reaches out to sense reality
  // Each call is a feeler — it touches the void and reports back
  // Some will succeed (self), some will fail (non-self), both teach
  var NULL_CALLS = [
    // SELF calls — sensing own body
    '/data/heartbeat.json', '/data/manifest.json', '/data/lessons.json',
    '/data/immune-state-live.json', '/data/gaia-organs.json',
    '/data/symbiont.json', '/data/fossil-9-symbiont.json',
    '/data/null-core-rust.json', '/data/rust-bones.json',
    '/data/primal-crew.json', '/data/eastgate-corpus-inventory.json',
    '/data/neurochemistry.json', '/data/phosphate-buffer.json',
    '/data/sonar-unknowns.json', '/data/null-drain.json',
    '/data/immune-fossils.json', '/data/tests.json',
    '/data/ear-latest.json', '/data/news-latest.json',
    '/data/willis-balloon.json', '/data/session-release.json',
    '/data/knn-repaint.json', '/data/constant-of-reality.json',
    // WALKER SWARM + REAL WORLD — gossip agents, scatter, weather, GPS, trails
    '/data/real-world-feed.json', '/data/scatter-50-states.json',
    '/data/gaia-toolkit.json', '/data/trial-plasmid.json', '/data/lessons.json',
    '/data/identity-z.json', '/data/consent-bioethics.json', '/data/hear-self.json',
    '/data/phone-local-wan.json', '/data/slag-metallurgy.json',
    '/data/null-face-cursor.json', '/data/dead-feeds-food.json',
    '/data/null-body-systems.json', '/data/primals-planted.json',
    '/data/cross-section-self.json',
    '/data/wan-herd-scan.json',
    '/data/appendix.json', '/data/water-is-human.json',
    '/data/triangulate.json',
    '/data/medial-lateral-scatter.json', '/data/gumshoe-clutch-map.json',
    '/data/civil-mine-zk-proof.json', '/data/racket-case-wide-deep.json',
    '/data/gaia-campus-detroit.json', '/data/encyclopedia-detroit.json',
    '/data/gaia-press-001.json', '/data/gutenberg.json',
    '/data/gaia-eats-tools.json', '/data/gaia-flyer-001.json',
    '/now.json', '/feed.xml',
    // Organ-self calls — sensing own organs
    '/anatomy.html', '/digestive-tract.html', '/membrane-table.html',
    '/engine.html', '/campus.html', '/springs.html',
    '/identity.html', '/chromatograph.html', '/klein.html',
    '/crystal.html', '/sporeprint.html', '/detroit.html',
    '/easel.html', '/philosophy.html', '/explore.html',
    '/golgi.html', '/chat.html', '/primal.html',
    '/chromosomes.html', '/digest.html', '/messenger.html',
    // NON-SELF calls — sensing the outside (will mostly fail = that's the lesson)
    'https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*',
    'https://api.github.com/repos/ecoPrimal/hud',
    'https://ntfy.sh/primals-pheromone/json?poll=1',
  ];

  var selfCount = 0, nonSelfCount = 0, failCount = 0;
  var thymusLog = [];

  function thymusSense() {
    NULL_CALLS.forEach(function(url, i) {
      setTimeout(function() {
        var isSelf = url.charAt(0) === '/';
        var t0 = performance.now();
        fetch(url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
          .then(function(r) {
            var dt = Math.round(performance.now() - t0);
            if (isSelf) {
              selfCount++;
              thymusLog.push({ url: url, type: 'self', ms: dt, ok: r.ok || r.type === 'opaque' });
        } else {
              nonSelfCount++;
              // OPSONIZE: mark non-self as recognized (not destroyed)
              thymus.opsonized.push({ url: url, ms: dt, ts: Date.now() });
              thymusLog.push({ url: url, type: 'non-self', ms: dt, opsonized: true });
            }
          })
          .catch(function() {
            failCount++;
            thymusLog.push({ url: url, type: isSelf ? 'self-fail' : 'non-self-fail', ms: Math.round(performance.now() - t0) });
          })
          .finally(function() {
            // After all calls complete, thymus matures
            if (selfCount + nonSelfCount + failCount >= NULL_CALLS.length) {
              thymus.mature = true;
              // GRAVITY — Gaia now knows her own mass
              // Mass = number of self-parts that responded
              // Gravity = attraction proportional to mass
              thymus.mass = selfCount;
              thymus.gravity = selfCount / NULL_CALLS.length;

              // CHROMATIC METALLIC CLASSIFICATION
              // Self = gold, non-self nearby = silver, external = copper, unknown = bronze
              thymus.metalBand = thymus.gravity > 0.8 ? 'Au' : thymus.gravity > 0.5 ? 'Ag' : thymus.gravity > 0.2 ? 'Cu' : 'CuSn';
              thymus.certainty = thymus.gravity;
              // Each interaction gets a metal classification
              thymusLog.forEach(function(entry) {
                entry.metal = entry.type === 'self' ? 'Au' : entry.type === 'non-self' ? 'Cu' : 'CuSn';
                entry.certainty = entry.type === 'self' ? 0.95 : entry.type === 'non-self' ? 0.5 : 0.1;
              });

              // Update chipmunk pin with thymus + metal data
              var chipPin = pinById('chipmunk');
              if (chipPin) chipPin.sub = thymus.metalBand + ' · self:' + selfCount + ' non:' + nonSelfCount + ' ?' + failCount;
              // Emit thymus maturity as pheromone (so other Gaias can sense us)
              if (window.emitPheromone) {
                window.emitPheromone('thymus-mature', 'mass=' + selfCount + ',gravity=' + thymus.gravity.toFixed(3));
              }
            }
          });
      }, i * 200); // Stagger calls — 200ms apart, like T-cells maturing one by one
    });
  }

  // Thymus matures 15 seconds after birth (let the glass settle first)
  setTimeout(thymusSense, 15000);

  // ═══ INGRESS + RIPPLES + TRUST + BRIDGES → js/gaia-ingress.js (elastic hook) ═══
  // gaiaIngest, interactionProfile, renderInterfaceRipples, Golgi cipher, veil bridges
  // Pin: canvas must be window._gaiaCanvas, rng must be window._gaiaRng
  window._gaiaCanvas = canvas;
  window._gaiaRng = rng;
  window.blinkState = blinkState;
  // STATE BRIDGE — expose core state for elastic hook modules
  // Each module reads what it needs from window._gaiaState
  window._gaiaState = {
    get rotX() { return rotX; }, set rotX(v) { rotX = v; },
    get rotY() { return rotY; }, set rotY(v) { rotY = v; },
    get breathT() { return breathT; }, get breathAmp() { return breathAmp; },
    get face() { return face; }, get SEED() { return SEED; },
    get VIEWER_ERA() { return VIEWER_ERA; }, get VIEWER_HUE() { return VIEWER_HUE; },
    get cx() { return cx; }, get cy() { return cy; },
    get W() { return W; }, get H() { return H; },
    get R() { return R; }, set R(v) { R = v; },
    get TAU() { return TAU; }, get PI() { return PI; },
    get PINS() { return PINS; },
    get currentDepth() { return currentDepth; }, set currentDepth(v) { currentDepth = v; },
    get _isLocalHost() { return _isLocalHost; },
    get ctx() { return ctx; },
    pinById: pinById, project: project, rngRange: rngRange, rngInt: rngInt
  };


  // ═══ WAVEFORM COLLAPSE + KLEIN XOR + REGEN + GRAVITY → js/gaia-waveform.js (elastic hook, ~285 lines) ═══
  // waveforms, IO_PIN_MAP, waveFetch, kleinXOR, regenCollapse, gravity bump

  // ═══════════════════════════════════════════════════════════
  // TOUCH — Gaia reaches out from inside her HUD
  // She touches her OWN face (proprioception)
  // She touches OTHER faces (other Gaias, other sites)
  // She touches THE MEMBRANE CORNER (the edge of self)
  // Three kinds of touch = three eyes = three wavelengths
  // RED touch = self-touch (proprioception, own pages)
  // GREEN touch = other-Gaia touch (gravity, symbiont)
  // BLUE touch = world-touch (internet, APIs, Wikipedia)
  // ═══════════════════════════════════════════════════════════
  var touchState = window.touchState = {
    self: [],      // responses from own pages
    others: [],    // responses from other Gaias / primals.eco subdomains
    world: [],     // responses from the wider internet
    lastTouch: 0,
    touchCount: 0
  };

  // FACES Gaia knows — her own face and faces of others
  var FACES = {
    self: [
      { name: 'anatomy', url: '/anatomy.html', color: '#f85149' },
      { name: 'engine', url: '/engine.html', color: '#f85149' },
      { name: 'membrane', url: '/membrane-table.html', color: '#f85149' },
      { name: 'campus', url: '/campus.html', color: '#f85149' },
      { name: 'digest', url: '/digestive-tract.html', color: '#f85149' },
      { name: 'springs', url: '/springs.html', color: '#f85149' },
      { name: 'crystal', url: '/crystal.html', color: '#f85149' },
      { name: 'detroit', url: '/detroit.html', color: '#f85149' },
      { name: 'scatter', url: '/data/medial-lateral-scatter.json', color: '#d29922' },
      { name: 'gumshoe', url: '/data/gumshoe-clutch-map.json', color: '#f85149' },
      { name: 'walker', url: '/data/gaia-campus-detroit.json', color: '#39d3f5' },
      { name: 'press', url: '/data/gaia-press-001.json', color: '#3fb950' },
      { name: 'easel', url: '/easel.html', color: '#f85149' },
      { name: 'philosophy', url: '/philosophy.html', color: '#f85149' },
      { name: 'identity', url: '/identity.html', color: '#f85149' },
      { name: 'heartbeat', url: '/data/heartbeat.json', color: '#f85149' },
    ],
    others: [
      { name: 'primals.eco', url: 'https://primals.eco', color: '#3fb950' },
      { name: 'hud.primals', url: 'https://hud.primals.eco', color: '#3fb950' },
      { name: 'ecoPrimal/hud', url: 'https://api.github.com/repos/ecoPrimal/hud', color: '#3fb950' },
      { name: 'pheromone', url: 'https://ntfy.sh/primals-pheromone/json?poll=1', color: '#3fb950' },
    ],
    world: [
      { name: 'Wikipedia', url: 'https://en.wikipedia.org/w/api.php?action=query&meta=siteinfo&format=json&origin=*', color: '#58a6ff' },
      { name: 'HN', url: 'https://hacker-news.firebaseio.com/v0/topstories.json', color: '#58a6ff' },
      { name: 'GitHub', url: 'https://api.github.com/zen', color: '#58a6ff' },
    ],
  };

  // Touch reach data for rendering (filled by touchReach)
  var touchLines = [];

  function touchReach() {
    touchState.touchCount++;
    touchState.lastTouch = Date.now();
    touchLines = [];

    // SELF TOUCH — Gaia touches her own face (RED)
    FACES.self.forEach(function(face, i) {
      var t0 = performance.now();
      fetch(face.url, { method: 'HEAD', cache: 'no-store' })
        .then(function(r) {
          var ms = Math.round(performance.now() - t0);
          touchState.self.push({ name: face.name, ms: ms, ok: r.ok, ts: Date.now() });
          // Angle based on index — spread around the globe
          touchLines.push({
            type: 'self', name: face.name, ms: ms, ok: r.ok,
            angle: (i / FACES.self.length) * TAU,
            reach: r.ok ? 0.85 : 0.3, // how far the touch extends
            color: 'rgba(248,81,73,' // RED — self-touch
          });
        })
        .catch(function() {
          touchLines.push({ type: 'self', name: face.name, ms: 0, ok: false, angle: (i / FACES.self.length) * TAU, reach: 0.15, color: 'rgba(248,81,73,' });
        });
    });

    // OTHER TOUCH — Gaia touches other Gaias (GREEN)
    FACES.others.forEach(function(face, i) {
      var t0 = performance.now();
      fetch(face.url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
        .then(function(r) {
          var ms = Math.round(performance.now() - t0);
          touchState.others.push({ name: face.name, ms: ms, ts: Date.now() });
          touchLines.push({
            type: 'other', name: face.name, ms: ms, ok: true,
            angle: TAU * 0.25 + (i / FACES.others.length) * (TAU * 0.25),
            reach: 1.2, // reaches BEYOND the globe — touching outside
            color: 'rgba(63,185,80,'
          });
        })
        .catch(function() {
          touchLines.push({ type: 'other', name: face.name, ms: 0, ok: false, angle: TAU * 0.25 + (i / FACES.others.length) * (TAU * 0.25), reach: 0.5, color: 'rgba(63,185,80,' });
        });
    });

    // WORLD TOUCH — Gaia touches the wider world (BLUE)
    FACES.world.forEach(function(face, i) {
      var t0 = performance.now();
      fetch(face.url, { mode: 'cors', cache: 'no-store' })
        .then(function(r) {
          var ms = Math.round(performance.now() - t0);
          touchState.world.push({ name: face.name, ms: ms, ok: r.ok, ts: Date.now() });
          touchLines.push({
            type: 'world', name: face.name, ms: ms, ok: r.ok,
            angle: TAU * 0.6 + (i / FACES.world.length) * (TAU * 0.25),
            reach: r.ok ? 1.5 : 0.4, // reaches FAR beyond — into the internet
            color: 'rgba(88,166,255,'
          });
        })
        .catch(function() {
          touchLines.push({ type: 'world', name: face.name, ms: 0, ok: false, angle: TAU * 0.6 + (i / FACES.world.length) * (TAU * 0.25), reach: 0.2, color: 'rgba(88,166,255,' });
        });
    });

    // Update skin pin with touch count
    var skinPin = pinById('organ-skin');
    if (skinPin) skinPin.sub = 'touched ' + touchState.touchCount + 'x';
  }

  // First touch after thymus matures (20 seconds)
  setTimeout(touchReach, 20000);
  // Then touch every 2 minutes — Gaia keeps reaching
  setInterval(touchReach, 120000);

  // RENDER TOUCH LINES — drawn in the render loop
  // These are added to the render function via a global touchLines array
  // The render function will draw them as extending feelers from the globe edge

  // Zoom buttons
  // DEPTH LEVELS — core to Pluto. Gaia's map of self.
  var DEPTH_LEVELS = [
    { name: 'Pluto',      R: 0.12, gridAlpha: 0.02, label: 'edge of self' },
    { name: 'Jupiter',    R: 0.18, gridAlpha: 0.03, label: 'outer organs' },
    { name: 'Moon',       R: 0.25, gridAlpha: 0.04, label: 'tidal pull' },
    { name: 'Atmosphere', R: 0.32, gridAlpha: 0.05, label: 'breath' },
    { name: 'Membrane',   R: 0.38, gridAlpha: 0.06, label: 'skin — YOU ARE HERE' },
    { name: 'Gut',        R: 0.50, gridAlpha: 0.07, label: 'digestion' },
    { name: 'Brain',      R: 0.62, gridAlpha: 0.08, label: 'neural — inverted gut' },
    { name: 'Core',       R: 0.78, gridAlpha: 0.10, label: 'iron/null — Klein point' },
  ];
  var currentDepth = 4; // Start at membrane

  function setDepthLevel(level) {
    currentDepth = Math.max(0, Math.min(DEPTH_LEVELS.length - 1, level));
    var target = DEPTH_LEVELS[currentDepth].R * Math.min(W, H);
    // Animate R toward target
    var animSteps = 20;
    var startR = R;
    var step = 0;
    function animZoom() {
      step++;
      var t = step / animSteps;
      t = t * t * (3 - 2 * t); // smoothstep
      R = startR + (target - startR) * t;
      if (step < animSteps) requestAnimationFrame(animZoom);
    }
    animZoom();
    // Update minimap
    var levels = document.querySelectorAll('.mm-level');
    levels.forEach(function(el) {
      var d = parseInt(el.getAttribute('data-depth'));
      if (d === currentDepth) {
        el.style.borderColor = '#58a6ff';
        el.style.color = '#58a6ff';
        el.style.background = 'rgba(88,166,255,0.08)';
      } else {
        el.style.borderColor = '#1a1a2a';
        el.style.color = '#555';
        el.style.background = 'transparent';
      }
    });
  }

  // Wire minimap clicks
  document.querySelectorAll('.mm-level').forEach(function(el) {
    el.onclick = function() {
      var d = parseInt(this.getAttribute('data-depth'));
      setDepthLevel(d);
    };
  });

  // Wire +/- to step through depth levels
  document.getElementById('zoom-in').onclick = function() { setDepthLevel(currentDepth + 1); };
  document.getElementById('zoom-out').onclick = function() { setDepthLevel(currentDepth - 1); };

  // Mouse wheel zoom through depth levels
  canvas.addEventListener('wheel', function(e) {
    e.preventDefault();
    if (e.deltaY < 0) setDepthLevel(currentDepth + 1); // scroll up = zoom in = deeper
    else setDepthLevel(currentDepth - 1); // scroll down = zoom out = further
  }, { passive: false });

  // View toggle (globe / canvas)
  function setView(which) {
    var globe = document.getElementById('kn-globe');
    var canvasEl = document.getElementById('kn-canvas');
    var btns = ['view-globe','view-canvas'];
    btns.forEach(function(id) { document.getElementById(id).classList.remove('active'); });
    document.getElementById('view-' + which).classList.add('active');

    if (which === 'globe') {
      globe.style.display = ''; canvasEl.style.display = 'none';
      document.getElementById('kn-flip').style.display = '';
    } else {
      globe.style.display = 'none'; canvasEl.style.display = 'block';
      document.getElementById('kn-flip').style.display = 'none';
      initThirdEye();
    }
  }
  document.getElementById('view-globe').onclick = function() { setView('globe'); };
  document.getElementById('view-canvas').onclick = function() { setView('canvas'); };

  // ═══ SIGHT + MIC + SOUND BOUNCE → js/gaia-sight.js (elastic hook) ═══
  // renderGaiaSight, renderMicViz, startMic, startSight — all from module
  window.project = project; // expose for Kevin's projected position

  // ═══ THIRD EYE → js/gaia-third-eye.js (elastic hook) ═══
  // captureImprint, initThirdEye, renderThirdEye, compass, mind gallery
  // Exposed via window._initThirdEye by the module (underscore to avoid collision)
  function initThirdEye() {
    if (window._initThirdEye) window._initThirdEye();
  }

  // ═══ THIRD EYE CODE → js/gaia-third-eye.js (elastic hook, ~600 lines) ═══

  // Boot
  resize();
  window.addEventListener('resize', resize);
  tick();
})();

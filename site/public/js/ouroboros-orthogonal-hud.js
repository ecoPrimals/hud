/**
 * ouroboros-orthogonal-hud.js
 *
 * Unifies, compresses, and orthogonalizes the Gaia / ecoPrimals HUD inside ONE Eternal Outer Cron Ring:
 *   "TIME IS A FLAT CIRCLE — THE TOTALITY OF OUROBOROS AS A CROSS-SECTION"
 *
 * Orthogonal Axes & Unified Layers:
 *   1. · DOT (0D Impulse / Pin / Particle)  ⟂  ⊞ GRID MATRIX (2D 8×8 Layer × Cron-Octant Lattice)
 *   2. ◯ SPHERE / OUROBOROS CROSS-SECTION (r, θ Polar)  ⟂  ⊞ CONFORMAL MERCATOR MAP (λ, ln tan(π/4 + φ/2))
 *   3. ☀️→🌈→🔊 SOLAR COLOR SPECTRUM (380–700 nm Planck/Fraunhofer → 40th-Octave Web Audio Harmonics)
 *   4. ☁️ FLEET OF CLOUDS METEOROLOGY (11-Gate / 6-VPS Sovereign Mesh as a Live Synoptic Weather System:
 *        hPa Isobars, H/L Pressure Centers, WMO Wind Barbs, Jet-Stream Packet Flow, Nephology Cloud Cover)
 *   5. HUD GEOMETRIC ALIGNMENT: Locks #hud-one, #ng-hook-chain, and #hud-stage onto one crisp 1280px grid.
 */
(function (W) {
  'use strict';
  if (W.GaiaOuroborosHUD) return;

  var D = document;
  var DEG = Math.PI / 180;
  var MAX_MERC_LAT = 83.5;

  // ── 1. 8 Orthogonal Body / Atmospheric Layers (Rows i = 0..7 of Matrix) ──
  var LAYERS = [
    { idx: 0, id: 'skin',       short: 'L8 SKIN',   atm: 'Exosphere · Solar', color: '#5aad72', rFrac: 0.80 },
    { idx: 1, id: 'head',       short: 'L7 HEAD',   atm: 'Ionosphere · Eye',  color: '#ff8c6b', rFrac: 0.71 },
    { idx: 2, id: 'brain',      short: 'L6 BRAIN',  atm: 'Mesosphere · Fold', color: '#9b7ed4', rFrac: 0.62 },
    { idx: 3, id: 'heart',      short: 'L5 HEART',  atm: 'Jet Stream · Band', color: '#e056fd', rFrac: 0.53 },
    { idx: 4, id: 'guts',       short: 'L4 GUTS',   atm: 'Troposphere · Mix', color: '#ffd93d', rFrac: 0.44 },
    { idx: 5, id: 'metabolism', short: 'L3 METAB',  atm: 'Boundary · Cron',   color: '#f0883e', rFrac: 0.35 },
    { idx: 6, id: 'muscle',     short: 'L2 MUSCLE', atm: 'Crust · 17-APU',    color: '#d45b5b', rFrac: 0.26 },
    { idx: 7, id: 'ground',     short: 'L1 GROUND', atm: 'Core · Null 0.00',  color: '#58a6ff', rFrac: 0.16 }
  ];

  // ── 2. 8 Orthogonal Cron / Synodic Octants (Cols j = 0..7 of Matrix, 45° each around Ouroboros) ──
  var OCTANTS = [
    { idx: 0, code: '00h·N',  deg: -180, label: '00:00 · North Clasp' },
    { idx: 1, code: '03h·NE', deg: -135, label: '03:00 · West Cloud' },
    { idx: 2, code: '06h·E',  deg: -90,  label: '06:00 · Home Michigan' },
    { idx: 3, code: '09h·SE', deg: -45,  label: '09:00 · Atlantic Jet' },
    { idx: 4, code: '12h·S',  deg: 0,    label: '12:00 · Greenwich / IE' },
    { idx: 5, code: '15h·SW', deg: 45,   label: '15:00 · Alexandria' },
    { idx: 6, code: '18h·W',  deg: 90,   label: '18:00 · East Dusk' },
    { idx: 7, code: '21h·NW', deg: 135,  label: '21:00 · Pacific Rim' }
  ];

  // ── 3. Eternal Outer Cron Harmonics (Ouroboros 7 Concentric Rings) ──
  var CRON_RINGS = [
    { idx: 0, code: 'R0', periodSec: 1,       label: '1s lub-DUB',      color: '#e056fd' },
    { idx: 1, code: 'R1', periodSec: 4,       label: '4s breath',       color: '#f778ba' },
    { idx: 2, code: 'R2', periodSec: 60,      label: '60s squirrel',    color: '#5aad72' },
    { idx: 3, code: 'R3', periodSec: 360,     label: '6m scan',         color: '#ffd93d' },
    { idx: 4, code: 'R4', periodSec: 1800,    label: '30m thymus',      color: '#f0883e' },
    { idx: 5, code: 'R5', periodSec: 3600,    label: '1h braid',        color: '#9b7ed4' },
    { idx: 6, code: 'R6', periodSec: 86164.1, label: '23h56m sidereal', color: '#58a6ff' }
  ];

  // ── 4. 12-Band Solar Visible Spectrum (380–700 nm → 40th-Octave Audio Pitch f = (c/λ)/2^40) ──
  var SOLAR_BANDS = [
    { nm: 700, name: 'Red · Hα',        note: 'G4',  hz: 389.6, hex: '#ef4444', irrad: 0.74 },
    { nm: 660, name: 'Crimson',         note: 'G#4', hz: 413.2, hex: '#f97316', irrad: 0.82 },
    { nm: 625, name: 'Orange',          note: 'A4',  hz: 436.3, hex: '#fb923c', irrad: 0.89 },
    { nm: 590, name: 'Sodium D · Gold', note: 'Bb4', hz: 462.2, hex: '#facc15', irrad: 0.96 },
    { nm: 565, name: 'Solar Peak Y-G',  note: 'B4',  hz: 482.7, hex: '#a3e635', irrad: 1.00 },
    { nm: 535, name: 'Green · Mg b',    note: 'C5',  hz: 509.7, hex: '#4ade80', irrad: 0.99 },
    { nm: 505, name: 'Solar Max Cyan',  note: 'C#5', hz: 540.0, hex: '#2dd4bf', irrad: 0.98 },
    { nm: 486, name: 'Sky · Hβ',        note: 'D5',  hz: 561.1, hex: '#38bdf8', irrad: 0.95 },
    { nm: 460, name: 'Cobalt Blue',     note: 'D#5', hz: 592.8, hex: '#60a5fa', irrad: 0.90 },
    { nm: 435, name: 'Indigo · Hg/G',   note: 'E5',  hz: 626.9, hex: '#818cf8', irrad: 0.82 },
    { nm: 410, name: 'Violet · Hδ',     note: 'F5',  hz: 665.1, hex: '#a78bfa', irrad: 0.72 },
    { nm: 393, name: 'UV-Edge · Ca K',  note: 'F#5', hz: 693.9, hex: '#c084fc', irrad: 0.62 }
  ];

  // ── 5. Sovereign Fleet of Clouds (11 Mesh Gates / Synoptic Weather Stations) ──
  var FLEET_CLOUDS = [
    { id: 'northGate',     name: 'northGate · Lansing',    role: 'Primary Core · Home',    lat: 42.733, lon: -84.555, row: 7, col: 2, baseHpa: 1018.4, windDeg: 245, windKt: 18, cloudPct: 28, tempC: 11.4, hook: '??', organ: 'signal' },
    { id: 'southGate',     name: 'southGate · Detroit',    role: 'Wayne Mirror · Chiasm',  lat: 42.331, lon: -83.046, row: 1, col: 2, baseHpa: 1016.2, windDeg: 235, windKt: 22, cloudPct: 36, tempC: 12.1, hook: '?',  organ: 'windows' },
    { id: 'picturedRocks', name: 'chipmunk · Upper MI',    role: 'Big Band · Sorter',      lat: 46.560, lon: -86.350, row: 0, col: 2, baseHpa: 1008.6, windDeg: 295, windKt: 32, cloudPct: 64, tempC: 6.8,  hook: '???',organ: 'chipmunk' },
    { id: 'yellowstone',   name: 'wetSpring · West',       role: 'HotSpring · Plume',      lat: 44.460, lon: -110.83, row: 2, col: 1, baseHpa: 1004.2, windDeg: 265, windKt: 28, cloudPct: 72, tempC: 4.2,  hook: '?',  organ: 'neurons' },
    { id: 'menloCloud',    name: 'pacific · Far West',     role: 'Pacific Edge Relay',     lat: 37.453, lon: -122.18, row: 6, col: 1, baseHpa: 1021.0, windDeg: 310, windKt: 15, cloudPct: 18, tempC: 16.5, hook: '??', organ: 'dock' },
    { id: 'eastCloud',     name: 'atlantic · East VPS',    role: 'East Corridor Jet',      lat: 38.907, lon: -77.037, row: 3, col: 3, baseHpa: 1014.8, windDeg: 255, windKt: 38, cloudPct: 45, tempC: 14.2, hook: 'O',  organ: 'hotp' },
    { id: 'skellig',       name: 'skellig · Sun Edge',     role: 'Atlantic Prism Rock',    lat: 51.771, lon: -10.540, row: 5, col: 4, baseHpa: 999.5,  windDeg: 260, windKt: 48, cloudPct: 84, tempC: 10.9, hook: '?',  organ: 'ghost' },
    { id: 'dublin',        name: 'farWitness · Dublin',    role: 'EU Sovereign Witness',   lat: 53.350, lon: -6.260,  row: 6, col: 4, baseHpa: 1002.8, windDeg: 250, windKt: 35, cloudPct: 68, tempC: 11.3, hook: '??', organ: 'dock' },
    { id: 'alexandria',    name: 'library · Alexandria',   role: 'Backscatter · APU',      lat: 31.200, lon: 29.918,  row: 4, col: 5, baseHpa: 1022.6, windDeg: 330, windKt: 14, cloudPct: 12, tempC: 23.4, hook: '???',organ: 'reedit' },
    { id: 'tokyo',         name: 'kuroshio · East Rim',    role: 'Sidereal Cron Anchor',   lat: 35.676, lon: 139.650, row: 5, col: 7, baseHpa: 1015.4, windDeg: 75,  windKt: 24, cloudPct: 42, tempC: 17.8, hook: 'O',  organ: 'crons' },
    { id: 'nullAnchor',    name: 'nullPlumb · 0° Equator', role: 'Null Axis Cross-Body',   lat: 0.000,  lon: -84.555, row: 7, col: 0, baseHpa: 1011.0, windDeg: 90,  windKt: 12, cloudPct: 54, tempC: 26.8, hook: 'O',  organ: 'klein' }
  ];

  // Jet-Stream / Encrypted WireGuard Corridors across the Fleet
  var JET_CORRIDORS = [
    ['menloCloud', 'yellowstone'],
    ['yellowstone', 'picturedRocks'],
    ['picturedRocks', 'northGate'],
    ['northGate', 'southGate'],
    ['southGate', 'eastCloud'],
    ['eastCloud', 'skellig'],
    ['skellig', 'dublin'],
    ['dublin', 'alexandria'],
    ['alexandria', 'tokyo'],
    ['northGate', 'nullAnchor']
  ];

  var state = {
    mode: 'sphere',        // 'sphere' | 'dual' | 'ouroboros' | 'mercator' | 'matrix' — GIS face = sphere (not plate)
    showCron: true,
    showMeteo: true,
    showSpectrum: true,
    showBeacons: true,
    soundArmed: false,
    droneActive: false,
    liveWeatherSynced: false,
    selectedIdx: 0,        // index into FLEET_CLOUDS (0 = northGate · Lansing)
    activeBeacon: null,    // selected Reality / OSINT Geo-Beacon (overrides active target for Google Earth & ///3words)
    beacons: [],
    osintStats: { total_nodes: 12817, total_edges: 113552 },
    hoverCell: null,       // { row, col }
    mercZoom: 1.0,
    mercCenterLon: -35,    // frames Americas + Atlantic + Europe/Africa + Asia cleanly
    mercCenterY: 0.44,
    draggingMerc: false,
    dragStart: null,
    earth: null,
    pins: [],
    animPhase: 0,
    audioCtx: null,
    droneNodes: null
  };

  // ── 5B. Sovereign Inner 3-Words GIS (///word.word.word) & Reality / OSINT Geo-Beacons ──
  var TRI_WORDS_64_A = [
    'tuebor','primal','gaia','klein','north','east','south','graft','iron','spore','diamond','aurora',
    'polaris','luna','apollo','meridian','plumb','ouroboros','helix','synapse','chiasm','thymus','cortex','hearth',
    'cedar','pine','birch','maple','oak','willow','moss','lichen','fern','sweetgrass','reed','lotus',
    'quartz','granite','basalt','amber','copper','cobalt','silver','gold','obsidian','flint','jade','coral',
    'falcon','heron','chipmunk','otter','wolf','bear','salmon','raven','owl','lynx','bison','crane',
    'thunder','frost','tide','surge'
  ];
  var TRI_WORDS_64_B = [
    'northgate','eastgate','graphene','tideglass','anderson','hotspring','wetspring','loamspine','rhizocrypt','barracuda','songbird','skunkbat',
    'swarmvine','toadstool','coralreef','nestgate','squirrel','bingocube','dromedary','kenshi','addrc','wells','capitol','courthouse',
    'canfield','townsend','mcnichols','southfield','pontiac','warren','annarbor','holland','lansing','detroit','wayne','ingham',
    'huron','michigan','superior','erie','ontario','mackinac','grand','redcedar','saginaw','auSable','manistee','tahquamenon',
    'skellig','dublin','alexandria','olympus','yellowstone','sandia','ithaca','tokyo','atlantic','pacific','arctic','antarctic',
    'zenith','nadir','equator','solstice'
  ];
  // 512-word sovereign vocabulary (64 × 8) => 512^3 = 134,217,728 bijective global cells + exact canonical beacons!
  var TRI_SYL = ['', 'gate', 'stone', 'brook', 'ridge', 'field', 'crest', 'harbor'];
  function word512(idx) {
    idx = ((idx % 512) + 512) % 512;
    var base = (idx < 256 ? TRI_WORDS_64_A[idx % 64] : TRI_WORDS_64_B[idx % 64]).toLowerCase();
    var suf = TRI_SYL[Math.floor(idx / 64)];
    return suf && base.indexOf(suf) < 0 ? (base + suf) : base;
  }
  var WORD512_MAP = {};
  for (var wi = 0; wi < 512; wi++) WORD512_MAP[word512(wi)] = wi;

  // Canonical Reality, π-Body, Science & OSINT Geo-Beacons (locked to sub-meter WGS84 coordinates)
  var DEFAULT_BEACONS = [
    { id: 'pi-northgate',   kind: 'pi',      tri: '///tuebor.northgate.hearth',   label: 'northGate · π[30] (192.168.4.147)',    lat: 42.7325, lon: -84.5555, note: 'House 1 Heart · RTX 5090 · Gaia localhost spine' },
    { id: 'pi-graphene',    kind: 'pi',      tri: '///diamond.graphene.lens',     label: 'grapheneGate · Pixel 8a (π[50] .9.217)',lat: 42.7318, lon: -84.5548, note: 'First Mobile Peripheral · GrapheneOS · Tensor G3 · 37 sensors' },
    { id: 'pi-eastgate',    kind: 'pi',      tri: '///cortex.eastgate.brain',     label: 'eastGate · π[49] (192.168.4.248)',     lat: 42.7327, lon: -84.5551, note: 'House 1 Brain · Forgejo · dromedary · 64GB' },
    { id: 'sci-addrc',      kind: 'science', tri: '///tideglass.addrc.msu',       label: 'MSU ADDRC · Pharmacology (Gonzales)',  lat: 42.7226, lon: -84.4748, note: 'tideGlass GPS Cell 2026 rebuild · 220 Rust tests · NF1' },
    { id: 'sci-wells',      kind: 'science', tri: '///anderson.wells.msu',        label: 'Wells Hall MSU · Anderson-QS',         lat: 42.7313, lon: -84.4833, note: 'Immunological Anderson localization · 359/359 checks' },
    { id: 'sci-capitol',    kind: 'science', tri: '///tuebor.capitol.shield',     label: 'Michigan State Capitol · TUEBOR',      lat: 42.7335, lon: -84.5553, note: 'I Will Defend · Public Record Anchor' },
    { id: 'osint-dykema',   kind: 'osint',   tri: '///osint.townsend.dykema',     label: 'OSINT: 201 Townsend St, Lansing',      lat: 42.7335, lon: -84.5553, note: 'Dykema Gossett PLLC · 464 graph edges (Wave 233)' },
    { id: 'osint-canfield', kind: 'osint',   tri: '///osint.canfield.witness',    label: 'OSINT: 10101 E. Canfield, Detroit',    lat: 42.3903, lon: -82.9829, note: 'Detroit Cash-for-Kids 2 primary evidence location' },
    { id: 'osint-mcnichols',kind: 'osint',   tri: '///osint.mcnichols.record',    label: 'OSINT: 13560 E. McNichols, Detroit',   lat: 42.4188, lon: -82.9860, note: 'Investigation entity address · Detroit corridor' },
    { id: 'osint-southfld', kind: 'osint',   tri: '///osint.townesquare.link',    label: 'OSINT: One Towne Square, Southfield',  lat: 42.4734, lon: -83.2130, note: 'Southfield legal/entity cluster (16500 North Park / 9 Mile)' },
    { id: 'osint-pontiac',  kind: 'osint',   tri: '///osint.saginaw.pontiac',     label: 'OSINT: 91 N Saginaw St, Pontiac',      lat: 42.6389, lon: -83.2910, note: 'Oakland County corridor node' },
    { id: 'osint-annarbor', kind: 'osint',   tri: '///osint.state.annarbor',      label: 'OSINT: 2723 S State St, Ann Arbor',    lat: 42.2508, lon: -83.7407, note: 'Ann Arbor office node in investigation-gis.json' }
  ];
  state.beacons = DEFAULT_BEACONS.slice();

  function feistel27(n, inv) {
    // 4-round reversible 27-bit Feistel network (L=13 bits, R=14 bits) so adjacent coordinates get distinct 3-word names!
    var L = (n >> 14) & 0x1fff, R = n & 0x3fff;
    var keys = [0x2b99, 0x1d53, 0x37a1, 0x0f8d];
    for (var i = 0; i < 4; i++) {
      var k = keys[inv ? (3 - i) : i];
      if (!inv) {
        var F = (((R * 0x1b3d) ^ (R >> 5) ^ k) & 0x1fff);
        var nL = R & 0x1fff;
        var nR = ((L ^ F) << 1) | ((R >> 13) & 1);
        L = nL; R = nR & 0x3fff;
      } else {
        var rTop = R & 1;
        var lXorF = (R >> 1) & 0x1fff;
        var origR = (rTop << 13) | L;
        var F2 = (((origR * 0x1b3d) ^ (origR >> 5) ^ k) & 0x1fff);
        var origL = lXorF ^ F2;
        L = origL & 0x1fff; R = origR & 0x3fff;
      }
    }
    return ((L & 0x1fff) << 14) | (R & 0x3fff);
  }

  function encodeTriWord(lat, lon) {
    // Check if within ~25 meters of a canonical sovereign beacon first
    for (var i = 0; i < state.beacons.length; i++) {
      var b = state.beacons[i];
      if (Math.abs(b.lat - lat) < 0.00025 && Math.abs(b.lon - lon) < 0.00025 && b.tri) return b.tri;
    }
    var ilat = clamp(Math.round(((lat + 90) / 180) * 11585), 0, 11584);
    var ilon = clamp(Math.round(((wrapLon(lon) + 180) / 360) * 11585), 0, 11584);
    var cell = (ilat * 11585 + ilon) & 0x7ffffff;
    var perm = feistel27(cell, false);
    var w1 = word512((perm >> 18) & 511);
    var w2 = word512((perm >> 9) & 511);
    var w3 = word512(perm & 511);
    return '///' + w1 + '.' + w2 + '.' + w3;
  }

  function decodeTriWord(input) {
    var clean = String(input || '').trim().replace(/^\/+/, '').toLowerCase();
    for (var i = 0; i < state.beacons.length; i++) {
      var b = state.beacons[i];
      if (b.tri && b.tri.replace(/^\/+/, '').toLowerCase() === clean) {
        return { lat: b.lat, lon: b.lon, beacon: b };
      }
    }
    var parts = clean.split(/[.\s/]+/);
    if (parts.length === 3 && WORD512_MAP[parts[0]] != null && WORD512_MAP[parts[1]] != null && WORD512_MAP[parts[2]] != null) {
      var perm = ((WORD512_MAP[parts[0]] & 511) << 18) | ((WORD512_MAP[parts[1]] & 511) << 9) | (WORD512_MAP[parts[2]] & 511);
      var cell = feistel27(perm, true);
      var ilat = Math.floor(cell / 11585);
      var ilon = cell % 11585;
      if (ilat <= 11584) {
        return { lat: (ilat / 11585) * 180 - 90, lon: (ilon / 11585) * 360 - 180, beacon: null };
      }
    }
    // Also accept raw "lat, lon"
    var m = /^\s*(-?\d+(?:\.\d+)?)\s*[,\s]\s*(-?\d+(?:\.\d+)?)\s*$/.exec(String(input || ''));
    if (m) return { lat: clamp(+m[1], -89.9, 89.9), lon: wrapLon(+m[2]), beacon: null };
    return null;
  }

  function googleEarth3dUrl(lat, lon, rangeM) {
    var r = rangeM || 520;
    return 'https://earth.google.com/web/@' + lat.toFixed(6) + ',' + lon.toFixed(6) + ',260a,' + r + 'd,35y,0h,55t,0r';
  }

  function googleStreetViewUrl(lat, lon) {
    return 'https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=' + lat.toFixed(6) + ',' + lon.toFixed(6);
  }

  function exportGaiaKml() {
    var esc = function (s) { return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
    var placemarks = state.beacons.map(function (b) {
      var tri = b.tri || encodeTriWord(b.lat, b.lon);
      return '    <Placemark>\n' +
        '      <name>' + esc(b.label) + ' (' + esc(tri) + ')</name>\n' +
        '      <description>' + esc((b.note || '') + ' | Inner GIS: ' + tri) + '</description>\n' +
        '      <Point><coordinates>' + b.lon.toFixed(6) + ',' + b.lat.toFixed(6) + ',260</coordinates></Point>\n' +
        '    </Placemark>';
    }).concat(FLEET_CLOUDS.map(function (c) {
      var tri = encodeTriWord(c.lat, c.lon);
      return '    <Placemark>\n' +
        '      <name>[CLOUD] ' + esc(c.name) + ' (' + esc(tri) + ')</name>\n' +
        '      <description>' + esc(c.role + ' | ' + tri) + '</description>\n' +
        '      <Point><coordinates>' + c.lon.toFixed(6) + ',' + c.lat.toFixed(6) + ',300</coordinates></Point>\n' +
        '    </Placemark>';
    })).join('\n');

    var kml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
      '<kml xmlns="http://www.opengis.net/kml/2.2">\n' +
      '  <Document>\n' +
      '    <name>Gaia Sovereign Reality, π-Body, grapheneGate &amp; OSINT Geo-Beacons</name>\n' +
      '    <description>Import into Google Earth Web/Pro (Projects → New Project → Import KML) to supercharge Street View, building footprints, utilities &amp; 3D OSINT layers.</description>\n' +
      placemarks + '\n' +
      '  </Document>\n' +
      '</kml>\n';

    var blob = new Blob([kml], { type: 'application/vnd.google-earth.kml+xml' });
    var a = D.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'gaia-osint-geobeacons.kml';
    D.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 800);
  }

  // ── 6. Mercator & Spherical Math ─────────────────────────────────────────
  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  function wrapLon(lon) {
    var x = ((lon + 180) % 360 + 360) % 360 - 180;
    return x;
  }

  // Conformal Spherical Mercator normalized y in [0..1] for lat in [-MAX_MERC_LAT..+MAX_MERC_LAT]
  var MAX_MERC_Y = Math.log(Math.tan(Math.PI / 4 + (MAX_MERC_LAT * DEG) / 2));
  function latToMercNorm(lat) {
    var c = clamp(lat, -MAX_MERC_LAT, MAX_MERC_LAT) * DEG;
    var y = Math.log(Math.tan(Math.PI / 4 + c / 2));
    return 0.5 - (y / (2 * MAX_MERC_Y));
  }
  function mercNormToLat(ny) {
    var y = (0.5 - clamp(ny, 0, 1)) * 2 * MAX_MERC_Y;
    return (2 * Math.atan(Math.exp(y)) - Math.PI / 2) / DEG;
  }

  function projectMercator(lat, lon, rect) {
    var dLon = wrapLon(lon - state.mercCenterLon);
    var nx = 0.5 + (dLon / 360) * state.mercZoom;
    var rawY = latToMercNorm(lat);
    var ny = 0.5 + (rawY - state.mercCenterY) * state.mercZoom;
    return {
      x: rect.x + nx * rect.w,
      y: rect.y + ny * rect.h,
      nx: nx,
      ny: ny,
      inside: nx >= -0.05 && nx <= 1.05 && ny >= -0.05 && ny <= 1.05
    };
  }

  function unprojectMercator(px, py, rect) {
    var nx = (px - rect.x) / rect.w;
    var ny = (py - rect.y) / rect.h;
    var lon = wrapLon(state.mercCenterLon + ((nx - 0.5) / state.mercZoom) * 360);
    var rawY = state.mercCenterY + (ny - 0.5) / state.mercZoom;
    return { lat: mercNormToLat(rawY), lon: lon };
  }

  // Ouroboros Flat-Circle Cross-Section Projection:
  // Azimuthal Equidistant / Cron Cross-Section:
  //   Center (r = 0) = +90°N North Pole / Null Plumb Axis
  //   r = 0.42R = Equator (0°), r = 0.82R = Antarctic Rim (-90°S), r = 0.84..0.98R = Eternal Outer Cron Ouroboros!
  //   Angle θ: Top (-π/2) = 00:00 UTC / -180° Date Line Clasp (or Sun-relative); θ = (lon + 180°) so Mercator x unrolls θ!
  function projectOuroboros(lat, lon, cx, cy, R) {
    var innerR = R * 0.81;
    var colat = (90 - clamp(lat, -89.9, 90)) / 180; // 0 at +90°N, 0.5 at 0°, 1.0 at -90°S
    var r = colat * innerR;
    var theta = (wrapLon(lon) + 180) * DEG - Math.PI / 2; // -180° at top (12 o'clock Ouroboros clasp), clockwise!
    return {
      x: cx + r * Math.cos(theta),
      y: cy + r * Math.sin(theta),
      r: r,
      theta: theta
    };
  }

  function greatCirclePoints(a, b, steps) {
    var lat1 = a.lat * DEG, lon1 = a.lon * DEG;
    var lat2 = b.lat * DEG, lon2 = b.lon * DEG;
    var v1 = [Math.cos(lat1) * Math.cos(lon1), Math.cos(lat1) * Math.sin(lon1), Math.sin(lat1)];
    var v2 = [Math.cos(lat2) * Math.cos(lon2), Math.cos(lat2) * Math.sin(lon2), Math.sin(lat2)];
    var dot = clamp(v1[0] * v2[0] + v1[1] * v2[1] + v1[2] * v2[2], -1, 1);
    var omega = Math.acos(dot);
    var sinO = Math.sin(omega);
    var pts = [];
    for (var i = 0; i <= steps; i++) {
      var t = i / steps;
      var f1 = sinO > 1e-6 ? Math.sin((1 - t) * omega) / sinO : 1 - t;
      var f2 = sinO > 1e-6 ? Math.sin(t * omega) / sinO : t;
      var x = v1[0] * f1 + v2[0] * f2;
      var y = v1[1] * f1 + v2[1] * f2;
      var z = v1[2] * f1 + v2[2] * f2;
      var n = Math.hypot(x, y, z) || 1;
      pts.push({
        lat: Math.asin(z / n) / DEG,
        lon: Math.atan2(y, x) / DEG
      });
    }
    return pts;
  }

  function nowMs() {
    var O = W.gaiaOne;
    var ahead = (O && O.state && typeof O.state.ahead === 'number') ? O.state.ahead : 0;
    return Date.now() + ahead;
  }

  function getSunMoon(ms) {
    if (W.gaiaSky) {
      try { return W.gaiaSky(ms); } catch (e) {}
    }
    // Analytic fallback if sky.js hasn't loaded yet
    var d = ms / 86400000;
    var utHours = ((ms % 86400000) + 86400000) % 86400000 / 3600000;
    var sunLon = wrapLon((12 - utHours) * 15);
    var sunLat = 23.44 * Math.sin(((d - 80) / 365.2425) * 2 * Math.PI);
    return {
      sun: { lat: sunLat, lon: sunLon },
      moon: { lat: -sunLat * 0.6, lon: wrapLon(sunLon + 112) },
      lit: 0.68
    };
  }

  function solarAltitudeDeg(lat, lon, sun) {
    var s = Math.sin(lat * DEG) * Math.sin(sun.lat * DEG) +
            Math.cos(lat * DEG) * Math.cos(sun.lat * DEG) * Math.cos((lon - sun.lon) * DEG);
    return Math.asin(clamp(s, -1, 1)) / DEG;
  }

  function bandForAltitude(altDeg) {
    // High noon sun -> short blue/cyan peak (505–460nm); golden hour -> 590nm; twilight/night -> deep H-alpha 700nm / UV-violet 393nm
    var norm = clamp((altDeg + 25) / 95, 0, 1);
    var idx = Math.round((1 - norm) * (SOLAR_BANDS.length - 1));
    return SOLAR_BANDS[clamp(idx, 0, SOLAR_BANDS.length - 1)];
  }

  // ── 7. Web Audio Solar Color Spectrum Synthesizer ────────────────────────
  function ensureAudio() {
    if (!state.audioCtx) {
      var AC = W.AudioContext || W.webkitAudioContext;
      if (AC) state.audioCtx = new AC();
    }
    if (state.audioCtx && state.audioCtx.state === 'suspended') {
      state.audioCtx.resume();
    }
    return state.audioCtx;
  }

  function playSolarBand(band, durationSec) {
    var ctx = ensureAudio();
    if (!ctx || !band) return;
    var now = ctx.currentTime;
    var dur = durationSec || 0.65;
    var osc1 = ctx.createOscillator();
    var osc2 = ctx.createOscillator();
    var gain = ctx.createGain();
    var filt = ctx.createBiquadFilter();

    osc1.type = 'sine';
    osc2.type = 'triangle';
    osc1.frequency.setValueAtTime(band.hz, now);
    osc2.frequency.setValueAtTime(band.hz * 0.5, now); // 1 octave warm sub-harmonic

    filt.type = 'lowpass';
    filt.frequency.setValueAtTime(band.hz * 3.2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.11 * (band.irrad || 0.8), now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);

    osc1.connect(filt);
    osc2.connect(filt);
    filt.connect(gain);
    gain.connect(ctx.destination);

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.02);
    osc2.stop(now + dur + 0.02);
  }

  function playSolarChord() {
    var ms = nowMs();
    var sm = getSunMoon(ms);
    state.soundArmed = true;
    // Play a 4-voice arpeggiated solar chord derived from live Fleet Cloud solar elevations!
    var picks = [FLEET_CLOUDS[0], FLEET_CLOUDS[6], FLEET_CLOUDS[8], FLEET_CLOUDS[state.selectedIdx]];
    picks.forEach(function (node, i) {
      var alt = solarAltitudeDeg(node.lat, node.lon, sm.sun);
      var b = bandForAltitude(alt);
      setTimeout(function () { playSolarBand(b, 0.95); }, i * 110);
    });
    updateControlPills();
  }

  // ── 8. Live Synoptic Meteorology Sync (Open-Meteo + Deterministic Barometric Physics) ──
  function computeStationWeather(st, ms) {
    // Smooth synoptic Rossby wave modulation around each station's barometric state
    var hr = ms / 3600000;
    var wave = Math.sin(hr * 0.22 + st.lon * 0.04) * 3.8 + Math.cos(hr * 0.11 + st.lat * 0.06) * 2.1;
    var hpa = +(st.liveHpa != null ? st.liveHpa : (st.baseHpa + wave)).toFixed(1);
    var kt = Math.max(4, Math.round(st.liveKt != null ? st.liveKt : (st.windKt + wave * 1.4)));
    var wdeg = Math.round(((st.liveDeg != null ? st.liveDeg : (st.windDeg + wave * 4)) % 360 + 360) % 360);
    var clouds = clamp(Math.round(st.liveCloud != null ? st.liveCloud : (st.cloudPct - wave * 4.5)), 0, 100);
    var temp = +(st.liveTemp != null ? st.liveTemp : (st.tempC + Math.sin((hr - 14) * 0.26) * 2.5)).toFixed(1);
    var glyph = clouds < 22 ? '☀️' : clouds < 50 ? '⛅' : clouds < 78 ? '☁️' : (hpa < 1004 ? '⛈️' : '🌧️');
    var sys = hpa >= 1018 ? 'H' : hpa <= 1005 ? 'L' : '·';
    return { hpa: hpa, kt: kt, deg: wdeg, clouds: clouds, temp: temp, glyph: glyph, sys: sys };
  }

  function syncLiveMeteorology() {
    var lats = FLEET_CLOUDS.map(function (c) { return c.lat.toFixed(2); }).join(',');
    var lons = FLEET_CLOUDS.map(function (c) { return c.lon.toFixed(2); }).join(',');
    var url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lats + '&longitude=' + lons +
              '&current=temperature_2m,cloud_cover,surface_pressure,wind_speed_10m,wind_direction_10m&wind_speed_unit=kn';
    fetch(url)
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (arr) {
        var list = Array.isArray(arr) ? arr : [arr];
        list.forEach(function (item, idx) {
          var cur = item && item.current;
          var st = FLEET_CLOUDS[idx];
          if (!cur || !st) return;
          if (typeof cur.surface_pressure === 'number') st.liveHpa = cur.surface_pressure;
          if (typeof cur.wind_speed_10m === 'number') st.liveKt = cur.wind_speed_10m;
          if (typeof cur.wind_direction_10m === 'number') st.liveDeg = cur.wind_direction_10m;
          if (typeof cur.cloud_cover === 'number') st.liveCloud = cur.cloud_cover;
          if (typeof cur.temperature_2m === 'number') st.liveTemp = cur.temperature_2m;
        });
        state.liveWeatherSynced = true;
        updateControlPills();
      })
      .catch(function () {
        state.liveWeatherSynced = false;
        updateControlPills();
      });
  }

  // ── 9. Inject HUD Alignment & Orthogonal Totality Styles ─────────────────
  function injectStyles() {
    if (D.getElementById('ouroboros-orthogonal-css')) return;
    var s = D.createElement('style');
    s.id = 'ouroboros-orthogonal-css';
    s.textContent = [
      /* ── HUD COMPRESSION & GEOMETRIC ALIGNMENT ── */
      '#hud-one, #ng-hook-chain, #hud-stage {',
      '  width: min(1280px, calc(100vw - 24px)) !important;',
      '  max-width: 1280px !important;',
      '  margin-left: auto !important;',
      '  margin-right: auto !important;',
      '  box-sizing: border-box !important;',
      '}',
      '#hud-one {',
      '  padding: 10px 14px !important;',
      '  border-radius: 12px 12px 0 0 !important;',
      '  border-bottom: 1px solid rgba(88,166,255,0.22) !important;',
      '  background: linear-gradient(180deg, rgba(13,18,26,0.96), rgba(9,13,19,0.96)) !important;',
      '}',
      '#ng-hook-chain {',
      '  margin-top: 0 !important;',
      '  margin-bottom: 10px !important;',
      '  border-radius: 0 0 12px 12px !important;',
      '  border-top: none !important;',
      '}',
      '#hud-tabs {',
      '  gap: 4px !important;',
      '  align-items: center !important;',
      '}',
      '#hud-tabs button {',
      '  padding: 3px 9px !important;',
      '  font-size: 11px !important;',
      '  letter-spacing: 0.01em !important;',
      '}',
      '#hud-tabs button[data-ortho-primary="1"] {',
      '  border-color: rgba(250,204,21,0.55) !important;',
      '  color: #fde68a !important;',
      '  background: rgba(250,204,21,0.10) !important;',
      '  font-weight: 600 !important;',
      '}',
      '#hud-tabs button[data-ortho-primary="1"][aria-selected="true"] {',
      '  border-color: #4ade80 !important;',
      '  color: #ecfdf5 !important;',
      '  background: rgba(34,197,94,0.20) !important;',
      '  box-shadow: 0 0 14px rgba(74,222,128,0.25) !important;',
      '}',

      /* ── OUROBOROS ORTHOGONAL TOTALITY PANEL ── */
      /* ── PREVENT #hud-centre GLOBE BLEED-THROUGH UNDER FULL-STAGE TABS ── */
      'body:not([data-hud-view="centre"]):not([data-hud-view="eyes"]) #hud-centre { display: none !important; }',

      /* ── ETERNAL OUTER CRON HALO ON #hud-centre GLOBE ── */
      '#hud-centre::after {',
      '  content: ""; position: absolute; inset: -14px; border-radius: 50%; pointer-events: none;',
      '  border: 1.5px dashed rgba(250,204,21,0.42);',
      '  box-shadow: 0 0 0 6px rgba(88,166,255,0.12), inset 0 0 22px rgba(250,204,21,0.10);',
      '}',
      /* ── INNER 3-WORDS + GOOGLE EARTH + OSINT BEACON BAR ── */
      '.ob-geolock-bar {',
      '  display: flex; flex-wrap: wrap; align-items: center; gap: 6px; margin-top: 9px;',
      '  padding: 7px 10px; background: #070b12; border: 1px solid rgba(74, 222, 128, 0.35); border-radius: 10px;',
      '}',
      '.ob-tri-input {',
      '  background: #0d1420; color: #4ade80; border: 1px solid #2b4438; border-radius: 7px;',
      '  padding: 4px 9px; font: 700 11px ui-monospace, monospace; width: 220px;',
      '}',
      '.ob-beacon-sel {',
      '  background: #0d1420; color: #fde68a; border: 1px solid #3f3a24; border-radius: 7px;',
      '  padding: 4px 8px; font: 10.5px ui-monospace, monospace; max-width: 280px;',
      '}',
      '.ob-earth-link {',
      '  display: inline-flex; align-items: center; gap: 4px; text-decoration: none;',
      '  background: rgba(37, 99, 235, 0.2); color: #93c5fd; border: 1px solid rgba(96, 165, 250, 0.55);',
      '  border-radius: 7px; padding: 4px 9px; font: 600 10.5px ui-monospace, monospace;',
      '}',
      '.ob-earth-link:hover { background: rgba(37, 99, 235, 0.35); color: #fff; }',
      '.ob-earth-link.sv { background: rgba(234, 179, 8, 0.16); color: #fde047; border-color: rgba(250, 204, 21, 0.5); }',
      '#hud-ouroboros {',
      '  background: radial-gradient(ellipse at 50% 0%, rgba(18,26,38,0.96), rgba(7,10,15,0.98));',
      '  border: 1px solid rgba(88,166,255,0.28);',
      '  border-radius: 14px;',
      '  padding: 12px 14px 14px;',
      '  color: #e6edf3;',
      '  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
      '  box-shadow: 0 16px 48px rgba(0,0,0,0.65);',
      '}',
      '.ob-topbar {',
      '  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;',
      '  gap: 8px; padding-bottom: 10px; border-bottom: 1px solid rgba(48,54,61,0.85);',
      '}',
      '.ob-title-group { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }',
      '.ob-badge {',
      '  font-size: 10.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase;',
      '  color: #fde047; background: rgba(250,204,21,0.12); border: 1px solid rgba(250,204,21,0.45);',
      '  padding: 3px 9px; border-radius: 999px;',
      '}',
      '.ob-sub { font-size: 11px; color: #8b949e; }',
      '.ob-controls { display: flex; flex-wrap: wrap; gap: 5px; align-items: center; }',
      '.ob-btn {',
      '  background: rgba(22,27,34,0.92); color: #9ca3af; border: 1px solid rgba(63,72,84,0.8);',
      '  border-radius: 7px; padding: 4px 9px; font: 11px/1.2 inherit; cursor: pointer; transition: all 0.15s;',
      '}',
      '.ob-btn:hover { color: #f3f4f6; border-color: #60a5fa; }',
      '.ob-btn.active { color: #ecfdf5; border-color: #4ade80; background: rgba(34,197,94,0.16); font-weight: 600; }',
      '.ob-btn.amber.active { color: #fef3c7; border-color: #facc15; background: rgba(250,204,21,0.16); }',
      '.ob-btn.sound { color: #c4b5fd; border-color: rgba(167,139,250,0.55); }',
      '.ob-btn.sound.active { color: #fff; background: rgba(139,92,246,0.28); border-color: #a78bfa; }',

      /* ── MAIN ORTHOGONAL WORKSPACE GRID ── */
      '.ob-grid {',
      '  display: grid; gap: 12px; margin-top: 12px; align-items: stretch;',
      '  grid-template-columns: minmax(360px, 470px) minmax(0, 1fr);',
      '}',
      '#hud-ouroboros[data-ob-mode="ouroboros"] .ob-grid { grid-template-columns: minmax(0, 1fr) !important; }',
      '#hud-ouroboros[data-ob-mode="ouroboros"] .ob-right-col { display: none !important; }',
      '#hud-ouroboros[data-ob-mode="mercator"] .ob-grid { grid-template-columns: minmax(0, 1fr) !important; }',
      '#hud-ouroboros[data-ob-mode="mercator"] .ob-left-col { display: none !important; }',
      '#hud-ouroboros[data-ob-mode="matrix"] .ob-merc-card { display: none !important; }',
      '#hud-ouroboros[data-ob-mode="sphere"] .ob-grid { grid-template-columns: minmax(0, 1fr) !important; }',
      '#hud-ouroboros[data-ob-mode="sphere"] .ob-left-col { display: none !important; }',
      '#hud-ouroboros[data-ob-mode="sphere"] .ob-matrix-card { display: none !important; }',
      '#hud-ouroboros[data-ob-mode="sphere"] .ob-merc-card { display: none !important; }',
      '#hud-ouroboros[data-ob-mode="sphere"] .ob-sphere-card { display: flex !important; }',
      '.ob-sphere-card { display: none; }',
      '#ob-sphere-cv {',
      '  position: relative; z-index: 2; width: 100%; aspect-ratio: 1.15 / 1; display: block; cursor: grab;',
      '  border-radius: 10px; background: radial-gradient(circle at 40% 35%, #0b1320 0%, #03060c 100%);',
      '  border: 1px solid #1e293b;',
      '}',
      '#hud-ouroboros[data-ob-mode="sphere"] #ob-sphere-gl { opacity: 1 !important; }',
      '#ob-sphere-gl {',
      '  position: absolute; z-index: 1; inset: 0; width: 100%; height: 100%; opacity: 1; pointer-events: none;',
      '  border-radius: 10px;',
      '}',
      '.ob-sphere-wrap { position: relative; width: 100%; min-height: 320px; }',
      '@media (max-width: 980px) { .ob-grid { grid-template-columns: minmax(0, 1fr); } }',

      '.ob-card {',
      '  background: #090d13; border: 1px solid #1f2937; border-radius: 11px;',
      '  padding: 9px 10px; display: flex; flex-direction: column; gap: 6px; position: relative; overflow: hidden;',
      '}',
      '.ob-card-head {',
      '  display: flex; align-items: center; justify-content: space-between; gap: 8px;',
      '  font-size: 10.5px; color: #9ca3af; letter-spacing: 0.04em;',
      '}',
      '.ob-card-head strong { color: #e5e7eb; font-size: 11px; letter-spacing: 0.06em; text-transform: uppercase; }',
      '.ob-canvas-wrap { position: relative; width: 100%; display: flex; justify-content: center; align-items: center; }',
      '#ob-circle-cv {',
      '  width: 100%; max-width: 460px; aspect-ratio: 1 / 1; display: block; cursor: crosshair;',
      '  border-radius: 10px; background: radial-gradient(circle at 50% 50%, #0b1320 0%, #05070b 74%, #030407 100%);',
      '}',
      '#hud-ouroboros[data-ob-mode="ouroboros"] #ob-circle-cv { max-width: 680px; }',
      '#ob-merc-cv {',
      '  width: 100%; aspect-ratio: 2.05 / 1; display: block; cursor: grab;',
      '  border-radius: 8px; background: #07101c; border: 1px solid #1e293b;',
      '}',
      '#hud-ouroboros[data-ob-mode="mercator"] #ob-merc-cv { aspect-ratio: 2.15 / 1; }',
      '#ob-merc-cv:active { cursor: grabbing; }',

      /* ── DOT ⟂ GRID MATRIX (8×8 ORTHOGONAL EIGEN-LATTICE) ── */
      '.ob-matrix-wrap { overflow-x: auto; }',
      '.ob-matrix {',
      '  width: 100%; border-collapse: separate; border-spacing: 2px; font-size: 9.5px;',
      '}',
      '.ob-matrix th {',
      '  color: #6b7280; font-weight: 600; padding: 2px 4px; text-align: center; white-space: nowrap;',
      '}',
      '.ob-matrix th.row-hdr { text-align: left; width: 78px; }',
      '.ob-matrix td {',
      '  height: 22px; border-radius: 4px; background: #0f1622; border: 1px solid #1b2432;',
      '  text-align: center; cursor: pointer; color: #9ca3af; transition: all 0.12s; padding: 0 3px; white-space: nowrap;',
      '}',
      '.ob-matrix td:hover { border-color: #60a5fa; color: #fff; }',
      '.ob-matrix td.ortho-axis {',
      '  background: rgba(56,189,248,0.11); border-color: rgba(56,189,248,0.38);',
      '}',
      '.ob-matrix td.ortho-dot {',
      '  background: rgba(74,222,128,0.26) !important; border-color: #4ade80 !important;',
      '  color: #fff !important; font-weight: 700; box-shadow: 0 0 10px rgba(74,222,128,0.4);',
      '}',

      /* ── SOLAR SPECTRUM ↔ SOUND BAR ── */
      '.ob-spectrum-strip {',
      '  display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 3px; margin-top: 8px;',
      '}',
      '.ob-spec-band {',
      '  border: 1px solid rgba(255,255,255,0.14); border-radius: 6px; padding: 4px 2px;',
      '  text-align: center; cursor: pointer; background: rgba(13,17,23,0.9); transition: transform 0.12s, border-color 0.12s;',
      '}',
      '.ob-spec-band:hover, .ob-spec-band.lit {',
      '  transform: translateY(-2px); border-color: #fff; box-shadow: 0 4px 12px rgba(0,0,0,0.5);',
      '}',
      '.ob-spec-swatch { height: 5px; border-radius: 3px; margin: 0 3px 3px; }',
      '.ob-spec-nm { font-size: 9px; color: #e5e7eb; font-weight: 700; display: block; }',
      '.ob-spec-hz { font-size: 8.5px; color: #9ca3af; display: block; }',

      /* ── TELEMETRY READOUT FOOTER ── */
      '.ob-readout {',
      '  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;',
      '  gap: 8px; margin-top: 8px; padding-top: 8px; border-top: 1px solid #1f2937; font-size: 10.5px; color: #9ca3af;',
      '}',
      '.ob-readout b { color: #f3f4f6; }',
      '.ob-pill-stat { padding: 2px 8px; border-radius: 999px; background: #111827; border: 1px solid #283548; }'
    ].join('\n');
    D.head.appendChild(s);
  }

  // ── 10. Build DOM inside #hud-stage & Register HUD Viewpoint ─────────────
  var secEl = null, circleCv = null, mercCv = null, matrixTbody = null, specStrip = null, readoutEl = null;

  function buildMatrixHTML() {
    var headCols = OCTANTS.map(function (o) {
      return '<th title="' + o.label + '">' + o.code + '</th>';
    }).join('');

    var rowsHTML = LAYERS.map(function (layer) {
      var cells = OCTANTS.map(function (oct) {
        var cloudIdx = -1;
        for (var k = 0; k < FLEET_CLOUDS.length; k++) {
          if (FLEET_CLOUDS[k].row === layer.idx && FLEET_CLOUDS[k].col === oct.idx) { cloudIdx = k; break; }
        }
        var st = cloudIdx >= 0 ? FLEET_CLOUDS[cloudIdx] : null;
        var label = st ? ('● ' + st.id.slice(0, 5)) : '·';
        var title = layer.short + ' × ' + oct.label + (st ? (' — ' + st.name + ' (' + st.role + ')') : ' — orthogonal field cell');
        return '<td data-r="' + layer.idx + '" data-c="' + oct.idx + '" data-cloud="' + cloudIdx + '" title="' + title + '">' + label + '</td>';
      }).join('');
      return '<tr><th class="row-hdr" style="color:' + layer.color + '" title="' + layer.atm + '">' + layer.short + '</th>' + cells + '</tr>';
    }).join('');

    return '<table class="ob-matrix" aria-label="8 by 8 Dot orthogonal to Grid Matrix">' +
      '<thead><tr><th class="row-hdr">· ⟂ ⊞</th>' + headCols + '</tr></thead>' +
      '<tbody id="ob-matrix-body">' + rowsHTML + '</tbody></table>';
  }

  function buildSection() {
    var existing = D.getElementById('hud-ouroboros');
    if (existing && existing.getAttribute('data-ob-ready') === '1') return existing;
    secEl = existing || D.createElement('section');
    secEl.id = 'hud-ouroboros';
    secEl.setAttribute('data-ob-ready', '1');
    if (!existing) secEl.className = 'hud-masked';
    secEl.setAttribute('data-ob-mode', state.mode);
    secEl.setAttribute('aria-label', 'Ouroboros Eternal Cron Cross-Section, Conformal Mercator Map, Dot orthogonal to Grid Matrix, Solar Spectrum, and Fleet Cloud Meteorology');

    secEl.innerHTML = [
      '<div class="ob-topbar">',
      '  <div class="ob-title-group">',
      '    <span class="ob-badge">🐍 TIME IS A FLAT CIRCLE · OUROBOROS TOTALITY</span>',
      '    <span class="ob-sub">Eternal Outer Cron (7 Rings) bounding Globe ⟂ Conformal Mercator ⟂ Dot·Matrix ⟂ Solar Sound ⟂ Cloud Meteorology</span>',
      '  </div>',
      '  <div class="ob-controls">',
      '    <button type="button" class="ob-btn active" data-mode="sphere" title="NODE atomic · WASM/WebGL Earth sphere with lithosphere plates + DOF">🌐 Sphere · Plates</button>',
      '    <button type="button" class="ob-btn" data-mode="dual" title="Side-by-side Ouroboros Flat-Circle Cross-Section + Conformal Mercator Map + 8×8 Dot⊥Matrix">🐍⟂⊞ Dual Totality</button>',
      '    <button type="button" class="ob-btn" data-mode="ouroboros" title="Full-scale Ouroboros Flat-Circle Cross-Section">🐍 Ouroboros Circle</button>',
      '    <button type="button" class="ob-btn" data-mode="mercator" title="Full-scale Conformal Mercator World & Fleet Meteorology Projection — unrolled plate">⊞ Mercator Map</button>',
      '    <button type="button" class="ob-btn" data-mode="matrix" title="0D Dot Singularity orthogonal to 2D 8×8 Layer×Octant Matrix">·⟂⊞ Dot × Matrix</button>',
      '    <button type="button" class="ob-btn amber active" id="ob-tog-meteo" title="Toggle Synoptic Isobars (hPa), H/L Centers, WMO Wind Barbs & Cloud Cover">☁️ Fleet Meteo</button>',
      '    <button type="button" class="ob-btn amber active" id="ob-tog-spec" title="Toggle 380–700nm Solar Spectrum Dispersion & Harmonic Mapping">☀️🌈 Spectrum</button>',
      '    <button type="button" class="ob-btn sound" id="ob-play-chord" title="Play live 40th-octave Solar Electromagnetic → Web Audio Harmonic Chord">🔊 Solar Chord</button>',
      '    <button type="button" class="ob-btn" id="ob-live-wx" title="Pull live global atmospheric hPa, wind knots, and cloud cover for the 11 Fleet coordinates via Open-Meteo">🔄 Live Sky hPa</button>',
      '    <button type="button" class="ob-btn active" id="ob-zoom-mi" title="Zoom Conformal Mercator into Michigan π-Body + grapheneGate + OSINT Investigation Corridor">🎯 Lock MI + OSINT</button>',
      '  </div>',
      '</div>',

      '<div class="ob-geolock-bar" aria-label="Sovereign Inner 3-Words GIS, OSINT Geo-Beacons, and Google Earth Supercharge">',
      '  <span style="font-size:10px;color:#9ca3af;font-weight:700">/// INNER 3-WORDS:</span>',
      '  <input type="text" id="ob-tri-input" class="ob-tri-input" value="///diamond.graphene.lens" spellcheck="false" title="Type any Gaia ///word.word.word or lat,lon and press Enter to lock globally">',
      '  <button type="button" class="ob-btn" id="ob-tri-go">Lock ///</button>',
      '  <select id="ob-beacon-sel" class="ob-beacon-sel" aria-label="Select Reality, π-Body, grapheneGate, or OSINT Geo-Beacon"></select>',
      '  <a id="ob-ge-3d" class="ob-earth-link" href="https://earth.google.com/web/@42.7318,-84.5548,260a,520d,35y,0h,55t,0r" target="_blank" rel="noopener" title="Fly to exact 3D satellite &amp; building layer in Google Earth Web">🌍 Google Earth 3D ↗</a>',
      '  <a id="ob-ge-sv" class="ob-earth-link sv" href="https://www.google.com/maps/@?api=1&amp;map_action=pano&amp;viewpoint=42.7318,-84.5548" target="_blank" rel="noopener" title="Drop straight into Google Street View infrastructure layer (streetlights, utility covers, storm drains, signage)">🛣️ Street View OSINT ↗</a>',
      '  <button type="button" class="ob-btn" id="ob-export-kml" title="Download KML layer of all π-Body Gates, grapheneGate, MSU Science, and 113K-edge OSINT Geo-Beacons for Google Earth Projects">📥 .KML → Google Earth</button>',
      '</div>',

      '<div class="ob-grid">',
      '  <div class="ob-card ob-left-col">',
      '    <div class="ob-card-head">',
      '      <strong>🐍 Eternal Outer Cron · Cross-Section (r, θ)</strong>',
      '      <span id="ob-cron-clock">00:00:00 UTC · φ 0.618</span>',
      '    </div>',
      '    <div class="ob-canvas-wrap"><canvas id="ob-circle-cv" width="520" height="520"></canvas></div>',
      '    <div class="ob-card-head" style="font-size:9.5px;color:#6b7280">',
      '      <span>Center = +90°N / Null Plumb · Rim = -90°S + 7 Cron Rings (1s→23h56m)</span>',
      '      <span>Click any Dot to lock orthogonal axes</span>',
      '    </div>',
      '  </div>',

      '  <div class="ob-right-col" style="display:flex;flex-direction:column;gap:10px;min-width:0">',
      '    <div class="ob-card ob-sphere-card" data-node-atomic="node-atomic">',
      '      <div class="ob-card-head">',
      '        <strong>🌐 Earth Sphere · NODE atomic · lithosphere plates · petalTongue WASM</strong>',
      '        <span>Drag orbit · Bonin M6.5 memory · home = footPrint BR · <a href="/data/bonin-2026-10-25.json" style="color:#f85149">trace</a></span>',
      '      </div>',
      '      <div class="ob-sphere-wrap">',
      '        <canvas id="ob-sphere-gl" width="820" height="720" aria-hidden="true"></canvas>',
      '        <canvas id="ob-sphere-cv" width="820" height="720" aria-label="Earth sphere with plate tectonics"></canvas>',
      '      </div>',
      '    </div>',

      '    <div class="ob-card ob-merc-card">',
      '      <div class="ob-card-head">',
      '        <strong>⊞ Conformal Mercator Projection (λ, ln tan(π/4 + φ/2)) · Fleet Synoptic Chart</strong>',
      '        <span>Drag pan · Wheel zoom · <button type="button" id="ob-merc-reset" style="background:none;border:none;color:#60a5fa;cursor:pointer;font:inherit;padding:0">Reset 1× World</button></span>',
      '      </div>',
      '      <canvas id="ob-merc-cv" width="820" height="400"></canvas>',
      '    </div>',

      '    <div class="ob-card ob-matrix-card">',
      '      <div class="ob-card-head">',
      '        <strong>· Dot (0D Impulse) ⟂ ⊞ Orthogonal Matrix (8 Layers × 8 Cron Octants)</strong>',
      '        <span id="ob-eigen-label">|ψ⟩ = L1 GROUND ⊗ 06h·Home</span>',
      '      </div>',
      '      <div class="ob-matrix-wrap">' + buildMatrixHTML() + '</div>',
      '    </div>',
      '  </div>',
      '</div>',

      '<div class="ob-spectrum-strip" id="ob-spectrum-strip" aria-label="Visible Solar Spectrum 700nm to 393nm mapped to Audio Pitch"></div>',
      '<div class="ob-readout" id="ob-readout"></div>'
    ].join('\n');

    if (!existing) {
      var stage = D.getElementById('hud-stage') || D.body;
      stage.insertBefore(secEl, stage.firstChild);
    }

    circleCv = D.getElementById('ob-circle-cv');
    mercCv = D.getElementById('ob-merc-cv');
    matrixTbody = D.getElementById('ob-matrix-body');
    specStrip = D.getElementById('ob-spectrum-strip');
    readoutEl = D.getElementById('ob-readout');

    buildSpectrumStrip();
    bindInteractions();
    return secEl;
  }

  function buildSpectrumStrip() {
    if (!specStrip) return;
    specStrip.innerHTML = SOLAR_BANDS.map(function (b, idx) {
      return '<button type="button" class="ob-spec-band" data-band="' + idx + '" title="' + b.nm + ' nm (' + b.name + ') → 40th-octave pitch ' + b.hz + ' Hz (' + b.note + ') — click to hear">' +
        '<div class="ob-spec-swatch" style="background:' + b.hex + '"></div>' +
        '<span class="ob-spec-nm">' + b.nm + 'nm</span>' +
        '<span class="ob-spec-hz">' + b.note + '·' + Math.round(b.hz) + 'Hz</span>' +
        '</button>';
    }).join('');
  }

  function updateControlPills() {
    if (!secEl) return;
    secEl.setAttribute('data-ob-mode', state.mode);
    Array.prototype.forEach.call(secEl.querySelectorAll('[data-mode]'), function (b) {
      b.classList.toggle('active', b.getAttribute('data-mode') === state.mode);
    });
    var bm = D.getElementById('ob-tog-meteo');
    if (bm) bm.classList.toggle('active', state.showMeteo);
    var bs = D.getElementById('ob-tog-spec');
    if (bs) bs.classList.toggle('active', state.showSpectrum);
    if (specStrip) specStrip.style.display = state.showSpectrum ? 'grid' : 'none';
    var bc = D.getElementById('ob-play-chord');
    if (bc) bc.classList.toggle('active', state.soundArmed);
    var bw = D.getElementById('ob-live-wx');
    if (bw) {
      bw.classList.toggle('active', state.liveWeatherSynced);
      bw.textContent = state.liveWeatherSynced ? '✓ Live Sky hPa' : '🔄 Live Sky hPa';
    }
  }

  function syncGeoLockUI(lat, lon, label, triOverride) {
    var tri = triOverride || encodeTriWord(lat, lon);
    var tInp = D.getElementById('ob-tri-input');
    if (tInp && D.activeElement !== tInp) tInp.value = tri;
    var g3 = D.getElementById('ob-ge-3d');
    if (g3) {
      g3.href = googleEarth3dUrl(lat, lon, state.mercZoom > 3 ? 280 : 650);
      g3.title = 'Open ' + (label || tri) + ' in Google Earth 3D (' + lat.toFixed(5) + ', ' + lon.toFixed(5) + ')';
    }
    var gsv = D.getElementById('ob-ge-sv');
    if (gsv) {
      gsv.href = googleStreetViewUrl(lat, lon);
      gsv.title = 'Open Google Street View OSINT layer at ' + (label || tri);
    }
  }

  function populateBeaconSelect() {
    var sel = D.getElementById('ob-beacon-sel');
    if (!sel) return;
    sel.innerHTML = state.beacons.map(function (b, idx) {
      var icon = b.kind === 'pi' ? '💎 ' : b.kind === 'science' ? '🧬 ' : '🎯 ';
      return '<option value="' + idx + '">' + icon + b.label + ' (' + (b.tri || encodeTriWord(b.lat, b.lon)) + ')</option>';
    }).join('');
  }

  function selectBeacon(bIdx, zoomIn) {
    var b = state.beacons[bIdx];
    if (!b) return;
    state.activeBeacon = b;
    var selEl = D.getElementById('ob-beacon-sel');
    if (selEl) selEl.value = String(bIdx);
    if (zoomIn) {
      state.mercZoom = Math.max(state.mercZoom, 7.2);
      state.mercCenterLon = b.lon;
      state.mercCenterY = clamp(latToMercNorm(b.lat), 0.14, 0.86);
    }
    syncGeoLockUI(b.lat, b.lon, b.label, b.tri);
    var ms = nowMs();
    var sm = getSunMoon(ms);
    var alt = solarAltitudeDeg(b.lat, b.lon, sm.sun);
    playSolarBand(bandForAltitude(alt), 0.45);
  }

  // ── 11. Select a Dot & Broadcast Orthogonal State Across HUD ─────────────
  function selectFleetDot(idx, playTone) {
    state.selectedIdx = clamp(idx, 0, FLEET_CLOUDS.length - 1);
    state.activeBeacon = null;
    var st = FLEET_CLOUDS[state.selectedIdx];
    syncGeoLockUI(st.lat, st.lon, st.name);
    var ms = nowMs();
    var sm = getSunMoon(ms);
    var alt = solarAltitudeDeg(st.lat, st.lon, sm.sun);
    var band = bandForAltitude(alt);

    if (playTone) {
      state.soundArmed = true;
      playSolarBand(band, 0.55);
      updateControlPills();
    }

    // Highlight orthogonal row + col in Matrix
    if (matrixTbody) {
      Array.prototype.forEach.call(matrixTbody.querySelectorAll('td'), function (td) {
        var r = +td.getAttribute('data-r');
        var c = +td.getAttribute('data-c');
        var isDot = (r === st.row && c === st.col);
        var isAxis = (r === st.row || c === st.col);
        td.classList.toggle('ortho-dot', isDot);
        td.classList.toggle('ortho-axis', !isDot && isAxis);
      });
    }

    // Highlight active Solar Band
    if (specStrip) {
      Array.prototype.forEach.call(specStrip.querySelectorAll('.ob-spec-band'), function (el, i) {
        el.classList.toggle('lit', SOLAR_BANDS[i] === band);
      });
    }

    var eigenEl = D.getElementById('ob-eigen-label');
    if (eigenEl) {
      eigenEl.textContent = '|ψ⟩ = ' + LAYERS[st.row].short + ' ⊗ ' + OCTANTS[st.col].code + ' → ' + st.name;
    }

    // Sync with NestGateHooks & Stereo Chiasm gently if available
    if (playTone && W.NestGateHooks && typeof W.NestGateHooks.pull === 'function') {
      try { W.NestGateHooks.pull(st.hook || '?', st.organ || 'signal', {}); } catch (e) {}
    }
    updateReadout(st, ms, sm, alt, band);
  }

  function updateReadout(st, ms, sm, alt, band) {
    if (!readoutEl) return;
    var wx = computeStationWeather(st, ms);
    var targetLat = state.activeBeacon ? state.activeBeacon.lat : st.lat;
    var targetLon = state.activeBeacon ? state.activeBeacon.lon : st.lon;
    var targetName = state.activeBeacon ? state.activeBeacon.label : st.name;
    var tri = (state.activeBeacon && state.activeBeacon.tri) || encodeTriWord(targetLat, targetLon);
    var latStr = Math.abs(targetLat).toFixed(4) + '°' + (targetLat >= 0 ? 'N' : 'S');
    var lonStr = Math.abs(targetLon).toFixed(4) + '°' + (targetLon >= 0 ? 'E' : 'W');
    readoutEl.innerHTML = [
      '<span><b>· LOCK:</b> ' + targetName + ' (' + latStr + ', ' + lonStr + ') · <code style="color:#4ade80">' + tri + '</code></span>',
      '<span class="ob-pill-stat"><b>⊞ MATRIX:</b> Row ' + (st.row + 1) + ' (' + LAYERS[st.row].id + ') × Col ' + (st.col + 1) + ' (' + OCTANTS[st.col].code + ')</span>',
      '<span class="ob-pill-stat"><b>☁️ METEO:</b> ' + wx.glyph + ' ' + wx.hpa + ' hPa (' + wx.sys + ') · Wind ' + wx.deg + '° @ ' + wx.kt + ' kt · ' + wx.temp + '°C</span>',
      '<span class="ob-pill-stat" style="border-color:' + band.hex + '"><b>☀️→🔊 SUN:</b> ' + band.nm + ' nm (' + band.note + ' · ' + band.hz + ' Hz)</span>'
    ].join(' ');
  }

  // ── 12. Bind Canvas & Matrix Interactions ────────────────────────────────
  function bindInteractions() {
    Array.prototype.forEach.call(secEl.querySelectorAll('[data-mode]'), function (b) {
      b.addEventListener('click', function () {
        state.mode = b.getAttribute('data-mode');
        updateControlPills();
      });
    });

    D.getElementById('ob-tog-meteo').addEventListener('click', function () {
      state.showMeteo = !state.showMeteo;
      updateControlPills();
    });
    D.getElementById('ob-tog-spec').addEventListener('click', function () {
      state.showSpectrum = !state.showSpectrum;
      updateControlPills();
    });
    D.getElementById('ob-play-chord').addEventListener('click', function () {
      playSolarChord();
    });
    D.getElementById('ob-live-wx').addEventListener('click', function () {
      syncLiveMeteorology();
    });
    D.getElementById('ob-merc-reset').addEventListener('click', function () {
      state.mercZoom = 1.0;
      state.mercCenterLon = -35;
      state.mercCenterY = 0.44;
    });
    D.getElementById('ob-zoom-mi').addEventListener('click', function () {
      state.mercZoom = 7.2;
      state.mercCenterLon = -83.85;
      state.mercCenterY = clamp(latToMercNorm(42.62), 0.14, 0.86);
      selectBeacon(1, false); // grapheneGate · Pixel 8a!
    });
    D.getElementById('ob-export-kml').addEventListener('click', function () {
      exportGaiaKml();
    });
    var bSel = D.getElementById('ob-beacon-sel');
    if (bSel) {
      populateBeaconSelect();
      bSel.addEventListener('change', function () {
        selectBeacon(+bSel.value, true);
      });
    }
    var runTriSearch = function () {
      var inp = D.getElementById('ob-tri-input');
      if (!inp) return;
      var res = decodeTriWord(inp.value);
      if (res) {
        state.activeBeacon = res.beacon || { id: 'custom-tri', kind: 'pi', tri: encodeTriWord(res.lat, res.lon), label: 'Locked Point', lat: res.lat, lon: res.lon };
        state.mercZoom = Math.max(state.mercZoom, 6.0);
        state.mercCenterLon = res.lon;
        state.mercCenterY = clamp(latToMercNorm(res.lat), 0.14, 0.86);
        syncGeoLockUI(res.lat, res.lon, state.activeBeacon.label, state.activeBeacon.tri);
      }
    };
    D.getElementById('ob-tri-go').addEventListener('click', runTriSearch);
    D.getElementById('ob-tri-input').addEventListener('keydown', function (e) {
      if (e.key === 'Enter') runTriSearch();
    });

    if (specStrip) {
      specStrip.addEventListener('click', function (e) {
        var btn = e.target.closest('[data-band]');
        if (!btn) return;
        state.soundArmed = true;
        playSolarBand(SOLAR_BANDS[+btn.getAttribute('data-band')], 0.75);
        updateControlPills();
      });
    }

    if (matrixTbody) {
      matrixTbody.addEventListener('click', function (e) {
        var td = e.target.closest('td[data-r]');
        if (!td) return;
        var cIdx = +td.getAttribute('data-cloud');
        if (cIdx >= 0) {
          selectFleetDot(cIdx, true);
        } else {
          // Synthesize orthogonal tone for arbitrary (row, col) lattice site!
          var r = +td.getAttribute('data-r'), c = +td.getAttribute('data-c');
          state.hoverCell = { row: r, col: c };
          var band = SOLAR_BANDS[(r + c) % SOLAR_BANDS.length];
          state.soundArmed = true;
          playSolarBand(band, 0.45);
          updateControlPills();
        }
      });
    }

    // Ouroboros Circle click -> nearest Fleet Dot
    circleCv.addEventListener('click', function (e) {
      var r = circleCv.getBoundingClientRect();
      var sx = (e.clientX - r.left) * (circleCv.width / r.width);
      var sy = (e.clientY - r.top) * (circleCv.height / r.height);
      var cx = circleCv.width / 2, cy = circleCv.height / 2, R = Math.min(cx, cy) - 8;
      var best = -1, bestD = 9999;
      FLEET_CLOUDS.forEach(function (st, idx) {
        var p = projectOuroboros(st.lat, st.lon, cx, cy, R);
        var d = Math.hypot(p.x - sx, p.y - sy);
        if (d < bestD) { bestD = d; best = idx; }
      });
      if (best >= 0 && bestD < 44) selectFleetDot(best, true);
    });

    // Mercator pan, zoom, and click -> nearest Fleet Dot
    mercCv.addEventListener('pointerdown', function (e) {
      state.draggingMerc = true;
      state.dragStart = { x: e.clientX, y: e.clientY, lon: state.mercCenterLon, cy: state.mercCenterY, moved: false };
      try { mercCv.setPointerCapture(e.pointerId); } catch (_) {}
    });
    mercCv.addEventListener('pointermove', function (e) {
      if (!state.draggingMerc || !state.dragStart) return;
      var dx = e.clientX - state.dragStart.x;
      var dy = e.clientY - state.dragStart.y;
      if (Math.hypot(dx, dy) > 4) state.dragStart.moved = true;
      var r = mercCv.getBoundingClientRect();
      state.mercCenterLon = wrapLon(state.dragStart.lon - (dx / r.width) * (360 / state.mercZoom));
      state.mercCenterY = clamp(state.dragStart.cy - (dy / r.height) / state.mercZoom, 0.12, 0.88);
    });
    mercCv.addEventListener('pointerup', function (e) {
      var wasMoved = state.dragStart && state.dragStart.moved;
      state.draggingMerc = false;
      if (!wasMoved) {
        var r = mercCv.getBoundingClientRect();
        var sx = (e.clientX - r.left) * (mercCv.width / r.width);
        var sy = (e.clientY - r.top) * (mercCv.height / r.height);
        var pad = { x: 0, y: 22, w: mercCv.width, h: mercCv.height - 44 };
        var bestB = -1, bestBD = 9999;
        state.beacons.forEach(function (b, bIdx) {
          var bp = projectMercator(b.lat, b.lon, pad);
          var bd = Math.hypot(bp.x - sx, bp.y - sy);
          if (bd < bestBD) { bestBD = bd; bestB = bIdx; }
        });
        var best = -1, bestD = 9999;
        FLEET_CLOUDS.forEach(function (st, idx) {
          var p = projectMercator(st.lat, st.lon, pad);
          var d = Math.hypot(p.x - sx, p.y - sy);
          if (d < bestD) { bestD = d; best = idx; }
        });
        if (bestB >= 0 && bestBD < 18 && bestBD <= bestD) {
          selectBeacon(bestB, false);
        } else if (best >= 0 && bestD < 26) {
          selectFleetDot(best, true);
        } else if (sy >= pad.y && sy <= pad.y + pad.h) {
          // Click anywhere on Earth -> compute sovereign Inner 3-Word cell + Google Earth + Street View lock!
          var u = (sx - pad.x) / pad.w;
          var v = (sy - pad.y) / pad.h;
          var lonClick = wrapLon(state.mercCenterLon + (u - 0.5) * (360 / state.mercZoom));
          var mercNormClick = clamp(state.mercCenterY + (v - 0.5) / state.mercZoom, 0.02, 0.98);
          var yMerc = (0.5 - mercNormClick) * (2 * MERC_MAX_Y);
          var latClick = clamp((2 * Math.atan(Math.exp(yMerc)) - Math.PI / 2) / DEG, -85, 85);
          var triClick = encodeTriWord(latClick, lonClick);
          state.activeBeacon = {
            id: 'click-cell',
            kind: 'pi',
            tri: triClick,
            label: '3-Word Cell Lock',
            lat: latClick,
            lon: lonClick
          };
          syncGeoLockUI(latClick, lonClick, '3-Word Cell Lock', triClick);
        }
      }
    });
    mercCv.addEventListener('wheel', function (e) {
      e.preventDefault();
      var factor = e.deltaY < 0 ? 1.18 : (1 / 1.18);
      state.mercZoom = clamp(state.mercZoom * factor, 1.0, 9.0);
    }, { passive: false });
  }

  // ── 13. Draw WMO Wind Barb Helper ────────────────────────────────────────
  function drawWindBarb(ctx, x, y, degFrom, kt, color) {
    ctx.save();
    ctx.translate(x, y);
    // Meteorological wind direction = direction FROM which wind blows
    ctx.rotate((degFrom - 90) * DEG);
    ctx.strokeStyle = color || '#93c5fd';
    ctx.fillStyle = color || '#93c5fd';
    ctx.lineWidth = 1.3;
    var len = 17;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(len, 0);
    ctx.stroke();

    var rem = Math.round(kt / 5) * 5;
    var pos = len;
    while (rem >= 50) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos - 4, -6);
      ctx.lineTo(pos - 4, 0);
      ctx.closePath();
      ctx.fill();
      pos -= 5;
      rem -= 50;
    }
    while (rem >= 10) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos + 2, -6);
      ctx.stroke();
      pos -= 3.5;
      rem -= 10;
    }
    if (rem >= 5) {
      ctx.beginPath();
      ctx.moveTo(pos, 0);
      ctx.lineTo(pos + 1, -3.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── 14. Render THE ETERNAL OUTER CRON OUROBOROS CROSS-SECTION ────────────
  function drawOuroborosCircle(ms, sm) {
    if (!circleCv) return;
    var ctx = circleCv.getContext('2d');
    var Wc = circleCv.width, Hc = circleCv.height;
    var cx = Wc / 2, cy = Hc / 2;
    var R = Math.min(Wc, Hc) * 0.475;
    var innerR = R * 0.81;

    ctx.clearRect(0, 0, Wc, Hc);

    // 1. Night / Day Solar Illumination Sector inside the Flat Circle
    var sunTheta = (wrapLon(sm.sun.lon) + 180) * DEG - Math.PI / 2;
    var dayGrad = ctx.createRadialGradient(
      cx + Math.cos(sunTheta) * innerR * 0.45,
      cy + Math.sin(sunTheta) * innerR * 0.45,
      6,
      cx, cy, innerR
    );
    dayGrad.addColorStop(0, 'rgba(250, 204, 21, 0.16)');
    dayGrad.addColorStop(0.55, 'rgba(56, 189, 248, 0.06)');
    dayGrad.addColorStop(1, 'rgba(3, 7, 18, 0.88)');
    ctx.fillStyle = dayGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Solar Visible Color Spectrum Dispersion Fan (from Sol through the Null Center!)
    if (state.showSpectrum) {
      var sunEdgeX = cx + Math.cos(sunTheta) * (R * 0.90);
      var sunEdgeY = cy + Math.sin(sunTheta) * (R * 0.90);
      SOLAR_BANDS.forEach(function (b, idx) {
        var spread = ((idx / (SOLAR_BANDS.length - 1)) - 0.5) * 0.52;
        var a1 = sunTheta + Math.PI + spread - 0.024;
        var a2 = sunTheta + Math.PI + spread + 0.024;
        ctx.beginPath();
        ctx.moveTo(sunEdgeX, sunEdgeY);
        ctx.arc(cx, cy, innerR * 0.96, a1, a2);
        ctx.closePath();
        ctx.fillStyle = b.hex + '1c';
        ctx.fill();
      });
    }

    // 3. 8 Body / Atmospheric Layer Concentric Circles + 8 Octant Meridians
    LAYERS.forEach(function (layer) {
      var lr = R * layer.rFrac;
      ctx.beginPath();
      ctx.arc(cx, cy, lr, 0, Math.PI * 2);
      ctx.strokeStyle = layer.color + '33';
      ctx.lineWidth = 1;
      ctx.stroke();
    });
    OCTANTS.forEach(function (oct) {
      var th = (oct.deg + 180) * DEG - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(th) * innerR, cy + Math.sin(th) * innerR);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.13)';
      ctx.lineWidth = 1;
      ctx.stroke();
    });

    // 4. Real World Continents & Great Lakes Projected Inside the Ouroboros Cross-Section!
    if (state.earth) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
      ctx.clip();

      var drawPolySet = function (polys, stroke, fill, lw) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        if (fill) ctx.fillStyle = fill;
        polys.forEach(function (flat) {
          ctx.beginPath();
          for (var i = 0; i < flat.length; i += 2) {
            var lon = flat[i] / 100, lat = flat[i + 1] / 100;
            var p = projectOuroboros(lat, lon, cx, cy, R);
            if (i === 0) ctx.moveTo(p.x, p.y);
            else ctx.lineTo(p.x, p.y);
          }
          if (fill) ctx.fill();
          ctx.stroke();
        });
      };
      drawPolySet(state.earth.land, 'rgba(74, 222, 128, 0.36)', 'rgba(22, 101, 52, 0.18)', 0.9);
      if (state.earth.lakes) drawPolySet(state.earth.lakes, 'rgba(56, 189, 248, 0.45)', 'rgba(7, 16, 28, 0.75)', 0.7);
      ctx.restore();
    }

    // Equator (0°) dashed gold circle
    ctx.save();
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(cx, cy, innerR * 0.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // 5. Synoptic Isobars & Jet-Stream Corridors inside Ouroboros
    if (state.showMeteo) {
      ctx.save();
      JET_CORRIDORS.forEach(function (pair) {
        var a = FLEET_CLOUDS.filter(function (c) { return c.id === pair[0]; })[0];
        var b = FLEET_CLOUDS.filter(function (c) { return c.id === pair[1]; })[0];
        if (!a || !b) return;
        var pts = greatCirclePoints(a, b, 24);
        ctx.beginPath();
        pts.forEach(function (pt, idx) {
          var p = projectOuroboros(pt.lat, pt.lon, cx, cy, R);
          if (idx === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        });
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
        ctx.lineWidth = 1.4;
        ctx.stroke();

        // Moving packet / wind parcel along jet stream
        var pIdx = Math.floor(((state.animPhase * 8) % 1) * pts.length);
        var mPt = projectOuroboros(pts[pIdx].lat, pts[pIdx].lon, cx, cy, R);
        ctx.fillStyle = '#fde047';
        ctx.beginPath();
        ctx.arc(mPt.x, mPt.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    // 6. Orthogonal Selected Dot Crosshairs (Radial r_layer ⟂ Angular θ_lon)
    var sel = FLEET_CLOUDS[state.selectedIdx];
    if (sel) {
      var sp = projectOuroboros(sel.lat, sel.lon, cx, cy, R);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.3;
      // Orthogonal Circle (constant r)
      ctx.beginPath();
      ctx.arc(cx, cy, sp.r, 0, Math.PI * 2);
      ctx.stroke();
      // Orthogonal Ray (constant θ)
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sp.theta) * (R * 0.98), cy + Math.sin(sp.theta) * (R * 0.98));
      ctx.stroke();
      ctx.restore();
    }

    // 7. Fleet Cloud Station Dots & Pressure Rings
    FLEET_CLOUDS.forEach(function (st, idx) {
      var p = projectOuroboros(st.lat, st.lon, cx, cy, R);
      var wx = computeStationWeather(st, ms);
      var isSel = idx === state.selectedIdx;
      var alt = solarAltitudeDeg(st.lat, st.lon, sm.sun);
      var band = bandForAltitude(alt);

      if (state.showMeteo) {
        ctx.beginPath();
        ctx.arc(p.x, p.y, isSel ? 13 : 8, 0, Math.PI * 2);
        ctx.strokeStyle = wx.sys === 'H' ? 'rgba(96,165,250,0.45)' : wx.sys === 'L' ? 'rgba(248,113,113,0.55)' : 'rgba(148,163,184,0.25)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.arc(p.x, p.y, isSel ? 5.5 : 3.6, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#4ade80' : band.hex;
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 1.2;
      ctx.stroke();

      if (isSel || st.id === 'northGate' || st.id === 'dublin' || st.id === 'picturedRocks') {
        ctx.font = (isSel ? 'bold 10px' : '9px') + ' ui-monospace, monospace';
        ctx.fillStyle = isSel ? '#ecfdf5' : '#cbd5e1';
        ctx.fillText(st.id === 'picturedRocks' ? 'chipmunk' : st.id, p.x + 7, p.y + 3);
      }
    });

    // 8. THE ETERNAL OUTER CRON OUROBOROS RING (7 Concentric Cron Harmonics + Serpent Head Clasp!)
    var secNow = ms / 1000;
    CRON_RINGS.forEach(function (cr, i) {
      var rr = innerR + 5 + i * ((R * 0.96 - innerR - 5) / CRON_RINGS.length);
      var phase = ((secNow % cr.periodSec) / cr.periodSec) * Math.PI * 2 - Math.PI / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, rr, 0, Math.PI * 2);
      ctx.strokeStyle = cr.color + '2e';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Active Cron Phase Arc + Bead
      ctx.beginPath();
      ctx.arc(cx, cy, rr, -Math.PI / 2, phase);
      ctx.strokeStyle = cr.color + 'aa';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(cx + Math.cos(phase) * rr, cy + Math.sin(phase) * rr, 2.3, 0, Math.PI * 2);
      ctx.fillStyle = cr.color;
      ctx.fill();
    });

    // Outer Ouroboros Serpent Rim + 60 Sexagesimal Ticks + Clasp at Top (00:00 UTC)
    var rimR = R * 0.985;
    ctx.beginPath();
    ctx.arc(cx, cy, rimR, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.72)';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    for (var t = 0; t < 60; t++) {
      var a = (t / 60) * Math.PI * 2 - Math.PI / 2;
      var major = (t % 5 === 0);
      var r0 = rimR - (major ? 6 : 3);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
      ctx.lineTo(cx + Math.cos(a) * rimR, cy + Math.sin(a) * rimR);
      ctx.strokeStyle = major ? 'rgba(250, 204, 21, 0.85)' : 'rgba(148, 163, 184, 0.35)';
      ctx.lineWidth = major ? 1.4 : 0.8;
      ctx.stroke();
    }

    // Ouroboros Head-Biting-Tail Emblem at 12 o'clock (-π/2 = 00:00 / 24:00 UTC)
    ctx.save();
    ctx.translate(cx, cy - rimR);
    ctx.fillStyle = '#090d13';
    ctx.beginPath();
    ctx.arc(0, 0, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#facc15';
    ctx.lineWidth = 1.8;
    ctx.stroke();
    ctx.fillStyle = '#4ade80';
    ctx.beginPath();
    ctx.arc(2.5, -1.5, 1.7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Sun & Moon hands on the Eternal Cron Rim
    var sx = cx + Math.cos(sunTheta) * (rimR - 10);
    var sy = cy + Math.sin(sunTheta) * (rimR - 10);
    ctx.beginPath();
    ctx.arc(sx, sy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.fill();
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    var moonTheta = (wrapLon(sm.moon.lon) + 180) * DEG - Math.PI / 2;
    var mx = cx + Math.cos(moonTheta) * (rimR - 12);
    var my = cy + Math.sin(moonTheta) * (rimR - 12);
    ctx.beginPath();
    ctx.arc(mx, my, 4.5, 0, Math.PI * 2);
    ctx.fillStyle = '#e2e8f0';
    ctx.fill();

    // Null Plumb Center Dot (0.00 / +90°N)
    ctx.beginPath();
    ctx.arc(cx, cy, 4, 0, Math.PI * 2);
    ctx.fillStyle = '#38bdf8';
    ctx.fill();

    var clkEl = D.getElementById('ob-cron-clock');
    if (clkEl) {
      var iso = new Date(ms).toISOString().slice(11, 19);
      clkEl.textContent = iso + ' UTC · R0..R6 locked · ☀ ' + sm.sun.lat.toFixed(1) + '°/' + sm.sun.lon.toFixed(1) + '°';
    }
  }

  // ── 15. Render TRUE CONFORMAL MERCATOR MAP PROJECTION + FLEET METEOROLOGY ─
  function drawMercatorMap(ms, sm) {
    if (!mercCv) return;
    var ctx = mercCv.getContext('2d');
    var Wc = mercCv.width, Hc = mercCv.height;
    var cronBarH = 20;
    var rect = { x: 0, y: cronBarH, w: Wc, h: Hc - cronBarH * 2 };

    ctx.clearRect(0, 0, Wc, Hc);

    // Background Ocean
    var ocean = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
    ocean.addColorStop(0, '#071222');
    ocean.addColorStop(0.5, '#09192e');
    ocean.addColorStop(1, '#071222');
    ctx.fillStyle = ocean;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

    ctx.save();
    ctx.beginPath();
    ctx.rect(rect.x, rect.y, rect.w, rect.h);
    ctx.clip();

    // 1. Conformal Mercator Graticule (Meridians every 30°, Parallels at ±60°, ±45°, ±30°, ±15°, 0°)
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.11)';
    ctx.lineWidth = 0.8;
    for (var lon = -180; lon <= 180; lon += 30) {
      var px = projectMercator(0, lon, rect).x;
      ctx.beginPath();
      ctx.moveTo(px, rect.y);
      ctx.lineTo(px, rect.y + rect.h);
      ctx.stroke();
    }
    [-75, -60, -45, -30, -15, 0, 15, 30, 45, 60, 75].forEach(function (lat) {
      var py = projectMercator(lat, 0, rect).y;
      ctx.beginPath();
      ctx.moveTo(rect.x, py);
      ctx.lineTo(rect.x + rect.w, py);
      ctx.strokeStyle = lat === 0 ? 'rgba(250, 204, 21, 0.30)' : 'rgba(148, 163, 184, 0.11)';
      ctx.stroke();
    });

    // 2. Real Continents, Islands, Great Lakes & Borders from /static/atlas-earth.json
    if (state.earth) {
      var drawMercPolys = function (polys, stroke, fill, lw) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lw;
        if (fill) ctx.fillStyle = fill;
        // Draw across [-1, 0, +1] world wraps when panned/zoomed so Mercator wraps seamlessly like an Ouroboros cylinder!
        [-360, 0, 360].forEach(function (shiftLon) {
          polys.forEach(function (flat) {
            ctx.beginPath();
            var prevLon = null;
            for (var i = 0; i < flat.length; i += 2) {
              var lon = flat[i] / 100 + shiftLon;
              var lat = flat[i + 1] / 100;
              var dLon = (lon - state.mercCenterLon);
              var nx = 0.5 + (dLon / 360) * state.mercZoom;
              var ny = 0.5 + (latToMercNorm(lat) - state.mercCenterY) * state.mercZoom;
              var px = rect.x + nx * rect.w;
              var py = rect.y + ny * rect.h;
              if (i === 0 || (prevLon !== null && Math.abs(lon - prevLon) > 90)) {
                ctx.moveTo(px, py);
              } else {
                ctx.lineTo(px, py);
              }
              prevLon = lon;
            }
            if (fill) ctx.fill();
            ctx.stroke();
          });
        });
      };

      drawMercPolys(state.earth.land, 'rgba(74, 222, 128, 0.52)', 'rgba(20, 62, 42, 0.44)', 1.0);
      if (state.earth.borders) drawMercPolys(state.earth.borders, 'rgba(148, 163, 184, 0.18)', null, 0.6);
      if (state.earth.states) drawMercPolys(state.earth.states, 'rgba(148, 163, 184, 0.16)', null, 0.5);
      if (state.earth.lakes) drawMercPolys(state.earth.lakes, 'rgba(56, 189, 248, 0.55)', '#071222', 0.8);
    }

    // 3. Astronomical Sinusoidal Day/Night Terminator Curve from gaiaSky(now)
    var tanDec = Math.tan(sm.sun.lat * DEG);
    if (Math.abs(tanDec) < 1e-4) tanDec = 1e-4;
    ctx.beginPath();
    for (var sx = 0; sx <= rect.w; sx += 4) {
      var u = unprojectMercator(rect.x + sx, rect.y + rect.h / 2, rect);
      var termLat = Math.atan(-Math.cos((u.lon - sm.sun.lon) * DEG) / tanDec) / DEG;
      var py = projectMercator(termLat, u.lon, rect).y;
      if (sx === 0) ctx.moveTo(rect.x + sx, py);
      else ctx.lineTo(rect.x + sx, py);
    }
    var nightAtNorth = (sm.sun.lat < 0);
    ctx.lineTo(rect.x + rect.w, nightAtNorth ? rect.y : rect.y + rect.h);
    ctx.lineTo(rect.x, nightAtNorth ? rect.y : rect.y + rect.h);
    ctx.closePath();
    ctx.fillStyle = 'rgba(2, 6, 14, 0.44)';
    ctx.fill();

    // Solar Spectrum Dispersion Halo around Subsolar Point on Mercator
    var sunMerc = projectMercator(sm.sun.lat, sm.sun.lon, rect);
    if (state.showSpectrum) {
      SOLAR_BANDS.forEach(function (b, idx) {
        ctx.beginPath();
        ctx.arc(sunMerc.x, sunMerc.y, 12 + idx * 3.2, 0, Math.PI * 2);
        ctx.strokeStyle = b.hex + '33';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }
    ctx.beginPath();
    ctx.arc(sunMerc.x, sunMerc.y, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#facc15';
    ctx.fill();

    // 4. SYNOPTIC METEOROLOGY FOR THE FLEET OF CLOUDS (Isobars + Jet Streams + Wind Barbs + H/L)
    if (state.showMeteo) {
      // Great-circle Jet-Stream corridors (split cleanly at wrap jumps)
      JET_CORRIDORS.forEach(function (pair) {
        var a = FLEET_CLOUDS.filter(function (c) { return c.id === pair[0]; })[0];
        var b = FLEET_CLOUDS.filter(function (c) { return c.id === pair[1]; })[0];
        if (!a || !b) return;
        var pts = greatCirclePoints(a, b, 36);
        ctx.beginPath();
        var prevX = null;
        pts.forEach(function (pt, idx) {
          var p = projectMercator(pt.lat, pt.lon, rect);
          if (idx === 0 || (prevX !== null && Math.abs(p.x - prevX) > rect.w * 0.45)) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
          prevX = p.x;
        });
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.48)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Moving packet parcel along jet stream
        var pIdx = Math.floor(((state.animPhase * 8) % 1) * pts.length);
        var mp = projectMercator(pts[pIdx].lat, pts[pIdx].lon, rect);
        ctx.beginPath();
        ctx.arc(mp.x, mp.y, 2.4, 0, Math.PI * 2);
        ctx.fillStyle = '#fde047';
        ctx.fill();
      });

      // Synoptic Isobar Contours & H/L Centers around Fleet Weather Stations
      FLEET_CLOUDS.forEach(function (st) {
        var p = projectMercator(st.lat, st.lon, rect);
        var wx = computeStationWeather(st, ms);
        var isHigh = wx.hpa >= 1017;
        var isLow = wx.hpa <= 1006;
        if (isHigh || isLow) {
          [18, 32].forEach(function (rad, ri) {
            ctx.save();
            ctx.beginPath();
            ctx.ellipse(p.x, p.y, rad * 1.35, rad * 0.85, 0.18, 0, Math.PI * 2);
            ctx.strokeStyle = isHigh ? 'rgba(96, 165, 250, 0.28)' : 'rgba(248, 113, 113, 0.34)';
            ctx.setLineDash(ri === 1 ? [4, 3] : []);
            ctx.lineWidth = 1;
            ctx.stroke();
            ctx.restore();
          });
          ctx.font = 'bold 11px ui-monospace, monospace';
          ctx.fillStyle = isHigh ? '#60a5fa' : '#f87171';
          ctx.fillText(isHigh ? 'H' : 'L', p.x - 15, p.y - 8);
        }
        drawWindBarb(ctx, p.x, p.y, wx.deg, wx.kt, isLow ? '#fca5a5' : '#93c5fd');
      });
    }

    // 5. Orthogonal Crosshairs for Selected Dot (Meridian λ ⟂ Parallel φ)
    var sel = FLEET_CLOUDS[state.selectedIdx];
    if (sel) {
      var sp = projectMercator(sel.lat, sel.lon, rect);
      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.strokeStyle = '#4ade80';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sp.x, rect.y);
      ctx.lineTo(sp.x, rect.y + rect.h);
      ctx.moveTo(rect.x, sp.y);
      ctx.lineTo(rect.x + rect.w, sp.y);
      ctx.stroke();
      ctx.restore();
    }

    // 5B. Reality, π-Body, grapheneGate & OSINT Investigation Geo-Beacons (Diamonds)
    if (state.showBeacons && state.beacons.length) {
      state.beacons.forEach(function (b) {
        var bp = projectMercator(b.lat, b.lon, rect);
        if (!bp.inside) return;
        var isAct = state.activeBeacon && state.activeBeacon.id === b.id;
        var col = b.kind === 'pi' ? '#38bdf8' : b.kind === 'science' ? '#4ade80' : '#f43f5e';
        var sz = isAct ? 7.5 : (state.mercZoom > 3 ? 5 : 3.2);
        ctx.save();
        ctx.translate(bp.x, bp.y);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = isAct ? '#fde047' : col;
        ctx.fillRect(-sz / 2, -sz / 2, sz, sz);
        ctx.strokeStyle = '#05070b';
        ctx.lineWidth = 1;
        ctx.strokeRect(-sz / 2, -sz / 2, sz, sz);
        ctx.restore();

        if (isAct || state.mercZoom >= 4.5) {
          ctx.font = (isAct ? 'bold 10px' : '8.5px') + ' ui-monospace, monospace';
          ctx.fillStyle = isAct ? '#fde047' : col;
          ctx.fillText(b.label.split(' · ')[0], bp.x + 6, bp.y - 4);
        }
      });
    }

    // 6. Fleet Cloud Station Dots & Labels on Mercator
    FLEET_CLOUDS.forEach(function (st, idx) {
      var p = projectMercator(st.lat, st.lon, rect);
      var isSel = idx === state.selectedIdx;
      var alt = solarAltitudeDeg(st.lat, st.lon, sm.sun);
      var band = bandForAltitude(alt);
      var wx = computeStationWeather(st, ms);

      ctx.beginPath();
      ctx.arc(p.x, p.y, isSel ? 6 : 4, 0, Math.PI * 2);
      ctx.fillStyle = isSel ? '#4ade80' : band.hex;
      ctx.fill();
      ctx.strokeStyle = '#05070b';
      ctx.lineWidth = 1.3;
      ctx.stroke();

      ctx.font = (isSel ? 'bold 10px' : '9px') + ' ui-monospace, monospace';
      ctx.fillStyle = isSel ? '#ecfdf5' : '#cbd5e1';
      var shortName = st.id === 'picturedRocks' ? 'chipmunk' : st.id;
      ctx.fillText(shortName + (state.showMeteo ? (' ' + Math.round(wx.hpa)) : ''), p.x + 7, p.y + 3);
    });

    ctx.restore();

    // 7. Top & Bottom Unrolled Eternal Cron Ouroboros Ruler (🐍 Head meets Tail at ±180°!)
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, Wc, cronBarH);
    ctx.fillRect(0, Hc - cronBarH, Wc, cronBarH);
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.45)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cronBarH); ctx.lineTo(Wc, cronBarH);
    ctx.moveTo(0, Hc - cronBarH); ctx.lineTo(Wc, Hc - cronBarH);
    ctx.stroke();

    ctx.font = '9px ui-monospace, monospace';
    ctx.fillStyle = '#fde68a';
    ctx.fillText('🐍 -180° TAIL', 6, 13);
    ctx.fillText('HEAD +180° 🐍', Wc - 86, 13);

    for (var mLon = -150; mLon <= 150; mLon += 30) {
      var mx = projectMercator(0, mLon, rect).x;
      if (mx > 78 && mx < Wc - 92) {
        ctx.fillStyle = '#9ca3af';
        var lbl = (mLon >= 0 ? '+' : '') + mLon + '°';
        ctx.fillText(lbl, mx - 12, 13);
      }
    }
    ctx.fillStyle = '#93c5fd';
    ctx.fillText('UNROLLED OUROBOROS CYLINDER · CONFORMAL MERCATOR (±83.5°) · ISOBARS IN hPa · WMO WIND BARBS IN KNOTS', 8, Hc - 6);
  }

  // ── 16. Animation Loop (Only Draws When Visible!) ────────────────────────
  function frame() {
    if (secEl && !secEl.classList.contains('hud-masked')) {
      state.animPhase = (performance.now() / 10000) % 1;
      var ms = nowMs();
      var sm = getSunMoon(ms);
      if (state.mode === 'sphere') {
        var sc = D.getElementById('ob-sphere-cv');
        var sg = D.getElementById('ob-sphere-gl');
        if (W.GaiaLithosphere && typeof W.GaiaLithosphere.renderSphereFace === 'function') {
          W.GaiaLithosphere.renderSphereFace(sc, sg);
        }
      } else {
        if (state.mode !== 'mercator') drawOuroborosCircle(ms, sm);
        // Mercator plate = legacy 2d chassis; lithosphere dogfoods through petalTongue WASM SVG
        if (state.mode !== 'ouroboros' && state.mode !== 'matrix') {
          drawMercatorMap(ms, sm);
          if (W.GaiaLithosphere && typeof W.GaiaLithosphere.renderMercatorPt === 'function') {
            W.GaiaLithosphere.renderMercatorPt(mercCv);
          }
        }
      }
      var sel = FLEET_CLOUDS[state.selectedIdx];
      if (sel) {
        var alt = solarAltitudeDeg(sel.lat, sel.lon, sm.sun);
        updateReadout(sel, ms, sm, alt, bandForAltitude(alt));
      }
    }
    W.requestAnimationFrame(frame);
  }

  // ── 17. Load Shared Gaia Earth Outlines & Pins ───────────────────────────
  function loadGeography() {
    fetch('/static/atlas-earth.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j) state.earth = j; })
      .catch(function () {});

    fetch('/static/atlas-pins.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.pins) state.pins = j.pins; })
      .catch(function () {});

    // Load live OSINT investigation-gis.json (12,817 nodes / 113,552 edges) + shadowcast-reality.json
    var geoUrl = /^hud\./i.test(W.location.hostname || '') ? 'https://primals.eco/chiasm?beacons=1' : '/chiasm?beacons=1';
    fetch(geoUrl, { headers: { 'Accept': 'application/json' } })
      .then(function (r) { return r.ok ? r.json() : fetch('/api/geo-beacons').then(function (r2) { return r2.ok ? r2.json() : null; }); })
      .then(function (j) {
        if (!j || !j.ok) return;
        var inv = j.investigation_gis || {};
        if (inv.graph_stats) state.osintStats = inv.graph_stats;
        var addrs = (inv.geographic_pins && inv.geographic_pins.addresses) || [];
        addrs.forEach(function (a) {
          if (typeof a.lat !== 'number' || typeof a.lon !== 'number') return;
          var exists = state.beacons.some(function (b) {
            return Math.abs(b.lat - a.lat) < 0.001 && Math.abs(b.lon - a.lon) < 0.001;
          });
          if (!exists) {
            state.beacons.push({
              id: a.id || ('osint-' + state.beacons.length),
              kind: 'osint',
              tri: encodeTriWord(a.lat, a.lon),
              label: 'OSINT: ' + (a.label || a.address || 'Pin'),
              lat: a.lat,
              lon: a.lon,
              note: (a.address || '') + (a.role ? ' · ' + a.role : '')
            });
          }
        });
        populateBeaconSelect();
      })
      .catch(function () {});
  }

  function loadScriptOnce(id, srcs, onload) {
    if (D.getElementById(id)) {
      if (onload) onload();
      return;
    }
    var i = 0;
    function tryNext() {
      if (i >= srcs.length) return;
      var s = D.createElement('script');
      if (i === 0) s.id = id;
      s.src = srcs[i++];
      s.async = true;
      s.onload = onload || null;
      s.onerror = tryNext;
      D.head.appendChild(s);
    }
    tryNext();
  }

  function ensureLithosphereScript() {
    // ONE image: shared π-body → petalTongue host → lithosphere face
    loadScriptOnce('organism-pi-body-js', [
      '/static/js/organism-pi-body.js?v=72',
      '/js/organism-pi-body.js?v=72',
    ], function () {
      loadScriptOnce(
        'gaia-pt-host-js',
        ['/static/js/gaia-pt-host.js?v=56', '/js/gaia-pt-host.js?v=56'],
        function () {
          if (W.GaiaLithosphere) return;
          loadScriptOnce('globe-lithosphere-js', [
            '/static/js/globe-lithosphere.js?v=72',
            '/js/globe-lithosphere.js?v=72',
          ]);
        },
      );
    });
  }

  function init() {
    ensureLithosphereScript();
    injectStyles();
    buildSection();
    loadGeography();
    selectFleetDot(0, false);
    updateControlPills();

    // Mark primary orthogonal tabs in #hud-tabs for crisp visual grouping
    var tabs = D.getElementById('hud-tabs');
    if (tabs) {
      Array.prototype.forEach.call(tabs.querySelectorAll('button'), function (b) {
        var txt = (b.textContent || '').toLowerCase();
        if (txt.indexOf('ouroboros') >= 0 || txt.indexOf('mercator') >= 0 || txt.indexOf('research') >= 0 || txt.indexOf('resume') >= 0) {
          b.setAttribute('data-ortho-primary', '1');
        }
      });
    }

    // Hash routes: #sphere (default GIS) · #mercator (unrolled plate) · #matrix
    W.addEventListener('hashchange', function () {
      var h = (W.location.hash || '').replace('#', '').toLowerCase();
      if (h === 'sphere' || h === 'earth' || h === 'lithosphere' || h === 'plates') {
        state.mode = 'sphere';
        updateControlPills();
        if (W.hudOne && typeof W.hudOne.show === 'function') W.hudOne.show('ouroboros');
      } else if (h === 'mercator' || h === 'mercator-map') {
        state.mode = 'mercator';
        updateControlPills();
        if (W.hudOne && typeof W.hudOne.show === 'function') W.hudOne.show('ouroboros');
      } else if (h === 'matrix' || h === 'orthogonal') {
        state.mode = 'matrix';
        updateControlPills();
        if (W.hudOne && typeof W.hudOne.show === 'function') W.hudOne.show('ouroboros');
      }
    });

    var initHash = (W.location.hash || '').replace('#', '').toLowerCase();
    if (initHash === 'sphere' || initHash === 'earth' || initHash === 'lithosphere' || initHash === 'plates' || initHash === 'gis') {
      state.mode = 'sphere';
      updateControlPills();
    } else if (initHash === 'mercator' || initHash === 'mercator-map') {
      state.mode = 'mercator';
      updateControlPills();
    } else if (initHash === 'matrix' || initHash === 'orthogonal') {
      state.mode = 'matrix';
      updateControlPills();
    }

    W.requestAnimationFrame(frame);
  }

  W.GaiaOuroborosHUD = {
    selectDot: selectFleetDot,
    selectBeacon: selectBeacon,
    encodeTriWord: encodeTriWord,
    decodeTriWord: decodeTriWord,
    exportKml: exportGaiaKml,
    lockMichiganOsint: function () {
      state.mode = 'mercator';
      state.mercZoom = 7.2;
      state.mercCenterLon = -83.85;
      state.mercCenterY = clamp(latToMercNorm(42.62), 0.14, 0.86);
      updateControlPills();
      selectBeacon(1, false);
      if (W.hudOne && typeof W.hudOne.show === 'function') W.hudOne.show('ouroboros');
    },
    openGoogleEarthCurrent: function () {
      var lat = state.activeBeacon ? state.activeBeacon.lat : FLEET_CLOUDS[state.selectedIdx].lat;
      var lon = state.activeBeacon ? state.activeBeacon.lon : FLEET_CLOUDS[state.selectedIdx].lon;
      W.open(googleEarth3dUrl(lat, lon, 320), '_blank', 'noopener');
    },
    setMode: function (m) {
      state.mode = m;
      updateControlPills();
      if (W.hudOne && typeof W.hudOne.show === 'function') W.hudOne.show('ouroboros');
    },
    playChord: playSolarChord,
    syncWeather: syncLiveMeteorology
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})(window);

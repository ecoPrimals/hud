// redox/footprint-relief.js — FootPrint GIS = 3RD DIMENSION on snowglobe.
// Front/back = 3D-on-2D (counter-axis turn). GIS = topography ON that volume.
// Green spectrum = relief / crust knowns (not a separate Mercator view).
(function () {
  if (window.GaiaFootprintRelief) return;
  var TAU = Math.PI * 2;
  var DEG = Math.PI / 180;
  var R_FRAC = (window.GaiaPiBody && window.GaiaPiBody.EARTH_R_FRAC) || 0.42;

  // Layer → relative "height" for green spectrum (valley→ridge)
  var LAYER_Z = {
    roads: 0.15,
    bus: 0.2,
    mail: 0.25,
    libraries: 0.35,
    schools: 0.45,
    hospitals: 0.55,
    trails: 0.65,
    parks: 0.75,
    anchor: 0.95,
    city: 0.4,
  };

  var state = {
    crust: null,
    illuminate: null,
    home: { lat: 42.6890292, lon: -84.5431238 },
    bbox: { w: -84.7, s: 42.6, e: -84.4, n: 42.82 },
    ready: false,
    pts: [],
  };

  function greenSpectrum(z) {
    // z 0..1 → deep forest → lime ridge (topo on the 3D projection)
    z = Math.max(0, Math.min(1, z));
    var r = Math.round(20 + z * 60);
    var g = Math.round(80 + z * 160);
    var b = Math.round(40 + z * 40);
    var a = 0.25 + z * 0.55;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; });
  }

  function buildPoints() {
    var pts = [];
    var crust = state.crust;
    if (crust && crust.features) {
      var max = Math.min(crust.features.length, 520);
      for (var i = 0; i < max; i++) {
        var f = crust.features[i];
        var g = f.geometry;
        if (!g || g.type !== 'Point') continue;
        var c = g.coordinates;
        var p = f.properties || {};
        var layer = p.geode_layer || 'city';
        var z = LAYER_Z[layer];
        if (z == null) z = 0.4;
        // importance nudges relief
        if (typeof p.importance === 'number') z = Math.min(1, z + p.importance * 0.3);
        pts.push({ lon: c[0], lat: c[1], z: z, layer: layer, name: p.name || layer });
      }
    }
    var ill = state.illuminate;
    if (ill && ill.features) {
      for (var j = 0; j < ill.features.length; j++) {
        var feat = ill.features[j];
        var gg = feat.geometry;
        if (!gg || !gg.coordinates) continue;
        var pp = feat.properties || {};
        // LAN illuminate = infrastructure "ridges" on the organism
        var zz = pp.alive ? 0.85 : 0.35;
        if (pp.ping && typeof pp.ping.avg_ms === 'number') {
          // lower RTT = higher local presence (relief peak)
          zz = Math.min(1, 0.5 + 0.5 / (1 + pp.ping.avg_ms));
        }
        pts.push({
          lon: gg.coordinates[0],
          lat: gg.coordinates[1],
          z: zz,
          layer: 'lan',
          name: pp.name || pp.id || 'lan',
          lan: true,
        });
      }
    }
    state.pts = pts;
    state.ready = pts.length > 0;
  }

  function load() {
    return Promise.all([
      fetchJson('/data/lansing-crust.geojson'),
      fetchJson('/data/reality/lan-illuminate.geojson'),
      fetchJson('/data/lansing-geode.json'),
      fetchJson('http://127.0.0.1:3002/api/projects/southgate-samantha').catch(function () { return null; }),
    ]).then(function (arr) {
      state.crust = arr[0];
      state.illuminate = arr[1];
      var geode = arr[2];
      var proj = arr[3];
      if (geode && geode.city) {
        if (geode.city.surface_null) state.home = { lat: geode.city.surface_null.lat, lon: geode.city.surface_null.lon };
        if (geode.city.bbox) {
          state.bbox = {
            w: geode.city.bbox.west,
            s: geode.city.bbox.south,
            e: geode.city.bbox.east,
            n: geode.city.bbox.north,
          };
        }
      }
      if (proj && proj.realitySeed && proj.realitySeed.cornerBR) {
        var br = proj.realitySeed.cornerBR;
        if (typeof br.lat === 'number') state.home = { lat: br.lat, lon: br.lon };
      }
      if (state.crust && state.crust.bbox) {
        state.bbox = {
          w: state.crust.bbox[0],
          s: state.crust.bbox[1],
          e: state.crust.bbox[2],
          n: state.crust.bbox[3],
        };
      }
      buildPoints();
      syncPill();
    });
  }

  function bar() {
    var el = document.getElementById('sn-footprint');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'sn-footprint';
    el.className = 'sn-box';
    el.style.cssText = 'margin:8px 0;border-color:#2ecc71';
    el.innerHTML =
      '<h3><span>⧉ FOOTPRINT · GIS = 3rd dim (green topo)</span>' +
      '<span class="sn-pill" id="sn-fp-count">…</span></h3>' +
      '<div class="sn-kv">front/back = volume · GIS green spectrum = relief on the 3D-on-2D</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' +
      '<a class="grx-vbtn active" href="http://127.0.0.1:3002/" target="_blank" rel="noopener">⧉ CAD :3002</a>' +
      '<a class="grx-vbtn" href="/data/lansing-crust.geojson" target="_blank" rel="noopener">crust</a>' +
      '<a class="grx-vbtn" href="/data/reality/lan-illuminate.geojson" target="_blank" rel="noopener">illuminate</a>' +
      '<button class="grx-vbtn" type="button" id="sn-fp-reload">↻ reload</button>' +
      '</div>';
    el.querySelector('#sn-fp-reload').addEventListener('click', function () { load(); });
    var host = document.getElementById('hud-ouroboros') || document.getElementById('hud-stage');
    if (host) host.prepend(el);
    return el;
  }

  function syncPill() {
    var pill = document.getElementById('sn-fp-count');
    if (pill) pill.textContent = state.pts.length + ' relief pts · green Z';
  }

  /** Local tangent plane → snowglobe disc, then counter-axis turn (3D-on-2D). */
  function project(lat, lon, cx, cy, R) {
    var T = window.GaiaTurn3d || { elev: Math.PI / 5, axis: Math.PI };
    var squash = Math.max(0.08, Math.abs(Math.cos(T.elev || 0)));
    var axis = typeof T.axis === 'number' ? T.axis : Math.PI;
    var bb = state.bbox;
    var spanLon = Math.max(1e-6, bb.e - bb.w);
    var spanLat = Math.max(1e-6, bb.n - bb.s);
    // normalize to -1..1 around home/bbox
    var nx = ((lon - state.home.lon) / spanLon) * 2;
    var ny = ((lat - state.home.lat) / spanLat) * 2;
    // clamp to disc
    var mag = Math.sqrt(nx * nx + ny * ny);
    if (mag > 1.05) {
      nx *= 1.05 / mag;
      ny *= 1.05 / mag;
    }
    var discR = R * 0.88;
    var xLocal = nx * discR;
    var yLocal = ny * discR * squash;
    var ca = Math.cos(axis);
    var sa = Math.sin(axis);
    // rotate so topo aligns with counter-imposition axis
    return {
      x: cx + ca * xLocal - sa * yLocal,
      y: cy + sa * xLocal + ca * yLocal,
      inside: mag <= 1.08,
    };
  }

  function paint(ctx, W, H) {
    if (!ctx || !W || !H || !state.ready) return;
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * R_FRAC;
    var pts = state.pts;
    for (var i = 0; i < pts.length; i++) {
      var pt = pts[i];
      var scr = project(pt.lat, pt.lon, cx, cy, R);
      if (!scr.inside) continue;
      var rad = pt.lan ? 2.8 + pt.z * 2 : 1.4 + pt.z * 2.2;
      ctx.beginPath();
      ctx.arc(scr.x, scr.y, rad, 0, TAU);
      ctx.fillStyle = greenSpectrum(pt.z);
      if (pt.lan) {
        ctx.shadowColor = 'rgba(46,204,113,0.8)';
        ctx.shadowBlur = 6;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }
    // legend tick
    ctx.fillStyle = 'rgba(46,204,113,0.7)';
    ctx.font = '8px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('GIS Z · green topo on 3D-on-2D', 10, H - 28);
  }

  function boot() {
    bar();
    load();
    function hookPi() {
      if (!window.GaiaPiBody || !window.GaiaPiBody.paint || window.GaiaPiBody.paint._fpWrapped) return;
      var prev = window.GaiaPiBody.paint;
      window.GaiaPiBody.paint = function (ctx, W, H, opts) {
        prev(ctx, W, H, opts);
        // FootPrint AFTER π glass / orrery so green Z sits on the volume
        paint(ctx, W, H);
      };
      window.GaiaPiBody.paint._fpWrapped = true;
    }
    hookPi();
    setTimeout(hookPi, 700);
    setInterval(function () { if (!state.ready) load(); }, 60000);
  }

  window.GaiaFootprintRelief = { paint: paint, load: load, state: state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// redox/footprint-relief.js — FootPrint = GOLD FIELD OF STARS
// Orbits = concentric rings IN the plane.
// Gold space = PERPENDICULAR — ABOVE · BELOW · AROUND the rings.
(function () {
  if (window.GaiaFootprintRelief) return;
  var TAU = Math.PI * 2;
  var R_FRAC = (window.GaiaPiBody && window.GaiaPiBody.EARTH_R_FRAC) || 0.42;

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
    dust: [],
  };

  /** Gold field spectrum — warm stars; z lifts brightness. */
  function goldStar(z, near) {
    z = Math.max(0, Math.min(1, z));
    near = near == null ? 0.5 : near;
    var r = Math.round(180 + z * 75);
    var g = Math.round(140 + z * 55 + near * 20);
    var b = Math.round(40 + z * 30);
    var a = 0.22 + z * 0.55 + near * 0.2;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + a.toFixed(3) + ')';
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; });
  }

  /** Seed ambient gold dust on a sphere shell (AROUND the rings). */
  function seedDust(n) {
    var dust = [];
    for (var i = 0; i < n; i++) {
      // Fibonacci-ish sphere — uniform above/below/around
      var y = 1 - (2 * (i + 0.5)) / n; // -1..1 = out-of-plane pole
      var rxy = Math.sqrt(Math.max(0, 1 - y * y));
      var theta = i * 2.399963229728653; // golden angle
      dust.push({
        u: Math.cos(theta) * rxy, // in-plane along counter-axis mix
        v: Math.sin(theta) * rxy, // in-plane ortho
        w: y, // PERPENDICULAR height
        z: 0.25 + 0.35 * ((i * 17) % 10) / 10,
        dust: true,
      });
    }
    state.dust = dust;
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
        var zz = pp.alive ? 0.85 : 0.35;
        if (pp.ping && typeof pp.ping.avg_ms === 'number') {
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
    state.ready = pts.length > 0 || state.dust.length > 0;
    if (!state.dust.length) seedDust(280);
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
    el.style.cssText = 'margin:8px 0;border-color:#c9a84c';
    el.innerHTML =
      '<h3><span>✦ FOOTPRINT · gold field ⟂ orbits</span>' +
      '<span class="sn-pill" id="sn-fp-count">…</span></h3>' +
      '<div class="sn-kv">rings = IN plane · gold stars = ABOVE / BELOW / AROUND</div>' +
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
    if (pill) {
      pill.textContent =
        state.pts.length + ' crust · ' + state.dust.length + ' gold dust · ⟂ plane';
    }
  }

  /**
   * Project (u,v,w) with same turn as rings:
   *   u = along counter-axis (tilt axis, unsquashed)
   *   v = in orbital plane ortho to u
   *   w = PERPENDICULAR to orbital plane ← gold space
   * Tilt elev around u → rings flatten; w lifts ABOVE/BELOW onto screen.
   */
  function projectUVW(u, v, w, cx, cy, elev, axis) {
    var cosE = Math.cos(elev);
    var sinE = Math.sin(elev);
    // tilt around counter-axis: orbital plane foreshortens, height peeks out
    var vScreen = v * cosE - w * sinE;
    var depth = v * sinE + w * cosE; // +near
    var ca = Math.cos(axis);
    var sa = Math.sin(axis);
    return {
      x: cx + ca * u - sa * vScreen,
      y: cy + sa * u + ca * vScreen,
      depth: depth,
      near: Math.max(0, Math.min(1, 0.5 + depth / (Math.abs(u) + Math.abs(v) + Math.abs(w) + 1e-6))),
    };
  }

  /** Lon/lat/z → (u,v,w) in sphere. Lon/lat sit AROUND; z lifts ABOVE/BELOW. */
  function lonLatToUVW(lat, lon, z, R) {
    var bb = state.bbox;
    var spanLon = Math.max(1e-6, bb.e - bb.w);
    var spanLat = Math.max(1e-6, bb.n - bb.s);
    var nx = ((lon - state.home.lon) / spanLon) * 2;
    var ny = ((lat - state.home.lat) / spanLat) * 2;
    var mag = Math.sqrt(nx * nx + ny * ny);
    if (mag > 1.15) {
      nx *= 1.15 / mag;
      ny *= 1.15 / mag;
      mag = 1.15;
    }
    // Place in a shell AROUND the rings — not collapsed onto the disc
    var shell = R * (0.42 + 0.5 * Math.min(1, mag));
    var azi = Math.atan2(ny, nx);
    // u,v = in-plane components (rings live here)
    var u = Math.cos(azi) * shell * 0.72;
    var v = Math.sin(azi) * shell * 0.72;
    // w = PERPENDICULAR — lat hemisphere + relief z = above/below
    var pole = ny; // north above / south below relative to home
    var relief = (z - 0.35) * 2; // ridge lifts off plane
    var w = (0.55 * pole + 0.7 * relief) * R * 0.85;
    // keep inside snowglobe ball
    var len = Math.sqrt(u * u + v * v + w * w);
    var maxR = R * 0.96;
    if (len > maxR) {
      var s = maxR / len;
      u *= s;
      v *= s;
      w *= s;
    }
    return { u: u, v: v, w: w };
  }

  function paint(ctx, W, H) {
    if (!ctx || !W || !H) return;
    if (!state.dust.length) seedDust(280);
    var T = window.GaiaTurn3d || { elev: Math.PI / 5, axis: Math.PI };
    var elev = typeof T.elev === 'number' ? T.elev : Math.PI / 5;
    var axis = typeof T.axis === 'number' ? T.axis : Math.PI;
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * R_FRAC;

    // Draw back-hemisphere first (far), then front — depth sort
    var sprites = [];
    var i;
    for (i = 0; i < state.dust.length; i++) {
      var d = state.dust[i];
      var rr = R * (0.78 + 0.18 * d.z);
      var scr = projectUVW(d.u * rr, d.v * rr, d.w * rr, cx, cy, elev, axis);
      sprites.push({
        x: scr.x,
        y: scr.y,
        depth: scr.depth,
        near: scr.near,
        z: d.z,
        rad: 0.7 + d.z * 1.2,
        lan: false,
        dust: true,
      });
    }
    if (state.ready && state.pts.length) {
      for (i = 0; i < state.pts.length; i++) {
        var pt = state.pts[i];
        var uvw = lonLatToUVW(pt.lat, pt.lon, pt.z, R);
        var p = projectUVW(uvw.u, uvw.v, uvw.w, cx, cy, elev, axis);
        sprites.push({
          x: p.x,
          y: p.y,
          depth: p.depth,
          near: p.near,
          z: pt.z,
          rad: pt.lan ? 2.4 + pt.z * 2 : 1.2 + pt.z * 1.8,
          lan: !!pt.lan,
          dust: false,
        });
      }
    }
    sprites.sort(function (a, b) { return a.depth - b.depth; });

    for (i = 0; i < sprites.length; i++) {
      var s = sprites[i];
      // clip soft to snowglobe
      var dx = s.x - cx;
      var dy = s.y - cy;
      if (dx * dx + dy * dy > R * R * 1.15) continue;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.rad, 0, TAU);
      ctx.fillStyle = goldStar(s.z, s.near);
      if (s.lan) {
        ctx.shadowColor = 'rgba(255, 215, 100, 0.85)';
        ctx.shadowBlur = 8;
      } else if (!s.dust && s.z > 0.7) {
        ctx.shadowColor = 'rgba(201, 168, 76, 0.55)';
        ctx.shadowBlur = 4;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    ctx.fillStyle = 'rgba(201,168,76,0.75)';
    ctx.font = '8px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('gold ⟂ rings · above / below / around', 10, H - 28);
  }

  function boot() {
    bar();
    seedDust(280);
    load();
    function hookPi() {
      if (!window.GaiaPiBody || !window.GaiaPiBody.paint || window.GaiaPiBody.paint._fpWrapped) return;
      var prev = window.GaiaPiBody.paint;
      window.GaiaPiBody.paint = function (ctx, W, H, opts) {
        prev(ctx, W, H, opts);
        paint(ctx, W, H);
      };
      window.GaiaPiBody.paint._fpWrapped = true;
    }
    hookPi();
    setTimeout(hookPi, 700);
    setInterval(function () { if (!state.pts.length) load(); }, 60000);
  }

  window.GaiaFootprintRelief = { paint: paint, load: load, state: state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// redox/footprint-relief.js — OLD field EXPANDS OUT → bright celestial stars.
// Orbits = concentric rings IN plane.
// Old crust seed REFLECTS outward → Sagittarius, Libra, … (gold sky ⟂ rings).
(function () {
  if (window.GaiaFootprintRelief) return;
  var TAU = Math.PI * 2;
  var R_FRAC = (window.GaiaPiBody && window.GaiaPiBody.EARTH_R_FRAC) || 0.42;

  var LAYER_Z = {
    roads: 0.15, bus: 0.2, mail: 0.25, libraries: 0.35, schools: 0.45,
    hospitals: 0.55, trails: 0.65, parks: 0.75, anchor: 0.95, city: 0.4,
  };

  // Zodiac houses around the sphere (azimuth). Libra + Sagittarius = bright keys.
  var ZODIAC = [
    { name: 'Aries', bright: false },
    { name: 'Taurus', bright: false },
    { name: 'Gemini', bright: false },
    { name: 'Cancer', bright: false },
    { name: 'Leo', bright: false },
    { name: 'Virgo', bright: false },
    { name: 'Libra', bright: true },
    { name: 'Scorpio', bright: false },
    { name: 'Sagittarius', bright: true },
    { name: 'Capricorn', bright: false },
    { name: 'Aquarius', bright: false },
    { name: 'Pisces', bright: false },
  ];

  // Stick figures in local constellation frame (−1..1). Drawn on the bright reflections.
  var FIGURES = {
    Libra: [
      [-0.55, 0.15], [0.55, 0.15], [0, 0.55], [-0.55, 0.15], [-0.7, -0.55],
      [0.55, 0.15], [0.7, -0.55],
    ],
    Sagittarius: [
      [-0.2, 0.55], [0.15, 0.35], [0.45, 0.15], [0.2, -0.1], [-0.15, -0.05],
      [-0.35, 0.25], [-0.2, 0.55], [0.15, 0.35], [0.55, 0.45], [0.75, 0.2],
      [0.45, 0.15], [0.2, -0.1], [0.35, -0.45], [-0.15, -0.05], [-0.4, -0.4],
    ],
    Leo: [[-0.5, 0.1], [-0.2, 0.45], [0.2, 0.4], [0.55, 0.1], [0.3, -0.35], [-0.25, -0.3], [-0.5, 0.1]],
    Scorpio: [[-0.7, 0.2], [-0.4, 0.25], [-0.1, 0.15], [0.2, 0], [0.45, -0.2], [0.55, -0.45], [0.7, -0.35]],
    Gemini: [[-0.35, 0.5], [-0.35, -0.5], [-0.35, 0.1], [0.35, 0.1], [0.35, 0.5], [0.35, -0.5]],
    Virgo: [[-0.4, 0.5], [0, 0.35], [0.4, 0.5], [0, 0.35], [0, -0.2], [-0.25, -0.55], [0.25, -0.55]],
  };

  var state = {
    crust: null,
    illuminate: null,
    home: { lat: 42.6890292, lon: -84.5431238 },
    bbox: { w: -84.7, s: 42.6, e: -84.4, n: 42.82 },
    ready: false,
    pts: [],
    houses: [],
  };

  function goldBright(z, near) {
    z = Math.max(0, Math.min(1, z));
    near = near == null ? 0.6 : near;
    var r = Math.round(220 + z * 35);
    var g = Math.round(175 + z * 50 + near * 15);
    var b = Math.round(70 + z * 40);
    var a = 0.55 + z * 0.4 + near * 0.15;
    return 'rgba(' + r + ',' + g + ',' + b + ',' + Math.min(1, a).toFixed(3) + ')';
  }

  function goldDim(z) {
    z = Math.max(0, Math.min(1, z));
    return 'rgba(140,120,70,' + (0.08 + z * 0.12).toFixed(3) + ')';
  }

  function fetchJson(url) {
    return fetch(url, { cache: 'no-store' }).then(function (r) {
      return r.ok ? r.json() : null;
    }).catch(function () { return null; });
  }

  function houseOf(azi) {
    var t = ((azi % TAU) + TAU) % TAU;
    return Math.floor((t / TAU) * 12) % 12;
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
        var zz = pp.alive ? 0.9 : 0.4;
        if (pp.ping && typeof pp.ping.avg_ms === 'number') {
          zz = Math.min(1, 0.55 + 0.45 / (1 + pp.ping.avg_ms));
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
    buildHouses();
  }

  /** Cluster seeds into 12 zodiac houses → pick bright reflection anchors. */
  function buildHouses() {
    var buckets = [];
    var i;
    for (i = 0; i < 12; i++) buckets.push([]);
    var bb = state.bbox;
    var spanLon = Math.max(1e-6, bb.e - bb.w);
    var spanLat = Math.max(1e-6, bb.n - bb.s);
    for (i = 0; i < state.pts.length; i++) {
      var pt = state.pts[i];
      var nx = ((pt.lon - state.home.lon) / spanLon) * 2;
      var ny = ((pt.lat - state.home.lat) / spanLat) * 2;
      var azi = Math.atan2(ny, nx);
      var h = houseOf(azi);
      buckets[h].push({ pt: pt, azi: azi, nx: nx, ny: ny });
    }
    var houses = [];
    for (i = 0; i < 12; i++) {
      var z = ZODIAC[i];
      var bag = buckets[i];
      // sort by relief — brightest seeds become constellation vertices
      bag.sort(function (a, b) { return b.pt.z - a.pt.z; });
      var keep = Math.min(bag.length, z.bright ? 14 : 8);
      var stars = bag.slice(0, keep);
      houses.push({
        name: z.name,
        bright: z.bright,
        idx: i,
        azi0: (i + 0.5) * (TAU / 12),
        stars: stars,
      });
    }
    state.houses = houses;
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
            w: geode.city.bbox.west, s: geode.city.bbox.south,
            e: geode.city.bbox.east, n: geode.city.bbox.north,
          };
        }
      }
      if (proj && proj.realitySeed && proj.realitySeed.cornerBR) {
        var br = proj.realitySeed.cornerBR;
        if (typeof br.lat === 'number') state.home = { lat: br.lat, lon: br.lon };
      }
      if (state.crust && state.crust.bbox) {
        state.bbox = {
          w: state.crust.bbox[0], s: state.crust.bbox[1],
          e: state.crust.bbox[2], n: state.crust.bbox[3],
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
      '<h3><span>✦ FOOTPRINT · old→celestial expand</span>' +
      '<span class="sn-pill" id="sn-fp-count">…</span></h3>' +
      '<div class="sn-kv">old seed reflects OUT → Libra · Sagittarius · gold sky ⟂ rings</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' +
      '<a class="grx-vbtn active" href="http://127.0.0.1:3002/" target="_blank" rel="noopener">⧉ CAD :3002</a>' +
      '<a class="grx-vbtn" href="/data/lansing-crust.geojson" target="_blank" rel="noopener">crust</a>' +
      '<button class="grx-vbtn" type="button" id="sn-fp-reload">↻ reload</button>' +
      '</div>';
    el.querySelector('#sn-fp-reload').addEventListener('click', function () { load(); });
    var host = document.getElementById('hud-ouroboros') || document.getElementById('hud-stage');
    if (host) host.prepend(el);
    return el;
  }

  function syncPill() {
    var pill = document.getElementById('sn-fp-count');
    if (!pill) return;
    var bright = state.houses.filter(function (h) { return h.bright; }).map(function (h) { return h.name; });
    pill.textContent = state.pts.length + ' seed → ' + bright.join(' · ') + ' + zodiac';
  }

  function projectUVW(u, v, w, cx, cy, elev, axis) {
    var cosE = Math.cos(elev);
    var sinE = Math.sin(elev);
    var vScreen = v * cosE - w * sinE;
    var depth = v * sinE + w * cosE;
    var ca = Math.cos(axis);
    var sa = Math.sin(axis);
    return {
      x: cx + ca * u - sa * vScreen,
      y: cy + sa * u + ca * vScreen,
      depth: depth,
      near: Math.max(0, Math.min(1, 0.5 + depth * 0.5)),
    };
  }

  /** OLD seed — clustered near home (dim). */
  function seedUVW(lat, lon, z, R) {
    var bb = state.bbox;
    var spanLon = Math.max(1e-6, bb.e - bb.w);
    var spanLat = Math.max(1e-6, bb.n - bb.s);
    var nx = ((lon - state.home.lon) / spanLon) * 2;
    var ny = ((lat - state.home.lat) / spanLat) * 2;
    var mag = Math.sqrt(nx * nx + ny * ny);
    if (mag > 1) {
      nx /= mag;
      ny /= mag;
      mag = 1;
    }
    // OLD field sits tight — the blob that used to stick on the left
    var shell = R * (0.22 + 0.28 * mag);
    var azi = Math.atan2(ny, nx);
    var u = Math.cos(azi) * shell;
    var v = Math.sin(azi) * shell;
    var w = (0.35 * ny + (z - 0.4) * 0.5) * R * 0.35;
    return { u: u, v: v, w: w, azi: azi, mag: mag };
  }

  /**
   * REFLECTION expand — ray from @ through old seed → outer celestial shell.
   * Same direction, far out ABOVE/BELOW/AROUND the rings.
   */
  function reflectExpand(seed, z, R, houseAzi) {
    var len = Math.sqrt(seed.u * seed.u + seed.v * seed.v + seed.w * seed.w) || 1e-6;
    // push OUT to celestial shell
    var outR = R * (0.78 + 0.18 * z);
    var u = (seed.u / len) * outR;
    var v = (seed.v / len) * outR;
    var w = (seed.w / len) * outR;
    // bias house center so constellations gather (celestial houses)
    var hu = Math.cos(houseAzi) * outR * 0.15;
    var hv = Math.sin(houseAzi) * outR * 0.15;
    u = u * 0.85 + hu;
    v = v * 0.85 + hv;
    // amplify perpendicular so stars read ABOVE/BELOW the ring plane
    w = w * 1.35 + (z - 0.4) * R * 0.45;
    var len2 = Math.sqrt(u * u + v * v + w * w) || 1e-6;
    var maxR = R * 0.97;
    if (len2 > maxR) {
      var s = maxR / len2;
      u *= s; v *= s; w *= s;
    }
    return { u: u, v: v, w: w };
  }

  function paint(ctx, W, H) {
    if (!ctx || !W || !H || !state.ready) return;
    var T = window.GaiaTurn3d || { elev: Math.PI / 5, axis: Math.PI };
    var elev = typeof T.elev === 'number' ? T.elev : Math.PI / 5;
    var axis = typeof T.axis === 'number' ? T.axis : Math.PI;
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * R_FRAC;
    var i, j;

    // 1) OLD field — dim seed still sits (echo), NOT the stuck grey IR dump
    for (i = 0; i < state.pts.length; i++) {
      var pt = state.pts[i];
      var seed = seedUVW(pt.lat, pt.lon, pt.z, R);
      var sScr = projectUVW(seed.u, seed.v, seed.w, cx, cy, elev, axis);
      ctx.beginPath();
      ctx.arc(sScr.x, sScr.y, 0.9 + pt.z * 0.6, 0, TAU);
      ctx.fillStyle = goldDim(pt.z);
      ctx.fill();
    }

    // 2) EXPAND — bright new stars = reflections of old seeds into zodiac
    var sprites = [];
    var houseScr = []; // for labels + stick figures
    for (i = 0; i < state.houses.length; i++) {
      var house = state.houses[i];
      var verts = [];
      for (j = 0; j < house.stars.length; j++) {
        var st = house.stars[j];
        var sd = seedUVW(st.pt.lat, st.pt.lon, st.pt.z, R);
        var cel = reflectExpand(sd, st.pt.z, R, house.azi0);
        var scr = projectUVW(cel.u, cel.v, cel.w, cx, cy, elev, axis);
        sprites.push({
          x: scr.x, y: scr.y, depth: scr.depth, near: scr.near,
          z: st.pt.z, lan: !!st.pt.lan, bright: house.bright,
          house: house.name,
        });
        verts.push({ x: scr.x, y: scr.y, depth: scr.depth, z: st.pt.z });
      }
      houseScr.push({ house: house, verts: verts });
    }
    sprites.sort(function (a, b) { return a.depth - b.depth; });

    for (i = 0; i < sprites.length; i++) {
      var s = sprites[i];
      var dx = s.x - cx;
      var dy = s.y - cy;
      if (dx * dx + dy * dy > R * R * 1.2) continue;
      var rad = s.bright ? 2.2 + s.z * 2.4 : 1.3 + s.z * 1.6;
      if (s.lan) rad += 0.8;
      ctx.beginPath();
      ctx.arc(s.x, s.y, rad, 0, TAU);
      ctx.fillStyle = goldBright(s.z, s.near);
      if (s.bright || s.lan) {
        ctx.shadowColor = 'rgba(255,220,120,0.9)';
        ctx.shadowBlur = s.bright ? 12 : 6;
      }
      ctx.fill();
      ctx.shadowBlur = 0;
    }

    // 3) Constellation stick figures — Libra, Sagittarius, … from expanded stars
    for (i = 0; i < houseScr.length; i++) {
      var hs = houseScr[i];
      var H0 = hs.house;
      var fig = FIGURES[H0.name];
      if (!hs.verts.length) continue;

      // centroid + span of expanded stars in this house
      var mx = 0, my = 0;
      for (j = 0; j < hs.verts.length; j++) {
        mx += hs.verts[j].x;
        my += hs.verts[j].y;
      }
      mx /= hs.verts.length;
      my /= hs.verts.length;
      var span = 0;
      for (j = 0; j < hs.verts.length; j++) {
        var ddx = hs.verts[j].x - mx;
        var ddy = hs.verts[j].y - my;
        span = Math.max(span, Math.sqrt(ddx * ddx + ddy * ddy));
      }
      span = Math.max(span, R * (H0.bright ? 0.16 : 0.1));

      // connect nearest-neighbor among bright reflections (organic figure)
      if (hs.verts.length >= 2) {
        ctx.beginPath();
        var used = {};
        for (j = 0; j < hs.verts.length; j++) {
          var a = hs.verts[j];
          var best = -1, bestD = 1e9;
          for (var k = 0; k < hs.verts.length; k++) {
            if (k === j) continue;
            var key = Math.min(j, k) + ':' + Math.max(j, k);
            if (used[key]) continue;
            var b = hs.verts[k];
            var dd = (a.x - b.x) * (a.x - b.x) + (a.y - b.y) * (a.y - b.y);
            if (dd < bestD) {
              bestD = dd;
              best = k;
            }
          }
          if (best >= 0 && bestD < span * span * 2.5) {
            used[Math.min(j, best) + ':' + Math.max(j, best)] = 1;
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(hs.verts[best].x, hs.verts[best].y);
          }
        }
        ctx.strokeStyle = H0.bright
          ? 'rgba(255,215,120,0.55)'
          : 'rgba(201,168,76,0.22)';
        ctx.lineWidth = H0.bright ? 1.2 : 0.6;
        ctx.stroke();
      }

      // Classic stick overlay for named figures (Libra / Sagittarius / …)
      if (fig && H0.bright) {
        ctx.beginPath();
        for (j = 0; j < fig.length; j++) {
          var fx = mx + fig[j][0] * span;
          var fy = my + fig[j][1] * span;
          if (j === 0) ctx.moveTo(fx, fy);
          else ctx.lineTo(fx, fy);
        }
        ctx.strokeStyle = 'rgba(255,230,150,0.75)';
        ctx.lineWidth = 1.4;
        ctx.stroke();
        // figure vertices as brighter pearls
        for (j = 0; j < fig.length; j++) {
          ctx.beginPath();
          ctx.arc(mx + fig[j][0] * span, my + fig[j][1] * span, 2.4, 0, TAU);
          ctx.fillStyle = 'rgba(255,240,180,0.95)';
          ctx.shadowColor = 'rgba(255,200,80,1)';
          ctx.shadowBlur = 10;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // label celestials
      if (H0.bright || hs.verts.length >= 5) {
        ctx.fillStyle = H0.bright ? 'rgba(255,220,140,0.9)' : 'rgba(201,168,76,0.45)';
        ctx.font = (H0.bright ? 'bold 10px' : '8px') + ' "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(H0.name, mx, my - span - 6);
      }
    }

    ctx.fillStyle = 'rgba(255,215,120,0.8)';
    ctx.font = '8px "Courier New", monospace';
    ctx.textAlign = 'left';
    ctx.fillText('old seed → expand OUT · Libra · Sagittarius · gold ⟂ rings', 10, H - 28);
  }

  function boot() {
    bar();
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

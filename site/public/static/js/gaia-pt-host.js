// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * gaia-pt-host.js — NODE atomic · petalTongue WASM dogfood host.
 *
 * ONE loader for the GIS/globe faces. All Earth paint goes through
 * petal-tongue-wasm (render_binding_webgl / render_binding / render_binding_to_modality).
 * Canvas 2d is emergency-only when WASM fails to init.
 *
 * window.GaiaPtHost = { ready, wasm, init, renderWebgl, renderSvg, lithosphereBinding,
 *                       mercatorBinding, sphereBinding, status }
 */
(function (window, document) {
  'use strict';

  if (window.GaiaPtHost && window.GaiaPtHost._booted) return;

  var WASM_CANDIDATES = [
    '/wasm/petal_tongue_wasm.js',
    '/static/wasm/petal_tongue_wasm.js',
    '/js/../wasm/petal_tongue_wasm.js',
  ];

  var DEG = Math.PI / 180;
  var host = {
    _booted: true,
    ready: false,
    wasm: null,
    error: null,
    status: 'booting',
    lastIr: null,
    lastSvg: null,
  };

  function llToXyz(lat, lon, r) {
    r = r == null ? 1 : r;
    var phi = lat * DEG;
    var lam = lon * DEG;
    return [
      r * Math.cos(phi) * Math.cos(lam),
      r * Math.cos(phi) * Math.sin(lam),
      r * Math.sin(phi),
    ];
  }

  function len3(v) {
    return Math.sqrt(v[0] * v[0] + v[1] * v[1] + v[2] * v[2]) || 1;
  }
  function norm3(v) {
    var L = len3(v);
    return [v[0] / L, v[1] / L, v[2] / L];
  }
  function cross3(a, b) {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  }
  function dot3(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  /**
   * GEODE frame: rotate ECEF so home (surface null) is NADIR (0,-1,0) = under feet,
   * Gaia null stays at origin, zenith (antipode of home) is (0,+1,0) = sky.
   * Signal = radial inward: crust → core.
   */
  function makeGeodeBasis(homeLat, homeLon) {
    var nadir = norm3(llToXyz(homeLat, homeLon, 1)); // points from core toward feet
    // Want R * nadir = (0,-1,0). Build orthonormal basis.
    var down = [0, -1, 0];
    var axis = cross3(nadir, down);
    var axisLen = len3(axis);
    var c = dot3(nadir, down);
    if (axisLen < 1e-6) {
      // already aligned or opposite
      return c > 0
        ? { apply: function (v) { return v; } }
        : { apply: function (v) { return [v[0], -v[1], -v[2]]; } };
    }
    axis = [axis[0] / axisLen, axis[1] / axisLen, axis[2] / axisLen];
    var s = axisLen; // |nadir×down| = sin(theta) since both unit
    // Rodrigues: R = I + Ksin + K²(1-cos)  where K is skew(axis)
    var K = [
      [0, -axis[2], axis[1]],
      [axis[2], 0, -axis[0]],
      [-axis[1], axis[0], 0],
    ];
    var K2 = [
      [
        K[0][0] * K[0][0] + K[0][1] * K[1][0] + K[0][2] * K[2][0],
        K[0][0] * K[0][1] + K[0][1] * K[1][1] + K[0][2] * K[2][1],
        K[0][0] * K[0][2] + K[0][1] * K[1][2] + K[0][2] * K[2][2],
      ],
      [
        K[1][0] * K[0][0] + K[1][1] * K[1][0] + K[1][2] * K[2][0],
        K[1][0] * K[0][1] + K[1][1] * K[1][1] + K[1][2] * K[2][1],
        K[1][0] * K[0][2] + K[1][1] * K[1][2] + K[1][2] * K[2][2],
      ],
      [
        K[2][0] * K[0][0] + K[2][1] * K[1][0] + K[2][2] * K[2][0],
        K[2][0] * K[0][1] + K[2][1] * K[1][1] + K[2][2] * K[2][1],
        K[2][0] * K[0][2] + K[2][1] * K[1][2] + K[2][2] * K[2][2],
      ],
    ];
    var oc = 1 - c;
    function apply(v) {
      return [
        v[0] + s * (K[0][0] * v[0] + K[0][1] * v[1] + K[0][2] * v[2]) + oc * (K2[0][0] * v[0] + K2[0][1] * v[1] + K2[0][2] * v[2]),
        v[1] + s * (K[1][0] * v[0] + K[1][1] * v[1] + K[1][2] * v[2]) + oc * (K2[1][0] * v[0] + K2[1][1] * v[1] + K2[1][2] * v[2]),
        v[2] + s * (K[2][0] * v[0] + K[2][1] * v[1] + K[2][2] * v[2]) + oc * (K2[2][0] * v[0] + K2[2][1] * v[1] + K2[2][2] * v[2]),
      ];
    }
    return { apply: apply, nadir: nadir };
  }

  function mercatorXY(lat, lon, w, h) {
    var x = ((lon + 180) / 360) * w;
    var latCl = Math.max(-85, Math.min(85, lat));
    var n = Math.log(Math.tan(((90 + latCl) * Math.PI) / 360));
    var y = (h / 2) - (n * h) / (2 * Math.PI);
    return [x, y];
  }

  /**
   * Scatter3D GEODE — Gaia null at CENTER, surface null under feet (nadir),
   * sky zenith, plates on crust, signal crust→core.
   * Optional crustFc = Lansing GeoJSON FeatureCollection painted on r≈1.02.
   */
  function sphereBinding(litho, home, liveQuakes, crustFc) {
    var xs = [];
    var ys = [];
    var zs = [];
    var labels = [];
    var lat, lon, i, j, xyz, pl, q, r, ang, n, k, m, maxF, feat, layer, ring, line;
    var hLat = home && typeof home.lat === 'number' ? home.lat : 42.689;
    var hLon = home && typeof home.lon === 'number' ? home.lon : -84.543;
    var basis = makeGeodeBasis(hLat, hLon);

    function push(lat0, lon0, rad, label) {
      xyz = basis.apply(llToXyz(lat0, lon0, rad));
      xs.push(xyz[0]);
      ys.push(xyz[1]);
      zs.push(xyz[2]);
      labels.push(label);
    }

    // Gaia null — molten CORE at origin (many samples so IR keeps the sink)
    for (i = 0; i < 8; i++) {
      xs.push(0);
      ys.push(0);
      zs.push(0);
      labels.push('GAIA-NULL');
    }

    // Radial SIGNAL: crust (feet) → core (center)
    for (r = 0.05; r <= 1.0; r += 0.05) {
      xyz = basis.apply(llToXyz(hLat, hLon, r));
      xs.push(xyz[0]);
      ys.push(xyz[1]);
      zs.push(xyz[2]);
      labels.push(r > 0.9 ? 'SIGNAL·crust' : 'SIGNAL→core');
    }

    // Mantle cue shell (sparse — FootPrint owns the dense sky)
    for (lat = -60; lat <= 60; lat += 60) {
      for (lon = -180; lon < 180; lon += 60) {
        push(lat, lon, 0.55, 'mantle');
      }
    }

    // Crust shell (sparse grid — old dense CRUST features expand via FootPrint)
    for (lat = -80; lat <= 80; lat += 40) {
      for (lon = -180; lon < 180; lon += 40) {
        push(lat, lon, 0.97, 'shell');
      }
    }

    if (litho && litho.plates) {
      for (i = 0; i < litho.plates.length; i++) {
        pl = litho.plates[i];
        var local = pl.under_feet || pl.local || pl.id === 'north_america';
        for (j = 0; j < pl.coords.length; j++) {
          lon = pl.coords[j][0];
          lat = pl.coords[j][1];
          push(lat, lon, local ? 1.0 : 1.01, (local ? 'FEET:' : '') + pl.type + ':' + pl.id);
        }
      }
    }

    function pushQuake(q, tag) {
      r = 1.0 - Math.min(0.15, (q.depth_km || 10) / 4000);
      push(q.lat, q.lon, r, tag + ' M' + (q.mag || 0).toFixed(1));
    }
    if (litho && litho.quakes && litho.quakes.memory) {
      litho.quakes.memory.forEach(function (q) {
        pushQuake(q, 'mem');
      });
    }
    (liveQuakes || []).forEach(function (q) {
      pushQuake(q, 'live');
    });

    // Surface null = under feet (nadir ring)
    for (i = 0; i < 12; i++) {
      ang = (i / 12) * Math.PI * 2;
      var dlat = 0.08 * Math.cos(ang);
      var dlon = 0.08 * Math.sin(ang) / Math.max(0.2, Math.cos(hLat * DEG));
      push(hLat + dlat, hLon + dlon, 1.03, 'FEET·surface-null');
    }
    push(hLat, hLon, 1.04, 'HOME·nadir');

    // City GEODE crust — local Lansing image on the shell under/around feet
    function pushCoord(lon0, lat0, rad, label) {
      if (typeof lat0 !== 'number' || typeof lon0 !== 'number') return;
      if (lat0 < -90 || lat0 > 90 || lon0 < -180 || lon0 > 180) return;
      push(lat0, lon0, rad, label);
    }
    function walkGeom(geom, layer) {
      if (!geom) return;
      var t = geom.type;
      var c = geom.coordinates;
      var k, m, n;
      if (t === 'Point') pushCoord(c[0], c[1], 1.025, 'CRUST:' + layer);
      else if (t === 'MultiPoint') {
        for (k = 0; k < c.length; k++) pushCoord(c[k][0], c[k][1], 1.025, 'CRUST:' + layer);
      } else if (t === 'LineString') {
        for (k = 0; k < c.length; k += Math.max(1, Math.floor(c.length / 12))) {
          pushCoord(c[k][0], c[k][1], 1.02, 'CRUST:' + layer);
        }
      } else if (t === 'MultiLineString') {
        for (k = 0; k < c.length; k++) {
          var line = c[k];
          for (m = 0; m < line.length; m += Math.max(1, Math.floor(line.length / 8))) {
            pushCoord(line[m][0], line[m][1], 1.02, 'CRUST:' + layer);
          }
        }
      } else if (t === 'Polygon') {
        var ring = c[0] || [];
        for (k = 0; k < ring.length; k += Math.max(1, Math.floor(ring.length / 10))) {
          pushCoord(ring[k][0], ring[k][1], 1.03, 'CRUST:' + layer);
        }
      } else if (t === 'MultiPolygon') {
        for (k = 0; k < c.length; k++) {
          ring = (c[k] && c[k][0]) || [];
          for (m = 0; m < ring.length; m += Math.max(1, Math.floor(ring.length / 8))) {
            pushCoord(ring[m][0], ring[m][1], 1.03, 'CRUST:' + layer);
          }
        }
      }
    }
    if (crustFc && crustFc.features) {
      var maxF = Math.min(crustFc.features.length, 480);
      for (n = 0; n < maxF; n++) {
        var feat = crustFc.features[n];
        var layer = (feat.properties && feat.properties.geode_layer) || 'city';
        walkGeom(feat.geometry, layer);
      }
    }

    // Sky zenith (antipode of home) — form sky above, then rest of globe wraps
    push(-hLat, hLon + 180 > 180 ? hLon - 180 : hLon + 180, 1.12, 'SKY·zenith');
    for (i = 0; i < 16; i++) {
      ang = (i / 16) * Math.PI * 2;
      push(hLat * 0.2, hLon + (ang * 180) / Math.PI, 1.08, 'sky');
    }

    return {
      channel_type: 'scatter3d',
      id: 'node-atomic-geode',
      label: 'NODE atomic · Lansing GEODE · null-core',
      x: xs,
      y: ys,
      z: zs,
      point_labels: labels,
      x_label: 'X',
      y_label: 'Y·nadir↓',
      z_label: 'Z',
      unit: 'Earth radii',
    };
  }

  /**
   * 2D Scatter binding — conformal mercator plate of same lithosphere (unroll dogfood).
   */
  function mercatorBinding(litho, home, liveQuakes, w, h) {
    w = w || 800;
    h = h || 400;
    var xs = [];
    var ys = [];
    var labels = [];
    var i, j, pl, xy, q;

    if (litho && litho.plates) {
      for (i = 0; i < litho.plates.length; i++) {
        pl = litho.plates[i];
        for (j = 0; j < pl.coords.length; j++) {
          xy = mercatorXY(pl.coords[j][1], pl.coords[j][0], w, h);
          xs.push(xy[0]);
          ys.push(xy[1]);
          labels.push(pl.type);
        }
      }
    }

    function pushQ(q, tag) {
      xy = mercatorXY(q.lat, q.lon, w, h);
      xs.push(xy[0]);
      ys.push(xy[1]);
      labels.push(tag + q.mag);
    }
    if (litho && litho.quakes && litho.quakes.memory) {
      litho.quakes.memory.forEach(function (q) {
        pushQ(q, 'M');
      });
    }
    (liveQuakes || []).forEach(function (q) {
      pushQ(q, 'L');
    });
    if (home) {
      xy = mercatorXY(home.lat, home.lon, w, h);
      xs.push(xy[0]);
      ys.push(xy[1]);
      labels.push('HOME');
    }

    return {
      channel_type: 'scatter',
      id: 'node-atomic-mercator',
      label: 'NODE atomic · mercator lithosphere',
      x: xs,
      y: ys,
      point_labels: labels,
      x_label: 'λ',
      y_label: 'φ′',
      unit: 'px',
    };
  }

  async function loadWasmModule() {
    var lastErr = null;
    for (var i = 0; i < WASM_CANDIDATES.length; i++) {
      try {
        var mod = await import(WASM_CANDIDATES[i]);
        if (typeof mod.default === 'function') await mod.default();
        if (typeof mod.init === 'function') {
          try {
            mod.init();
          } catch (e) {
            /* optional */
          }
        }
        host.wasm = mod;
        host.ready = true;
        host.status = 'live';
        host.error = null;
        console.log('[GaiaPtHost] petalTongue WASM LIVE ·', WASM_CANDIDATES[i]);
        return mod;
      } catch (e) {
        lastErr = e;
      }
    }
    host.ready = false;
    host.status = 'fallback-canvas';
    host.error = String(lastErr && lastErr.message ? lastErr.message : lastErr);
    console.warn('[GaiaPtHost] WASM failed — canvas emergency only', host.error);
    return null;
  }

  var initPromise = null;
  function init() {
    if (!initPromise) initPromise = loadWasmModule();
    return initPromise;
  }

  function renderWebgl(binding, domain) {
    if (!host.wasm || typeof host.wasm.render_binding_webgl !== 'function') return null;
    try {
      var raw = host.wasm.render_binding_webgl(JSON.stringify(binding), domain || 'lithosphere');
      var ir = typeof raw === 'string' ? JSON.parse(raw) : raw;
      host.lastIr = ir;
      if (!ir || ir.error) {
        console.warn('[GaiaPtHost] render_binding_webgl', ir && ir.error);
        return null;
      }
      return ir;
    } catch (e) {
      console.warn('[GaiaPtHost] render_binding_webgl', e);
      return null;
    }
  }

  function renderSvg(binding, domain) {
    if (!host.wasm) return null;
    try {
      var fn =
        host.wasm.render_binding_to_modality ||
        host.wasm.render_binding ||
        null;
      if (!fn) return null;
      var raw =
        fn.length >= 3
          ? fn(JSON.stringify(binding), domain || 'lithosphere', 'svg')
          : fn(JSON.stringify(binding), domain || 'lithosphere');
      if (!raw || String(raw).indexOf('Error:') === 0 || String(raw).indexOf('{"error"') === 0) {
        console.warn('[GaiaPtHost] renderSvg', raw);
        return null;
      }
      host.lastSvg = raw;
      return raw;
    } catch (e) {
      console.warn('[GaiaPtHost] renderSvg', e);
      return null;
    }
  }

  /** When browser WebGL is unavailable, still dogfood PT IR onto a 2d canvas. */
  function paintIrCanvas2d(canvas, ir) {
    if (!canvas || !ir || ir.error) return false;
    var ctx = canvas.getContext('2d');
    if (!ctx) return false;
    var w = Math.max(2, canvas.clientWidth || (ir.viewport && ir.viewport[0]) || 640);
    var h = Math.max(2, canvas.clientHeight || (ir.viewport && ir.viewport[1]) || 480);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    var verts = ir.vertices || [];
    if (!verts.length) return false;
    var stride = verts.length % 7 === 0 ? 7 : 3;
    var vw = (ir.viewport && ir.viewport[0]) || 800;
    var vh = (ir.viewport && ir.viewport[1]) || 600;
    ctx.fillStyle = '#050a14';
    ctx.fillRect(0, 0, w, h);
    // soft globe disc
    ctx.beginPath();
    ctx.arc(w / 2, h / 2, Math.min(w, h) * 0.42, 0, Math.PI * 2);
    ctx.fillStyle = '#0a1628';
    ctx.fill();
    ctx.strokeStyle = 'rgba(88,166,255,0.35)';
    ctx.stroke();
    for (var i = 0; i + stride - 1 < verts.length; i += stride) {
      var x = verts[i];
      var y = verts[i + 1];
      var sx = (x / vw) * w;
      var sy = (y / vh) * h;
      var r = stride >= 7 ? verts[i + 3] : 0.35;
      var g = stride >= 7 ? verts[i + 4] : 0.75;
      var b = stride >= 7 ? verts[i + 5] : 1.0;
      var a = stride >= 7 ? verts[i + 6] : 0.9;
      ctx.fillStyle = 'rgba(' + Math.round(r * 255) + ',' + Math.round(g * 255) + ',' + Math.round(b * 255) + ',' + a + ')';
      ctx.beginPath();
      ctx.arc(sx, sy, 2.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = 'rgba(63,185,80,0.95)';
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillText('PT WASM LIVE · IR→canvas · NODE atomic', 12, h - 14);
    return true;
  }

  /**
   * Upload petalTongue WebGlScene IR — interleaved pos3+color4 (stride 7),
   * optional indices + draw_calls + view_projection (column-major 4×4).
   * Falls back to IR→2d when WebGL context cannot be acquired.
   */
  function paintWebglCanvas(canvas, ir) {
    if (!canvas || !ir || ir.error) return false;
    var gl =
      canvas._gaiaGl ||
      canvas.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true }) ||
      canvas.getContext('experimental-webgl', { alpha: true, antialias: true });
    if (!gl) return paintIrCanvas2d(canvas, ir);
    canvas._gaiaGl = gl;

    var w = Math.max(2, canvas.clientWidth || (ir.viewport && ir.viewport[0]) || 640);
    var h = Math.max(2, canvas.clientHeight || (ir.viewport && ir.viewport[1]) || 480);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0.02, 0.04, 0.09, 1);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);

    var verts = ir.vertices || [];
    if (!verts.length || typeof verts[0] !== 'number') return false;
    // petalTongue WebGlScene = 7 floats/vert (xyz + rgba). Fallback stride 3.
    var strideFloats = verts.length % 7 === 0 ? 7 : 3;
    var nVert = Math.floor(verts.length / strideFloats);
    if (!nVert) return false;

    var vs =
      'attribute vec3 aPos; attribute vec4 aCol; varying vec4 vCol;' +
      'uniform mat4 uVP; uniform vec2 uView; uniform float uMode;' +
      'void main(){' +
      '  if (uMode < 0.5) {' +
      '    float nx = (aPos.x / max(uView.x,1.0)) * 2.0 - 1.0;' +
      '    float ny = 1.0 - (aPos.y / max(uView.y,1.0)) * 2.0;' +
      '    gl_Position = vec4(nx, ny, clamp(aPos.z, -1.0, 1.0) * 0.01, 1.0);' +
      '  } else {' +
      '    gl_Position = uVP * vec4(aPos, 1.0);' +
      '  }' +
      '  vCol = aCol; gl_PointSize = 4.0;' +
      '}';
    var fs =
      'precision mediump float; varying vec4 vCol;' +
      'void main(){ gl_FragColor = vCol; }';

    function sh(t, src) {
      var s = gl.createShader(t);
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    var prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);

    var buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    var byteStride = strideFloats * 4;
    var locP = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(locP);
    gl.vertexAttribPointer(locP, 3, gl.FLOAT, false, byteStride, 0);
    var locC = gl.getAttribLocation(prog, 'aCol');
    if (locC >= 0) {
      if (strideFloats >= 7) {
        gl.enableVertexAttribArray(locC);
        gl.vertexAttribPointer(locC, 4, gl.FLOAT, false, byteStride, 12);
      } else {
        gl.disableVertexAttribArray(locC);
        gl.vertexAttrib4f(locC, 0.35, 0.85, 1.0, 0.9);
      }
    }

    var vp = ir.view_projection;
    var uVP = gl.getUniformLocation(prog, 'uVP');
    if (vp && vp.length === 16) gl.uniformMatrix4fv(uVP, false, new Float32Array(vp));
    else gl.uniformMatrix4fv(uVP, false, new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]));
    var vw = (ir.viewport && ir.viewport[0]) || w;
    var vh = (ir.viewport && ir.viewport[1]) || h;
    gl.uniform2f(gl.getUniformLocation(prog, 'uView'), vw, vh);
    // pixel-space IR (common for scatter/points) → viewport NDC; unit-sphere → VP matrix
    var mode = 0.0;
    if (nVert > 0) {
      var ax = Math.abs(verts[0]);
      var ay = Math.abs(verts[1]);
      if (ax <= 2.5 && ay <= 2.5) mode = 1.0;
    }
    gl.uniform1f(gl.getUniformLocation(prog, 'uMode'), mode);

    var indices = ir.indices || [];
    var draws = ir.draw_calls || [];
    if (indices.length && draws.length) {
      var ibo = gl.createBuffer();
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
      gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
      // WebGL1 may lack OES_element_index_uint — fall back to Uint16 if small
      var ext = gl.getExtension('OES_element_index_uint');
      var idxType = ext ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
      if (!ext) {
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
      }
      for (var d = 0; d < draws.length; d++) {
        var dc = draws[d];
        var topo = String(dc.topology || 'Points');
        var mode =
          topo === 'Triangles' || topo === 'triangles'
            ? gl.TRIANGLES
            : topo === 'Lines' || topo === 'lines'
              ? gl.LINES
              : gl.POINTS;
        var off = (dc.index_offset || 0) * (ext ? 4 : 2);
        gl.drawElements(mode, dc.index_count || 0, idxType, off);
      }
    } else {
      gl.drawArrays(gl.POINTS, 0, nVert);
    }
    return true;
  }

  function injectSvg(container, svgText) {
    if (!container || !svgText) return false;
    var wrap = container.querySelector('.gaia-pt-svg') || document.createElement('div');
    wrap.className = 'gaia-pt-svg';
    wrap.style.cssText =
      'position:absolute;inset:0;pointer-events:none;opacity:0.85;z-index:3;overflow:hidden;';
    wrap.innerHTML = svgText.indexOf('<svg') >= 0 ? svgText : '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%">' + svgText + '</svg>';
    if (!wrap.parentNode) {
      container.style.position = container.style.position || 'relative';
      container.appendChild(wrap);
    }
    return true;
  }

  host.init = init;
  host.sphereBinding = sphereBinding;
  host.mercatorBinding = mercatorBinding;
  host.lithosphereBinding = sphereBinding;
  host.renderWebgl = renderWebgl;
  host.renderSvg = renderSvg;
  host.paintWebglCanvas = paintWebglCanvas;
  host.paintIrCanvas2d = paintIrCanvas2d;
  host.injectSvg = injectSvg;
  host.llToXyz = llToXyz;

  window.GaiaPtHost = host;
  init();
})(window, document);

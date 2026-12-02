// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * globe-lithosphere.js — NODE atomic Earth face (dogfood petalTongue WASM).
 *
 * Primary: GaiaPtHost.render_binding_webgl → WebGL canvas
 * Secondary: GaiaPtHost SVG inject
 * Emergency only: canvas 2d sphere (marked NON-WASM)
 *
 * Requires /js/gaia-pt-host.js loaded first (ouroboros ensureLithosphereScript loads both).
 */
(function (window, document) {
  'use strict';

  var DEG = Math.PI / 180;
  var TAU = Math.PI * 2;
  var LITHO_URL = '/data/lithosphere.json';
  var SCENE_URL = '/data/scenes/earth-lithosphere.json';
  var CRUST_URL = '/data/lansing-crust.geojson';
  var HOME_URLS = [
    'http://127.0.0.1:3002/api/projects/southgate-samantha',
    'http://192.168.4.244:3002/api/projects/southgate-samantha',
    'https://footprint.primals.eco/api/projects/southgate-samantha',
  ];

  var state = {
    litho: null,
    scene: null,
    crust: null,
    home: null,
    liveQuakes: [],
    rotY: 0.35,
    rotX: 0.25,
    dragging: false,
    lastX: 0,
    lastY: 0,
    frame: 0,
    wasmPaintOk: false,
    breathRaf: 0,
    lastSphere2d: null,
    lastSphereGl: null,
  };

  function typeColor(t, litho) {
    var c = (litho && litho.type_colors) || {};
    return c[t] || '#58a6ff';
  }

  function projectSphere(lat, lon, cx, cy, R, rotX, rotY) {
    var phi = lat * DEG;
    var lam = lon * DEG;
    var cp = Math.cos(phi);
    var sp = Math.sin(phi);
    var cl = Math.cos(lam + rotY);
    var sl = Math.sin(lam + rotY);
    var x = cp * sl;
    var y = sp * Math.cos(rotX) - cp * cl * Math.sin(rotX);
    var z = sp * Math.sin(rotX) + cp * cl * Math.cos(rotX);
    var perspD = 2.6;
    var scale = perspD / (perspD - z * 0.75);
    return {
      x: cx + x * R * scale,
      y: cy - y * R * scale,
      z: z,
      scale: scale,
      visible: z > -0.15,
      depth: (1 + z) / 2,
    };
  }

  async function fetchJson(url) {
    try {
      var r = await fetch(url, { cache: 'no-store' });
      if (!r.ok) return null;
      return await r.json();
    } catch (e) {
      return null;
    }
  }

  async function loadHomeSeed() {
    for (var i = 0; i < HOME_URLS.length; i++) {
      var data = await fetchJson(HOME_URLS[i]);
      if (!data) continue;
      var seed = data.realitySeed || null;
      var br = seed && seed.cornerBR ? seed.cornerBR : null;
      if (!br && seed && seed.colorLock && seed.colorLock.red) {
        br = { lat: seed.colorLock.red.lat, lon: seed.colorLock.red.lon };
      }
      if (br && typeof br.lat === 'number') {
        state.home = {
          lat: br.lat,
          lon: br.lon,
          label: br.place || data.name || 'Southgate×Samantha',
          meters: seed && seed.meters ? seed.meters : null,
          href: 'https://footprint.primals.eco/',
        };
        return state.home;
      }
    }
    if (state.litho && state.litho.home) {
      state.home = {
        lat: state.litho.home.lat,
        lon: state.litho.home.lon,
        label: state.litho.home.label || 'home',
        href: 'https://footprint.primals.eco/',
      };
    }
    return state.home;
  }

  async function loadLiveQuakes() {
    var feed =
      (state.litho && state.litho.quakes && state.litho.quakes.live_feed) ||
      'https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson';
    var eq = await fetchJson(feed);
    if (!eq || !eq.features) return;
    state.liveQuakes = eq.features.slice(0, 12).map(function (f) {
      var c = f.geometry.coordinates;
      return {
        lon: c[0],
        lat: c[1],
        depth_km: c[2],
        mag: f.properties.mag,
        place: f.properties.place || '',
      };
    });
  }

  function bindDrag(canvas) {
    if (!canvas || canvas._lithoDrag) return;
    canvas._lithoDrag = true;
    canvas.style.cursor = 'grab';
    canvas.addEventListener('pointerdown', function (e) {
      state.dragging = true;
      state.lastX = e.clientX;
      state.lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = 'grabbing';
    });
    canvas.addEventListener('pointermove', function (e) {
      if (!state.dragging) return;
      state.rotY += (e.clientX - state.lastX) * 0.005;
      state.rotX = Math.max(-1.2, Math.min(1.2, state.rotX + (e.clientY - state.lastY) * 0.005));
      state.lastX = e.clientX;
      state.lastY = e.clientY;
    });
    canvas.addEventListener('pointerup', function (e) {
      state.dragging = false;
      canvas.style.cursor = 'grab';
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch (err) {}
    });
  }

  /** EMERGENCY canvas path — only when GaiaPtHost.ready === false */
  function drawEmergencyCanvas(ctx, W, H) {
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * 0.42;
    var litho = state.litho;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, W, H);
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.fillStyle = 'rgba(30,60,100,0.5)';
    ctx.fill();
    ctx.font = '11px ui-monospace, monospace';
    ctx.fillStyle = '#f85149';
    ctx.fillText('NON-WASM EMERGENCY · petalTongue offline', 12, 20);
    if (!litho) return;
    function proj(lat, lon) {
      return projectSphere(lat, lon, cx, cy, R, state.rotX, state.rotY);
    }
    litho.plates.forEach(function (pl) {
      ctx.beginPath();
      var started = false;
      pl.coords.forEach(function (c) {
        var p = proj(c[1], c[0]);
        if (!p.visible) {
          started = false;
          return;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = typeColor(pl.type, litho);
      ctx.globalAlpha = 0.5;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  function badge(ctx, W, H, mode) {
    ctx.font = '10px ui-monospace, monospace';
    ctx.fillStyle = mode === 'wasm' ? '#3fb950' : '#f85149';
    ctx.fillText(
      mode === 'wasm'
        ? 'SPHERE · NODE atomic · petalTongue WASM LIVE · GAIA@HOME'
        : 'SPHERE · NON-WASM emergency · GAIA@HOME',
      10,
      H - 12,
    );
  }

  /**
   * SNOWGLOBE glass = BACK/cross π-body aligned to GIS Earth FRONT.
   * R matches gaia-pt-host Earth disc (EARTH_R_FRAC = 0.42).
   */
  function paintSnowglobeGlass(ctx, W, H) {
    if (!ctx) return;
    var label = state.home && state.home.label ? state.home.label : '';
    var rFrac = (window.GaiaPiBody && window.GaiaPiBody.EARTH_R_FRAC) || 0.42;
    if (window.GaiaPiBody && typeof window.GaiaPiBody.paint === 'function') {
      window.GaiaPiBody.paint(ctx, W, H, {
        mode: 'snowglobe',
        clear: false,
        label: label,
        R: Math.min(W, H) * rFrac,
      });
      return;
    }
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * rFrac;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, TAU);
    ctx.strokeStyle = 'rgba(248,81,73,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  function paintEarthThenGlass(canvas2d, canvasGl, forceEarth) {
    if (!canvas2d) return;
    var ctx = canvas2d.getContext('2d');
    if (!ctx) return;
    var W = canvas2d.width;
    var H = canvas2d.height;
    var Pt = window.GaiaPtHost;
    var usedWasm = !!state.wasmPaintOk;

    // FRONT = GIS Earth (FootPrint lithosphere). Prefer gl; else IR→2d.
    if (forceEarth || state.frame % 8 === 0 || state.dragging || !state.wasmPaintOk) {
      if (Pt && Pt.ready && state.litho) {
        // crust NOT dumped on IR — FootPrint expands old seed → celestial stars
        var binding = Pt.sphereBinding(state.litho, state.home, state.liveQuakes, null);
        var ir = Pt.renderWebgl(binding, 'lithosphere');
        if (ir) {
          var glOk = false;
          if (canvasGl && !canvasGl._gaia2d) {
            var probe =
              canvasGl._gaiaGl ||
              canvasGl.getContext('webgl', {
                alpha: true,
                antialias: true,
                preserveDrawingBuffer: true,
              });
            if (probe) {
              canvasGl._gaiaGl = probe;
              glOk = !!Pt.paintWebglCanvas(canvasGl, ir);
              usedWasm = glOk;
            } else {
              canvasGl._gaia2d = true;
            }
          }
          if (!glOk) {
            usedWasm = !!(Pt.paintIrCanvas2d && Pt.paintIrCanvas2d(canvas2d, ir));
            state.irOn2d = usedWasm;
          } else {
            state.irOn2d = false;
            ctx.clearRect(0, 0, W, H);
          }
          state.wasmPaintOk = usedWasm;
        }
      } else if (!state.irOn2d) {
        drawEmergencyCanvas(ctx, W, H);
      }
    } else if (!state.irOn2d) {
      ctx.clearRect(0, 0, W, H);
    } else if (Pt && Pt.ready && state.litho) {
      var binding2 = Pt.sphereBinding(state.litho, state.home, state.liveQuakes, null);
      var ir2 = Pt.renderWebgl(binding2, 'lithosphere');
      if (ir2 && Pt.paintIrCanvas2d) Pt.paintIrCanvas2d(canvas2d, ir2);
    }

    // BACK/CROSS = π-body glass membrane (orthogonal snowglobe)
    paintSnowglobeGlass(ctx, W, H);
    // ORBITS = orrery redox injection (Klein π/4 bodies on nested shells)
    if (window.GaiaOrreryOrbits && typeof window.GaiaOrreryOrbits.paint === 'function') {
      window.GaiaOrreryOrbits.paint(ctx, W, H);
    }
    // FootPrint: old seed → expand OUT into Libra / Sagittarius gold celestials
    if (window.GaiaFootprintRelief && typeof window.GaiaFootprintRelief.paint === 'function') {
      window.GaiaFootprintRelief.paint(ctx, W, H);
    }
    badge(ctx, W, H, usedWasm ? 'wasm' : 'emergency');
  }

  function paintBreathOverlayOnly() {
    paintEarthThenGlass(state.lastSphere2d, state.lastSphereGl, false);
  }

  function ensureBreathLoop() {
    if (state.breathRaf) return;
    function tick() {
      state.breathRaf = requestAnimationFrame(tick);
      if (document.hidden) return;
      if (!state.lastSphere2d) return;
      paintBreathOverlayOnly();
    }
    state.breathRaf = requestAnimationFrame(tick);
  }

  function renderSphereFace(canvas2d, canvasGl) {
    state.frame++;
    if (canvas2d) state.lastSphere2d = canvas2d;
    if (canvasGl) state.lastSphereGl = canvasGl;
    var target = canvas2d || canvasGl;
    if (!target) return;
    bindDrag(canvas2d || canvasGl);
    ensureBreathLoop();
    var W = target.clientWidth || 640;
    var H = target.clientHeight || 520;
    if (canvas2d && (canvas2d.width !== W || canvas2d.height !== H)) {
      canvas2d.width = W;
      canvas2d.height = H;
    }
    if (canvasGl && (canvasGl.width !== W || canvasGl.height !== H)) {
      canvasGl.width = W;
      canvasGl.height = H;
    }

    // FRONT GIS Earth + BACK π glass → snowglobe volume (not Mercator)
    paintEarthThenGlass(canvas2d, canvasGl, true);
  }

  /** Mercator dogfood — PT SVG over merc canvas parent */
  function renderMercatorPt(mercCanvas) {
    var Pt = window.GaiaPtHost;
    if (!Pt || !Pt.ready || !state.litho || !mercCanvas) return false;
    var w = mercCanvas.clientWidth || 820;
    var h = mercCanvas.clientHeight || 400;
    var binding = Pt.mercatorBinding(state.litho, state.home, state.liveQuakes, w, h);
    var svg = Pt.renderSvg(binding, 'lithosphere');
    if (!svg) {
      var ir = Pt.renderWebgl(binding, 'lithosphere');
      // scatter2d may still produce verts — skip
      if (!ir) return false;
    }
    return Pt.injectSvg(mercCanvas.parentElement || mercCanvas, svg || '');
  }

  // kn-globe: prefer WASM status; plates only in emergency
  function drawModule(G, ctx) {
    if (!G || !ctx) return;
    var Pt = window.GaiaPtHost;
    if (Pt && Pt.ready) {
      // desk globe ornament — badge only; Earth IR owned by sphere face
      ctx.font = '8px monospace';
      ctx.fillStyle = 'rgba(63,185,80,0.5)';
      ctx.fillText('PT WASM', G.cx - 20, G.cy + G.R * 0.92);
      return;
    }
    if (!state.litho) return;
    // emergency plate sketch on kn-globe
    state.litho.plates.forEach(function (pl) {
      ctx.beginPath();
      var started = false;
      pl.coords.forEach(function (c) {
        var p = projectSphere(c[1], c[0], G.cx, G.cy, G.R, G.rotX || 0, G.rotY || 0);
        if (!p.visible) {
          started = false;
          return;
        }
        if (!started) {
          ctx.moveTo(p.x, p.y);
          started = true;
        } else ctx.lineTo(p.x, p.y);
      });
      ctx.strokeStyle = typeColor(pl.type, state.litho);
      ctx.globalAlpha = 0.3;
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.globalAlpha = 1;
    });
  }

  async function init() {
    if (window.GaiaPtHost && window.GaiaPtHost.init) await window.GaiaPtHost.init();
    state.litho = await fetchJson(LITHO_URL);
    state.scene = await fetchJson(SCENE_URL);
    state.crust = await fetchJson(CRUST_URL);
    await loadHomeSeed();
    await loadLiveQuakes();

    if (window.G && Array.isArray(window.G.drawModules)) {
      window.G.drawModules.push(drawModule);
    }

    window.GaiaLithosphere = {
      state: state,
      projectSphere: projectSphere,
      renderSphereFace: renderSphereFace,
      renderMercatorPt: renderMercatorPt,
      reloadHome: loadHomeSeed,
      reloadQuakes: loadLiveQuakes,
      reloadCrust: async function () {
        state.crust = await fetchJson(CRUST_URL);
        state.wasmPaintOk = false;
        return state.crust;
      },
      isWasm: function () {
        return !!(window.GaiaPtHost && window.GaiaPtHost.ready);
      },
    };

    console.log(
      '[lithosphere] NODE atomic · plates',
      state.litho ? state.litho.plates.length : 0,
      '· crust',
      state.crust && state.crust.features ? state.crust.features.length : 0,
      '· PT',
      window.GaiaPtHost && window.GaiaPtHost.status,
      '· home',
      state.home ? state.home.label : '—',
    );
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      init();
    });
  } else {
    init();
  }
})(window, document);

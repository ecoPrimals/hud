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
  var LITHO_URL = "/static/data/lithosphere.json";
  var SCENE_URL = "/static/data/scenes/earth-lithosphere.json";
  var CRUST_URL = "/static/data/lansing-crust.geojson";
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
   * EXECUTE: @ at DEAD CENTER of the sphere bubble — vortex drains into black-hole core.
   * Shared organism IP = o.69.0.96.O (π-body) — Gaia IS localhost for LAN/VPS/mesh/ALL.
   * Not a gate IP. Not local-only. Every view collapses here.
   */
  function paintAtHomeOverlay(ctx, W, H) {
    if (!ctx) return;
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * 0.42;

    var t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    // Breath ~12/min · Heartbeat ~72 BPM dual thump
    var breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 0.4);
    var heart =
      0.55 +
      0.45 * Math.max(0, Math.sin(t * Math.PI * 2.4)) +
      0.25 * Math.max(0, Math.sin(t * Math.PI * 2.4 - 0.35));
    var pulse = breath * 0.55 + heart * 0.45;

    // Drain cycle: @ ONLY at center — spins + collapses into black hole
    var drain = (t * 0.32) % 1;
    var drainEase = drain * drain * drain; // hard suck into hole
    var swirl = t * 4.2;
    // Locked to canvas center — never project to gate/home latlon
    var ax = cx;
    var ay = cy;

    // Outer sphere membrane (the big bubble)
    ctx.beginPath();
    ctx.arc(cx, cy, R * (0.98 + 0.02 * breath), 0, TAU);
    ctx.strokeStyle = 'rgba(88, 166, 255,' + (0.22 + 0.28 * breath).toFixed(3) + ')';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Concentric home rings — shrink toward black hole as drain rises
    for (var ring = 0; ring < 4; ring++) {
      var ringU = ring / 3;
      var ringR =
        R * (0.42 - ringU * 0.28) * (1 - drainEase * 0.92) * (1 + 0.03 * breath) +
        R * 0.02;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(2, ringR), 0, TAU);
      ctx.strokeStyle =
        'rgba(88, 166, 255,' + (0.45 - ringU * 0.1) * (1 - drainEase * 0.7) * pulse + ')';
      ctx.lineWidth = 1.4 - ringU * 0.25;
      ctx.stroke();
    }

    // Vortex arms — spiral into center
    for (var arm = 0; arm < 5; arm++) {
      ctx.beginPath();
      for (var s = 0; s <= 36; s++) {
        var u = s / 36;
        var ang = swirl + arm * (TAU / 5) + u * 4.5;
        var rr = R * (0.55 * (1 - u) * (1 - drainEase * 0.55) + 0.015);
        var x = cx + Math.cos(ang) * rr;
        var y = cy + Math.sin(ang) * rr;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle =
        'rgba(121, 192, 255,' + (0.1 + 0.28 * pulse * (1 - drainEase)).toFixed(3) + ')';
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Accretion mote cloud — dots drain into the hole
    for (var m = 0; m < 48; m++) {
      var mu = ((m * 0.618 + t * 0.15) % 1);
      var mDrain = Math.pow(mu, 1.4);
      var mang = swirl * 0.55 + m * 0.9;
      var mr = R * (0.5 * (1 - mDrain) * (1 - drainEase * 0.4) + 0.01);
      var mx = cx + Math.cos(mang) * mr;
      var my = cy + Math.sin(mang) * mr;
      ctx.beginPath();
      ctx.arc(mx, my, 1.1 + (1 - mDrain) * 1.4, 0, TAU);
      ctx.fillStyle =
        'rgba(201, 209, 217,' + (0.15 + 0.55 * (1 - mDrain) * (1 - drainEase * 0.5)).toFixed(3) + ')';
      ctx.fill();
    }

    // BLACK HOLE core — event horizon + blue accretion rim
    var coreR = Math.max(7, R * 0.05) * (1 + 0.18 * heart) * (0.85 + 0.35 * drainEase);
    var grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3.6);
    grd.addColorStop(0, 'rgba(0,0,0,1)');
    grd.addColorStop(0.28, 'rgba(0, 0, 0, 1)');
    grd.addColorStop(0.45, 'rgba(8, 16, 36, 0.98)');
    grd.addColorStop(0.62, 'rgba(56, 120, 220,' + (0.5 + 0.4 * heart).toFixed(3) + ')');
    grd.addColorStop(1, 'rgba(88, 166, 255, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 3.6, 0, TAU);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, TAU);
    ctx.fillStyle = '#000';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 1.2, 0, TAU);
    ctx.strokeStyle = 'rgba(121, 192, 255,' + (0.75 + 0.25 * heart).toFixed(3) + ')';
    ctx.lineWidth = 1.6 + heart;
    ctx.stroke();

    // THE @ — born large at center, spins, drains into the black hole
    var atAlpha = Math.max(0, 1 - drainEase * 1.15);
    var atSize = Math.round(R * (0.22 + 0.05 * pulse) * (1 - drainEase * 0.92));
    if (atSize >= 3 && atAlpha > 0.04) {
      ctx.save();
      ctx.translate(ax, ay);
      ctx.rotate(swirl * 0.55);
      ctx.globalAlpha = atAlpha;
      ctx.shadowColor = 'rgba(88, 166, 255, 0.9)';
      ctx.shadowBlur = 18 * (1 - drainEase);
      ctx.fillStyle = 'rgba(121, 192, 255, 0.98)';
      ctx.font = 'bold ' + atSize + 'px ui-monospace, Menlo, monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('@', 0, 1);
      ctx.restore();
    }

    // Shared π-body IP — organism localhost for ALL views (LAN / VPS / mesh / ALL)
    ctx.textAlign = 'center';
    ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(121, 192, 255, 0.95)';
    ctx.font = 'bold 14px ui-monospace, monospace';
    ctx.fillText('GAIA@HOME', cx, cy - R * 0.62);
    ctx.fillStyle = 'rgba(201, 209, 217, 0.95)';
    ctx.font = '13px ui-monospace, monospace';
    ctx.fillText('o . 6 9 . 0 . 9 6 . O', cx, cy - R * 0.62 + 18);
    ctx.fillStyle = 'rgba(139, 148, 158, 0.9)';
    ctx.font = '9px ui-monospace, monospace';
    ctx.fillText('π-body · shared localhost · LAN · VPS · mesh · ALL', cx, cy - R * 0.62 + 32);
    ctx.fillText('breath · heartbeat · @ drains into null', cx, cy + R * 0.58);
    if (state.home && state.home.label) {
      ctx.fillText(state.home.label, cx, cy + R * 0.58 + 12);
    }
    ctx.textAlign = 'start';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }

  /**
   * Primary paint: WASM WebGL on gl canvas; light annotation on 2d.
   */
  function paintBreathOverlayOnly() {
    var canvas2d = state.lastSphere2d;
    if (!canvas2d || !state.home) return;
    var ctx = canvas2d.getContext('2d');
    if (!ctx) return;
    // GPU owns sphere on gl canvas — 2d is transparent HUD; clear and restamp @HOME pulse
    if (!state.irOn2d) {
      ctx.clearRect(0, 0, canvas2d.width, canvas2d.height);
      var cx = canvas2d.width / 2;
      var cy = canvas2d.height / 2;
      var R = Math.min(canvas2d.width, canvas2d.height) * 0.42;
      if (state.litho && state.litho.quakes && state.litho.quakes.memory) {
        state.litho.quakes.memory.forEach(function (q) {
          var p = projectSphere(q.lat, q.lon, cx, cy, R, state.rotX, state.rotY);
          if (!p.visible) return;
          ctx.fillStyle = 'rgba(248,81,73,0.9)';
          ctx.font = '9px ui-monospace, monospace';
          ctx.fillText('M' + q.mag.toFixed(1), p.x + 6, p.y);
        });
      }
      paintAtHomeOverlay(ctx, canvas2d.width, canvas2d.height);
      badge(ctx, canvas2d.width, canvas2d.height, state.wasmPaintOk ? 'wasm' : 'emergency');
    } else {
      // IR baked into 2d — light restamp would smear; full face refresh occasionally
      if (state.frame % 4 === 0) renderSphereFace(state.lastSphere2d, state.lastSphereGl);
    }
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

    var Pt = window.GaiaPtHost;
    var usedWasm = false;
    var irOn2d = false;

    if (Pt && Pt.ready && state.litho) {
      var binding = Pt.sphereBinding(state.litho, state.home, state.liveQuakes, state.crust);
      // GPU shader uses static xyz; re-compile each ~8 frames when dragging
      if (state.dragging || state.frame % 8 === 0 || !state.wasmPaintOk) {
        var ir = Pt.renderWebgl(binding, 'lithosphere');
        if (ir) {
          // Real WebGL only on dedicated gl canvas (must not already be 2d-tainted)
          var glOk = false;
          if (canvasGl && !canvasGl._gaia2d) {
            var probe =
              canvasGl._gaiaGl ||
              canvasGl.getContext('webgl', { alpha: true, antialias: true, preserveDrawingBuffer: true });
            if (probe) {
              canvasGl._gaiaGl = probe;
              glOk = !!Pt.paintWebglCanvas(canvasGl, ir);
              usedWasm = glOk;
            } else {
              canvasGl._gaia2d = true; // never retry WebGL on this element
            }
          }
          // Visible dogfood: IR→2d on sphere cv (WebGL embeds often lack GPU here)
          if (!glOk && canvas2d) {
            usedWasm = !!(Pt.paintIrCanvas2d ? Pt.paintIrCanvas2d(canvas2d, ir) : Pt.paintWebglCanvas(canvas2d, ir));
            irOn2d = usedWasm;
          } else if (glOk) {
            irOn2d = false;
          }
        }
        state.wasmPaintOk = usedWasm;
        state.irOn2d = irOn2d;
      } else {
        usedWasm = state.wasmPaintOk;
        irOn2d = !!state.irOn2d;
      }
    }

    if (canvas2d) {
      var ctx = canvas2d.getContext('2d');
      if (!usedWasm) {
        drawEmergencyCanvas(ctx, canvas2d.width, canvas2d.height);
        paintAtHomeOverlay(ctx, canvas2d.width, canvas2d.height);
        badge(ctx, canvas2d.width, canvas2d.height, 'emergency');
      } else if (!irOn2d) {
        // Transparent HUD overlay — GPU owns the sphere; @HOME executes on top
        ctx.clearRect(0, 0, canvas2d.width, canvas2d.height);
        var cx = canvas2d.width / 2;
        var cy = canvas2d.height / 2;
        var R = Math.min(canvas2d.width, canvas2d.height) * 0.42;
        function proj(lat, lon) {
          return projectSphere(lat, lon, cx, cy, R, state.rotX, state.rotY);
        }
        if (state.litho && state.litho.quakes && state.litho.quakes.memory) {
          state.litho.quakes.memory.forEach(function (q) {
            var p = proj(q.lat, q.lon);
            if (!p.visible) return;
            ctx.fillStyle = 'rgba(248,81,73,0.9)';
            ctx.font = '9px ui-monospace, monospace';
            ctx.fillText('M' + q.mag.toFixed(1), p.x + 6, p.y);
          });
        }
        paintAtHomeOverlay(ctx, canvas2d.width, canvas2d.height);
        badge(ctx, canvas2d.width, canvas2d.height, 'wasm');
      } else {
        // IR already on 2d — still stamp @HOME so the law is visible
        paintAtHomeOverlay(ctx, canvas2d.width, canvas2d.height);
      }
    }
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

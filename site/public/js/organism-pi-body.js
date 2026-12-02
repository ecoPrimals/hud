// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * organism-pi-body.js — ONE shared organism image for ALL HUD doors.
 *
 * ORTHOGONAL SNOWGLOBE:
 *   FRONT  = GIS world globe (FootPrint lithosphere / petalTongue WASM) — volume
 *   BACK   = nested π-body shells — cross-section / glass membrane
 *   Superimpose + orthogonalize → sphere with volume, shape, displacement
 *   (real snowglobe — NOT a Mercator unroll of a globe)
 *
 * @ = INNER Gaia rot / Gaia-null core
 * shells = LAN → mesh → VPS·Willis → WAN → boundary (glass layers)
 * BLUE breath OUT → rim · RED beat IN ← rim pushback
 * organism IP = o.69.0.96.O
 */
(function (window) {
  'use strict';

  var TAU = Math.PI * 2;
  var ORGANISM_IP = 'o.69.0.96.O';
  var ORGANISM_GLYPH = 'o . 6 9 . 0 . 9 6 . O';
  // Match GIS Earth disc in gaia-pt-host paintIrCanvas2d (min*0.42)
  var EARTH_R_FRAC = 0.42;

  var LAYERS = [
    { id: 'core', r: 0.1, label: '@' },
    { id: 'lan', r: 0.28, label: 'LAN' },
    { id: 'mesh', r: 0.48, label: 'mesh' },
    { id: 'vps', r: 0.7, label: 'VPS·Willis' },
    { id: 'wan', r: 0.88, label: 'WAN' },
    { id: 'edge', r: 1.0, label: 'boundary' },
  ];

  function ellipsePath(ctx, cx, cy, rx, ry) {
    ctx.beginPath();
    if (ctx.ellipse) {
      ctx.ellipse(cx, cy, rx, ry, 0, 0, TAU);
    } else {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.arc(0, 0, rx, 0, TAU);
      ctx.restore();
    }
  }

  /**
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} W
   * @param {number} H
   * @param {object} [opts]
   * @param {'snowglobe'|'cross'|'solid'} [opts.mode='snowglobe']
   *   snowglobe = glass over GIS front (default on senses/litho)
   *   cross     = orthogonal back/cross view (elliptical foreshorten)
   *   solid     = opaque nested shells (at=home without Earth underlay)
   * @param {number} [opts.R] default aligns to GIS Earth disc
   * @param {boolean} [opts.clear=false]
   * @param {boolean} [opts.captions=true]
   * @param {string} [opts.label]
   */
  function paint(ctx, W, H, opts) {
    if (!ctx || !W || !H) return;
    opts = opts || {};
    if (opts.clear) ctx.clearRect(0, 0, W, H);

    var mode = opts.mode || 'snowglobe';
    var glass = mode === 'snowglobe' || mode === 'cross';
    var cx = opts.cx != null ? opts.cx : W / 2;
    var cy = opts.cy != null ? opts.cy : H / 2;
    // Align to GIS Earth radius — snowglobe glass sits on the same sphere
    var R = opts.R != null ? opts.R : Math.min(W, H) * EARTH_R_FRAC;
    if (R < 8) return;

    // COUNTER-IMPOSITION TURN — speck↔@↔antipode axis lifts 2D→3D
    // elev=0 face-on circle · elev=π/4 Klein turn · elev→π/2 edge-on sphere
    var T3 = window.GaiaTurn3d || { elev: 0.35, axis: Math.PI }; // default: slight 3D, axis→left speck
    var elev = typeof T3.elev === 'number' ? T3.elev : 0.35;
    var axis = typeof T3.axis === 'number' ? T3.axis : Math.PI;
    if (mode === 'cross') elev = Math.max(elev, Math.PI / 4);
    var squash = Math.max(0.08, Math.abs(Math.cos(elev)));

    var t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    var breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 0.4);
    var heartRaw = Math.max(0, Math.sin(t * Math.PI * 2.4));
    var heartDup = Math.max(0, Math.sin(t * Math.PI * 2.4 - 0.35));
    var heart = 0.55 + 0.45 * heartRaw + 0.25 * heartDup;
    var heartKick = Math.pow(heartRaw, 1.6);
    var swirl = t * 2.8;
    var redOrigin = R;

    // Ring in the turned plane: major axis = counter line through @
    function ring(rx, alpha, width, color) {
      var ry = rx * squash;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(axis);
      ellipsePath(ctx, 0, 0, rx, ry);
      ctx.strokeStyle = color.replace('A', alpha.toFixed(3));
      ctx.lineWidth = width;
      ctx.stroke();
      ctx.restore();
    }

    // Point on counter axis (u=+1 antipode / speck side uses u=-1 at left when axis=π)
    function axisPoint(u, r) {
      r = r == null ? R : r;
      return {
        x: cx + Math.cos(axis) * u * r,
        y: cy + Math.sin(axis) * u * r * squash,
      };
    }

    // Soft volume shade only in solid mode (snowglobe keeps Earth visible)
    if (!glass) {
      for (var li = LAYERS.length - 1; li >= 1; li--) {
        var outer = R * LAYERS[li].r;
        var inner = R * LAYERS[li - 1].r;
        var depthShade = ctx.createRadialGradient(cx, cy, inner, cx, cy, outer);
        var a0 = 0.16 * (1 - (li - 1) / (LAYERS.length - 1));
        var a1 = 0.05 * (1 - li / LAYERS.length);
        depthShade.addColorStop(0, 'rgba(0, 8, 24,' + a0.toFixed(3) + ')');
        depthShade.addColorStop(1, 'rgba(0, 12, 32,' + a1.toFixed(3) + ')');
        ctx.beginPath();
        ctx.arc(cx, cy, outer, 0, TAU);
        ctx.arc(cx, cy, inner, 0, TAU, true);
        ctx.fillStyle = depthShade;
        ctx.fill();
      }
    } else {
      // Snowglobe glass: faint atmosphere fill so Earth has depth without hiding plates
      var atm = ctx.createRadialGradient(cx, cy, R * 0.55, cx, cy, R * 1.06);
      atm.addColorStop(0, 'rgba(88,166,255,0)');
      atm.addColorStop(0.75, 'rgba(88,166,255,' + (0.03 + 0.04 * breath).toFixed(3) + ')');
      atm.addColorStop(1, 'rgba(121,192,255,' + (0.08 + 0.06 * breath).toFixed(3) + ')');
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.06, 0, TAU);
      ctx.fillStyle = atm;
      ctx.fill();
    }

    // BLUE BREATH OUT → rim (glass membrane pulse)
    var breathR = R * (0.12 + 0.88 * breath);
    var breathA = glass ? 0.12 + 0.2 * breath : 0.35 + 0.45 * breath;
    if (!glass) {
      var breathGlow = ctx.createRadialGradient(cx, cy, Math.max(1, breathR * 0.55), cx, cy, breathR);
      breathGlow.addColorStop(0, 'rgba(88, 166, 255, 0)');
      breathGlow.addColorStop(0.7, 'rgba(88, 166, 255,' + (0.06 + 0.1 * breath).toFixed(3) + ')');
      breathGlow.addColorStop(1, 'rgba(121, 192, 255,' + (0.18 + 0.22 * breath).toFixed(3) + ')');
      ctx.beginPath();
      ctx.arc(cx, cy, breathR, 0, TAU);
      ctx.fillStyle = breathGlow;
      ctx.fill();
    }
    ring(breathR, breathA, 1.5 + breath, 'rgba(88, 166, 255, A)');

    // Nested glass shells (orthogonal ellipses = volume)
    for (var i = 0; i < LAYERS.length; i++) {
      var L = LAYERS[i];
      if (L.id === 'edge') continue;
      var lr = R * L.r;
      var la = glass ? 0.22 + 0.12 * breath : 0.18 + 0.12 * breath;
      if (L.id === 'core') la = 0.45 + 0.25 * heart;
      ring(lr, la, L.id === 'core' ? 1.2 : 1, 'rgba(121, 192, 255, A)');
      if (L.id !== 'core') {
        var lab = axisPoint(1.05, lr);
        ctx.fillStyle = 'rgba(139, 148, 158,' + (glass ? '0.4' : '0.55') + ')';
        ctx.font = '8px "Courier New", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(L.label, lab.x + 4, lab.y);
      }
    }

    // ═══ COUNTER-IMPOSITION ═══
    // THE LINE through @ (speck ← @ → antipode) — turn axis for 3D-on-2D
    // axis=π → speck on LEFT rim (cosπ=-1)
    var speck = axisPoint(1, redOrigin);
    var anti = axisPoint(-1, redOrigin);
    ctx.beginPath();
    ctx.moveTo(speck.x, speck.y);
    ctx.lineTo(anti.x, anti.y);
    ctx.strokeStyle = 'rgba(121, 192, 255,' + (0.35 + 0.25 * breath).toFixed(3) + ')';
    ctx.lineWidth = 1.4;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    // perpendicular hint (latitude cut — proves the turn)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(axis + Math.PI / 2);
    ellipsePath(ctx, 0, 0, R * 0.15, R * 0.15 * squash);
    ctx.strokeStyle = 'rgba(201, 209, 217, 0.12)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // THE SPECK — counter pole on the rim (left when axis=π)
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, 5 + 2 * breath, 0, TAU);
    ctx.strokeStyle = 'rgba(121, 192, 255, 0.95)';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(88, 166, 255, 0.9)';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(speck.x, speck.y, 2, 0, TAU);
    ctx.fillStyle = 'rgba(121, 192, 255, 0.9)';
    ctx.fill();
    ctx.shadowBlur = 0;

    // STATIC RED RIM — dual ring pair (glass edge) foreshortened by the turn
    ring(redOrigin, 0.55 + 0.25 * breath, 2.2, 'rgba(248, 81, 73, A)');
    ring(redOrigin * 0.97, 0.35 + 0.2 * breath, 1.4, 'rgba(248, 81, 73, A)');

    // BOUNCING RED BEAT — from static rim inward
    var beatR = redOrigin * (1 - 0.38 * heartKick);
    ctx.shadowColor = 'rgba(248, 81, 73, 0.8)';
    ctx.shadowBlur = 10 * heartKick;
    ring(beatR, 0.2 + 0.75 * heartKick, 2 + 3 * heartKick, 'rgba(248, 81, 73, A)');
    ctx.shadowBlur = 0;
    if (heartKick > 0.05) {
      ring((redOrigin + beatR) * 0.5, 0.08 + 0.28 * heartKick, 1 + heartKick, 'rgba(248, 81, 73, A)');
    }
    // Point on turned ellipse (φ in plane, projected with elev squash along axis)
    function onEllipse(phi, r) {
      var ca = Math.cos(axis);
      var sa = Math.sin(axis);
      var xLocal = Math.cos(phi) * r;
      var yLocal = Math.sin(phi) * r * squash;
      return {
        x: cx + ca * xLocal - sa * yLocal,
        y: cy + sa * xLocal + ca * yLocal,
      };
    }
    if (heartKick > 0.15) {
      for (var sp = 0; sp < 8; sp++) {
        var sang = swirl * 0.15 + sp * (TAU / 8);
        var p0 = onEllipse(sang, redOrigin);
        var p1 = onEllipse(sang, beatR);
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(p1.x, p1.y);
        ctx.strokeStyle = 'rgba(248, 81, 73,' + (0.08 + 0.25 * heartKick).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    // Blue out-flow spokes (in turned plane)
    for (var bs = 0; bs < 6; bs++) {
      var bang = -swirl * 0.2 + bs * (TAU / 6);
      var b0 = onEllipse(bang, R * 0.12);
      var b1 = onEllipse(bang, breathR);
      ctx.beginPath();
      ctx.moveTo(b0.x, b0.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.strokeStyle = 'rgba(88, 166, 255,' + (0.05 + 0.12 * breath).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Core null under @ — smaller in snowglobe so Earth crust stays readable
    var coreR = Math.max(4, R * (glass ? 0.035 : 0.055)) * (1 + 0.12 * heartKick);
    var grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3.2);
    grd.addColorStop(0, 'rgba(0,0,0,' + (glass ? '0.85' : '1') + ')');
    grd.addColorStop(0.45, 'rgba(0,0,0,' + (glass ? '0.55' : '0.95') + ')');
    grd.addColorStop(0.7, 'rgba(56, 120, 220,' + (0.35 + 0.3 * heart).toFixed(3) + ')');
    grd.addColorStop(1, 'rgba(88, 166, 255, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 3.2, 0, TAU);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, TAU);
    ctx.fillStyle = '#000';
    ctx.fill();

    // @ — inner Gaia rot
    var atSize = Math.max(8, R * (glass ? 0.08 : 0.11) * (1 + 0.03 * breath));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(swirl * 0.4);
    ctx.shadowColor = 'rgba(121, 192, 255, 0.9)';
    ctx.shadowBlur = 14;
    ctx.strokeStyle = 'rgba(121, 192, 255, 0.98)';
    ctx.lineWidth = Math.max(1.4, atSize * 0.08);
    var ar = atSize * 0.38;
    ctx.beginPath();
    ctx.arc(0, 0, ar, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ar * 0.45, 0, TAU);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, ar, -0.2, Math.PI * 0.85);
    ctx.lineTo(ar * 1.15, ar * 0.55);
    ctx.stroke();
    ctx.restore();

    if (opts.captions === false) {
      ctx.shadowBlur = 0;
      return;
    }

    ctx.textAlign = 'center';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(121, 192, 255, 0.95)';
    ctx.font = 'bold 12px "Courier New", ui-monospace, monospace';
    ctx.fillText('GAIA@HOME', cx, cy - R * 0.72);
    ctx.fillStyle = 'rgba(201, 209, 217, 0.95)';
    ctx.font = '11px "Courier New", ui-monospace, monospace';
    ctx.fillText(ORGANISM_GLYPH, cx, cy - R * 0.72 + 14);
    ctx.fillStyle = 'rgba(139, 148, 158, 0.88)';
    ctx.font = '8px "Courier New", ui-monospace, monospace';
    ctx.fillText(
      glass
        ? 'speck↔@↔line = counter-axis · turn → 3D on 2D'
        : 'inner @ rot · nested shells · ONE image',
      cx,
      cy - R * 0.72 + 26
    );
    ctx.fillStyle = 'rgba(88, 166, 255, 0.7)';
    ctx.fillText('blue breath OUT → glass rim', cx, cy + R * 0.72);
    ctx.fillStyle = 'rgba(248, 81, 73, 0.7)';
    ctx.fillText('red beat IN ← rim pushback', cx, cy + R * 0.72 + 11);
    if (opts.label) {
      ctx.fillStyle = 'rgba(139, 148, 158, 0.65)';
      ctx.fillText(opts.label, cx, cy + R * 0.72 + 22);
    }
    ctx.textAlign = 'start';
  }

  function mount(hostEl, opts) {
    opts = opts || {};
    if (!hostEl) return null;
    var cv = hostEl.querySelector('canvas.gaia-pi-body');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'gaia-pi-body';
      cv.setAttribute('aria-label', 'GAIA@HOME snowglobe');
      cv.style.cssText =
        'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:6;';
      var pos = window.getComputedStyle(hostEl).position;
      if (pos === 'static' || !pos) hostEl.style.position = 'relative';
      hostEl.appendChild(cv);
    }
    var running = true;
    function frame() {
      if (!running) return;
      var rect = hostEl.getBoundingClientRect();
      var dpr = window.devicePixelRatio || 1;
      var W = Math.max(1, Math.floor(rect.width * dpr));
      var H = Math.max(1, Math.floor(rect.height * dpr));
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      var ctx = cv.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        // at=home: soft Earth disc as FRONT volume, then glass BACK/cross
        ctx.clearRect(0, 0, W, H);
        var R = Math.min(W, H) * (opts.rFrac || EARTH_R_FRAC);
        var cx = W / 2;
        var cy = H / 2;
        var g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.25, R * 0.1, cx, cy, R);
        g.addColorStop(0, '#1a3a28');
        g.addColorStop(0.55, '#0a1628');
        g.addColorStop(1, '#050a14');
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, TAU);
        ctx.fillStyle = g;
        ctx.fill();
        // crude lat/lon grid = GIS front cue
        ctx.strokeStyle = 'rgba(100,200,140,0.12)';
        ctx.lineWidth = 1;
        for (var lat = -60; lat <= 60; lat += 30) {
          var ry = R * Math.cos((lat * Math.PI) / 180) * 0.22 + R * 0.02;
          ellipsePath(ctx, cx, cy - R * Math.sin((lat * Math.PI) / 180) * 0.85, R * 0.98, Math.max(2, ry));
          ctx.stroke();
        }
        for (var mer = 0; mer < 6; mer++) {
          var a = (mer / 6) * Math.PI;
          ctx.beginPath();
          ctx.ellipse(cx, cy, R * Math.sin(a + 0.15) * 0.95 + 2, R * 0.98, 0, 0, TAU);
          ctx.stroke();
        }
        paint(ctx, W, H, {
          clear: false,
          mode: opts.mode || 'snowglobe',
          R: R,
          label: opts.label,
          captions: opts.captions !== false,
        });
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
    return {
      canvas: cv,
      stop: function () {
        running = false;
      },
    };
  }

  // Shared turn state — orrery π/4 advances elev (2D→3D)
  window.GaiaTurn3d = window.GaiaTurn3d || {
    elev: Math.PI / 5, // starting lift so volume already reads
    axis: Math.PI, // → left speck
    turn: function (steps) {
      steps = steps == null ? 1 : steps;
      this.elev = (this.elev + steps * (Math.PI / 4)) % Math.PI;
      return this.elev;
    },
  };

  window.GaiaPiBody = {
    paint: paint,
    mount: mount,
    ORGANISM_IP: ORGANISM_IP,
    ORGANISM_GLYPH: ORGANISM_GLYPH,
    EARTH_R_FRAC: EARTH_R_FRAC,
    LAYERS: LAYERS,
  };
})(window);

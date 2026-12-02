// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * organism-pi-body.js — ONE shared image for ALL HUD perspectives.
 *
 * senses#sphere · litho desk ouroboros · :8080/?at=home
 * are the SAME organism seen from different doors — this paints that image.
 *
 * @ = INNER Gaia rot at dead center
 * nested shells = LAN → mesh → VPS·Willis → WAN → boundary
 * BLUE breath OUT → edge · RED beat IN ← boundary pushback
 * organism IP = o.69.0.96.O (shared localhost · not a gate)
 */
(function (window) {
  'use strict';

  var TAU = Math.PI * 2;
  var ORGANISM_IP = 'o.69.0.96.O';
  var ORGANISM_GLYPH = 'o . 6 9 . 0 . 9 6 . O';

  var LAYERS = [
    { id: 'core', r: 0.1, label: '@' },
    { id: 'lan', r: 0.28, label: 'LAN' },
    { id: 'mesh', r: 0.48, label: 'mesh' },
    { id: 'vps', r: 0.7, label: 'VPS·Willis' },
    { id: 'wan', r: 0.88, label: 'WAN' },
    { id: 'edge', r: 1.0, label: 'boundary' },
  ];

  /**
   * Paint the shared π-body into any canvas context.
   * @param {CanvasRenderingContext2D} ctx
   * @param {number} W
   * @param {number} H
   * @param {object} [opts]
   * @param {number} [opts.cx] center x (default W/2)
   * @param {number} [opts.cy] center y (default H/2)
   * @param {number} [opts.R] outer radius (default min(W,H)*0.42)
   * @param {boolean} [opts.clear=false] clear rect first
   * @param {string} [opts.label] optional place label under caption
   * @param {boolean} [opts.captions=true]
   */
  function paint(ctx, W, H, opts) {
    if (!ctx || !W || !H) return;
    opts = opts || {};
    if (opts.clear) ctx.clearRect(0, 0, W, H);

    var cx = opts.cx != null ? opts.cx : W / 2;
    var cy = opts.cy != null ? opts.cy : H / 2;
    // Scale shells to fill the big bubble (~was 0.42 ≈ 80%; 0.52 meets the rim)
    var R = opts.R != null ? opts.R : Math.min(W, H) * 0.52;
    if (R < 8) return;

    var t = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
    var breath = 0.5 + 0.5 * Math.sin(t * Math.PI * 0.4);
    var heartRaw = Math.max(0, Math.sin(t * Math.PI * 2.4));
    var heartDup = Math.max(0, Math.sin(t * Math.PI * 2.4 - 0.35));
    var heart = 0.55 + 0.45 * heartRaw + 0.25 * heartDup;
    var heartKick = Math.pow(heartRaw, 1.6);
    var swirl = t * 2.8;

    // STATIC red boundary — the origin the beat always returns to / launches from
    var redOrigin = R;

    // Depth shadow-fill between shells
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

    // BLUE BREATH OUT → exact edge (redOrigin)
    var breathR = R * (0.1 + 0.9 * breath); // full exhale kisses the red boundary
    var breathGlow = ctx.createRadialGradient(cx, cy, Math.max(1, breathR * 0.55), cx, cy, breathR);
    breathGlow.addColorStop(0, 'rgba(88, 166, 255, 0)');
    breathGlow.addColorStop(0.7, 'rgba(88, 166, 255,' + (0.06 + 0.1 * breath).toFixed(3) + ')');
    breathGlow.addColorStop(1, 'rgba(121, 192, 255,' + (0.18 + 0.22 * breath).toFixed(3) + ')');
    ctx.beginPath();
    ctx.arc(cx, cy, breathR, 0, TAU);
    ctx.fillStyle = breathGlow;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, breathR, 0, TAU);
    ctx.strokeStyle = 'rgba(88, 166, 255,' + (0.35 + 0.45 * breath).toFixed(3) + ')';
    ctx.lineWidth = 1.5 + breath;
    ctx.stroke();

    // Nested layer rings (edge ring stays faint blue under the static red)
    for (var i = 0; i < LAYERS.length; i++) {
      var L = LAYERS[i];
      var lr = R * L.r;
      var isEdge = L.id === 'edge';
      var isCore = L.id === 'core';
      if (isEdge) continue; // edge = static red origin, drawn below
      ctx.beginPath();
      ctx.arc(cx, cy, lr, 0, TAU);
      if (isCore) {
        ctx.strokeStyle = 'rgba(121, 192, 255,' + (0.5 + 0.3 * heart).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
      } else {
        ctx.strokeStyle = 'rgba(88, 166, 255,' + (0.18 + 0.12 * breath).toFixed(3) + ')';
        ctx.lineWidth = 1;
      }
      ctx.stroke();
      if (!isCore) {
        ctx.fillStyle = 'rgba(139, 148, 158, 0.55)';
        ctx.font = '8px "Courier New", ui-monospace, monospace';
        ctx.textAlign = 'left';
        ctx.fillText(L.label, cx + lr + 4, cy - 2);
      }
    }

    // STATIC RED CIRCLE — fixed origin at the bubble rim (never moves)
    ctx.beginPath();
    ctx.arc(cx, cy, redOrigin, 0, TAU);
    ctx.strokeStyle = 'rgba(248, 81, 73,' + (0.55 + 0.25 * breath).toFixed(3) + ')';
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // BOUNCING RED BEAT — launches FROM redOrigin, collapses IN, returns to origin
    // heartKick=0 → radius == redOrigin (aligned). heartKick=1 → deepest inward.
    var beatR = redOrigin * (1 - 0.38 * heartKick);
    ctx.beginPath();
    ctx.arc(cx, cy, beatR, 0, TAU);
    ctx.strokeStyle = 'rgba(248, 81, 73,' + (0.2 + 0.75 * heartKick).toFixed(3) + ')';
    ctx.lineWidth = 2 + 3 * heartKick;
    ctx.shadowColor = 'rgba(248, 81, 73, 0.8)';
    ctx.shadowBlur = 10 * heartKick;
    ctx.stroke();
    ctx.shadowBlur = 0;
    // pressure echo between origin and beat (fill the pushback band)
    if (heartKick > 0.05) {
      var midR = (redOrigin + beatR) * 0.5;
      ctx.beginPath();
      ctx.arc(cx, cy, midR, 0, TAU);
      ctx.strokeStyle = 'rgba(248, 81, 73,' + (0.08 + 0.28 * heartKick).toFixed(3) + ')';
      ctx.lineWidth = 1 + heartKick;
      ctx.stroke();
    }
    if (heartKick > 0.15) {
      for (var sp = 0; sp < 8; sp++) {
        var sang = swirl * 0.15 + sp * (TAU / 8);
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(sang) * redOrigin, cy + Math.sin(sang) * redOrigin);
        ctx.lineTo(cx + Math.cos(sang) * beatR, cy + Math.sin(sang) * beatR);
        ctx.strokeStyle = 'rgba(248, 81, 73,' + (0.08 + 0.25 * heartKick).toFixed(3) + ')';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
    }

    // Blue out-flow spokes — stop at breath wave (toward red origin)
    for (var bs = 0; bs < 6; bs++) {
      var bang = -swirl * 0.2 + bs * (TAU / 6);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(bang) * (R * 0.12), cy + Math.sin(bang) * (R * 0.12));
      ctx.lineTo(cx + Math.cos(bang) * breathR, cy + Math.sin(bang) * breathR);
      ctx.strokeStyle = 'rgba(88, 166, 255,' + (0.06 + 0.14 * breath).toFixed(3) + ')';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Black-hole core under @
    var coreR = Math.max(6, R * 0.055) * (1 + 0.12 * heartKick);
    var grd = ctx.createRadialGradient(cx, cy, 0, cx, cy, coreR * 3.2);
    grd.addColorStop(0, 'rgba(0,0,0,1)');
    grd.addColorStop(0.4, 'rgba(0,0,0,0.95)');
    grd.addColorStop(0.65, 'rgba(56, 120, 220,' + (0.45 + 0.35 * heart).toFixed(3) + ')');
    grd.addColorStop(1, 'rgba(88, 166, 255, 0)');
    ctx.beginPath();
    ctx.arc(cx, cy, coreR * 3.2, 0, TAU);
    ctx.fillStyle = grd;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, coreR, 0, TAU);
    ctx.fillStyle = '#000';
    ctx.fill();

    // @ — INNER Gaia rot (draw as path so it never becomes a "p")
    var atSize = Math.max(10, R * (0.11 + 0.03 * breath + 0.02 * heartKick));
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(swirl * 0.4);
    ctx.shadowColor = 'rgba(121, 192, 255, 0.9)';
    ctx.shadowBlur = 16;
    ctx.strokeStyle = 'rgba(121, 192, 255, 0.98)';
    ctx.fillStyle = 'rgba(121, 192, 255, 0.98)';
    ctx.lineWidth = Math.max(1.5, atSize * 0.08);
    // Classic @ drawn with arc + stem so glyph is unambiguous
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
    ctx.font = 'bold 13px "Courier New", ui-monospace, monospace';
    ctx.fillText('GAIA@HOME', cx, cy - R * 0.62);
    ctx.fillStyle = 'rgba(201, 209, 217, 0.95)';
    ctx.font = '12px "Courier New", ui-monospace, monospace';
    ctx.fillText(ORGANISM_GLYPH, cx, cy - R * 0.62 + 16);
    ctx.fillStyle = 'rgba(139, 148, 158, 0.88)';
    ctx.font = '9px "Courier New", ui-monospace, monospace';
    ctx.fillText('inner @ rot · nested shells · ONE image · ALL HUD', cx, cy - R * 0.62 + 30);
    ctx.fillStyle = 'rgba(88, 166, 255, 0.75)';
    ctx.fillText('blue breath OUT → edge', cx, cy + R * 0.55);
    ctx.fillStyle = 'rgba(248, 81, 73, 0.75)';
    ctx.fillText('red beat IN ← boundary pushback', cx, cy + R * 0.55 + 12);
    if (opts.label) {
      ctx.fillStyle = 'rgba(139, 148, 158, 0.7)';
      ctx.fillText(opts.label, cx, cy + R * 0.55 + 24);
    }
    ctx.textAlign = 'start';
  }

  /** Mount a full-stage canvas painter (for index / gaia-home / home). */
  function mount(hostEl, opts) {
    opts = opts || {};
    if (!hostEl) return null;
    var cv = hostEl.querySelector('canvas.gaia-pi-body');
    if (!cv) {
      cv = document.createElement('canvas');
      cv.className = 'gaia-pi-body';
      cv.setAttribute('aria-label', 'GAIA@HOME nested π-body');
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
      var W = Math.max(1, Math.floor(rect.width * (window.devicePixelRatio || 1)));
      var H = Math.max(1, Math.floor(rect.height * (window.devicePixelRatio || 1)));
      if (cv.width !== W || cv.height !== H) {
        cv.width = W;
        cv.height = H;
      }
      var ctx = cv.getContext('2d');
      if (ctx) {
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        paint(ctx, W, H, {
          clear: true,
          R: Math.min(W, H) * (opts.rFrac || 0.52),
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

  window.GaiaPiBody = {
    paint: paint,
    mount: mount,
    ORGANISM_IP: ORGANISM_IP,
    ORGANISM_GLYPH: ORGANISM_GLYPH,
    LAYERS: LAYERS,
  };
})(window);

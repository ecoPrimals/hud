/**
 * stereo-chiasm.js — Binocular Optic Chiasm & Stereo Focus Lock
 *
 *   LEFT EYE  = Mobile  (CIS · near · polar · gyro/touch · 8 NestGate rings · ? ?? ??? O thumb hooks)
 *   RIGHT EYE = Browser (TRANS · far · cartesian · stage · HUD viewpoints)
 *   FOCUS     = THE HUD (Optic Chiasm convergence — stops floating & locks the HUD!)
 *
 * Why the HUD previously floated & stayed unlocked:
 *   1. float-off.js & pbody-orient.js drifted <body> into .float-off / data-body-state="floating" with no stereo anchor.
 *   2. #hud-terra (38.2% right polar iframe) floated over #hud-centre (pinned at 50vw instead of 30.9vw).
 *   3. #triOverlay / #triInfo ("eyes") ran synthetic Math.sin/cos ellipses disconnected from real mobile/browser eyes.
 *   4. #optic-chiasm was static links instead of a live binocular relay locking Left Eye (mobile) + Right Eye (browser).
 */
(function () {
  'use strict';
  if (window.GaiaStereoChiasm) return;

  var D = document;
  var W = window;
  var params = new URLSearchParams(W.location.search || '');

  var isSubframe = (W !== W.top);
  var roleStorageKey = isSubframe ? 'gaia_sub_eye_role' : 'gaia_top_eye_role';

  // ── 1. Eye Role & Chiasm Room Detection ──────────────────────────────────
  function detectEyeRole() {
    var qEye = (params.get('eye') || '').toLowerCase();
    if (qEye === 'left' || qEye === 'right') {
      if (!isSubframe && params.get('twin') !== '1') {
        try { sessionStorage.setItem(roleStorageKey, qEye); } catch (e) {}
      }
      return qEye;
    }
    if (!isSubframe) {
      try {
        var saved = sessionStorage.getItem(roleStorageKey);
        if (saved === 'left' || saved === 'right') return saved;
      } catch (e) {}
    }
    var path = (W.location.pathname || '').toLowerCase();
    if (path === '/sense' || path === '/sense.html' || path === '/left-eye' || path === '/iphone') return 'left';
    var reg = W.regime && W.regime.name;
    if (reg === 'single' || reg === 'watch') return 'left';
    if (/iPhone|iPod|Android.*Mobile|Windows Phone|Mobile/i.test(navigator.userAgent || '')) return 'left';
    if ((W.innerWidth || 1024) < 680) return 'left';
    return 'right';
  }

  function detectDeviceLabel(role) {
    var ua = navigator.userAgent || '';
    if (/iPhone/i.test(ua)) return 'iPhone · southGate';
    if (/Pixel/i.test(ua)) return 'Pixel · grapheneGate';
    if (/Android/i.test(ua)) return 'Android · mobile';
    if (params.get('twin') === '1') return 'Mobile Left-Eye Twin';
    return role === 'left' ? 'Mobile · Left Eye' : 'Browser · Right Eye';
  }

  function getChiasmCode() {
    var q = params.get('chiasm');
    if (q && /^[A-Za-z0-9_-]{3,24}$/.test(q)) {
      try { localStorage.setItem('gaia_chiasm_code', q.toLowerCase()); } catch (e) {}
      return q.toLowerCase();
    }
    try {
      var s = localStorage.getItem('gaia_chiasm_code');
      if (s && /^[A-Za-z0-9_-]{3,24}$/.test(s)) return s;
    } catch (e) {}
    return '';
  }

  var state = {
    eye: detectEyeRole(),
    device: '',
    chiasm: getChiasmCode(),
    serverChiasm: 'house',
    gx: 0.5,
    gy: 0.5,
    alpha: 0,
    beta: 45,
    gamma: 0,
    hasGyro: false,
    locked: false,
    vergence: 0,
    disparity: 0.3,
    leftOpen: false,
    rightOpen: false,
    leftPeer: null,
    rightPeer: null,
    focus: { x: 0.5, y: 0.5, view: 'centre', organ: 'chipmunk', layer: 'skin', klein: false, hook: null, hook_seq: 0 },
    lastHookSeq: 0,
    keepTerraOpen: false,
    twinOpen: false,
    pairModalOpen: false,
    pairRoute: 'pi-self', // 'pi-self' (northGate 192.168.4.147) | 'pi-east' (eastGate 192.168.4.248:8443) | 'wan' (hud.primals.eco)
    piLan: {
      self_ip: '192.168.4.147',
      self_gate: 'northGate',
      northGate: '192.168.4.147',
      eastGate: '192.168.4.248',
      grapheneGate: '192.168.9.217',
      grapheneLan: '192.168.4.249',
      pi_gate_port: 4197,
      gate_port: 8443
    }
  };
  state.device = detectDeviceLabel(state.eye);

  // ── Pure ISO/IEC 18004 QR Code + bingoCube [5×5×5] Encoder (Versions 1..6 Level L, up to 134 bytes) ──
  var QR_V_SPEC = [
    null,
    { size: 21, total: 26,  data: 19,  ecPerBlock: 7,  blocks: 1, align: [] },
    { size: 25, total: 44,  data: 34,  ecPerBlock: 10, blocks: 1, align: [6, 18] },
    { size: 29, total: 70,  data: 55,  ecPerBlock: 15, blocks: 1, align: [6, 22] },
    { size: 33, total: 100, data: 80,  ecPerBlock: 20, blocks: 1, align: [6, 26] },
    { size: 37, total: 134, data: 108, ecPerBlock: 26, blocks: 1, align: [6, 30] },
    { size: 41, total: 172, data: 136, ecPerBlock: 18, blocks: 2, align: [6, 34] }
  ];
  var GF_EXP = new Uint8Array(512), GF_LOG = new Uint8Array(256);
  (function initGF() {
    var x = 1;
    for (var i = 0; i < 255; i++) {
      GF_EXP[i] = x; GF_LOG[x] = i;
      x <<= 1; if (x & 0x100) x ^= 0x11d;
    }
    for (var j = 255; j < 512; j++) GF_EXP[j] = GF_EXP[j - 255];
  })();
  function gfMul(a, b) { return (a === 0 || b === 0) ? 0 : GF_EXP[GF_LOG[a] + GF_LOG[b]]; }
  function rsEncode(dataBytes, ecLen) {
    var gen = [1];
    for (var i = 0; i < ecLen; i++) {
      var next = new Array(gen.length + 1).fill(0);
      for (var j = 0; j < gen.length; j++) {
        next[j] ^= gen[j];
        next[j + 1] ^= gfMul(gen[j], GF_EXP[i]);
      }
      gen = next;
    }
    var msg = dataBytes.slice();
    for (var k = 0; k < ecLen; k++) msg.push(0);
    for (var p = 0; p < dataBytes.length; p++) {
      var coef = msg[p];
      if (coef !== 0) {
        for (var g = 0; g < gen.length; g++) msg[p + g] ^= gfMul(gen[g], coef);
      }
    }
    return msg.slice(dataBytes.length);
  }
  function encodeIsoQr(text) {
    var utf8 = [];
    for (var i = 0; i < text.length; i++) {
      var c = text.charCodeAt(i);
      if (c < 0x80) utf8.push(c);
      else if (c < 0x800) utf8.push(0xc0 | (c >> 6), 0x80 | (c & 0x3f));
      else utf8.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 0x3f), 0x80 | (c & 0x3f));
    }
    var ver = 1;
    while (ver <= 6 && utf8.length > QR_V_SPEC[ver].data - 2) ver++;
    if (ver > 6) { utf8 = utf8.slice(0, 132); ver = 6; }
    var spec = QR_V_SPEC[ver], N = spec.size;

    // Bit stream: 0100 (byte mode) + 8-bit length + bytes + terminator + pad 0xEC/0x11
    var bits = [];
    function pushBits(val, len) { for (var b = len - 1; b >= 0; b--) bits.push((val >> b) & 1); }
    pushBits(4, 4);
    pushBits(utf8.length, 8);
    utf8.forEach(function (b) { pushBits(b, 8); });
    for (var t = 0; t < 4 && bits.length < spec.data * 8; t++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    var dataCw = [];
    for (var bi = 0; bi < bits.length; bi += 8) {
      var byteVal = 0;
      for (var k = 0; k < 8; k++) byteVal = (byteVal << 1) | bits[bi + k];
      dataCw.push(byteVal);
    }
    var padIdx = 0;
    while (dataCw.length < spec.data) { dataCw.push(padIdx % 2 === 0 ? 0xec : 0x11); padIdx++; }

    var finalCw = [];
    if (spec.blocks === 1) {
      finalCw = dataCw.concat(rsEncode(dataCw, spec.ecPerBlock));
    } else {
      var half = spec.data / 2;
      var b1 = dataCw.slice(0, half), b2 = dataCw.slice(half);
      var e1 = rsEncode(b1, spec.ecPerBlock), e2 = rsEncode(b2, spec.ecPerBlock);
      for (var d = 0; d < half; d++) finalCw.push(b1[d], b2[d]);
      for (var e = 0; e < spec.ecPerBlock; e++) finalCw.push(e1[e], e2[e]);
    }

    var mat = [], res = [];
    for (var r = 0; r < N; r++) { mat.push(new Uint8Array(N)); res.push(new Uint8Array(N)); }
    function setMod(r, c, v) { if (r >= 0 && r < N && c >= 0 && c < N) { mat[r][c] = v ? 1 : 0; res[r][c] = 1; } }
    function placeFinder(r0, c0) {
      for (var dr = -1; dr <= 7; dr++) {
        for (var dc = -1; dc <= 7; dc++) {
          var inOuter = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
          var onRing = dr === 0 || dr === 6 || dc === 0 || dc === 6;
          var inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
          setMod(r0 + dr, c0 + dc, inOuter && (onRing || inCore));
        }
      }
    }
    placeFinder(0, 0); placeFinder(0, N - 7); placeFinder(N - 7, 0);
    if (spec.align.length) {
      for (var ai = 0; ai < spec.align.length; ai++) {
        for (var aj = 0; aj < spec.align.length; aj++) {
          var ar = spec.align[ai], ac = spec.align[aj];
          if ((ar < 9 && ac < 9) || (ar < 9 && ac > N - 10) || (ar > N - 10 && ac < 9)) continue;
          for (var dr2 = -2; dr2 <= 2; dr2++) {
            for (var dc2 = -2; dc2 <= 2; dc2++) {
              setMod(ar + dr2, ac + dc2, Math.max(Math.abs(dr2), Math.abs(dc2)) !== 1);
            }
          }
        }
      }
    }
    for (var ti = 8; ti < N - 8; ti++) {
      if (!res[6][ti]) setMod(6, ti, ti % 2 === 0);
      if (!res[ti][6]) setMod(ti, 6, ti % 2 === 0);
    }
    setMod(4 * ver + 9, 8, 1); // dark module
    // Reserve format areas
    for (var fi = 0; fi < 9; fi++) {
      if (!res[8][fi]) res[8][fi] = 1;
      if (!res[fi][8]) res[fi][8] = 1;
    }
    for (var fj = 0; fj < 8; fj++) {
      res[8][N - 1 - fj] = 1;
      res[N - 1 - fj][8] = 1;
    }

    // Zig-zag upward/downward placement + Mask 0 ((r + c) % 2 === 0)
    var cwBits = [];
    finalCw.forEach(function (b) { for (var k = 7; k >= 0; k--) cwBits.push((b >> k) & 1); });
    var bitPtr = 0, upward = true;
    for (var col = N - 1; col >= 1; col -= 2) {
      if (col === 6) col--;
      for (var step = 0; step < N; step++) {
        var row = upward ? (N - 1 - step) : step;
        for (var dx = 0; dx < 2; dx++) {
          var cc = col - dx;
          if (!res[row][cc]) {
            var bit = bitPtr < cwBits.length ? cwBits[bitPtr++] : 0;
            if ((row + cc) % 2 === 0) bit ^= 1;
            mat[row][cc] = bit;
          }
        }
      }
      upward = !upward;
    }

    // Format Info for Level L (01), Mask 0 (000) => 0x77C4 (111011111000100)
    var fmt = 0x77c4;
    var fCoordsA = [[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[8,7],[8,8],[7,8],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8]];
    for (var q = 0; q < 15; q++) {
      var fb = (fmt >> (14 - q)) & 1;
      mat[fCoordsA[q][0]][fCoordsA[q][1]] = fb;
      if (q < 7) mat[N - 1 - q][8] = fb;
      else mat[8][N - 15 + q] = fb;
    }
    return { size: N, modules: mat, version: ver };
  }

  function bingoHashCoords(str) {
    var h = 2166136261;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    h >>>= 0;
    return {
      x: (h % 5) + 1,
      y: ((h >> 4) % 5) + 1,
      z: ((h >> 8) % 5) + 1,
      hex: ('00000000' + h.toString(16)).slice(-8)
    };
  }

  function renderBingoCubeQr(canvas, urlText) {
    if (!canvas) return null;
    var qr = encodeIsoQr(urlText);
    var bc = bingoHashCoords(urlText);
    var quiet = 4;
    var totalMods = qr.size + quiet * 2;
    var scale = Math.max(4, Math.floor(204 / totalMods));
    var pxSize = totalMods * scale;
    canvas.width = pxSize;
    canvas.height = pxSize;
    var ctx = canvas.getContext('2d');

    // High-contrast crisp ivory/white quiet zone so GrapheneOS Pixel 8a camera locks in <80ms
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(0, 0, pxSize, pxSize);

    for (var r = 0; r < qr.size; r++) {
      for (var c = 0; c < qr.size; c++) {
        if (!qr.modules[r][c]) continue;
        // Tint the 3 finder-eye 3×3 inner cores with dark high-contrast bingoCube chromatic ink (keeps luminance < 0.18 for 100% QR compliance!)
        var inTL = (r >= 2 && r <= 4 && c >= 2 && c <= 4);
        var inTR = (r >= 2 && r <= 4 && c >= qr.size - 5 && c <= qr.size - 3);
        var inBL = (r >= qr.size - 5 && r <= qr.size - 3 && c >= 2 && c <= 4);
        ctx.fillStyle = inTL ? '#0f5132' : inTR ? '#1e1b4b' : inBL ? '#3b0764' : '#090d16';
        ctx.fillRect((c + quiet) * scale, (r + quiet) * scale, scale, scale);
      }
    }
    return bc;
  }

  var bc = null;
  try {
    if (W.BroadcastChannel) bc = new BroadcastChannel('gaia-stereo-chiasm');
  } catch (e) {}

  // ── 2. Styles: Fix #hud-terra Collision, Float-Off Lock, Chiasm Bar & Reticle ──
  function injectStyles() {
    if (D.getElementById('gaia-stereo-chiasm-css')) return;
    var st = D.createElement('style');
    st.id = 'gaia-stereo-chiasm-css';
    st.textContent = [
      /* Fix #hud-terra (38.2% polar pane) colliding with #hud-centre / #hud-null at 50vw! */
      'body.has-polar-pane:not([data-hud-view="orrery"]) #hud-centre,',
      'body.has-polar-pane:not([data-hud-view="orrery"]) #hud-null,',
      'body.has-polar-pane:not([data-hud-view="orrery"]) #hud-null-orbit {',
      '  left: calc(var(--phi-major, 61.8%) * 0.5) !important;',
      '}',
      /* When Binocular Stereo is LOCKED (Mobile = Left Eye holds the polar body, Browser = Right Eye holds the full HUD focus): */
      'body[data-stereo="locked"][data-eye-role="right"]:not(.keep-terra-pane) #hud-terra { display: none !important; }',
      'body[data-stereo="locked"][data-eye-role="right"]:not(.keep-terra-pane) #hud-stage {',
      '  width: 100% !important; max-width: min(1280px, 96vw) !important; margin: 0 auto !important; padding-right: 0 !important;',
      '}',
      'body[data-stereo="locked"] {',
      '  --hud-dusk: 0 !important;',
      '}',
      'body[data-stereo="locked"] #float-off { opacity: 0 !important; transition: opacity .35s ease; }',
      'nav.gaia-nav[data-helix-own] { background: transparent !important; -webkit-backdrop-filter: none !important; backdrop-filter: none !important; border-bottom-color: transparent !important; }',
      /* Plumb Null-Polar Axis Lock: never let helix-twist tilt the Nav, HUD Bar, Tube Cross-Body, Corona, or Chiasm SVG off-kilter! */
      'nav.gaia-nav, #hud-one, #tube-cross-svg, #ng-corona-svg, #triOverlay svg, svg[data-polar-locked="1"] { transform: none !important; rotate: 0deg !important; }',
      'body[data-stereo="locked"] #hud-one {',
      '  border-color: rgba(90, 184, 122, .55) !important;',
      '  box-shadow: 0 0 0 1px rgba(90, 184, 122, .22), 0 8px 28px rgba(0, 0, 0, .55) !important;',
      '}',
      /* Status badge inside #hud-one */
      '#stereo-hud-pill {',
      '  display: inline-flex; align-items: center; gap: 6px; padding: 3px 10px; border-radius: 999px;',
      '  font: 600 10px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; cursor: pointer;',
      '  border: 1px solid rgba(210, 153, 34, .45); background: rgba(210, 153, 34, .10); color: #f2cc60;',
      '  white-space: nowrap; transition: all .25s ease;',
      '}',
      '#stereo-hud-pill.locked {',
      '  border-color: rgba(63, 185, 80, .65); background: rgba(63, 185, 80, .14); color: #7ee787;',
      '  box-shadow: 0 0 14px rgba(63, 185, 80, .22);',
      '}',
      /* Upgraded #optic-chiasm bar */
      '#optic-chiasm.stereo-chiasm-bar {',
      '  position: fixed !important; bottom: 8px !important; left: 50% !important; transform: translateX(-50%) !important;',
      '  z-index: 1002 !important; display: flex !important; flex-wrap: nowrap; align-items: center; gap: 8px !important;',
      '  padding: 5px 12px !important; border-radius: 999px !important; background: rgba(8, 11, 16, .94) !important;',
      '  border: 1px solid rgba(139, 148, 158, .28) !important; backdrop-filter: blur(10px);',
      '  font: 11px/1.3 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace !important; max-width: calc(100vw - 12px);',
      '}',
      '#optic-chiasm.stereo-chiasm-bar.locked {',
      '  border-color: rgba(63, 185, 80, .58) !important;',
      '  box-shadow: 0 0 22px rgba(63, 185, 80, .20), 0 4px 18px rgba(0,0,0,.65) !important;',
      '}',
      '.sc-eye-chip {',
      '  display: inline-flex; align-items: center; gap: 5px; padding: 3px 9px; border-radius: 999px;',
      '  border: 1px solid rgba(255,255,255,.12); color: #8b949e; background: rgba(255,255,255,.03);',
      '  white-space: nowrap; font-size: 10px;',
      '}',
      '.sc-eye-chip.left.open { border-color: rgba(163, 113, 247, .55); color: #d2a8ff; background: rgba(163, 113, 247, .13); }',
      '.sc-eye-chip.right.open { border-color: rgba(88, 166, 255, .55); color: #79c0ff; background: rgba(88, 166, 255, .13); }',
      '.sc-eye-chip.me { font-weight: 700; }',
      '.sc-focus-core {',
      '  display: inline-flex; align-items: center; gap: 6px; padding: 4px 11px; border-radius: 999px;',
      '  border: 1px solid rgba(210, 153, 34, .45); background: rgba(210, 153, 34, .10); color: #f2cc60;',
      '  font-weight: 700; font-size: 10.5px; cursor: pointer; white-space: nowrap;',
      '}',
      '.sc-focus-core.locked {',
      '  border-color: rgba(63, 185, 80, .7); background: rgba(63, 185, 80, .16); color: #7ee787;',
      '}',
      '.sc-btn {',
      '  font: 600 10px/1.2 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;',
      '  padding: 4px 9px; border-radius: 999px; border: 1px solid rgba(255,255,255,.16);',
      '  background: rgba(22, 27, 34, .9); color: #c9d1d9; cursor: pointer; white-space: nowrap;',
      '}',
      '.sc-btn:hover { border-color: #58a6ff; color: #fff; }',
      '.sc-btn.active { border-color: #3fb950; color: #7ee787; background: rgba(63,185,80,.15); }',
      /* Binocular HUD Focal Reticle */
      '#chiasm-focus-reticle {',
      '  position: fixed; left: 50%; top: 50%; width: 44px; height: 44px; margin: -22px 0 0 -22px;',
      '  border-radius: 50%; border: 1.5px dashed rgba(242, 204, 96, .45); pointer-events: none; z-index: 995;',
      '  transition: left .18s ease-out, top .18s ease-out, width .25s, height .25s, border-color .25s, opacity .3s;',
      '  opacity: .55; display: flex; align-items: center; justify-content: center;',
      '}',
      '#chiasm-focus-reticle::after {',
      '  content: ""; width: 5px; height: 5px; border-radius: 50%; background: #f2cc60; opacity: .75;',
      '}',
      'body[data-stereo="locked"] #chiasm-focus-reticle {',
      '  width: 28px; height: 28px; margin: -14px 0 0 -14px; border-style: solid;',
      '  border-color: rgba(126, 231, 135, .85); box-shadow: 0 0 18px rgba(63, 185, 80, .35); opacity: .9;',
      '}',
      'body[data-stereo="locked"] #chiasm-focus-reticle::after { background: #7ee787; box-shadow: 0 0 8px #7ee787; }',
      /* Pairing & bingoCube QR Modal */
      '#sc-pair-modal {',
      '  position: fixed; bottom: 52px; left: 50%; transform: translateX(-50%); z-index: 1005;',
      '  width: min(560px, 95vw); background: rgba(9, 13, 20, .98); border: 1.5px solid rgba(74, 222, 128, .55);',
      '  border-radius: 16px; padding: 14px 16px; color: #c9d1d9; box-shadow: 0 20px 60px rgba(0,0,0,.88);',
      '  font: 11px/1.45 ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; display: none;',
      '}',
      '#sc-pair-modal.open { display: block; }',
      '#sc-pair-modal h4 { margin: 0 0 8px; font-size: 12px; color: #4ade80; letter-spacing: .05em; display: flex; align-items: center; justify-content: space-between; }',
      '.sc-bingo-grid { display: grid; grid-template-columns: 186px minmax(0, 1fr); gap: 14px; align-items: center; }',
      '@media (max-width: 540px) { .sc-bingo-grid { grid-template-columns: 1fr; justify-items: center; } }',
      '.sc-bingo-card {',
      '  background: linear-gradient(145deg, #111927, #070a10); border: 1.5px solid rgba(250, 204, 21, .55);',
      '  border-radius: 12px; padding: 8px; text-align: center; box-shadow: 0 0 24px rgba(74, 222, 128, .14);',
      '}',
      '#sc-bingocube-qr { width: 168px; height: 168px; border-radius: 6px; image-rendering: pixelated; display: block; margin: 0 auto; }',
      '.sc-bingo-meta { margin-top: 5px; font-size: 9.5px; color: #fde68a; letter-spacing: .04em; }',
      '.sc-route-pills { display: flex; flex-wrap: wrap; gap: 5px; margin: 6px 0; }',
      '.sc-route-btn {',
      '  background: #0d131d; color: #9ca3af; border: 1px solid #283548; border-radius: 7px;',
      '  padding: 4px 8px; font: 10px ui-monospace, monospace; cursor: pointer; text-align: left;',
      '}',
      '.sc-route-btn.active { color: #ecfdf5; border-color: #4ade80; background: rgba(34, 197, 94, .18); font-weight: 700; }',
      '.sc-url-box {',
      '  display: flex; gap: 6px; margin: 6px 0; align-items: center;',
      '}',
      '.sc-url-box input {',
      '  flex: 1; background: #06080c; border: 1px solid #30363d; border-radius: 8px; padding: 5px 8px;',
      '  color: #7ee787; font: 10.5px ui-monospace, monospace; outline: none;',
      '}',
      /* Embedded Mobile Left-Eye Twin Dock (for testing or single-screen binocular lock) */
      '#sc-left-twin {',
      '  position: fixed; left: 12px; bottom: 52px; width: 320px; height: 500px; max-height: calc(100vh - 110px);',
      '  z-index: 1003; background: #05070b; border: 1.5px solid rgba(163, 113, 247, .65); border-radius: 20px;',
      '  box-shadow: 0 16px 48px rgba(0,0,0,.82); overflow: hidden; display: none; flex-direction: column;',
      '}',
      '#sc-left-twin.open { display: flex; }',
      '#sc-left-twin .sc-twin-bar {',
      '  display: flex; align-items: center; justify-content: space-between; padding: 6px 12px;',
      '  background: rgba(22, 16, 36, .95); border-bottom: 1px solid rgba(163, 113, 247, .3);',
      '  font: 700 10px ui-monospace, monospace; color: #d2a8ff;',
      '}',
      '#sc-left-twin iframe { flex: 1; width: 100%; border: 0; background: #05070b; }',
      /* Mobile Left-Eye Banner when viewing on phone */
      '#sc-mobile-lens-bar {',
      '  position: sticky; top: 0; z-index: 999; display: flex; align-items: center; justify-content: space-between;',
      '  gap: 8px; padding: 6px 10px; background: rgba(20, 14, 34, .94); border-bottom: 1px solid rgba(163, 113, 247, .45);',
      '  font: 10.5px ui-monospace, monospace; color: #d2a8ff;',
      '}',
      '@media (max-width: 720px) {',
      '  #optic-chiasm.stereo-chiasm-bar { gap: 5px !important; padding: 4px 8px !important; font-size: 9.5px !important; }',
      '  .sc-hide-sm { display: none !important; }',
      '}'
    ].join('\n');
    D.head.appendChild(st);
  }

  // ── 3. Read Current HUD State & Sensors ──────────────────────────────────
  function currentHudSnapshot(extraHook, extraOrgan) {
    var view = (D.body && D.body.getAttribute('data-hud-view')) || (state.eye === 'left' ? 'layers' : 'centre');
    var nh = W.NestGateHooks && W.NestGateHooks.state ? W.NestGateHooks.state() : null;
    var cb = W.ChipmunkBigBandGA && W.ChipmunkBigBandGA.getState ? W.ChipmunkBigBandGA.getState() : null;
    return {
      eye: state.eye,
      device: state.device,
      chiasm: state.chiasm || undefined,
      regime: (W.regime && W.regime.name) || (state.eye === 'left' ? 'single' : 'split'),
      gx: +state.gx.toFixed(4),
      gy: +state.gy.toFixed(4),
      alpha: +state.alpha.toFixed(1),
      beta: +state.beta.toFixed(1),
      gamma: +state.gamma.toFixed(1),
      view: view,
      organ: extraOrgan || (nh && nh.front) || state.focus.organ || 'chipmunk',
      layer: 'skin',
      klein: nh ? !!nh.klein : !!state.focus.klein,
      hook: extraHook || undefined,
      beats: cb ? (cb.beats || 0) : 0,
      breaths: cb ? (cb.breaths || 0) : 0,
      ts: Date.now() / 1000
    };
  }

  // ── 4. Enforce Lock vs Float on DOM ──────────────────────────────────────
  function syncPolarPaneClass() {
    if (!D.body) return;
    var terra = D.getElementById('hud-terra');
    var phiPane = D.getElementById('ng-phi-pane');
    var terraVisible = !!(terra && !terra.hidden && getComputedStyle(terra).display !== 'none');
    var phiVisible = !!(phiPane && phiPane.classList.contains('open'));
    D.body.classList.toggle('has-polar-pane', terraVisible || phiVisible);
    D.body.classList.toggle('keep-terra-pane', !!state.keepTerraOpen);
  }

  var unlockedAnnounced = false;
  function applyStereoState() {
    if (!D.body) return;
    D.body.setAttribute('data-eye-role', state.eye);
    D.body.setAttribute('data-stereo', state.locked ? 'locked' : 'monocular');
    syncPolarPaneClass();

    if (state.locked) {
      // STOP FLOATING: anchor float-off.js & pbody-orient.js
      if (W._floatOff && typeof W._floatOff.here === 'function') {
        try { W._floatOff.here(); } catch (e) {}
      }
      D.body.classList.remove('float-off', 'hud-night');
      D.body.dataset.bodyState = 'locked';
      var host = D.getElementById('membrane-focal-svg');
      if (host) {
        host.style.filter = '';
        host.style.transform = 'translate(0px, 0px)';
      }
      if (!unlockedAnnounced) {
        unlockedAnnounced = true;
        try {
          D.dispatchEvent(new CustomEvent('pi-unlock', {
            detail: { count: 3, t: performance.now() / 1000, stereo: true, vergence: state.vergence }
          }));
        } catch (e) {}
      }
    } else {
      unlockedAnnounced = false;
    }

    updateChiasmUI();
    updateTriangulationOverlay();
    updateFocalReticle();
  }

  // ── 5. Apply Incoming Chiasm State (from Server or Local BroadcastChannel) ──
  var localPeerCache = { left: null, right: null };

  function recomputeFromLocalAndServer(srv) {
    var nowS = Date.now() / 1000;
    if (srv && srv.chiasm) state.serverChiasm = srv.chiasm;
    if (srv && srv.pi_lan && srv.pi_lan.self_ip) {
      state.piLan = srv.pi_lan;
      if (state.pairModalOpen) updatePairUrl();
    }

    var leftCandidate = (srv && srv.left) || null;
    var rightCandidate = (srv && srv.right) || null;

    if (localPeerCache.left && (nowS - localPeerCache.left.ts) < 30) {
      if (!leftCandidate || localPeerCache.left.ts >= leftCandidate.ts) leftCandidate = localPeerCache.left;
    }
    if (localPeerCache.right && (nowS - localPeerCache.right.ts) < 30) {
      if (!rightCandidate || localPeerCache.right.ts >= rightCandidate.ts) rightCandidate = localPeerCache.right;
    }

    var meSnap = currentHudSnapshot();
    if (state.eye === 'left') leftCandidate = meSnap;
    else rightCandidate = meSnap;

    var lOpen = !!(leftCandidate && (nowS - leftCandidate.ts) < 30);
    var rOpen = !!(rightCandidate && (nowS - rightCandidate.ts) < 30);
    state.leftOpen = lOpen;
    state.rightOpen = rOpen;
    state.leftPeer = lOpen ? leftCandidate : null;
    state.rightPeer = rOpen ? rightCandidate : null;
    state.locked = lOpen && rOpen;

    var lx = lOpen ? leftCandidate.gx : 0.35;
    var ly = lOpen ? leftCandidate.gy : 0.55;
    var rx = rOpen ? rightCandidate.gx : 0.65;
    var ry = rOpen ? rightCandidate.gy : 0.45;
    var disp = Math.sqrt((lx - rx) * (lx - rx) + (ly - ry) * (ly - ry));
    state.disparity = +disp.toFixed(4);
    state.vergence = state.locked ? +Math.max(0, (1 - Math.min(disp / 0.85, 1)) * 100).toFixed(1) : 0;

    var fx = state.locked ? (lx + rx) * 0.5 : (rOpen ? rx : lx);
    var fy = state.locked ? (ly + ry) * 0.5 : (rOpen ? ry : ly);
    state.focus.x = +fx.toFixed(4);
    state.focus.y = +fy.toFixed(4);

    if (srv && srv.focus) {
      state.focus.organ = srv.focus.organ || state.focus.organ;
      state.focus.klein = !!srv.focus.klein;
      // If the OTHER eye fired a hook, mirror it into the HUD focus!
      if (srv.focus.hook_seq && srv.focus.hook_seq > state.lastHookSeq) {
        var prevSeq = state.lastHookSeq;
        state.lastHookSeq = srv.focus.hook_seq;
        if (prevSeq > 0 && srv.focus.hook && srv.focus.hook_by && srv.focus.hook_by !== state.eye) {
          mirrorPeerHook(srv.focus.hook, srv.focus.organ, srv.focus.view);
        }
      }
    }

    applyStereoState();
  }

  function mirrorPeerHook(hook, organ, peerView) {
    if (W.NestGateHooks && typeof W.NestGateHooks.pull === 'function') {
      W.NestGateHooks.pull(hook, organ || 'chipmunk', { foldKlein: organ === 'klein' });
    }
    if (state.eye === 'right' && W.hudOne && typeof W.hudOne.show === 'function' && peerView) {
      var views = W.hudOne.views ? W.hudOne.views() : [];
      if (views.indexOf(peerView) >= 0 && peerView !== 'more') {
        W.hudOne.show(peerView);
      }
    }
  }

  // ── 6. Real Binocular #triOverlay & #triInfo ("eyes" viewpoint) ──────────
  function setAttr(id, k, v) {
    var el = D.getElementById(id);
    if (el) el.setAttribute(k, v);
  }

  function updateTriangulationOverlay() {
    var overlay = D.getElementById('triOverlay');
    if (!overlay) return;
    overlay.setAttribute('data-stereo-driven', '1');

    // ViewBox is 1000 x 600: Left Eye (mobile), Right Eye (browser), Gaia Spine (chiasm anchor)
    var lx = (state.leftPeer ? state.leftPeer.gx : 0.28) * 1000;
    var ly = (state.leftPeer ? state.leftPeer.gy : 0.56) * 600;
    var rx = (state.rightPeer ? state.rightPeer.gx : 0.72) * 1000;
    var ry = (state.rightPeer ? state.rightPeer.gy : 0.44) * 600;
    var gx = 500;
    var gy = state.locked ? 240 : 190;

    var fx = state.locked ? (lx + rx) * 0.5 : (lx + rx + gx) / 3;
    var fy = state.locked ? (ly + ry) * 0.5 : (ly + ry + gy) / 3;

    // t-user = Left Eye (Mobile, violet), t-player = Right Eye (Browser, green), t-gaia = HUD Focus/Spine (blue/gold)
    setAttr('t-user', 'cx', lx.toFixed(1));
    setAttr('t-user', 'cy', ly.toFixed(1));
    setAttr('t-player', 'cx', rx.toFixed(1));
    setAttr('t-player', 'cy', ry.toFixed(1));
    setAttr('t-gaia', 'cx', gx.toFixed(1));
    setAttr('t-gaia', 'cy', gy.toFixed(1));

    var pairs = [
      ['tl-gp', gx, gy, rx, ry],
      ['tl-gu', gx, gy, lx, ly],
      ['tl-pu', rx, ry, lx, ly]
    ];
    pairs.forEach(function (p) {
      setAttr(p[0], 'x1', p[1].toFixed(1));
      setAttr(p[0], 'y1', p[2].toFixed(1));
      setAttr(p[0], 'x2', p[3].toFixed(1));
      setAttr(p[0], 'y2', p[4].toFixed(1));
    });

    setAttr('t-focus', 'cx', fx.toFixed(1));
    setAttr('t-focus', 'cy', fy.toFixed(1));
    setAttr('t-focus-ring', 'cx', fx.toFixed(1));
    setAttr('t-focus-ring', 'cy', fy.toFixed(1));
    setAttr('t-focus-ring', 'r', state.locked ? Math.max(8, 22 - state.vergence * 0.14).toFixed(1) : '28');
    setAttr('t-focus-ring', 'stroke', state.locked ? 'rgba(126,231,135,0.85)' : 'rgba(242,204,96,0.45)');

    var tlG = D.getElementById('tl-g');
    var tlP = D.getElementById('tl-p');
    var tlU = D.getElementById('tl-u');
    if (tlU) { tlU.textContent = '👁L mobile · 🐿️ chipmunk (46.6°N)'; tlU.setAttribute('x', (lx + 10).toFixed(1)); tlU.setAttribute('y', (ly - 8).toFixed(1)); }
    if (tlP) { tlP.textContent = '👁R browser · 🏠 me/home (42.7°N)'; tlP.setAttribute('x', (rx + 10).toFixed(1)); tlP.setAttribute('y', (ry - 8).toFixed(1)); }
    if (tlG) { tlG.textContent = state.locked ? '🎯 NULL 0.00 · +90°N↕-90°S · CLOUD LOCKED' : '☁️ cloud / null 0.00 · chiasm'; tlG.setAttribute('x', (gx + 10).toFixed(1)); tlG.setAttribute('y', (gy - 8).toFixed(1)); }

    var triInfo = D.getElementById('triInfo');
    if (triInfo) {
      var boxes = triInfo.querySelectorAll('.eye-box');
      if (boxes[0]) {
        boxes[0].querySelector('.lbl').textContent = '🎯 HUD focus';
        D.getElementById('ti-g').textContent = state.locked
          ? ('LOCKED · ' + state.vergence.toFixed(0) + '% vergence')
          : 'FLOATING · 1/2 eyes';
      }
      if (boxes[1]) {
        boxes[1].querySelector('.lbl').textContent = '👁R browser (right)';
        D.getElementById('ti-p').textContent = state.rightOpen
          ? ((state.rightPeer && state.rightPeer.view) || 'open')
          : 'waiting';
      }
      if (boxes[2]) {
        boxes[2].querySelector('.lbl').textContent = '👁L mobile (left)';
        D.getElementById('ti-u').textContent = state.leftOpen
          ? ('open · β' + Math.round((state.leftPeer && state.leftPeer.beta) || 45) + '° γ' + Math.round((state.leftPeer && state.leftPeer.gamma) || 0) + '°')
          : 'unpaired — tap Pair';
      }
    }
  }

  function updateFocalReticle() {
    var ret = D.getElementById('chiasm-focus-reticle');
    if (!ret) return;
    var xPct = (state.focus.x * 100).toFixed(1) + '%';
    var yPct = (state.focus.y * 100).toFixed(1) + '%';
    ret.style.left = xPct;
    ret.style.top = yPct;
  }

  // ── 7. Build Chiasm Bar, HUD Pill, Pairing Modal & Left-Eye Twin ─────────
  function ensureChrome() {
    if (!D.body) return;

    // Reticle
    if (!D.getElementById('chiasm-focus-reticle') && (D.getElementById('hud-one') || D.getElementById('triOverlay'))) {
      var ret = D.createElement('div');
      ret.id = 'chiasm-focus-reticle';
      ret.setAttribute('aria-hidden', 'true');
      D.body.appendChild(ret);
    }

    // Pill inside #hud-one
    var hudOne = D.getElementById('hud-one');
    if (hudOne && !D.getElementById('stereo-hud-pill')) {
      var pill = D.createElement('button');
      pill.type = 'button';
      pill.id = 'stereo-hud-pill';
      pill.title = 'Binocular Stereo Focus: Mobile = Left Eye, Browser = Right Eye, Focus = THE HUD';
      pill.onclick = function () { togglePairModal(); };
      var tabs = D.getElementById('hud-tabs');
      if (tabs) hudOne.insertBefore(pill, tabs);
      else hudOne.appendChild(pill);
    }

    // Mobile Left-Eye top lens strip when opened on phone or Left-Eye Twin
    if (state.eye === 'left' && hudOne && !D.getElementById('sc-mobile-lens-bar')) {
      var mbar = D.createElement('div');
      mbar.id = 'sc-mobile-lens-bar';
      mbar.innerHTML = '<span>👁L <strong>LEFT EYE · MOBILE</strong> (steers HUD focus)</span>'
        + '<span style="display:flex;gap:6px;align-items:center">'
        + '<button type="button" class="sc-btn" id="sc-gyro-btn">🧭 gyro</button>'
        + '<span id="sc-mobile-lock-txt">syncing…</span>'
        + '</span>';
      D.body.insertBefore(mbar, D.body.firstChild);
      var gbtn = D.getElementById('sc-gyro-btn');
      if (gbtn) gbtn.onclick = requestGyroPermission;
      // Default mobile Left Eye onto the polar 8-layer NestGate rings if available
      if (W.hudOne && typeof W.hudOne.show === 'function' && !W.location.hash) {
        var vs = W.hudOne.views ? W.hudOne.views() : [];
        if (vs.indexOf('layers') >= 0) setTimeout(function () { W.hudOne.show('layers'); }, 120);
      }
    }

    // Upgrade or create #optic-chiasm
    var ch = D.getElementById('optic-chiasm');
    if (!ch && hudOne) {
      ch = D.createElement('div');
      ch.id = 'optic-chiasm';
      D.body.appendChild(ch);
    }
    if (ch && !ch.dataset.stereoWired) {
      ch.dataset.stereoWired = '1';
      ch.className = 'stereo-chiasm-bar';
      ch.removeAttribute('style');
      ch.innerHTML = ''
        + '<span class="sc-eye-chip left" id="sc-chip-left" title="Primary Mobile Peripheral = Pixel 8a on grapheneGate (π[50] · .9.217 · 37 sensors)">💎L grapheneGate · Pixel 8a</span>'
        + '<button type="button" class="sc-focus-core" id="sc-focus-btn" title="Optic Chiasm: grapheneGate (Left Eye) + π-Body Browser (Right Eye) converge to lock the HUD">☁ FLOATING · UNLOCKED</button>'
        + '<span class="sc-eye-chip right" id="sc-chip-right" title="Right Eye = Gaia Localhost / π-Body Browser">👁R π-body · open</span>'
        + '<button type="button" class="sc-btn" id="sc-pair-btn" title="Open scannable bingoCube QR Code for Pixel 8a on grapheneGate">🎲 bingoCube QR · Pair Pixel</button>'
        + '<button type="button" class="sc-btn sc-hide-sm" id="sc-twin-btn" title="Open live grapheneGate Left-Eye Twin beside/inside this browser">👁L+R Lock Twin</button>'
        + '<button type="button" class="sc-btn sc-hide-sm" id="sc-terra-btn" title="Toggle local 38.2% polar NestGate pane" style="display:none">◐ Polar</button>';

      D.getElementById('sc-focus-btn').onclick = function () {
        if (W.hudOne && typeof W.hudOne.show === 'function') W.hudOne.show('eyes');
        else togglePairModal();
      };
      D.getElementById('sc-pair-btn').onclick = function () { togglePairModal(); };
      D.getElementById('sc-twin-btn').onclick = function () { toggleLeftTwin(); };
      var tbtn = D.getElementById('sc-terra-btn');
      if (tbtn) {
        if (D.getElementById('hud-terra')) tbtn.style.display = 'inline-block';
        tbtn.onclick = function () {
          state.keepTerraOpen = !state.keepTerraOpen;
          tbtn.classList.toggle('active', state.keepTerraOpen);
          applyStereoState();
        };
      }
    }

    // bingoCube QR Pairing Modal (First Mobile = Pixel 8a on grapheneGate; NEVER 127.0.0.1 — always π-Body IP!)
    if (!D.getElementById('sc-pair-modal')) {
      var pm = D.createElement('div');
      pm.id = 'sc-pair-modal';
      pm.innerHTML = ''
        + '<h4><span>🎲 bingoCube QR · 💎 grapheneGate (Pixel 8a) ⇄ π-BODY LOCK</span><button type="button" class="sc-btn" id="sc-pair-close">✕</button></h4>'
        + '<div class="sc-bingo-grid">'
        + '  <div class="sc-bingo-card">'
        + '    <canvas id="sc-bingocube-qr" width="180" height="180" aria-label="Scannable bingoCube QR Code for grapheneGate Pixel 8a"></canvas>'
        + '    <div class="sc-bingo-meta" id="sc-bingo-coords">bingoCube [5,5,5] · π[50]</div>'
        + '  </div>'
        + '  <div>'
        + '    <div style="color:#9ca3af;font-size:10.5px;margin-bottom:5px">Gaia is <code>localhost</code> to herself; phones on Gaia Wi-Fi pair to the <strong>π-Body LAN IP</strong> (never <code>127.0.0.1</code>). Scan with <strong>Pixel 8a · grapheneGate</strong> (<code>.9.217</code> / <code>π[50]</code>, 37 sensors):</div>'
        + '    <div class="sc-route-pills">'
        + '      <button type="button" class="sc-route-btn active" data-pi-route="pi-self">💎 northGate π[30] (192.168.4.147)</button>'
        + '      <button type="button" class="sc-route-btn" data-pi-route="pi-east">🧠 eastGate π[49] (192.168.4.248)</button>'
        + '      <button type="button" class="sc-route-btn" data-pi-route="wan">🌐 hud.primals.eco</button>'
        + '    </div>'
        + '    <div class="sc-url-box"><input id="sc-pair-url" type="text" readonly><button type="button" class="sc-btn" id="sc-copy-url">Copy</button></div>'
        + '    <div style="display:flex;gap:6px;align-items:center;justify-content:space-between;flex-wrap:wrap;margin-top:6px">'
        + '      <label style="font-size:10px;color:#8b949e">Chiasm: <input id="sc-room-input" type="text" maxlength="20" placeholder="house" style="width:86px;background:#06080c;border:1px solid #30363d;border-radius:6px;padding:3px 6px;color:#79c0ff;font:10.5px monospace"></label>'
        + '      <div style="display:flex;gap:5px">'
        + '        <button type="button" class="sc-btn" id="sc-role-swap" title="Switch eye role">Role: ' + state.eye.toUpperCase() + '</button>'
        + '        <button type="button" class="sc-btn active" id="sc-modal-twin">Open grapheneGate Twin</button>'
        + '      </div>'
        + '    </div>'
        + '  </div>'
        + '</div>';
      D.body.appendChild(pm);

      D.getElementById('sc-pair-close').onclick = function () { togglePairModal(false); };
      Array.prototype.forEach.call(pm.querySelectorAll('[data-pi-route]'), function (rb) {
        rb.onclick = function () {
          state.pairRoute = rb.getAttribute('data-pi-route');
          Array.prototype.forEach.call(pm.querySelectorAll('[data-pi-route]'), function (x) {
            x.classList.toggle('active', x === rb);
          });
          updatePairUrl();
        };
      });
      D.getElementById('sc-copy-url').onclick = function () {
        var inp = D.getElementById('sc-pair-url');
        if (inp && navigator.clipboard) navigator.clipboard.writeText(inp.value).catch(function () {});
        this.textContent = 'Copied ✓';
        var self = this;
        setTimeout(function () { self.textContent = 'Copy'; }, 1500);
      };
      var rInp = D.getElementById('sc-room-input');
      rInp.value = state.chiasm || state.serverChiasm || 'house';
      rInp.onchange = function () {
        var v = rInp.value.trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
        state.chiasm = v;
        try {
          if (v) localStorage.setItem('gaia_chiasm_code', v);
          else localStorage.removeItem('gaia_chiasm_code');
        } catch (e) {}
        updatePairUrl();
        pulseServer();
      };
      D.getElementById('sc-role-swap').onclick = function () {
        state.eye = state.eye === 'left' ? 'right' : 'left';
        state.device = detectDeviceLabel(state.eye);
        try { sessionStorage.setItem(roleStorageKey, state.eye); } catch (e) {}
        this.textContent = 'Role: ' + state.eye.toUpperCase();
        pulseLocal();
        pulseServer();
      };
      D.getElementById('sc-modal-twin').onclick = function () {
        togglePairModal(false);
        toggleLeftTwin(true);
      };
    }

    // Embedded Mobile Left-Eye Twin (lets user test/lock Left+Right eye immediately on desktop)
    if (state.eye === 'right' && params.get('twin') !== '1' && !D.getElementById('sc-left-twin')) {
      var tw = D.createElement('aside');
      tw.id = 'sc-left-twin';
      tw.innerHTML = ''
        + '<div class="sc-twin-bar"><span>👁L MOBILE LEFT EYE · POLAR LENS</span><button type="button" class="sc-btn" id="sc-twin-close">✕</button></div>'
        + '<iframe id="sc-twin-frame" title="Mobile Left Eye Lens"></iframe>';
      D.body.appendChild(tw);
      D.getElementById('sc-twin-close').onclick = function () { toggleLeftTwin(false); };
    }
  }

  function hudEntryPath() {
    return (/^hud\./.test(W.location.hostname) || W.location.hostname === 'in.nestgate.io') ? '/' : '/senses';
  }

  function resolvePiPairBase() {
    if (state.pairRoute === 'wan') return 'https://hud.primals.eco/';
    if (state.pairRoute === 'pi-east') {
      var eIp = (state.piLan && state.piLan.eastGate) || '192.168.4.248';
      return 'http://' + eIp + ':8443/senses';
    }
    var host = W.location.hostname;
    var port = W.location.port ? (':' + W.location.port) : '';
    var proto = W.location.protocol === 'https:' ? 'https:' : 'http:';
    // NEVER emit 127.0.0.1 / localhost for mobile pairing: Gaia is localhost, phones connect to the π-Body LAN IP!
    if (host === '127.0.0.1' || host === 'localhost' || host === '[::1]') {
      var piIp = (state.piLan && state.piLan.self_ip) || '192.168.4.147';
      return 'http://' + piIp + (port || ':8443') + '/senses';
    }
    return proto + '//' + host + port + hudEntryPath();
  }

  function updatePairUrl() {
    var inp = D.getElementById('sc-pair-url');
    var rInp = D.getElementById('sc-room-input');
    var qrCv = D.getElementById('sc-bingocube-qr');
    var metaEl = D.getElementById('sc-bingo-coords');
    var selfBtn = D.querySelector('[data-pi-route="pi-self"]');
    if (selfBtn && state.piLan && state.piLan.self_ip) {
      selfBtn.textContent = '💎 ' + (state.piLan.self_gate || 'northGate') + ' (' + state.piLan.self_ip + ')';
    }
    var code = state.chiasm || state.serverChiasm || 'house';
    if (rInp && D.activeElement !== rInp) rInp.value = code;
    var u = new URL(resolvePiPairBase());
    u.searchParams.set('eye', 'left');
    u.searchParams.set('dev', 'grapheneGate');
    u.searchParams.set('chiasm', code);
    var finalUrl = u.toString();
    if (inp) inp.value = finalUrl;
    var bc = renderBingoCubeQr(qrCv, finalUrl);
    if (metaEl && bc) {
      metaEl.textContent = 'bingoCube [' + bc.x + ',' + bc.y + ',' + bc.z + '] · ' + bc.hex + ' · π[50]';
    }
  }

  function togglePairModal(force) {
    ensureChrome();
    var pm = D.getElementById('sc-pair-modal');
    if (!pm) return;
    state.pairModalOpen = force !== undefined ? !!force : !state.pairModalOpen;
    pm.classList.toggle('open', state.pairModalOpen);
    if (state.pairModalOpen) updatePairUrl();
  }

  function toggleLeftTwin(force) {
    ensureChrome();
    var tw = D.getElementById('sc-left-twin');
    var f = D.getElementById('sc-twin-frame');
    var btn = D.getElementById('sc-twin-btn');
    if (!tw || !f) return;
    state.twinOpen = force !== undefined ? !!force : !state.twinOpen;
    tw.classList.toggle('open', state.twinOpen);
    if (btn) btn.classList.toggle('active', state.twinOpen);
    if (state.twinOpen) {
      var code = state.chiasm || state.serverChiasm || 'house';
      var target = W.location.origin + hudEntryPath() + '?eye=left&twin=1&chiasm=' + encodeURIComponent(code) + '#layers';
      if (f.getAttribute('src') !== target) f.setAttribute('src', target);
    } else {
      f.removeAttribute('src');
      localPeerCache.left = null;
      fetch('/api/chiasm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eye: 'left', chiasm: state.chiasm || undefined, close: true })
      }).then(function (r) { return r.json(); }).then(recomputeFromLocalAndServer).catch(function () {});
    }
  }

  function updateChiasmUI() {
    var pill = D.getElementById('stereo-hud-pill');
    if (pill) {
      pill.classList.toggle('locked', state.locked);
      pill.textContent = state.locked
        ? ('🔒 STEREO LOCKED · ' + state.vergence.toFixed(0) + '% FOCUS')
        : ('☁ UNLOCKED · ' + (state.leftOpen || state.rightOpen ? '1/2' : '0/2') + ' EYES');
    }

    var bar = D.getElementById('optic-chiasm');
    if (bar && bar.classList.contains('stereo-chiasm-bar')) {
      bar.classList.toggle('locked', state.locked);
      var cl = D.getElementById('sc-chip-left');
      var cr = D.getElementById('sc-chip-right');
      var fc = D.getElementById('sc-focus-btn');
      if (cl) {
        cl.className = 'sc-eye-chip left' + (state.leftOpen ? ' open' : '') + (state.eye === 'left' ? ' me' : '');
        cl.textContent = state.leftOpen
          ? ('💎L grapheneGate · ' + (state.leftPeer && state.leftPeer.organ ? state.leftPeer.organ : 'locked'))
          : '💎L grapheneGate (Pixel 8a) · scan QR';
      }
      if (cr) {
        cr.className = 'sc-eye-chip right' + (state.rightOpen ? ' open' : '') + (state.eye === 'right' ? ' me' : '');
        cr.textContent = state.rightOpen
          ? ('👁R browser · ' + ((state.rightPeer && state.rightPeer.view) || 'centre'))
          : '👁R browser · waiting';
      }
      if (fc) {
        fc.className = 'sc-focus-core' + (state.locked ? ' locked' : '');
        fc.textContent = state.locked
          ? ('🎯 HUD FOCUS LOCKED · ' + state.vergence.toFixed(0) + '%')
          : '☁ FLOATING · UNLOCKED (pair mobile)';
      }
    }

    var mtxt = D.getElementById('sc-mobile-lock-txt');
    if (mtxt) {
      mtxt.textContent = state.locked ? ('🔒 LOCKED ' + state.vergence.toFixed(0) + '%') : '⏳ waiting for Right Eye…';
      mtxt.style.color = state.locked ? '#7ee787' : '#f2cc60';
    }
  }

  // ── 8. Sensor Listeners & Pulse Loops ────────────────────────────────────
  function requestGyroPermission() {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      DeviceOrientationEvent.requestPermission().then(function (res) {
        if (res === 'granted') bindGyro();
      }).catch(function () {});
    } else {
      bindGyro();
    }
  }

  var gyroBound = false;
  function bindGyro() {
    if (gyroBound || !('DeviceOrientationEvent' in W)) return;
    gyroBound = true;
    W.addEventListener('deviceorientation', function (e) {
      if (e.beta == null && e.gamma == null) return;
      state.hasGyro = true;
      state.alpha = e.alpha || 0;
      state.beta = e.beta != null ? e.beta : 45;
      state.gamma = e.gamma != null ? e.gamma : 0;
      if (state.eye === 'left') {
        state.gx = Math.max(0.05, Math.min(0.95, 0.5 + state.gamma / 90));
        state.gy = Math.max(0.05, Math.min(0.95, 0.5 + (state.beta - 45) / 90));
        pulseLocal();
      }
    }, { passive: true });
  }

  function pulseLocal(extraHook, extraOrgan) {
    var snap = currentHudSnapshot(extraHook, extraOrgan);
    localPeerCache[state.eye] = snap;
    if (bc) {
      try { bc.postMessage({ type: 'eye-pulse', snap: snap }); } catch (e) {}
    }
    if (W.parent && W.parent !== W) {
      try { W.parent.postMessage({ gaiaStereo: 'eye-pulse', snap: snap }, '*'); } catch (e) {}
    }
    var twinFrame = D.querySelector('#sc-left-twin iframe');
    if (twinFrame && twinFrame.contentWindow) {
      try { twinFrame.contentWindow.postMessage({ gaiaStereo: 'eye-pulse', snap: snap }, '*'); } catch (e) {}
    }
    recomputeFromLocalAndServer(null);
  }

  var serverBusy = false;
  function pulseServer(extraHook, extraOrgan) {
    if (serverBusy && !extraHook) return;
    serverBusy = true;
    var snap = currentHudSnapshot(extraHook, extraOrgan);
    fetch('/api/chiasm', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(snap)
    })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) {
        serverBusy = false;
        recomputeFromLocalAndServer(j);
      })
      .catch(function () {
        serverBusy = false;
        recomputeFromLocalAndServer(null);
      });
  }

  function init() {
    injectStyles();
    ensureChrome();
    bindGyro();

    // Pointer & touch gaze tracking
    W.addEventListener('pointermove', function (e) {
      if (!W.innerWidth || !W.innerHeight) return;
      state.gx = Math.max(0, Math.min(1, e.clientX / W.innerWidth));
      state.gy = Math.max(0, Math.min(1, e.clientY / W.innerHeight));
      pulseLocal();
    }, { passive: true });

    W.addEventListener('touchmove', function (e) {
      var t = e.touches && e.touches[0];
      if (!t || !W.innerWidth || !W.innerHeight) return;
      state.gx = Math.max(0, Math.min(1, t.clientX / W.innerWidth));
      state.gy = Math.max(0, Math.min(1, t.clientY / W.innerHeight));
      pulseLocal();
    }, { passive: true });

    // Listen to local BroadcastChannel + iframe postMessage for <5ms twin/tab convergence
    if (bc) {
      bc.onmessage = function (ev) {
        var d = ev && ev.data;
        if (!d || d.type !== 'eye-pulse' || !d.snap) return;
        localPeerCache[d.snap.eye] = d.snap;
        if (d.snap.hook && d.snap.eye !== state.eye) {
          mirrorPeerHook(d.snap.hook, d.snap.organ, d.snap.view);
        }
        recomputeFromLocalAndServer(null);
      };
    }

    W.addEventListener('message', function (ev) {
      var d = ev && ev.data;
      if (!d || d.gaiaStereo !== 'eye-pulse' || !d.snap) return;
      localPeerCache[d.snap.eye] = d.snap;
      if (d.snap.hook && d.snap.eye !== state.eye) {
        mirrorPeerHook(d.snap.hook, d.snap.organ, d.snap.view);
      }
      recomputeFromLocalAndServer(null);
    });

    // Forward ? / ?? / ??? / O hook events across the Optic Chiasm!
    D.addEventListener('nestgate-hook', function (e) {
      var det = (e && e.detail) || {};
      pulseLocal(det.mark, det.target);
      pulseServer(det.mark, det.target);
    });

    D.addEventListener('hud-one-view', function () {
      syncPolarPaneClass();
      pulseLocal();
      pulseServer();
    });

    // Keep guarding against float-off.js / #hud-terra mutations while locked
    setInterval(function () {
      ensureChrome();
      applyStereoState();
    }, 1000);

    pulseLocal();
    pulseServer();
    setInterval(function () { pulseLocal(); pulseServer(); }, 2500);

    W.addEventListener('beforeunload', function () {
      try {
        if (navigator.sendBeacon) {
          navigator.sendBeacon('/api/chiasm', JSON.stringify({ eye: state.eye, chiasm: state.chiasm || undefined, close: true }));
        }
      } catch (e) {}
    });
  }

  W.GaiaStereoChiasm = {
    active: true,
    state: function () { return state; },
    setEye: function (role) {
      if (role !== 'left' && role !== 'right') return;
      state.eye = role;
      state.device = detectDeviceLabel(role);
      pulseLocal();
      pulseServer();
    },
    openTwin: function () { toggleLeftTwin(true); },
    closeTwin: function () { toggleLeftTwin(false); },
    openPair: function () { togglePairModal(true); },
    pulse: function (hook, organ) { pulseLocal(hook, organ); pulseServer(hook, organ); }
  };

  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', init);
  else init();
})();

// redox/plate-tectonics.js — Globe = near curve. Mercator = old+next, counter-time. Heals split continents. (<100L)
(function () {
  if (window.GaiaPlates) return;
  const SEA = '#1a4a9c', GOLD = '#fde047', D = Math.PI / 180, MAX = 85.05113;
  const PAL = ['#3dff3d', '#ffe44a', '#ff3db8', '#ff7a1a', '#2ee6ff', '#ff2a2a', '#7b3dff', '#8b5a2b', '#c4a35a', '#4a6dff', '#ff9ec8', '#1faa4a', '#9b59b6', '#16a085', '#e67e22'];
  const YMAX = Math.log(Math.tan(Math.PI / 4 + MAX * D / 2));
  function wrap(x) { return ((x + 540) % 360) - 180; }
  function hue(i) { return PAL[(i % (PAL.length - 1)) + 1]; }
  function clock(state) {
    const spin = (window.GaiaRib && window.GaiaRib.spinOf) ? window.GaiaRib.spinOf(state) : (state.globeSpin || 0);
    const base = state.mercCenterLon || 0;
    return { near: wrap(base + spin), far: wrap(base - spin + 180), spin: spin };
  }
  function xy(lat, lon, far, rect) {
    const d = wrap(lon - far), φ = Math.max(-MAX, Math.min(MAX, lat)) * D;
    const my = Math.log(Math.tan(Math.PI / 4 + φ / 2));
    return { x: rect.x + (0.5 + d / 360) * rect.w, y: rect.y + (0.5 - my / (2 * YMAX)) * rect.h, d: d };
  }
  function paintMerc(ctx, rect, state) {
    const land = state.earth && state.earth.land; if (!land || !ctx || !rect) return false;
    const mode = state.plateLayer || 'land';
    if (mode === 'kenshi') return false;
    if (mode !== 'plates' && mode !== 'continents' && mode !== 'countries') return false;
    const far = clock(state).far;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = SEA; ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    land.forEach(function (flat, i) {
      let start = 0, prev = null;
      function dump(a, b) {
        if (b - a < 6) return;
        ctx.beginPath();
        for (let n = a; n + 1 < b; n += 2) {
          const p = xy(flat[n + 1] / 100, flat[n] / 100, far, rect);
          if (n === a) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath(); ctx.fillStyle = hue(i + 1); ctx.fill();
      }
      for (let n = 0; n + 1 < flat.length; n += 2) {
        const d = wrap(flat[n] / 100 - far);
        if (prev != null && Math.abs(d - prev) > 170) { dump(start, n); start = n; }
        prev = d;
      }
      dump(start, flat.length);
    });
    ctx.font = 'bold 11px Georgia,serif'; ctx.fillStyle = GOLD;
    ctx.fillText('N  Great Desert  the sun rises here', rect.x + rect.w * 0.62, rect.y + 22);
    ctx.fillText('S', rect.x + rect.w * 0.48, rect.y + rect.h - 10);
    ctx.fillText('W  sea, moons to left', rect.x + 10, rect.y + rect.h * 0.52);
    ctx.fillText('E', rect.x + rect.w - 18, rect.y + rect.h * 0.52);
    ctx.font = 'bold 10px ui-monospace,monospace';
    ctx.fillText('INDEX · north is the top · the Great Desert is that pole', rect.x + 8, rect.y + 38);
    if (window.GaiaFootLive) window.GaiaFootLive.paintIndex(ctx, rect);
    if (window.GaiaVcad) window.GaiaVcad.paint(ctx, rect);
    return true;
  }
  function paintGlobe(ctx, cx, cy, R, state) {
    return false;
    const near = clock(state).near, τ = Math.PI * 2;
    function G(lat, lon) {
      const φ = lat * D, λ = wrap(lon - near) * D, c = Math.cos(φ) * Math.cos(λ);
      if (c < -0.02) return null;
      return { x: cx + R * Math.cos(φ) * Math.sin(λ), y: cy - R * Math.sin(φ) };
    }
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, τ); ctx.clip();
    ctx.fillStyle = SEA; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    land.forEach(function (flat, i) {
      ctx.beginPath(); let pen = false;
      for (let n = 0; n + 1 < flat.length; n += 2) {
        const p = G(flat[n + 1] / 100, flat[n] / 100);
        if (!p) { pen = false; continue; }
        if (!pen) { ctx.moveTo(p.x, p.y); pen = true; } else ctx.lineTo(p.x, p.y);
      }
      ctx.fillStyle = hue(i + 1); ctx.fill();
    });
    ctx.restore();
    ctx.font = 'bold 9px ui-monospace,monospace'; ctx.fillStyle = GOLD;
    ctx.fillText('NEAR curve · globe heals the split', cx - 80, cy + R + 12);
    return true;
  }
  function set(mode) {
    const B = window.__GaiaOuroBase; if (!B || !B.state) return;
    B.state.plateLayer = mode;
    if (window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.setMode) window.GaiaOuroborosHUD.setMode('dual');
    if (window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.kick) window.GaiaOuroborosHUD.kick();
  }
  window.GaiaPlates = { paintMerc, paintGlobe, set, clock, hue, PAL, SEA };
})();

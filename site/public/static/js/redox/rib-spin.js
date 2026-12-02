// redox/rib-spin.js — Gold rib is a texture column. Globe spins with the land. Day☉ ⟂ night★. planet01 hangs. (<100L)
(function () {
  if (window.GaiaRib) return;
  const RIB_LON = 20, GOLD = '#fde047', D = Math.PI / 180, τ = Math.PI * 2;
  function wrap(x) { return ((x + 540) % 360) - 180; }
  function spinOf(state) {
    const now = performance.now();
    if (state._ribT == null) state._ribT = now;
    const dt = now - state._ribT; state._ribT = now;
    if (!state.ribLock) state.globeSpin = ((state.globeSpin || 0) + dt * 0.003) % 360;
    return state.globeSpin || 0;
  }
  function near(state) { return wrap((state.mercCenterLon || 0) + spinOf(state)); }
  function far(state) { return wrap((state.mercCenterLon || 0) - spinOf(state) + 180); }
  function nadir(state) { return near(state); }
  function G(lat, lon, cx, cy, R, nad) {
    const φ = lat * D, λ = wrap(lon - nad) * D, c = Math.cos(φ) * Math.cos(λ);
    if (c < -0.02) return null;
    return { x: cx + R * Math.cos(φ) * Math.sin(λ), y: cy - R * Math.sin(φ), z: c };
  }
  function rib(ctx, cx, cy, R, state) {
    const nad = nadir(state), λ = wrap(RIB_LON - nad), front = Math.cos(λ * D) > 0.02;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, τ); ctx.clip();
    ctx.globalAlpha = front ? 1 : 0.12; ctx.beginPath();
    let pen = false;
    for (let lat = -82; lat <= 82; lat += 3) {
      const p = G(lat, RIB_LON, cx, cy, R, nad); if (!p) { pen = false; continue; }
      if (!pen) { ctx.moveTo(p.x, p.y); pen = true; } else ctx.lineTo(p.x, p.y);
    }
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2.6; ctx.stroke(); ctx.restore();
  }
  function disk(ctx, x, y, r, col) {
    const g = ctx.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, '#fffbeb'); g.addColorStop(0.45, col); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, τ); ctx.fillStyle = g; ctx.fill();
  }
  function paint(ctx, cx, cy, R, state) {
    if (!ctx || !state) return;
    const nad = nadir(state), λ = wrap(RIB_LON - nad) * D, front = Math.cos(λ) > 0.02;
    const ribX = cx + R * Math.sin(λ);
    rib(ctx, cx, cy, R, state);
    if (state.plateLayer === 'kenshi') return;
    ctx.save(); ctx.globalAlpha = front ? 1 : 0.18;
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2; ctx.beginPath();
    ctx.moveTo(ribX, cy - R); ctx.lineTo(ribX, cy - R - 28); ctx.stroke();
    disk(ctx, ribX, cy - R - 36, 14, '#fde047');
    ctx.fillStyle = GOLD; ctx.font = 'bold 9px ui-monospace,monospace'; ctx.textAlign = 'center';
    ctx.fillText('day sun', ribX, cy - R - 54); ctx.restore();
    const nig = { x: cx + R * 1.22, y: cy + R * 0.58 };
    ctx.beginPath(); ctx.arc(nig.x, nig.y, 4, 0, τ); ctx.fillStyle = '#e9d5ff'; ctx.fill();
    ctx.strokeStyle = '#c084fc'; ctx.lineWidth = 1; ctx.stroke();
    ctx.fillStyle = '#c084fc'; ctx.font = 'bold 8px ui-monospace,monospace'; ctx.textAlign = 'start';
    ctx.fillText('night sun', nig.x + 8, nig.y - 2);
    const px = cx + R * 1.28, py = cy - R * 0.72, mx = cx + R * 1.52, my = cy - R * 0.38;
    if (window.gaiaSky && window.gaiaSky.moonFace) {
      window.gaiaSky.moonFace(ctx, px, py, 18, 0.62, 70, '#1e293b', '#94a3b8');
      window.gaiaSky.moonFace(ctx, mx, my, 7, 0.45, 80, '#1e293b', '#cbd5e1');
    } else {
      ctx.beginPath(); ctx.arc(px, py, 18, 0, τ); ctx.fillStyle = '#64748b'; ctx.fill();
      ctx.beginPath(); ctx.arc(mx, my, 7, 0, τ); ctx.fillStyle = '#93c5fd'; ctx.fill();
    }
    ctx.fillStyle = '#94a3b8'; ctx.fillText('planet01', px + 20, py - 4);
    ctx.fillStyle = '#93c5fd'; ctx.fillText('moon', mx + 9, my - 2);
    ctx.fillStyle = GOLD; ctx.fillText('rib ' + RIB_LON + '° · full plate', cx - 54, cy + R + 14);
  }
  function paintMerc(ctx, rect, state) {
    if (!ctx || !rect || !state) return;
    const dLon = wrap(RIB_LON - (state.mercCenterLon || 0));
    const x = rect.x + (0.5 + (dLon / 360) * (state.mercZoom || 1)) * rect.w;
    if (x < rect.x || x > rect.x + rect.w) return;
    ctx.save(); ctx.beginPath(); ctx.rect(rect.x, rect.y, rect.w, rect.h); ctx.clip();
    ctx.strokeStyle = GOLD; ctx.globalAlpha = 0.85; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
    ctx.beginPath(); ctx.moveTo(x, rect.y); ctx.lineTo(x, rect.y + rect.h); ctx.stroke();
    ctx.restore();
  }
  window.GaiaRib = { paint, paintMerc, RIB_LON, nadir, near, far, spinOf };
})();

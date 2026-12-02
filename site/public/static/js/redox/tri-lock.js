// redox/tri-lock.js — Inner GIS △ + outer south △ lock Dual Totality across NOAA, mesh, clutch. (<100L)
(function () {
  if (window.GaiaTriLock) return;
  const D = Math.PI / 180;
  const INNER = [{ id: 'VA', lat: 38.748, lon: -77.675 }, { id: 'FSN', lat: 50.476, lon: 12.370 }, { id: 'NRT', lat: 35.676, lon: 139.650 }];
  const OUTER = [{ id: 'SYD', lat: -33.8688, lon: 151.2093 }, { id: 'GRU', lat: -23.55, lon: -46.63 }, { id: 'JNB', lat: -26.20, lon: 28.05 }];
  function gc(a, b, n) {
    const out = [], φ1 = a.lat * D, λ1 = a.lon * D, φ2 = b.lat * D, λ2 = b.lon * D;
    const d = 2 * Math.asin(Math.min(1, Math.sqrt(Math.sin((φ2 - φ1) / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin((λ2 - λ1) / 2) ** 2))) || 1e-9;
    for (let i = 0; i <= n; i++) {
      const f = i / n, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
      const x = A * Math.cos(φ1) * Math.cos(λ1) + B * Math.cos(φ2) * Math.cos(λ2);
      const y = A * Math.cos(φ1) * Math.sin(λ1) + B * Math.cos(φ2) * Math.sin(λ2);
      const z = A * Math.sin(φ1) + B * Math.sin(φ2);
      out.push({ lat: Math.atan2(z, Math.sqrt(x * x + y * y)) / D, lon: Math.atan2(y, x) / D });
    }
    return out;
  }
  function magnet(ctx, x, y, t, live) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(t);
    ctx.fillStyle = '#f87171'; ctx.fillRect(-7, -2, 7, 4);
    ctx.fillStyle = '#60a5fa'; ctx.fillRect(0, -2, 7, 4);
    ctx.restore();
    ctx.beginPath(); ctx.arc(x, y, 3.2, 0, Math.PI * 2); ctx.fillStyle = live ? '#4ade80' : '#64748b'; ctx.fill();
  }
  function strokeTri(ctx, pts, project, col, dash, t) {
    ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = dash ? 1.3 : 2.1; ctx.setLineDash(dash ? [7, 5] : []);
    for (let i = 0; i < 3; i++) {
      const path = gc(pts[i], pts[(i + 1) % 3], 24);
      ctx.beginPath();
      path.forEach(function (q, k) {
        const p = project(q.lat, q.lon); if (!p) return;
        if (k === 0 || (path[k - 1] && Math.abs(q.lon - path[k - 1].lon) > 170)) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y);
      });
      ctx.stroke();
    }
    pts.forEach(function (v) { const p = project(v.lat, v.lon); if (p) magnet(ctx, p.x, p.y, t, v.id !== 'GRU' && v.id !== 'JNB'); });
    ctx.restore();
  }
  function paintMerc(ctx, rect, project) {
    if (!ctx || !project) return false;
    const t = Date.now() / 700;
    const P = function (lat, lon) { return project(lat, lon, rect); };
    strokeTri(ctx, INNER, P, 'rgba(74,222,128,0.92)', false, t);
    strokeTri(ctx, OUTER, P, 'rgba(253,224,71,0.78)', true, -t);
    return true;
  }
  function paintGlobe(ctx, cx, cy, R) {
    const B = window.__GaiaOuroBase; if (!B || !ctx) return false;
    const proj = B.projectGlobe || B.projectOuroboros;
    if (!proj) return false;
    const P = function (lat, lon) { return proj(lat, lon, cx, cy, R); };
    const t = Date.now() / 700;
    strokeTri(ctx, INNER, P, 'rgba(74,222,128,0.9)', false, t);
    strokeTri(ctx, OUTER, P, 'rgba(253,224,71,0.75)', true, -t);
    return true;
  }
  function frame(pts, z) {
    const B = window.__GaiaOuroBase; if (!B || !B.state) return;
    const lons = pts.map(function (p) { return p.lon; }), lats = pts.map(function (p) { return p.lat; });
    B.state.mercCenterLon = (Math.min.apply(0, lons) + Math.max.apply(0, lons)) / 2;
    B.state.mercCenterY = B.latToMercNorm((Math.min.apply(0, lats) + Math.max.apply(0, lats)) / 2);
    B.state.mercZoom = z || 1.25;
    if (window.GaiaOuroborosHUD) window.GaiaOuroborosHUD.setMode('dual');
  }
  function boot() {
    const g = window.GaiaGisHud;
    if (g && g.zoomGis && !g._tri) {
      const prev = g.zoomGis.bind(g); g._tri = 1;
      g.zoomGis = function (which) {
        if (which === 'tri' || which === 'inner') return frame(INNER, 1.28);
        if (which === 'outer') return frame(OUTER, 1.12);
        return prev(which);
      };
    }
  }
  window.GaiaTriLock = { paintMerc, paintGlobe, INNER, OUTER, frame };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// redox/solar-orbits.js — Actual AU. Earth here. φ-log planets. Oort → Milky Way. Seasons. (<100L)
(function () {
  if (window.GaiaSolar) return;
  const D = Math.PI / 180, τ = Math.PI * 2, INC = Math.sin(23.44 * D);
  const COL = { mercury: '#f8fafc', venus: '#fde68a', mars: '#fb7185', jupiter: '#fdba74', saturn: '#fcd34d', uranus: '#67e8f9', neptune: '#60a5fa' };
  const SITES = [
    { id: 'stonehenge', lat: 51.1789, lon: -1.8262, col: '#fde047', href: 'https://primal.eco/stonehenge' },
    { id: 'rapanui', lat: -27.1127, lon: -109.3497, col: '#fde047', href: 'https://primal.eco/rapanui' },
    { id: 'newgrange', lat: 53.6947, lon: -6.4755, col: '#d4a574', href: 'https://primal.eco/stonehenge' },
    { id: 'giza', lat: 29.9792, lon: 31.1342, col: '#d4a574', href: 'https://primal.eco/' }
  ];
  function logR(au) { return Math.log(1 + au * 2.2) / Math.log(67); }
  function paint(ctx, cx, cy, R, sm, state) {
    if (!ctx) return;
    const globeR = R * 0.92, span = R * 0.995 - globeR * 1.08, outer = (state && state.outerLon) || 0;
    const G = window.__GaiaOuroBase && window.__GaiaOuroBase.projectGlobe;
    const H = window.gaiaSky && window.gaiaSky.helio && window.gaiaSky.helio(Date.now());
    const k = (sm && sm.sun) ? sm.sun.lat / 23.44 : 0, ax = Math.sin(23.44 * D * k) * globeR, ay = Math.cos(23.44 * D * k) * globeR;
    ctx.save(); ctx.strokeStyle = '#fde047aa'; ctx.lineWidth = 1.2; ctx.setLineDash([4, 5]);
    ctx.beginPath(); ctx.moveTo(cx + ax, cy + ay); ctx.lineTo(cx - ax, cy - ay); ctx.stroke(); ctx.setLineDash([]);
    ctx.font = 'bold 8px ui-monospace,monospace'; ctx.fillStyle = '#fde047';
    ctx.fillText((k >= 0 ? 'summer' : 'winter') + ' · 23.44°', cx + ax + 6, cy - ay); ctx.restore();
    if (G) [23.44, -23.44, 66.56, -66.56].forEach(function (lat, i) {
      ctx.beginPath(); let pen = false;
      for (let lon = -180; lon <= 180; lon += 8) {
        const p = G(lat, lon, cx, cy, globeR); if (!p) { pen = false; continue; }
        if (!pen) { ctx.moveTo(p.x, p.y); pen = true; } else ctx.lineTo(p.x, p.y);
      }
      ctx.strokeStyle = i < 2 ? '#fde04755' : '#67e8f944'; ctx.lineWidth = 0.8; ctx.stroke();
    });
    const earth = (H && H.earth) || { x: -1, y: 0 };
    function put(x, y) {
      const dx = x - earth.x, dy = y - earth.y, au = Math.hypot(dx, dy) || 0.001;
      const ang = Math.atan2(dx, -dy) - outer * D, a = globeR * 1.08 + span * logR(au);
      return { x: cx + a * Math.sin(ang), y: cy - a * Math.cos(ang) * INC, au: au };
    }
    Object.keys(COL).forEach(function (n) {
      const b = H && H[n]; if (!b) return;
      const p = put(b.x, b.y);
      ctx.beginPath(); ctx.arc(p.x, p.y, n[0] === 'j' ? 4 : 2.5, 0, τ); ctx.fillStyle = COL[n]; ctx.fill();
      ctx.fillStyle = COL[n]; ctx.font = 'bold 8px ui-monospace,monospace';
      ctx.fillText(n + ' ' + b.au.toFixed(b.au > 8 ? 0 : 2) + 'AU', p.x + 5, p.y - 2);
    });
    const sun = put(0, 0);
    ctx.beginPath(); ctx.arc(sun.x, sun.y, 8, 0, τ); ctx.fillStyle = '#fde047'; ctx.fill();
    ctx.fillText('Sun 1AU', sun.x + 8, sun.y - 4);
    ctx.beginPath(); ctx.arc(cx, cy, R * 0.99, 0, τ); ctx.strokeStyle = '#c084fc66'; ctx.lineWidth = 1.5; ctx.setLineDash([2, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#e2e8f0'; ctx.fillText('Oort → Milky Way', cx - 44, cy - R * 0.99 + 11);
    ctx.fillStyle = '#c084fc'; ctx.fillText('from Earth · Hubble · Moon', cx - 54, cy - R * 0.99 + 21);
    if (H && state && H.eclipse && state._ecl !== H.eclipse && window.gaiaSky && window.GaiaEarthAmalgam) {
      state._ecl = H.eclipse;
      const aim = H.eclipse === 'solar' ? sm.sun : (sm.moon || sm.sun);
      const near = SITES.filter(function (s) { return window.gaiaSky.apart(s, aim) < 42; });
      if (near.length && window.GaiaEarthAmalgam.merge) window.GaiaEarthAmalgam.merge(near);
    }
  }
  window.GaiaSolar = { paint, logR, sites: SITES };
})();

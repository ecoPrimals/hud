// redox/planet-water.js — WATER moving over the planet. Great Lakes · Mississippi · divide · seas. (<100L)
(function () {
  if (window.GaiaPlanetWater) return;
  const CAD = 'https://footprint.primal.eco/data/reality/water-flow-cad.geojson';
  const LOC = '/static/reality/water-flow-cad.geojson';
  let feats = [], live = 1, t0 = Date.now();
  function along(coords, u) {
    if (!coords || coords.length < 2) return null;
    const segs = []; let tot = 0;
    for (let i = 1; i < coords.length; i++) {
      const a = coords[i - 1], b = coords[i];
      const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1e-6;
      segs.push({ a: a, b: b, L: L }); tot += L;
    }
    let d = ((u % 1) + 1) % 1 * tot;
    for (let i = 0; i < segs.length; i++) {
      if (d <= segs[i].L) {
        const f = d / segs[i].L, a = segs[i].a, b = segs[i].b;
        return { lon: a[0] + (b[0] - a[0]) * f, lat: a[1] + (b[1] - a[1]) * f };
      }
      d -= segs[i].L;
    }
    const last = coords[coords.length - 1];
    return { lon: last[0], lat: last[1] };
  }
  function drink() {
    function take(d) { feats = (d && d.features) || []; }
    fetch(LOC, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(take).catch(function () {
      fetch(CAD, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(take).catch(function () {});
    });
  }
  function paintPath(ctx, project, f, col, dash) {
    const g = f.geometry; if (!g || g.type !== 'LineString') return;
    const pts = (g.coordinates || []).map(function (c) { return project(c[1], c[0]); }).filter(Boolean);
    if (pts.length < 2) return;
    ctx.beginPath(); pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); });
    ctx.strokeStyle = col; ctx.lineWidth = dash ? 1.4 : 2.2; if (dash) ctx.setLineDash([7, 5]); ctx.stroke(); ctx.setLineDash([]);
  }
  function drops(ctx, project, f, now) {
    const g = f.geometry; if (!g || g.type !== 'LineString') return;
    const n = 5;
    for (let i = 0; i < n; i++) {
      const u = (now * (0.04 + (i % 3) * 0.01) + i / n) % 1;
      const p = along(g.coordinates, u); if (!p) continue;
      const q = project(p.lat, p.lon); if (!q) continue;
      ctx.beginPath(); ctx.arc(q.x, q.y, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56,189,248,0.95)'; ctx.fill();
    }
  }
  function paintMerc(ctx, rect) {
    if (!live || !ctx || !rect) return;
    const B = window.__GaiaOuroBase; if (!B || !B.projectMercator) return;
    const now = (Date.now() - t0) / 1000;
    const P = function (lat, lon) { return B.projectMercator(lat, lon, rect); };
    feats.forEach(function (f) {
      const k = (f.properties && f.properties.kind) || '';
      if (k === 'flow-axis') { paintPath(ctx, P, f, 'rgba(56,189,248,0.85)', false); drops(ctx, P, f, now); }
      if (k === 'divide-axis') paintPath(ctx, P, f, 'rgba(192,132,252,0.8)', true);
      if (k === 'seas-ring') paintPath(ctx, P, f, 'rgba(14,116,144,0.7)', true);
    });
  }
  function paintGlobe(ctx, cx, cy, R) {
    if (!live || !ctx) return;
    const B = window.__GaiaOuroBase, G = B && B.projectGlobe; if (!G) return;
    const now = (Date.now() - t0) / 1000;
    const P = function (lat, lon) { return G(lat, lon, cx, cy, R * 0.92); };
    feats.forEach(function (f) {
      const k = (f.properties && f.properties.kind) || '';
      if (k === 'flow-axis') { paintPath(ctx, P, f, 'rgba(56,189,248,0.9)', false); drops(ctx, P, f, now); }
      if (k === 'divide-axis') paintPath(ctx, P, f, 'rgba(192,132,252,0.75)', true);
      if (k === 'seas-ring') paintPath(ctx, P, f, 'rgba(14,165,233,0.55)', true);
    });
  }
  drink();
  window.GaiaPlanetWater = { paintMerc: paintMerc, paintGlobe: paintGlobe, set: function (v) { live = v ? 1 : 0; }, drink: drink };
})();

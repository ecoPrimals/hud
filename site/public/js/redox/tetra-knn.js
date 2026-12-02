// redox/tetra-knn.js — Body 3D tetrahedral KNN graph on Dual Totality. Public crust only. (<100L)
(function () {
  if (window.GaiaTetraKnn) return;
  const CAD = 'https://footprint.primal.eco/data/reality/body-knn-nodes.json';
  const LOC = '/static/reality/body-knn-nodes.json';
  const COL = { park: '#2ecc71', mountain: '#e67e22', canyon: '#d35400', river: '#1abc9c', lake: '#2980b9', divide: '#9b59b6', ocean: '#67e8f9', city: '#f1c40f' };
  let nodes = [], live = 1;
  function drink() {
    function take(d) { nodes = ((d && d.nodes) || []).filter(function (n) { return typeof n.lat === 'number' && n.type !== 'house'; }); }
    fetch(LOC, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : Promise.reject(); }).then(take).catch(function () {
      fetch(CAD, { cache: 'no-store' }).then(function (r) { return r.json(); }).then(take).catch(function () {});
    });
  }
  function knn(a, k) {
    return nodes.map(function (b) {
      if (b === a) return null;
      const dlat = (b.lat - a.lat) * Math.PI / 180, dlon = (b.lon - a.lon) * Math.PI / 180;
      const h = Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(b.lat * Math.PI / 180) * Math.sin(dlon / 2) ** 2;
      return { b: b, d: 2 * Math.asin(Math.min(1, Math.sqrt(h))) };
    }).filter(Boolean).sort(function (x, y) { return x.d - y.d; }).slice(0, k);
  }
  function paint(ctx, project, tetra) {
    if (!live || !ctx || !project || !nodes.length) return;
    const sample = nodes.filter(function (n, i) { return n.type !== 'park' || i % 6 === 0; });
    sample.forEach(function (a) {
      knn(a, tetra ? 3 : 2).forEach(function (e) {
        const p = project(a.lat, a.lon), q = project(e.b.lat, e.b.lon); if (!p || !q) return;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y);
        ctx.strokeStyle = a.type === e.b.type ? 'rgba(155,89,182,0.35)' : 'rgba(231,76,60,0.28)';
        ctx.lineWidth = tetra ? 1.3 : 0.8; ctx.stroke();
      });
    });
    sample.forEach(function (n) {
      const p = project(n.lat, n.lon); if (!p) return;
      ctx.beginPath(); ctx.arc(p.x, p.y, n.type === 'city' ? 2.4 : 3.2, 0, Math.PI * 2);
      ctx.fillStyle = COL[n.type] || '#9b59b6'; ctx.fill();
    });
  }
  function paintMerc(ctx, rect) {
    const B = window.__GaiaOuroBase; if (!B || !B.projectMercator || !rect) return;
    paint(ctx, function (lat, lon) { return B.projectMercator(lat, lon, rect); }, true);
  }
  function paintGlobe(ctx, cx, cy, R) {
    const B = window.__GaiaOuroBase, G = B && B.projectGlobe; if (!G) return;
    paint(ctx, function (lat, lon) { return G(lat, lon, cx, cy, R * 0.92); }, true);
  }
  drink();
  window.GaiaTetraKnn = { paintMerc: paintMerc, paintGlobe: paintGlobe, set: function (v) { live = v ? 1 : 0; }, drink: drink };
})();

// redox/clutch-graph.js — The missing Investigate box IS the clutch. Live walkable graph. (<100L)
(function () {
  if (window.GaiaClutchGraph) return;
  const COL = { actor: '#e74c3c', judge: '#f1c40f', political: '#9b59b6', school: '#3498db', entity: '#1abc9c', enforcement: '#fb7185', institutional: '#94a3b8' };
  const FLOW = { money: '#2ecc71', power: '#e74c3c', influence: '#f39c12', position: '#3498db' };
  function want() {
    return !!document.getElementById('investigation-graph') || (location.hostname || '').toLowerCase().startsWith('clutch.');
  }
  function stage() {
    let el = document.getElementById('investigation-graph');
    if (el) return el;
    if (!(location.hostname || '').toLowerCase().startsWith('clutch.')) return null;
    const host = document.querySelector('main.sn-wrap') || document.querySelector('.zh-body') || document.body;
    el = document.createElement('div');
    el.id = 'investigation-graph';
    el.className = 'sn-box';
    el.style.cssText = 'min-height:72vh;margin:16px 0;border-color:#f87171;position:relative;overflow:hidden';
    host.prepend(el);
    return el;
  }
  function paint(el, g) {
    const w = Math.max(220, el.clientWidth || 320), h = Math.max(200, el.clientHeight || Math.round(w * 0.72));
    el.innerHTML = '';
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.style.cssText = 'width:100%;height:auto;cursor:pointer';
    el.appendChild(cv);
    const nodes = (g.nodes || []).map((n, i) => {
      const a = (i / Math.max(1, g.nodes.length)) * Math.PI * 2;
      return Object.assign({ x: w / 2 + Math.cos(a) * w * 0.28, y: h / 2 + Math.sin(a) * h * 0.28, vx: 0, vy: 0 }, n);
    });
    const idOf = {}; nodes.forEach((n) => { idOf[n.id] = n; });
    const edges = (g.edges || []).map((e) => ({ a: idOf[e.source], b: idOf[e.target], flow: e.flow })).filter((e) => e.a && e.b);
    const ctx = cv.getContext('2d');
    function tick() {
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
          const d = Math.max(40, Math.hypot(dx, dy));
          const f = 420 / (d * d);
          nodes[i].vx += dx / d * f; nodes[i].vy += dy / d * f;
          nodes[j].vx -= dx / d * f; nodes[j].vy -= dy / d * f;
        }
      }
      edges.forEach((e) => {
        const dx = e.b.x - e.a.x, dy = e.b.y - e.a.y, d = Math.max(1, Math.hypot(dx, dy));
        const f = (d - 140) * 0.012;
        e.a.vx += dx / d * f; e.a.vy += dy / d * f; e.b.vx -= dx / d * f; e.b.vy -= dy / d * f;
      });
      nodes.forEach((n) => {
        n.vx += (w / 2 - n.x) * 0.004; n.vy += (h / 2 - n.y) * 0.004;
        n.vx *= 0.82; n.vy *= 0.82; n.x += n.vx; n.y += n.vy;
        n.x = Math.max(28, Math.min(w - 28, n.x)); n.y = Math.max(28, Math.min(h - 28, n.y));
      });
      ctx.fillStyle = '#070b12'; ctx.fillRect(0, 0, w, h);
      edges.forEach((e) => {
        ctx.strokeStyle = FLOW[e.flow] || '#64748b'; ctx.lineWidth = 1.4; ctx.globalAlpha = 0.7;
        ctx.beginPath(); ctx.moveTo(e.a.x, e.a.y); ctx.lineTo(e.b.x, e.b.y); ctx.stroke();
      });
      ctx.globalAlpha = 1;
      nodes.forEach((n) => {
        ctx.beginPath(); ctx.arc(n.x, n.y, n.id === 'clutch' ? 14 : (nodes.length > 80 ? 5 : 8), 0, Math.PI * 2);
        ctx.fillStyle = n.id === 'clutch' ? '#f472b6' : (COL[n.kind] || '#86efac'); ctx.fill();
        ctx.font = 'bold 10px ui-monospace, monospace'; ctx.fillStyle = '#e2e8f0';
        ctx.fillText(n.label, n.x + 10, n.y - 6);
      });
      requestAnimationFrame(tick);
    }
    tick();
    cv.addEventListener('click', (ev) => {
      const r = cv.getBoundingClientRect();
      const x = (ev.clientX - r.left) * cv.width / r.width, y = (ev.clientY - r.top) * cv.height / r.height;
      const hit = nodes.find((n) => Math.hypot(n.x - x, n.y - y) < 18);
      if (hit && hit.href) location.href = hit.href;
    });
    const meta = document.createElement('div');
    meta.style.cssText = 'position:absolute;left:10px;top:8px;font:11px ui-monospace,monospace;color:#fde047';
    meta.textContent = 'CLUTCH ATE DETROIT · ' + nodes.length + ' nodes · ' + edges.length + ' edges · click a node → webpage';
    el.appendChild(meta);
  }
  function boot() {
    if (!want()) return;
    const el = stage();
    if (!el) return;
    el.textContent = 'engaging clutch…';
    fetch('/api/graph.json', { cache: 'no-store' }).then((r) => r.json()).then((g) => paint(el, g)).catch(() => { el.textContent = 'clutch waiting on /api/graph.json'; });
  }
  window.GaiaClutchGraph = { boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

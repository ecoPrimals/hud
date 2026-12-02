// redox/nest-layers.js — Sphere fill is MASS not a lamp. Iron core is dark. Ionosphere is a rim. Spotlight is the Sun. (<100L)
(function () {
  if (window.GaiaNestLayers) return;
  function rings() {
    const L = (window.GaiaRedoxLayers && window.GaiaRedoxLayers.LAYERS) || [];
    return L.slice().sort((a, b) => a.n - b.n);
  }
  function paint(ctx, cx, cy, tR) {
    if (!ctx || !tR) return;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, tR, 0, Math.PI * 2); ctx.clip();
    const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, tR);
    g.addColorStop(0, 'rgba(28,12,6,0.62)');
    g.addColorStop(0.17, 'rgba(70,28,10,0.32)');
    g.addColorStop(0.36, 'rgba(40,18,10,0.12)');
    g.addColorStop(0.62, 'rgba(0,0,0,0)');
    g.addColorStop(0.92, 'rgba(56,189,248,0.07)');
    g.addColorStop(1, 'rgba(125,211,252,0.20)');
    ctx.fillStyle = g; ctx.fill();
    rings().forEach(function (layer) {
      const r = tR * (0.14 + (layer.n / 8) * 0.84);
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = layer.color; ctx.globalAlpha = layer.n === 1 || layer.n === 7 ? 0.4 : 0.14;
      ctx.lineWidth = layer.n === 1 || layer.n === 7 ? 1.5 : 0.7; ctx.stroke();
    });
    ctx.globalAlpha = 0.75;
    ctx.font = 'bold 8px ui-monospace, monospace';
    ctx.fillStyle = '#78350f'; ctx.fillText('iron core', cx - 24, cy + 3);
    ctx.fillStyle = '#67e8f9'; ctx.fillText('ionosphere', cx - 30, cy - tR + 11);
    ctx.restore();
  }
  function mount(el) {
    if (!el) return;
    const rows = rings().map(function (L) {
      return `<div style="display:flex;gap:8px;align-items:center;margin:3px 0;border-left:4px solid ${L.color};padding-left:8px">
        <b style="color:${L.color}">L${L.n} ${L.id}</b><span class="sn-pill">${L.r}</span>
        <span style="font-size:11px;color:#cbd5e1">CIS ${L.cis} · TUBE ${L.tube} · TRANS ${L.trans}</span></div>`;
    }).join('');
    el.innerHTML = `<div class="sn-box" style="border-color:#4ade80">
      <h3><span>NESTED LAYERS · mass fill · spotlight is the Sun</span>
        <a class="grx-vbtn" href="https://sporeprint.primals.eco/cogen/EPITOPE_SORT_COMPRESSION" target="_blank" rel="noopener">coGen #14 ↗</a></h3>
      <div class="sn-kv">L1 iron core is dark mass. L7 ionosphere is the rim. NOAA is simple light. Never iframe nestgate.</div>
      ${rows}
      <div id="sn-nest-tube"></div>
      <div id="investigation-graph" class="sn-box" style="min-height:42vh;margin-top:10px;border-color:#f87171"></div>
    </div>`;
    if (window.GaiaTubeBoard) window.GaiaTubeBoard.renderInto(document.getElementById('sn-nest-tube'));
    if (window.GaiaClutchGraph) window.GaiaClutchGraph.boot();
  }
  window.GaiaNestLayers = { paint, mount, rings };
})();

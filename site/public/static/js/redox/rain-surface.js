// redox/rain-surface.js — Thymus Surface Rain Telemetry & Live Multi-Drop Watershed Canvas (<100 lines).
(function () {
  if (window.GaiaRainSurface) return;
  const PAL = { human: '#4ade80', agent: '#c084fc', crawler: '#fbbf24', house: '#38bdf8' };
  let timer = null, anim = null;

  function mount(el) {
    if (!el) return;
    if (timer) clearInterval(timer);
    if (anim) cancelAnimationFrame(anim);
    el.innerHTML = `
      <div class="sn-box">
        <h3><span>🌧️ THYMUS · Gaia feels WHO / WHERE / WHY on her surface</span><span id="rn-rate" class="sn-pill">sensing…</span></h3>
        <div id="rn-kpis" class="sn-grid3" style="margin-bottom:8px"></div>
        <div id="rn-where" class="sn-kv" style="margin-bottom:8px"></div>
        <canvas id="rn-cv" width="960" height="230" style="width:100%;height:230px;background:#040811;border:1px solid rgba(45,212,191,.35);border-radius:10px;display:block"></canvas>
      </div>
      <div class="sn-grid2">
        <div class="sn-box"><h3><span>🌊 Active Route Watershed (Where Rain Flows)</span></h3><div id="rn-paths" class="sn-kv"></div></div>
        <div class="sn-box"><h3><span>🫧 Live Veiled Request Stream (Zero Raw IPs)</span></h3><div id="rn-feed" class="sn-kv" style="max-height:220px;overflow-y:auto"></div></div>
      </div>`;

    const cv = document.getElementById('rn-cv');
    const ctx = cv.getContext('2d');
    const particles = [], ripples = [];
    let lastSeq = 0;

    function addDrop(d) {
      const col = PAL[d.kind] || PAL.human;
      particles.push({
        x: ((d.seq * 1103515245) % 900) + 30,
        y: -Math.random() * 160,
        vy: 2.5 + (d.kind === 'human' ? 0.8 : 1.5) + Math.random(),
        col, lbl: `${d.kind}:${(d.path || '/').slice(0, 20)}`, veil: d.veil
      });
      if (particles.length > 90) particles.shift();
    }

    function step() {
      if (!document.body.contains(cv)) return;
      ctx.fillStyle = 'rgba(4,8,17,0.28)';
      ctx.fillRect(0, 0, 960, 230);
      const wy = 202;
      ctx.strokeStyle = 'rgba(45,212,191,0.28)';
      ctx.beginPath(); ctx.moveTo(0, wy); ctx.lineTo(960, wy); ctx.stroke();
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]; p.y += p.vy; p.x -= 0.25;
        ctx.strokeStyle = p.col; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y - 16); ctx.lineTo(p.x, p.y); ctx.stroke();
        if (i >= particles.length - 12) { ctx.fillStyle = p.col; ctx.font = '10px monospace'; ctx.fillText(p.lbl, p.x + 5, p.y - 2); }
        if (p.y >= wy) { ripples.push({ x: p.x, r: 3, a: 0.8, col: p.col }); p.y = -15 - Math.random() * 90; }
      }
      for (let k = ripples.length - 1; k >= 0; k--) {
        const rp = ripples[k]; rp.r += 1.8; rp.a -= 0.025;
        if (rp.a <= 0) { ripples.splice(k, 1); continue; }
        ctx.strokeStyle = rp.col; ctx.globalAlpha = rp.a;
        ctx.beginPath(); ctx.ellipse(rp.x, wy, rp.r * 2.2, rp.r * 0.45, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.globalAlpha = 1;
      }
      anim = requestAnimationFrame(step);
    }
    step();

    async function poll() {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      try {
        const r = await fetch(`/api/rain?since=${lastSeq}`, { headers: { Accept: 'application/json' } }).then(x => x.json());
        if (r.seq_head) lastSeq = r.seq_head;
        (r.drops || []).forEach(addDrop);
        const c = r.who || r.counts || {}, uv = r.unique_veils || {};
        document.getElementById('rn-rate').textContent = `${r.drops_last_60s || 0} drops/60s · ${uv.total || 0} unique veils`;
        document.getElementById('rn-kpis').innerHTML = [
          [`WHO · humans`, `${c.human || 0} (${uv.human || 0} veils)`, '#4ade80'],
          [`WHO · agents`, `${c.agent || 0} (${uv.agent || 0} veils)`, '#c084fc'],
          [`WHO · crawlers`, `${c.crawler || 0} (${uv.crawler || 0} veils)`, '#fbbf24'],
          [`WHO · house`, `${c.house || 0} LAN`, '#38bdf8'],
        ].map(([k, v, col]) => `<div class="sn-box" style="margin:0;border-color:${col}55"><div style="font-size:10px;color:#94a3b8">${k}</div><div style="font-size:14px;font-weight:700;color:${col};margin-top:3px">${v}</div></div>`).join('');
        document.getElementById('rn-where').innerHTML = (r.where || []).map(w => `<span class="sn-pill">WHERE ${w.k} · ${w.n}</span>`).join(' ') || '<span class="sn-pill">WHERE wan until CF-IPCountry</span>';
        document.getElementById('rn-paths').innerHTML = (r.why || r.top_paths || []).map(p => `<div style="display:flex;justify-content:space-between;padding:3px 0;border-bottom:1px solid #1e293b"><code>${p.path || p.k}</code><span><b>${p.hits || p.n}</b> WHY</span></div>`).join('') || 'Awaiting surface drops…';
        if (r.drops && r.drops.length) {
          const feed = document.getElementById('rn-feed');
          const rows = r.drops.slice(-18).reverse().map(d => `<div style="padding:2px 0;border-bottom:1px solid #0f172a"><span style="color:${PAL[d.kind] || '#fff'}">WHO ${d.who || d.kind}</span> WHERE <b>${d.where || 'WAN'}</b> WHY <code>${d.why || d.path}</code> <span style="color:#64748b">${d.veil}</span></div>`).join('');
          feed.innerHTML = rows + feed.innerHTML.slice(0, 1800);
        }
      } catch (_) {}
    }
    poll(); timer = setInterval(poll, 2000);
  }
  window.GaiaRainSurface = { mount };
})();

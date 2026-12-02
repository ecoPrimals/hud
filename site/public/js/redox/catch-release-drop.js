// redox/catch-release-drop.js — Multi-Drop Live HTTP Rain Flow (Humans + Agents + Crawlers) + Lattice (<100 lines).
(function () {
  const c = document.getElementById('bg-super');
  if (!c) return;
  const ctx = c.getContext('2d');
  const rawPath = location.pathname === '/encounter' ? (new URLSearchParams(location.search).get('from') || '/rain-flow') : location.pathname;
  const waterTarget = `/water?drop=${encodeURIComponent(rawPath)}&ts=${Date.now()}`;
  const splashBtn = document.getElementById('cr-splash-now');
  if (splashBtn) splashBtn.href = waterTarget;
  const title = document.getElementById('cr-title');
  if (title) title.textContent = `🌧️ ψ(${rawPath}) · Live Rain Flow of Humans & Agents`;

  let W = (c.width = window.innerWidth), H = (c.height = window.innerHeight);
  window.addEventListener('resize', () => { W = c.width = window.innerWidth; H = c.height = window.innerHeight; });

  const PAL = { human: '74,222,128', agent: '192,132,252', crawler: '251,191,36', house: '56,189,248' };
  const chars = rawPath.replace(/[^a-zA-Z0-9]/g, '') || 'ANDERSONRAINFLOW';
  const nodes = Array.from({ length: 58 }, (_, i) => ({
    x: Math.random() * W, y: Math.random() * H * 0.84,
    vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
    aa: i < chars.length ? chars[i].toUpperCase() : '', hue: i % 2 ? '45,212,191' : '56,189,248'
  }));
  const drops = [], ripples = [];
  let lastSeq = 0, hold = new URLSearchParams(location.search).get('hold') === '1', secs = 12;

  function spawnDrop(d) {
    const rgb = PAL[d.kind] || PAL.human;
    drops.push({
      x: (Math.abs((d.seq || 1) * 2654435761) % Math.max(200, W - 80)) + 40,
      y: -Math.random() * H * 0.55,
      vy: 3.1 + (d.kind === 'human' ? 0.9 : 1.7) + Math.random() * 1.4,
      vx: -0.35, len: d.kind === 'human' ? 22 : 16, rgb,
      lbl: `${d.kind === 'human' ? '🧑' : d.kind === 'agent' ? '🤖' : '🕷️'} ${(d.path || '/').slice(0, 22)}`
    });
    if (drops.length > 110) drops.shift();
  }

  async function pollRain() {
    try {
      const r = await fetch(`/api/rain?since=${lastSeq}`, { headers: { Accept: 'application/json' } }).then(x => x.json());
      if (r.seq_head) lastSeq = r.seq_head;
      (r.drops || []).forEach(spawnDrop);
      const m = document.getElementById('cr-metrics');
      if (m && r.counts) {
        m.textContent = `🌧️ ${r.drops_last_60s || 0} drops/60s · Unique Veils: ${r.unique_veils.total} (🧑 Human ${r.counts.human} · 🤖 Agent ${r.counts.agent} · 🕷️ Crawler ${r.counts.crawler})`;
      }
    } catch (_) {}
  }

  function draw() {
    ctx.fillStyle = 'rgba(5, 8, 15, 0.24)';
    ctx.fillRect(0, 0, W, H);
    const waterY = H * 0.87;
    for (let i = 0; i < nodes.length; i++) {
      const a = nodes[i];
      a.x = (a.x + a.vx + W) % W; a.y = (a.y + a.vy + waterY) % waterY;
      for (let j = i + 1; j < nodes.length; j++) {
        const b = nodes[j], dist = Math.hypot(a.x - b.x, a.y - b.y);
        if (dist < 118) {
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(${a.hue},${(0.18 * (1 - dist / 118)).toFixed(3)})`; ctx.stroke();
        }
      }
      ctx.fillStyle = `rgba(${a.hue},0.72)`; ctx.fillRect(a.x - 1.5, a.y - 1.5, 3, 3);
      if (a.aa) { ctx.fillStyle = '#a7f3d0'; ctx.font = '9.5px monospace'; ctx.fillText(a.aa, a.x + 4, a.y - 3); }
    }
    for (let i = drops.length - 1; i >= 0; i--) {
      const d = drops[i];
      d.x += d.vx; d.y += d.vy;
      ctx.beginPath(); ctx.moveTo(d.x, d.y - d.len); ctx.lineTo(d.x - d.vx * 3, d.y);
      ctx.strokeStyle = `rgba(${d.rgb},0.88)`; ctx.lineWidth = 1.9; ctx.stroke();
      ctx.beginPath(); ctx.arc(d.x, d.y, 2.8, 0, Math.PI * 2); ctx.fillStyle = `rgba(${d.rgb},0.95)`; ctx.fill();
      if (i >= drops.length - 14) { ctx.fillStyle = `rgba(${d.rgb},0.82)`; ctx.font = '9.5px monospace'; ctx.fillText(d.lbl, d.x + 6, d.y); }
      if (d.y >= waterY) {
        ripples.push({ x: d.x, y: waterY, r: 3, a: 0.72, rgb: d.rgb });
        d.y = -20 - Math.random() * 140;
      }
    }
    for (let k = ripples.length - 1; k >= 0; k--) {
      const rp = ripples[k]; rp.r += 2.1; rp.a -= 0.016;
      if (rp.a <= 0) { ripples.splice(k, 1); continue; }
      ctx.beginPath(); ctx.ellipse(rp.x, rp.y, rp.r * 2.3, rp.r * 0.5, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(${rp.rgb},${rp.a.toFixed(2)})`; ctx.lineWidth = 1.2; ctx.stroke();
    }
    requestAnimationFrame(draw);
  }
  draw(); pollRain(); setInterval(pollRain, 2000);
  fetch('/api/renvois?code=GAIA', { headers: { Accept: 'application/json' } }).then(r => r.json()).then(rv => {
    const box = document.getElementById('cr-renvois');
    if (box && rv.nodes) box.innerHTML = rv.nodes.slice(0, 5).map(n => `<a class="grx-vbtn" href="${n.route || '/senses'}">Collapse → ${n.code}</a>`).join('');
  }).catch(() => {});
  const holdBtn = document.getElementById('cr-hold-btn');
  if (holdBtn) holdBtn.onclick = () => { hold = !hold; holdBtn.classList.toggle('active', hold); holdBtn.textContent = hold ? '▶ Resume Splash to /water' : '🔬 Hold Rain Flow Here'; };
  setInterval(() => { if (!hold) { secs = Math.max(0, secs - 1); const el = document.getElementById('cr-sec'); if (el) el.textContent = String(secs); if (secs === 0) location.href = waterTarget; } }, 1000);
})();

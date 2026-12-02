// redox/kenshi-globe.js — kenshi.reborn snowglobe. A-Life in a glass orb. Not fossil HTML. (<100L)
(function () {
  if (window.GaiaKenshiGlobe) return;
  const F = ['#d4a574', '#5aad72', '#5b8fd4', '#d45b5b', '#9b7ed4'];
  function canvas() {
    let cv = document.getElementById('sn-kenshi') || document.getElementById('hud-kenshi');
    if (cv) return cv;
    if ((document.documentElement.getAttribute('data-face') || '') !== 'gis') return null;
    cv = document.createElement('canvas'); cv.id = 'hud-kenshi'; cv.width = 210; cv.height = 210;
    cv.style.cssText = 'position:fixed;left:.618rem;bottom:.618rem;z-index:40;width:13rem;height:13rem;border-radius:50%;border:2px solid #7a5f3e;box-shadow:inset 0 0 28px #d4a57440,0 0 18px #08090b;cursor:pointer';
    cv.title = 'kenshi.reborn · snowglobe';
    cv.addEventListener('click', function () { location.href = '/kenshi-reborn'; });
    document.body.appendChild(cv);
    return cv;
  }
  function boot() {
    const cv = canvas(); if (!cv) return;
    const ctx = cv.getContext('2d'), n = 40, w = cv.width, h = cv.height, r = Math.min(w, h) / 2 - 4;
    const agents = Array.from({ length: n }, function (_, i) {
      const a = Math.random() * 6.28, d = Math.random() * r * 0.82;
      return { x: w / 2 + Math.cos(a) * d, y: h / 2 + Math.sin(a) * d, vx: (Math.random() - 0.5) * 0.7, vy: (Math.random() - 0.5) * 0.7, f: i % 5 };
    });
    const snow = Array.from({ length: 28 }, function () { return { x: Math.random() * w, y: Math.random() * h, s: 0.4 + Math.random() * 1.2 }; });
    function tick() {
      ctx.clearRect(0, 0, w, h);
      ctx.save(); ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, 6.28); ctx.clip();
      const g = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, r);
      g.addColorStop(0, '#1a140e'); g.addColorStop(1, '#08090b'); ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      snow.forEach(function (p) { p.y += p.s; if (p.y > h) { p.y = 0; p.x = Math.random() * w; } ctx.fillStyle = '#e0dcd688'; ctx.fillRect(p.x, p.y, 1.4, 1.4); });
      agents.forEach(function (a) {
        a.x += a.vx; a.y += a.vy;
        const dx = a.x - w / 2, dy = a.y - h / 2, d = Math.hypot(dx, dy);
        if (d > r - 8) { a.vx -= dx / d * 0.08; a.vy -= dy / d * 0.08; }
        a.vx += (Math.random() - 0.5) * 0.05; a.vy += (Math.random() - 0.5) * 0.05;
        a.vx *= 0.98; a.vy *= 0.98;
        ctx.beginPath(); ctx.arc(a.x, a.y, 2.4, 0, 6.28); ctx.fillStyle = F[a.f]; ctx.fill();
      });
      ctx.restore();
      ctx.strokeStyle = '#d4a57488'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(w / 2, h / 2, r, 0, 6.28); ctx.stroke();
      ctx.fillStyle = '#d4a574'; ctx.font = 'bold 9px ui-monospace,monospace'; ctx.fillText('kenshi.reborn', 18, h - 14);
      requestAnimationFrame(tick);
    }
    tick();
  }
  window.GaiaKenshiGlobe = { boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

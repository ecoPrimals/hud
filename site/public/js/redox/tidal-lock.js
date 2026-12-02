// redox/tidal-lock.js — lock = place. Field = clock. Luna 1:1 Earth. Earth free to Sol. Same field as zodiac. (<100L)
(function () {
  if (window.GaiaTidal) return;
  const D = Math.PI / 180, τ = Math.PI * 2;
  function wrap(lon) { return ((lon + 540) % 360) - 180; }
  function pos(a, ang) { return { x: a * Math.sin(ang), y: -a * Math.cos(ang) * Math.sin(23.44 * D), z: a * Math.cos(ang) }; }
  function luna(ctx, cx, cy, a, lon0, state, back, sm) {
    const b = ((state && state.skyBodies) || []).filter(function (s) { return s.id === 'Luna'; })[0];
    const p = pos(a, wrap((b ? b.lon : 0) - lon0) * D);
    if (back ? p.z > 0 : p.z <= 0) return;
    const mx = cx + p.x, my = cy + p.y, lit = sm && sm.lit != null ? sm.lit : 0.5;
    ctx.save(); ctx.globalAlpha = p.z < 0 ? 0.4 : 1;
    if (!back) {
      ctx.setLineDash([3, 4]); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(mx, my);
      ctx.strokeStyle = '#93c5fd88'; ctx.lineWidth = 1; ctx.stroke(); ctx.setLineDash([]);
    }
    let tilt = 90;
    const G = window.__GaiaOuroBase && window.__GaiaOuroBase.projectGlobe;
    if (G && sm && sm.sun) {
      const s = G(sm.sun.lat, sm.sun.lon, cx, cy, a / 1.05);
      if (s) tilt = Math.atan2(s.x - mx, -(s.y - my)) / D;
    }
    if (window.gaiaSky && window.gaiaSky.moonFace) window.gaiaSky.moonFace(ctx, mx, my, 7, lit, tilt, '#1e293b', '#e2e8f0');
    else { ctx.beginPath(); ctx.arc(mx, my, 4, 0, τ); ctx.fillStyle = '#93c5fd'; ctx.fill(); }
    if (!back) {
      ctx.font = 'bold 8px ui-monospace,monospace'; ctx.fillStyle = '#93c5fd';
      ctx.fillText('Luna LOCK', mx + 8, my - 2);
    }
    ctx.restore();
  }
  function chip() {
    const sm = (window.__GaiaOuroBase && window.__GaiaOuroBase.getSunMoon) ? window.__GaiaOuroBase.getSunMoon(Date.now()) : { lit: 0.5 };
    const lit = Math.round((sm.lit || 0) * 100);
    const phase = (window.gaiaSky && window.gaiaSky.moonName && window.gaiaSky.wander) ? window.gaiaSky.moonName(window.gaiaSky.wander(Date.now(), 0).elong) : (lit + '%');
    return '<b>LOCK · tidal</b> shared field with ☉ and zodiac'
      + '<span>Luna → Earth 1:1 · near face never turns</span>'
      + '<span>Earth ↛ Sol · that is day/night · phase ' + phase + ' (' + lit + '%)</span>'
      + '<span>Mercury 3:2 · Phobos·Deimos 1:1</span>'
      + '<span class="sn-kv">Kenshi: planet sits (place) · 2nd moon walks · starfield turns (clock)</span>';
  }
  function mount() {
    let el = document.getElementById('sn-tidal-lock');
    if (!el && document.body) {
      el = document.createElement('div'); el.id = 'sn-tidal-lock'; el.setAttribute('role', 'status');
      const css = document.createElement('style');
      css.textContent = '#sn-tidal-lock{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:4px 12px;font:11px/1.4 ui-monospace,monospace;color:#e2e8f0;background:#02060ea8;border-bottom:1px solid #93c5fd66}#sn-tidal-lock b{color:#93c5fd}';
      document.head.appendChild(css);
      const z = document.getElementById('sn-zodiac-wan');
      if (z && z.parentNode) z.after(el); else document.body.prepend(el);
    }
    if (el) el.innerHTML = chip();
  }
  function boot() { mount(); setInterval(mount, 15000); }
  window.GaiaTidal = { luna, chip, boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

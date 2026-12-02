// redox/zodiac-wan.js — one field. Zodiac IS WAN. Civil year vs true solar + lunar. Named stars wait. (<100L)
(function () {
  if (window.GaiaZodiac) return;
  const DAY = 86400000, TROP = 365.2421897, SID = 365.256363004, SYN = 29.530588853, LUN = SYN * 12;
  const SIGNS = ['Ari', 'Tau', 'Gem', 'Cnc', 'Leo', 'Vir', 'Lib', 'Sco', 'Sgr', 'Cap', 'Aqr', 'Psc'];
  const D = Math.PI / 180, τ = Math.PI * 2;
  function wrap(x) { x %= 360; return x < 0 ? x + 360 : x; }
  function signed(x) { const w = wrap(x); return w > 180 ? w - 360 : w; }
  function wander(ms) { return (window.gaiaSky && window.gaiaSky.wander) ? window.gaiaSky.wander(ms, 0) : { sun: 0, moon: 0, elong: 0 }; }
  function signOf(lon) { const w = wrap(lon), i = Math.floor(w / 30) % 12; return { i: i, name: SIGNS[i], deg: w - i * 30, lon: w }; }
  function findZero(lo, hi, fn) {
    for (let n = 0; n < 28; n++) { const mid = (lo + hi) / 2; if (fn(mid) < 0) lo = mid; else hi = mid; }
    return (lo + hi) / 2;
  }
  function drift(ms) {
    ms = ms || Date.now();
    const y = new Date(ms).getUTCFullYear();
    const jan = Date.UTC(y, 0, 1), nxt = Date.UTC(y + 1, 0, 1), civil = (nxt - jan) / DAY;
    const w = wander(ms), sun = signOf(w.sun), moon = signOf(w.moon);
    const eq = findZero(Date.UTC(y, 2, 18), Date.UTC(y, 2, 22), function (t) { return signed(wander(t).sun); });
    const along = wrap(w.elong || 0), lastNew = ms - (along / 360) * SYN * DAY;
    const ayan = 23.853 + ((ms / DAY - 10957.5) / TROP) * (50.290966 / 3600);
    return {
      y: y, civil: civil, sun: sun, moon: moon, elong: along, equinox: eq, lastNew: lastNew,
      dSolar: civil - TROP, dLunar: civil - LUN, dSidereal: civil - SID,
      tropVsSid: (TROP - SID) * 1440, ayan: ayan,
      toEquinox: (eq - ms) / DAY, sinceNew: (ms - lastNew) / DAY
    };
  }
  function fmtD(d) {
    const s = d < 0, a = Math.abs(d);
    if (a >= 2) return (s ? '−' : '+') + a.toFixed(3) + 'd';
    const h = Math.floor(a * 24), m = Math.round((a * 24 - h) * 60);
    return (s ? '−' : '+') + a.toFixed(3) + 'd (' + (s ? '−' : '+') + h + 'h ' + m + 'm)';
  }
  function chip(d) {
    return '<b>WAN · zodiac</b> one field · place from the ground'
      + '<span>☉ ' + d.sun.name + ' ' + d.sun.deg.toFixed(1) + '° · ☾ ' + d.moon.name + ' ' + d.moon.deg.toFixed(1) + '°</span>'
      + '<span>civil ' + d.y + ' = ' + d.civil + 'd</span>'
      + '<span>Δ solar ' + fmtD(d.dSolar) + '</span>'
      + '<span>Δ lunar ' + fmtD(d.dLunar) + '</span>'
      + '<span>ayanamsa ' + d.ayan.toFixed(2) + '° · field vs sun ' + d.tropVsSid.toFixed(1) + ' min/yr</span>'
      + '<span class="sn-kv">named stars wait · SkyX is a dome, not a catalog</span>';
  }
  function paint(ctx, cx, cy, R, sm, state) {
    if (!ctx) return;
    const d = drift(Date.now()), outer = (state && state.outerLon) || 0, a0 = R * 0.965;
    ctx.save(); ctx.font = 'bold 8px ui-monospace,monospace';
    SIGNS.forEach(function (n, i) {
      const ang = (i * 30 + 15 - outer) * D, x = cx + a0 * Math.sin(ang), y = cy - a0 * Math.cos(ang);
      ctx.fillStyle = i === d.sun.i ? '#fde047' : i === d.moon.i ? '#93c5fd' : '#64748b';
      ctx.fillText(n, x - 8, y + 3);
    });
    function tick(lon, col, r) {
      const ang = (lon - outer) * D;
      ctx.beginPath(); ctx.arc(cx + a0 * Math.sin(ang), cy - a0 * Math.cos(ang), r, 0, τ);
      ctx.fillStyle = col; ctx.fill();
    }
    tick(d.sun.lon, '#fde047', 4); tick(d.moon.lon, '#93c5fd', 3);
    ctx.fillStyle = '#e2e8f0'; ctx.fillText('WAN zodiac · one field', cx - 54, cy + R * 0.78);
    ctx.restore();
  }
  function mount() {
    let el = document.getElementById('sn-zodiac-wan');
    if (!el && document.body) {
      el = document.createElement('div'); el.id = 'sn-zodiac-wan';
      el.setAttribute('role', 'status');
      const css = document.createElement('style');
      css.textContent = '#sn-zodiac-wan{display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:4px 12px;font:11px/1.4 ui-monospace,monospace;color:#e2e8f0;background:#02060ea8;border-bottom:1px solid #4ade8066}#sn-zodiac-wan b{color:#4ade80}#sn-zodiac-wan span{color:#cbd5e1}';
      document.head.appendChild(css);
      const pair = document.getElementById('sn-mouth-pair');
      if (pair && pair.parentNode) pair.after(el); else document.body.prepend(el);
    }
    if (el) el.innerHTML = chip(drift());
  }
  function boot() { mount(); setInterval(mount, 15000); }
  window.GaiaZodiac = { paint, drift, signOf, SIGNS, boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

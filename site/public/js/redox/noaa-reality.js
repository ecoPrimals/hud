// redox/noaa-reality.js — NOAA NESDIS Earth-in-Real-Time = HUD backend to reality. (<100L)
(function () {
  if (window.GaiaNoaaReality) return;
  const FALL = [
    { id: 'east', nadir_lon: -75.2, url: 'https://cdn.star.nesdis.noaa.gov/GOES19/ABI/FD/{band}/1808x1808.jpg' },
    { id: 'west', nadir_lon: -137.0, url: 'https://cdn.star.nesdis.noaa.gov/GOES18/ABI/FD/{band}/1808x1808.jpg' }
  ];
  const BANDS = { geocolor: 'GEOCOLOR', ir: '13', vapor: '09' };
  const imgs = {};
  let disks = FALL, band = 'geocolor', ready = 0;
  function tick() { return Math.floor(Date.now() / 600000); }
  function load() {
    const b = BANDS[band] || 'GEOCOLOR';
    disks.forEach(function (d) {
      const im = new Image();
      im.crossOrigin = 'anonymous';
      im.onload = function () { imgs[d.id] = im; ready = 1; };
      im.src = d.url.replace('{band}', b) + '?t=' + tick();
    });
  }
  function pick() {
    const B = window.__GaiaOuroBase, lon = (B && B.state && B.state.mercCenterLon) || -75;
    return (lon < -110 || lon > 40) ? 'west' : 'east';
  }
  function paintGlobe(ctx, cx, cy, R) {
    const im = imgs[pick()] || imgs.east;
    if (!im || !im.naturalWidth) return false;
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.clip();
    const s = R * 2.02;
    ctx.drawImage(im, cx - s / 2, cy - s / 2, s, s);
    const g = ctx.createRadialGradient(cx - R * 0.28, cy - R * 0.22, R * 0.12, cx, cy, R);
    g.addColorStop(0, 'rgba(255,255,255,0.06)');
    g.addColorStop(0.55, 'rgba(0,0,0,0)');
    g.addColorStop(0.88, 'rgba(0,0,8,0.12)');
    g.addColorStop(1, 'rgba(0,0,8,0.38)');
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
    ctx.restore();
    return true;
  }
  function paintMerc(ctx, rect, project) {
    if (!ready || !project) return false;
    let n = 0;
    disks.forEach(function (d) {
      const im = imgs[d.id]; if (!im || !im.naturalWidth) return;
      const p = project(0, d.nadir_lon, rect);
      const z = (window.__GaiaOuroBase && window.__GaiaOuroBase.state && window.__GaiaOuroBase.state.mercZoom) || 1;
      const r = (rect.w / 360) * z * 81;
      ctx.save();
      ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, Math.PI * 2); ctx.clip();
      ctx.drawImage(im, p.x - r, p.y - r, r * 2, r * 2);
      ctx.restore(); n++;
    });
    return n > 0;
  }
  function bar() {
    if (document.getElementById('sn-noaa-reality')) return;
    const el = document.createElement('div'); el.id = 'sn-noaa-reality'; el.className = 'sn-box';
    el.style.cssText = 'margin:8px 0;border-color:#38bdf8';
    el.innerHTML = '<h3><span>🛰 NOAA NESDIS · backend to reality</span><span class="sn-pill" id="sn-noaa-pill">GeoColor · 10 min</span></h3>\
      <div class="sn-kv">Live GOES full-disk is Terra as she is. Map is knowledge-skin. Never iframe NESDIS.</div>\
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">\
        <button class="grx-vbtn active" data-noaa="geocolor">GeoColor</button>\
        <button class="grx-vbtn" data-noaa="ir">Infrared</button>\
        <button class="grx-vbtn" data-noaa="vapor">Water Vapor</button>\
        <a class="grx-vbtn" href="https://nesdis.noaa.gov/imagery/satellite-maps/earth-real-time" target="_blank" rel="noopener">NESDIS ↗</a></div>';
    el.addEventListener('click', function (e) {
      const b = e.target.closest('[data-noaa]'); if (!b) return;
      band = b.dataset.noaa; load();
      el.querySelectorAll('[data-noaa]').forEach(function (x) { x.classList.toggle('active', x === b); });
      const p = document.getElementById('sn-noaa-pill');
      if (p) p.textContent = (b.textContent || band) + ' · 10 min';
    });
    const host = document.getElementById('hud-ouroboros'); if (host) host.prepend(el);
  }
  function boot() {
    bar();
    fetch('/api/gis/reality', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.disks && d.disks.length) disks = d.disks;
    }).catch(function () {}).then(load);
    setInterval(load, 600000);
  }
  window.GaiaNoaaReality = { paintGlobe, paintMerc, live: function () { return ready; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

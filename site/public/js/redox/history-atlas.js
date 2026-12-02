// redox/history-atlas.js — Click BRINGS the place to you. ↗ walks you to it. Buttons do work. (<100L)
(function () {
  if (window.GaiaHistory) return;
  let ALL = [];
  function chip(p, col) {
    const walk = p.href && !String(p.href).startsWith('/history') ? p.href : '/senses#mesh';
    return `<span class="phi-chip"><button type="button" class="grx-vbtn" data-bring="${p.id}" data-lat="${p.lat}" data-lon="${p.lon}" style="border-color:${col};color:${col}">${p.label}<small> · bring</small></button><a class="grx-vbtn" href="${walk}" title="walk">↗</a></span>`;
  }
  function box(el, title, col, body) {
    if (!el) return;
    el.innerHTML = `<div class="sn-box" style="border-color:${col}"><h3><span>${title}</span></h3>${body}</div>`;
  }
  function pinsOf(d) {
    const out = [];
    (d.then || []).forEach(function (p) { if (typeof p.lat === 'number') out.push({ id: p.id, lat: p.lat, lon: p.lon, col: '#d4a574', href: p.href, kind: 'then', label: p.label || p.id }); });
    (d.now || []).forEach(function (p) { if (typeof p.lat === 'number') out.push({ id: p.id, lat: p.lat, lon: p.lon, col: '#4ade80', href: p.href, kind: 'now', label: p.label || p.id }); });
    return out;
  }
  function stage() {
    return document.getElementById('sn-bring');
  }
  function xy(lat, lon, focus, w, h) {
    const clon = focus ? focus.lon : 20, clat = focus ? focus.lat : 20;
    const z = focus ? 3.2 : 1;
    const x = ((lon - clon) * z / 360 + 0.5) * w;
    const s = Math.log(Math.tan(Math.PI / 4 + lat * Math.PI / 360));
    const sc = Math.log(Math.tan(Math.PI / 4 + clat * Math.PI / 360));
    const y = h / 2 - (s - sc) * z * w / (2 * Math.PI);
    return [x, y];
  }
  function paintMap(focus) {
    const cv = stage(); if (!cv) return; const ctx = cv.getContext('2d'); const w = cv.width, h = cv.height;
    ctx.fillStyle = '#02060e'; ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#1e293b'; ctx.beginPath(); ctx.moveTo(0, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
    ALL.forEach(function (p) {
      const q = xy(p.lat, p.lon, focus, w, h); const hot = focus && p.id === focus.id;
      ctx.fillStyle = hot ? '#fde047' : (p.kind === 'now' ? '#4ade80' : '#d4a574');
      ctx.beginPath(); ctx.arc(q[0], q[1], hot ? 8 : 3, 0, 6.28); ctx.fill();
      if (hot) { ctx.fillStyle = '#fde047'; ctx.font = '14px ui-monospace,monospace'; ctx.fillText(p.label + ' · brought', q[0] + 10, q[1] - 8); }
    });
  }
  function bring(p) {
    if (!p) return;
    try { sessionStorage.setItem('gaiaGisPin', JSON.stringify({ id: p.id, lat: p.lat, lon: p.lon, href: p.href || '' })); } catch (_) {}
    paintMap(p);
    if (window.GaiaGisHud && window.GaiaGisHud.fly) window.GaiaGisHud.fly(p);
    const amalgam = window.GaiaEarthAmalgam;
    if (amalgam && amalgam.merge) amalgam.merge([{ id: p.id, lat: p.lat, lon: p.lon, col: '#fde047', href: p.href }]);
  }
  function paint(d) {
    ALL = pinsOf(d);
    const focus = ((document.querySelector('main[data-era]') || {}).dataset || {}).era || 'all';
    const then = (d.then || []).filter(function (p) { return focus === 'all' || p.id === focus; });
    box(document.getElementById('sn-then'), 'THEN · click brings it · ↗ walks', '#d4a574', `<nav class="sn-self-wide">${then.map(function (p) { return chip(p, '#d4a574'); }).join('')}</nav>`);
    box(document.getElementById('sn-now'), 'NOW · click brings it · ↗ walks', '#4ade80', `<nav class="sn-self-wide">${(d.now || []).map(function (p) { return chip(p, '#4ade80'); }).join('')}</nav>`);
    const h = (location.hostname || '').toLowerCase();
    const want = ALL.filter(function (p) { return p.id === (location.hash || '').slice(1) || p.id === focus; })[0]
      || ((h.startsWith('detroit') || h.startsWith('publicrecord') || h.startsWith('tuebor')) ? ALL.find(function (p) { return p.id === 'detroit'; }) : null);
    paintMap(want || null);
    if (want) bring(want);
  }
  function boot() {
    document.addEventListener('click', function (ev) {
      const b = ev.target.closest('[data-bring]'); if (!b) return;
      ev.preventDefault();
      bring({ id: b.dataset.bring, lat: Number(b.dataset.lat), lon: Number(b.dataset.lon) });
    });
    const cvWait = setInterval(function () {
      const cv = document.getElementById('sn-bring'); if (!cv) return;
      clearInterval(cvWait);
      cv.addEventListener('click', function (ev) {
        const r = cv.getBoundingClientRect(), px = (ev.clientX - r.left) * cv.width / r.width, py = (ev.clientY - r.top) * cv.height / r.height;
        let best = null, bd = 28;
        ALL.forEach(function (p) { const q = xy(p.lat, p.lon, null, cv.width, cv.height); const d = Math.hypot(q[0] - px, q[1] - py); if (d < bd) { bd = d; best = p; } });
        if (best) bring(best);
      });
    }, 200);
    fetch('/api/history', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () {});
  }
  window.GaiaHistory = { boot, bring, pinsOf };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

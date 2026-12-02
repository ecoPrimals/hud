// redox/kenshi-desk.js — alternative HUD. INDEX · ASTRAL · street · Circuit. No Lo-Fi. (<100L)
(function () {
  if (window.GaiaKenshiDesk) return;
  const SEA = '#1a4a9c', PAL = ['#3dff3d', '#ffe44a', '#ff3db8', '#ff7a1a', '#2ee6ff', '#ff2a2a', '#7b3dff', '#8b5a2b', '#c4a35a'];
  const AU = [['Mercury', 0.39], ['Venus', 0.72], ['Earth', 1], ['Mars', 1.52], ['Jupiter', 5.2], ['Saturn', 9.5], ['Uranus', 19.2], ['Neptune', 30.1]];
  const CARD = {
    inward: 'Paint every cell the walk enters. The board is the enzyme. An order here does not move a body in the game.',
    venge: 'Go in daylight, then stay for night. Beams by day and a dark sky at night are the sun walking.',
    lock: 'Stand on one rock. Earth spins, so it is not locked. The Moon is the locked body. If Kenshi matches that, planet01 stays put and the sun still walks.',
    fog: 'Stand in the islands, then in the open sea, and say which ground you are on. Sea is blue and not the index.'
  };
  const CSS = `html[data-face=kenshi] body.sn-pane{display:flex;flex-direction:column;min-height:100vh}
html[data-face=kenshi] main.sn-wrap,html[data-face=kenshi] main.phi-face{display:grid!important;grid-template-columns:1fr 1fr 1fr!important;grid-template-rows:1fr minmax(11rem,32vh);max-width:none!important;width:100%!important;flex:1;min-height:0;padding:0;gap:0}
html[data-face=kenshi] #kd-plate,#kd-astral,#kd-street{margin:0;min-width:0;display:grid;grid-template-rows:auto 1fr;border-right:1px solid #243044;background:#05060a;color:#e6d7c3}
html[data-face=kenshi] figcaption{padding:.4rem .7rem;font:12px/1.35 Georgia,serif;color:#c4a574}
html[data-face=kenshi] canvas{width:100%;height:100%;image-rendering:pixelated}
html[data-face=kenshi] #kd-circuit{grid-column:1/-1;overflow:auto;padding:.6rem 1rem 1.2rem;border-top:1px solid #243044;background:#0c1218;color:#e6d7c3;font:14px/1.4 Georgia,serif}
html[data-face=kenshi] #kd-circuit button,.choice{display:inline-block;margin:.2rem .3rem .2rem 0;padding:.35rem .55rem;background:#16202b;color:#e6d7c3;border:1px solid #c4a35a;cursor:pointer}
html[data-face=kenshi] #kd-circuit button.on,.choice.on{background:#c4a35a;color:#041008}`;
  function hue(i) { return PAL[i % PAL.length]; }
  function paintIndex(cv, earth, towns) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, land = (earth && earth.land) || [];
    ctx.imageSmoothingEnabled = false; ctx.fillStyle = SEA; ctx.fillRect(0, 0, w, h);
    land.forEach(function (flat, i) {
      ctx.beginPath();
      for (let n = 0; n + 1 < flat.length; n += 2) {
        const x = (flat[n] / 100 + 180) / 360 * w, y = (90 - flat[n + 1] / 100) / 180 * h;
        if (n === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = hue(i); ctx.fill();
    });
    ctx.fillStyle = '#e6d7c3'; ctx.font = 'bold 14px Georgia,serif';
    ctx.fillText('INDEX · north is the top · sea is blue and not the index', 12, 22);
    (towns || []).forEach(function (t, i) {
      if (typeof t.zx !== 'number') return;
      const x = ((t.zx - 10) / 20) * w, y = (1 - (t.zy - 25) / 20) * h;
      ctx.beginPath(); ctx.arc(x, y, 6, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
      ctx.fillText(t.name, x + 8, y - 2);
    });
  }
  function paintAstral(cv) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, cx = w / 2, cy = h / 2, τ = Math.PI * 2, t = Date.now() / 8000;
    ctx.fillStyle = '#07080c'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff4c2'; ctx.beginPath(); ctx.arc(cx, cy, 10, 0, τ); ctx.fill();
    ctx.fillStyle = '#e6d7c3'; ctx.font = '13px Georgia,serif'; ctx.fillText('Sol', cx + 14, cy - 8);
    AU.forEach(function (p, i) {
      const r = 28 + Math.log(1 + p[1]) * 52, ang = t * (1 / (i + 1.4));
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, τ); ctx.strokeStyle = 'rgba(230,224,212,0.28)'; ctx.stroke();
      const x = cx + Math.cos(ang) * r, y = cy + Math.sin(ang) * r * 0.72;
      ctx.beginPath(); ctx.arc(x, y, i === 4 ? 7 : 4, 0, τ); ctx.fillStyle = hue(i + 2); ctx.fill();
      ctx.fillStyle = '#e6d7c3'; ctx.fillText(p[0], x + 8, y);
    });
  }
  function paintStreet(cv, towns, pick) {
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height, rows = towns.length || 1;
    ctx.fillStyle = '#0c1218'; ctx.fillRect(0, 0, w, h);
    towns.forEach(function (t, i) {
      const y = 24 + i * ((h - 36) / rows), bar = 80 + (t.name.length * 18) % (w * 0.55);
      ctx.fillStyle = t.id === pick ? '#c4a35a' : '#3dff3d';
      ctx.fillRect(16, y, bar, Math.max(14, (h - 40) / rows - 8));
      ctx.fillStyle = '#e6d7c3'; ctx.font = '13px Georgia,serif'; ctx.fillText(t.name + (t.faction ? ' · ' + t.faction : ''), 24, y + 16);
    });
  }
  function boot() {
    if (document.documentElement.getAttribute('data-face') !== 'kenshi') {
      if (!/kenshi/i.test(location.hostname + location.pathname)) return;
      document.documentElement.setAttribute('data-face', 'kenshi');
    }
    if (!document.getElementById('kd-desk-css')) {
      const s = document.createElement('style'); s.id = 'kd-desk-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    const map = document.getElementById('kd-map'), globe = document.getElementById('kd-globe'), town = document.getElementById('kd-town');
    let earth = { land: [] }, towns = [], pick = 'the-hub';
    function redraw() { if (map) paintIndex(map, earth, towns); if (globe) paintAstral(globe); if (town) paintStreet(town, towns, pick); }
    fetch('/static/atlas-earth.json').then(function (r) { return r.json(); }).then(function (e) { earth = e; redraw(); }).catch(function () { redraw(); });
    fetch('/api/kenshi/towns', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { towns = d.towns || []; redraw(); }).catch(function () {});
    const circ = document.getElementById('kd-circuit');
    if (circ && !document.getElementById('sn-bounty')) {
      const box = document.createElement('div'); box.id = 'sn-bounty'; circ.appendChild(box);
    }
    ['bounty-board.js', 'cad-osint.js', 'planet-water.js', 'tetra-knn.js', 'rustscript-suck.js'].forEach(function (n) {
      if (document.querySelector('script[src*="' + n + '"]')) return;
      const s = document.createElement('script'); s.src = '/static/js/redox/' + n + '?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(s);
    });
    document.addEventListener('click', function (ev) {
      const b = ev.target.closest('[data-town],[data-card]'); if (!b) return;
      if (b.dataset.town) { pick = b.dataset.town; redraw(); }
      if (b.dataset.card) {
        const card = document.getElementById('kd-card'); if (card) card.textContent = CARD[b.dataset.card] || '';
        document.querySelectorAll('#kd-circuit [data-card]').forEach(function (x) { x.classList.toggle('on', x === b); });
      }
    });
    setInterval(function () { if (globe) paintAstral(globe); }, 80);
  }
  window.GaiaKenshiDesk = { boot: boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

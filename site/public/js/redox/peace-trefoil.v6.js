// redox/peace-trefoil.js — ☮ gold cron through eye+null core. Nested green rings. White V = view angle. (<100L)
(function () {
  if (window.GaiaPeaceKnot && window.GaiaPeaceKnot.v >= 6) return;
  const PAL = ['#3dff3d', '#ffe44a', '#ff3db8', '#ff7a1a', '#2ee6ff', '#ff2a2a', '#7b3dff', '#8b5a2b', '#c4a35a'];
  const CSS = `html[data-face=gis][data-ratio=peace] #hud-one{position:relative!important;flex:1;display:flex!important;flex-direction:column;min-height:0;height:100%;overflow:hidden}
html[data-face=gis][data-ratio=peace] #hud-klein-split{display:grid!important;grid-template-columns:1fr 1fr!important;grid-template-rows:38.2% 38.2% 23.6%!important;position:relative!important;flex:1;min-height:0;height:100%;overflow:hidden}
html[data-face=gis][data-ratio=peace] #hud-trans{grid-column:1;grid-row:2;min-width:0;overflow:hidden;display:flex;flex-direction:column}
html[data-face=gis][data-ratio=peace] #sn-reborn{grid-column:2;grid-row:2;min-width:0;overflow:hidden;background:#05060a;border-left:1px solid #243044;display:grid;grid-template-rows:auto 1fr}
html[data-face=gis][data-ratio=peace] #sn-street{grid-column:1;grid-row:3;overflow:hidden}
html[data-face=gis][data-ratio=peace] #sn-circuit,#sn-bounty{grid-column:2;grid-row:3;overflow:hidden}
html[data-face=gis][data-ratio=peace] #hud-cis,#hud-klein-fold,#hud-stage{position:absolute!important;width:0!important;height:0!important;overflow:hidden!important;opacity:0;pointer-events:none}
#sn-cad-frame{flex:1;width:100%;min-height:0;height:100%;border:0;background:#0c1218}
#sn-globe-cross{position:absolute!important;left:50%;top:var(--fov-cy,38.2%);transform:translate(-50%,-50%);width:min(42vmin,32vw);height:min(42vmin,32vw);z-index:48;border-radius:50%;overflow:visible;background:#02060e;box-shadow:0 0 0 2px #4ade80,0 0 0 9px #4ade8055,0 0 0 18px #4ade8030,0 0 0 28px #4ade8018,0 0 36px #fde04799,inset 0 0 34px #000a}
#sn-globe-cross #ob-circle-cv{width:100%!important;height:100%!important;max-width:none!important;border-radius:50%;display:block!important}
#sn-cron-rings{position:absolute;inset:-18%;width:136%;height:136%;pointer-events:none;z-index:49}
#sn-gold-cron{position:absolute;left:50%;top:0;bottom:0;width:3px;margin-left:-1.5px;z-index:49;pointer-events:none;background:linear-gradient(180deg,#fde047 0%,#fff 40%,#fde047 42%,#fff 44%,#fde047 100%);box-shadow:0 0 10px #fde047,0 0 22px #fde04788}
#sn-hud-eye{position:absolute;left:50%;top:3.5%;width:16px;height:16px;margin-left:-8px;margin-top:-8px;border:2px solid #fde047;border-radius:50%;background:radial-gradient(circle at 50% 50%,#fff 0 22%,#02060e 23% 70%,#fde047 71%);z-index:50;pointer-events:none;box-shadow:0 0 14px #fde047}
#sn-peace-knot{position:absolute;inset:0;z-index:47;pointer-events:none}
#sn-reborn canvas{width:100%;height:100%;object-fit:cover;image-rendering:pixelated}`;
  const KNOT = '<svg id="sn-peace-knot" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M50 38.2 L4 100 L96 100 Z" fill="#e2e8f0" fill-opacity="0.08" stroke="#e2e8f0" stroke-width="1.4" stroke-linejoin="round"/><text x="50" y="6" text-anchor="middle" fill="#fde047" font-size="2.8" font-family="Georgia,serif">V = HUD FOV = aperture · windows φ · gold cron through null</text></svg>';
  function paintReborn(cv, earth) {
    if (!cv) return;
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    ctx.imageSmoothingEnabled = false; ctx.fillStyle = '#1a4a9c'; ctx.fillRect(0, 0, w, h);
    ((earth && earth.land) || []).forEach(function (flat, i) {
      ctx.beginPath();
      for (let n = 0; n + 1 < flat.length; n += 2) {
        const x = (flat[n] / 100 + 180) / 360 * w, y = (90 - flat[n + 1] / 100) / 180 * h;
        if (n === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.closePath(); ctx.fillStyle = PAL[i % PAL.length]; ctx.fill();
    });
    ctx.fillStyle = '#e6d7c3'; ctx.font = 'bold 13px Georgia,serif'; ctx.fillText('REBORN INDEX · engine · not Earth GIS', 12, 22);
  }
  function panes() {
    const split = document.getElementById('hud-klein-split'); if (!split) return;
    if (!document.getElementById('sn-reborn')) {
      const re = document.createElement('figure'); re.id = 'sn-reborn';
      re.innerHTML = '<figcaption data-head="reborn">LARGE · Reborn desk INDEX</figcaption><canvas id="sn-reborn-cv" width="1024" height="1024"></canvas>';
      split.appendChild(re);
      fetch('/static/atlas-earth.json').then(function (r) { return r.json(); }).then(function (e) { paintReborn(document.getElementById('sn-reborn-cv'), e); }).catch(function () { paintReborn(document.getElementById('sn-reborn-cv'), { land: [] }); });
    }
    const trans = document.getElementById('hud-trans');
    if (trans && !document.getElementById('sn-cad-frame')) {
      const f = document.createElement('iframe'); f.id = 'sn-cad-frame'; f.src = 'https://footprint.primal.eco/'; f.title = 'footPrint CAD'; trans.appendChild(f);
    }
    let hold = document.getElementById('sn-globe-cross');
    if (!hold) {
      hold = document.createElement('figure'); hold.id = 'sn-globe-cross';
      hold.innerHTML = '<figcaption data-head="astral">GLOBE · blown-up projection</figcaption><svg id="sn-cron-rings" viewBox="0 0 100 100">' + [49, 41, 33, 25, 17, 9].map(function (r, i) { return '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (r < 12 ? '#fde047' : '#4ade80') + '" stroke-width="' + (0.9 - i * 0.08) + '" opacity="' + (0.95 - i * 0.1) + '"/>'; }).join('') + '<circle cx="50" cy="50" r="2.4" fill="#fde047" stroke="#fff" stroke-width="0.5"/></svg>';
      split.appendChild(hold);
    }
    const cv = document.getElementById('ob-circle-cv'); if (cv && cv.parentElement !== hold) hold.appendChild(cv);
    if (!document.getElementById('sn-gold-cron')) split.insertAdjacentHTML('beforeend', '<i id="sn-hud-eye" title="eye of the HUD"></i><i id="sn-gold-cron" title="golden cron · line of focus"></i>');
    if (!document.getElementById('sn-peace-knot')) split.insertAdjacentHTML('beforeend', KNOT);
  }
  function boot() {
    if ((document.documentElement.getAttribute('data-face') || '') !== 'gis') return;
    document.documentElement.dataset.ratio = 'peace';
    ['sn-peace-css', 'sn-peace-knot'].forEach(function (id) { const e = document.getElementById(id); if (e) e.remove(); });
    const s = document.createElement('style'); s.id = 'sn-peace-css'; s.textContent = CSS; document.head.appendChild(s);
    function tick(n) {
      panes();
      if (window.GaiaEarthAmalgam && window.GaiaEarthAmalgam.size) window.GaiaEarthAmalgam.size();
      if (window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.kick) window.GaiaOuroborosHUD.kick();
      if (n < 20) setTimeout(function () { tick(n + 1); }, 200);
    }
    tick(0);
  }
  window.GaiaPeaceKnot = { boot: boot, paintReborn: paintReborn, v: 6 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

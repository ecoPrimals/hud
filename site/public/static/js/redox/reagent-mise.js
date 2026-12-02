// redox/reagent-mise.js — Views are reagents. benchScale = amalgam of mise. Same HUD, LARGE vs SMALL. Never nestgate. (<100L)
(function () {
  if (window.GaiaReagents && window.GaiaReagents.v >= 1) return;
  const REAG = [
    { id: 'foot', href: 'https://footprint.primal.eco/', label: 'footPrint' },
    { id: 'detroit', href: 'https://detroit.primals.eco/', label: 'detroit' },
    { id: 'spore', href: 'https://sporeprint.primals.eco/', label: 'sporePrint' },
    { id: 'kevin', href: 'https://kevin.primals.eco/', label: 'kevin' },
    { id: 'hud', href: 'https://hud.primals.eco/senses', label: 'HUD' }
  ];
  const CSS = `#sn-reag{display:grid;gap:8px;min-height:0}
html[data-ratio=peace] #sn-reag{grid-column:1/-1;grid-row:3;min-height:0}
html[data-ratio=peace] #sn-reag-dock{grid-column:1/-1;grid-row:1;align-self:start}
html[data-ratio=peace] #sn-street,html[data-ratio=peace] #sn-circuit{display:none!important}
html[data-ap=L] #sn-reag{grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
html[data-ap=S] #sn-reag{grid-template-columns:1fr}
#sn-reag figure{position:relative;min-height:0;overflow:hidden;background:#02060e;border:1px solid #334155;border-radius:10px}
#sn-reag iframe{width:100%;height:100%;min-height:28vh;border:0;background:#02060e}
html[data-ap=S] #sn-reag iframe{min-height:62vh}
#sn-reag figcaption,#sn-reag-dock{display:flex;flex-wrap:wrap;gap:6px;padding:6px}
#sn-reag-dock button,.mise-tile{padding:.25rem .5rem;border:1px solid #fde047;border-radius:8px;background:#071018;color:#fde047;cursor:pointer;font:11px ui-monospace,monospace}
#sn-reag-dock button.on,.mise-tile.on{background:#fde047;color:#041008}
#ap-mise{margin:8px 0;padding:10px;border:1px solid #c084fc;border-radius:12px;background:#071018;color:#e6d7c3}
#ap-mise .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:8px}
.mise-tile{display:block;text-align:left;min-height:4.2rem}`;
  let cur = 1;
  function hereHud() { return /hud\.|metaverse\.|\/senses/.test(location.host + location.pathname); }
  function frame(r, on) {
    if (r.id === 'hud' && hereHud()) return '';
    return '<figure data-reag="' + r.id + '"' + (on ? '' : ' hidden') + '><figcaption>' + r.label + '</figcaption><iframe src="' + r.href + '" title="' + r.label + '" sandbox="allow-scripts allow-same-origin allow-forms allow-popups"></iframe></figure>';
  }
  function show(id) {
    cur = Math.max(0, REAG.findIndex(function (r) { return r.id === id; }));
    if (cur < 0) cur = 0;
    document.querySelectorAll('#sn-reag figure').forEach(function (f) {
      const on = document.documentElement.dataset.ap === 'L' || f.getAttribute('data-reag') === REAG[cur].id;
      f.hidden = !on;
    });
    document.querySelectorAll('#sn-reag-dock button').forEach(function (b) { b.classList.toggle('on', b.getAttribute('data-reag') === REAG[cur].id); });
  }
  function dock() {
    let host = document.getElementById('sn-fov-well') || document.getElementById('hud-klein-split') || document.querySelector('.ap-lab-host');
    if (!host) return;
    let dockEl = document.getElementById('sn-reag-dock');
    if (!dockEl) { dockEl = document.createElement('nav'); dockEl.id = 'sn-reag-dock'; host.insertBefore(dockEl, host.firstChild); }
    dockEl.innerHTML = REAG.map(function (r) { return '<button data-reag="' + r.id + '">' + r.label + '</button>'; }).join('');
    dockEl.onclick = function (ev) { const b = ev.target.closest('[data-reag]'); if (b) show(b.getAttribute('data-reag')); };
    let well = document.getElementById('sn-reag');
    if (!well) { well = document.createElement('section'); well.id = 'sn-reag'; host.appendChild(well); }
    const large = document.documentElement.dataset.ap !== 'S';
    well.innerHTML = REAG.map(function (r, i) { return frame(r, large || i === cur); }).join('');
    show(REAG[cur].id);
  }
  function lab() {
    const path = (location.pathname || '').toLowerCase();
    const want = /bench|reagent/.test(path);
    if (!want) return;
    let box = document.getElementById('ap-mise');
    if (!box) {
      box = document.createElement('section'); box.id = 'ap-mise';
      const host = document.querySelector('.ap-lab-host') || document.body;
      host.appendChild(box);
    }
    const cd = /reagent/.test(path);
    box.innerHTML = '<h3>' + (cd ? 'mise en place · reagents' : 'benchScale · amalgam of reagents') + '</h3>' +
      '<p>' + (cd ? 'Chemicals staged. Each view is a module. Same HUD on phone and desk — desk is larger and more interactable.' : 'Desktop bench is many small mises composed. Mobile is the same amalgam, condensed.') + '</p>' +
      '<div class="grid">' + REAG.map(function (r) { return '<a class="mise-tile" href="' + r.href + '"><b>' + r.label + '</b><div>' + r.id + '</div></a>'; }).join('') + '</div>';
    dock();
  }
  function boot() {
    if (!document.getElementById('sn-reag-css')) {
      const s = document.createElement('style'); s.id = 'sn-reag-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    lab();
    if ((document.documentElement.getAttribute('data-face') || '') === 'gis') {
      function tick(n) { dock(); if (n < 12) setTimeout(function () { tick(n + 1); }, 240); }
      tick(0);
    }
    window.addEventListener('gaia-io', function (ev) {
      const d = ev.detail || {};
      if (d.key >= '1' && d.key <= '5') show(REAG[(+d.key) - 1].id);
      if (d.swipe === 'left') show(REAG[(cur + 1) % REAG.length].id);
      if (d.swipe === 'right') show(REAG[(cur + REAG.length - 1) % REAG.length].id);
    });
  }
  window.GaiaReagents = { boot: boot, show: show, all: REAG, v: 1 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

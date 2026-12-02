// redox/hud-head.js — HUD is the head. INDEX=footPrint Earth · ASTRAL=globe · street=human crust. 0 Kenshi. (<100L)
(function () {
  if (window.GaiaHudHead) return;
  const CSS = `html[data-face=gis] figcaption[data-head]{padding:.4rem .7rem;font:12px/1.35 Georgia,serif;color:#c4a574}
html[data-face=gis] #sn-circuit{display:flex!important;flex-wrap:wrap;gap:8px;align-items:flex-start}
html[data-face=gis] #sn-circuit > *{flex:1 1 280px;min-width:0}
html[data-face=gis] #sn-bounty button,html[data-face=gis] #sn-bounty .grx-vbtn{display:inline-block;width:auto;margin:.2rem .3rem .2rem 0}
html[data-face=gis] #sn-street canvas{width:100%;height:100%;min-height:18vh;background:#0c1218}`;
  function circuit() {
    const split = document.getElementById('hud-klein-split'); if (!split) return;
    let c = document.getElementById('sn-circuit');
    if (!c) { c = document.createElement('aside'); c.id = 'sn-circuit'; split.appendChild(c); }
    ['sn-gis-hud', 'sn-cad-osint', 'sn-rust-suck', 'sn-gis-vcad', 'sn-bounty'].forEach(function (id) {
      const el = document.getElementById(id); if (el && el.parentNode !== c) c.appendChild(el);
    });
  }
  function captions() {
    function cap(host, id, text) {
      if (!host || host.querySelector('[data-head="' + id + '"]')) return;
      const p = document.createElement('figcaption'); p.setAttribute('data-head', id); p.textContent = text; host.insertBefore(p, host.firstChild);
    }
    cap(document.getElementById('hud-trans'), 'index', 'footPrint');
    cap(document.getElementById('sn-street'), 'street', 'street');
    cap(document.getElementById('sn-circuit'), 'circuit', 'circuit');
  }
  function boot() {
    if ((document.documentElement.getAttribute('data-face') || '') !== 'gis') return;
    if (!document.getElementById('sn-head-css')) {
      const s = document.createElement('style'); s.id = 'sn-head-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    function tick(n) {
      const B = window.__GaiaOuroBase;
      if (B && B.state && B.state.plateLayer === 'kenshi') B.state.plateLayer = '';
      if (window.GaiaStreet) window.GaiaStreet.boot();
      circuit(); captions();
      if (n < 16) setTimeout(function () { tick(n + 1); }, 220);
    }
    tick(0);
  }
  window.GaiaHudHead = { boot: boot, circuit: circuit };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

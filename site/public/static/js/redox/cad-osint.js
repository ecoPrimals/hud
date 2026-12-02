// redox/cad-osint.js — NEW HUD. eastGate OSINT amalgamated to buttons. No house. (<100L)
(function () {
  if (window.GaiaCadOsint) return;
  const CAD = 'https://footprint.primal.eco/';
  const BTN = [
    ['water', '💧 WATER'],
    ['tetra', '△ TETRA'],
    ['depth', '↕ DEPTH'],
    ['nations', '⬡ NATIONS'],
    ['parks', '🌲 PARKS'],
    ['mi', 'MI CAD'],
    ['suck', 'rustScript']
  ];
  const on = { water: 1, tetra: 1, depth: 0, nations: 0, parks: 1, mi: 1, suck: 1 };
  function bar() {
    let el = document.getElementById('sn-cad-osint');
    if (el) return el;
    el = document.createElement('div'); el.id = 'sn-cad-osint';
    el.innerHTML = '<b>NEW HUD · footPrint CAD</b>' + BTN.map(function (t) {
      return '<button class="grx-vbtn' + (on[t[0]] ? ' on' : '') + '" data-osint="' + t[0] + '">' + t[1] + '</button>';
    }).join('') + '<a class="grx-vbtn" href="' + CAD + '">CAD ↗</a>';
    el.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:6px 0;padding:6px 8px;border:1px solid #67e8f9;background:#041018ee;color:#e6d7c3;font:11px/1.3 ui-monospace,monospace';
    el.addEventListener('click', function (e) {
      const b = e.target.closest('[data-osint]'); if (!b) return;
      const k = b.dataset.osint; on[k] = on[k] ? 0 : 1; b.classList.toggle('on', !!on[k]);
      if (window.GaiaPlanetWater && window.GaiaPlanetWater.set) window.GaiaPlanetWater.set(!!on.water);
      if (window.GaiaTetraKnn && window.GaiaTetraKnn.set) window.GaiaTetraKnn.set(!!on.tetra);
      if (window.GaiaRustSuck && window.GaiaRustSuck.set) window.GaiaRustSuck.set(!!on.suck);
      const B = window.__GaiaOuroBase;
      if (B && B.state) B.state.cadOsint = Object.assign({}, on);
      if (k === 'water' && on.water && window.GaiaGisHud) window.GaiaGisHud.fly('world');
    });
    const host = document.getElementById('sn-gis-hud') || document.getElementById('hud-ouroboros');
    if (host) host.appendChild(el); else document.body.appendChild(el);
    return el;
  }
  function boot() {
    bar();
    const B = window.__GaiaOuroBase;
    function apply(n) {
      if (!B || !B.state) { if (n < 40) setTimeout(function () { apply(n + 1); }, 80); return; }
      B.state.cadOsint = Object.assign({}, on);
      if (window.GaiaPlanetWater && window.GaiaPlanetWater.set) window.GaiaPlanetWater.set(true);
      if (window.GaiaTetraKnn && window.GaiaTetraKnn.set) window.GaiaTetraKnn.set(true);
    }
    apply(0);
  }
  window.GaiaCadOsint = { on: on, bar: bar, boot: boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

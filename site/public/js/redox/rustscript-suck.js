// redox/rustscript-suck.js — rustScript is the interim suction. Eats JS·PY·PI·HTML·CSS into footPrint → HUD buttons. (<100L)
(function () {
  if (window.GaiaRustSuck) return;
  const LANG = [
    ['js', 'JS', 'water', 'Leaflet CAD · eaten into rustScript Result'],
    ['py', 'PY', 'tetra', 'OSINT ingest · eaten into rustScript Iter'],
    ['pi', 'PI', 'depth', 'petalTongue · rustScript before Rust DNA'],
    ['html', 'HTML', 'nations', 'static faces · suction to living wrap'],
    ['css', 'CSS', 'parks', 'facepaint · amalgam on Dual Totality']
  ];
  let live = 1;
  function bar() {
    let el = document.getElementById('sn-rust-suck'); if (el) return el;
    el = document.createElement('div'); el.id = 'sn-rust-suck';
    el.innerHTML = '<b>rustScript suction</b>' + LANG.map(function (t) {
      return '<button class="grx-vbtn" data-suck="' + t[0] + '" data-osint="' + t[2] + '">' + t[1] + '</button>';
    }).join('') + '<span class="sn-pill" id="sn-suck-card">eat JS·PY·PI·HTML·CSS → footPrint → buttons</span>';
    el.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:4px 0;padding:5px 8px;border:1px solid #c084fc;background:#0b0614ee;color:#e6d7c3;font:11px/1.3 ui-monospace,monospace';
    el.addEventListener('click', function (e) {
      const b = e.target.closest('[data-suck]'); if (!b) return;
      const row = LANG.filter(function (t) { return t[0] === b.dataset.suck; })[0];
      const card = document.getElementById('sn-suck-card'); if (card && row) card.textContent = row[3];
      el.querySelectorAll('[data-suck]').forEach(function (x) { x.classList.toggle('on', x === b); });
      const os = document.querySelector('#sn-cad-osint [data-osint="' + b.dataset.osint + '"]');
      if (os) os.click();
    });
    const host = document.getElementById('sn-cad-osint') || document.getElementById('sn-gis-hud') || document.getElementById('hud-ouroboros');
    if (host && host.parentNode) host.parentNode.insertBefore(el, host.nextSibling); else if (host) host.appendChild(el);
    return el;
  }
  function boot() { if (live) bar(); }
  window.GaiaRustSuck = { boot: boot, set: function (v) { live = v ? 1 : 0; const el = document.getElementById('sn-rust-suck'); if (el) el.style.display = live ? 'flex' : 'none'; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// redox/street-town.js — HUD street is Earth cities. Kenshi towns stay on the desk. (<100L)
(function () {
  if (window.GaiaStreet) return;
  const EARTH = {
    detroit: { name: 'Detroit', col: '#d4a574', line: 'Written crust. Cash for Kids 2 doorway.', lat: 42.331, lon: -83.046 },
    flint: { name: 'Flint', col: '#86efac', line: 'Public city on the Michigan CAD spine.', lat: 43.0125, lon: -83.6875 },
    lansing: { name: 'Lansing', col: '#fde047', line: 'Capitol. tuebor. Public crust.', lat: 42.7335, lon: -84.5553 },
    msu: { name: 'MSU ADDRC', col: '#67e8f9', line: 'Public campus control. Homestead unpainted.', lat: 42.7226, lon: -84.4748 }
  };
  let pick = 'detroit';
  function paint() {
    const cv = document.getElementById('sn-town'); if (!cv) return;
    const ctx = cv.getContext('2d'), w = cv.width, h = cv.height;
    ctx.fillStyle = '#0c1218'; ctx.fillRect(0, 0, w, h);
    const ids = Object.keys(EARTH);
    ids.forEach(function (id, i) {
      const s = EARTH[id], on = pick === id;
      const x = 24 + (i % 2) * (w * 0.48), y = 28 + Math.floor(i / 2) * (h * 0.42);
      ctx.fillStyle = on ? s.col : '#16202b';
      ctx.fillRect(x, y, w * 0.42, h * 0.34);
      ctx.strokeStyle = s.col; ctx.lineWidth = on ? 3 : 1; ctx.strokeRect(x, y, w * 0.42, h * 0.34);
      ctx.fillStyle = '#e6d7c3'; ctx.font = 'bold 18px Georgia,serif';
      ctx.fillText(s.name, x + 14, y + 42);
    });
    const line = document.getElementById('sn-town-line');
    if (line) line.textContent = (EARTH[pick] && EARTH[pick].line) || '';
  }
  function set(id) {
    pick = EARTH[id] ? id : pick;
    document.querySelectorAll('#sn-street .choice').forEach(function (b) {
      b.classList.toggle('on', b.dataset.town === pick);
    });
    paint();
    const s = EARTH[pick];
    if (s && window.GaiaGisHud) window.GaiaGisHud.fly({ id: pick, lat: s.lat, lon: s.lon });
  }
  function mount(el) {
    if (!el || el.dataset.bound) return;
    el.dataset.bound = '1';
    el.innerHTML = '<figcaption data-dt="1"><button type="button" class="choice" data-town="detroit">Detroit</button><button type="button" class="choice" data-town="flint">Flint</button><button type="button" class="choice" data-town="lansing">Lansing</button><button type="button" class="choice" data-town="msu">MSU</button></figcaption><canvas id="sn-town" width="960" height="640"></canvas><div id="bar"><p id="sn-town-line"></p></div>';
    el.addEventListener('click', function (ev) {
      const b = ev.target.closest('[data-town]'); if (b) set(b.dataset.town);
    });
    set(pick);
  }
  function boot() {
    if ((document.documentElement.getAttribute('data-face') || '') === 'kenshi') return;
    let el = document.getElementById('sn-street');
    if (!el && (document.documentElement.getAttribute('data-face') || '') === 'gis') {
      const split = document.getElementById('hud-klein-split');
      if (split) { el = document.createElement('section'); el.id = 'sn-street'; split.appendChild(el); }
    }
    if (el) mount(el);
  }
  window.GaiaStreet = { mount: mount, boot: boot, set: set };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

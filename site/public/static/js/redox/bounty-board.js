// redox/bounty-board.js — HUD Circuit is Earth. Kenshi plate lives on kenshi desk only. (<100L)
(function () {
  if (window.GaiaBounty) return;
  function face() { return document.documentElement.getAttribute('data-face') || ''; }
  const EARTH = [
    ['detroit', 'Detroit · Cash for Kids 2 doorway', 'https://detroit.primals.eco/'],
    ['ynp', 'Yellowstone · when will they return', 'https://hud.primals.eco/senses#yellowstone'],
    ['msu', 'MSU ADDRC · public campus', 'https://footprint.primal.eco/'],
    ['water', 'WATER FLOW · Great Lakes → seas', 'https://footprint.primal.eco/']
  ];
  const CARD = {
    detroit: 'Written crust. Detroit is the doorway. Human reality on Earth.',
    ynp: 'Yellowstone is a living caldera. Watch who returns.',
    msu: 'Public campus control. Homestead stays unpainted.',
    water: 'Water is moving on the planet. Lakes, divide, canyon to ocean.'
  };
  function earth(el) {
    if (!el || el.dataset.bound) return;
    el.dataset.bound = '1';
    el.innerHTML = '<h1>Circuit · Earth</h1><p>HUD is human reality. Reborn engine. 0 game plate. footPrint CAD is INDEX.</p><h2>Walks on Earth</h2><div id="sn-bounty-btns"></div><p id="sn-bounty-card"></p><p><a class="grx-vbtn" href="https://footprint.primal.eco/">footPrint CAD ↗</a></p>';
    const host = el.querySelector('#sn-bounty-btns');
    const card = el.querySelector('#sn-bounty-card');
    EARTH.forEach(function (t) {
      const b = document.createElement('button'); b.type = 'button'; b.className = 'grx-vbtn'; b.textContent = t[1];
      b.addEventListener('click', function () {
        host.querySelectorAll('button').forEach(function (x) { x.classList.toggle('on', x === b); });
        if (card) card.textContent = CARD[t[0]] || '';
        if (window.GaiaGisHud) window.GaiaGisHud.fly(t[0] === 'ynp' ? 'YNP' : t[0] === 'detroit' ? 'DET' : t[0] === 'msu' ? 'inner' : 'world');
      });
      host.appendChild(b);
    });
    if (card) card.textContent = CARD.water;
  }
  function game(el, plate) {
    if (!el || el.dataset.bound) return;
    el.dataset.bound = '1';
    const circ = (plate && plate.layers && plate.layers.circuit) || {};
    const choice = (plate && plate.choice) || 'Callisto';
    el.innerHTML = '<h1>Kenshi Circuit</h1><p>Desk only. Labels. No house. Choice ' + choice + ' · ' + (circ.remaining != null ? circ.remaining : 437) + ' remaining.</p><p><a class="grx-vbtn" href="https://hud.primals.eco/senses">Earth HUD ↗</a></p>';
  }
  function boot() {
    let el = document.getElementById('sn-bounty');
    if (!el && face() === 'gis') {
      const split = document.getElementById('hud-klein-split');
      if (split) { el = document.createElement('aside'); el.id = 'sn-bounty'; split.appendChild(el); }
    }
    if (!el) return;
    if (face() === 'kenshi') {
      fetch('https://footprint.primal.eco/data/game/kenshi-plate.json', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (p) { game(el, p); }).catch(function () { game(el, null); });
      return;
    }
    earth(el);
  }
  window.GaiaBounty = { mount: earth, boot: boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

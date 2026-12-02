// redox/pi-windows.js — 3.14 HUD windows · π compass · P budget · φ · chiral axes. Bottom layer lifts. (<100L)
(function () {
  if (window.GaiaPiWindows) return;
  const PI = Math.PI, PHI = (1 + Math.sqrt(5)) / 2, PDEG = 34 / PI; // P budget 34/π ≈ 10.823°
  const AX = [
    ['lr', 'left', 'right', 'LEFT', 'RIGHT'],
    ['ud', 'up', 'down', 'UP', 'DOWN'],
    ['ab', 'ahead', 'behind', 'AHEAD', 'BEHIND'],
    ['en', 'A', 'D', 'A ccw', 'D cw']
  ];

  function root() { return document.documentElement; }
  function chiral(k, v) { root().dataset[k] = v; }

  function liftBottom() {
    const B = window.GaiaRedoxBus, L = window.GaiaRedoxLayers;
    const layers = (L && L.LAYERS) || [];
    const ground = layers[layers.length - 1] || { id: 'ground' };
    if (B) { B.focusLayer(ground.id); B.setKlein(true); }
    root().dataset.lift = ground.id;
    root().dataset.ab = 'behind';
  }

  function split(on) {
    root().dataset.piwin = on ? '1' : '0';
    const wrap = document.querySelector('.sn-wrap');
    if (wrap) wrap.style.gridTemplateColumns = on ? `${PHI}fr 1fr ${1 / PHI}fr ${PI - 3}fr` : '';
  }

  function paint(host) {
    if (!host) return;
    const L = (window.GaiaRedoxLayers && window.GaiaRedoxLayers.LAYERS) || [];
    const lifted = root().dataset.lift === 'ground';
    const rows = lifted ? [...L].reverse() : L;
    const r = root().dataset;
    host.innerHTML = `<div class="sn-box" style="border-color:var(--sun-song)">
      <h3><span>π COMPASS · 3.14 WINDOWS · P budget ${PDEG.toFixed(3)}° · φ ${PHI.toFixed(3)}</span>
        <span style="display:flex;gap:5px">
          <button class="grx-vbtn active" data-piwin="1">split 3.14</button>
          <button class="grx-vbtn" data-piwin="0">one pane</button>
          <button class="grx-vbtn" data-lift="1">lift ground ↑</button>
        </span></h3>
      <div class="sn-kv">chiral ${r.en || 'D'} · ${r.lr || 'right'} · ${r.ud || 'up'} · ${r.ab || 'ahead'} · anti-chiral = the mirrors</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin:8px 0">${AX.map(([k, a, b, A, B]) =>
        `<button class="grx-mini-btn ${r[k] === a ? 'on' : ''}" data-ax="${k}" data-v="${a}">${A}</button><button class="grx-mini-btn ${r[k] === b ? 'on' : ''}" data-ax="${k}" data-v="${b}">${B}</button>`
      ).join('')}</div>
      <div id="sn-pi-rose" style="width:min(280px,40vw);margin:0 auto">${rose()}</div>
      <div style="display:flex;flex-direction:column;gap:3px;margin-top:8px">${rows.map((l, i) =>
        `<button class="sn-tab" data-lyr="${l.id}" style="border-color:${l.color};color:${l.color};text-align:left">${i === 0 ? 'TOP' : i === rows.length - 1 ? 'BOTTOM' : '·'} L${l.n} ${l.id} · r=${l.r}</button>`
      ).join('')}</div>
    </div>`;
  }

  function rose() {
    const needle = PDEG - 90;
    return `<svg viewBox="0 0 100 100" style="width:100%;height:auto">
      <circle cx="50" cy="50" r="46" fill="none" stroke="#4ade80" stroke-width=".7"/>
      <line x1="50" y1="8" x2="50" y2="92" stroke="#7dd3fc" stroke-width=".5"/>
      <line x1="8" y1="50" x2="92" y2="50" stroke="#fb923c" stroke-width=".5"/>
      <text x="50" y="7" text-anchor="middle" fill="#7dd3fc" font-size="4">N POLARIS</text>
      <text x="50" y="99" text-anchor="middle" fill="#fb923c" font-size="4">S SOLAR IRIS</text>
      <text x="4" y="52" fill="#c084fc" font-size="4">A</text>
      <text x="93" y="52" fill="#60a5fa" font-size="4">D</text>
      <line x1="50" y1="50" x2="${50 + 40 * Math.cos(needle * PI / 180)}" y2="${50 + 40 * Math.sin(needle * PI / 180)}" stroke="#fde047" stroke-width="1.4"/>
      <circle cx="50" cy="50" r="3" fill="#000" stroke="#fde047"/><text x="50" y="62" text-anchor="middle" fill="#fde047" font-size="3.2">P ${PDEG.toFixed(1)}°</text>
    </svg>`;
  }

  function boot() {
    const css = document.createElement('style');
    css.textContent = `html[data-piwin="1"] .sn-wrap{display:grid;grid-template-columns:${PHI}fr 1fr ${1 / PHI}fr ${PI - 3}fr;gap:8px;align-items:start}
html[data-piwin="1"] #hud-tabs{grid-column:1/-1}
html[data-piwin="1"] #hud-stage{grid-column:1/4;min-width:0}
html[data-piwin="1"] #sn-p-strip{grid-column:4;position:sticky;top:var(--rail-t)}
html[data-lift=ground] .sn-wrap{flex-direction:column-reverse}
html[data-ab=behind] .sn-gaia-eye{opacity:.45;filter:invert(.2)}
html[data-ud=down] #sn-polaris{top:calc(50% + 34vmin)}html[data-ud=down] #sn-solar{top:calc(50% - 38vmin)}
html[data-lr=left] .sn-wrap{direction:rtl}`;
    document.head.appendChild(css);
    chiral('lr', 'right'); chiral('ud', 'up'); chiral('ab', 'ahead');
    if (!root().dataset.en) chiral('en', 'D');
    document.addEventListener('click', (e) => {
      const w = e.target.closest('[data-piwin]');
      if (w) split(w.dataset.piwin === '1');
      if (e.target.closest('[data-lift]')) liftBottom();
      const ax = e.target.closest('[data-ax]');
      if (ax) chiral(ax.dataset.ax, ax.dataset.v);
      const ly = e.target.closest('[data-lyr]');
      if (ly && window.GaiaRedoxBus) window.GaiaRedoxBus.focusLayer(ly.dataset.lyr);
    });
    window.addEventListener('gaia:redox', (e) => {
      if (e.detail && e.detail.topic === 'klein' && e.detail.detail) { root().dataset.lift = 'ground'; root().dataset.ab = 'behind'; }
    });
  }

  window.GaiaPiWindows = { mount: paint, split, liftBottom, PHI, PI, PDEG };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

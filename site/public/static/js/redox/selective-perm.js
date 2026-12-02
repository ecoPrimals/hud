// redox/selective-perm.js — NULL/SOFT/HARD windows. Show needed. Hide rest behind layers. (<100L)
(function () {
  if (window.GaiaPerm) return;
  const W = ['null', 'soft', 'hard'];
  const ART = [
    'gaia-living-membrane-null-soft-hard.jpg',
    'gaia-three-windows-anderson-boom-pi-seed.jpg',
    'gaia-globe-eyeball-observer-heart-iris.jpg',
    'gaia-five-bodies-is-was-now.jpg',
    'gaia-ignition-eyes-0eab8cf4.jpg',
    'gaia-three-faces-sphere-investigation.jpg',
    'gaia-touch-splatter-color-conversation.jpg'
  ];

  function root() { return document.documentElement; }
  function zones() { return (window.GaiaRedoxLayers && window.GaiaRedoxLayers.TABZONE) || {}; }
  function wins() { return (window.GaiaRedoxLayers && window.GaiaRedoxLayers.WINDOWS) || W.map((id, i) => ({ id, k: [0, 0.67, 1][i] })); }
  function bodies() { return (window.GaiaRedoxLayers && window.GaiaRedoxLayers.BODIES) || []; }

  function stamp() {
    const z = zones();
    document.querySelectorAll('#hud-tabs [data-tab]').forEach((b) => {
      b.dataset.zone = z[b.dataset.tab] || 'flux';
    });
  }

  function setPerm(id) {
    const w = W.includes(id) ? id : 'soft';
    root().dataset.perm = w;
    try { localStorage.setItem('gaia.hud.perm', w); } catch (_) {}
    stamp();
    const B = window.GaiaRedoxBus;
    if (B && B.emit) B.emit('perm', w);
    const chrome = document.getElementById('sn-perm');
    if (chrome) chrome.querySelectorAll('[data-perm]').forEach((b) => b.classList.toggle('on', b.dataset.perm === w));
  }

  function boom() {
    root().dataset.boom = '1';
    setPerm(root().dataset.perm === 'hard' ? 'soft' : 'hard');
    setTimeout(() => { delete root().dataset.boom; }, 429);
  }

  function chrome() {
    if (document.getElementById('sn-perm')) return;
    const el = document.createElement('div');
    el.id = 'sn-perm';
    el.setAttribute('aria-label', 'selective permeability');
    el.innerHTML = wins().map((w) =>
      `<button class="grx-mini-btn" data-perm="${w.id}" title="${w.show || w.label}">${(w.label || w.id).split('·')[0].trim()}</button>`
    ).join('') + '<button class="grx-mini-btn" data-boom="1" title="Anderson Boom · phase transition">BOOM</button>';
    document.body.appendChild(el);
    setPerm(root().dataset.perm);
  }

  function mount(host) {
    if (!host) return;
    const w = root().dataset.perm || 'soft';
    const thumbs = ART.map((f) => `<img src="/paintings/${f}" alt="" style="height:52px;border-radius:6px;border:1px solid var(--band-green)">`).join('');
    host.innerHTML = `<div class="sn-box" style="border-color:var(--band-ox)">
      <h3><span>🪟 three windows · atmosphere IS the window · k=${w === 'null' ? '0.00' : w === 'hard' ? '1.00' : '0.67'}</span>
        <span class="sn-pill">selective permeability</span></h3>
      <div class="sn-kv">NULL void · SOFT flux (show there+needed) · HARD crystallized skin. Forge stays inner. π nucleation seed.</div>
      <div class="sn-kv" style="margin-top:6px">${bodies().map((b) => `${b.n}. <b>${b.name}</b> ${b.era}`).join(' · ')}</div>
      <div style="display:flex;gap:6px;overflow:auto;margin-top:8px">${thumbs}</div>
    </div>`;
  }

  function boot() {
    const h = (location.hash || '').replace('#', '').toLowerCase();
    const saved = (() => { try { return localStorage.getItem('gaia.hud.perm'); } catch (_) { return ''; } })();
    root().dataset.perm = W.includes(h) ? h : (saved || 'soft');
    chrome();
    stamp();
    document.addEventListener('click', (e) => {
      const p = e.target.closest('[data-perm]');
      if (p) setPerm(p.dataset.perm);
      if (e.target.closest('[data-boom]')) boom();
    });
  }

  window.GaiaPerm = { mount, set: setPerm, boom, ART };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

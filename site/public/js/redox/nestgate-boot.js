// redox/nestgate-boot.js — TRANS tube only. No HUD GIS/senses/split/hire leak. (<100L)
(function () {
  if (window.__ngBoot) return;
  window.__ngBoot = true;
  const MODS = [
    '/static/js/redox/bus.js?v=55',
    '/static/js/redox/layers-data.js?v=55',
    '/static/js/redox/styles.js?v=55',
    '/static/js/redox/tube-board.js?v=55',
    '/static/js/redox/nestgate-corona.js?v=55',
    '/static/js/redox/aperture-shannon.js?v=55'
  ];
  function load(i, done) {
    if (i >= MODS.length) return done();
    const s = document.createElement('script');
    s.src = MODS[i].replace(/(\?v=)[^&]*/, '$1' + (window.GAIA_MESH_V || Date.now())); s.async = false;
    s.onload = () => load(i + 1, done);
    s.onerror = () => load(i + 1, done);
    document.head.appendChild(s);
  }
  function boot() {
    const r = document.documentElement;
    r.dataset.face = 'trans';
    r.classList.remove('gaia-klein-inverted');
    delete r.dataset.fold;
    if (window.GaiaTubeBoard) window.GaiaTubeBoard.mountAll();
    window.dispatchEvent(new CustomEvent('gaia:bridge-ready'));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => load(0, boot));
  else load(0, boot);
})();

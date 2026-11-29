// nestgate-hud-bridge.js — Redoxed Entry Shim (<100 lines) loading Torus + 365 Ectoderm modules.
(function () {
  if (window.__gaiaRedoxBridgeLoading) return;
  window.__gaiaRedoxBridgeLoading = true;

  const MODULES = [
    '/static/js/redox/bus.js?v=6',
    '/static/js/redox/layers-data.js?v=6',
    '/static/js/redox/styles.js?v=6',
    '/static/js/redox/url-anatomy.js?v=6',
    '/static/js/redox/neural-client.js?v=6',
    '/static/js/redox/cross-pole-svg.js?v=6',
    '/static/js/redox/neural-deck.js?v=6',
    '/static/js/redox/ectoderm-lightbox.js?v=6',
    '/static/js/redox/ectoderm-skin.js?v=6',
    '/static/js/redox/vantage-prism.js?v=6',
    '/static/js/redox/tube-board.js?v=6'
  ];

  function loadSeq(idx, done) {
    if (idx >= MODULES.length) return done();
    const s = document.createElement('script');
    s.src = MODULES[idx];
    s.async = false;
    s.onload = () => loadSeq(idx + 1, done);
    s.onerror = () => loadSeq(idx + 1, done);
    document.head.appendChild(s);
  }

  function boot() {
    const Bus = window.GaiaRedoxBus;
    if (window.GaiaVantagePrism) window.GaiaVantagePrism.mount();
    if (window.GaiaTubeBoard) window.GaiaTubeBoard.mountAll();
    const ectHost = document.getElementById('hud-ectoderm');
    if (ectHost && window.GaiaEctodermSkin) window.GaiaEctodermSkin.mount(ectHost);

    window.GaiaNestGateBridge = {
      getState: () => (Bus ? Bus.state : {}),
      setVantage: (m) => Bus && Bus.setVantage(m),
      setKleinInversion: (f) => Bus && Bus.setKlein(f),
      stepCrossPole: (d) => Bus && Bus.stepPole(d),
      toggleHook: (k) => Bus && Bus.toggleHook(k),
      toggleCronRing: (r) => Bus && Bus.toggleCron(r),
      focusLayer: (id) => Bus && Bus.focusLayer(id),
      mountInto: (el) => window.GaiaTubeBoard && window.GaiaTubeBoard.renderInto(el)
    };
    window.dispatchEvent(new CustomEvent('gaia:bridge-ready'));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => loadSeq(0, boot));
  } else {
    loadSeq(0, boot);
  }
})();

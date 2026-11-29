// nestgate-hud-bridge.js — Redoxed Entry Shim (<100 lines) loading static/js/redox/*.js.
(function () {
  if (window.__gaiaRedoxBridgeLoading) return;
  window.__gaiaRedoxBridgeLoading = true;

  const MODULES = [
    '/static/js/redox/bus.js?v=5',
    '/static/js/redox/layers-data.js?v=5',
    '/static/js/redox/styles.js?v=5',
    '/static/js/redox/neural-client.js?v=5',
    '/static/js/redox/cross-pole-svg.js?v=5',
    '/static/js/redox/neural-deck.js?v=5',
    '/static/js/redox/vantage-prism.js?v=5',
    '/static/js/redox/tube-board.js?v=5'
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

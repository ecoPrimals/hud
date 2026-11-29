// stereo-chiasm.js — Redoxed Entry Shim (<100 lines) loading Trinocular Chiasm, Fog/Spotlight & Voice+Chipmunk.
(function () {
  if (window.__gaiaRedoxChiasmLoading) return;
  window.__gaiaRedoxChiasmLoading = true;

  const MODULES = [
    '/static/js/redox/bus.js?v=10',
    '/static/js/redox/styles.js?v=10',
    '/static/js/redox/fog-spotlight.js?v=10',
    '/static/js/redox/chiasm-core.js?v=10',
    '/static/js/redox/chiasm-bar.js?v=10',
    '/static/js/redox/mic-petaltongue-chipmunk.js?v=10'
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
    const Core = window.GaiaChiasmCore;
    const Bar = window.GaiaChiasmBar;
    const Bus = window.GaiaRedoxBus;
    if (Core) Core.startHeartbeat();
    if (Bar) Bar.mount();

    window.GaiaStereoChiasm = {
      getState: () => (Core ? Core.state : {}),
      setRole: (r) => Core && Core.setRole(r),
      setViewMode: (m) => Core && Core.setViewMode(m),
      setVantage: (v) => Bus && Bus.setVantage(v),
      stepCrossPole: (d) => Bus && Bus.stepPole(d),
      openPairingModal: () => Bar && Bar.openQrModal()
    };
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => loadSeq(0, boot));
  } else {
    loadSeq(0, boot);
  }
})();

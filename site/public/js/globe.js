// ═══════════════════════════════════════════════════════════
// GLOBE MODULE — the core renderer (currently 735 lines in monolith)
//
(function(window) {
  'use strict';
  window.GAIA_RENDERERS = window.GAIA_RENDERERS || [];
  window.registerRenderer = function(def) {
    window.GAIA_RENDERERS.push(def);
    window.GAIA_RENDERERS.sort(function(a, b) { return (a.order || 0) - (b.order || 0); });
  };
  window.GLOBE_STATE = {
    ready: false,
    renderers_registered: 0
  };
  console.log('[GAIA] globe.js stub loaded — ' + window.GAIA_RENDERERS.length + ' sub-renderers registered');
})(window);
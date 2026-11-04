// ═══════════════════════════════════════════════════════════
// GAIA BOOT — THE NUCLEATION POINT
// This is the crystal seed. 50 lines that grow everything.
(function() {
  'use strict';
  fetch('/gaia-seed.json')
    .then(function(r) { return r.json(); })
    .then(function(seed) {
      window.GAIA_CONFIG = seed;
      console.log('[GAIA] Seed loaded: wave ' + seed.wave);
      var modules = seed.modules || [];
      var loaded = 0;
      function loadNext() {
        if (loaded >= modules.length) {
          console.log('[GAIA] All modules loaded. Nucleation complete.');
          document.dispatchEvent(new CustomEvent('gaia-nucleated', { detail: seed }));
          return;
        }
        var mod = modules[loaded];
        var script = document.createElement('script');
        script.src = mod.src;
        script.onload = function() {
          console.log('[GAIA] ' + mod.role + ' loaded (' + mod.src + ')');
          loaded++;
          loadNext();
        };
        script.onerror = function() {
          console.warn('[GAIA] ' + mod.src + ' not found — skipping (will crystallize later)');
          loaded++;
          loadNext();
        };
        document.head.appendChild(script);
      }
      loadNext();
    })
    .catch(function(e) {
      console.log('[GAIA] No seed found — growing from null. O.');
      document.dispatchEvent(new CustomEvent('gaia-nucleated', { detail: { wave: 0 } }));
    });
})();
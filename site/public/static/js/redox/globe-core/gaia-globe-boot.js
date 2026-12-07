// Wave 18 boot — seed G from peels before chassis. ≤1000.
// Load order: seed → locality → project → boot → gaia-globe-core (thinned).
(function (global) {
  'use strict';
  var api = global.GaiaGlobeRedox;
  if (!api || !api.resolveSeed || !api.senseLocality || !api.project) {
    console.warn('[gaia-globe-boot] peels missing — chassis will use legacy inline');
    return;
  }

  var g = api.ensureG ? api.ensureG() : (global.G = global.G || {});
  var resolved = api.resolveSeed();
  var bag = api.makeRngBag(resolved.seed);

  g.SEED = resolved.seed;
  g.IS_LOCAL = resolved.isLocalHost;
  g.rng = bag.rng;
  g._rngRange = bag.rngRange;
  g._rngInt = bag.rngInt;
  g._rngPick = bag.rngPick;
  g._seedResolved = true;
  g._fromUrlSeed = resolved.fromUrl;

  var locality = api.senseLocality(resolved.seed, resolved.isLocalHost, resolved.fromUrl);
  var depth = api.computeLocalityDepth(locality);
  g.LOCALITY_DEPTH = depth.depth;
  g.LOCALITY_TIER = depth.tier;
  locality.depth = depth.depth;
  locality.tier = depth.tier;
  locality.isLocal = depth.isLocal;

  global.GAIA_LOCALITY = locality;
  global.LOCALITY_DEPTH = depth.depth;
  global.LOCALITY_TIER = depth.tier;
  global.GAIA_SIBLINGS = api.bootLocalityChannels({
    seed: resolved.seed,
    locality: locality,
    isLocalHost: resolved.isLocalHost
  });

  if (api.bindProjectToG) api.bindProjectToG();
  else {
    g.project = function (lat, lon) {
      return api.project(lat, lon, {
        cx: g.cx, cy: g.cy, R: g.R,
        rotX: g.rotX, rotY: g.rotY, face: g.face, DEG: g.DEG
      });
    };
  }

  global.__GAIA_GLOBE_PEEL1__ = {
    seed: resolved.seed,
    depth: depth.depth,
    tier: depth.tier,
    version: api.VERSION || 'wave18.globe-core.peel1'
  };
})(typeof window !== 'undefined' ? window : globalThis);

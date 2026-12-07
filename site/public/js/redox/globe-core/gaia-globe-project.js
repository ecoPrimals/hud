// Wave 18 peel — project(lat,lon) (emitted from project.ts). ≤1000.
(function (global) {
  'use strict';
  var api = global.GaiaGlobeRedox || (global.GaiaGlobeRedox = { VERSION: 'wave18.globe-core.peel1' });

  function project(lat, lon, bag) {
    var DEG = bag.DEG;
    var rotX = bag.rotX;
    var rotY = bag.rotY;
    var face = bag.face;
    var cx = bag.cx;
    var cy = bag.cy;
    var R = bag.R;
    var phi = lat * DEG, lam = lon * DEG;
    var cp = Math.cos(phi), sp = Math.sin(phi);
    var cl = Math.cos(lam + rotY), sl = Math.sin(lam + rotY);
    var x = cp * sl;
    var y = sp * Math.cos(rotX) - cp * cl * Math.sin(rotX);
    var z = sp * Math.sin(rotX) + cp * cl * Math.cos(rotX);
    if (face === 'inside') z = -z;
    var perspD = 2.8;
    var scale = perspD / (perspD - z * 0.7);
    var px = cx + x * R * scale;
    var py = cy - y * R * scale;
    return { x: px, y: py, z: z, scale: scale, visible: z > -0.2, depth: (1 + z) / 2 };
  }

  function ensureG() {
    if (!global.G) {
      global.G = {
        PI: Math.PI, TAU: Math.PI * 2, DEG: Math.PI / 180,
        cx: 0, cy: 0, R: 0, W: 0, H: 0,
        breathT: 0, face: 'outside', rotX: 0, rotY: 0,
        canvas: null, ctx: null,
        SEED: 0, IS_LOCAL: false, LOCALITY_DEPTH: 1.0, LOCALITY_TIER: 'remote',
        metalBands: [], golgiR: 0, drawModules: []
      };
    }
    return global.G;
  }

  /** Wire G.project to live rot/face/cx from shared state. */
  function bindProjectToG() {
    var g = ensureG();
    g.project = function (lat, lon) {
      return project(lat, lon, {
        cx: g.cx, cy: g.cy, R: g.R,
        rotX: g.rotX, rotY: g.rotY, face: g.face, DEG: g.DEG
      });
    };
    return g.project;
  }

  api.project = project;
  api.ensureG = ensureG;
  api.bindProjectToG = bindProjectToG;
})(typeof window !== 'undefined' ? window : globalThis);

// Wave 18 peel — seed + mulberry32 (emitted from hud-redox/globe-core/seed.ts). ≤1000.
// Law: 1.000.null — mega gaia-globe-core drinks this before chassis.
(function (global) {
  'use strict';
  var api = global.GaiaGlobeRedox || (global.GaiaGlobeRedox = { VERSION: 'wave18.globe-core.peel1' });

  function mulberry32(s) {
    return function () {
      s |= 0;
      s = (s + 0x6d2b79f5) | 0;
      var t = Math.imul(s ^ (s >>> 15), s | 1);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function makeRngBag(seed) {
    var rng = mulberry32(seed);
    function rngRange(lo, hi) { return lo + rng() * (hi - lo); }
    function rngInt(lo, hi) { return Math.floor(rngRange(lo, hi)); }
    function rngPick(arr) { return arr[rngInt(0, arr.length)]; }
    return { rng: rng, rngRange: rngRange, rngInt: rngInt, rngPick: rngPick };
  }

  function resolveSeed() {
    var loc = location;
    var isLocalHost = loc.hostname === 'localhost' || loc.hostname === '127.0.0.1';
    var urlSeed = new URLSearchParams(loc.search).get('seed');
    var seed;
    var dayKey = null;

    if (isLocalHost && !urlSeed) {
      dayKey = new Date().toISOString().slice(0, 10);
      var storedSeed = null;
      var storedDay = null;
      try { storedSeed = localStorage.getItem('gaia-master-seed'); } catch (e) {}
      try { storedDay = localStorage.getItem('gaia-master-seed-day'); } catch (e) {}
      if (storedSeed && storedDay === dayKey) {
        seed = parseInt(storedSeed, 10);
      } else {
        seed = crypto.getRandomValues(new Uint32Array(1))[0];
        try {
          localStorage.setItem('gaia-master-seed', String(seed));
          localStorage.setItem('gaia-master-seed-day', dayKey);
        } catch (e) {}
      }
    } else {
      seed = urlSeed ? parseInt(urlSeed, 10) : crypto.getRandomValues(new Uint32Array(1))[0];
    }

    if (!urlSeed) {
      try {
        var u = new URL(loc.href);
        u.searchParams.set('seed', String(seed));
        history.replaceState(null, '', u);
      } catch (e) {}
    }

    return { seed: seed, isLocalHost: isLocalHost, fromUrl: !!urlSeed, dayKey: dayKey };
  }

  api.mulberry32 = mulberry32;
  api.makeRngBag = makeRngBag;
  api.resolveSeed = resolveSeed;
})(typeof window !== 'undefined' ? window : globalThis);

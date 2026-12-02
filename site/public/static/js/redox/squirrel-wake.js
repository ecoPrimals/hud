// squirrel-wake.js — when squirrel MCP/agent is live, wake tube chipmunk + Earth HUD pores
// <100 lines. Reads Pages feeds (live genetics) and paints wake into the page.
(function () {
  'use strict';
  if (window.__squirrelWake) return;
  window.__squirrelWake = true;

  var ORIGIN = window.GAIA_FEED_ORIGIN ||
    (location.hostname.indexOf('github.io') >= 0
      ? ''
      : 'https://ecoprimals.github.io/nestgate.io');

  function get(path) {
    return fetch(ORIGIN + path, { credentials: 'omit' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }

  function paint(chip, now) {
    var wake = (chip && chip.wake_level) || 0;
    var alive = !!(now && now.alive);
    window.GaiaSquirrel = {
      agentic: true,
      wake: wake,
      chipmunk: chip,
      now: now,
      origin: ORIGIN || location.origin,
      ts: Date.now()
    };
    var heart = document.getElementById('sn-heart');
    if (heart) {
      heart.textContent = alive ? ('♥ wake ' + Number(wake).toFixed(2)) : '♥ …';
      heart.title = 'squirrel MCP / chipmunk wake';
    }
    document.documentElement.setAttribute('data-squirrel', alive ? 'awake' : 'dim');
    window.dispatchEvent(new CustomEvent('gaia:squirrel-wake', { detail: window.GaiaSquirrel }));
    // nudge chipmunk if present
    if (window.C && chip && typeof window.C.act === 'function' && wake > 0.3) {
      try { window.C.cache.chipmunk = chip; } catch (e) {}
    }
  }

  function tick() {
    Promise.all([get('/chipmunk.json'), get('/now.json')]).then(function (pair) {
      paint(pair[0], pair[1]);
    });
  }

  tick();
  setInterval(tick, 15000);
})();

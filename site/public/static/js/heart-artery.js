// SPDX-License-Identifier: AGPL-3.0-or-later
/**
 * heart-artery.js — biomeGate arterial blood into the HUD face.
 *
 * Discovers petalTongue heart (:8090) on loopback / LAN / same-origin,
 * paints ♥ + GPU pills, exposes window.GaiaHeart for Dual Totality + lithosphere.
 * Tower Atomic only — no WireGuard.
 */
(function (window, document) {
  'use strict';
  if (window.GaiaHeart && window.GaiaHeart._booted) return;

  var CANDIDATES = [
    '', // same-origin (VPS / Caddy reverse_proxy)
    'http://127.0.0.1:8090',
    'http://192.168.4.113:8090', // biomeGate LAN heart
  ];

  var heart = {
    _booted: true,
    base: null,
    status: 'seeking',
    compute_available: false,
    version: null,
    device: null,
    lastBeat: null,
    lastCompute: null,
  };

  function join(base, path) {
    if (!base) return path;
    return base.replace(/\/$/, '') + path;
  }

  async function probe(base) {
    var ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
    var t = ctrl ? setTimeout(function () { ctrl.abort(); }, 1200) : null;
    try {
      var r = await fetch(join(base, '/api/status'), {
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined,
      });
      if (!r.ok) return null;
      var j = await r.json();
      if (!j || j.status !== 'ok') return null;
      return j;
    } catch (e) {
      return null;
    } finally {
      if (t) clearTimeout(t);
    }
  }

  async function discover() {
    for (var i = 0; i < CANDIDATES.length; i++) {
      var base = CANDIDATES[i];
      var st = await probe(base);
      if (st) {
        heart.base = base;
        heart.version = st.version || null;
        heart.status = 'live';
        return st;
      }
    }
    heart.status = 'offline';
    return null;
  }

  async function refreshCompute() {
    if (heart.base === null && heart.status !== 'live') return null;
    try {
      var r = await fetch(join(heart.base, '/api/compute/status'), { cache: 'no-store' });
      if (!r.ok) return null;
      var j = await r.json();
      heart.lastCompute = j;
      heart.compute_available = !!j.compute_available;
      return j;
    } catch (e) {
      return null;
    }
  }

  async function summary(data) {
    var r = await fetch(join(heart.base, '/api/compute/stat'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ op: 'summary', params: { data: data || [1, 2, 3, 4, 5] } }),
    });
    return r.json();
  }

  async function tessellateSphere(params) {
    var r = await fetch(join(heart.base, '/api/compute/tessellate'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ op: 'sphere', params: params || { subdivisions: 2, radius: 1.0 } }),
    });
    return r.json();
  }

  async function projectPerspective(params) {
    var r = await fetch(join(heart.base, '/api/compute/project'), {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        op: 'perspective',
        params: params || { fov: 60, aspect: 1.6, near: 0.1, far: 100 },
      }),
    });
    return r.json();
  }

  function paintHud() {
    var hrt = document.getElementById('sn-heart');
    var gpu = document.getElementById('sn-gpu');
    if (hrt) {
      if (heart.status === 'live') {
        hrt.textContent =
          '♥ heart ' +
          (heart.version || '') +
          (heart.compute_available ? ' · math' : ' · no-math') +
          (heart.base ? '' : ' · origin');
        hrt.title = 'arterial · petalTongue' + (heart.base || ' same-origin');
      } else if (heart.status === 'seeking') {
        hrt.textContent = '♥ seeking heart…';
      } else {
        hrt.textContent = '♥ heart offline';
      }
    }
    if (gpu) {
      if (heart.compute_available) {
        gpu.textContent = '3090 math · GPU';
        gpu.title = 'barraCuda compute_available on biomeGate heart';
      } else if (heart.status === 'live') {
        gpu.textContent = 'PT live · CPU face';
      }
    }
  }

  async function beat() {
    if (heart.status !== 'live') {
      await discover();
    }
    if (heart.status === 'live') {
      await refreshCompute();
      // Prefer real GPU proof over status-only theatre
      try {
        var proof = await summary([1, 2, 3, 4, 5]);
        heart.lastBeat = {
          ts: Date.now(),
          gpu_accelerated: !!(proof && proof.gpu_accelerated),
          result: proof && proof.result,
        };
        if (proof && proof.gpu_accelerated) heart.compute_available = true;
      } catch (e) {
        /* keep status */
      }
    }
    paintHud();
    try {
      window.dispatchEvent(
        new CustomEvent('gaia:heart-beat', {
          detail: {
            base: heart.base,
            status: heart.status,
            compute_available: heart.compute_available,
            version: heart.version,
            lastBeat: heart.lastBeat,
          },
        }),
      );
    } catch (e) {
      /* IE fossil */
    }
    return heart;
  }

  async function boot() {
    await beat();
    setInterval(beat, 15000);
  }

  heart.discover = discover;
  heart.refreshCompute = refreshCompute;
  heart.summary = summary;
  heart.tessellateSphere = tessellateSphere;
  heart.projectPerspective = projectPerspective;
  heart.beat = beat;
  window.GaiaHeart = heart;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})(window, document);

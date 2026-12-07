// Wave 18 peel — locality + membrane channels (emitted from locality.ts). ≤1000.
(function (global) {
  'use strict';
  var api = global.GaiaGlobeRedox || (global.GaiaGlobeRedox = { VERSION: 'wave18.globe-core.peel1' });

  function senseLocality(seed, isLocal, fromUrl) {
    var tabId = crypto.getRandomValues(new Uint32Array(1))[0];
    var conn = (navigator.connection || {});
    var locality = {
      tabId: tabId,
      seed: seed,
      born: Date.now(),
      loadMs: Math.round(performance.now()),
      screenX: typeof window.screenX !== 'undefined' ? window.screenX : 0,
      screenY: typeof window.screenY !== 'undefined' ? window.screenY : 0,
      screenW: screen.width,
      screenH: screen.height,
      screenAvailW: screen.availWidth,
      screenAvailH: screen.availHeight,
      windowW: window.innerWidth,
      windowH: window.innerHeight,
      outerW: window.outerWidth,
      outerH: window.outerHeight,
      cores: navigator.hardwareConcurrency || 1,
      deviceMemory: navigator.deviceMemory || 0,
      maxTouch: navigator.maxTouchPoints || 0,
      connection: conn.effectiveType || 'unknown',
      downlink: conn.downlink || 0,
      rtt: conn.rtt || 0,
      dpr: window.devicePixelRatio || 1,
      colorDepth: screen.colorDepth,
      tzOffset: new Date().getTimezoneOffset(),
      isLocal: isLocal
    };
    locality.multiScreen = (screen.availWidth > screen.width) || (window.screenX < 0) || (window.screenX > screen.width);
    locality.monitorGuess = Math.floor(Math.abs(window.screenX) / screen.width);
    locality.seedHex = (seed >>> 0).toString(16).padStart(8, '0');
    locality.seedGeneration = fromUrl ? 'shared' : 'fresh';
    return locality;
  }

  function computeLocalityDepth(locality) {
    var host = location.hostname;
    var isLocal = host === 'localhost' || host === '127.0.0.1';
    if (isLocal) return { depth: 0.0, tier: 'hyper-local', isLocal: true };
    if (host.indexOf('.local') !== -1 || host.indexOf('192.168.') === 0 || host.indexOf('10.') === 0) {
      return { depth: 0.35, tier: 'local', isLocal: false };
    }
    var rttDepth = locality.rtt > 0 ? Math.min(1, locality.rtt / 200) : 0.8;
    var tzDepth = Math.min(1, Math.abs(locality.tzOffset + 300) / 720);
    var depth = 0.5 + rttDepth * 0.25 + tzDepth * 0.25;
    return { depth: depth, tier: depth < 0.6 ? 'meta-local' : 'remote', isLocal: false };
  }

  function bootLocalityChannels(opts) {
    var seed = opts.seed;
    var locality = opts.locality;
    var isLocalHost = opts.isLocalHost;
    var siblingTabs = {};
    var tabId = locality.tabId;

    try {
      var gaiaChannel = new BroadcastChannel('gaia-membrane');
      function announceLocality() {
        locality.screenX = window.screenX;
        locality.screenY = window.screenY;
        locality.windowW = window.innerWidth;
        locality.windowH = window.innerHeight;
        gaiaChannel.postMessage({
          type: 'locality', from: tabId, seed: seed, locality: locality, ts: Date.now()
        });
      }
      gaiaChannel.onmessage = function (e) {
        var msg = e.data;
        if (!msg || msg.from === tabId) return;
        if (msg.type === 'locality') {
          var other = msg.locality;
          var screenDist = Math.sqrt(
            Math.pow((locality.screenX + locality.windowW / 2) - (other.screenX + other.windowW / 2), 2) +
            Math.pow((locality.screenY + locality.windowH / 2) - (other.screenY + other.windowH / 2), 2)
          );
          var latencyDist = Math.abs(locality.loadMs - other.loadMs);
          var seedDist = Math.abs(seed - msg.seed) / 4294967296;
          var dist = screenDist + latencyDist * 0.1 + seedDist * 1000;
          siblingTabs[msg.from] = {
            locality: other, seed: msg.seed, lastSeen: msg.ts, distance: dist,
            screenDist: screenDist, latencyDist: latencyDist, seedDist: seedDist,
            monitorGuess: other.monitorGuess
          };
        }
        if (msg.type === 'rotation' && isLocalHost) {
          window._syncRotX = msg.rotX;
          window._syncRotY = msg.rotY;
          window._syncFace = msg.face;
        }
      };
      announceLocality();
      setInterval(announceLocality, 5000);
      window.addEventListener('beforeunload', function () {
        gaiaChannel.postMessage({ type: 'departure', from: tabId, ts: Date.now() });
      });
    } catch (e) {}

    try {
      var gutBrainChannel = new BroadcastChannel('gaia-gut-brain');
      gutBrainChannel.onmessage = function (e) {
        var sig = e.data;
        if (!sig) return;
        if (sig.type === 'human-msg' && window.GAIA_INTERLAYER) {
          window.GAIA_INTERLAYER.push('gut-brain-Na', 'Na', sig.payload);
        }
        if (window.thymus) {
          window.thymus.gutBrainSignals = (window.thymus.gutBrainSignals || 0) + 1;
          if (sig.type === 'human-msg') window.thymus.lastHumanMessage = Date.now();
        }
      };
    } catch (e) {}

    (function measureHardwareLatency() {
      var t0 = performance.now();
      requestAnimationFrame(function () {
        window.GAIA_HARDWARE_LATENCY = performance.now() - t0;
      });
    })();

    try {
      localStorage.setItem('gaia-locality-' + tabId, JSON.stringify(locality));
      for (var k in localStorage) {
        if (k.indexOf('gaia-locality-') === 0 && k !== 'gaia-locality-' + tabId) {
          try {
            var old = JSON.parse(localStorage.getItem(k));
            if (old && Date.now() - old.born > 300000) localStorage.removeItem(k);
          } catch (e2) { localStorage.removeItem(k); }
        }
      }
    } catch (e) {}

    return siblingTabs;
  }

  api.senseLocality = senseLocality;
  api.computeLocalityDepth = computeLocalityDepth;
  api.bootLocalityChannels = bootLocalityChannels;
})(typeof window !== 'undefined' ? window : globalThis);

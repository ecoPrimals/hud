// redox/earth-amalgam.js — One Earth. Every GIS/globe/spore map feeds NODE atomic (petalTongue WASM).
// Mercator remains the unroll chassis; sphere is the dogfood face.
(function () {
  if (window.GaiaEarthAmalgam) return;
  function pin(id, lat, lon, col) { return { id: id, lat: lat, lon: lon, col: col || '#4ade80' }; }
  function merge(list) {
    const B = window.__GaiaOuroBase; if (!B || !B.state) return;
    const have = {}; const out = [];
    (B.state.gisPins || []).concat(list || []).forEach((p) => {
      if (!p || typeof p.lat !== 'number' || typeof p.lon !== 'number') return;
      const k = String(p.id || '') + ':' + p.lat.toFixed(2) + ',' + p.lon.toFixed(2);
      if (have[k]) return; have[k] = 1; out.push(p);
    });
    B.state.gisPins = out;
  }
  function ensurePt() {
    function load(id, src) {
      if (document.getElementById(id)) return;
      const s = document.createElement('script');
      s.id = id; s.src = src; s.async = true;
      document.head.appendChild(s);
    }
    if (!window.GaiaPtHost) load('gaia-pt-host-js', '/static/js/gaia-pt-host.js?v=56');
    if (!window.GaiaPiBody) load('organism-pi-body-js', '/static/js/organism-pi-body.js?v=73');
    if (!window.GaiaLithosphere) load('globe-lithosphere-js', '/static/js/globe-lithosphere.js?v=73');
  }
  function size() {
    const cv = document.getElementById('ob-sphere-cv') || document.getElementById('ob-merc-cv');
    if (!cv) return;
    const cssW = cv.clientWidth || 820;
    const cssH = Math.round(cssW / 1.15);
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(720, Math.round(cssW * dpr));
    const h = Math.max(340, Math.round(cssH * dpr));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const gl = document.getElementById('ob-sphere-gl');
    if (gl && (gl.width !== w || gl.height !== h)) { gl.width = w; gl.height = h; }
  }
  function boot() {
    ensurePt();
    if (document.documentElement.dataset.face !== 'human') document.documentElement.dataset.face = 'gis';
    if (!document.getElementById('sn-earth-css')) {
      const s = document.createElement('style'); s.id = 'sn-earth-css';
      // Keep sphere chrome; hide matrix/cron clutter on GIS face — NOT the sphere card
      s.textContent = '#hud-ouroboros .ob-matrix-card,#hud-ouroboros .ob-left-col,#hud-ouroboros .ob-spectrum-strip,#sn-hubble-lock,#sn-sky,body::before,#sn-pi-globe,#geo-atlas-stage,#sn-pi-orbit{display:none!important}#hud-one{max-width:none!important;width:calc(100vw - 2*var(--rail,56px))!important}#hud-ouroboros[data-ob-mode=sphere] .ob-sphere-card{display:flex!important}#ob-sphere-cv,#ob-merc-cv{width:100%!important;height:auto!important;min-height:220px!important}';
      document.head.appendChild(s);
    }
    size(); window.addEventListener('resize', size);
    setInterval(size, 2000);
    Promise.all([
      fetch('/api/gis/cloud', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch('/static/atlas-earth.json').then((r) => r.ok ? r.json() : null).catch(() => null),
      fetch('/data/lithosphere.json', { cache: 'no-store' }).then((r) => r.ok ? r.json() : null).catch(() => null)
    ]).then(([cloud, earth, litho]) => {
      const pins = [];
      const nodes = (cloud.cloud && cloud.cloud.nodes) || cloud.nodes || [];
      nodes.forEach((n) => {
        if (typeof n.lat === 'number' && n.vis !== 'lan') pins.push(pin(n.id || n.region, n.lat, n.lon, '#86efac'));
      });
      const sn = cloud.surface_null;
      if (sn && typeof sn.lat === 'number') pins.push(pin('SURFACE', sn.lat, sn.lon, '#fde047'));
      if (litho && litho.quakes && litho.quakes.memory) {
        litho.quakes.memory.forEach((q) => pins.push(pin(q.id || ('M' + q.mag), q.lat, q.lon, '#f85149')));
      }
      (function apply(n) {
        const B = window.__GaiaOuroBase;
        if (!B || !B.state) { if (n < 40) setTimeout(() => apply(n + 1), 100); return; }
        if (earth && earth.land) B.state.earth = earth;
        merge(pins);
        if (window.GaiaOuroborosHUD) {
          window.GaiaOuroborosHUD.setMode('sphere');
          if (window.GaiaOuroborosHUD.kick) window.GaiaOuroborosHUD.kick();
        } else {
          B.state.mode = 'sphere';
        }
        size();
      }(0));
    });
  }
  window.GaiaEarthAmalgam = { merge, size, ensurePt };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

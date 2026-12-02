// redox/core-wheel.js — Scroll turns the core. Does not reshape the FOV grid. Gold cron stays axis. (<100L)
(function () {
  if (window.GaiaCoreWheel && window.GaiaCoreWheel.v >= 2) return;
  let rot = 0, unlock = 0, y0 = 0, live = false;
  const CSS = `html[data-face=gis][data-ratio=peace],html[data-face=gis][data-ratio=peace] body{height:100dvh;max-height:100dvh;overflow:hidden;overscroll-behavior:none}
html[data-face=gis][data-ratio=peace] .sn-wrap,html[data-face=gis][data-ratio=peace] #hud-one{min-height:0!important;overflow:hidden}
#sn-cron-rings,#sn-globe-cross #ob-circle-cv{transform:rotate(var(--core-rot,0deg));transform-origin:50% 50%}
#sn-gold-cron,#sn-hud-eye,#sn-peace-knot,#sn-fov-well{transform:none!important}`;
  function wrap(n) { return ((n % 360) + 360) % 360; }
  function lon(n) { const x = ((n + 540) % 360) - 180; return x; }
  function turn(d) {
    rot = wrap(rot + d);
    const r = document.documentElement;
    r.style.setProperty('--core-rot', rot.toFixed(2) + 'deg');
    r.dataset.core = String(Math.round(rot));
    const B = window.__GaiaOuroBase;
    if (B && B.state) {
      B.state.ribLock = 1;
      B.state.globeSpin = rot;
      B.state.mercCenterLon = lon((B.state.mercCenterLon || 0) + d);
      clearTimeout(unlock);
      unlock = setTimeout(function () { B.state.ribLock = 0; }, 400);
    }
    if (window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.kick) window.GaiaOuroborosHUD.kick();
  }
  function typing(el) {
    if (!el) return false;
    const t = (el.tagName || '').toLowerCase();
    return t === 'input' || t === 'textarea' || el.isContentEditable;
  }
  function boot() {
    if (/bench|reagent/.test((location.pathname || '') + (location.hostname || ''))) return;
    if (!document.getElementById('sn-core-wheel-css')) {
      const s = document.createElement('style'); s.id = 'sn-core-wheel-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    window.addEventListener('wheel', function (ev) {
      if (document.documentElement.dataset.ratio !== 'peace' || typing(ev.target) || ev.ctrlKey || ev.metaKey) return;
      ev.preventDefault();
      turn(ev.deltaY * 0.12);
    }, { passive: false });
    window.addEventListener('pointerdown', function (ev) {
      const hold = document.getElementById('sn-globe-cross');
      if (!hold || !hold.contains(ev.target) || typing(ev.target) || ev.button) return;
      live = true; y0 = ev.clientY;
    });
    window.addEventListener('pointermove', function (ev) {
      if (!live) return;
      const dy = ev.clientY - y0; y0 = ev.clientY;
      if (dy) { ev.preventDefault(); turn(dy * 0.45); }
    }, { passive: false });
    window.addEventListener('pointerup', function () { live = false; });
  }
  window.GaiaCoreWheel = { turn: turn, v: 2 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// redox/gaia-athome.js — meld eastGate GAIA@HOME (@ on blue bubble) into HUD (<100L)
(function () {
  if (window.GaiaAtHome) return;
  const LAW = '/data/reality/gaia-at-home-at-operator.json';
  const COLLAPSE = '/data/reality/gaia-athome-superposition-collapse.json';
  let raf = 0;

  function ensureScript(src) {
    const tip = src.split('/').pop().split('?')[0];
    if (document.querySelector('script[src*="' + tip + '"]')) return;
    const s = document.createElement('script');
    s.src = src.indexOf('?') >= 0 ? src : src + '?v=athome2';
    s.defer = true;
    document.head.appendChild(s);
  }

  function paintLoop(cv) {
    if (!cv) return;
    cancelAnimationFrame(raf);
    function tick() {
      const G = window.GaiaLithosphere;
      if (G && G.renderSphereFace) G.renderSphereFace(cv, null);
      raf = requestAnimationFrame(tick);
    }
    tick();
  }

  function mount(host) {
    if (!host) return;
    host.innerHTML =
      '<div class="sn-box" style="border-color:#58a6ff66">' +
      '<h3><span>GAIA@HOME · @ on blue bubble</span>' +
      '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="grx-vbtn" href="/senses?at=home#membrane">senses@home</a>' +
      '<a class="grx-vbtn" href="http://192.168.4.248:8080/?at=home" target="_blank" rel="noopener">LAN east :8080 ↗</a>' +
      '</span></h3>' +
      '<p class="sn-kv" id="athome-law">law loading…</p>' +
      '<canvas id="athome-globe" width="960" height="540" style="width:100%;max-width:960px;height:auto;background:#08090b;border-radius:8px"></canvas>' +
      '</div>';
    ensureScript('/static/js/globe-lithosphere.js');
    Promise.all([
      fetch(LAW, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch(COLLAPSE, { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
    ]).then(([law, col]) => {
      const el = document.getElementById('athome-law');
      if (el) {
        el.textContent =
          (law.law || 'GAIA@HOME — @ overlays the blue circle.') +
          ' · collapse: ' +
          ((col.collapse_inject && col.collapse_inject.where) || 'LAN :8080');
      }
      const boot = function () {
        paintLoop(document.getElementById('athome-globe'));
      };
      setTimeout(boot, 350);
      setTimeout(boot, 1200);
    });
  }

  window.GaiaAtHome = { mount: mount, paintLoop: paintLoop };
})();

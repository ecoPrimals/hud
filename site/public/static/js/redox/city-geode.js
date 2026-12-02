// redox/city-geode.js — Lansing City Geode profile + crust shell counts. (<120L)
(function () {
  if (window.GaiaCityGeode && window.GaiaCityGeode._v >= 2) return;
  const GEODE_URL = '/data/lansing-geode.json';
  const CRUST_URL = '/data/lansing-crust.geojson';
  const st = { profile: null, crust: null };

  function badge() {
    let el = document.getElementById('sn-city-geode');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'sn-city-geode';
    el.className = 'sn-box';
    el.style.cssText = 'margin:8px 0;border-color:#67e8f9';
    const host = document.getElementById('hud-ouroboros');
    if (host) host.prepend(el);
    return el;
  }

  function paint() {
    const el = badge();
    const p = st.profile;
    const c = st.crust;
    if (!p && !c) return;
    const ready = p ? (p.layers || []).filter((l) => String(l.status).startsWith('ready')).length : 0;
    const total = p ? (p.layers || []).length : 0;
    const counts = (c && c.counts) || {};
    const nFeat = c && c.features ? c.features.length : 0;
    const bits = Object.keys(counts)
      .map((k) => k + ':' + counts[k])
      .join(' · ');
    el.innerHTML = `<h3><span>💎 Lansing City GEODE</span><span class="sn-pill" style="color:#67e8f9">${ready}/${total} layers · ${nFeat} crust feats</span></h3>
      <div class="sn-kv">Gaia null = CORE (center) · surface null = FEET (nadir) · sky = zenith · plates wrap</div>
      <div class="sn-kv">Plate under feet: <b>North American</b> · signal crust→core · FootPrint GIS LIVE</div>
      <div class="sn-kv">Crust: ${bits || 'loading…'}</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        <button class="grx-vbtn active" type="button" id="sn-geode-repaint">↻ repaint sphere</button>
      </div>`;
    const btn = document.getElementById('sn-geode-repaint');
    if (btn && !btn._bound) {
      btn._bound = 1;
      btn.addEventListener('click', function () {
        if (window.GaiaLithosphere && window.GaiaLithosphere.reloadCrust) {
          window.GaiaLithosphere.reloadCrust().then(function () {
            if (window.GaiaOuroborosHUD) window.GaiaOuroborosHUD.setMode('sphere');
          });
        }
      });
    }
  }

  function boot() {
    Promise.all([
      fetch(GEODE_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(CRUST_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    ]).then(function ([p, c]) {
      st.profile = p;
      st.crust = c;
      window.GaiaCityGeode = { _v: 2, profile: p, crust: c, paint: paint, reload: boot };
      paint();
      if (window.GaiaLithosphere) {
        window.GaiaLithosphere.state.crust = c;
        window.GaiaLithosphere.state.wasmPaintOk = false;
      }
      const h = (location.hash || '').replace('#', '').toLowerCase();
      if (!h || ['sphere', 'gis', 'geode', 'lansing', 'earth', 'plates'].includes(h)) {
        if (window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.setMode) window.GaiaOuroborosHUD.setMode('sphere');
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

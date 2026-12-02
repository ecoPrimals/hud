// redox/gis-hud.js — LAT/LON overlays. Surface null = crust. Gaia null = core. 8.2% → SYD. (<100L)
(function () {
  if (window.GaiaGisHud) return;
  const SURF = { id: 'SURFACE', lat: 42.6890292, lon: -84.5431238, col: '#fde047' };
  const GIS = [
    { id: 'VA', lat: 38.748, lon: -77.675, col: '#4ade80' }, { id: 'FSN', lat: 50.476, lon: 12.370, col: '#c084fc' },
    { id: 'NRT', lat: 35.676, lon: 139.650, col: '#fb7185' }, { id: 'ATL', lat: 33.749, lon: -84.388, col: '#86efac' },
    { id: 'SYD', lat: -33.87, lon: 151.21, col: '#fde047' }, { id: 'YNP', lat: 44.460, lon: -110.83, col: '#fbbf24' },
    { id: 'DET', lat: 42.331, lon: -83.046, col: '#d4a574', href: 'https://detroit.primals.eco/' },
    { id: 'TUE', lat: 42.7335, lon: -84.5553, col: '#fde047', href: 'https://tuebor.primals.eco/' },
    { id: 'skellig', lat: 51.771, lon: -10.540, col: '#d4a574' }, { id: 'ptolemy', lat: 31.200, lon: 29.918, col: '#d4a574' },
    { id: 'rapanui', lat: -27.1127, lon: -109.3497, col: '#d4a574' }
  ];
  const COL = { sun: '#fde047', moon: '#93c5fd', mercury: '#f8fafc', venus: '#fde68a', mars: '#fb7185', jupiter: '#fdba74', saturn: '#fcd34d', uranus: '#67e8f9', neptune: '#60a5fa' };
  function wrap(lon) { return ((lon + 540) % 360) - 180; }
  function ll(lat, lon) {
    const ns = lat >= 0 ? 'N' : 'S'; const ew = lon >= 0 ? 'E' : 'W';
    return Math.abs(lat).toFixed(4) + '°' + ns + ' ' + Math.abs(lon).toFixed(4) + '°' + ew;
  }

  function skyTick() {
    const B = window.__GaiaOuroBase;
    if (!B || !B.state) return;
    const G = window.gaiaSky;
    const sm = B.getSunMoon ? B.getSunMoon(Date.now()) : { sun: { lat: 0, lon: 0 }, moon: { lat: 0, lon: 0 }, lit: 0.5 };
    const bodies = [{ id: 'Sun', lat: sm.sun.lat, lon: sm.sun.lon, col: COL.sun, kind: 'star' }];
    if (G && typeof G.wander === 'function') {
      const w = G.wander(Date.now(), 0);
      bodies.push({ id: 'Luna', lat: sm.moon.lat || 0, lon: w.moon, col: COL.moon, kind: 'moon' });
      ['mercury', 'venus', 'mars', 'jupiter', 'saturn', 'uranus', 'neptune'].forEach((n) => {
        if (typeof w[n] === 'number') bodies.push({ id: n, lat: sm.sun.lat * 0.25, lon: wrap(sm.sun.lon + (w[n] - w.sun)), col: COL[n], kind: 'planet' });
      });
    }
    B.state.skyBodies = bodies;
    fetch('/api/shadow', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      const vis = (d.pins || []).map((p) => ({ id: p.id, lat: p.lat, lon: p.lon, col: p.you ? '#fde047' : '#67e8f9', kind: 'visitor' }));
      const add = GIS.concat([SURF], vis);
      if (window.GaiaEarthAmalgam && window.GaiaEarthAmalgam.merge) window.GaiaEarthAmalgam.merge(add);
      else B.state.gisPins = add;
    }).catch(() => { if (window.GaiaEarthAmalgam && window.GaiaEarthAmalgam.merge) window.GaiaEarthAmalgam.merge(GIS.concat([SURF])); else B.state.gisPins = GIS.concat([SURF]); });
    const moon = document.getElementById('sn-gis-moon');
    if (moon) moon.textContent = '☾ ' + Math.round((sm.lit || 0) * 100) + '% lit · sun shadow ' + ll(sm.sun.lat, sm.sun.lon);
  }

  function zoomGis(which) {
    const B = window.__GaiaOuroBase; if (!B || !B.state) return;
    const st = B.state;
    const obj = which && typeof which === 'object' ? which : null;
    const id = obj ? obj.id : which;
    const pin = obj && typeof obj.lat === 'number' ? obj : GIS.concat([SURF], st.gisPins || []).filter((g) => g.id && g.id.toLowerCase() === String(id).toLowerCase())[0];
    if (id === 'world' || id === 'outer' || id === 'history') { st.mercZoom = id === 'history' ? 1.35 : 1; st.mercCenterLon = 20; st.mercCenterY = 0.44; }
    else if (id === 'inner') { st.mercZoom = 8.6; st.mercCenterLon = -84.50; st.mercCenterY = B.latToMercNorm(42.726); }
    else if (pin) { st.mercZoom = Math.abs(pin.lat) > 80 ? 1.6 : 5.2; st.mercCenterLon = pin.lon; st.mercCenterY = B.latToMercNorm(pin.lat); }
    else { st.mercZoom = 2.15; st.mercCenterLon = 20; st.mercCenterY = 0.42; }
    if (window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.setMode) window.GaiaOuroborosHUD.setMode('dual');
  }
  const fly = zoomGis;

  function bar() {
    let el = document.getElementById('sn-gis-hud'); if (el) return el;
    el = document.createElement('div'); el.id = 'sn-gis-hud'; el.className = 'sn-box';
    el.style.cssText = 'margin:8px 0;border-color:#fde047';
    el.innerHTML = `<h3><span>⊞ GIS FACE · LAT/LON · moon+sun shadow</span><span class="sn-pill" id="sn-gis-cov">5 live · SYD south</span></h3>
      <div class="sn-kv">each gate is its own local · inner maps LAN⟂WAN · footPrint → reality · <a href="/inner">inner ↗</a></div>
      <div class="sn-kv" id="sn-gis-moon">☾ sun shadow overlay</div>
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">
        <button class="grx-vbtn" data-gis="world">🌍 world</button><button class="grx-vbtn" data-gis="history">THEN</button><button class="grx-vbtn" data-gis="inner">NOW campus</button><button class="grx-vbtn" data-gis="skellig">Skellig</button><button class="grx-vbtn" data-gis="ptolemy">Ptolemy</button><button class="grx-vbtn" data-gis="rapanui">Rapa Nui</button>
        <a class="grx-vbtn" href="/history">anchors ↗</a><a class="grx-vbtn" href="https://detroit.primals.eco/">Cash for Kids ↗</a><a class="grx-vbtn" href="https://tuebor.primals.eco/">buckler ↗</a>
      </div>`;
    el.addEventListener('click', (e) => { const b = e.target.closest('[data-gis]'); if (b) zoomGis(b.dataset.gis); });
    const host = document.getElementById('hud-ouroboros'); if (host) host.prepend(el); return el;
  }

  function boot() {
    if (document.documentElement.dataset.face !== 'human') document.documentElement.dataset.face = 'gis';
    const css = document.createElement('style');
    css.textContent = `html[data-face=gis] #sn-ygg,html[data-face=gis] #gaia-petal-mic{display:none!important}html[data-face=gis] #hud-ouroboros{display:block!important;position:relative;z-index:20}html[data-face=gis] #hud-stage{display:block!important;position:relative;z-index:30}html[data-face=gis] #ob-circle-cv,html[data-face=gis] #sn-pi-orbit,html[data-face=gis] #sn-solar,html[data-face=gis] #sn-polaris,html[data-face=gis] #sn-sky{display:block!important}html[data-face=gis] #ob-merc-cv{background:#02060e}html.gaia-klein-inverted[data-face=gis]{background:radial-gradient(ellipse at 50% 38%,#16324a,#02060e 72%)}html[data-fold=open] #hud-klein-split{display:grid;grid-template-columns:1fr 12px 1fr;min-height:72vh}html[data-fold=open] #hud-klein-fold{background:linear-gradient(180deg,#fde047,#4ade80 50%,#c084fc);box-shadow:0 0 16px #fde04799}html[data-fold=open] #hud-cis{min-width:0;padding-right:8px}html[data-fold=open] #hud-trans{min-width:0;padding-left:8px;background:#120818}html[data-fold=open] #hud-trans .klein-mirror{transform:scaleX(-1)}`;
    document.head.appendChild(css);
    if (!window.GaiaMercGlobe) {
      const g = document.createElement('script'); g.src = '/static/js/redox/mercator-globe.js?v=' + (window.GAIA_MESH_V || Date.now()); document.head.appendChild(g);
    }
    bar(); skyTick(); setInterval(skyTick, 8000);
    let pending = null;
    try { pending = JSON.parse(sessionStorage.getItem('gaiaGisPin') || 'null'); sessionStorage.removeItem('gaiaGisPin'); } catch (_) {}
    if (!pending && location.hash && location.hash !== '#mesh') pending = { id: location.hash.slice(1) };
    setTimeout(() => pending ? fly(pending) : zoomGis('inner'), 280);
    fetch('/api/gis/cloud', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      const cov = d.coverage || {}; const pill = document.getElementById('sn-gis-cov');
      if (pill) pill.textContent = `${cov.sphere_pct || 8.2}% live · NEXT ${cov.place_next || 'SYD'} · south ${cov.south_pct || 0}%`;
    }).catch(() => {});
    fetch('/api/corona', { cache: 'no-store' }).then((r) => r.json()).then((d) => { const moon = document.getElementById('sn-gis-moon'); if (moon && d.moon_phase) moon.textContent = `☾ ${d.moon_phase} ${d.moon_lit_pct || 0}% lit · sun shadow overlays the same lat/lon`; }).catch(() => {});
  }
  window.GaiaGisHud = { zoomGis, fly, skyTick, ll };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

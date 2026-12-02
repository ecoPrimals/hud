// redox/gis-vcad.js — footPrint Geoman tools on Dual Totality mercator. No LAN. (<100L)
(function () {
  if (window.GaiaVcad) return;
  const TOOLS = [['pin', '📌'], ['line', '╱'], ['poly', '⬡'], ['rect', '▭'], ['circle', '○'], ['edit', '✎'], ['drag', '✥'], ['del', '⌫'], ['undo', '↶'], ['snap', '⊞'], ['measure', '📐']];
  const SRC = ['OSM', 'FEMA', 'USGS', 'soils', 'parcels'];
  let tool = 'pin', snap = 1, srcOn = {}, hist = [], draft = [];
  function load() {
    try { return JSON.parse(localStorage.getItem('gaia.vcad') || '[]'); } catch (e) { return []; }
  }
  function save(s) { try { localStorage.setItem('gaia.vcad', JSON.stringify(s.slice(-80))); } catch (e) {} }
  function shapes() { const B = window.__GaiaOuroBase; if (!B || !B.state) return []; B.state.vcad = B.state.vcad || load(); return B.state.vcad; }
  function ll(ev, cv) {
    const B = window.__GaiaOuroBase; if (!B || !B.state || !cv) return null;
    const r = cv.getBoundingClientRect(), u = (ev.clientX - r.left) / r.width, v = (ev.clientY - r.top) / r.height;
    if (B.unprojectMercator) {
      const p = B.unprojectMercator(u, v); if (p && typeof p.lat === 'number') return p;
    }
    const lon = ((B.state.mercCenterLon || 0) + (u - 0.5) * (360 / (B.state.mercZoom || 1)) + 540) % 360 - 180;
    const merc = Math.max(0.02, Math.min(0.98, (B.state.mercCenterY || 0.5) + (v - 0.5) / (B.state.mercZoom || 1)));
    const lat = B.mercNormToLat ? B.mercNormToLat(merc) : (1 - merc) * 170 - 85;
    return { lat: lat, lon: lon };
  }
  function push(sh) { const s = shapes(); hist.push(s.slice()); s.push(sh); save(s); draft = []; }
  function bar() {
    let el = document.getElementById('sn-gis-vcad'); if (el) return el;
    el = document.createElement('div'); el.id = 'sn-gis-vcad';
    el.innerHTML = '<b>GIS VCAD · footPrint tools</b><span class="sn-pill">snap ' + (snap ? 'on' : 'off') + '</span>' +
      TOOLS.map(function (t) { return '<button class="grx-vbtn" data-vcad="' + t[0] + '">' + t[1] + ' ' + t[0] + '</button>'; }).join('') +
      SRC.map(function (n) { return '<button class="grx-vbtn" data-src="' + n + '">' + n + '</button>'; }).join('') +
      '<a class="grx-vbtn" href="https://footprint.primal.eco/">footPrint CAD ↗</a>';
    el.style.cssText = 'display:flex;flex-wrap:wrap;gap:5px;align-items:center;margin:6px 0;padding:6px 8px;border:1px solid #fde047;background:#071018cc;color:#e6d7c3;font:11px/1.3 ui-monospace,monospace';
    el.addEventListener('click', function (e) {
      const b = e.target.closest('[data-vcad],[data-src]'); if (!b) return;
      if (b.dataset.src) { srcOn[b.dataset.src] = !srcOn[b.dataset.src]; b.classList.toggle('on', srcOn[b.dataset.src]); return; }
      const t = b.dataset.vcad;
      if (t === 'undo') { const s = shapes(); const prev = hist.pop(); if (prev) { s.length = 0; prev.forEach(function (x) { s.push(x); }); save(s); } return; }
      if (t === 'snap') { snap = snap ? 0 : 1; bar().querySelector('.sn-pill').textContent = 'snap ' + (snap ? 'on' : 'off'); return; }
      tool = t; draft = [];
      el.querySelectorAll('[data-vcad]').forEach(function (x) { x.classList.toggle('on', x.dataset.vcad === tool); });
    });
    const host = document.getElementById('sn-gis-hud') || document.getElementById('hud-ouroboros');
    if (host) host.appendChild(el); else document.body.appendChild(el);
    return el;
  }
  function paint(ctx, rect) {
    const B = window.__GaiaOuroBase; if (!ctx || !rect || !B || !B.projectMercator) return;
    shapes().forEach(function (sh) {
      const pts = (sh.pts || []).map(function (p) { return B.projectMercator(p.lat, p.lon, rect); }).filter(Boolean);
      if (!pts.length) return;
      ctx.beginPath(); ctx.strokeStyle = '#fde047'; ctx.fillStyle = 'rgba(253,224,71,0.18)'; ctx.lineWidth = 1.6;
      if (sh.kind === 'pin') { ctx.arc(pts[0].x, pts[0].y, 5, 0, Math.PI * 2); ctx.fill(); }
      else { pts.forEach(function (p, i) { if (i === 0) ctx.moveTo(p.x, p.y); else ctx.lineTo(p.x, p.y); }); if (sh.kind === 'poly' || sh.kind === 'rect' || sh.kind === 'circle') ctx.closePath(); ctx.stroke(); if (sh.kind !== 'line') ctx.fill(); }
    });
    const srcs = Object.keys(srcOn).filter(function (k) { return srcOn[k]; });
    if (srcs.length) { ctx.fillStyle = '#86efac'; ctx.font = '10px ui-monospace,monospace'; ctx.fillText('layers ' + srcs.join(' · ') + ' · WLAN private', rect.x + 8, rect.y + rect.h - 8); }
  }
  function boot() {
    ['cad-osint.js', 'planet-water.js', 'tetra-knn.js', 'rustscript-suck.js', 'street-town.js', 'hud-head.js', 'peace-trefoil.v7.js', 'aperture-shannon.js', 'core-wheel.js', 'reagent-mise.js', 'io-bus.js'].forEach(function (n) {
      if (document.querySelector('script[src*="' + n + '"]')) return;
      const s = document.createElement('script'); s.src = '/static/js/redox/' + n + '?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(s);
    });
    bar();
    document.addEventListener('pointerdown', function (ev) {
      const cv = document.getElementById('ob-merc-cv'); if (!cv || !cv.contains(ev.target)) return;
      if (tool === 'undo' || tool === 'snap' || tool === 'measure') return;
      const p = ll(ev, cv); if (!p) return;
      if (snap) { p.lat = Math.round(p.lat * 20) / 20; p.lon = Math.round(p.lon * 20) / 20; }
      if (tool === 'del') {
        const s = shapes(); const i = s.length - 1; if (i >= 0) { hist.push(s.slice()); s.pop(); save(s); } return;
      }
      if (tool === 'pin') { push({ kind: 'pin', pts: [p] }); return; }
      if (tool === 'measure' && draft.length) {
        const a = draft[0], R = 6371, dlat = (p.lat - a.lat) * Math.PI / 180, dlon = (p.lon - a.lon) * Math.PI / 180;
        const h = Math.sin(dlat / 2) ** 2 + Math.cos(a.lat * Math.PI / 180) * Math.cos(p.lat * Math.PI / 180) * Math.sin(dlon / 2) ** 2;
        const km = 2 * R * Math.asin(Math.min(1, Math.sqrt(h)));
        const pill = bar().querySelector('.sn-pill'); if (pill) pill.textContent = km.toFixed(1) + ' km';
        draft = [p]; return;
      }
      draft.push(p);
      if (tool === 'line' && draft.length >= 2) { push({ kind: 'line', pts: draft.slice() }); }
      if (tool === 'poly' && draft.length >= 3 && ev.shiftKey) { push({ kind: 'poly', pts: draft.slice() }); }
      if ((tool === 'rect' || tool === 'circle') && draft.length >= 2) { push({ kind: tool, pts: draft.slice(0, 2) }); }
    }, true);
  }
  window.GaiaVcad = { paint: paint, boot: boot, tool: function () { return tool; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

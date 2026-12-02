// redox/protist-mesh.js — Enmesh footPrint + tideGlass + WAN/WLAN on NOAA GIS. Never iframe. (<100L)
(function () {
  if (window.GaiaProtistMesh) return;
  let mesh = null;
  function pinsOf(m) {
    const out = [];
    ((m.footprint && m.footprint.prints) || []).forEach(function (p) { if (typeof p.lat === 'number') out.push({ id: p.id, lat: p.lat, lon: p.lon, col: p.kind === 'outer' ? '#fde047' : p.kind === 'watering' ? '#22d3ee' : '#38bdf8', href: p.href, zoom: p.zoom }); });
    (((m.locals && m.locals.gates) || []).concat((m.locals && m.locals.known) || [])).forEach(function (g) {
      if (g.painted === false || typeof g.lat !== 'number') return;
      out.push({ id: g.id, lat: g.lat, lon: g.lon, col: g.ring === 'wan' ? '#fde047' : '#38bdf8', href: '/inner', zoom: g.zoom });
    });
    ((m.tideglass && m.tideglass.pins) || []).forEach(function (p) { out.push({ id: p.id, lat: p.lat, lon: p.lon, col: '#c084fc', href: p.href }); });
    ((m.footprint && m.footprint.anchors) || []).forEach(function (p) { if (typeof p.lat === 'number') out.push({ id: p.id, lat: p.lat, lon: p.lon, col: p.kind === 'written' ? '#d4a574' : '#4ade80', href: p.href }); });
    return out;
  }
  function paintMerc(ctx, rect, project) {
    if (!mesh || !project) return false;
    const prints = (mesh.footprint && mesh.footprint.prints) || [];
    prints.forEach(function (p) {
      if (!p.ring) return;
      ctx.beginPath();
      p.ring.forEach(function (ll, i) {
        const q = project(ll[0], ll[1], rect);
        if (i === 0) ctx.moveTo(q.x, q.y); else ctx.lineTo(q.x, q.y);
      });
      ctx.closePath();
      ctx.fillStyle = 'rgba(56,189,248,0.22)'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.4;
      ctx.fill(); ctx.stroke();
    });
    return true;
  }
  function mount(el) {
    if (!el || !mesh) return;
    const src = ((mesh.footprint && mesh.footprint.sources) || []).map(function (s) { return '<span class="sn-pill">' + s.name + '</span>'; }).join('');
    const mods = ((mesh.tideglass && mesh.tideglass.modules) || []).map(function (s) { return '<span class="sn-pill">' + s.label + '</span>'; }).join('');
    el.innerHTML = '<div class="sn-box" style="border-color:#38bdf8"><h3><span>⬡ SHARED SYSTEM · land-sign · gene-sign · WLAN private</span><span class="sn-pill">gossip · never iframe</span></h3>\
      <div class="sn-kv">each gate is its own local. inner maps LAN (private) ⟂ WAN. footPrint maps those locals onto reality. WLAN stays off the public map.</div>\
      <div class="sn-kv"><b style="color:#38bdf8">INNER</b> <a class="grx-vbtn" href="/inner">museum inner ↗</a> <b style="color:#fde047">OUTER</b> <a class="grx-vbtn" href="/outer">museum outer ↗</a> ' + src + '</div>\
      <div class="sn-kv"><b style="color:#c084fc">tideGlass SIGN</b> ' + mods + ' <a class="grx-vbtn" href="https://tideglass.primals.eco/" target="_blank" rel="noopener">tideGlass ↗</a></div>\
      <div class="sn-kv" style="color:#94a3b8">WLAN · chromatic GIS · wifi radar · vis=lan · not painted</div></div>';
  }
  function apply(m) {
    mesh = m;
    const amalgam = window.GaiaEarthAmalgam;
    if (amalgam && amalgam.merge) amalgam.merge(pinsOf(m));
    const B = window.__GaiaOuroBase;
    if (B && B.state && window.GaiaOuroborosHUD && window.GaiaOuroborosHUD.kick) window.GaiaOuroborosHUD.kick();
  }
  function boot() {
    fetch('/api/gis/mesh', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(apply).catch(function () {});
    fetch('/api/history', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (h) {
      const extra = ((h.then || []).concat(h.now || [])).filter(function (p) { return typeof p.lat === 'number'; }).map(function (p) {
        return { id: p.id, lat: p.lat, lon: p.lon, col: p.layer === 'then' ? '#d4a574' : '#4ade80', href: p.href };
      });
      const amalgam = window.GaiaEarthAmalgam;
      if (amalgam && amalgam.merge && extra.length) amalgam.merge(extra);
    }).catch(function () {});
    fetch('/api/museum', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (m) {
      const extra = (m.bestiary || []).filter(function (b) { return typeof b.lat === 'number'; }).map(function (b) {
        const col = b.kingdom === 'springs' ? '#fbbf24' : b.kingdom === 'gorilla' ? '#86efac' : b.kingdom === 'stand' ? '#d4a574' : b.kingdom === 'amoeba' ? '#c084fc' : '#4ade80';
        return { id: b.id, lat: b.lat, lon: b.lon, col: col, href: b.walk || b.href };
      });
      const amalgam = window.GaiaEarthAmalgam;
      if (amalgam && amalgam.merge && extra.length) amalgam.merge(extra);
    }).catch(function () {});
  }
  window.GaiaProtistMesh = { paintMerc, mount, pins: function () { return mesh ? pinsOf(mesh) : []; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

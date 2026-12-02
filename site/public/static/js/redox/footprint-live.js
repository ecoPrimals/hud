// redox/footprint-live.js — eastGate footPrint GIS + Reborn public towns. WLAN private. No Lo-Fi. (<100L)
(function () {
  if (window.GaiaFootLive) return;
  let mesh = { prints: [], anchors: [] }, towns = [];
  function pub(p) {
    if (!p || typeof p.lat !== 'number' || typeof p.lon !== 'number') return false;
    if (p.vis === 'lan' || p.painted === false && p.kind === 'lan') return false;
    return true;
  }
  function drink() {
    Promise.all([
      fetch('/api/gis/mesh', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; })
    ]).then(function (pair) {
      const fp = (pair[0].footprint) || {};
      mesh.prints = (fp.prints || []).filter(pub);
      mesh.anchors = (fp.anchors || []).filter(pub);
      towns = [];
      const pins = mesh.prints.concat(mesh.anchors).map(function (p) {
        return { id: p.id || p.label, lat: p.lat, lon: p.lon, col: p.kind === 'outer' ? '#86efac' : '#fde047', href: p.href, kind: p.kind || 'foot' };
      });
      if (window.GaiaEarthAmalgam && window.GaiaEarthAmalgam.merge) window.GaiaEarthAmalgam.merge(pins);
    });
  }
  function zone(t, rect) {
    if (typeof t.zx !== 'number' || typeof t.zy !== 'number') return null;
    return { x: rect.x + ((t.zx - 10) / 20) * rect.w, y: rect.y + (1 - (t.zy - 25) / 20) * rect.h, t: t };
  }
  function paintIndex(ctx, rect) {
    if (!ctx || !rect || !towns.length) return;
    const dots = towns.map(function (t) { return zone(t, rect); }).filter(Boolean);
    ctx.save(); ctx.font = 'bold 9px ui-monospace,monospace';
    if (dots.length >= 2) {
      ctx.beginPath(); ctx.moveTo(dots[0].x, dots[0].y);
      for (let i = 1; i < dots.length; i++) ctx.lineTo(dots[i].x, dots[i].y);
      ctx.strokeStyle = '#fde047cc'; ctx.setLineDash([4, 3]); ctx.lineWidth = 1.4; ctx.stroke(); ctx.setLineDash([]);
    }
    dots.forEach(function (d) {
      ctx.beginPath(); ctx.arc(d.x, d.y, 5, 0, Math.PI * 2); ctx.fillStyle = '#fde047'; ctx.fill();
      ctx.fillStyle = '#fde047'; ctx.fillText(d.t.name, d.x + 7, d.y - 2);
    });
    const zero = towns.filter(function (t) { return t.role === 'mark-zero'; })[0];
    if (zero) {
      ctx.fillStyle = '#e2e8f0';
      ctx.fillText('Rebirth = mark zero · sky clock · zone waits', rect.x + 8, rect.y + rect.h - 10);
    }
    ctx.restore();
  }
  function boot() {
    drink(); setInterval(drink, 4000);
  }
  window.GaiaFootLive = { drink, paintIndex, boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

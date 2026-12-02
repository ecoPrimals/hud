// redox/mercator-globe.js — LOCAL: Sun·Moon·Hubble. Planets live on actual AU (solar-orbits). (<100L)
(function () {
  if (window.GaiaMercGlobe) return;
  const D = Math.PI / 180, INC = Math.sin(23.44 * D), τ = Math.PI * 2;
  function wrap(lon) { return ((lon + 540) % 360) - 180; }
  function pos(a, ang) { return { x: a * Math.sin(ang), y: -a * Math.cos(ang) * INC, z: a * Math.cos(ang) }; }
  function sunLight(ctx, cx, cy, R, sm) {
    if (!sm || !sm.sun) return;
    const G = window.__GaiaOuroBase && window.__GaiaOuroBase.projectGlobe;
    const p = G && G(sm.sun.lat, sm.sun.lon, cx, cy, R);
    const x = p ? p.x : cx + R * 0.62, y = p ? p.y : cy - R * 0.08;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, τ); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, R * 0.03, x, y, R * 1.2);
    g.addColorStop(0, 'rgba(253,224,71,0.34)'); g.addColorStop(0.22, 'rgba(253,224,71,0.10)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - R, cy - R, R * 2, R * 2); ctx.restore();
  }
  function luna(ctx, cx, cy, a, lon0, state, back) {
    const b = (state.skyBodies || []).filter(function (s) { return s.id === 'Luna'; })[0];
    const p = pos(a, wrap((b ? b.lon : 0) - lon0) * D);
    if (back ? p.z > 0 : p.z <= 0) return;
    ctx.globalAlpha = p.z < 0 ? 0.45 : 1;
    ctx.beginPath(); ctx.arc(cx + p.x, cy + p.y, 4, 0, τ); ctx.fillStyle = '#93c5fd'; ctx.fill();
    ctx.font = 'bold 8px ui-monospace, monospace'; ctx.fillStyle = '#93c5fd';
    ctx.fillText('Luna', cx + p.x + 6, cy + p.y - 2); ctx.globalAlpha = 1;
  }
  function tri(ctx, G, sm, cx, cy, R) {
    if (!G || !sm || !sm.sun) return;
    const orb = Date.now() / 1000 / (95 * 60);
    const hub = { lat: 28.47 * Math.sin(orb * τ), lon: wrap(orb * 360) };
    const moon = sm.moon || { lat: 0, lon: 0 };
    const pts = [G(sm.sun.lat, sm.sun.lon, cx, cy, R), G(moon.lat, moon.lon, cx, cy, R), G(hub.lat, hub.lon, cx, cy, R)].filter(Boolean);
    if (pts.length < 3) return;
    ctx.beginPath(); ctx.moveTo(pts[0].x, pts[0].y); ctx.lineTo(pts[1].x, pts[1].y); ctx.lineTo(pts[2].x, pts[2].y); ctx.closePath();
    ctx.strokeStyle = '#fde047cc'; ctx.lineWidth = 1.6; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#c084fc'; ctx.beginPath(); ctx.arc(pts[2].x, pts[2].y, 5, 0, τ); ctx.fill();
    ctx.font = 'bold 8px ui-monospace,monospace'; ctx.fillText('Hubble', pts[2].x + 6, pts[2].y - 2);
  }
  function paintWorld(ctx, cx, cy, R, sm, state) {
    if (!ctx || !state) return;
    const globeLon = state.mercCenterLon || 0, outerLon = (state.outerLon == null) ? globeLon : state.outerLon;
    const globeR = R * 0.92, lunaA = globeR * 1.05;
    if (window.GaiaNestLayers) window.GaiaNestLayers.paint(ctx, cx, cy, globeR);
    if (window.GaiaPlates && window.GaiaPlates.paintGlobe) window.GaiaPlates.paintGlobe(ctx, cx, cy, globeR, state);
    if (window.GaiaRib) window.GaiaRib.paint(ctx, cx, cy, globeR, state);
    if (state.plateLayer === 'kenshi') state.plateLayer = '';
    sunLight(ctx, cx, cy, globeR, sm);
    if (window.GaiaTidal) {
      window.GaiaTidal.luna(ctx, cx, cy, lunaA, outerLon, state, true, sm);
      window.GaiaTidal.luna(ctx, cx, cy, lunaA, outerLon, state, false, sm);
    } else {
      luna(ctx, cx, cy, lunaA, outerLon, state, true);
      luna(ctx, cx, cy, lunaA, outerLon, state, false);
    }
    if (window.GaiaSolar) window.GaiaSolar.paint(ctx, cx, cy, R, sm, state);
    if (window.GaiaZodiac) window.GaiaZodiac.paint(ctx, cx, cy, R, sm, state);
    const G = window.__GaiaOuroBase && window.__GaiaOuroBase.projectGlobe;
    (state.gisPins || []).forEach(function (g) {
      const p = G && G(g.lat, g.lon, cx, cy, globeR); if (!p) return;
      ctx.beginPath(); ctx.arc(p.x, p.y, g.id === 'SURFACE' || g.you ? 5 : 3.4, 0, τ);
      ctx.fillStyle = g.col || '#67e8f9'; ctx.fill();
      ctx.font = 'bold 8px ui-monospace, monospace'; ctx.fillStyle = g.col || '#67e8f9';
      ctx.fillText(g.id, p.x + 6, p.y - 2);
    });
    tri(ctx, G, sm, cx, cy, globeR);
    if (window.GaiaTetraKnn) window.GaiaTetraKnn.paintGlobe(ctx, cx, cy, globeR);
    if (window.GaiaPlanetWater) window.GaiaPlanetWater.paintGlobe(ctx, cx, cy, globeR);
  }
  function paint(ctx, rect) {
    if (!ctx || !rect) return;
    ctx.font = 'bold 8px ui-monospace, monospace'; ctx.fillStyle = '#4ade80';
    ctx.fillText('INDEX · Mercator · rhumb=straight · scale 1/cos φ · poles clipped', rect.x + 6, rect.y + 12);
    if (window.GaiaRib && window.__GaiaOuroBase) window.GaiaRib.paintMerc(ctx, rect, window.__GaiaOuroBase.state);
    if (window.GaiaTetraKnn) window.GaiaTetraKnn.paintMerc(ctx, rect);
    if (window.GaiaPlanetWater) window.GaiaPlanetWater.paintMerc(ctx, rect);
  }
  window.GaiaMercGlobe = { paint, paintWorld };
})();

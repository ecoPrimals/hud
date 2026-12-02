// redox/jovian-kenshi.js — ASTRAL cage. Kenshi is a moon of Jupiter. Public periods. No Lo-Fi. (<100L)
(function () {
  if (window.GaiaJovian) return;
  const τ = Math.PI * 2, TILT = 0.36;
  const MOON = [[0.12, 1.8, 'Io'], [0.18, 3.6, 'Europa'], [0.24, 7.2, 'Ganymede'], [0.36, 16.7, 'Callisto']];
  const STARS = [];
  for (let i = 0; i < 180; i++) STARS.push([(i * 97 % 1000) / 1000, (i * 57 % 1000) / 1000, 0.2 + (i % 6) * 0.08]);
  function paint(ctx, cx, cy, R, state) {
    if (!ctx || !state || state.plateLayer !== 'kenshi') return;
    const w = ctx.canvas.width, h = ctx.canvas.height;
    STARS.forEach(function (s) {
      ctx.fillStyle = 'rgba(230,224,212,' + s[2] + ')';
      ctx.fillRect(s[0] * w, s[1] * h, 1.6, 1.6);
    });
    if (state.jovianRot == null) state.jovianRot = 0;
    if (!state.ribLock) state.jovianRot += 0.006;
    const rot = state.jovianRot, sunRx = R * 3.2, planetRx = R * 2.2;
    function path(rx, stroke) {
      ctx.beginPath(); ctx.ellipse(cx, cy, rx, rx * TILT, 0, 0, τ);
      ctx.strokeStyle = stroke; ctx.lineWidth = 1.4; ctx.stroke();
    }
    function onPath(ang, rx, rad, fill, label) {
      const bx = cx + Math.cos(ang) * rx, by = cy + Math.sin(ang) * rx * TILT;
      ctx.beginPath(); ctx.arc(bx, by, rad, 0, τ); ctx.fillStyle = fill; ctx.fill();
      ctx.font = 'bold 11px Georgia,serif'; ctx.fillStyle = '#e6d7c3';
      ctx.fillText(label, bx + rad + 4, by - rad);
    }
    path(sunRx, 'rgba(255,244,194,0.7)');
    path(planetRx, 'rgba(196,164,116,0.8)');
    [R * 1.35, R * 1.85, R * 2.55, R * 3.55].forEach(function (rx) { path(rx, 'rgba(230,224,212,0.28)'); });
    const sunAng = rot + Math.PI, earthAng = rot * 0.35 - 1.1;
    onPath(sunAng, sunRx, 11, '#fff4c2', 'day sun');
    onPath(rot, sunRx, 5, '#e4d2ff', 'night sun');
    const ex = cx + Math.cos(earthAng) * planetRx, ey = cy + Math.sin(earthAng) * planetRx * TILT;
    const illum = (1 - Math.cos(earthAng - sunAng)) / 2;
    ctx.save(); ctx.beginPath(); ctx.arc(ex, ey, 16, 0, τ); ctx.fillStyle = '#141c28'; ctx.fill(); ctx.clip();
    ctx.beginPath(); ctx.arc(ex + Math.cos(sunAng) * (1 - illum) * 22, ey + Math.sin(sunAng) * (1 - illum) * 22 * TILT, 16, 0, τ);
    ctx.fillStyle = '#c5d4cf'; ctx.fill(); ctx.restore();
    ctx.fillStyle = '#e6d7c3'; ctx.font = '14px Georgia,serif'; ctx.fillText('Jupiter', ex + 20, ey - 16);
    MOON.forEach(function (m) { onPath(rot * (16.7 / m[1]), R * (m[0] / 0.12) * 1.15, 4, '#d7e4ff', m[2]); });
    ctx.strokeStyle = '#c4a574'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, R, 0, τ); ctx.stroke();
    ctx.fillStyle = '#f2d48a'; ctx.font = 'bold 13px Georgia,serif'; ctx.textAlign = 'center';
    ctx.fillText('N', cx, cy - R - 8); ctx.textAlign = 'start';
    ctx.fillStyle = '#e6d7c3'; ctx.fillText('Kenshi', cx + R + 6, cy + 4);
    ctx.fillStyle = '#9bb7c9'; ctx.font = '12px Georgia,serif';
    ctx.fillText('A moon of Jupiter. The large body is Jupiter. Which of the four is open.', 10, h - 28);
    ctx.fillText('Io about 1.8 days · Europa 3.6 · Ganymede 7.2 · Callisto 16.7. Earth days.', 10, h - 12);
  }
  window.GaiaJovian = { paint: paint, moons: MOON };
})();

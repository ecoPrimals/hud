// redox/mouth-pair.js — π-body triad: IN · UP · THROUGH. Three HUDs, one image. Never iframe. (<100L)
(function () {
  if (window.GaiaMouthPair) return;
  const TRI = [
    { id: 'in', n: 1, p: 'odd', face: 'IN', host: 'hud.primals.eco', path: '/senses', gaze: 'IN', optic: 'microscope', mark: '🔬' },
    { id: 'up', n: 2, p: 'even', face: 'OUT', host: 'primal.eco', path: '/', gaze: 'UP', optic: 'telescope', mark: '🔭' },
    { id: 'through', n: 3, p: 'odd', face: 'IN', host: 'hud.nestgate.io', path: '/', gaze: 'THROUGH', optic: 'tube', mark: '⬆' }
  ];
  function host() { return (location.hostname || '').replace(/^www\./, '').toLowerCase(); }
  function who() {
    const h = host();
    if (h === 'primal.eco' || h.endsWith('.primal.eco')) return 'up';
    if (h.endsWith('nestgate.io')) return 'through';
    return 'in';
  }
  function href(t) { return 'https://' + t.host + t.path; }
  function paint(live) {
    const me = who();
    const verts = TRI.map(function (t, i) {
      const on = t.id === me, ok = live[t.id];
      const xy = [{ x: 90, y: 118 }, { x: 160, y: 28 }, { x: 230, y: 118 }][i];
      return { t: t, on: on, ok: ok, x: xy.x, y: xy.y };
    });
    const dots = verts.map(function (v) {
      return '<a href="' + href(v.t) + '" rel="noopener"><circle cx="' + v.x + '" cy="' + v.y + '" r="' + (v.on ? 11 : 8) + '" fill="' + (v.ok ? '#4ade80' : '#64748b') + '" stroke="#fde047" stroke-width="' + (v.on ? 2 : 1) + '"/>'
        + '<text x="' + v.x + '" y="' + (v.y - 14) + '" text-anchor="middle" fill="#fde047" font-size="9" font-family="monospace">' + v.t.n + ' ' + v.t.mark + ' ' + v.t.gaze + '</text></a>';
    }).join('');
    const links = TRI.map(function (t) {
      const on = t.id === me, ok = live[t.id];
      return '<a href="' + href(t) + '" rel="noopener"' + (on ? ' aria-current="page"' : '') + '>' + t.n + ' ' + t.mark + ' ' + t.gaze + ' ' + t.face + (ok ? ' ●' : ' ○') + '</a>';
    }).join(' · ');
    return '<b>π-body</b> <span>you are ' + me.toUpperCase() + '</span>'
      + '<svg viewBox="0 0 320 150" width="160" height="72" aria-hidden="true"><polygon points="90,118 160,28 230,118" fill="#4ade8014" stroke="#4ade80" stroke-width="1.4"/>' + dots + '</svg>'
      + '<span>' + links + '</span>'
      + '<span class="sn-kv">even OUT · odd IN · gossip ↗ never iframe</span>';
  }
  const css = document.createElement('style');
  css.textContent = '#sn-mouth-pair{position:sticky;top:0;z-index:80;display:flex;gap:10px;flex-wrap:wrap;align-items:center;padding:6px 12px;font:12px/1.4 ui-monospace,monospace;background:#02060ecc;border-bottom:1px solid #fde04766;color:#e2e8f0}#sn-mouth-pair a{color:#fde047}#sn-mouth-pair b{color:#4ade80}#sn-mouth-pair svg{flex:0 0 auto}';
  document.head.appendChild(css);
  const el = document.createElement('div');
  el.id = 'sn-mouth-pair';
  el.setAttribute('role', 'navigation');
  el.innerHTML = paint({ in: false, up: false, through: false });
  function boot() { if (!document.getElementById('sn-mouth-pair') && document.body) document.body.prepend(el); }
  if (document.body) boot(); else document.addEventListener('DOMContentLoaded', boot);
  Promise.all(TRI.map(function (t) {
    return fetch('https://' + t.host + '/api/heart', { cache: 'no-store' }).then(function (r) { return r.ok; }).catch(function () { return false; });
  })).then(function (oks) {
    const live = { in: oks[0], up: oks[1], through: oks[2] };
    el.innerHTML = paint(live);
    document.documentElement.dataset.pi = who();
  });
  window.GaiaMouthPair = { kind: who(), triad: TRI, who: who };
})();

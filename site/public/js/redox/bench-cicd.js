// redox/bench-cicd.js — CI = benchScale experiment lab. CD = agentReagents mise en place. L/S apertures. (<100L)
(function () {
  if (window.GaiaBenchCI && window.GaiaBenchCI.v >= 2) return;
  const path = (location.pathname || '').toLowerCase();
  if (!/bench|scale|reagent|agentreag/.test(path) && !/^bench|^reagent/.test(location.hostname || '')) return;
  const cd = /reagent/.test(path);
  function proto() {
    const n = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    return (n && n.nextHopProtocol) ? n.nextHopProtocol : ((location.protocol || 'https:') + ((navigator.connection && navigator.connection.effectiveType) || ''));
  }
  function sample() {
    const m = (window.GaiaAperture && window.GaiaAperture.measure) ? window.GaiaAperture.measure() : { W: innerWidth, H: innerHeight, HP: 0, HNP: 0, S: 0, dpr: devicePixelRatio || 1, touch: navigator.maxTouchPoints || 0, small: innerWidth < 720 };
    return { eye: m.small ? 'S' : 'L', W: String(m.W), H: String(m.H), dpr: String(m.dpr), touch: String(m.touch), hp: String(+m.HP.toFixed(2)), hnp: String(+m.HNP.toFixed(2)), s: String(+m.S.toFixed(3)), proto: proto(), path: location.pathname, kind: cd ? 'agentReagents' : 'benchScale' };
  }
  function paint(j, posted) {
    let box = document.getElementById('ap-ci');
    if (!box) {
      box = document.createElement('section'); box.id = 'ap-ci';
      const host = document.getElementById('ap-lab') || document.querySelector('main.sn-wrap') || document.body;
      host.appendChild(box);
    }
    const o = (j && j.origin) || {};
    const rows = ((j && j.samples) || []).slice(0, 8).map(function (s) {
      return '<span class="pill">' + (s.kind === 'agentReagents' ? 'CD' : 'CI') + ' ' + s.eye + ' ' + s.W + '×' + s.H + ' ' + (s.proto || '') + '</span>';
    }).join('');
    box.innerHTML = '<h3>' + (cd ? 'CD · agentReagents · chemicals staged' : 'CI · benchScale · experiment lab') + '</h3>' +
      '<p>Not a device class. Both mouths run on LARGE desk and SMALL phone. Nested phone in the HUD is the small aperture touchscreen.</p>' +
      '<div class="row"><span class="pill">CI lab ' + ((j && j.ci) || 0) + '</span><span class="pill">CD mise ' + ((j && j.cd) || 0) + '</span>' +
      '<span class="pill">LARGE ' + ((j && j.ap_large) || 0) + '</span><span class="pill">SMALL ' + ((j && j.ap_small) || 0) + '</span>' +
      '<span class="pill">loop ' + (o.loop8095 ? 'up' : 'down') + '</span><span class="pill">TLS v4 ' + (o.tls4 ? 'up' : 'down') + '</span><span class="pill">TLS v6 ' + (o.tls6 ? 'up' : 'down') + '</span>' +
      '<span class="pill">' + proto() + '</span><span class="pill">' + (posted ? 'posted' : '…') + '</span></div><div class="row">' + rows + '</div>';
  }
  function tick() {
    const body = JSON.stringify(sample());
    fetch('/api/bench', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: body, cache: 'no-store' })
      .then(function (r) { return r.json(); }).then(function (j) { paint(j, true); })
      .catch(function () { fetch('/api/bench', { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (j) { paint(j, false); }).catch(function () { paint({}, false); }); });
  }
  if (!window.GaiaAperturePair && !document.querySelector('script[src*="aperture-pair.js"]')) {
    const p = document.createElement('script'); p.src = '/static/js/redox/aperture-pair.js?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(p);
  }
  window.GaiaBenchCI = { tick: tick, v: 2 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', tick); else tick();
  setInterval(tick, 8000);
})();

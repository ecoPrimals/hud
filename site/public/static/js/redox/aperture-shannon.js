// redox/aperture-shannon.js — P=this W×H · NP=info inside. L=desk large FOV · S=phone small (nested touch). (<100L)
(function () {
  if (window.GaiaAperture && window.GaiaAperture.v >= 3) return;
  const PI = Math.PI;
  const CSS = `html,body{height:100dvh;max-width:100vw;overflow-x:hidden}
:root{--ap-rail:40px;--rail:var(--ap-rail);--rail-l:var(--ap-rail);--rail-t:var(--ap-rail);--rail-r:var(--ap-rail);--rail-b:var(--ap-rail)}
html[data-ap=S] .sn-left,html[data-ap=S] .sn-right,html[data-ap=S] .sn-horizon,html[data-ap=S] .sn-angle,html[data-ap=S] .sn-obtuse,html[data-ap=S] .sn-ne,html[data-ap=S] .sn-sw{display:none!important}
html[data-ap=S] .sn-wrap,html[data-ap=S] .grx-shell{margin:0!important;padding:8px 8px 56px!important;min-height:100dvh;width:100%!important;max-width:100vw;border-radius:0}
html[data-ap=S] .sn-top{position:sticky;padding:6px 8px;min-height:0}html[data-ap=S] .sn-bottom{height:auto;padding:6px 8px}
html[data-ap=S] .sn-top .sn-links{max-height:22vh;overflow:auto}
html[data-ap=S] #hud-one,html[data-ap=S] #hud-stage{width:100%!important;max-width:100vw!important}
html[data-ap=S] #ap-phone,html[data-ap=S] #sn-aperture,html[data-lab] #ap-phone,html[data-ratio=peace] #sn-aperture{display:none!important}
html[data-lab] .sn-left,html[data-lab] .sn-right,html[data-lab] .sn-horizon,html[data-lab] .sn-angle,html[data-lab] .sn-obtuse,html[data-lab] .sn-ne,html[data-lab] .sn-sw,html[data-lab] .sn-bottom,html[data-lab] #hud-tabs,html[data-lab] #sn-self-sort{display:none!important}
html[data-lab] .sn-wrap,html[data-lab] .ap-lab-host{margin:0 auto!important;padding:12px 16px 24px!important;max-width:920px}
#sn-aperture{position:fixed;left:50%;top:auto;bottom:8px;transform:translateX(-50%);z-index:160;padding:.15rem .5rem;border-radius:8px;background:#071018ee;border:1px solid #fde047;color:#fde047;font:10px/1.3 ui-monospace,monospace;pointer-events:none;white-space:nowrap}
#ap-phone{position:fixed;right:max(12px,var(--rail-r));bottom:max(12px,var(--rail-b));z-index:55;width:min(168px,16vw);aspect-ratio:9/19.5;border-radius:22px;border:3px solid #64748b;background:#02060e;box-shadow:0 8px 22px #000c,0 0 0 1px #fde04766;overflow:hidden}
#ap-phone iframe{width:100%;height:100%;border:0;background:#02060e}#ap-phone em{position:absolute;top:5px;left:0;right:0;text-align:center;font:9px/1 ui-monospace,monospace;color:#fde047;pointer-events:none;z-index:2}
#ap-lab{margin:8px 0;padding:12px;border:1px solid #4ade80;border-radius:12px;background:#071018;color:#e6d7c3}
#ap-lab b{color:#4ade80}#ap-lab .row{display:flex;flex-wrap:wrap;gap:8px;margin:.4rem 0}#ap-lab .pill{padding:.25rem .5rem;border:1px solid #fde047;border-radius:8px}
#ap-lab canvas{width:100%;height:88px;background:#02060e;border-radius:8px}`;
  function h2(p) { return (p > 0 && p < 1) ? -p * Math.log2(p) : 0; }
  function measure() {
    const vv = window.visualViewport;
    const W = Math.max(1, Math.round((vv && vv.width) || window.innerWidth || 1));
    const H = Math.max(1, Math.round((vv && vv.height) || window.innerHeight || 1));
    const A = W * H, HP = Math.log2(A);
    const txt = ((document.body && document.body.innerText) || '').replace(/\s+/g, ' ').trim();
    const I = Math.max(1, txt.length), HNP = Math.log2(I);
    const tot = HP + HNP, pP = HP / tot, pNP = HNP / tot;
    const short = Math.min(W, H), rail = Math.max(26, Math.min(48, Math.round(short / PI)));
    const small = W < 720 || (H > W * 1.08 && W < 980);
    return { W: W, H: H, A: A, HP: HP, HNP: HNP, SP: h2(pP), SNP: h2(pNP), S: h2(pP) + h2(pNP), pP: pP, pNP: pNP, rail: rail, small: small, dpr: window.devicePixelRatio || 1, touch: navigator.maxTouchPoints || 0 };
  }
  function apply(m) {
    const r = document.documentElement;
    r.style.setProperty('--ap-rail', m.rail + 'px');
    r.style.setProperty('--phi', '1.6180339887');
    r.style.setProperty('--ap-w', m.W + 'px');
    r.style.setProperty('--ap-h', m.H + 'px');
    r.style.setProperty('--fov-cy', '38.2%');
    r.dataset.ap = m.small ? 'S' : 'L';
    r.dataset.hp = m.HP.toFixed(2); r.dataset.hnp = m.HNP.toFixed(2);
    const path = (location.pathname || '').toLowerCase();
    if (/bench|scale/.test(path) && !/reagent/.test(path)) r.dataset.lab = 'ci';
    else if (/reagent/.test(path)) r.dataset.lab = 'cd';
    let el = document.getElementById('sn-aperture');
    if (!el) { el = document.createElement('div'); el.id = 'sn-aperture'; document.body.appendChild(el); }
    el.textContent = (m.small ? 'SMALL' : 'LARGE') + ' aperture P ' + m.W + '×' + m.H + '  Hₚ=' + m.HP.toFixed(1) + 'b  ·  NP info Hₙₚ=' + m.HNP.toFixed(1) + 'b  ·  S=' + m.S.toFixed(3);
  }
  function phone(m) {
    const peace = document.documentElement.dataset.ratio === 'peace';
    if (m.small || !peace || document.documentElement.dataset.lab) { const e = document.getElementById('ap-phone'); if (e) e.remove(); return; }
    if (document.getElementById('ap-phone')) return;
    const d = document.createElement('figure'); d.id = 'ap-phone';
    d.innerHTML = '<em>SMALL aperture · touch</em><iframe src="/anchor" title="small aperture touchscreen"></iframe>';
    document.body.appendChild(d);
  }
  function lab(m) {
    const path = (location.pathname || '').toLowerCase();
    const want = /bench|scale|reagent|agentreag/.test(path);
    if (!want) return;
    let box = document.getElementById('ap-lab');
    if (!box) {
      box = document.createElement('section'); box.id = 'ap-lab';
      const host = document.querySelector('.ap-lab-host, .cr-panel, main.sn-wrap') || document.body;
      host.insertBefore(box, host.firstChild);
    }
    const cd = /reagent/.test(path);
    box.innerHTML = '<h2>' + (cd ? 'agentReagents · chemicals · mise en place · CD' : 'benchScale · experiment lab · CI') + '</h2>' +
      '<p>Not desktop vs mobile. <b>P</b> is this aperture. <b>NP</b> is the info inside. Desk = LARGE f-stop. Phone = SMALL f-stop (HUD touchscreen).</p>' +
      '<div class="row"><span class="pill">' + (m.small ? 'S' : 'L') + ' ' + m.W + '×' + m.H + '</span><span class="pill">Hₚ ' + m.HP.toFixed(2) + '</span><span class="pill">Hₙₚ ' + m.HNP.toFixed(2) + '</span><span class="pill">S ' + m.S.toFixed(3) + '</span><span class="pill">dpr ' + m.dpr + '</span><span class="pill">touch ' + m.touch + '</span></div>' +
      '<canvas id="ap-lab-cv" width="640" height="88"></canvas>';
    const cv = document.getElementById('ap-lab-cv'), ctx = cv && cv.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#02060e'; ctx.fillRect(0, 0, 640, 88);
      ctx.fillStyle = '#fde047'; ctx.fillRect(8, 20, Math.max(8, m.pP * 620), 22);
      ctx.fillStyle = '#c084fc'; ctx.fillRect(8, 50, Math.max(8, m.pNP * 620), 22);
      ctx.fillStyle = '#e6d7c3'; ctx.font = '12px monospace'; ctx.fillText('P aperture ' + (m.small ? 'SMALL' : 'LARGE'), 12, 36); ctx.fillText('NP info', 12, 66);
    }
  }
  function boot() {
    if (!document.getElementById('sn-ap-css')) {
      const s = document.createElement('style'); s.id = 'sn-ap-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    const vp = document.querySelector('meta[name=viewport]');
    if (vp) vp.setAttribute('content', 'width=device-width,initial-scale=1,viewport-fit=cover');
    function tick() { const m = measure(); apply(m); phone(m); lab(m); }
    tick();
    window.addEventListener('resize', tick);
    if (window.visualViewport) window.visualViewport.addEventListener('resize', tick);
    const p = ((location.pathname || '') + (location.hostname || '')).toLowerCase();
    if (/bench|reagent/.test(p) && !window.GaiaBenchCI && !document.querySelector('script[src*="bench-cicd.js"]')) {
      const b = document.createElement('script'); b.src = '/static/js/redox/bench-cicd.js?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(b);
    }
  }
  window.GaiaAperture = { boot: boot, measure: measure, v: 3 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

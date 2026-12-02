// redox/kevin-desk.js — ME billboard: beats · faces · springs · HPC vs DC · giscus talk · chiasm. (<100L)
(function () {
  if (window.GaiaKevinDesk && window.GaiaKevinDesk.v >= 5) return;
  const CSS = `#sn-kevin-lib,#sn-kevin-hpc,#sn-kevin-bay,#sn-kevin-faces,#sn-kevin-springs,#sn-kevin-vs,#sn-kevin-zk,#sn-kevin-h1,#sn-kevin-hire,#sn-reedit{margin:.7rem 0;padding:.65rem .75rem;border:1px solid #fde04755;border-radius:12px;background:#071018cc;color:#e6d7c3;font:13px/1.45 ui-monospace,monospace}
#sn-kevin-lib b,#sn-kevin-hpc b,#sn-kevin-bay b,#sn-kevin-faces b,#sn-kevin-springs b,#sn-kevin-vs b,#sn-kevin-zk b,#sn-kevin-h1 b,#sn-kevin-hire b,#sn-reedit b{color:#fde047;letter-spacing:.05em;display:block;margin-bottom:.35rem}
#sn-kevin-lib a,#sn-kevin-hpc a,#sn-kevin-bay a,#sn-kevin-faces a,#sn-kevin-springs a,#sn-giscus a,#sn-kevin-zk a,#sn-kevin-h1 a,#sn-kevin-hire a,#sn-reedit a{color:#86efac;display:inline-block;margin:.12rem .3rem .12rem 0}
#sn-kevin-hpc .g,#sn-kevin-faces .g{display:grid;grid-template-columns:repeat(auto-fill,minmax(10.5rem,1fr));gap:.35rem}
.card{border:1px solid #243044;border-radius:8px;padding:.35rem .45rem;background:#02060e}.card em{color:#7dd3fc;font-style:normal;font-size:11px}
#sn-kevin-bay .row{display:flex;gap:.45rem;flex-wrap:wrap;border-bottom:1px solid #1e2228;padding:.18rem 0;font-size:12px}
.held{color:#f87171}.reader{color:#86efac}.watching{color:#fde047}.pill{border:1px solid #fde047;border-radius:8px;padding:.1rem .35rem}
html[data-who=visitor] .sn-brand strong{color:#86efac}#sn-chiasm{margin:0 0 .8rem;padding:.5rem .7rem;border:1px dashed #86efac;border-radius:10px;color:#86efac}`;
  function box(id) {
    let el = document.getElementById(id);
    if (el) return el;
    el = document.createElement('section'); el.id = id;
    (document.querySelector('.phi-minor, aside') || document.querySelector('main') || document.body).appendChild(el);
    return el;
  }
  function a(x) { return '<a class="grx-vbtn" href="' + x.href + '">' + (x.card || x.id) + '</a>'; }
  function bill(d) {
    const vis = document.documentElement.dataset.who === 'visitor';
    const ch = (d.chiasm || {});
    let ban = document.getElementById('sn-chiasm');
    if (!ban) { ban = document.createElement('p'); ban.id = 'sn-chiasm'; const art = document.querySelector('.zh-body, .phi-major'); if (art) art.insertBefore(ban, art.firstChild); }
    ban.textContent = vis ? (ch.visitor || '') : (ch.artisan || '');
    box('sn-kevin-lib').innerHTML = '<b>WHY · WHAT · HOW · WHERE</b>' + (d.beats || []).map(function (b) { return '<a class="grx-vbtn" href="' + b.href + '">' + b.k + '</a> ' + b.v; }).join('<br>');
    box('sn-kevin-faces').innerHTML = '<b>FACES · named cards</b><div class="g">' + (d.faces || []).map(function (f) { return '<div class="card">' + a(f) + '</div>'; }).join('') + '</div>';
    box('sn-kevin-springs').innerHTML = '<b>SPRINGS · syntheticChemistry</b>' + (d.springs || []).map(function (s) { return '<a class="grx-vbtn" href="https://github.com/syntheticChemistry/' + s.id + '">' + s.id + ' · ' + s.how + '</a>'; }).join('') + '<p><a href="' + ((d.watering || {}).hud || '/senses#watering') + '">HUD wateringHole</a> · <a href="' + ((d.watering || {}).repo || '#') + '">repo ↗</a></p>';
    box('sn-kevin-zk').innerHTML = '<b>ZK · ZK-SNARK</b>' + (d.zk || []).map(function (z) { return '<p><a class="grx-vbtn" href="' + z.href + '">' + z.id + '</a> ' + z.what + '</p>'; }).join('');
    const h1 = d.h1 || {};
    box('sn-kevin-h1').innerHTML = '<b>H₁ · hypothesis</b><p>H₀ ' + (h1.h0 || '') + '</p><p>H₁ ' + (h1.h1 || '') + '</p>' + a({ href: h1.href, card: 'hypothesis.primals.eco' }) + a({ href: h1.spore, card: 'spore hall' }) + a({ href: h1.hud, card: 'HUD instrument' }) + '<div id="sn-h1-live"></div>';
    const hire = d.hire || {};
    box('sn-kevin-hire').innerHTML = '<b>HIRE · FUND · COME TO ME</b><p>' + (hire.come || '') + '</p>' + (hire.mail || []).map(function (m) { return '<a class="grx-vbtn" href="mailto:' + m + '?subject=Hire%20Kevin%20Mok">' + m + '</a>'; }).join('') + a({ href: hire.cv, card: 'CV' }) + a({ href: hire.orcid, card: 'ORCID' });
    const re = d.reedit || {};
    box('sn-reedit').innerHTML = '<b>ASK KEVIN · REEDIT</b><p>Human interface. Neutrino ledger. Not giscus.</p>' + a({ href: re.face || 'https://reedit.primals.eco/', card: 'reedit ↗' }) + a({ href: (d.watering || {}).hud, card: 'HUD pool' });
    if (!window.GaiaReedit && !document.querySelector('script[src*="reedit.js"]')) {
      const s = document.createElement('script'); s.src = '/static/js/redox/reedit.js?v=1'; document.body.appendChild(s);
    }
  }
  function hpc(d) {
    const v = d.vs_dc || {};
    box('sn-kevin-vs').innerHTML = '<b>HPC vs DATACENTER</b><p>us $' + (v.us_capex_usd || 0) + ' capex · $' + (v.us_opex_mo || 0) + '/mo · ' + (v.us_tflops_alive || 0) + ' TFLOPS<br>cloud-node class ~$' + (v.dc_capex_like_usd || 0) + ' · ~$' + (v.dc_opex_mo_like || 0) + '/mo<br>capex ×' + (v.capex_ratio || 0) + ' · opex ×' + (v.opex_ratio || 0) + '</p><p>' + (v.note || '') + '</p><p>' + (d.where || '') + ' · shown: ' + (d.shown || '') + ' · unshown: ' + (d.unshown || '') + '</p>';
    box('sn-kevin-hpc').innerHTML = '<b>HPC · the metal</b><div class="g">' + (d.gates || []).map(function (g) { return '<div class="card"><b>' + g.id + '</b><em>' + g.tier + '</em><div>' + g.cpu + '</div><div>' + g.gpu + '</div><div>' + g.ram_gb + ' GB · ' + g.role + '</div></div>'; }).join('') + '</div>';
  }
  function bay(d) {
    box('sn-kevin-bay').innerHTML = '<b>BAY · ZK</b><p>' + (d.story || '') + '</p><span class="pill">hold ' + (d.hold ? 'YES' : 'watch') + '</span> <span class="pill">press ' + (d.press || 0) + '</span>' + (d.flows || []).map(function (f) { return '<div class="row"><span class="' + f.bay + '">' + f.bay + '</span><span>' + (f.vault || '') + '</span><span>' + f.kind + '</span></div>'; }).join('');
  }
  function boot() {
    const host = location.hostname || '';
    if (!/^(kevin|me)\./i.test(host) && !/\/hire\/?$/.test(location.pathname)) return;
    if (/^me\./.test(host)) document.documentElement.dataset.who = 'visitor';
    else document.documentElement.dataset.who = document.documentElement.dataset.who || 'artisan';
    if (!document.getElementById('sn-kevin-css')) { const s = document.createElement('style'); s.id = 'sn-kevin-css'; s.textContent = CSS; document.head.appendChild(s); }
    fetch('/api/bill', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(bill).catch(function () { bill({ faces: [], springs: [], beats: [], zk: [] }); });
    fetch('/api/hpc', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(hpc).catch(function () { hpc({ gates: [] }); });
    fetch('/api/hypothesis', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (h) {
      const el = document.getElementById('sn-h1-live'); if (!el) return;
      el.innerHTML = '<p>verdict <b>' + (h.verdict || '?') + '</b> · ' + (h.pass || 0) + '/' + (h.n || 0) + ' probes</p>' + (h.probes || []).slice(0, 6).map(function (p) { return '<div class="row"><span class="' + (p.pass ? 'reader' : 'watching') + '">' + (p.pass ? 'pass' : 'open') + '</span> ' + (p.id || '') + ' · ' + (p.claim || '') + '</div>'; }).join('');
    }).catch(function () {});
    function tick() { fetch('/api/bay', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(bay).catch(function () {}); }
    tick(); setInterval(tick, 4000);
  }
  window.GaiaKevinDesk = { boot: boot, v: 5 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

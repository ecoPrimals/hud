// redox/tube-feet.js — thymus feet on every page. Count SELF. Dedup · decycle · de-orphan. (<100L)
(function () {
  if (window.GaiaTubeFeet && window.GaiaTubeFeet.v >= 2) return;
  const CSS = `#sn-tube-feet{position:sticky;bottom:0;z-index:60;display:flex;flex-wrap:wrap;gap:.4rem;align-items:flex-start;padding:.45rem .7rem .7rem;background:#071018ee;border-top:1px solid #fde047;color:#e6d7c3;font:12px/1.35 ui-monospace,monospace}
@media (max-width:900px){#sn-tube-feet{max-height:22vh;overflow:auto}#sn-tube-feet .eat,#sn-aperture{display:none!important}}
#sn-tube-feet .eat{flex:1 1 16rem}#sn-tube-feet .eat b{color:#fde047;letter-spacing:.06em;font-size:10px}
#sn-tube-feet .bite{color:#9bb7c9;margin:.2rem 0 .3rem}#sn-tube-feet .cnt{color:#86efac}
#sn-tube-feet a{display:inline-block;margin:.15rem .2rem 0 0;padding:.2rem .45rem;border:1px solid #3dff3d;color:#86efac;border-radius:9px;text-decoration:none}
#sn-tube-feet a.on{background:#fde047;color:#041008;border-color:#fde047}
a[data-dup='1']{opacity:.28;text-decoration:line-through}a[data-cycle='1']{border-style:dashed}a[data-orphan='1']{border-color:#fde047}#sn-tube-feet a[data-kind=barren]{border-color:#fde047}#sn-tube-feet a[data-kind=sibling]{border-style:dotted}`;
  function canon(h) {
    try { const u = new URL(h, location.href); return u.origin + u.pathname.replace(/\/$/, ''); } catch (e) { return (h || '').split('#')[0].replace(/\/$/, ''); }
  }
  function dest() { return document.querySelector('article.zh-body, .phi-major, #sn-corpus'); }
  function hygiene(data) {
    const here = canon(location.href);
    const known = {};
    (data.feet || []).forEach(function (f) { known[canon(f.href)] = f.parent || '/senses'; });
    let dup = 0, cycle = 0, orphan = 0;
    document.querySelectorAll('#sn-cogen-facets, #sn-self-sort, #sn-family, .phi-hire, header.sn-top .sn-links').forEach(function (box) {
      const seen = {};
      box.querySelectorAll('a[href]').forEach(function (a) {
        const k = canon(a.getAttribute('href'));
        if (!k || /mailto:/i.test(k)) return;
        if (seen[k]) { a.dataset.dup = '1'; a.hidden = true; dup += 1; return; }
        seen[k] = 1;
        if (k === here && !a.closest('#sn-tube-feet')) { a.dataset.cycle = '1'; cycle += 1; }
      });
    });
    document.querySelectorAll('a.grx-vbtn[href], nav a[href]').forEach(function (a) {
      const k = canon(a.getAttribute('href'));
      if (!k || a.hidden || /mailto:/i.test(k) || a.closest('#sn-tube-feet')) return;
      if (!known[k] && !a.closest('#sn-cogen-facets, #sn-self-sort, #sn-family, .phi-hire, header, aside.sn-left, aside.sn-right')) {
        a.dataset.orphan = '1'; a.dataset.parent = '/senses'; orphan += 1;
      }
    });
    const selfN = document.querySelectorAll('[data-self], #sn-corpus, [data-mhc]').length || (data.self || 0);
    return { self: selfN || data.self || 0, dup: dup + (data.dup || 0), cycle: cycle + (data.cycle || 0), orphan: orphan + (data.orphan || 0) };
  }
  function paint(data) {
    let el = document.getElementById('sn-tube-feet');
    if (!el) { el = document.createElement('nav'); el.id = 'sn-tube-feet'; el.setAttribute('aria-label', 'thymus tube feet'); document.body.appendChild(el); }
    const here = location.pathname.replace(/\/$/, '') || '/';
    const seen = {};
    const feet = (data.feet || []).filter(function (f) { const k = canon(f.href); if (seen[k]) return false; seen[k] = 1; return true; });
    const meal = feet.find(function (f) { return canon(f.href).indexOf(here) >= 0 || here === '/me' && /\/me$/.test(canon(f.href)); }) || feet[0] || {};
    const hy = hygiene(data);
    const pods = feet.map(function (f) { return '<a href="' + f.href + '" data-parent="' + (f.parent || '') + '" data-kind="' + (f.kind || '') + '">' + f.title + '</a>'; }).join('');
    el.innerHTML = '<div class="eat"><b>thymus · eating</b><span class="cnt">SELF ' + hy.self + ' · barren ' + (data.barren || 0) + ' · left ' + (data.left || 0) + ' · dup ' + hy.dup + ' · cycle ' + hy.cycle + ' · orphan ' + hy.orphan + '</span><div>' + (meal.title || here) + (meal.src ? ' · ' + meal.src.split('/').pop() : '') + (meal.kind ? ' · ' + meal.kind : '') + '</div><p class="bite">' + (meal.bite || 'always a sibling or a parent') + '</p></div><div>' + pods + '</div>';
    document.querySelectorAll('#sn-tube-feet a').forEach(function (a) { a.classList.toggle('on', canon(a.href) === canon(meal.href || here)); });
  }
  function swallow(href) {
    if (/^https?:/i.test(href) && href.indexOf(location.host) < 0) { location.href = href; return; }
    if (/\/(senses|paintings|globe|hud|glossary|catalog|bestiary)(\/|$|#)/.test(href) || /#/.test(href)) { location.href = href; return; }
    fetch(href, { headers: { Accept: 'text/html' }, cache: 'no-store' }).then(function (r) { return r.text(); }).then(function (html) {
      const d = new DOMParser().parseFromString(html, 'text/html');
      const meal = d.querySelector('article.zh-body, .phi-major, #sn-corpus article');
      const box = dest();
      if (!meal || !box) { location.href = href; return; }
      box.innerHTML = meal.innerHTML;
      history.pushState({ eat: href }, '', href);
      if (window.GaiaResumePhi) window.GaiaResumePhi.boot();
      boot(true);
    }).catch(function () { location.href = href; });
  }
  function boot(again) {
    if (!document.getElementById('sn-feet-css')) {
      const s = document.createElement('style'); s.id = 'sn-feet-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    fetch('/api/thymus/feet', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) { paint(d); setTimeout(function () { paint(d); }, 400); }).catch(function () { paint({ feet: [], self: 0 }); });
    if (!window.GaiaHibiscus && !document.querySelector('script[src*="hibiscus.js"]')) {
      const h = document.createElement('script'); h.src = '/static/js/redox/hibiscus.js?v=1'; document.body.appendChild(h);
    }
    if (!document.documentElement.hasAttribute('data-paint') && !window.GaiaAperture && !document.querySelector('script[src*="aperture-shannon.js"]')) {
      const a = document.createElement('script'); a.src = '/static/js/redox/aperture-shannon.js?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(a);
    }
    if (!window.GaiaReadType && !document.querySelector('script[src*="read-type.js"]')) {
      const r = document.createElement('script'); r.src = '/static/js/redox/read-type.js?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(r);
    }
    if (document.documentElement.hasAttribute('data-paint') && !window.GaiaDeskKnn && !document.querySelector('script[src*="desk-knn.js"]')) {
      const k = document.createElement('script'); k.src = '/static/js/redox/desk-knn.js?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(k);
    }
    if (/^(kevin|me)\./i.test(location.host) && !window.GaiaKevinDesk && !document.querySelector('script[src*="kevin-desk.js"]')) {
      const m = document.createElement('script'); m.src = '/static/js/redox/kevin-desk.js?v=' + (window.GAIA_MESH_V || Date.now()); document.body.appendChild(m);
    }
    if (again) return;
    document.addEventListener('click', function (ev) {
      const a = ev.target.closest('#sn-tube-feet a, .phi-hire a');
      if (!a) return;
      const href = a.getAttribute('href') || '';
      if (!href || /mailto:/i.test(href)) return;
      if (/^https?:/i.test(href) && href.indexOf(location.host) < 0) return;
      ev.preventDefault(); swallow(href);
    });
  }
  window.GaiaTubeFeet = { boot: boot, swallow: swallow, hygiene: hygiene, v: 2 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { boot(); }); else boot();
})();

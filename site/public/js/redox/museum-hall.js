// redox/museum-hall.js — Open halls. Cards · bestiary · campus. Inner ⟂ outer. (<100L)
(function () {
  if (window.GaiaMuseum) return;
  const COL = { '000': '#fde047', '100': '#c084fc', '200': '#4ade80', '300': '#d4a574', '400': '#67e8f9', '500': '#60a5fa', '600': '#fb923c', '700': '#f472b6', '800': '#a3e635', '900': '#94a3b8' };
  function chip(href, lab, n) {
    const c = COL[n] || '#d4a574';
    return `<a class="grx-vbtn" href="${href}" style="border-color:${c};color:${c}">${lab}<small> · ${n || ''}</small></a>`;
  }
  function box(el, title, col, body) {
    if (!el) return;
    el.innerHTML = `<div class="sn-box" style="border-color:${col}"><h3><span>${title}</span></h3>${body}</div>`;
  }
  function halls(el, d) {
    const links = (d.halls || []).map((h) => chip(h.href, h.name, h.dewey)).join('');
    box(el, 'HALLS · museums open', '#fde047', `<nav class="sn-self-wide">${links}</nav><div class="sn-kv">${d.paintings || 0} paintings · ${d.organs || 0} organs · ${((d.bestiary) || []).length} beasts · ${((d.campus) || []).length} campus pins</div>`);
  }
  function cards(el, d) {
    const links = (d.cards || []).map((c) => chip(c.href, c.label, c.dewey)).join('');
    box(el, 'CARDS · ectoderm + system + campus', '#f472b6', `<nav class="sn-self-wide">${links}<a class="grx-vbtn" href="/paintings">365 gallery ↗</a></nav>`);
  }
  function beasts(el, d) {
    const kings = d.kingdoms || [];
    const all = d.bestiary || [];
    const rows = (kings.length ? kings : [{ id: 'archaea', org: 'ecoPrimals', hold: 'rust core', href: 'https://github.com/ecoPrimals' }]).map(function (k) {
      const links = all.filter((b) => b.kingdom === k.id).map((b) => chip(b.href, `${b.id} · ${b.animal || b.role} @ ${b.habitat || ''} — ${b.how || b.role}`, b.dewey)).join('');
      return `<section class="sn-self-wide"><b>${k.id}</b><a class="grx-vbtn" href="${k.href}">${k.org} ↗</a><span class="sn-pill">${k.hold}</span>${links}</section>`;
    }).join('');
    box(el, 'BESTIARY · kingdoms from commit activity', '#60a5fa', rows || '<div class="sn-kv">empty</div>');
  }
  function kings(el, d) {
    const links = (d.kingdoms || []).map((k) => chip(k.href, k.org + ' · ' + k.hold, '500')).join('');
    box(el, 'KINGDOMS · archaea ⟂ springs ⟂ amoeba ⟂ gorilla ⟂ FIRST stand', '#c084fc', `<nav class="sn-self-wide">${links}</nav>`);
  }
  function campus(el, d) {
    const links = (d.campus || []).map((p) => chip('/senses#mesh', p.label + ' ' + p.lat.toFixed(3) + '°', p.dewey)).join('');
    box(el, 'CAMPUS · MSU catalogued · not floating', '#67e8f9', `<div class="sn-kv">Inner GIS locks here. Public science only. WLAN never painted.</div><nav class="sn-self-wide">${links}<a class="grx-vbtn" href="/senses#mesh">lock inner GIS ↗</a></nav>`);
  }
  function prints(el, d) {
    const f = d.footprint || {};
    const inn = f.inner || {}; const out = f.outer || {};
    const gates = ((window.__gaiaLocals && window.__gaiaLocals.gates) || []).map(function (g) {
      return g.painted === false ? `<span class="sn-pill">${g.id} · lan</span>` : `<a class="grx-vbtn" href="/senses#mesh">${g.id} · ${g.local || g.ring}</a>`;
    }).join('');
    box(el, 'FOOTPRINT · each gate is its own local', '#38bdf8', `<nav class="sn-self-wide">\
<a class="grx-vbtn" href="/inner">INNER · ${inn.role || 'this gate'}</a>\
<a class="grx-vbtn" href="/outer">OUTER · ${out.role || 'WAN GIS'}</a>\
<a class="grx-vbtn" href="/senses#mesh">GIS mesh ↗</a>${gates}</nav>\
<div class="sn-kv">inner maps LAN (private) ⟂ WAN · footPrint maps those locals onto reality · never iframe</div>`);
  }
  function keep(id, yes, fn, d) {
    const el = document.getElementById(id);
    if (yes) fn(el, d); else if (el) el.remove();
  }
  function family(el, o) {
    const rows = (o.families || []).map(function (f) {
      const kids = (f.siblings || []).map((s) => chip(s.href, s.name, '300')).join('');
      return `<section class="sn-self-wide"><b>FAMILY · ${f.id}</b><a class="grx-vbtn" href="${f.href}">${f.org} ↗</a><span class="sn-pill">${f.hold || ''}</span>${kids}</section>`;
    }).join('');
    box(el, 'FAMILY · headings match siblings in orgs', '#d4a574', rows || '<div class="sn-kv">empty</div>');
  }
  async function boot() {
    const d = await fetch('/api/museum', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ halls: [], cards: [], bestiary: [], campus: [], footprint: {} }));
    const alex = await fetch('/api/dewey', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ bestiary: [] }));
    const seen = {};
    d.bestiary = (d.bestiary || []).concat(alex.bestiary || []).filter(function (b) { if (seen[b.id]) return false; seen[b.id] = 1; return true; });
    const o = await fetch('/api/family', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ families: [] }));
    const loc = await fetch('/api/gis/local', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}));
    window.__gaiaLocals = loc.locals || loc;
    const focus = ((document.querySelector('main[data-hall]') || {}).dataset || {}).hall || 'all';
    const all = focus === 'all';
    keep('sn-family', all || focus === 'family' || focus === 'bestiary' || focus === 'museum', function (el) { family(el, o); }, d);
    keep('sn-halls', all || focus === 'museum', halls, d);
    keep('sn-kings', all || focus === 'bestiary' || focus === 'museum', kings, d);
    keep('sn-cards', all || focus === 'cards', cards, d);
    keep('sn-bestiary', all || focus === 'bestiary', beasts, d);
    keep('sn-campus', all || focus === 'campus' || focus === 'inner', campus, d);
    keep('sn-print', all || focus === 'inner' || focus === 'outer', prints, d);
  }
  window.GaiaMuseum = { boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

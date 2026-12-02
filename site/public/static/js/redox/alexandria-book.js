// redox/alexandria-book.js — Three books of Gaia + the old card catalogue. (<100L)
(function () {
  if (window.GaiaAlexandria) return;
  const COL = { '000': '#fde047', '100': '#c084fc', '200': '#4ade80', '300': '#d4a574', '400': '#67e8f9', '500': '#60a5fa', '600': '#fb923c', '700': '#f472b6', '800': '#a3e635', '900': '#94a3b8' };
  function chip(href, lab, n) {
    const c = COL[n] || '#d4a574';
    return `<a class="grx-vbtn" href="${href}" style="border-color:${c};color:${c}">${lab}<small> · ${n || ''}</small></a>`;
  }
  function card(call, title, author, subject, href, parent) {
    const up = parent && parent.href ? `<a href="${parent.href}">⬆ parent · ${parent.name}</a>` : '';
    return `<article class="cat-card"><small>${call}</small><h4>${title}</h4><p class="cat-by">${author}</p><p>${subject}</p>${up}<a href="${href}">see ↗</a></article>`;
  }
  function books(el, d) {
    if (!el) return;
    const B = d.books || [];
    el.innerHTML = `<div class="alex-shelf">${B.map((b) => `<a class="alex-book" href="${b.href}"><b>Book ${b.n}</b><h3>${b.name}</h3><p>${b.hold || ''}</p></a>`).join('')}<a class="alex-book" href="/catalogue"><b>☰</b><h3>Card catalogue</h3><p>call number · title · see</p></a></div>`;
  }
  function dewey(el, d) {
    if (!el) return;
    const faces = d.faces || [];
    const rows = (d.classes || []).map(function (k) {
      const links = faces.filter((f) => f.dewey === k.n).map((f) => chip(f.href, f.name, k.n)).join('');
      return `<section class="sn-self-wide"><b style="color:${COL[k.n]}">${k.n} · ${k.name}</b>${links}<span class="sn-pill">${k.hold}</span></section>`;
    }).join('');
    el.innerHTML = `<div class="sn-box" style="border-color:#fde047"><h3><span>DEWEY · the shape</span></h3>${rows}</div>`;
  }
  function gloss(el, d) {
    if (!el) return;
    const terms = (d.glossary || []).slice().sort((a, b) => String(a.term).localeCompare(b.term));
    el.innerHTML = `<div class="sn-box" style="border-color:#4ade80"><h3><span>BOOK I · GLOSSARY · cross-pages of terms</span></h3><div class="cat-drawer">${terms.map(function (t) {
      const see = (t.pages || []).map((p) => `<a href="${p.href}">${p.label}</a>`).join(' · ');
      return card('000.gloss.' + t.term, t.term, 'glossary', t.def + (see ? ' · see ' + see : ''), t.href, t.parent);
    }).join('')}</div></div>`;
  }
  function catalog(el, d) {
    if (!el) return;
    const faces = (d.faces || []).slice().sort((a, b) => String(a.name).localeCompare(b.name));
    el.innerHTML = `<div class="sn-box" style="border-color:#c084fc"><h3><span>BOOK II · INDEX · every website</span></h3><div class="cat-drawer">${faces.map((f) => card(f.dewey + '.site.' + f.name, f.name, 'website', 'location in the book', f.href, f.parent)).join('')}</div></div>`;
  }
  function beasts(el, d) {
    if (!el) return;
    const all = d.bestiary || [];
    el.innerHTML = `<div class="sn-box" style="border-color:#60a5fa"><h3><span>BOOK III · BESTIARY · every repo</span><a class="grx-vbtn" href="/bestiary">walk ↗</a></h3><div class="cat-drawer">${all.map((b) => card((b.dewey || '500') + '.' + (b.kingdom || '') + '.' + b.id, b.id, (b.org || b.kingdom || '') + ' · ' + (b.animal || ''), (b.habitat || '') + ' — ' + (b.how || b.role || ''), b.href || '/bestiary', b.parent)).join('')}</div></div>`;
  }
  function drawer(el, d) {
    if (!el) return;
    const sites = (d.faces || []).map((f) => card(f.dewey + '.site.' + f.name, f.name, 'website', 'index card', f.href, f.parent));
    const repos = (d.bestiary || []).map((b) => card((b.dewey || '500') + '.' + (b.kingdom || 'org') + '.' + b.id, b.id, b.org || '', (b.animal || '') + ' @ ' + (b.habitat || ''), b.href || '#', b.parent));
    const terms = (d.glossary || []).map((t) => card('000.gloss.' + t.term, t.term, 'term', t.def, t.href, t.parent));
    el.innerHTML = `<div class="sn-box" style="border-color:#d4a574"><h3><span>CARD CATALOGUE · libraries of old</span></h3><p class="text-muted">Three drawers: websites · repos · terms. Call number on the corner.</p><div class="cat-drawer">${sites.concat(repos, terms).join('')}</div></div>`;
  }
  function edgeList(el, title, items) { if (!el) return; el.innerHTML = '<b>' + title + '</b>' + items.join(''); }
  async function boot() {
    const d = await fetch('/api/dewey', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ classes: [], faces: [], glossary: [], bestiary: [], books: [] }));
    const o = await fetch('/api/family', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({ families: [] }));
    const here = (window.GaiaCogenFacets && window.GaiaCogenFacets.famOf) ? window.GaiaCogenFacets.famOf(window.GaiaCogenFacets.face()) : '';
    const famEl = document.getElementById('sn-family');
    const mine = (o.families || []).find(function (f) { return f.id === here; }) || (o.families || [])[0];
    if (famEl && mine) famEl.innerHTML = `<b>FAMILY · ${mine.id} · here</b><a href="${mine.href}">${mine.org} ↗</a>${(mine.siblings || []).map((s) => `<a href="${s.href}">${s.name}</a>`).join('')}`;
    const book = document.querySelector('main[data-book]');
    const focus = ((book || {}).dataset || {}).book || 'all';
    const all = !!book && focus === 'all';
    if (!book) return;
    books(document.getElementById('sn-books'), d);
    if (all || focus === 'glossary') gloss(document.getElementById('sn-gloss-hall'), d);
    if (all || focus === 'index') catalog(document.getElementById('sn-index-hall'), d);
    if (all || focus === 'bestiary' || focus === 'index' || focus === 'glossary') beasts(document.getElementById('sn-beast-hall'), d);
    if (all || focus === 'cards') drawer(document.getElementById('sn-card-drawer'), d);
    if (all || focus === 'dewey') dewey(document.getElementById('sn-dewey'), d);
    const faces = (d.faces || []).slice().sort((a, b) => String(a.name).localeCompare(b.name));
    const terms = (d.glossary || []).slice().sort((a, b) => String(a.term).localeCompare(b.term));
    edgeList(document.getElementById('sn-catalog'), 'INDEX · II', faces.map((f) => `<a href="${f.href}">${f.name}<small> · ${f.dewey}</small></a>`));
    edgeList(document.getElementById('sn-glossary'), 'GLOSSARY · I', terms.map((t) => `<a href="${t.href}" title="${t.def}">${t.term}</a>`));
  }
  window.GaiaAlexandria = { boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

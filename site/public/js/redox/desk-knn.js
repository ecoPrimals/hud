// redox/desk-knn.js — Bard's desk: KNN of the page in the middle. INDEX + other items by neighbor. (<100L)
(function () {
  if (window.GaiaDeskKnn && window.GaiaDeskKnn.v >= 1) return;
  if (!document.documentElement.hasAttribute('data-paint')) return;
  function toks(s) {
    return (s || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(/\s+/).filter(function (w) { return w.length > 2; });
  }
  function dice(a, b) {
    if (!a.length || !b.length) return 0;
    const A = {}; a.forEach(function (t) { A[t] = 1; });
    let hit = 0;
    b.forEach(function (t) { if (A[t]) hit += 1; });
    return (2 * hit) / (a.length + b.length);
  }
  function here() {
    const h1 = (document.querySelector('#sn-corpus h1, article h1, .hero h1') || {}).textContent || '';
    const path = (location.pathname || '/').replace(/[-_/]/g, ' ');
    return toks(h1 + ' ' + path + ' ' + (document.title || '') + ' detroit public record');
  }
  function items(dewey, feet, museum) {
    const out = [];
    function add(name, href, kind) {
      if (!name || !href) return;
      out.push({ name: name, href: href, kind: kind || 'item', t: toks(name + ' ' + href) });
    }
    (dewey.faces || []).forEach(function (f) { add(f.name, f.href, 'desk'); });
    (dewey.glossary || []).forEach(function (t) { add(t.term, t.href, 'term'); });
    (dewey.bestiary || []).forEach(function (b) { add(b.id, b.href || '/bestiary', 'beast'); });
    (feet.feet || []).forEach(function (f) { add(f.title, f.href, 'foot'); });
    (museum.cards || museum.beasts || []).forEach(function (c) { add(c.title || c.id || c.name, c.href, 'card'); });
    return out;
  }
  function rank(seed, all) {
    return all.map(function (it) {
      return Object.assign({}, it, { s: dice(seed, it.t) });
    }).filter(function (it) { return it.s > 0.02 && it.href.indexOf(location.pathname) < 0; })
      .sort(function (a, b) { return b.s - a.s; });
  }
  function paint(near) {
    const idx = document.getElementById('sn-index'); if (!idx) return;
    let bard = document.getElementById('sn-bard');
    if (!bard) { bard = document.createElement('div'); bard.id = 'sn-bard'; idx.insertBefore(bard, idx.firstChild); }
    const top = near.slice(0, 8);
    bard.innerHTML = '<b>BARD · desk · KNN</b>' + top.map(function (it) {
      return '<a href="' + it.href + '">' + it.name + ' <small>' + it.kind + ' · ' + it.s.toFixed(2) + '</small></a>';
    }).join('') || '<p>neighbors warming</p>';
    const cat = document.getElementById('sn-catalog');
    if (!cat) return;
    const byHref = {};
    near.forEach(function (it) { byHref[it.href] = it.s; });
    [...cat.querySelectorAll('a')].sort(function (a, b) {
      return (byHref[b.getAttribute('href')] || 0) - (byHref[a.getAttribute('href')] || 0);
    }).forEach(function (a) { cat.appendChild(a); });
  }
  function pin() {
    const keep = { 'sn-self-sort': 1, 'sn-index': 1, 'sn-corpus': 1, 'sn-clutch-pane': 1, 'sn-bottom': 1 };
    [...document.body.children].forEach(function (el) {
      if (keep[el.id] || el.tagName === 'SCRIPT' || el.tagName === 'STYLE' || el.tagName === 'LINK') return;
      el.style.setProperty('position', 'fixed', 'important');
    });
  }
  function boot() {
    pin();
    new MutationObserver(pin).observe(document.body, { childList: true });
    const seed = here();
    Promise.all([
      fetch('/api/dewey', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; }),
      fetch('/api/thymus/feet', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; }),
      fetch('/api/museum', { cache: 'no-store' }).then(function (r) { return r.json(); }).catch(function () { return {}; })
    ]).then(function (pack) { paint(rank(seed, items(pack[0], pack[1], pack[2]))); });
  }
  window.GaiaDeskKnn = { boot: boot, pin: pin, v: 2 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

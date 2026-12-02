// redox/cogen-facets.js — ALL of self flattened WIDE. oral ⟂ written = i. (<100L)
(function () {
  if (window.GaiaCogenFacets) return;
  const BASE = 'https://sporeprint.primals.eco/cogen/';
  const TCOL = { oral: '#4ade80', written: '#d4a574', i: '#c084fc', o: '#4ade80', w: '#d4a574' };
  const SELF = [
    ['HUD', 'https://hud.primals.eco/senses', 'oral'], ['nestgate', 'https://nestgate.io/', 'oral'],
    ['water', 'https://water.primals.eco/', 'oral'], ['maze', 'https://hud.primals.eco/senses#maze', 'oral'],
    ['mesh', 'https://hud.primals.eco/senses#mesh', 'oral'], ['Cash for Kids', 'https://detroit.primals.eco/', 'written'], ['tuebor', 'https://tuebor.primals.eco/', 'written'],
    ['spore', 'https://sporeprint.primals.eco/', 'written'], ['clutch', 'https://clutch.primals.eco/', 'written'],
    ['anderson', 'https://anderson.primals.eco/', 'written'], ['wiki', 'https://wiki.primals.eco/', 'written'],
    ['ltee', 'https://ltee.primals.eco/', 'written'], ['gorilla', 'https://gorilla.primals.eco/', 'written'],
    ['alexandria', 'https://hud.primals.eco/alexandria', 'written'], ['glossary', 'https://hud.primals.eco/glossary', 'written'],
    ['index', 'https://hud.primals.eco/catalog', 'written'], ['museum', 'https://hud.primals.eco/museum', 'written'],
    ['bestiary', 'https://hud.primals.eco/bestiary', 'written'], ['history', 'https://hud.primals.eco/history', 'written'],
    ['me', 'https://kevin.primals.eco/', 'i'], ['H₁', 'https://hud.primals.eco/senses#hypothesis', 'i'],
    ['claim', 'https://sporeprint.primals.eco/hypothesis/', 'i'], ['cogen', BASE + 'LOSSY_IS_CREATIVE', 'i'],
    ['membrane', 'https://hud.primals.eco/senses#membrane', 'i'], ['signal', 'https://signal.primals.eco/', 'i']
  ];
  const P = [
    ['LOSSY_IS_CREATIVE', 'o'], ['NP_EQUALS_FUN', 'o'], ['DISCONTINUITY_IS_HALTING', 'o'],
    ['SUBCONSCIOUS_AND_VOICE', 'o'], ['EPITOPE_SORT_COMPRESSION', 'o'], ['THREE_MODALITIES', 'o'],
    ['P_NP_MODALITIES', 'o'], ['TIME_IS_LOCAL', 'o'], ['DECLARATION_PROTOCOL', 'o'],
    ['WHALEFALL', 'w'], ['THE_TELLING', 'w'], ['ACCUMULATION_NOT_GROWTH', 'w'],
    ['GAIA_WAS_THE_SEED', 'w'], ['THE_CIRCUMFERENCE_AND_THE_DIAMETER', 'w'], ['EVOLUTION_CHAIN', 'w'],
    ['ANTIDOTE_REFLECTION', 'w'], ['THREE_LAYERS', 'w'],
    ['THE_FIRST_TOOL', 'i'], ['THE_HEROES_JOURNEY', 'i'], ['NULL_IS_BANG', 'i'],
    ['INFINITY_OVER_ZERO', 'i'], ['THE_INTERACTION_SURFACE', 'i'], ['THE_LENS_CORRECTION', 'i'],
    ['THE_HUMAN_ENGINE', 'i'], ['THE_KEY_IS_THE_EQUALS', 'i'], ['MEMBRANES_ALL_THE_WAY_DOWN', 'i'],
    ['THREE_NESTED_MEMBRANES', 'i']
  ];
  function face() {
    const h = (location.hostname || '').toLowerCase();
    if (h.startsWith('detroit.') || h.startsWith('publicrecord.')) return 'detroit';
    if (h.endsWith('nestgate.io') && h.indexOf('hud.') !== 0) return 'nestgate';
    if (h.startsWith('cogen.')) return 'cogen';
    if (h.startsWith('spore')) return 'spore';
    if (h.startsWith('hypothesis.')) return 'hypothesis';
    return 'hud';
  }
  function chip(href, lab, ch) {
    const c = TCOL[ch] || TCOL.i;
    return `<a class="grx-vbtn" href="${href}" style="border-color:${c};color:${c}">${lab}</a>`;
  }
  function wide(list, hrefFn, labFn, chIdx, title) {
    return `<nav class="sn-self-wide"><b>${title}</b>${list.map((r) => chip(hrefFn(r), labFn(r), r[chIdx])).join('')}<span class="sn-pill">oral ⟂ written = i</span></nav>`;
  }
  function mount(el, mode) {
    if (!el) return;
    const who = face();
    const self = wide(SELF, (r) => r[1], (r) => r[0], 2, 'SELF · ' + who);
    const papers = wide(P, (r) => BASE + r[0], (r) => r[0].replace(/_/g, ' ').slice(0, 22), 1, 'coGen · 27');
    el.innerHTML = mode === 'self' ? self : self + papers;
  }
  function pin() {
    let el = document.getElementById('sn-self-sort');
    if (!el) {
      el = document.createElement('nav'); el.id = 'sn-self-sort'; el.className = 'sn-self-wide';
      const hdr = document.querySelector('header.sn-top') || document.querySelector('nav.gaia-nav');
      if (hdr && hdr.parentNode) hdr.parentNode.insertBefore(el, hdr.nextSibling);
      else document.body.insertBefore(el, document.body.firstChild);
    }
    mount(el, 'self');
    const papers = document.getElementById('sn-cogen-facets');
    if (papers) mount(papers);
  }
  window.GaiaCogenFacets = { mount, face, SELF, papers: P, pin };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pin); else pin();
})();

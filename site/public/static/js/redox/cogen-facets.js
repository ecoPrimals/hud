// redox/cogen-facets.js — FAMILY sort. Headings match siblings in orgs. (<100L)
(function () {
  if (window.GaiaCogenFacets) return;
  const BASE = 'https://sporeprint.primals.eco/cogen/';
  const TCOL = { oral: '#4ade80', written: '#d4a574', i: '#c084fc', o: '#4ade80', w: '#d4a574' };
  const FAM = [
    { id: 'sporePrint', org: 'protoKarya', ch: 'i', kids: [['spore', 'https://sporeprint.primals.eco/', 'i'], ['cogen', BASE, 'i'], ['hypothesis', 'https://sporeprint.primals.eco/hypothesis/', 'i']] },
    { id: 'amicusContra', org: 'amicusContra', ch: 'w', kids: [['Cash for Kids', 'https://detroit.primals.eco/', 'w'], ['gorilla', 'https://gorilla.primals.eco/', 'w'], ['clutch', 'https://clutch.primals.eco/', 'w'], ['lansing', 'https://lansing.primals.eco/', 'w']] },
    { id: 'defendDetroit', org: 'defendDetroit', ch: 'w', kids: [['detroit', 'https://detroit.primals.eco/', 'w'], ['tuebor', 'https://tuebor.primals.eco/', 'w'], ['publicRecord', 'https://detroit.primals.eco/', 'w']] },
    { id: 'oral', org: 'ecoPrimals', ch: 'o', kids: [['HUD', 'https://hud.primals.eco/senses', 'o'], ['nestgate', 'https://nestgate.io/', 'o'], ['water', 'https://water.primals.eco/', 'o'], ['maze', 'https://hud.primals.eco/senses#maze', 'o'], ['mesh', 'https://hud.primals.eco/senses#mesh', 'o']] },
    { id: 'ecoPrimals', org: 'ecoPrimals', ch: 'o', kids: [['HUD', 'https://hud.primals.eco/senses', 'o'], ['nestgate', 'https://nestgate.io/', 'o'], ['wateringHole', 'https://github.com/ecoPrimals/wateringHole', 'o']] },
    { id: 'springs', org: 'syntheticChemistry', ch: 'o', kids: [['coralForge', 'https://github.com/syntheticChemistry/coralForge', 'o'], ['hotSpring', 'https://github.com/syntheticChemistry/hotSpring', 'o'], ['primalSpring', 'https://github.com/syntheticChemistry/primalSpring', 'o']] },
    { id: 'alexandria', org: 'ecoPrimals', ch: 'w', kids: [['glossary', 'https://hud.primals.eco/glossary', 'w'], ['index', 'https://hud.primals.eco/catalog', 'w'], ['bestiary', 'https://hud.primals.eco/bestiary', 'w'], ['catalogue', 'https://hud.primals.eco/catalogue', 'w']] },
    { id: 'science', org: 'protoKarya', ch: 'w', kids: [['anderson', 'https://anderson.primals.eco/', 'w'], ['LTEE', 'https://ltee.primals.eco/', 'w'], ['campus', 'https://hud.primals.eco/campus', 'w'], ['signal', 'https://signal.primals.eco/', 'w']] },
    { id: 'place', org: 'ecoPrimals', ch: 'w', kids: [['history', 'https://hud.primals.eco/history', 'w'], ['atlas', 'https://hud.primals.eco/atlas', 'w'], ['inner', 'https://hud.primals.eco/inner', 'w'], ['outer', 'https://hud.primals.eco/outer', 'w']] },
    { id: 'arts', org: 'ecoPrimals', ch: 'i', kids: [['me', 'https://kevin.primals.eco/', 'i'], ['paintings', 'https://hud.primals.eco/paintings', 'i'], ['cards', 'https://hud.primals.eco/cards', 'i']] },
    { id: 'amoeba', org: 'protoKarya', ch: 'i', kids: [['cellMembrane', 'https://hud.primals.eco/cellmembrane', 'i'], ['sporePrint', 'https://sporeprint.primals.eco/', 'i'], ['Gaia', 'https://hud.primals.eco/senses', 'i'], ['footPrint', 'https://hud.primals.eco/inner', 'i']] }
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
    const h = (location.hostname || '').toLowerCase(), p = (location.pathname || '').toLowerCase();
    if (h.startsWith('detroit') || h.startsWith('publicrecord')) return 'detroit';
    if (h.startsWith('gorilla') || h.startsWith('clutch') || h.startsWith('lansing')) return 'amicus';
    if (h.startsWith('tuebor')) return 'tuebor';
    if (h.endsWith('nestgate.io') && h.indexOf('hud.') !== 0) return 'nestgate';
    if (h.startsWith('cogen') || p.indexOf('/cogen') === 0) return 'cogen';
    if (h.startsWith('hypothesis') || p.indexOf('/hypothesis') === 0) return 'hypothesis';
    if (h.startsWith('spore') || p.indexOf('/sporeprint') === 0) return 'spore';
    if (h.startsWith('anderson') || h.startsWith('ltee') || h.startsWith('signal')) return 'science';
    if (h.startsWith('kevin')) return 'arts';
    if (/\/(alexandria|glossary|catalog|catalogue|museum|bestiary|family)/.test(p)) return 'alexandria';
    if (/\/(history|atlas|inner|outer|campus)/.test(p)) return 'place';
    if (/\/(paintings|cards)/.test(p)) return 'arts';
    if (p.indexOf('/cellmembrane') === 0 || h.startsWith('cellmembrane') || h.startsWith('membrane.')) return 'amoeba';
    return 'hud';
  }
  function famOf(who) {
    if (who === 'cogen' || who === 'hypothesis' || who === 'spore') return 'sporePrint';
    if (who === 'detroit' || who === 'amicus') return 'amicusContra';
    if (who === 'tuebor') return 'defendDetroit';
    if (who === 'science' || who === 'alexandria' || who === 'place' || who === 'arts' || who === 'amoeba') return who;
    return 'oral';
  }
  function uniq(list, i) {
    const s = {};
    return list.filter(function (r) { const h = r[i]; if (s[h]) return false; s[h] = 1; return true; });
  }
  function chip(href, lab, ch) {
    const c = TCOL[ch] || TCOL.i;
    return `<a class="grx-vbtn" href="${href}" style="border-color:${c};color:${c}">${lab}</a>`;
  }
  function wide(list, hrefFn, labFn, chIdx, title) {
    return `<nav class="sn-self-wide"><b>${title}</b>${list.map((r) => chip(hrefFn(r), labFn(r), r[chIdx])).join('')}</nav>`;
  }
  function mount(el, mode) {
    if (!el) return;
    const mine = famOf(face());
    const fam = FAM.find((f) => f.id === mine) || FAM[0];
    const rest = FAM.filter((f) => f.id !== mine).map((f) => chip('https://github.com/' + f.org, 'FAMILY · ' + f.id, f.ch)).join('');
    const papers = wide(uniq(P, 0), (r) => BASE + r[0], (r) => r[0].replace(/_/g, ' ').slice(0, 22), 1, 'coGen · 27');
    const self = wide(uniq(fam.kids, 1), (r) => r[1], (r) => r[0], 2, 'FAMILY · ' + fam.id + ' · here') + `<nav class="sn-self-wide"><b>orgs</b>${rest}</nav>`;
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
    const famEl = document.getElementById('sn-family');
    if (famEl) {
      const mine = famOf(face());
      const fam = FAM.find((f) => f.id === mine) || FAM[0];
      famEl.innerHTML = '<b>FAMILY · ' + fam.id + '</b>' + fam.kids.map((r) => chip(r[1], r[0], r[2])).join('');
    }
    const papers = document.getElementById('sn-cogen-facets');
    if (papers && face() !== 'detroit') mount(papers);
  }
  window.GaiaCogenFacets = { mount, face, famOf, FAM, papers: P, pin };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', pin); else pin();
})();

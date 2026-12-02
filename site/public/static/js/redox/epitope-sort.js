// redox/epitope-sort.js — coGen #14 flattened WIDE. CIS ↻ TRANS ↺ one maze. (<100L)
(function () {
  if (window.GaiaEpitope) return;
  const CIS = [
    { e: 'reality', t: 'is', href: '/senses', label: 'GIS' },
    { e: 'source', t: 'is', href: 'https://nestgate.io/', label: 'nestgate' },
    { e: 'shape', t: 'is', href: '/senses#senses', label: 'SENSES' },
    { e: 'land', t: 'is', href: '/senses#mesh', label: 'mesh' },
    { e: 'maze', t: 'is', href: '/senses#maze', label: 'maze' },
    { e: 'intake', t: 'is', href: 'https://water.primals.eco/', label: 'water' },
    { e: 'investigation', t: 'was', href: '/senses#clutch', label: 'clutch' },
    { e: 'knowledge', t: 'was', href: 'https://sporeprint.primals.eco/', label: 'spore' },
    { e: 'human', t: 'will', href: '/me', label: 'me' },
    { e: 'instrument', t: 'will', href: '/senses#hypothesis', label: 'H₁' },
    { e: 'immune', t: 'will', href: '/senses#membrane', label: 'membrane' }
  ];
  const TRANS = [
    { e: 'source', t: 'is', href: '/', label: 'tube' },
    { e: 'spine', t: 'is', href: '/rss', label: 'rss' },
    { e: 'intake', t: 'is', href: 'https://water.primals.eco/', label: 'water' },
    { e: 'compression', t: 'is', href: 'https://sporeprint.primals.eco/cogen/LOSSY_IS_CREATIVE', label: 'lossy' },
    { e: 'knowledge', t: 'was', href: 'https://sporeprint.primals.eco/', label: 'spore' },
    { e: 'investigation', t: 'was', href: 'https://detroit.primals.eco/', label: 'Cash for Kids' },
    { e: 'mirror', t: 'was', href: 'https://hud.primals.eco/senses', label: 'HUD' },
    { e: 'pore', t: 'will', href: '/', label: 'pore' }
  ];
  const TCOL = { is: '#4ade80', was: '#d4a574', will: '#c084fc' };

  function mount(el, face) {
    if (!el) return;
    const rows = face === 'trans' ? TRANS : CIS;
    const other = face === 'trans' ? 'https://hud.primals.eco/senses' : 'https://nestgate.io/';
    const otherL = face === 'trans' ? 'HUD ↻' : 'nestgate ↺';
    const chips = rows.map((r) => `<a class="grx-vbtn" href="${r.href}" style="border-color:${TCOL[r.t]};color:${TCOL[r.t]}">${r.label}<small> · ${r.e}</small></a>`).join('');
    el.innerHTML = `<nav class="sn-self-wide"><b>EPITOPE · ${String(face || 'cis').toUpperCase()}</b>${chips}
      <a class="grx-vbtn" href="https://sporeprint.primals.eco/cogen/LOSSY_IS_CREATIVE">#12</a>
      <a class="grx-vbtn" href="https://sporeprint.primals.eco/cogen/EPITOPE_SORT_COMPRESSION">#14</a>
      <a class="grx-vbtn" href="${other}">${otherL}</a></nav>`;
  }

  window.GaiaEpitope = { CIS, TRANS, mount, law: 'H(D|tense)<H(D|epitope)<H(D|alpha)<H(D)' };
})();

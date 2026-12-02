// redox/phi-nest.js — Nest H2/H3 into φ cards. Sub-sort the body. The edge is a boundary. (<100L)
(function () {
  if (window.GaiaPhiNest) return;
  const PHI = 1.6180339887;
  function nest(art) {
    if (!art || art.dataset.phi === '1') return;
    art.dataset.phi = '1';
    const face = document.createElement('div'); face.className = 'phi-face';
    const major = document.createElement('div'); major.className = 'phi-major';
    const toc = document.createElement('nav'); toc.className = 'phi-minor';
    toc.innerHTML = '<b>NEST · φ</b>';
    let card = null, inner = null, n = 0;
    [...art.childNodes].forEach(function (node) {
      if (node.nodeType !== 1) { (inner || card || major).appendChild(node); return; }
      const tag = node.tagName;
      if (tag === 'H1') { major.appendChild(node); return; }
      if (tag === 'H2') {
        n += 1; node.id = node.id || 'n' + n;
        card = document.createElement('section'); card.className = 'phi-card'; card.dataset.sort = 'h2';
        inner = null; major.appendChild(card); card.appendChild(node);
        const a = document.createElement('a'); a.href = '#' + node.id; a.className = 'n2'; a.textContent = node.textContent; toc.appendChild(a);
        return;
      }
      if (tag === 'H3' && card) {
        n += 1; node.id = node.id || 'n' + n;
        inner = document.createElement('div'); inner.className = 'phi-nest'; inner.dataset.sort = 'h3';
        card.appendChild(inner); inner.appendChild(node);
        const a = document.createElement('a'); a.href = '#' + node.id; a.className = 'n3'; a.textContent = node.textContent; toc.appendChild(a);
        return;
      }
      (inner || card || major).appendChild(node);
    });
    const nestEl = document.getElementById('sn-nest');
    if (nestEl) {
      nestEl.innerHTML = '<b>ON THIS PAGE</b>';
      [...toc.querySelectorAll('a')].forEach(function (a) { nestEl.appendChild(a); });
      art.replaceChildren(major);
      return;
    }
    face.appendChild(major); face.appendChild(toc);
    art.replaceChildren(face);
  }
  function boot() {
    document.documentElement.style.setProperty('--phi', String(PHI));
    document.querySelectorAll('article.zh-body').forEach(nest);
  }
  window.GaiaPhiNest = { nest, boot, phi: PHI };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

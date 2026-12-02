// redox/resume-phi.js — Golden-ratio CV face. Waveform collapses onto ME. (<100L)
(function () {
  if (window.GaiaResumePhi) return;
  const PHI = 1.6180339887;
  function css() {
    if (document.getElementById('sn-phi-css')) return;
    const s = document.createElement('style'); s.id = 'sn-phi-css';
    s.textContent = `html[data-face=human]{--phi:${PHI}}
html[data-face=human] .sn-wrap{padding-top:calc(var(--rail-t,56px) + 4.236rem)}
html[data-face=human] .phi-face{display:grid;grid-template-columns:1.618fr 1fr;gap:1.618rem;align-items:start;max-width:min(98ch, calc(100vw - 2*var(--rail,56px)));margin-inline:auto}
html[data-face=human] .grx-chiasm,#gaia-vantage-prism{display:none!important}
html[data-face=human] .phi-major{font-size:clamp(15px,1.05vw,18px);line-height:1.618;color:#e8f5e9}
html[data-face=human] .phi-card{background:#09101d;border:1px solid rgba(253,224,71,.38);border-radius:13px;padding:1rem 1.618rem;margin:0 0 1.618rem}
html[data-face=human] .phi-card h2,html[data-face=human] .zh-body h2{color:#fde047;font-size:1.382rem;margin:0 0 .618rem;letter-spacing:.05em}
html[data-face=human] .phi-card h3,html[data-face=human] .zh-body h3{color:#86efac;font-size:1.05rem;margin:.882rem 0 .382rem}
html[data-face=human] .phi-card p,html[data-face=human] .phi-card li{margin:.382rem 0;color:#dbe7f3}
html[data-face=human] .zh-body h1{font-size:2.618rem;color:#fde047;margin:0 0 .382rem;letter-spacing:.04em}
html[data-face=human] .phi-minor{position:sticky;top:calc(var(--rail-t,56px) + 12px)}
html[data-face=human] .phi-hire{display:flex;flex-wrap:wrap;gap:.618rem;margin:.618rem 0 1rem}
html[data-face=human] .phi-hire a.grx-vbtn.active{background:#fde047;color:#041008;font-weight:700}
html[data-face=human] #sn-psi{width:100%;aspect-ratio:1.618/1;display:block;background:#02060e;border:1px solid #fde047;border-radius:10px;cursor:pointer}
html[data-face=human] #gaia-petal-mic,.sn-horizon{display:none!important}
@media(max-width:900px){html[data-face=human] .phi-face{grid-template-columns:1fr}html[data-face=human] .phi-minor{order:-1}}`;
    document.head.appendChild(s);
  }
  function cards(art) {
    const names = ['Who', 'Where', 'What', 'Why', 'Yellowstone', 'Hire / funding', 'Education', 'Technical Experience', 'Other Experience', 'Projects', 'Skills', 'Work doors'];
    [...art.children].forEach((n) => {
      const t = (n.textContent || '').trim();
      if (n.tagName === 'P' && names.includes(t)) { const h = document.createElement('h2'); h.textContent = t; n.replaceWith(h); }
    });
    const wrap = document.createElement('div'); let card = null;
    [...art.children].forEach((n) => {
      if (n.tagName === 'H1') { wrap.appendChild(n); return; }
      if (n.tagName === 'H2') { card = document.createElement('section'); card.className = 'phi-card'; wrap.appendChild(card); }
      (card || wrap).appendChild(n);
    });
    art.replaceChildren(wrap);
  }
  function wave(cv) {
    const ctx = cv.getContext('2d'); let t = 0, col = 0;
    function frame() {
      const w = cv.width, h = cv.height;
      ctx.fillStyle = '#02060e'; ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = 'rgba(253,224,71,.22)'; ctx.beginPath(); ctx.moveTo(0, h / PHI); ctx.lineTo(w, h / PHI); ctx.stroke();
      col = Math.min(1, col + 0.008);
      ctx.beginPath();
      for (let x = 0; x < w; x++) {
        const u = x / w; let y = 0;
        for (let k = 1; k <= 8; k++) y += ((1 - col) / k + (k === 1 ? col : 0)) * Math.sin(u * k * PHI * Math.PI * 2 + t * k * 0.35);
        const env = Math.exp(-((u - 0.618) ** 2) / (0.04 + 0.28 * (1 - col)));
        const py = h / 2 - y * h * 0.26 * (1 - col * 0.35) * (0.35 + 0.65 * env);
        if (x === 0) ctx.moveTo(x, py); else ctx.lineTo(x, py);
      }
      ctx.strokeStyle = `rgba(134,239,172,${0.4 + 0.55 * col})`; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(w * 0.618, h / PHI, 3 + 4 * col, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fde68a'; ctx.font = '11px ui-monospace,monospace'; ctx.fillText(col < 1 ? 'ψ superposition' : 'ME collapsed · φ', 10, 16);
      t += 0.045; requestAnimationFrame(frame);
    }
    cv.addEventListener('click', () => {
      col = 0; document.documentElement.dataset.nest = 'collapse';
      setTimeout(() => { document.documentElement.dataset.nest = 'home'; location.href = '/senses#anderson'; }, 720);
    });
    frame();
  }
  function boot() {
    const here = /\/resume|kevin\./i.test(location.href) || /resume/.test((location.hash || '').toLowerCase()) || document.querySelector('.phi-face, #sn-psi');
    if (!here) return;
    document.documentElement.dataset.face = 'human';
    css();
    const art = document.querySelector('.zh-body, .phi-major');
    if (art) cards(art);
    const cv = document.getElementById('sn-psi');
    if (cv && !cv.dataset.wave) { cv.dataset.wave = '1'; wave(cv); }
    if (window.GaiaNest && window.GaiaNest.seedMe) window.GaiaNest.seedMe();
    if (window.GaiaHibiscus) window.GaiaHibiscus.boot();
  }
  window.GaiaResumePhi = { boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

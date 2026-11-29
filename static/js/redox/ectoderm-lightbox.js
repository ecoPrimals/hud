// redox/ectoderm-lightbox.js — 4th-Seat Painting Lightbox & 1/π Gaze Counter (<100 lines).
(function () {
  if (window.GaiaEctodermLightbox) return;
  const BAND_COL = { red: '#f87171', ox: '#fb923c', green: '#4ade80', blue: '#60a5fa', violet: '#c084fc' };

  function open(p) {
    let m = document.getElementById('grx-art-modal');
    if (m) m.remove();
    const col = BAND_COL[p.band] || '#4ade80';
    m = document.createElement('div');
    m.id = 'grx-art-modal';
    m.style.cssText = 'position:fixed;inset:0;z-index:10020;background:rgba(3,6,12,.9);display:flex;align-items:center;justify-content:center;padding:16px;font-family:monospace';
    m.innerHTML = `
      <div style="max-width:920px;width:100%;background:#09101d;border:1px solid ${col};border-radius:12px;padding:12px;color:#e2e8f0">
        <div class="grx-row" style="margin-bottom:8px">
          <div>
            <b style="color:${col};font-size:12.5px">${p.canonical}</b>
            <span style="font-size:10.5px;color:#94a3b8;margin-left:8px">${p.dim} · tissue: ${p.tissue} · silo healed: ${p.silo} · R6 ${p.deg}°</span>
          </div>
          <button class="grx-mini-btn" id="grx-art-close">✕ Close</button>
        </div>
        <img src="${p.url}" alt="${p.title}" style="width:100%;max-height:74vh;object-fit:contain;border-radius:8px;background:#03060b"/>
      </div>`;
    document.body.appendChild(m);
    m.onclick = (e) => { if (e.target === m || e.target.id === 'grx-art-close') m.remove(); };
  }

  window.GaiaEctodermLightbox = { open, BAND_COL };
})();

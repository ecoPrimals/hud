// redox/ectoderm-skin.js — 365 Eaten Paintings · 5-Band Redox Prism & 1/π Gaze (<100 lines).
(function () {
  if (window.GaiaEctodermSkin) return;
  const st = { data: null, band: 'all', q: '', limit: 36, gazes: 3 };
  const COL = { red: '#f87171', ox: '#fb923c', green: '#4ade80', blue: '#60a5fa', violet: '#c084fc' };

  async function ensureLoaded() {
    if (st.data) return st.data;
    try {
      const r = await fetch('/api/paintings', { cache: 'no-store' });
      st.data = await r.json();
    } catch (_) {
      st.data = { total_eaten: 365, bands: { red: 41, ox: 37, green: 205, blue: 52, violet: 30 }, paintings: [] };
    }
    return st.data;
  }

  function paintHost(host) {
    if (!host || !st.data) return;
    const b = st.data.bands || {};
    const q = st.q.toLowerCase();
    const list = (st.data.paintings || []).filter(p =>
      (st.band === 'all' || p.band === st.band) &&
      (!q || p.name.toLowerCase().includes(q) || p.tissue.includes(q) || p.canonical.toLowerCase().includes(q))
    );
    const tris = (st.gazes * (st.gazes - 1)) / 2;
    host.innerHTML = `
      <div class="grx-card" style="margin-top:8px">
        <div class="grx-row">
          <div>
            <strong style="color:#e9d5ff;font-size:12px">🎨 ECTODERM SKIN · ${st.data.total_eaten || 365} Paintings Eaten &amp; Remade (R6 = 365°)</strong>
            <span style="font-size:10px;color:#94a3b8;margin-left:6px">3 Silos Healed (324+26+15) · 1/π Selectivity · Plasma Triangles: <b>${tris}</b> (k=${st.gazes})</span>
          </div>
          <a href="/paintings" target="_blank" class="grx-mini-btn on">Full 365 Gallery ↗</a>
        </div>
        <div class="grx-row" style="margin-top:7px">
          <div style="display:flex;flex-wrap:wrap;gap:4px">
            <button class="grx-mini-btn ${st.band === 'all' ? 'on' : ''}" data-bd="all">🌈 ALL (${st.data.total_eaten || 365})</button>
            <button class="grx-mini-btn ${st.band === 'red' ? 'on' : ''}" data-bd="red" style="color:#fca5a5">🔴 RED 0D (${b.red || 0})</button>
            <button class="grx-mini-btn ${st.band === 'ox' ? 'on' : ''}" data-bd="ox" style="color:#fdba74">🟠 OX 1D (${b.ox || 0})</button>
            <button class="grx-mini-btn ${st.band === 'green' ? 'on' : ''}" data-bd="green" style="color:#86efac">🟢 GREEN 2D (${b.green || 0})</button>
            <button class="grx-mini-btn ${st.band === 'blue' ? 'on' : ''}" data-bd="blue" style="color:#93c5fd">🔵 BLUE 3D (${b.blue || 0})</button>
            <button class="grx-mini-btn ${st.band === 'violet' ? 'on' : ''}" data-bd="violet" style="color:#d8b4fe">🟣 VIOLET ZK (${b.violet || 0})</button>
          </div>
          <input type="search" placeholder="Search 365 paintings (klein, berry, slapp, tmnt, 4th-seat...)" value="${st.q}" data-art-q="1" style="background:#060b14;border:1px solid #334155;color:#e2e8f0;padding:4px 8px;border-radius:6px;font:10.5px monospace;min-width:240px"/>
        </div>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(138px,1fr));gap:7px;margin-top:8px">
          ${list.slice(0, st.limit).map(p => `
            <div data-art-idx="${p.idx}" style="cursor:pointer;background:#050912;border:1px solid ${COL[p.band] || '#334155'}66;border-radius:7px;overflow:hidden">
              <img src="${p.url}" alt="${p.title}" loading="lazy" style="width:100%;height:88px;object-fit:cover;display:block"/>
              <div style="padding:4px 6px;font-size:9px">
                <div style="color:${COL[p.band] || '#86efac'};font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">R6-${String(p.idx).padStart(3, '0')} · ${p.band.toUpperCase()}</div>
                <div style="color:#cbd5e1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${p.title}</div>
              </div>
            </div>`).join('')}
        </div>
        ${list.length > st.limit ? `<div style="text-align:center;margin-top:8px"><button class="grx-mini-btn on" data-more-art="1">Load More (${st.limit} / ${list.length})</button></div>` : ''}
      </div>`;
  }

  function bind(host) {
    if (!host || host.dataset.ectBound) return;
    host.dataset.ectBound = '1';
    host.addEventListener('click', (ev) => {
      const bd = ev.target.closest('[data-bd]');
      if (bd) { st.band = bd.dataset.bd; st.limit = 36; paintHost(host); }
      if (ev.target.closest('[data-more-art]')) { st.limit += 60; paintHost(host); }
      const card = ev.target.closest('[data-art-idx]');
      if (card && st.data) {
        const p = st.data.paintings.find(x => String(x.idx) === card.dataset.artIdx);
        if (p) { st.gazes += 1; if (window.GaiaEctodermLightbox) window.GaiaEctodermLightbox.open(p); paintHost(host); }
      }
    });
    host.addEventListener('input', (ev) => {
      if (ev.target.dataset.artQ) { st.q = ev.target.value; st.limit = 36; paintHost(host); }
    });
  }

  async function mount(host) { if (host) { bind(host); await ensureLoaded(); paintHost(host); } }
  window.GaiaEctodermSkin = { mount, ensureLoaded };
})();

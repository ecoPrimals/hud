// redox/fog-spotlight.js — bingoCube Fog-of-War (Shadow Masking) & Inverse Spotlight Engine (<100 lines).
(function () {
  if (window.GaiaBingoVeil) return;
  const st = { mode: 'off', x: 0.44, px: 0.5, py: 0.45, cells: [], hash: '' };
  let layer = null;

  function ensureLayer() {
    if (layer) return layer;
    layer = document.createElement('div');
    layer.id = 'gaia-bingocube-veil';
    layer.style.cssText = 'position:fixed;inset:0;z-index:8800;pointer-events:none;transition:opacity .25s';
    document.body.appendChild(layer);
    window.addEventListener('pointermove', (e) => {
      st.px = e.clientX / Math.max(window.innerWidth, 1);
      st.py = e.clientY / Math.max(window.innerHeight, 1);
      if (st.mode === 'spotlight') paint();
    });
    return layer;
  }

  async function syncSubcube() {
    const room = (window.GaiaChiasmCore && window.GaiaChiasmCore.state.roomId) || 'house';
    const d = await fetch(`/api/bingocube/veil?seed=${encodeURIComponent(room)}&x=${st.x}&mode=${st.mode}`, { headers: { 'Accept': 'application/json' } }).then(r => r.json()).catch(() => null);
    if (d && d.cells) { st.cells = d.cells; st.hash = d.commitment_hash || ''; }
    paint();
  }

  function paint() {
    const el = ensureLayer();
    if (st.mode === 'off') { el.style.opacity = '0'; el.innerHTML = ''; el.style.background = 'none'; return; }
    el.style.opacity = '1';
    if (st.mode === 'spotlight') {
      const cx = (st.px * 100).toFixed(1), cy = (st.py * 100).toFixed(1);
      const rad = Math.round(110 + st.x * 190);
      el.innerHTML = `<div style="position:fixed;top:54px;right:14px;background:#08101ee6;border:1px solid #fbbf24;border-radius:8px;padding:4px 9px;font:11px monospace;color:#fde68a">🔦 bingoCube Spotlight · r=${rad}px · ${st.hash.slice(0, 10)}</div>`;
      el.style.background = `radial-gradient(circle ${rad}px at ${cx}% ${cy}%, rgba(251,191,36,0.06) 0%, rgba(56,189,248,0.08) 58%, rgba(3,6,14,0.90) 100%)`;
      return;
    }
    // Fog of War: 5x5 subcube commitment veil — unrevealed cells mask what is underneath in frosted shadow!
    el.style.background = 'none';
    const open = new Set(st.cells.map(c => `${c.r},${c.c}`));
    let cellsHtml = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const revealed = open.has(`${r},${c}`);
        cellsHtml += revealed
          ? `<div style="border:1px dashed rgba(74,222,128,.16)"></div>`
          : `<div style="background:rgba(4,8,17,.86);backdrop-filter:blur(9px);border:1px solid rgba(56,189,248,.16);display:flex;align-items:center;justify-content:center;font:10px monospace;color:#334155">▓ shadow [${r},${c}]</div>`;
      }
    }
    el.innerHTML = `<div style="display:grid;grid-template-columns:repeat(5,1fr);grid-template-rows:repeat(5,1fr);width:100vw;height:100vh">${cellsHtml}</div>
      <div style="position:fixed;top:54px;right:14px;background:#08101ee6;border:1px solid #38bdf8;border-radius:8px;padding:4px 9px;font:11px monospace;color:#7dd3fc">🌫️ bingoCube Fog-of-War · ${st.cells.length}/25 revealed · ${st.hash.slice(0, 10)}</div>`;
  }

  function setMode(m, rx) {
    st.mode = m;
    if (typeof rx === 'number') st.x = Math.max(0.12, Math.min(1.0, rx));
    syncSubcube();
    window.dispatchEvent(new CustomEvent('gaia:veil', { detail: { ...st } }));
  }

  function setRemoteGaze(gx, gy, mode, rx) {
    if (typeof gx === 'number') st.px = gx;
    if (typeof gy === 'number') st.py = gy;
    if (mode && mode !== st.mode) st.mode = mode;
    if (typeof rx === 'number') st.x = rx;
    paint();
  }

  window.GaiaBingoVeil = { state: st, setMode, setRemoteGaze, syncSubcube };
})();

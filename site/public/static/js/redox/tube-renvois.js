// redox/tube-renvois.js — CRT Split-Flap Archive + Diderot-Bush-Nelson Bidirectional Renvois (<100 lines).
(function () {
  if (window.GaiaTubeRenvois) return;
  const st = { code: 'GAIA' };

  async function load(code) {
    if (code) st.code = code.toUpperCase();
    const host = document.getElementById('tube-renvois-stage');
    if (!host) return;
    try {
      const r = await fetch(`/api/renvois?code=${encodeURIComponent(st.code)}`, { cache: 'no-store' });
      const d = await r.json();
      const flaps = d.code.padEnd(8, '·').slice(0, 8).split('').map(ch =>
        `<span style="display:inline-block;padding:6px 9px;margin:0 2px;background:#020617;border:1px solid #fde04788;border-radius:5px;color:#fde047;font:700 15px monospace">${ch}</span>`
      ).join('');
      const btns = (d.all_codes || []).map(c =>
        `<button class="grx-mini-btn ${c === d.code ? 'on' : ''}" data-rv="${c}">${c}</button>`
      ).join(' ');
      const outRows = (d.outbound || []).map(e =>
        `<div style="padding:5px 7px;margin-top:4px;background:#050912;border-left:2px solid #4ade80;border-radius:4px;font-size:10px">
          <span style="color:#94a3b8">${d.code}</span> —[<b style="color:#4ade80">${e.relation}</b>]→ <button class="grx-mini-btn on" data-rv="${e.target}">${e.target}</button>
        </div>`).join('');
      const inRows = (d.inbound || []).map(e =>
        `<div style="padding:5px 7px;margin-top:4px;background:#050912;border-left:2px solid #c084fc;border-radius:4px;font-size:10px">
          <button class="grx-mini-btn" data-rv="${e.source}">${e.source}</button> —[<b style="color:#c084fc">${e.relation}</b>]→ <span style="color:#94a3b8">${d.code}</span>
        </div>`).join('');

      host.innerHTML = `
        <div class="sn-box" style="border-color:#fde04766">
          <h3>
            <span>📺 CRT ARCHIVE &amp; DIDEROT RENVOIS DE CHOSES (Diderot 1751 → Bush 1945 → Nelson 1960s)</span>
            <span class="sn-pill">${d.kind}</span>
          </h3>
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px;margin:8px 0">
            <div>${flaps}</div>
            <div style="display:flex;flex-wrap:wrap;gap:4px">${btns}</div>
          </div>
          <div class="sn-kv"><b style="color:#f8fafc;font-size:12px">${d.title}</b> — ${d.summary}</div>
          <div style="margin-top:8px;padding:8px;background:#050912;border:1px solid #334155;border-radius:7px;font-size:10px;color:#94a3b8">
            <div style="color:#86efac;font-weight:700;margin-bottom:3px">🍄 Live sporePrint Transclusion (<code>sporePrint/content/science/${d.paper}</code>):</div>
            ${d.excerpt}
          </div>
        </div>
        <div class="sn-grid2">
          <div class="sn-box">
            <h3><span>↗ Outbound Typed Edges (Author Declared)</span><span class="sn-pill">${(d.outbound || []).length}</span></h3>
            ${outRows || '<div class="sn-kv" style="color:#64748b">Root sink vertex — see inbound edges →</div>'}
          </div>
          <div class="sn-box">
            <h3 style="color:#e9d5ff"><span>↙ Inbound Xanadu Inverse Edges (System Computed)</span><span class="sn-pill">${(d.inbound || []).length}</span></h3>
            ${inRows || '<div class="sn-kv" style="color:#64748b">Primary source vertex — see outbound edges ←</div>'}
          </div>
        </div>`;
    } catch (_) {}
  }

  function boot() {
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-rv]');
      if (b) load(b.dataset.rv);
    });
    const h = (location.hash || '').replace('#', '').trim();
    load(h || 'GAIA');
  }

  window.GaiaTubeRenvois = { load };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

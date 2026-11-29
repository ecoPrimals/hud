// redox/anderson-rebalance.js — Anderson-QS (Papers 01/43/46/55) + SporePrint/Tailbone Dogfood (<100 lines).
(function () {
  if (window.GaiaAndersonRebalance) return;
  const st = { theta: 28, phi: 18, data: null };

  async function load(host) {
    try {
      const r = await fetch(`/api/anderson?theta=${st.theta}&phi=${st.phi}`, { cache: 'no-store' });
      st.data = await r.json();
      paint(host);
    } catch (_) {}
  }

  function paint(host) {
    if (!host || !st.data) return;
    const d = st.data;
    const tb = d.tailbone || {};
    const modes = (d.modes || []).map(m => {
      const imCol = m.im_residual >= 0 ? '#4ade80' : '#fb923c';
      return `<tr style="border-bottom:1px solid #1e293b">
        <td style="color:#e2e8f0;font-weight:700;padding:3px 4px">${m.mode}</td>
        <td style="padding:3px 4px">${m.d_eff}D</td>
        <td style="padding:3px 4px">${m.L}</td>
        <td style="padding:3px 4px">${m.w_eff}</td>
        <td style="padding:3px 4px;color:#93c5fd">${m.p_pred}</td>
        <td style="padding:3px 4px;color:#86efac">${m.p_obs}</td>
        <td style="padding:3px 4px;color:${imCol}">${m.im_residual >= 0 ? '+' : ''}${m.im_residual}i</td>
      </tr>`;
    }).join('');
    const monos = (d.monolith_queue || []).map(x => `
      <div style="display:flex;justify-content:space-between;padding:4px 6px;margin-top:4px;background:#050912;border-left:2px solid #fb7185;border-radius:4px;font-size:9.6px">
        <span><b>${x.file}</b> <span style="color:#94a3b8">(${x.lines}L · 1D localized)</span></span>
        <span style="color:#fda4af">W=${x.w_eff} · Im=${x.im_cost}i</span>
      </div>`).join('');

    host.innerHTML = `
      <div class="sn-box" style="border-color:#c084fc66">
        <h3>
          <span>⚖️ ANDERSON-QS REBALANCER (Papers 01 · 43 · 46 · 55) ⟂ 🍄 sporePrint &amp; Tailbone Dogfood</span>
          <div style="display:flex;gap:5px">
            <button class="grx-mini-btn on" data-rot="-24,0">⟲ θ-24°</button>
            <button class="grx-mini-btn on" data-rot="24,0">⟳ θ+24°</button>
            <button class="grx-mini-btn" data-rot="0,14">↑ φ+14°</button>
            <button class="grx-mini-btn" data-rot="0,-14">↓ φ-14°</button>
          </div>
        </h3>
        <div class="sn-kv" style="display:flex;flex-wrap:wrap;gap:12px">
          <span>Pielou Evenness: <b style="color:#4ade80">J = ${d.pielou_j}</b></span>
          <span>Disorder: <b style="color:#fde047">W = ${d.w_pop}</b> (W_c = ${d.w_critical})</span>
          <span>Selectivity (Paper 43): <b style="color:#2dd4bf">S = ${d.selectivity_s}</b></span>
          <span>Imaginary Debt (Paper 46): <b style="color:#c084fc">‖Im(P)‖ = ${d.im_magnitude}</b></span>
          <span>Tailbone CNS/PNS: <b>${tb.cns_pns_ratio}</b> (target 1/ln2 = ${tb.target_inv_ln2})</span>
          <span>Periodic Mass: <b style="color:#86efac">C·Fe·N·P·S = ${tb.molar_mass_max} g/mol</b></span>
        </div>
      </div>
      <div class="sn-grid2">
        <div class="sn-box">${d.svg_3d || ''}</div>
        <div class="sn-box">
          <h3><span>🔬 Paper 46 Complex Permeability P(ω) = P_pred + i·ε</span><span class="sn-pill">6 EcoModes</span></h3>
          <table style="width:100%;border-collapse:collapse;font-size:9.8px;color:#cbd5e1">
            <thead><tr style="color:#94a3b8;text-align:left;border-bottom:1px solid #334155"><th>Mode</th><th>d_eff</th><th>L</th><th>W_eff</th><th>P_pred</th><th>P_obs</th><th>Im(ε)</th></tr></thead>
            <tbody>${modes}</tbody>
          </table>
          <div style="margin-top:7px;font-size:9.5px;color:#94a3b8">
            ✅ Redoxed (&lt;100L, 3D extended): <b>${tb.redox_rs_files}</b> Rust files (${tb.redox_rs_lines}L) + <b>${tb.redox_js_files}</b> JS modules (${tb.redox_js_lines}L) + <b>${tb.sporeprint_science_papers}</b> sporePrint science papers
          </div>
        </div>
      </div>
      <div class="sn-box" style="margin-top:8px">
        <h3><span>🔨 Paper 46 Equilibration Queue · High-Disorder 1D Monoliths (.pi / .html / .js &gt; 500L) → Rust Primals</span><span class="sn-pill" style="color:#fda4af;border-color:#fb718566">Compile Inflammation → Bone</span></h3>
        <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:6px">${monos}</div>
      </div>`;
  }

  function mount(host) {
    if (!host) return;
    if (!host.dataset.andBound) {
      host.dataset.andBound = '1';
      host.addEventListener('click', (ev) => {
        const b = ev.target.closest('[data-rot]');
        if (b) {
          const [dt, dp] = b.dataset.rot.split(',').map(Number);
          st.theta = (st.theta + dt + 360) % 360;
          st.phi = Math.max(-75, Math.min(75, st.phi + dp));
          load(host);
        }
      });
    }
    if (st.data) paint(host);
    load(host);
  }

  window.GaiaAndersonRebalance = { mount, load };
})();

// redox/signal-atomic.js — Pure-Rust C·Fe·N·P·S Periodic Chemistry + Campfire |i^π|=1.0 (<100 lines).
(function () {
  if (window.GaiaSignalAtomic) return;

  async function refresh() {
    const host = document.getElementById('sig-atomic-stage');
    if (!host) return;
    try {
      const [sigR, senR] = await Promise.all([
        fetch('/api/signal', { cache: 'no-store' }),
        fetch('/api/senses', { cache: 'no-store' })
      ]);
      const sig = await sigR.json();
      const sen = await senR.json();
      const clk = document.getElementById('sn-utc');
      if (clk && sen.utc) clk.textContent = sen.utc;

      const rows = (sig.elements || []).map(e => `
        <tr style="border-bottom:1px solid #1e293b">
          <td style="padding:4px;font-weight:700;color:#86efac">${e.symbol} · ${e.name}</td>
          <td style="padding:4px">${e.dim}</td>
          <td style="padding:4px">${e.atomic_mass}</td>
          <td style="padding:4px;color:#4ade80">${e.human_mass} g/mol</td>
          <td style="padding:4px;color:#fb7185">${e.bot_mass} g/mol</td>
        </tr>`).join('');

      host.innerHTML = `
        <div class="sn-box" style="border-color:#2dd4bf66">
          <h3>
            <span>🧪 SOVEREIGN SIGNAL · Periodic Molar Chemistry (sporePrint/atomic-tensor) ⟂ Campfire |i^π| = ${sig.human_ceiling_norm}</span>
            <span class="sn-pill">Selectivity 1/π = ${sig.selectivity_inv_pi}</span>
          </h3>
          <div class="sn-kv" style="display:flex;flex-wrap:wrap;gap:14px">
            <span>Sovereign Molecule: <b style="color:#4ade80">${sig.sovereign_molar_mass} / ${sig.max_molar_mass} g/mol</b> (settles into nucleus)</span>
            <span>Bot Carbon Dust: <b style="color:#fb7185">${sig.bot_molar_mass} g/mol</b> (evaporates at perimeter)</span>
            <span>i^π = <b>${sig.i_to_pi.re} + ${sig.i_to_pi.im}i</b> (|i^π| = 1.0000 exact)</span>
            <span>Campfire Humans Heard: <b style="color:#fde047">${sig.human_heard}</b> · Chorus: <b>${sig.chorus_heard}</b></span>
          </div>
        </div>
        <div class="sn-grid2">
          <div class="sn-box">${sig.signal_svg || ''}</div>
          <div class="sn-box">
            <h3><span>⚛️ 5 Elements of Membrane Life</span><span class="sn-pill">C·Fe·N·P·S</span></h3>
            <table style="width:100%;border-collapse:collapse;font-size:10px;color:#cbd5e1">
              <thead><tr style="color:#94a3b8;text-align:left;border-bottom:1px solid #334155"><th>Element</th><th>Behavior Axis</th><th>Atomic</th><th>Sovereign</th><th>Bot Dust</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
        <div style="margin-top:10px">${window.GaiaVineGossipDeck ? window.GaiaVineGossipDeck.render(sen) : ''}</div>`;
    } catch (_) {}
  }

  function boot() {
    refresh();
    setInterval(refresh, 6000);
  }

  window.GaiaSignalAtomic = { refresh };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

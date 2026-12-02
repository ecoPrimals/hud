// redox/atlas-geodesic.js — Pure-Rust Spherical Geodesic Triangle & Solar Time-Travel (<100 lines).
(function () {
  if (window.GaiaAtlasGeodesic) return;
  const st = { ahead: 0 };

  async function load() {
    const host = document.getElementById('atl-geodesic-stage');
    if (!host) return;
    try {
      const r = await fetch(`/api/geodesic?ahead_hours=${st.ahead}`, { cache: 'no-store' });
      const d = await r.json();
      const clk = document.getElementById('sn-utc');
      if (clk && d.sim_utc) clk.textContent = d.sim_utc;

      const legs = (d.legs || []).map(l => `
        <tr style="border-bottom:1px solid #1e293b">
          <td style="padding:4px;color:#86efac;font-weight:700">${l.from} → ${l.to}</td>
          <td style="padding:4px">${l.km.toLocaleString()} km</td>
          <td style="padding:4px">${l.deg}°</td>
          <td style="padding:4px;color:#93c5fd">${l.bearing}°</td>
          <td style="padding:4px;color:#fde047">${l.corner_deg}°</td>
        </tr>`).join('');

      host.innerHTML = `
        <div class="sn-box" style="border-color:#60a5fa66">
          <h3>
            <span>🌍 SOVEREIGN GEODESIC ATLAS · Spherical Trigonometry &amp; Solar Meridian Time-Travel</span>
            <div style="display:flex;gap:4px;flex-wrap:wrap">
              <button class="grx-mini-btn" data-dt="-24">-24h</button>
              <button class="grx-mini-btn" data-dt="-6">-6h</button>
              <button class="grx-mini-btn" data-dt="-1">-1h</button>
              <button class="grx-mini-btn on" data-dt="reset">Now (0h)</button>
              <button class="grx-mini-btn" data-dt="1">+1h</button>
              <button class="grx-mini-btn" data-dt="6">+6h</button>
              <button class="grx-mini-btn" data-dt="24">+24h</button>
            </div>
          </h3>
          <div class="sn-kv" style="display:flex;flex-wrap:wrap;gap:14px">
            <span>Simulated Clock: <b style="color:#fde047">${d.sim_utc}</b> (Δt = ${d.ahead_hours >= 0 ? '+' : ''}${d.ahead_hours}h)</span>
            <span>Subsolar Point: <b>(${d.subsolar.lat}°, ${d.subsolar.lon}°)</b></span>
            <span>Corner Sum: <b style="color:#4ade80">${d.angle_sum_deg}°</b></span>
            <span>Girard Spherical Excess: <b style="color:#c084fc">+${d.spherical_excess_deg}°</b> (proves curved 2-sphere)</span>
          </div>
        </div>
        <div class="sn-grid2">
          <div class="sn-box">${d.atlas_svg || ''}</div>
          <div class="sn-box">
            <h3><span>📐 Great-Circle Geodesic Triangle</span><span class="sn-pill">MI ⇄ GMT ⇄ ALX</span></h3>
            <table style="width:100%;border-collapse:collapse;font-size:10px;color:#cbd5e1">
              <thead><tr style="color:#94a3b8;text-align:left;border-bottom:1px solid #334155"><th>Great-Circle Leg</th><th>Distance</th><th>Arc</th><th>Bearing</th><th>Corner ∠</th></tr></thead>
              <tbody>${legs}</tbody>
            </table>
          </div>
        </div>`;
    } catch (_) {}
  }

  function boot() {
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-dt]');
      if (!b) return;
      st.ahead = b.dataset.dt === 'reset' ? 0 : st.ahead + Number(b.dataset.dt);
      load();
    });
    load();
  }

  window.GaiaAtlasGeodesic = { load };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

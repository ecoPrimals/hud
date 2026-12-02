// redox/nestgate-corona.js — Pure-Rust Ecliptic Sky Corona + 8-Layer CIS/TRANS Tube (<100 lines).
(function () {
  if (window.GaiaNestGateCorona) return;
  const st = { klein: false, data: null, artIdx: 0 };
  const PLANET_ART = [
    '125-gallery-pisort-reality.jpg', '132-backscan-eye-evolution.jpg',
    '135-backscan-mushroom-taxonomy.jpg', '124-gallery-engagement-engine.jpg',
    '129-smell-animal-kingdom.jpg', '131-smell-gut-is-instinct.jpg',
    '126-gallery-background-painter.jpg', '134-backscan-same-tree.jpg'
  ];

  async function load() {
    try {
      const r = await fetch(`/api/nestgate/corona?klein=${st.klein ? '1' : '0'}`, { cache: 'no-store' });
      st.data = await r.json();
      paint();
    } catch (_) {}
  }

  function paint() {
    const host = document.getElementById('ng-corona-stage');
    if (!host || !st.data) return;
    const d = st.data;
    const clk = document.getElementById('sn-utc');
    const hrt = document.getElementById('sn-heart');
    if (clk && d.utc) clk.textContent = d.utc;
    if (hrt) hrt.textContent = `♥ GUT · ${d.beats || 0} beats`;
    document.documentElement.dataset.nestBeats = String(d.beats || 0);
    const artFile = PLANET_ART[st.artIdx % PLANET_ART.length];
    const wanderPills = (d.wander || []).map(w =>
      `<span class="sn-pill" style="font-size:9.5px">${w.body}: ${w.lon}°</span>`
    ).join(' ');

    host.innerHTML = `
      <div class="sn-box" style="border-color:#3dcf6a66">
        <h3>
          <span>⬆ NESTGATE · GUT OUT · GLOBE·BODY RHYTHM (${st.klein ? 'TRANS ⇆ INVERTED' : 'CIS ⇄ NORMAL'})</span>
          <div style="display:flex;gap:5px;flex-wrap:wrap">
            <a href="/ide" class="grx-mini-btn on">⧉ LITHO DESK</a>
            <button class="grx-mini-btn ${st.klein ? 'on' : ''}" data-ng-klein="1">Klein Flip (${st.klein ? 'TRANS' : 'CIS'})</button>
            <button class="grx-mini-btn" data-ng-art="1">4th-Seat Planet</button>
            <a href="/senses#desks" class="grx-mini-btn">HUD desks</a>
          </div>
        </h3>
        <div class="sn-kv" style="margin-bottom:6px;color:#e0b45a">LITHO DESK = IDE of the HUD · this globe·body motion is the GUT strand rhythm the desk inherits</div>
        <div class="sn-kv" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:6px">
          <span>🌙 <b>${d.moon_phase}</b> (${d.moon_lit_pct}% lit)</span>
          ${wanderPills}
        </div>
        <div class="sn-grid2">
          <div>${d.corona_svg || ''}</div>
          <div class="sn-box" style="display:flex;flex-direction:column;justify-content:space-between">
            <div>
              <h3><span>🎨 4th-Seat Planetary Ectoderm</span><span class="sn-pill">#${st.artIdx + 1}/${PLANET_ART.length}</span></h3>
              <img src="/paintings/${artFile}" alt="${artFile}" style="width:100%;height:190px;object-fit:cover;border-radius:8px;border:1px solid #334155"/>
            </div>
            <div class="sn-kv" style="margin-top:6px">8 Concentric Layers pulled around <code>nestgate.io</code> as <b>THE TUBE BODY</b> · <b>${d.primals_alive}/15</b> Rust Primals Live</div>
          </div>
        </div>
      </div>
      <div id="ng-tube-layers" style="margin-top:10px"></div>`;
    if (window.GaiaTubeBoard) window.GaiaTubeBoard.renderInto(document.getElementById('ng-tube-layers'));
  }

  function boot() {
    st.klein = location.hash.includes('klein');
    document.addEventListener('click', (ev) => {
      if (ev.target.closest('[data-ng-klein]')) {
        st.klein = !st.klein;
        if (window.GaiaRedoxBus) window.GaiaRedoxBus.setKlein(st.klein);
        load();
      }
      if (ev.target.closest('[data-ng-art]')) { st.artIdx += 1; paint(); }
    });
    load();
    setInterval(load, 15000);
    if (window.GaiaPiSenses) window.GaiaPiSenses.mount(document.getElementById('ng-pi-globe'));
  }

  window.GaiaNestGateCorona = { load, paint };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

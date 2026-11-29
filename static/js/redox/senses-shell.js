// redox/senses-views.js — Pure-Rust Senses Stage Panes (<100 lines, replaces 3,923L senses.html JS).
(function () {
  if (window.GaiaSensesViews) return;

  function renderPane(tab, data, stage) {
    if (!stage) return;
    const d = data || {};
    const Vine = window.GaiaVineGossipDeck;

    if (tab === 'skunky' || tab === 'senses') {
      stage.innerHTML = `
        ${Vine ? Vine.render(d) : ''}
        <div class="sn-grid2">
          <div class="sn-box">${d.hex_membrane_svg || '<img src="/api/membrane/svg" style="width:100%" alt="19-Hex Membrane"/>'}</div>
          <div class="sn-box">${d.solar_atlas_svg || '<img src="/api/atlas/svg" style="width:100%" alt="Solar Atlas"/>'}</div>
        </div>`;
      return;
    }
    if (tab === 'anderson') {
      stage.innerHTML = `<div id="sn-anderson-mount"></div>`;
      if (window.GaiaAndersonRebalance) window.GaiaAndersonRebalance.mount(document.getElementById('sn-anderson-mount'));
      return;
    }
    if (tab === 'ectoderm') {
      stage.innerHTML = `<div id="sn-ectoderm-mount"></div>`;
      if (window.GaiaEctodermSkin) window.GaiaEctodermSkin.mount(document.getElementById('sn-ectoderm-mount'));
      return;
    }
    if (tab === 'layers') {
      stage.innerHTML = `
        <div class="sn-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
          <span class="sn-kv">⬆ <b>8 Concentric Layers Pulled Up Around nestgate.io as THE TUBE BODY</b> (Cis 0D → Trans 7D)</span>
          <a href="/nestgate" target="_blank" class="grx-mini-btn on">Open Full NestGate Tube ↗</a>
        </div>
        <div id="sn-tube-mount"></div>`;
      if (window.GaiaTubeBoard) window.GaiaTubeBoard.renderInto(document.getElementById('sn-tube-mount'));
      return;
    }
    if (tab === 'membrane') {
      stage.innerHTML = `
        <div class="sn-box">${d.hex_membrane_svg || '<img src="/api/membrane/svg" style="width:100%" alt="19-Hex Membrane"/>'}</div>
        ${Vine ? Vine.render(d) : ''}`;
      return;
    }
    if (tab === 'atlas') {
      stage.innerHTML = `
        <div class="sn-box">${d.solar_atlas_svg || '<img src="/api/atlas/svg" style="width:100%" alt="Solar Atlas"/>'}</div>
        <div class="sn-box" style="margin-top:8px">
          <h3><span>🫀 Pure-Rust Temporal &amp; Cardiac Sense Bus</span><span class="sn-pill">${d.utc || ''}</span></h3>
          <div class="sn-kv">Subsolar: <b>(${(d.solar && d.solar.lat) || 0}°, ${(d.solar && d.solar.lon) || 0}°)</b> · Heart: <b>72 BPM</b> (Beats: ${(d.heart && d.heart.beats) || 0} · Breaths: ${(d.heart && d.heart.breaths) || 0}) · Rust Primals Live: <b>${d.primals_alive || 15}/15</b></div>
        </div>`;
      return;
    }
    if (tab === 'research') {
      stage.innerHTML = `
        <div class="sn-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
          <span class="sn-kv">🔬 <b>Gonzales Pharmacology &amp; Drug-Discovery Engine</b> · TideGlass Cell 2026 NF1 + Anderson-QS + LTEE</span>
          <div style="display:flex;gap:6px"><a href="/gonzales" target="_blank" class="grx-mini-btn on">/gonzales ↗</a><a href="/anderson-lab" target="_blank" class="grx-mini-btn">/anderson-lab ↗</a><a href="/ltee" target="_blank" class="grx-mini-btn">/ltee ↗</a></div>
        </div>
        <iframe class="sn-frame" src="/gonzales" title="Gonzales Pharmacology Engine"></iframe>`;
      return;
    }
    if (tab === 'resume') {
      stage.innerHTML = `
        <div class="sn-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
          <span class="sn-kv">📄 <b>Curriculum Vitae &amp; Sovereign Architecture Portfolio</b></span>
          <div style="display:flex;gap:6px"><a href="/resume" target="_blank" class="grx-mini-btn on">Full Interactive CV ↗</a><a href="/resume-short" target="_blank" class="grx-mini-btn">1-Page Printable PDF ↗</a></div>
        </div>
        <iframe class="sn-frame" src="/resume" title="Interactive Resume"></iframe>`;
      return;
    }
    if (tab === 'chipmunk') {
      stage.innerHTML = `
        <div class="sn-box" style="margin-bottom:8px;display:flex;justify-content:space-between;align-items:center">
          <span class="sn-kv">🐿️ <b>Rapping Chipmunk + 6-VPS Big Band GA Sorter + Beat/Breath RFC 4226 HOTP</b></span>
          <a href="/chipmunk" target="_blank" class="grx-mini-btn on">Open Full /chipmunk Stage ↗</a>
        </div>
        <iframe class="sn-frame" src="/chipmunk" title="Rapping Chipmunk Big Band"></iframe>`;
    }
  }

  window.GaiaSensesViews = { renderPane };
})();

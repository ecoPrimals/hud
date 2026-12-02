// redox/senses-shell.js — HUD stage panes · LITHO DESK lives INSIDE the HUD (<100L)
(function () {
  if (window.GaiaSensesViews) return;

  function renderPane(tab, data, stage) {
    if (!stage) return;
    const d = data || {};
    const Vine = window.GaiaVineGossipDeck;

    // ONE pool: northGate watering-pool (neutrino) ∪ eastGate wateringHole (pony+poll)
    if (tab === 'watering' || tab === 'hole' || tab === 'wateringhole' || tab === 'waterhole' || tab === 'pool' || tab === 'neutrino' || tab === 'water') {
      stage.innerHTML = `<div id="sn-water-mount"></div><div id="sn-watering-mount" style="margin-top:10px"></div>`;
      const goPool = () => window.GaiaWateringPool && window.GaiaWateringPool.mount(document.getElementById('sn-water-mount'));
      if (window.GaiaWateringPool) goPool(); else setTimeout(goPool, 160);
      if (window.GaiaWateringHole) window.GaiaWateringHole.mount(document.getElementById('sn-watering-mount'));
      return;
    }
    // DESK INTO HUD — litho desk is the primary IDE surface inside senses
    if (tab === 'desks' || tab === 'desk' || tab === 'litho' || tab === 'ide') {
      stage.innerHTML = `
        <div class="sn-box" style="border-color:#3aa0ff;margin-bottom:8px">
          <h3><span>LITHO DESK · INSIDE THE HUD</span>
            <span style="display:flex;gap:6px;flex-wrap:wrap">
              <a class="grx-vbtn active" href="/ide">open full ↗</a>
              <a class="grx-vbtn" href="/nestgate">GUT rhythm ↗</a>
              <a class="grx-vbtn" href="/senses#skunky">gossip</a>
            </span>
          </h3>
          <div class="sn-kv" style="color:#e0b45a;margin-bottom:6px">ALL IDE → litho · litho desk → this HUD stage · window pane</div>
          <div id="sn-ide-tri"></div>
        </div>
        <iframe id="sn-litho-frame" title="LITHO DESK" src="/ide?embed=1&in=hud"
          style="width:100%;height:min(72vh,820px);border:1px solid #e0b45a55;border-radius:8px;background:#050302"></iframe>
        <div id="sn-desks-mount" style="margin-top:10px"></div>`;
      if (window.GaiaIdeTri) window.GaiaIdeTri.mount(document.getElementById('sn-ide-tri'));
      if (window.GaiaDesksEyes) window.GaiaDesksEyes.mount(document.getElementById('sn-desks-mount'));
      return;
    }
    if (tab === 'skunky' || tab === 'senses') {
      stage.innerHTML = `
        ${Vine ? Vine.render(d) : ''}
        <div class="sn-grid2">
          <div class="sn-box">${d.hex_membrane_svg || '<img src="/api/membrane/svg" style="width:100%" alt="19-Hex Membrane"/>'}</div>
          <div class="sn-box">${d.solar_atlas_svg || '<img src="/api/atlas/svg" style="width:100%" alt="Solar Atlas"/>'}</div>
        </div>`;
      return;
    }
    if (tab === 'mesh' || tab === 'crosstalk') {
      stage.innerHTML = `<div id="sn-mesh-mount"></div>`;
      if (window.GaiaMeshCrosstalk) window.GaiaMeshCrosstalk.mount(document.getElementById('sn-mesh-mount'));
      return;
    }
    if (tab === 'rain' || tab === 'thymus') {
      stage.innerHTML = `<div id="sn-rain-mount"></div>`;
      if (window.GaiaRainSurface) window.GaiaRainSurface.mount(document.getElementById('sn-rain-mount'));
      return;
    }
    if (tab === 'anderson') {
      stage.innerHTML = `<div id="sn-anderson-mount"></div>`;
      if (window.GaiaAndersonRebalance) window.GaiaAndersonRebalance.mount(document.getElementById('sn-anderson-mount'));
      return;
    }
    if (tab === 'ectoderm') {
      stage.innerHTML = `<div id="sn-spectrum-mount"></div><div id="sn-ectoderm-mount"></div>`;
      if (window.GaiaSpectrum) window.GaiaSpectrum.mount(document.getElementById('sn-spectrum-mount'));
      if (window.GaiaEctodermSkin) window.GaiaEctodermSkin.mount(document.getElementById('sn-ectoderm-mount'));
      return;
    }
    if (tab === 'layers' || tab === 'tube' || tab === 'atlas' || tab === 'globe' || tab === 'sphere' || tab === 'gis') {
      stage.innerHTML = `<div id="sn-perm-mount"></div><div id="sn-pi-win"></div><div id="sn-pi-globe"></div>`;
      if (window.GaiaPerm) window.GaiaPerm.mount(document.getElementById('sn-perm-mount'));
      if (window.GaiaPiWindows) window.GaiaPiWindows.mount(document.getElementById('sn-pi-win'));
      if (window.GaiaPiSenses) window.GaiaPiSenses.mount(document.getElementById('sn-pi-globe'));
      return;
    }
    if (tab === 'membrane') {
      stage.innerHTML = `<div id="sn-perm-mount"></div><div id="sn-membrane-earth"></div><div class="sn-box">${d.hex_membrane_svg || ''}</div>${Vine ? Vine.render(d) : ''}`;
      if (window.GaiaPerm) window.GaiaPerm.mount(document.getElementById('sn-perm-mount'));
      if (window.GaiaMembraneEarth) window.GaiaMembraneEarth.mount(document.getElementById('sn-membrane-earth'));
      return;
    }
    if (tab === 'research') {
      stage.innerHTML = `<div class="sn-box"><h3><span>🔬 research · Anderson-QS living</span></h3></div><div id="sn-anderson-mount"></div>`;
      if (window.GaiaAndersonRebalance) window.GaiaAndersonRebalance.mount(document.getElementById('sn-anderson-mount'));
      return;
    }
    if (tab === 'resume') {
      stage.innerHTML = `<div class="sn-box"><h3><span>📄 CV is TRANS surface</span></h3><div class="sn-kv">kevin.primals.eco is the outer face.</div></div>`;
      return;
    }
    if (tab === 'chipmunk') {
      stage.innerHTML = `<div class="sn-box"><h3><span>🐿️ chipmunk</span></h3><div class="sn-kv">Heard in HUD · litho desk is the IDE.</div></div>`;
    }
  }

  window.GaiaSensesViews = { renderPane };
})();

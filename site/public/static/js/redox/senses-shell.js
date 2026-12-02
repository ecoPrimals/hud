// redox/senses-shell.js — HUD stage panes · LITHO DESK + GAIA@HOME inside HUD (<100L)
(function () {
  if (window.GaiaSensesViews) return;

  // Inline @HOME (CF stale-if-error poisons brand-new /static paths with HTML 200s)
  function mountAtHome(host) {
    if (!host) return;
    const LAW = 'GAIA@HOME — the @ overlays the blue circle. Everything inside the bubble that carries @ is Gaia: localhost, 127.0.0.1, 192.168.4.*, hud.primals.eco, northGate, eastGate.';
    host.innerHTML =
      '<div class="sn-box" style="border-color:#58a6ff66">' +
      '<h3><span>GAIA@HOME · @ on blue bubble</span>' +
      '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="grx-vbtn" href="/senses?at=home#membrane">senses@home</a>' +
      '<a class="grx-vbtn" href="http://192.168.4.248:8080/?at=home" target="_blank" rel="noopener">LAN east :8080 ↗</a>' +
      '</span></h3>' +
      '<p class="sn-kv">' + LAW + ' · collapse: LAN :8080</p>' +
      '<canvas id="athome-globe" width="640" height="360" style="width:100%;max-width:640px;height:auto;background:#08090b;border-radius:8px"></canvas>' +
      '</div>';
    const cv = document.getElementById('athome-globe');
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let t = 0;
    function draw() {
      const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.36;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = '#0a0c10'; ctx.fillRect(0, 0, W, H);
      // Earth disk
      const g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#1a3a5c'); g.addColorStop(1, '#0b1520');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#58a6ff55'; ctx.lineWidth = 2; ctx.stroke();
      // blue home bubble (geode nadir)
      const br = R * (0.18 + 0.02 * Math.sin(t / 18));
      ctx.beginPath(); ctx.arc(cx, cy + R * 0.12, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,166,255,0.35)'; ctx.fill();
      ctx.strokeStyle = '#58a6ff'; ctx.lineWidth = 2; ctx.stroke();
      // @ glyph
      ctx.fillStyle = '#e6edf3'; ctx.font = 'bold ' + Math.floor(br * 1.1) + 'px ui-monospace,monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('@', cx, cy + R * 0.12 + 1);
      ctx.fillStyle = '#58a6ff99'; ctx.font = '11px ui-monospace,monospace';
      ctx.fillText('GAIA@HOME · eastGate paintAtHomeOverlay law', cx, cy + R + 22);
      t++;
      requestAnimationFrame(draw);
    }
    draw();
    window.GaiaAtHome = window.GaiaAtHome || { mount: mountAtHome };
  }

  function renderPane(tab, data, stage) {
    if (!stage) return;
    const d = data || {};
    const Vine = window.GaiaVineGossipDeck;

    if (tab === 'desks' || tab === 'desk' || tab === 'litho' || tab === 'ide') {
      stage.innerHTML = `
        <div class="sn-box" style="border-color:#3aa0ff;margin-bottom:8px">
          <h3><span>LITHO DESK · INSIDE THE HUD</span>
            <span style="display:flex;gap:6px;flex-wrap:wrap">
              <a class="grx-vbtn active" href="/ide">open full ↗</a>
              <a class="grx-vbtn" href="https://nestgate.io/" target="_blank">GUT rhythm ↗</a>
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
    if (tab === 'layers' || tab === 'tube' || tab === 'atlas' || tab === 'globe' || tab === 'sphere' || tab === 'gis' || tab === 'athome' || tab === 'home') {
      stage.innerHTML = `<div id="sn-athome"></div><div id="sn-perm-mount"></div><div id="sn-pi-win"></div><div id="sn-pi-globe"></div>`;
      mountAtHome(document.getElementById('sn-athome'));
      if (window.GaiaPerm) window.GaiaPerm.mount(document.getElementById('sn-perm-mount'));
      if (window.GaiaPiWindows) window.GaiaPiWindows.mount(document.getElementById('sn-pi-win'));
      if (window.GaiaPiSenses) window.GaiaPiSenses.mount(document.getElementById('sn-pi-globe'));
      return;
    }
    if (tab === 'membrane') {
      stage.innerHTML = `<div id="sn-athome"></div><div id="sn-perm-mount"></div><div id="sn-membrane-earth"></div><div class="sn-box">${d.hex_membrane_svg || ''}</div>${Vine ? Vine.render(d) : ''}`;
      mountAtHome(document.getElementById('sn-athome'));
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
      stage.innerHTML =
        '<div class="sn-box" style="border-color:#5ab87a66;margin-bottom:8px">' +
        '<h3><span>🐿️ chipmunk · membrane primal</span>' +
        '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
        '<a class="grx-vbtn" href="/static/chipmunk-face.htm" target="_blank" rel="noopener">full face ↗</a>' +
        '<a class="grx-vbtn" href="https://ecoprimals.github.io/nestgate.io/chipmunk.html" target="_blank" rel="noopener">Pages snapshot ↗</a>' +
        '</span></h3>' +
        '<p class="sn-kv">Mined from ecoPrimals/hud (sporeGate/FORGE) · π-ring · sort · braids · campfire. Live gate is at home.</p></div>' +
        '<iframe id="sn-chipmunk-face" title="chipmunk membrane" src="/static/chipmunk-face.htm"' +
        ' style="width:100%;height:min(78vh,900px);border:1px solid #5ab87a55;border-radius:8px;background:#0d1117"></iframe>';
    }
  }

  window.GaiaSensesViews = { renderPane };
  window.GaiaAtHome = { mount: mountAtHome };
})();

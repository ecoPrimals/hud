// redox/pi-senses-globe.js — One π-tube amalgam: nestgate body + hud CIS + all GIS/globes as SENSES (<100 lines).
(function () {
  if (window.GaiaPiSenses) return;
  let timer = null;

  function mount(el) {
    if (!el) return;
    if (timer) clearInterval(timer);
    async function load() {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      try {
        const d = await fetch('/api/pi', { headers: { Accept: 'application/json' } }).then(r => r.json());
        const lyr = (d.layers || []).map(l =>
          `<span class="sn-pill" style="border-color:${l.face.indexOf('FOLD') >= 0 ? '#fb923c' : '#334155'}">L${l.n} ${l.id} r=${l.r} ${l.pi_label}</span>`
        ).join('');
        el.innerHTML = `
          <div class="sn-box" style="border-color:#fb923c66">
            <h3><span>π SENSES · TUBE BODY · GUT RHYTHM</span>
              <span style="display:flex;gap:6px;flex-wrap:wrap">
                <a class="grx-vbtn active" href="https://nestgate.io/" target="_blank">nestgate GUT ↗</a>
                <a class="grx-vbtn" href="/ide">⧉ LITHO DESK</a>
                <a class="grx-vbtn" href="/senses#desks">HUD desks</a>
                <a class="grx-vbtn" href="/atlas">geodesic ↗</a>
              </span>
            </h3>
            <div class="sn-kv">π = <b>${(d.pi || 3.14159265359).toFixed(8)}</b> · 1/π = <b>${(d.one_over_pi || 0.31831).toFixed(5)}</b> · τ = ${(d.tau || 6.28).toFixed(5)}
              · fold <code>${d.fold_host}</code> @ r=1=π/π · CIS <code>${d.cis_host}</code> · sun-song <b style="color:${d.sun_song_hex}">${d.sun_song_hex}</b> · ${d.utc} · <b>${d.beats}</b> beats → litho desk pulse</div>
            <div style="display:flex;flex-wrap:wrap;gap:5px;margin:8px 0">${lyr}</div>
            <div class="sn-grid2">
              <div>${d.svg || ''}</div>
              <div>${d.solar_svg || ''}</div>
            </div>
            <div class="sn-grid2" style="margin-top:8px">
              <div>${(d.geodesic && d.geodesic.atlas_svg) || ''}</div>
              <div>${(d.gis && d.gis.svg) || ''}</div>
            </div>
            <div class="sn-kv" style="margin-top:8px;color:#94a3b8">${d.unify || ''} · globes: ${(d.globes || []).join(' · ')}</div>
          </div>
          <div id="pi-tube-board"></div>`;
        if (window.GaiaTubeBoard) window.GaiaTubeBoard.renderInto(document.getElementById('pi-tube-board'));
      } catch (_) {}
    }
    load(); timer = setInterval(load, 8000);
  }
  window.GaiaPiSenses = { mount };
})();

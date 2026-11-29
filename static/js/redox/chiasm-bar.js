// redox/chiasm-bar.js — Bottom Trinocular 3-Eye HUD Bar + grapheneGate QR Modal (<100 lines).
(function () {
  if (window.GaiaChiasmBar) return;
  const Core = window.GaiaChiasmCore;
  const Bus = window.GaiaRedoxBus;

  function openQrModal() {
    let m = document.getElementById('grx-qr-modal');
    if (m) { m.remove(); return; }
    const pairUrl = `${location.origin}/senses?chiasm=${encodeURIComponent(Core ? Core.state.roomId : 'house')}&eye=left#ouroboros`;
    m = document.createElement('div');
    m.id = 'grx-qr-modal';
    m.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(3,7,14,.82);display:flex;align-items:center;justify-content:center;font-family:monospace';
    m.innerHTML = `
      <div style="background:#0b1322;border:1px solid #4ade80;border-radius:12px;padding:16px 20px;max-width:410px;color:#e2e8f0;text-align:center">
        <div style="color:#86efac;font-weight:700;font-size:13px;margin-bottom:6px">📱 Pair Left Eye · grapheneGate (Pixel 8a)</div>
        <div style="font-size:10.5px;color:#94a3b8;margin-bottom:10px">Open on mobile to lock L+R Binocular Optic Chiasm with 3rd Eye HUD:</div>
        <div style="padding:10px;background:#050911;border:1px dashed #38bdf8;border-radius:8px;word-break:break-all;font-size:11px;color:#7dd3fc">${pairUrl}</div>
        <div style="margin-top:12px;display:flex;gap:8px;justify-content:center">
          <button class="grx-vbtn active" data-v="local" id="grx-copy-pair">Copy Pair URL</button>
          <button class="grx-vbtn" id="grx-close-pair">Close</button>
        </div>
      </div>`;
    document.body.appendChild(m);
    m.querySelector('#grx-copy-pair').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(pairUrl); };
    m.querySelector('#grx-close-pair').onclick = () => m.remove();
  }

  function render() {
    if (!Core) return;
    let bar = document.getElementById('gaia-chiasm-bar');
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'gaia-chiasm-bar';
      bar.className = 'grx-chiasm';
      document.body.appendChild(bar);
      bar.addEventListener('click', (ev) => {
        const vm = ev.target.closest('[data-vm]');
        if (vm) Core.setViewMode(vm.dataset.vm);
        const vg = ev.target.closest('[data-vg]');
        if (vg && Bus) {
          Bus.setVantage(vg.dataset.vg);
          if (window.GaiaNeuralClient) window.GaiaNeuralClient.loadVantage(vg.dataset.vg);
        }
        if (ev.target.closest('[data-qr]')) openQrModal();
      });
    }
    const cs = Core.state;
    const v = Bus ? Bus.state.vantage : 'local';
    bar.innerHTML = `
      <span style="color:#86efac;font-weight:700">👁 3RD EYE HUD · ${cs.sameEye90 ? '90° SHIFT' : '3D LOCKED'} (${cs.lockPct}%)</span>
      <button class="grx-mini-btn ${v === 'local' ? 'on' : ''}" data-vg="local">🏠 LOCAL</button>
      <button class="grx-mini-btn ${v === 'out' ? 'on' : ''}" data-vg="out">🔭 OUT</button>
      <button class="grx-mini-btn ${v === 'in' ? 'on' : ''}" data-vg="in">🔬 IN</button>
      <button class="grx-mini-btn ${cs.viewMode === 'blink' ? 'on' : ''}" data-vm="blink">L⇄R Blink</button>
      <button class="grx-mini-btn ${cs.viewMode === 'third' ? 'on' : ''}" data-vm="third">Pure 3rd</button>
      <button class="grx-mini-btn ${cs.viewMode === 'twin' ? 'on' : ''}" data-vm="twin">L+R Twin</button>
      <button class="grx-mini-btn" data-qr="1">QR · Pair</button>`;
  }

  function mount() {
    render();
    window.addEventListener('gaia:chiasm', render);
    if (Bus) Bus.subscribe((_s, topic) => { if (topic !== 'pole') render(); });
  }

  window.GaiaChiasmBar = { mount, openQrModal };
})();

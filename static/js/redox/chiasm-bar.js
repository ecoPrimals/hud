// redox/chiasm-bar.js — Trinocular 3-Eye HUD Bar + Chromatic Outer-Web-IN QR + Fog/Spotlight (<100 lines).
(function () {
  if (window.GaiaChiasmBar) return;
  const Core = window.GaiaChiasmCore;
  const Bus = window.GaiaRedoxBus;
  let qrX = 0.36, qrTimer = null, lastSig = '';

  function openQrModal() {
    let m = document.getElementById('grx-qr-modal');
    if (m) { clearInterval(qrTimer); m.remove(); return; }
    const room = encodeURIComponent(Core ? Core.state.roomId : 'house');
    const outerUrl = `https://hud.primals.eco/anchor?room=${room}`;
    m = document.createElement('div');
    m.id = 'grx-qr-modal';
    m.style.cssText = 'position:fixed;inset:0;z-index:10000;background:rgba(3,7,14,.86);display:flex;align-items:center;justify-content:center;font-family:monospace';
    m.innerHTML = `
      <div style="background:#08101e;border:1px solid #38bdf8;border-radius:14px;padding:16px 18px;max-width:420px;width:92vw;color:#e2e8f0;text-align:center">
        <div style="color:#86efac;font-weight:700;font-size:13px">📱 Outer-Web-IN Chromatic bingoCube QR</div>
        <div style="font-size:10.5px;color:#94a3b8;margin:4px 0 8px">Scan on Pixel 8a or iPhone (5G / Wi-Fi) — contacts outer membrane &amp; walks you IN:</div>
        <img id="grx-qr-img" src="/api/qr/svg?room=${room}&x=${qrX}" alt="Chromatic bingoCube QR" style="width:246px;height:270px;margin:0 auto;display:block;border-radius:12px"/>
        <div style="margin:8px 0;font-size:10.5px;color:#7dd3fc">Progressive Reveal x: <input id="grx-qr-rng" type="range" min="16" max="100" value="${Math.round(qrX * 100)}" style="vertical-align:middle;width:130px"/> <span id="grx-qr-xv">${Math.round(qrX * 100)}%</span></div>
        <div style="padding:7px;background:#050811;border:1px dashed #38bdf8;border-radius:8px;word-break:break-all;font-size:10.5px;color:#bae6fd">${outerUrl}</div>
        <div style="margin-top:10px;display:flex;gap:7px;justify-content:center;flex-wrap:wrap">
          <a class="grx-vbtn active" href="/anchor?room=${room}" target="_blank">Open Anchor App</a>
          <button class="grx-vbtn" id="grx-copy-pair">Copy Outer URL</button>
          <button class="grx-vbtn" id="grx-close-pair">Close</button>
        </div>
      </div>`;
    document.body.appendChild(m);
    const upd = (v) => {
      qrX = Math.max(0.16, Math.min(1.0, v));
      const im = m.querySelector('#grx-qr-img');
      if (im) im.src = `/api/qr/svg?room=${room}&x=${qrX.toFixed(2)}`;
      const sp = m.querySelector('#grx-qr-xv');
      if (sp) sp.textContent = `${Math.round(qrX * 100)}%`;
    };
    m.querySelector('#grx-qr-rng').oninput = (e) => upd(Number(e.target.value) / 100);
    m.querySelector('#grx-copy-pair').onclick = () => { navigator.clipboard && navigator.clipboard.writeText(outerUrl); };
    m.querySelector('#grx-close-pair').onclick = () => { clearInterval(qrTimer); m.remove(); };
    qrTimer = setInterval(async () => {
      const st = await fetch(`/chiasm?chiasm=${room}`, { headers: { 'Accept': 'application/json' } }).then(r => r.json()).catch(() => null);
      if (st && (st.trinocular || st.left_paired) && qrX < 1.0) upd(Math.min(1.0, qrX + 0.24));
    }, 1500);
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
        if (vg && Bus) { Bus.setVantage(vg.dataset.vg); window.GaiaNeuralClient && window.GaiaNeuralClient.loadVantage(vg.dataset.vg); }
        const vl = ev.target.closest('[data-veil]');
        if (vl && window.GaiaBingoVeil) {
          const cur = window.GaiaBingoVeil.state.mode;
          lastSig = '';
          window.GaiaBingoVeil.setMode(cur === vl.dataset.veil ? 'off' : vl.dataset.veil);
          render();
        }
        if (ev.target.closest('[data-qr]')) openQrModal();
      });
    }
    const cs = Core.state, v = Bus ? Bus.state.vantage : 'local';
    const vm = (window.GaiaBingoVeil && window.GaiaBingoVeil.state.mode) || 'off';
    const sig = `${cs.lockPct}:${v}:${vm}`;
    if (sig === lastSig) return;
    lastSig = sig;
    bar.innerHTML = `
      <span style="color:#86efac;font-weight:700">👁 π-EYE (${cs.lockPct}%)</span>
      <button class="grx-mini-btn ${v === 'local' ? 'on' : ''}" data-vg="local">🏠 i¹ LOCAL</button>
      <button class="grx-mini-btn ${v === 'out' ? 'on' : ''}" data-vg="out">🔭 i² OUT</button>
      <button class="grx-mini-btn ${v === 'in' ? 'on' : ''}" data-vg="in">🔬 i⁰ IN</button>
      <button class="grx-mini-btn ${v === 'eye' ? 'on' : ''}" data-vg="eye">🎨 i³ 365</button>
      <button class="grx-mini-btn ${vm === 'fog' ? 'on' : ''}" data-veil="fog">🌫️ Fog</button>
      <button class="grx-mini-btn ${vm === 'spotlight' ? 'on' : ''}" data-veil="spotlight">🔦 Spotlight</button>
      <button class="grx-mini-btn" data-qr="1">🌈 QR · Walk-In</button>`;
  }

  function mount() {
    render();
    window.addEventListener('gaia:chiasm', render);
    window.addEventListener('gaia:veil', render);
    if (Bus) Bus.subscribe((_s, topic) => { if (topic !== 'pole') render(); });
  }
  window.GaiaChiasmBar = { mount, openQrModal };
})();

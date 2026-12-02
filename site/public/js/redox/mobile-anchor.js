// redox/mobile-anchor.js — Pixel 8a & iPhone Outer-Web-IN Progressive Anchor PWA (<100 lines).
(function () {
  const qs = new URLSearchParams(location.search);
  const room = qs.get('room') || qs.get('chiasm') || 'house';
  const ua = navigator.userAgent || '';
  const dev = /iPhone|iPad|iPod/i.test(ua) ? '🍎 iPhone · iosGate' : (/Pixel/i.test(ua) ? '📱 Pixel · grapheneGate' : (/Android/i.test(ua) ? '🤖 Android Anchor' : '💻 Browser Anchor'));
  const st = { x: 0.24, gx: 0.5, gy: 0.5, vantage: 'local', veil: 'spotlight', rttMs: 0, locked: false };
  const $ = (id) => document.getElementById(id);
  if ($('anc-device')) $('anc-device').textContent = `${dev} · room:${room}`;

  async function stepWalkIn() {
    const t0 = performance.now();
    try {
      const payload = { chiasm: room, eye: 'left', device: dev, gx: st.gx, gy: st.gy, view: st.veil, vantage: st.vantage, veil: st.veil, reveal_x: st.x, ts: Date.now() };
      const r = await fetch('/chiasm', { method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' }, body: JSON.stringify(payload) }).then(x => x.json());
      st.rttMs = Math.round(performance.now() - t0);
      const near = st.rttMs < 95 ? 0.24 : 0.14;
      st.x = Math.min(1.0, +(st.x + near).toFixed(2));
      st.locked = !!(r.trinocular || r.left_paired || st.x >= 0.85);
      await renderCube();
    } catch (_e) {
      if ($('anc-stage')) $('anc-stage').textContent = 'Re-probing outer membrane https://hud.primals.eco…';
    }
  }

  async function renderCube() {
    const v = await fetch(`/api/bingocube/veil?seed=${encodeURIComponent(room)}&x=${st.x}&mode=${st.veil}`, { headers: { 'Accept': 'application/json' } }).then(r => r.json()).catch(() => null);
    if (!v) return;
    if ($('anc-stage')) $('anc-stage').textContent = `Walk Stage: ${v.walk_stage} · Reveal x=${ (st.x * 100).toFixed(0) }% · RTT ${st.rttMs}ms`;
    if ($('anc-meta')) $('anc-meta').textContent = `BLAKE3 ${v.commitment_hash.slice(0, 16)}… · ${v.revealed_count}/25 subcubes unlocked`;
    const grid = $('anc-cube-grid');
    if (!grid) return;
    const map = {};
    (v.cells || []).forEach(c => { map[`${c.r},${c.c}`] = c; });
    let html = '';
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        const hit = map[`${r},${c}`];
        html += `<div style="aspect-ratio:1;border-radius:6px;border:1px solid ${hit ? hit.glow : '#1e293b'};background:${hit ? hit.ink : '#090e1a'};box-shadow:${hit ? '0 0 10px ' + hit.glow + '55' : 'none'};display:flex;align-items:center;justify-content:center;font-size:9px;color:${hit ? hit.glow : '#334155'}">${hit ? '◈' : '·'}</div>`;
      }
    }
    grid.innerHTML = html;
  }

  function updatePad(nx, ny, label) {
    st.gx = Math.max(0.05, Math.min(0.95, nx));
    st.gy = Math.max(0.05, Math.min(0.95, ny));
    const pad = $('anc-pad');
    if (pad) {
      pad.style.background = `radial-gradient(circle at ${(st.gx * 100).toFixed(1)}% ${(st.gy * 100).toFixed(1)}%, rgba(74,222,128,.38), #050811 66%)`;
      pad.textContent = `${label} · (${(st.gx * 100).toFixed(0)}%, ${(st.gy * 100).toFixed(0)}%) · Veil: ${st.veil.toUpperCase()}`;
    }
  }

  const pad = $('anc-pad');
  if (pad) {
    const onPtr = (e) => {
      const rect = pad.getBoundingClientRect();
      const pt = e.touches ? e.touches[0] : e;
      updatePad((pt.clientX - rect.left) / rect.width, (pt.clientY - rect.top) / rect.height, 'Touch Spotlight');
    };
    pad.addEventListener('pointerdown', onPtr);
    pad.addEventListener('pointermove', (e) => { if (e.buttons || e.pointerType === 'touch') onPtr(e); });
  }

  if ($('anc-gyro-btn')) {
    $('anc-gyro-btn').onclick = async () => {
      if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
        const perm = await DeviceOrientationEvent.requestPermission().catch(() => 'denied');
        if (perm !== 'granted') return;
      }
      window.addEventListener('deviceorientation', (ev) => {
        if (ev.gamma == null || ev.beta == null) return;
        updatePad(0.5 + (ev.gamma / 70), 0.5 + ((ev.beta - 35) / 80), '🧭 Gyro Lock');
      });
      $('anc-gyro-btn').textContent = '🧭 Gyro Active';
    };
  }

  document.addEventListener('click', (ev) => {
    const vb = ev.target.closest('[data-veil]');
    if (vb) { st.veil = vb.dataset.veil; stepWalkIn(); }
    const vg = ev.target.closest('[data-vg]');
    if (vg) {
      st.vantage = vg.dataset.vg;
      document.querySelectorAll('[data-vg]').forEach(b => b.classList.toggle('active', b === vg));
      stepWalkIn();
    }
  });

  stepWalkIn();
  setInterval(stepWalkIn, 1200);
})();

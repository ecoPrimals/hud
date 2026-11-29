// redox/chiasm-core.js — Trinocular 3-Eye Optic Chiasm + Mobile Spotlight Sync (<100 lines).
(function () {
  if (window.GaiaChiasmCore) return;
  const Bus = window.GaiaRedoxBus;
  const params = new URLSearchParams(location.search);
  const isMobile = /Android|Pixel|iPhone|iPad|Mobile/i.test(navigator.userAgent || '');

  const state = {
    roomId: params.get('chiasm') || params.get('room') || 'house',
    role: params.get('eye') || localStorage.getItem('gaia.chiasm.role') || (isMobile ? 'left' : 'right'),
    viewMode: localStorage.getItem('gaia.chiasm.mode') || 'third',
    blinkEye: 'left',
    locked: true,
    lockPct: 86,
    leftPaired: false,
    sameEye90: false,
    remote: null
  };

  const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('gaia_optic_chiasm') : null;
  if (bc) bc.onmessage = (ev) => { if (ev.data && ev.data.eye) state.remote = ev.data; };

  function applyVisualMode() {
    const root = document.getElementById('hud-stage') || document.body;
    if (state.viewMode === 'blink') {
      state.blinkEye = state.blinkEye === 'left' ? 'right' : 'left';
      root.style.filter = state.blinkEye === 'left' ? 'hue-rotate(-4deg) saturate(1.06)' : 'hue-rotate(4deg) saturate(1.06)';
    } else if (state.viewMode === 'twin') {
      root.style.filter = 'contrast(1.04) saturate(1.08)';
    } else {
      root.style.filter = '';
    }
  }

  async function syncChiasm() {
    const payload = {
      chiasm: state.roomId,
      eye: state.role,
      vantage: Bus ? Bus.state.vantage : 'local',
      klein: Bus ? Bus.state.klein : false,
      vergence: 0.88
    };
    if (bc) try { bc.postMessage(payload); } catch (_) {}
    try {
      const r = await fetch('/chiasm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (r.ok) {
        const j = await r.json();
        state.sameEye90 = Boolean(j.same_eye_90deg);
        state.leftPaired = Boolean(j.left_paired);
        state.stereo_locked = Boolean(j.trinocular || j.left_paired);
        state.lockPct = j.trinocular ? Math.max(94, Math.round(j.vergence || 96)) : 86;
        if (j.left_paired && j.left && state.role !== 'left' && window.GaiaBingoVeil) {
          const vm = (j.left.view === 'fog' || j.left.view === 'spotlight' || j.left.view === 'off') ? j.left.view : null;
          window.GaiaBingoVeil.setRemoteGaze(j.left.gx, j.left.gy, vm);
        }
      }
    } catch (_) {}
    window.dispatchEvent(new CustomEvent('gaia:chiasm', { detail: state }));
  }

  function startHeartbeat() {
    setInterval(() => {
      if (Bus) Bus.stepPole(6);
      if (state.viewMode === 'blink') applyVisualMode();
    }, 1000);
    setInterval(syncChiasm, 2200);
    syncChiasm();
  }

  window.GaiaChiasmCore = {
    state,
    setRole(r) {
      state.role = (r === 'left' || r === 'third') ? r : 'right';
      try { localStorage.setItem('gaia.chiasm.role', state.role); } catch (_) {}
      syncChiasm();
    },
    setViewMode(m) {
      state.viewMode = (m === 'blink' || m === 'twin') ? m : 'third';
      try { localStorage.setItem('gaia.chiasm.mode', state.viewMode); } catch (_) {}
      applyVisualMode();
      window.dispatchEvent(new CustomEvent('gaia:chiasm', { detail: state }));
    },
    startHeartbeat
  };
})();

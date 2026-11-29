// redox/bus.js — Shared Reactive State: 4 Seats (i⁰,i¹,i²,i³) + Klein + Hooks (<100 lines).
(function () {
  if (window.GaiaRedoxBus) return;
  const subs = new Set();
  const h = (location.hash || '').toLowerCase();
  const initV = h.includes('vantage=out') ? 'out' : (h.includes('vantage=in') ? 'in' : (h.includes('ectoderm') || h.includes('vantage=eye') ? 'eye' : 'local'));

  const state = {
    vantage: localStorage.getItem('gaia.hud.vantage') || initV || 'local',
    klein: false,
    poleDeg: 0,
    activeLayer: 'skin',
    hooks: { q1: true, q2: false, q3: false },
    cron: { R0: true, R1: false, R2: true, R3: false, R4: false, R5: false, R6: true },
    vantagePayload: null,
    lastRpcResult: null
  };
  state.klein = state.vantage === 'out';

  function emit(topic, detail) {
    subs.forEach(fn => { try { fn(state, topic, detail); } catch (_) {} });
    window.dispatchEvent(new CustomEvent('gaia:redox', { detail: { topic, detail, state } }));
  }

  window.GaiaRedoxBus = {
    state,
    subscribe(fn) { subs.add(fn); return () => subs.delete(fn); },
    emit,
    setVantage(mode) {
      const m = (mode === 'out' || mode === 'in' || mode === 'eye') ? mode : 'local';
      state.vantage = m;
      state.klein = (m === 'out');
      state.hooks.q2 = state.klein;
      try { localStorage.setItem('gaia.hud.vantage', m); } catch (_) {}
      document.documentElement.dataset.hudVantage = m;
      document.documentElement.classList.toggle('gaia-klein-inverted', state.klein);
      window.dispatchEvent(new CustomEvent('gaia:vantage', { detail: { vantage: m, klein: state.klein } }));
      emit('vantage', m);
    },
    setKlein(flag) {
      state.klein = typeof flag === 'boolean' ? flag : !state.klein;
      state.hooks.q2 = state.klein;
      document.documentElement.classList.toggle('gaia-klein-inverted', state.klein);
      emit('klein', state.klein);
    },
    stepPole(deltaDeg) {
      state.poleDeg = ((state.poleDeg + (Number(deltaDeg) || 90)) % 360 + 360) % 360;
      emit('pole', state.poleDeg);
    },
    toggleHook(k) {
      if (k in state.hooks) state.hooks[k] = !state.hooks[k];
      if (k === 'q2') state.klein = state.hooks[k];
      emit('hook', k);
    },
    toggleCron(r) {
      if (r in state.cron) state.cron[r] = !state.cron[r];
      emit('cron', r);
    },
    focusLayer(id) {
      state.activeLayer = id || 'skin';
      emit('layer', state.activeLayer);
    }
  };
  document.documentElement.dataset.hudVantage = state.vantage;
})();

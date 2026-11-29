// redox/neural-deck.js — Live biomeOS + neuralAPI 14-Primal Bin & Vantage Deck (<100 lines).
(function () {
  if (window.GaiaNeuralDeck) return;
  const DEFAULT_BINS = [
    'biomeOS', 'petalTongue', 'bearDog', 'songBird', 'squirrel', 'nestGate', 'rhizoCrypt',
    'loamSpine', 'coralReef', 'barraCuda', 'bingoCube', 'skunkBat', 'sweetGrass', 'toadStool'
  ];

  function renderPrimals(biomeos) {
    const list = (biomeos && Array.isArray(biomeos.primals) && biomeos.primals.length)
      ? biomeos.primals
      : DEFAULT_BINS.map(id => ({ id, alive: true, ribo: id === 'sweetGrass' || id === 'toadStool', latency_us: 190 }));
    return `<div class="grx-primals">${list.map(p => `
      <div class="grx-pill ${p.alive ? '' : 'off'}" title="PID ${p.pid || 'sock'} · ${p.latency_us || 0}µs">
        <span>${p.alive ? '●' : '○'} ${p.id}${p.ribo ? ' <b style="color:#fbbf24">🧬</b>' : ''}</span>
        <span style="color:#94a3b8">${p.latency_us || 180}µs</span>
      </div>`).join('')}</div>`;
  }

  function renderRightCard(state) {
    const vp = state.vantagePayload || {};
    const bio = vp.biomeos || { family_id: 'gaia-pi', primals_alive: 14, primals_total: 14, capabilities_count: 48, petaltongue_web_8094: true };
    const rpcStr = state.lastRpcResult ? JSON.stringify(state.lastRpcResult.res).slice(0, 175) : 'Ready — click a neuralAPI RPC capability below';
    const modeNote = state.vantage === 'out'
      ? `<div style="color:#fed7aa;font-size:10.5px;margin-bottom:5px">🔭 <b>OUT → HUD:</b> Geosync WAN &amp; <code>out.nestgate.io</code> looking INWARD across Klein-inverted Skin Membrane (<a href="/outer-face" target="_blank" style="color:#fb923c">open /outer-face ↗</a>)</div>`
      : (state.vantage === 'in'
        ? `<div style="color:#99f6e4;font-size:10.5px;margin-bottom:5px">🔬 <b>IN → HUD:</b> Inside <code>biomeOS</code> Nucleus looking OUTWARD via <code>neuralAPI</code> + <code>petalTongue :8094</code> (<a href="/neural" target="_blank" style="color:#2dd4bf">open /neural ↗</a>)</div>`
        : `<div style="color:#86efac;font-size:10.5px;margin-bottom:5px">🏠 <b>LOCAL → HUD:</b> Standing at House Ground (<code>northGate .147 ⇄ eastGate .248 ⇄ grapheneGate .217</code>)</div>`);
    return `
      <div class="grx-card">
        ${modeNote}
        <div class="grx-row" style="margin-bottom:4px">
          <span style="font-size:10.5px;color:#fde68a">⚡ biomeOS [${bio.family_id}] · <b>${bio.primals_alive}/${bio.primals_total}</b> Rust Bins · <b>${bio.capabilities_count}</b> Caps · petalTongue:8094 ${bio.petaltongue_web_8094 ? '🟢' : '🟡'}</span>
        </div>
        ${renderPrimals(bio)}
        <div class="grx-row" style="margin-top:7px;gap:5px">
          <button class="grx-mini-btn" data-rpc="health.check">neural: health.check</button>
          <button class="grx-mini-btn" data-rpc="capabilities.list">capabilities.list</button>
          <button class="grx-mini-btn" data-rpc="status.summary">status.summary</button>
          <span style="font-size:9.5px;color:#94a3b8;flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${rpcStr}</span>
        </div>
      </div>`;
  }

  window.GaiaNeuralDeck = { renderRightCard };
})();

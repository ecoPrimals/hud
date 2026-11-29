// redox/neural-deck.js — Live 4-Seat Torus + biomeOS 14-Primal + Berry Core Deck (<100 lines).
(function () {
  if (window.GaiaNeuralDeck) return;
  const DEFAULT_BINS = [
    'biomeOS', 'petalTongue', 'bearDog', 'songBird', 'squirrel', 'nestGate', 'rhizoCrypt',
    'loamSpine', 'coralReef', 'barraCuda', 'bingoCube', 'skunkBat', 'swarmVine', 'sweetGrass', 'toadStool'
  ];

  function renderPrimals(biomeos) {
    const list = (biomeos && Array.isArray(biomeos.primals) && biomeos.primals.length)
      ? biomeos.primals
      : DEFAULT_BINS.map(id => ({ id, alive: true, ribo: id === 'sweetGrass' || id === 'toadStool', g65: id === 'skunkBat' || id === 'swarmVine', latency_us: 185 }));
    return `<div class="grx-primals">${list.map(p => `
      <div class="grx-pill ${p.alive ? '' : 'off'}" title="PID ${p.pid || 'sock'} · ${p.latency_us || 0}µs">
        <span>${p.alive ? '●' : '○'} ${p.id}${p.ribo ? ' <b style="color:#fbbf24">🧬</b>' : ''}${p.g65 ? ' <b style="color:#86efac">🌿</b>' : ''}</span>
        <span style="color:#94a3b8">${p.latency_us || 180}µs</span>
      </div>`).join('')}</div>`;
  }

  function renderRightCard(state) {
    const vp = state.vantagePayload || {};
    const bio = vp.biomeos || { family_id: 'gaia-pi', primals_alive: 15, primals_total: 15, capabilities_count: 128, petaltongue_web_8094: true };
    const artCnt = vp.paintings_eaten || 365;
    const rpcStr = state.lastRpcResult ? JSON.stringify(state.lastRpcResult.res).slice(0, 165) : 'Click a neuralAPI RPC capability below';
    const noteBySeat = {
      out: `<div style="color:#fed7aa;font-size:10.5px;margin-bottom:5px">🔭 <b>i²=-1 · OUTER OUTSIDE (TRANS):</b> 1.7m² Skin Armor (<code>1/π</code> filter) looking IN across Medial Klein Twist (<a href="/outer-face" target="_blank" style="color:#fb923c">/outer-face ↗</a>)</div>`,
      in: `<div style="color:#99f6e4;font-size:10.5px;margin-bottom:5px">🔬 <b>i⁰=+1 · INNER OUTSIDE (CIS):</b> 32m² Gut Sieve + Cochlea + 3-Axis Vestibular + Berry 🔑 Null Core (<a href="/neural" target="_blank" style="color:#2dd4bf">/neural ↗</a>)</div>`,
      eye: `<div style="color:#e9d5ff;font-size:10.5px;margin-bottom:5px">🎨 <b>i³=-i · 4TH SEAT (π PUPIL):</b> All <b>${artCnt}</b> Paintings eaten across 3 silos into 5-Band Redox (<a href="/paintings" target="_blank" style="color:#c084fc">/paintings ↗</a>)</div>`,
      local: `<div style="color:#86efac;font-size:10.5px;margin-bottom:5px">🏠 <b>i¹=+i · MEDIAL KLEIN FOLD:</b> Where Two Outsides Meet · N:<code>nestGate</code>(Mouth) ⇄ E:<code>eastGate</code>(Stomach)</div>`
    };
    return `
      <div class="grx-card">
        ${noteBySeat[state.vantage] || noteBySeat.local}
        <div class="grx-row" style="margin-bottom:4px">
          <span style="font-size:10.2px;color:#fde68a">⚡ biomeOS [${bio.family_id}] · <b>${bio.primals_alive}/${bio.primals_total}</b> Bins · <b>${bio.capabilities_count}</b> Caps · <b>${artCnt}</b> Ectoderm Art · PT:8094 ${bio.petaltongue_web_8094 ? '🟢' : '🟡'}</span>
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

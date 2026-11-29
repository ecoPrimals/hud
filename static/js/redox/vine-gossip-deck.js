// redox/vine-gossip-deck.js — Tower Atomic skunkBat/skunky + swarmVine Gossip Renderer (<100 lines).
(function () {
  if (window.GaiaVineGossipDeck) return;

  function topicEntries(vine, t) {
    const raw = (((vine || {}).topics || {})[t] || {}).result;
    if (Array.isArray(raw)) return raw;
    if (raw && Array.isArray(raw.entries)) return raw.entries;
    return [];
  }

  function renderTopicCard(title, color, entries, countFallback) {
    const cnt = entries.length || countFallback || 0;
    const rows = entries.slice(0, 4).map(e => {
      const k = e.key || e.id || 'entry';
      const og = e.origin_gate || (e.payload && e.payload.gate) || 'local';
      const val = JSON.stringify(e.payload || e).slice(0, 84);
      return `<div style="padding:4px 6px;margin-top:4px;background:#050912;border-left:2px solid ${color};border-radius:4px;font-size:9.5px">
        <div style="color:${color};font-weight:700">${k} <span style="color:#64748b">(${og})</span></div>
        <div style="color:#94a3b8;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${val}</div>
      </div>`;
    }).join('');
    return `<div class="sn-box" style="border-color:${color}44">
      <h3 style="color:${color}"><span>${title}</span><span class="sn-pill" style="border-color:${color}66;color:${color}">${cnt}</span></h3>
      ${rows || `<div style="font-size:9.5px;color:#64748b">Awaiting next G65 gossip pulse…</div>`}
    </div>`;
  }

  function render(data) {
    const d = data || {};
    const tw = d.tower_atomic || {};
    const vn = d.swarmvine_gossip || {};
    const vst = (vn.status && vn.status.result) || {};
    const pre = (tw.vine_bat_preaccept && tw.vine_bat_preaccept.result) || {};
    const maskBin = Number(tw.epitope_mask || 0).toString(2).padStart(6, '0');

    return `
      <div class="sn-box" style="border-color:#4ade8066">
        <h3>
          <span>🦨 TOWER ATOMIC (bearDog + songBird + skunkBat) · skunky Lock-Free Ingest ⟂ 🌿 swarmVine Gossip</span>
          <button class="grx-mini-btn on" data-skunky-pulse="1">🦨 Pulse skunky → swarmVine</button>
        </h3>
        <div class="sn-kv" style="display:flex;flex-wrap:wrap;gap:12px">
          <span>Quorum: <b style="color:#4ade80">${tw.quorum || '3/3'}</b></span>
          <span>bearDog: <b>${tw.beardog ? '🟢' : '⚪'}</b> · songBird: <b>${tw.songbird ? '🟢' : '⚪'}</b> · skunkBat: <b>${tw.skunkbat ? '🟢' : '⚪'} (${tw.skunkbat_latency_us || 0}µs)</b></span>
          <span>Atomic Ingested: <b style="color:#fde047">${tw.atomic_ingested || 0}</b> (Self: ${tw.human_self || 0} · Chorus: ${tw.chorus_bots || 0})</span>
          <span>Epitope Mask: <b style="color:#2dd4bf">0b${maskBin}</b></span>
          <span>vine-bat Pre-Accept: <b style="color:#86efac">${(pre.verdict === 'allow' || pre.suspicious === false) ? 'ALLOW ✓ (8/8 checks)' : 'GUARDED'}</b></span>
          <span>swarmVine (${vn.gate || d.gate || 'gate'}): <b style="color:#c084fc">${vn.alive ? 'LIVE G65' : 'STANDBY'}</b> · ingested=<b>${vst.total_ingested || 0}</b> · nonces=<b>${vst.nonce_history_size || 0}</b></span>
        </div>
      </div>
      <div class="sn-grid3">
        ${renderTopicCard('🗼 topic: tower', '#4ade80', topicEntries(vn, 'tower'), vst.tower_entries)}
        ${renderTopicCard('🌍 topic: data', '#2dd4bf', topicEntries(vn, 'data'), vst.data_entries)}
        ${renderTopicCard('🧠 topic: compute', '#fde047', topicEntries(vn, 'compute'), vst.compute_entries)}
        ${renderTopicCard('🛡️ topic: defense', '#fb7185', topicEntries(vn, 'defense'), vst.defense_entries)}
      </div>`;
  }

  window.GaiaVineGossipDeck = { render };
})();

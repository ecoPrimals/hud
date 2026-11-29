// redox/tube-board.js — 8-Layer CIS ⇄ nestgate.io TUBE BODY ⇄ TRANS Board (<100 lines).
(function () {
  if (window.GaiaTubeBoard) return;
  const Bus = window.GaiaRedoxBus;
  const Data = window.GaiaRedoxLayers;

  function renderInto(host) {
    if (!host || !Bus || !Data) return;
    const s = Bus.state;
    const rows = s.klein ? [...Data.LAYERS].reverse() : Data.LAYERS;
    const leftTitle = s.klein ? 'TRANS · OUTER (Flipped)' : 'CIS · INNER (biomeOS)';
    const rightTitle = s.klein ? 'CIS · INNER (Flipped)' : 'TRANS · OUTER (WAN)';
    host.innerHTML = `
      <div class="grx-card" style="margin:8px 0">
        <div class="grx-row">
          <div>
            <strong style="color:#fde68a;font-size:12px">🧬 THE TUBE BODY · 8 Concentric Layers Pulled Around <code>nestgate.io</code></strong>
            <span style="font-size:10px;color:#94a3b8;margin-left:8px">Vantage: <b>${s.vantage.toUpperCase()}</b> · ${s.klein ? 'Klein-Inverted' : 'Upright Plumb'}</span>
          </div>
          <div style="display:flex;flex-wrap:wrap;gap:4px">
            <button class="grx-mini-btn ${s.hooks.q1 ? 'on' : ''}" data-hk="q1">? signal</button>
            <button class="grx-mini-btn ${s.hooks.q2 ? 'on' : ''}" data-hk="q2">?? klein</button>
            <button class="grx-mini-btn ${s.hooks.q3 ? 'on' : ''}" data-hk="q3">??? bigband</button>
            ${Data.CRON.map(c => `<button class="grx-mini-btn ${s.cron[c.id] ? 'on' : ''}" data-cr="${c.id}" title="${c.hz}">${c.id} ${c.label}</button>`).join('')}
          </div>
        </div>
        <div class="grx-tube" style="font-weight:700;color:#94a3b8;margin-top:8px">
          <div class="grx-cell">⇄ ${leftTitle}</div>
          <div class="grx-cell tube-col" style="color:#fde68a">✚ nestgate.io TUBE BODY (r)</div>
          <div class="grx-cell">${rightTitle} ⇆</div>
        </div>
        ${rows.map(l => {
          const left = s.klein ? l.trans : l.cis;
          const right = s.klein ? l.cis : l.trans;
          const sel = s.activeLayer === l.id ? `outline:1px solid ${l.color};` : '';
          return `
            <div class="grx-tube" data-lyr="${l.id}" style="cursor:pointer;${sel}">
              <div class="grx-cell" style="border-left:3px solid ${l.color}">${left}</div>
              <div class="grx-cell tube-col" style="color:${l.color}">L${l.n} ${l.id.toUpperCase()} · <span style="color:#cbd5e1;font-weight:400">${l.tube} (${l.r})</span></div>
              <div class="grx-cell" style="border-right:3px solid ${l.color};text-align:right">${right}</div>
            </div>`;
        }).join('')}
      </div>`;
  }

  function bindHost(host) {
    if (!host || host.dataset.grxBound) return;
    host.dataset.grxBound = '1';
    host.addEventListener('click', (ev) => {
      const hk = ev.target.closest('[data-hk]');
      if (hk && Bus) return Bus.toggleHook(hk.dataset.hk);
      const cr = ev.target.closest('[data-cr]');
      if (cr && Bus) return Bus.toggleCron(cr.dataset.cr);
      const ly = ev.target.closest('[data-lyr]');
      if (ly && Bus) return Bus.focusLayer(ly.dataset.lyr);
    });
  }

  function mountAll() {
    const targets = [
      document.getElementById('hud-nestgate-layers'),
      document.getElementById('nestgate-tube-layers-host'),
      document.getElementById('layers-tube-mount')
    ].filter(Boolean);
    targets.forEach(t => { bindHost(t); renderInto(t); });
    if (Bus) Bus.subscribe((_s, topic) => {
      if (topic !== 'pole') targets.forEach(renderInto);
    });
  }

  window.GaiaTubeBoard = { mountAll, renderInto };
})();

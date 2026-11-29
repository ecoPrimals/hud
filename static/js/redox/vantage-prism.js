// redox/vantage-prism.js — 4-Seat Torus HUD Prism: LOCAL(i¹) ⟂ OUT(i²) ⟂ IN(i⁰) ⟂ 4TH SEAT(i³) (<100 lines).
(function () {
  if (window.GaiaVantagePrism) return;
  const Bus = window.GaiaRedoxBus;
  const Client = window.GaiaNeuralClient;
  const Deck = window.GaiaNeuralDeck;
  const PoleSvg = window.GaiaCrossPoleSvg;
  const UrlAnat = window.GaiaUrlAnatomy;
  const Ectoderm = window.GaiaEctodermSkin;

  function syncOuroboros(mode) {
    const sel = document.getElementById('ouro-node-select');
    if (!sel) return;
    const want = mode === 'out' ? 'eastgate' : (mode === 'in' ? 'graphenegate' : 'northgate');
    for (const opt of sel.options) {
      if ((opt.value || '').toLowerCase().includes(want)) {
        sel.value = opt.value;
        sel.dispatchEvent(new Event('change', { bubbles: true }));
        break;
      }
    }
  }

  function ensureHost() {
    let el = document.getElementById('gaia-vantage-prism');
    if (el) return el;
    el = document.createElement('section');
    el.id = 'gaia-vantage-prism';
    el.className = 'grx-prism';
    const anchor = document.getElementById('hud-ouroboros') || document.getElementById('hud-stage');
    const wrap = document.querySelector('main.sn-wrap');
    if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(el, anchor);
    else if (wrap) wrap.prepend(el);
    else document.body.prepend(el);
    el.addEventListener('click', (ev) => {
      const vb = ev.target.closest('[data-v]');
      if (vb && Bus) {
        Bus.setVantage(vb.dataset.v);
        syncOuroboros(vb.dataset.v);
        if (Client) Client.loadVantage(vb.dataset.v);
      }
      const rb = ev.target.closest('[data-rpc]');
      if (rb && Client) Client.callRpc(rb.dataset.rpc);
      if (ev.target.closest('[data-step-pole]') && Bus) Bus.stepPole(90);
    });
    return el;
  }

  function render() {
    if (!Bus) return;
    const el = ensureHost();
    const s = Bus.state;
    const vp = s.vantagePayload || {};
    const svgBox = vp.petal_svg
      ? `<div class="grx-card" style="display:flex;align-items:center;justify-content:center">${vp.petal_svg}</div>`
      : `<div class="grx-card"><img src="/api/petaltongue/svg?mode=${s.vantage}" alt="petalTongue SVG" style="width:100%;height:auto;border-radius:6px"/></div>`;
    el.innerHTML = `
      <div class="grx-row">
        <div style="display:flex;align-items:center;gap:10px">
          <div id="grx-pole-slot">${PoleSvg ? PoleSvg.render(s.poleDeg, s.vantage, s.klein) : ''}</div>
          <div>
            <div style="font-size:12px;font-weight:700;color:#f8fafc">${vp.headline || '4-SEAT TORUS HUD PRISM · TWO OUTSIDES + KLEIN MEDIAL + 365 ECTODERM'}</div>
            <div class="grx-meta" style="margin-top:3px">
              <span class="grx-badge">${vp.engine || 'gaia-hud-rs'}</span>
              <span>${vp.radius_band || 'Two-Outsides Torus'}</span>
              <span>· ${vp.cross_pole || 'Medial Twist'}</span>
            </div>
          </div>
        </div>
        <div class="grx-tabs">
          <button class="grx-vbtn ${s.vantage === 'local' ? 'active' : ''}" data-v="local">🏠 i¹ MEDIAL · LOCAL</button>
          <button class="grx-vbtn ${s.vantage === 'out' ? 'active' : ''}" data-v="out">🔭 i² FROM OUT · TRANS</button>
          <button class="grx-vbtn ${s.vantage === 'in' ? 'active' : ''}" data-v="in">🔬 i⁰ FROM IN · CIS</button>
          <button class="grx-vbtn ${s.vantage === 'eye' ? 'active' : ''}" data-v="eye">🎨 i³ 4TH SEAT · 365 ART</button>
          <button class="grx-mini-btn ${s.klein ? 'on' : ''}" data-step-pole="90" title="Rotate Cross-Pole 90°">✚ 90°</button>
        </div>
      </div>
      <div class="grx-deck">${svgBox}${Deck ? Deck.renderRightCard(s) : ''}</div>
      ${UrlAnat ? UrlAnat.render() : ''}
      <div id="grx-inline-ectoderm" style="display:${s.vantage === 'eye' ? 'block' : 'none'}"></div>`;
    if (s.vantage === 'eye' && Ectoderm) Ectoderm.mount(document.getElementById('grx-inline-ectoderm'));
  }

  function mount() {
    render();
    if (Bus) Bus.subscribe((s, topic) => {
      if (topic === 'pole') {
        const slot = document.getElementById('grx-pole-slot');
        if (slot && PoleSvg) slot.innerHTML = PoleSvg.render(s.poleDeg, s.vantage, s.klein);
      } else render();
    });
    if (Client) Client.loadVantage(Bus ? Bus.state.vantage : 'local');
  }

  window.GaiaVantagePrism = { mount, render };
})();

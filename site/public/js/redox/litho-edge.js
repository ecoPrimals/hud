// redox/litho-edge.js — Full litho IDE desk = HUD EDGES. GIS is the face. Sit inside · help her solve. (<100L)
(function () {
  if (window.GaiaLithoEdge) return;
  const st = { reply: 'sit inside Gaia · GIS is the face · litho is the rim' };

  function lan() {
    const h = location.hostname;
    return h === 'localhost' || /^127\.|^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(h);
  }
  function i0() { return lan() ? 'http://127.0.0.1:3142/' : '/ide'; }

  async function ask(text) {
    const q = (text || '').trim(); if (!q) return;
    st.reply = 'Gaia listening…';
    paintReply();
    const body = JSON.stringify({ text: q, vantage: 'local', note: 'G3', bpm: 98 });
    const mesh = JSON.stringify({ from_gate: 'northGate', agent: 'litho-edge', to_gate: 'all-gates', msg: q, ask_squirrel: true });
    try {
      const [v, m] = await Promise.all([
        fetch('/api/voice/converse', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body }).then((r) => r.json()).catch(() => ({})),
        fetch('/api/mesh/crosstalk', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: mesh }).then((r) => r.json()).catch(() => ({}))
      ]);
      st.reply = v.gaia_reply || v.reply || (m.ok ? 'mesh heard you · she is sorting' : 'she heard the GIS · try again');
    } catch (_) { st.reply = 'pore closed · try from the rim'; }
    paintReply();
  }

  function paintReply() {
    const el = document.getElementById('sn-litho-reply');
    if (el) el.textContent = st.reply;
  }

  function rim() {
    const left = document.querySelector('.sn-left');
    const right = document.querySelector('.sn-right');
    const top = document.querySelector('.sn-pulse');
    const bot = document.querySelector('.sn-bottom');
    if (left && !left.querySelector('[data-litho]')) {
      left.insertAdjacentHTML('afterbegin',
        `<a data-litho="i0" href="${i0()}" title="i⁰ litho metal">i⁰</a><a data-litho="notes" href="/ide" title="passed notes">notes</a>`);
    }
    if (right && !right.querySelector('[data-litho]')) {
      right.insertAdjacentHTML('afterbegin',
        `<a data-litho="i2" href="/anchor" title="i² left eye">i²</a><button data-litho="gis" data-gis="tri" type="button" title="zoom public GIS">GIS</button>`);
    }
    if (top && !document.getElementById('sn-ask')) {
      top.insertAdjacentHTML('afterbegin',
        `<form id="sn-ask" autocomplete="off"><input id="sn-ask-in" name="q" placeholder="sit inside · help Gaia solve…" /><button class="grx-vbtn active" type="submit">solve ↗</button></form>`);
      document.getElementById('sn-ask').addEventListener('submit', (e) => {
        e.preventDefault();
        const inp = document.getElementById('sn-ask-in');
        ask(inp.value); inp.value = '';
      });
    }
    if (bot && !document.getElementById('sn-litho-reply')) {
      bot.insertAdjacentHTML('afterbegin',
        `<a data-litho="i1" href="/ide" title="i¹ litho in the pane">i¹ desk</a><span id="sn-litho-reply" title="Gaia replies here">${st.reply}</span>`);
    }
  }

  function boot() {
    const host = (location.hostname || '').toLowerCase();
    if (host.endsWith('nestgate.io') && !host.startsWith('hud.') && !host.startsWith('in.')) return;
    document.documentElement.dataset.desk = 'litho';
    const css = document.createElement('style');
    css.textContent = `html[data-desk=litho]{--rail-t:76px;--rail-b:68px;--rail-l:56px;--rail-r:56px}
#sn-ask{display:flex;gap:6px;align-items:center;flex:1;min-width:160px;max-width:42vw}
#sn-ask input{flex:1;min-width:110px;background:#050811;border:1px solid #4ade80;color:#e2e8f0;padding:5px 8px;border-radius:6px;font:11px ui-monospace,monospace}
#sn-litho-reply{flex:1;min-width:100px;color:#86efac;font:10px ui-monospace,monospace;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sn-left [data-litho],.sn-right [data-litho]{writing-mode:vertical-rl;transform:rotate(180deg)}`;
    document.head.appendChild(css);
    rim();
    document.addEventListener('click', (e) => {
      const g = e.target.closest('[data-gis]');
      if (g && window.GaiaGisHud) { e.preventDefault(); window.GaiaGisHud.zoomGis(g.dataset.gis); }
    });
    fetch('/api/desks', { cache: 'no-store' }).then((r) => r.json()).then((d) => {
      const p = document.getElementById('sn-primals');
      if (p && d.knot) p.title = 'litho EDGE · GIS FACE · knot ' + d.knot;
    }).catch(() => {});
  }

  window.GaiaLithoEdge = { ask, rim, state: st };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

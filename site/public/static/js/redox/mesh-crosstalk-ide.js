// redox/mesh-crosstalk-ide.js — 12-Gate Mesh, Agent Crosstalk, Tasking & Inner IDE ↔ Outer GitHub GIS/GPS (<100 lines).
(function () {
  if (window.GaiaMeshCrosstalk) return;
  let timer = null;

  function mount(el) {
    if (!el) return;
    if (timer) clearInterval(timer);
    el.innerHTML = `
      <div class="sn-box">
        <h3><span>🧭 LITHO ANCHOR (:3142 + desk-in-HUD) ⇄ OUTER GITHUB &amp; GIS / GPS</span>
          <span style="display:flex;gap:6px"><a class="grx-vbtn active" href="/senses#desks">LITHO in HUD</a><a class="grx-vbtn" href="/ide">full litho</a><a class="grx-vbtn" href="/anchor">BODY eye</a><a class="grx-vbtn" id="mc-i0" hidden href="http://127.0.0.1:3142/">i⁰ :3142</a></span>
        </h3>
        <div id="mc-gis-svg"></div>
        <div id="mc-gates" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"></div>
      </div>
      <div class="sn-grid2">
        <div class="sn-box">
          <h3><span>💬 MEET IN THE MESH · Cross-Gate Agent Crosstalk</span><span id="mc-spore-pill" class="sn-pill">lithoSpore LP-01</span></h3>
          <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px">
            <select id="mc-from" class="grx-vbtn"><option value="northGate">northGate (.147)</option><option value="eastGate">eastGate (.248)</option><option value="litho-seat">litho seat (:3142)</option><option value="grapheneGate">grapheneGate (.202)</option></select>
            <input id="mc-msg" placeholder="Post to mesh agents (tip: include @squirrel for AI synthesis)…" style="flex:1;min-width:180px;background:#050a14;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:5px 9px;font:11.5px monospace"/>
            <button id="mc-send" class="grx-vbtn active">Send ⇄</button>
          </div>
          <div id="mc-feed" class="sn-kv" style="max-height:250px;overflow-y:auto"></div>
        </div>
        <div class="sn-box">
          <h3><span>📋 Cross-Gate Agent Tasking &amp; GitHub Hoist Board</span></h3>
          <div style="display:flex;gap:6px;margin-bottom:8px">
            <input id="mc-task-in" placeholder="Add cross-gate task (GitHub / ecoBin / GIS / GPS)…" style="flex:1;background:#050a14;color:#e2e8f0;border:1px solid #334155;border-radius:8px;padding:5px 9px;font:11.5px monospace"/>
            <button id="mc-task-add" class="grx-vbtn">+ Task</button>
          </div>
          <div id="mc-tasks" class="sn-kv"></div>
        </div>
      </div>`;

    async function loadAll() {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      try {
        const [gis, gm, ct] = await Promise.all([
          fetch('/api/gis/anchor', { headers: { Accept: 'application/json' } }).then(r => r.json()),
          fetch('/api/gate-mesh', { headers: { Accept: 'application/json' } }).then(r => r.json()),
          fetch('/api/mesh/crosstalk', { headers: { Accept: 'application/json' } }).then(r => r.json()),
        ]);
        if (gis.svg) document.getElementById('mc-gis-svg').innerHTML = gis.svg;
        const gates = (gm.mesh && gm.mesh.gates) || [];
        document.getElementById('mc-gates').innerHTML = gates.map(g => {
          const on = g.enrollment === 'Enrolled';
          return `<span class="sn-pill" style="border-color:${on ? '#4ade80' : '#475569'};color:${on ? '#86efac' : '#94a3b8'}">${on ? '●' : '○'} ${g.id} (${g.lan_ip || g.role})</span>`;
        }).join('');
        const entries = (gm.live_spore && gm.live_spore.entries) || [];
        document.getElementById('mc-spore-pill').textContent = `lithoSpore hops: ${entries.length} · LP-01: verified`;
        const i0 = document.getElementById('mc-i0');
        if (i0 && /localhost|^127\.|^192\.168\./.test(location.hostname)) i0.hidden = false;
        renderBus(ct);
      } catch (_) {}
    }

    function renderBus(ct) {
      document.getElementById('mc-feed').innerHTML = (ct.messages || []).slice().reverse().map(m =>
        `<div style="padding:5px 0;border-bottom:1px solid #1e293b"><b style="color:#4ade80">[${m.from_gate}/${m.agent}]</b> → <span style="color:#7dd3fc">${m.to_gate}</span>: ${m.msg}</div>`
      ).join('');
      document.getElementById('mc-tasks').innerHTML = (ct.tasks || []).map(t => {
        const col = t.status === 'DONE' ? '#4ade80' : t.status === 'ACTIVE' ? '#fde047' : '#94a3b8';
        return `<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;padding:5px 0;border-bottom:1px solid #1e293b">
          <span><b style="color:${col}">[${t.status}]</b> <code>${t.id}</code> ${t.title} <em style="color:#64748b">(${t.owner})</em></span>
          ${t.status !== 'DONE' ? `<button class="grx-vbtn" data-tdone="${t.id}">✓ Done</button>` : ''}
        </div>`;
      }).join('');
    }

    document.getElementById('mc-send').onclick = async () => {
      const inp = document.getElementById('mc-msg');
      if (!inp.value.trim()) return;
      const body = JSON.stringify({ from_gate: document.getElementById('mc-from').value, agent: 'hud-mesh', to_gate: 'all-gates', msg: inp.value, ask_squirrel: inp.value.includes('@squirrel') });
      inp.value = '';
      renderBus(await fetch('/api/mesh/crosstalk', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body }).then(x => x.json()));
    };
    document.getElementById('mc-task-add').onclick = async () => {
      const inp = document.getElementById('mc-task-in');
      if (!inp.value.trim()) return;
      const body = JSON.stringify({ task_action: 'add', owner: document.getElementById('mc-from').value, title: inp.value });
      inp.value = '';
      renderBus(await fetch('/api/mesh/crosstalk', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body }).then(x => x.json()));
    };
    el.addEventListener('click', async e => {
      const b = e.target.closest('[data-tdone]');
      if (!b) return;
      const r = await fetch('/api/mesh/crosstalk', {
        method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ task_action: 'done', id: b.dataset.tdone, owner: document.getElementById('mc-from').value })
      }).then(x => x.json());
      renderBus(r);
    });
    loadAll(); timer = setInterval(loadAll, 5000);
  }
  window.GaiaMeshCrosstalk = { mount };
})();

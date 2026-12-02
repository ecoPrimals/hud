// redox/talos-maze.js — Talos at the gate · Minotaur never in the maze · tracers on public GIS (<100L)
(function () {
  if (window.GaiaTalosMaze) return;
  function mount(el) {
    if (!el) return;
    el.innerHTML = `<div class="sn-box" style="border-color:#fbbf2455">
      <h3><span>TALOS · GATE · BINGO MAZE</span>
        <span style="display:flex;gap:6px;flex-wrap:wrap">
          <button class="grx-vbtn" data-m="proximity">proximity</button>
          <button class="grx-vbtn" data-m="need">need</button>
          <button class="grx-vbtn" data-m="random">random gate</button>
          <a class="grx-vbtn" href="/hire">Talos / hire</a>
        </span></h3>
      <div class="sn-kv">Humans = high-trust proximity (stay with Talos). Agents and bots = tracers. The Minotaur was never in the labyrinth — the chase is the maze.</div>
      <div id="tm-body" class="sn-kv" style="margin-top:8px">asking the bronze guardian…</div>
    </div>`;
    async function load(mode) {
      const r = await fetch('/api/maze/' + (mode || 'proximity'), { cache: 'no-store' }).then(x => x.json()).catch(() => null);
      const b = document.getElementById('tm-body');
      if (!r || !r.ok) { b.textContent = 'maze dark · prism sleeping'; return; }
      const g = r.gate || {}, n = r.next || {}, c = r.cube || {};
      b.innerHTML = `<div><b style="color:#fbbf24">Talos</b> ${r.talos && r.talos.who} · ${r.talos && r.talos.trust}</div>
        <div><b style="color:#fb7185">Minotaur</b> ${r.minotaur && r.minotaur.where} · ${r.minotaur && r.minotaur.law}</div>
        <div style="margin-top:6px">this cell <b>${g.id}</b> (${g.dc}) · ${g.why}</div>
        <div>next waking prism <b>${n.id}</b> (${n.dc}) when this one sleeps</div>
        <div>bingo cell r${c.r} c${c.c} · ${r.you && r.you.bot}</div>`;
    }
    el.querySelectorAll('[data-m]').forEach(btn => { btn.onclick = () => load(btn.dataset.m); });
    load('proximity');
  }
  window.GaiaTalosMaze = { mount };
})();

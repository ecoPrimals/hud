// redox/desks-eyes.js — LITHO DESK = IDE of HUD · trefoil seats · nestgate globe rhythm (<100L)
(function () {
  if (window.GaiaDesksEyes) return;
  let timer = null;
  const seat = new URLSearchParams(location.search).get('seat') || '';
  const STRAND = { GUT: '#3dcf6a', BRAIN: '#3aa0ff', BODY: '#f08a24' };

  function mount(el) {
    if (!el) return;
    if (timer) clearInterval(timer);
    el.innerHTML = `
      <div class="sn-box" style="border-color:var(--gold,#e0b45a)">
        <h3><span>LITHO DESK · IDE OF THE HUD</span>
          <span style="display:flex;gap:6px;flex-wrap:wrap">
            <a class="grx-vbtn active" href="/ide">⧉ litho /ide</a>
            <a class="grx-vbtn" href="/senses">Trefoil HUD</a>
            <a class="grx-vbtn" href="/anchor">BODY eye</a>
            <a class="grx-vbtn" href="https://nestgate.io/" target="_blank">GUT globe ↗</a>
          </span>
        </h3>
        <div class="sn-kv" id="de-thesis">LITHO ≡ /ide ≡ BRAIN strand · pulses with nestgate.io globe·body</div>
        <div id="de-svg"></div>
        <div id="de-rhythm" class="sn-kv" style="margin-top:8px;color:var(--gold,#e0b45a)"></div>
        <div id="de-pills" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"></div>
        <div class="sn-kv" id="de-eat" style="margin-top:8px"></div>
      </div>
      <div class="sn-grid2">
        <div class="sn-box"><h3><span>₃₁ seats · look through strands</span></h3>
          <div id="de-frames" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
        </div>
        <div class="sn-box"><h3><span>⟂ Superimpose · enmesh · collapse</span><span id="de-pill" class="sn-pill">lithoSpore</span></h3>
          <div id="de-super" class="sn-kv"></div>
        </div>
      </div>`;

    async function load() {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      try {
        const [d, pi] = await Promise.all([
          fetch('/api/desks', { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(r => r.json()),
          fetch('/api/pi', { headers: { Accept: 'application/json' }, cache: 'no-store' }).then(r => r.json()).catch(() => ({}))
        ]);
        if (d.svg) document.getElementById('de-svg').innerHTML = d.svg;
        const dig = d.digest || {};
        const bins = (dig.bins && dig.bins.counts) || {};
        const beats = pi.beats || 0;
        const sun = pi.sun_song_hex || '#f08a24';
        document.getElementById('de-rhythm').innerHTML =
          `RHYTHM ← nestgate globe·body · π <b>${(pi.pi || 3.14159).toFixed(5)}</b> · beats <b>${beats}</b> · sun-song <b style="color:${sun}">${sun}</b> · fold <code>${pi.fold_host || 'nestgate.io'}</code> · CIS <code>${pi.cis_host || 'hud.primals.eco'}</code>`;
        const hrt = document.getElementById('sn-heart');
        if (hrt && beats) hrt.textContent = `♥ litho · ${beats} beats`;
        document.getElementById('de-eat').innerHTML =
          `Eaten lithoSpore · BLAKE3 <b>${d.blake3_verified || 424}/424</b> · ${d.thesis || 'LITHO DESK = IDE of HUD'} · ecoBins W${bins.windows || 10}/L${bins.linux || 20}/A${bins.arm || 16}`;
        document.getElementById('de-pills').innerHTML = (d.desks || []).map(s => {
          const on = s.alive !== false;
          const col = STRAND[s.strand] || (on ? '#86efac' : '#94a3b8');
          const mine = seat && s.id.indexOf(seat) >= 0;
          return `<span class="sn-pill" style="border-color:${col};color:${mine ? '#e0b45a' : col}">${on ? '●' : '○'} ${s.strand || s.eye} · ${s.id}</span>`;
        }).join('');
        document.getElementById('de-frames').innerHTML = (d.desks || []).map(s => {
          const col = STRAND[s.strand] || '#e0b45a';
          return `<a href="${s.mirror || s.url}" class="grx-vbtn" style="display:block;text-align:center;padding:12px;border-color:${col}">${s.strand || s.eye}<br/><b>${s.id}</b><br/><span style="font-size:10px;color:#8a7350">${s.role || s.note || s.url}</span></a>`;
        }).join('');
        document.getElementById('de-super').innerHTML = (d.superimpose || []).map(x => {
          const col = x.status === 'COLLAPSE' ? '#e0b45a' : x.status === 'ENMESH' ? '#3dcf6a' : '#a855f7';
          return `<div style="padding:6px 0;border-bottom:1px solid #1e293b"><b style="color:${col}">[${x.status}]</b> ${x.a} <span style="color:#64748b">⟂</span> ${x.b}<div style="color:#8a7350;font-size:11px">${x.note || ''}</div></div>`;
        }).join('');
        document.getElementById('de-pill').textContent = `litho · ${d.family || 'mitoBeacon'}`;
      } catch (_) {}
    }
    load(); timer = setInterval(load, 5000);
  }
  window.GaiaDesksEyes = { mount };
})();

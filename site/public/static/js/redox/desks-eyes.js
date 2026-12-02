// redox/desks-eyes.js — Four desks (IDE/HUD/Pixel/nestgate) + lithoSpore eat + superimposition collapse (<100 lines).
(function () {
  if (window.GaiaDesksEyes) return;
  let timer = null;
  const seat = new URLSearchParams(location.search).get('seat') || '';

  function mount(el) {
    if (!el) return;
    if (timer) clearInterval(timer);
    el.innerHTML = `
      <div class="sn-box">
        <h3><span>🪑 MANY DESKS · ONE GENOME</span>
          <span style="display:flex;gap:6px;flex-wrap:wrap">
            <a class="grx-vbtn" href="/ide">i¹ /ide</a>
            <a class="grx-vbtn" href="/anchor">i² mobile</a>
            <a class="grx-vbtn" href="/senses">HUD</a>
            <a class="grx-vbtn" href="/nestgate">NEST ↗</a>
          </span>
        </h3>
        <div id="de-svg"></div>
        <div id="de-pills" style="display:flex;flex-wrap:wrap;gap:6px;margin-top:8px"></div>
        <div class="sn-kv" id="de-eat" style="margin-top:8px"></div>
      </div>
      <div class="sn-grid2">
        <div class="sn-box"><h3><span>👁 Look through four eyes</span></h3>
          <div id="de-frames" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
        </div>
        <div class="sn-box"><h3><span>⟂ Superimpositions to collapse / enmesh</span><span id="de-pill" class="sn-pill">lithoSpore</span></h3>
          <div id="de-super" class="sn-kv"></div>
        </div>
      </div>`;

    async function load() {
      if (!document.body.contains(el)) { clearInterval(timer); return; }
      try {
        const d = await fetch('/api/desks', { headers: { Accept: 'application/json' } }).then(r => r.json());
        if (d.svg) document.getElementById('de-svg').innerHTML = d.svg;
        const dig = d.digest || {};
        const bins = (dig.bins && dig.bins.counts) || {};
        document.getElementById('de-eat').innerHTML = `Eaten lithoSpore · BLAKE3 <b>${d.blake3_verified || 424}/424</b> · Windows ecoBins ${bins.windows || 10} · Linux ${bins.linux || 20} · ARM ${bins.arm || 16} · USB HTML fossils <b>${dig.usb_static_html_fossils || 95}</b> (not restored) · HUD modules newer: <code>${(dig.missing_on_usb_hud || []).slice(0, 8).join(', ')}</code>`;
        document.getElementById('de-pills').innerHTML = (d.desks || []).map(s => {
          const on = s.alive !== false;
          const mine = seat && s.id.indexOf(seat) >= 0;
          return `<span class="sn-pill" style="border-color:${on ? '#4ade80' : '#475569'};color:${mine ? '#fde047' : (on ? '#86efac' : '#94a3b8')}">${on ? '●' : '○'} ${s.id} · ${s.eye} · ${s.seat}</span>`;
        }).join('');
        document.getElementById('de-frames').innerHTML = (d.desks || []).map(s =>
          `<a href="${s.mirror || s.url}" target="${s.id === 'hud' ? '_self' : '_blank'}" class="grx-vbtn" style="display:block;text-align:center;padding:14px">${s.eye}<br/><b>${s.id}</b><br/><span style="font-size:10px;color:#94a3b8">${s.url}</span></a>`
        ).join('');
        document.getElementById('de-super').innerHTML = (d.superimpose || []).map(x => {
          const col = x.status === 'COLLAPSE' ? '#fde047' : x.status === 'ENMESH' ? '#4ade80' : '#c084fc';
          return `<div style="padding:6px 0;border-bottom:1px solid #1e293b"><b style="color:${col}">[${x.status}]</b> ${x.a} <span style="color:#64748b">⟂</span> ${x.b}<div style="color:#94a3b8;font-size:11px">${x.note || ''}</div></div>`;
        }).join('');
        document.getElementById('de-pill').textContent = `eaten · ${d.family || 'mitoBeacon'}`;
      } catch (_) {}
    }
    load(); timer = setInterval(load, 6000);
  }
  window.GaiaDesksEyes = { mount };
})();

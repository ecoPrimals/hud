// redox/membrane-earth.js — periplasm + GAIA@HOME @ bubble (CF-safe path) (<100L)
(function () {
  if (window.GaiaMembraneEarth) return;
  function inner() { return /^(127\.|localhost)/i.test(location.hostname); }

  function paintAtHome(cv) {
    if (!cv) return;
    const ctx = cv.getContext('2d');
    let t = 0;
    (function draw() {
      const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.36;
      ctx.fillStyle = '#08090b'; ctx.fillRect(0, 0, W, H);
      const g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#1a3a5c'); g.addColorStop(1, '#0b1520');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#58a6ff55'; ctx.lineWidth = 2; ctx.stroke();
      const br = R * (0.18 + 0.02 * Math.sin(t / 18));
      ctx.beginPath(); ctx.arc(cx, cy + R * 0.12, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,166,255,0.35)'; ctx.fill();
      ctx.strokeStyle = '#58a6ff'; ctx.stroke();
      ctx.fillStyle = '#e6edf3'; ctx.font = 'bold ' + Math.floor(br * 1.1) + 'px ui-monospace,monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('@', cx, cy + R * 0.12 + 1);
      ctx.fillStyle = '#58a6ff99'; ctx.font = '11px ui-monospace,monospace';
      ctx.fillText('GAIA@HOME · @ overlays blue bubble · eastGate law', cx, cy + R + 22);
      t++; requestAnimationFrame(draw);
    })();
  }

  function mount(host) {
    if (!host) return;
    const home =
      '<div class="sn-box" style="border-color:#58a6ff66;margin-bottom:8px">' +
      '<h3><span>GAIA@HOME · @ on blue bubble</span>' +
      '<span style="display:flex;gap:6px;flex-wrap:wrap">' +
      '<a class="grx-vbtn" href="/senses?at=home#membrane">senses@home</a>' +
      '<a class="grx-vbtn" href="http://192.168.4.248:8080/?at=home" target="_blank" rel="noopener">LAN east :8080 ↗</a></span></h3>' +
      '<p class="sn-kv">GAIA@HOME — the @ overlays the blue circle. localhost · 192.168.4.* · hud.primals.eco · gates are Gaia inside the bubble.</p>' +
      '<canvas id="athome-globe" width="640" height="360" style="width:100%;max-width:640px;height:auto;background:#08090b;border-radius:8px"></canvas></div>';
    host.innerHTML = home + '<div id="sn-membrane-peri"></div>';
    paintAtHome(document.getElementById('athome-globe'));
    const peri = document.getElementById('sn-membrane-peri') || host;
    Promise.all([
      fetch('/api/orgs', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch('/api/gis/cloud', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch('/api/roll', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}))
    ]).then(([org, gis, roll]) => {
      const cm = org.cellMembrane || {};
      const nodes = (gis.cloud && gis.cloud.nodes) || [];
      const tri = (gis.cloud && gis.cloud.triangle) || {};
      const pubs = nodes.map((n) =>
        `<div class="sn-kv">${n.id} · ${n.provider} · ${n.status} · ${n.ip || 'awaiting IP'} · ${n.dc} · ${n.lat},${n.lon}</div>`
      ).join('');
      const cat = (roll.catalog && roll.catalog.handles) || [];
      const got = roll.admitted || [];
      const rows = cat.map((h) => {
        const a = got.find((x) => x.handle === h.id);
        return `<div class="sn-kv">${h.id} · ${h.kind} · ${a ? 'admitted fp ' + a.fp : h.state} · <i>${h.scope}</i></div>`;
      }).join('');
      peri.innerHTML = `<div class="sn-box" style="border-color:var(--band-green)">
        <h3><span>🧬 public periplasm · LAN private</span><span class="sn-pill">${inner() ? 'INNER' : 'WAN · public VPS'}</span></h3>
        <div class="sn-kv">triangle ${tri.sphere_pct || '?'}% of sphere · ${tri.lon_span_deg || '?'}° longitude · ${cm.permeability || 'selective'}</div>
        ${pubs}${rows}
        ${inner() ? '<textarea id="gaia-roll" rows="4" placeholder="hetzner.token=…\\nvultr.api=…"></textarea><button type="button" id="gaia-admit">admit</button><div id="gaia-fp" class="sn-kv"></div>' : '<div class="sn-kv">WAN · handles only · admit is inner loopback / chat</div>'}
      </div><div class="sn-box">${gis.svg || ''}</div>`;
      const btn = peri.querySelector('#gaia-admit');
      if (btn) btn.onclick = function () {
        const roll = peri.querySelector('#gaia-roll').value;
        fetch('/api/librarian', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ roll: roll }) })
          .then((r) => r.json()).then((j) => {
            peri.querySelector('#gaia-fp').textContent = JSON.stringify(j).slice(0, 480);
            peri.querySelector('#gaia-roll').value = '';
          });
      };
    });
  }

  window.GaiaMembraneEarth = { mount: mount };
  // Deep-link: ?at=home or #home → open membrane tab once HUD boots
  try {
    const q = new URLSearchParams(location.search || '');
    const h = (location.hash || '').replace('#', '').toLowerCase();
    if (/^(home|1|true|yes)$/i.test(q.get('at') || '') || ['home', 'athome', 'gaiaathome', 'membrane'].includes(h)) {
      document.addEventListener('DOMContentLoaded', function () {
        setTimeout(function () { if (window.hudOne && window.hudOne.show) window.hudOne.show('membrane'); }, 200);
      });
    }
  } catch (_) {}
})();

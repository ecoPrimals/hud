// redox/shadow-cast.js — Welcome every WAN visitor. Back-shadow country onto Dual Totality. Never IPs. (<100L)
(function () {
  if (window.GaiaShadowCast) return;
  function pill(d) {
    let el = document.getElementById('gaia-welcome');
    if (!el) {
      el = document.createElement('div'); el.id = 'gaia-welcome';
      el.style.cssText = 'position:sticky;top:0;z-index:40;padding:8px 14px;background:#0b1220ee;border-bottom:1px solid #fde04766;color:#fde047;font:12px ui-monospace,monospace;display:flex;gap:10px;flex-wrap:wrap;align-items:center';
      document.body.insertBefore(el, document.body.firstChild);
    }
    const you = d.you || 'WAN';
    const n = (d.pins || []).length;
    const face = d.face || 'golgiSydney';
    el.innerHTML = `<span>welcome · ${you}</span><span class="sn-pill">${n} shadows on Terra</span><span>face ${face} · nearest CF PoP</span><a class="grx-vbtn" href="https://hud.primals.eco/senses">⊞ GIS HUD</a>`;
  }
  function ontoGlobe(d) {
    const B = window.__GaiaOuroBase; if (!B || !B.state) return;
    const GIS = B.state.gisPins || [];
    const keep = GIS.filter((p) => p && p.kind !== 'visitor');
    const vis = (d.pins || []).map((p) => ({ id: p.id, lat: p.lat, lon: p.lon, col: p.you ? '#fde047' : '#67e8f9', kind: 'visitor' }));
    B.state.gisPins = keep.concat(vis);
    if (window.GaiaEarthAmalgam && window.GaiaEarthAmalgam.merge) window.GaiaEarthAmalgam.merge(vis);
  }
  async function beat() {
    try {
      const d = await fetch('/api/shadow', { cache: 'no-store' }).then((r) => r.json());
      if (!d || !d.ok) return;
      pill(d); ontoGlobe(d);
    } catch (_) {}
  }
  window.GaiaShadowCast = { beat };
  const h = (location.hostname || '').toLowerCase();
  if (h.startsWith('detroit.') || h.startsWith('publicrecord.') || h.startsWith('gorilla.') || h.startsWith('clutch.')) return;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', beat); else beat();
  setInterval(beat, 8000);
})();

// redox/hubble-nadir.js — Gaia null at Earth core. π-bodies + HUD rotate on her polar axis. (<100L)
(function () {
  if (window.GaiaHubbleNadir) return;
  let raf = 0;

  function lockChiasm(d) {
    const Core = window.GaiaChiasmCore;
    if (!Core || !Core.state) return;
    const s = Core.state;
    s.locked = Boolean(d.lock);
    s.stereo_locked = Boolean(d.lock);
    s.lockPct = d.lock_pct || (d.lock ? 96 : 78);
    s.axis = 'gaia-null';
    window.dispatchEvent(new CustomEvent('gaia:chiasm', { detail: s }));
  }

  function mercatorFront() {
    const Ob = window.GaiaOuroborosHUD;
    if (Ob && typeof Ob.setMode === 'function') Ob.setMode('dual');
    if (window.hudOne && typeof window.hudOne.show === 'function') window.hudOne.show('ouroboros');
  }

  function spin() {
    const deg = (Date.now() / 1000 / 240) * 360;
    const g = document.getElementById('gaia-pi-bodies');
    if (g) g.setAttribute('transform', 'rotate(' + (deg % 360).toFixed(2) + ' 340 128)');
    document.documentElement.style.setProperty('--gaia-spin', (deg % 360).toFixed(2) + 'deg');
    raf = requestAnimationFrame(spin);
  }

  function paint(host, d) {
    const lock = d.lock ? 'LOCKED' : 'SEEKING';
    const col = d.lock ? '#4ade80' : '#fbbf24';
    const law = (d.pi_bodies && d.pi_bodies.law) || 'π-bodies anchor each other around her';
    host.innerHTML = `<div class="sn-box" style="border-color:${col}">
      <h3><span>⚫ Gaia null · Earth core iris</span><span class="sn-pill" style="color:${col}">${lock} ${d.lock_pct || 0}%</span></h3>
      <div class="sn-kv">CROSS-AXIS Polaris N · NULL core · solar iris S · OUTER celestial · INNER public VPS · we are π-bodies</div>
      ${d.svg || ''}
      <div class="sn-kv">${law} · HUD rotates around her</div>
    </div>`;
    lockChiasm(d);
    const p = document.querySelector('.sn-pupil');
    if (p) p.title = 'Gaia null · Earth core iris · cross-axis of the poles';
    if (!raf) raf = requestAnimationFrame(spin);
  }

  function mount(host) {
    if (!host) return;
    fetch('/api/hubble', { cache: 'no-store' }).then((r) => r.json()).then((d) => paint(host, d)).catch(() => {});
  }

  function boot() {
    const h = (location.hash || '').replace('#', '').toLowerCase();
    if (!h || ['mercator', 'hubble', 'nadir', 'earth', 'ouroboros', 'null', 'core'].includes(h)) {
      setTimeout(mercatorFront, 180);
    }
    document.documentElement.dataset.axis = 'gaia-null';
    const slot = document.getElementById('sn-hubble') || document.getElementById('hud-ouroboros');
    if (slot && !document.getElementById('sn-hubble-lock')) {
      const box = document.createElement('div');
      box.id = 'sn-hubble-lock';
      if (slot.id === 'hud-ouroboros') slot.prepend(box);
      else slot.appendChild(box);
      mount(box);
      setInterval(() => mount(box), 12000);
    }
    if (!raf) raf = requestAnimationFrame(spin);
  }

  window.GaiaHubbleNadir = { mount, boot, mercatorFront, lockChiasm };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

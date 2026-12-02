// redox/senses-boot.js — <100-line Controller Orchestrating Rust Senses + Ouroboros + 4-Seat Prism.
(function () {
  if (window.hudOne) return;
  // LITHO DESK lives inside HUD — default stage is desks (not skunky gossip)
  const st = { tab: 'desks', senses: null };

  function syncVisibility() {
    const ouro = document.getElementById('hud-ouroboros');
    const stage = document.getElementById('hud-stage');
    if (ouro) ouro.style.display = st.tab === 'ouroboros' ? 'block' : 'none';
    if (stage) stage.style.display = st.tab === 'ouroboros' ? 'none' : 'block';
    document.querySelectorAll('#hud-tabs [data-tab]').forEach(b => {
      b.classList.toggle('active', b.dataset.tab === st.tab);
    });
    if (st.tab !== 'ouroboros' && window.GaiaSensesViews) {
      window.GaiaSensesViews.renderPane(st.tab, st.senses, stage);
    }
  }

  async function refresh(isPulse) {
    try {
      const Bus = window.GaiaRedoxBus;
      const v = (Bus && Bus.state && Bus.state.vantage) || 'local';
      const url = isPulse ? `/api/skunky/ingest?vantage=${v}` : `/api/senses?vantage=${v}`;
      const r = await fetch(url, { method: isPulse ? 'POST' : 'GET', cache: 'no-store' });
      st.senses = await r.json();
      const clk = document.getElementById('sn-utc');
      const hrt = document.getElementById('sn-heart');
      const prm = document.getElementById('sn-primals');
      if (clk && st.senses.utc) clk.textContent = st.senses.utc;
      if (hrt && st.senses.heart) {
        const bpm = st.senses.heart.bpm || st.senses.heart.rate;
        const beats = st.senses.heart.beats || st.senses.heart.total_beats || 0;
        hrt.textContent = bpm ? `♥ ${Math.round(bpm)} BPM · ${beats} beats` : `♥ ${beats} beats`;
      }
      if (prm) prm.textContent = `🦀 ${st.senses.primals_alive || 15}/15 Primals · ${(st.senses.tower_atomic && st.senses.tower_atomic.quorum) || '3/3'} Tower`;
      if (st.tab === 'skunky' || st.tab === 'membrane' || st.tab === 'atlas') syncVisibility();
    } catch (_) {}
  }

  function show(tab) {
    st.tab = tab || 'desks';
    syncVisibility();
  }

  function boot() {
    // @HOME lives inline in senses-shell (CF stale-if-error poisons new static paths)
    const q = new URLSearchParams(location.search || '');
    const atHome = /^(home|1|true|yes)$/i.test(q.get('at') || '');
    const h = (location.hash || '').replace('#', '').toLowerCase();
    if (atHome || ['athome', 'home', 'gaiaathome'].includes(h)) st.tab = 'membrane';
    else if (['ouroboros', 'mercator', 'matrix'].includes(h)) st.tab = 'ouroboros';
    else if (['ectoderm', 'paintings', 'art', 'ygg', 'yggdrasil', 'tree', 'ignition'].includes(h)) st.tab = 'ectoderm';
    else if (['layers', 'tube', 'atlas', 'globe', 'sphere', 'gis', 'pi', 'earth', 'null', 'soft', 'hard', 'perm', 'windows'].includes(h) || /\/(globe|sphere|earth|outer-face)/.test(location.pathname)) st.tab = 'layers';
    else if (['desks', 'desk', 'pixel', 'eyes', 'litho', 'lithodesk'].includes(h)) st.tab = 'desks';
    else if (['mesh', 'crosstalk', 'spore'].includes(h)) st.tab = 'mesh';
    // /ide /desk /litho /window /pane route to litho organ — not senses mesh
    else if (['rain', 'thymus', 'water', 'drops'].includes(h)) st.tab = 'rain';
    else if (['anderson', 'sporeprint', 'rebalance'].includes(h) || /\/(gonzales|ltee|anderson-lab)/.test(location.pathname)) st.tab = 'anderson';
    else if (['membrane', 'vps', 'periplasm', 'pocketbook', 'diderm'].includes(h) || /\/(neural|neural-api)/.test(location.pathname)) st.tab = 'membrane';
    else if (['research', 'gonzales', 'ltee'].includes(h)) st.tab = 'research';
    else if (['resume', 'cv'].includes(h) || /\/resume/.test(location.pathname)) st.tab = 'resume';
    else if (['chipmunk', 'bigband'].includes(h) || /\/chipmunk/.test(location.pathname)) st.tab = 'chipmunk';

    document.addEventListener('click', (ev) => {
      const tb = ev.target.closest('#hud-tabs [data-tab]');
      if (tb) {
        const to = tb.dataset.tab;
        if (to === 'skunky' && st.tab !== 'skunky' && window.GaiaNest) window.GaiaNest.collapse();
        else { if (window.GaiaNest) window.GaiaNest.enter(st.tab, to); show(to); }
      }
      if (ev.target.closest('[data-skunky-pulse]')) refresh(true);
    });
    setTimeout(syncVisibility, 60);
    refresh(false);
    setInterval(() => refresh(false), 5000);
  }

  window.hudOne = { show, refresh, state: st };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ATHOME_INLINE_V1 — CF-safe: rides senses-boot which already purges */
(function () {
  function paint(cv) {
    if (!cv) return;
    var ctx = cv.getContext('2d'), t = 0;
    (function draw() {
      var W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.36;
      ctx.fillStyle = '#08090b'; ctx.fillRect(0, 0, W, H);
      var g = ctx.createRadialGradient(cx - R * 0.2, cy - R * 0.2, R * 0.1, cx, cy, R);
      g.addColorStop(0, '#1a3a5c'); g.addColorStop(1, '#0b1520');
      ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
      ctx.strokeStyle = '#58a6ff55'; ctx.lineWidth = 2; ctx.stroke();
      var br = R * (0.18 + 0.02 * Math.sin(t / 18));
      ctx.beginPath(); ctx.arc(cx, cy + R * 0.12, br, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(88,166,255,0.35)'; ctx.fill(); ctx.strokeStyle = '#58a6ff'; ctx.stroke();
      ctx.fillStyle = '#e6edf3'; ctx.font = 'bold ' + Math.floor(br * 1.1) + 'px ui-monospace,monospace';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('@', cx, cy + R * 0.12 + 1);
      ctx.fillStyle = '#58a6ff99'; ctx.font = '11px ui-monospace,monospace';
      ctx.fillText('GAIA@HOME · @ on blue bubble', cx, cy + R + 22);
      t++; requestAnimationFrame(draw);
    })();
  }
  function inject() {
    var stage = document.getElementById('hud-stage');
    if (!stage) return;
    if (document.getElementById('sn-athome-inline')) return;
    var box = document.createElement('div');
    box.id = 'sn-athome-inline';
    box.innerHTML = '<div class="sn-box" style="border-color:#58a6ff66;margin-bottom:8px"><h3><span>GAIA@HOME · @ on blue bubble</span><span style="display:flex;gap:6px;flex-wrap:wrap"><a class="grx-vbtn" href="/senses?at=home#membrane">senses@home</a><a class="grx-vbtn" href="http://192.168.4.248:8080/?at=home" target="_blank" rel="noopener">LAN east :8080 ↗</a></span></h3><p class="sn-kv">GAIA@HOME — the @ overlays the blue circle. localhost · 192.168.4.* · hud.primals.eco · gates.</p><canvas id="athome-globe" width="640" height="360" style="width:100%;max-width:640px;height:auto;background:#08090b;border-radius:8px"></canvas></div>';
    stage.insertBefore(box, stage.firstChild);
    paint(document.getElementById('athome-globe'));
  }
  function wantHome() {
    try {
      var q = new URLSearchParams(location.search || '');
      var h = (location.hash || '').replace('#', '').toLowerCase();
      return /^(home|1|true|yes)$/i.test(q.get('at') || '') || ['home', 'athome', 'gaiaathome', 'membrane'].indexOf(h) >= 0;
    } catch (e) { return false; }
  }
  function bootHome() {
    if (wantHome() && window.hudOne && window.hudOne.show) window.hudOne.show('membrane');
    setTimeout(inject, 400);
    setTimeout(inject, 1200);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootHome);
  else bootHome();
})();

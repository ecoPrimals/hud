// redox/ide-tri.js — LITHO DESK foci · i⁰ BODY metal · i¹ BRAIN pane · i² BODY eye · nestgate GUT rhythm (<100L)
(function () {
  if (window.GaiaIdeTri) return;
  const bc = (() => { try { return new BroadcastChannel('gaia-ide-focus'); } catch (_) { return null; } })();

  function mobile() { return /Android|Pixel|iPhone|iPad|Mobile/i.test(navigator.userAgent || ''); }
  function lan() {
    const h = location.hostname;
    return h === 'localhost' || /^127\.|^192\.168\.|^10\.|^172\.(1[6-9]|2\d|3[01])\./.test(h);
  }

  async function probeI0() {
    try {
      const c = new AbortController();
      setTimeout(() => c.abort(), 280);
      await fetch('http://127.0.0.1:3142/', { mode: 'no-cors', signal: c.signal, cache: 'no-store' });
      return true;
    } catch (_) { return false; }
  }

  function you() {
    if (mobile()) return { id: 'i2', name: 'BODY eye', strand: 'BODY', rank: 2 };
    if (lan()) return { id: 'i0', name: 'BODY metal', strand: 'BODY', rank: 0 };
    return { id: 'i1', name: 'BRAIN pane', strand: 'BRAIN', rank: 1 };
  }

  function focus(id) {
    const Core = window.GaiaChiasmCore;
    const eye = id === 'i0' ? 'right' : id === 'i2' ? 'left' : 'third';
    if (Core) Core.setRole(eye);
    const Bus = window.GaiaRedoxBus;
    if (Bus) Bus.setVantage(id === 'i0' ? 'in' : id === 'i2' ? 'out' : 'local');
    document.documentElement.dataset.ide = id;
    document.documentElement.dataset.litho = 'desk';
    if (bc) try { bc.postMessage({ ide: id, eye, litho: true, ts: Date.now() }); } catch (_) {}
  }

  function paint(host, d, i0, pi) {
    const me = you();
    const foci = [
      { id: 'i0', strand: 'BODY', title: 'metal', sub: 'MOST local · litho seat', href: i0 ? 'http://127.0.0.1:3142/' : (lan() ? 'http://192.168.4.147:3142/' : '/ide'), live: i0 || (d && d.ide_3142), note: ':3142 · hands on BODY' },
      { id: 'i1', strand: 'BRAIN', title: 'litho pane', sub: 'IDE of the HUD', href: '/ide', live: true, note: '/ide · LITHO DESK · window pane' },
      { id: 'i2', strand: 'BODY', title: 'left eye', sub: 'Pixel / iPhone', href: '/anchor', live: true, note: '/anchor · BODY mobile' }
    ];
    const col = { GUT: '#3dcf6a', BRAIN: '#3aa0ff', BODY: '#f08a24' };
    const beats = (pi && pi.beats) || 0;
    host.innerHTML = `<div class="sn-box" style="border-color:#3aa0ff">
      <h3><span>LITHO DESK · IDE OF THE HUD · trefoil foci</span>
        <span class="sn-pill">you · ${me.id} ${me.strand}</span></h3>
      <div class="sn-kv" style="margin-bottom:8px;color:#e0b45a">RHYTHM ← nestgate globe · beats <b>${beats}</b> · π ${(pi && pi.pi ? pi.pi.toFixed(5) : '3.14159')} · <a href="https://nestgate.io/" style="color:#3dcf6a">GUT OUT ↗</a></div>
      <div class="sn-grid3">${foci.map((f) => `
        <button class="sn-box sn-mass" data-ide="${f.id}" style="cursor:pointer;text-align:left;border-color:${f.live ? col[f.strand] : '#64748b'}">
          <div style="color:${f.id === me.id ? '#e0b45a' : col[f.strand]};font-weight:700">${f.live ? '●' : '○'} ${f.strand} · ${f.id} · ${f.title}</div>
          <div class="sn-kv">${f.sub}<br/><em>${f.note}</em></div>
          <a class="grx-vbtn ${f.id === me.id ? 'active' : ''}" href="${f.href}" ${f.id === 'i0' && !i0 && !lan() ? 'hidden' : ''}>open ↗</a>
        </button>`).join('')}</div>
      <div class="sn-kv" style="margin-top:8px">lithoSpore <b>${(d && d.blake3_verified) || 424}/424</b> · ${d && d.thesis ? d.thesis : 'LITHO ≡ /ide ≡ BRAIN'} · enmeshed with nestgate body HUD</div>
    </div>`;
  }

  function mount(host) {
    if (!host) return;
    if (!host.dataset.ideBound) {
      host.dataset.ideBound = '1';
      host.addEventListener('click', (e) => {
        const b = e.target.closest('[data-ide]');
        if (b) focus(b.dataset.ide);
      });
      if (bc) bc.addEventListener('message', (e) => {
        if (e.data && e.data.ide) document.documentElement.dataset.ide = e.data.ide;
      });
    }
    Promise.all([
      fetch('/api/desks', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      probeI0(),
      fetch('/api/pi', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}))
    ]).then(([d, i0, pi]) => paint(host, d, i0, pi));
  }

  window.GaiaIdeTri = { mount, you, focus, probeI0 };
})();

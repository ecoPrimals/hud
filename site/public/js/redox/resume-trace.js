// redox/resume-trace.js — ME is the first human trace. CV doors into Anderson-QS + sporePrint. (<100L)
(function () {
  if (window.GaiaResumeTrace) return;
  function paint(host, d) {
    if (!host) return;
    document.documentElement.dataset.face = 'human';
    const roles = (d.roles || []).map((r) => `<div class="sn-kv">${r}</div>`).join('');
    const doors = (d.doors || []).map((x) => `<a class="grx-vbtn${x.id === 'anderson' ? ' active' : ''}" href="${x.href}">${x.label}</a>`).join('');
    host.innerHTML = `<div class="phi-face"><div class="sn-box phi-card" style="border-color:#fde047">
      <h3><span>📄 ME · first human trace · φ</span><span class="sn-pill">${d.who || 'Kevin Mok'}</span></h3>
      <div class="sn-kv">ORCID ${d.orcid || ''} · living CV <a href="/resume">/resume</a> · click the wave to collapse into Anderson-QS</div>
      ${roles}
      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px"><a class="grx-vbtn active" href="${d.mail || 'mailto:gaia@primal.eco?subject=Hire%20Kevin%20Mok'}">✉ Hire</a>${doors}<a class="grx-vbtn" href="/resume">φ face ↗</a></div>
    </div><aside class="phi-minor"><canvas id="sn-psi" width="618" height="382"></canvas></aside></div>`;
    if (window.GaiaResumePhi) window.GaiaResumePhi.boot();
    if (window.GaiaNest && window.GaiaNest.seedMe) window.GaiaNest.seedMe();
  }
  function mount(host) {
    if (!host) return;
    fetch('/api/resume', { cache: 'no-store' }).then((r) => r.json()).then((d) => paint(host, d)).catch(() => {
      paint(host, { who: 'Kevin Mok', orcid: '0009-0004-2141-0321', roles: [], doors: [
        { id: 'anderson', href: '/senses#anderson', label: 'Anderson-QS experiments' },
        { id: 'spore', href: '/sporeprint', label: 'sporePrint' }
      ] });
    });
  }
  window.GaiaResumeTrace = { mount };
})();

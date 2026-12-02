// redox/hibiscus.js — Hire mails gaia@primal.eco from the browser. Flower turns on mail/pony/water. (<100L)
(function () {
  if (window.GaiaHibiscus) return;
  const MAIL = 'mailto:gaia@primal.eco?subject=Hire%20Kevin%20Mok';
  const SYS = [
    ['hibiscus', '/api/mail', 'hibiscus'],
    ['pony', '/api/pony', 'pony'],
    ['water', '/api/watering-hole', 'watering'],
    ['neutrino', '/api/neutron', 'neutrino'],
    ['campfire', '/api/campfire', 'campfire']
  ];
  const CSS = `#sn-hibiscus{margin:.6rem 0 0;padding:.5rem;border:1px solid #f9a8d4;border-radius:10px;background:#120814}
#sn-hibiscus b{color:#f9a8d4;letter-spacing:.08em;font-size:10px}
#sn-hibiscus .sys{display:flex;flex-wrap:wrap;gap:.3rem;margin:.35rem 0}
#sn-hibiscus button{background:#1a0a16;color:#fbcfe8;border:1px solid #f9a8d4;border-radius:8px;padding:.2rem .45rem;cursor:pointer}
#sn-hibiscus button.on{background:#f9a8d4;color:#120814}
#sn-hibiscus .log{color:#e8b4d4;font:11px/1.35 ui-monospace,monospace;max-height:7rem;overflow:auto;white-space:pre-wrap}`;
  function rewire() {
    document.querySelectorAll('.phi-hire a, a.grx-vbtn').forEach(function (a) {
      const t = (a.textContent || '').replace(/\s+/g, ' ').trim();
      if (/^Hire CV$/i.test(t) || t === 'Hire' || t === 'hire CV') {
        if ((a.getAttribute('href') || '') === '/hire' && a.closest('header, aside.sn-left')) return;
        a.setAttribute('href', MAIL);
        a.textContent = 'Hire';
        a.title = 'mail gaia@primal.eco from the browser';
      }
    });
  }
  function openHire() {
    const w = window.open(MAIL, '_self');
    if (!w) location.href = MAIL;
    fetch('/api/mail', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ author: 'browser', to: 'gaia@primal.eco', body: 'Hire Kevin Mok · from the browser · hibiscus' }) }).catch(function () {});
  }
  function panel() {
    let el = document.getElementById('sn-hibiscus');
    if (!el) {
      const host = document.querySelector('.phi-hire') || document.getElementById('sn-psi') || document.querySelector('aside.phi-minor');
      if (!host) return;
      el = document.createElement('div'); el.id = 'sn-hibiscus';
      host.appendChild(el);
    }
    el.innerHTML = '<b>hibiscus · systems</b><div class="sys"></div><div class="log"></div>';
    const row = el.querySelector('.sys'); const log = el.querySelector('.log');
    SYS.forEach(function (s) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = s[2]; b.dataset.sys = s[0];
      b.addEventListener('click', function () {
        b.classList.toggle('on');
        if (!b.classList.contains('on')) { log.textContent = s[2] + ' off'; return; }
        fetch(s[1], { cache: 'no-store' }).then(function (r) { return r.json(); }).then(function (d) {
          log.textContent = s[2] + ' on · ' + JSON.stringify({ ok: d.ok, organ: d.organ || d.sense, count: d.count || d.self || (d.inbox && d.inbox.gaia), law: d.law }).slice(0, 220);
        }).catch(function (e) { log.textContent = s[2] + ' dark · ' + (e && e.message || 'fetch'); });
      });
      row.appendChild(b);
    });
  }
  function boot() {
    if (!document.getElementById('sn-hibiscus-css')) {
      const s = document.createElement('style'); s.id = 'sn-hibiscus-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    rewire();
    panel();
    document.addEventListener('click', function (ev) {
      const a = ev.target.closest('a[href^="mailto:gaia@primal.eco"]');
      if (!a) return;
      ev.preventDefault();
      openHire();
    });
  }
  window.GaiaHibiscus = { boot: boot, openHire: openHire, rewire: rewire };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

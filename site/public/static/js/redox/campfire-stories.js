// redox/campfire-stories.js — Travelers around the fire. NOW · NEARBY · PATH · return. Never IPs. (<100L)
(function () {
  if (window.GaiaCampfire) return;
  function card(t) {
    const trail = (t.paths || []).slice(0, 4).join(' → ') || 'the path';
    const ret = t.returns ? ` · return ${t.returns}` : '';
    return `<div class="sn-box"><b>${t.archetype || 'traveler'}</b> · ${t.veil || 'π'} · ${t.where || 'WAN'}${ret}<div class="text-muted">${trail}</div></div>`;
  }
  function mount(el) {
    if (!el) return;
    el.innerHTML = '<b>CAMPFIRE</b><p>who sits here now…</p>';
    const here = location.pathname || '/';
    Promise.all([
      fetch('/api/campfire', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({})),
      fetch('/api/shadow', { cache: 'no-store' }).then((r) => r.json()).catch(() => ({}))
    ]).then(([c, sh]) => {
      const now = (c.now && c.now.humans) || 0;
      const then = (c.then && c.then.humans) || 98412;
      const you = ((sh.pins || []).find((p) => p.you) || {}).cc || '';
      const near = (c.nearby || []).map((n) => {
        const mine = you && n.where === you;
        return `<span class="sn-pill"${mine ? ' style="border-color:#4ade80"' : ''}>${mine ? 'you · ' : ''}${n.where} · ${n.n}</span>`;
      }).join(' ');
      const walked = (c.paths || []).find((p) => p.why === here) || (c.paths || [])[0] || {};
      const nPath = walked.humans || 0;
      const why = walked.why || here;
      el.innerHTML = `<b>CAMPFIRE · NOW ${now} travelers</b>`
        + `<p>${nPath} humans have walked <code>${why}</code>${c.now && c.now.returning ? ` · ${c.now.returning} returning` : ''}</p>`
        + `<div>${near || '<span class="sn-pill">NEARBY waiting WAN country</span>'}</div>`
        + (c.stories || []).map((s) => `<p>${s.story || ''}</p>`).join('')
        + (c.travelers || []).map(card).join('')
        + `<p class="text-muted">then ${then} sat here · golgiBody · archetypes kept for return · never IPs</p>`
        + `<p><a class="grx-vbtn" href="https://hud.primals.eco/senses#rain">rain ↗</a> <a class="grx-vbtn" href="https://hud.primals.eco/senses#skunky">skunky ↗</a></p>`;
    });
  }
  function boot() {
    const h = (location.hostname || '').toLowerCase();
    const hash = (location.hash || '').replace('#', '');
    let el = document.getElementById('sn-campfire');
    const physics = h.startsWith('spore') || h.startsWith('cogen') || h.startsWith('hypothesis') || h.startsWith('hud.');
    if (!el && physics) {
      const host = document.getElementById('sn-clutch-pane') || document.getElementById('sn-bottom') || document.querySelector('main.sn-wrap');
      if (host) { el = document.createElement('div'); el.id = 'sn-campfire'; host.appendChild(el); }
    }
    if (!el && (hash === 'skunky' || hash === 'rain' || hash === 'thymus')) {
      const stage = document.querySelector('main.sn-wrap') || document.body;
      el = document.createElement('div'); el.id = 'sn-campfire'; stage.insertBefore(el, stage.firstChild);
    }
    if (el) mount(el);
  }
  window.GaiaCampfire = { mount: mount, boot: boot };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

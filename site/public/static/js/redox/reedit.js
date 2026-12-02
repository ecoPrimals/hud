// redox/reedit.js — sovereign discuss. Neutrino ledger. SMTP mail. Not giscus. (<100L)
(function () {
  if (window.GaiaReedit && window.GaiaReedit.v >= 1) return;
  const CSS = `#sn-reedit{margin:.7rem 0;padding:.65rem .75rem;border:1px solid #86efac55;border-radius:12px;background:#071018cc;color:#e6d7c3;font:13px/1.45 ui-monospace,monospace}
#sn-reedit b{color:#86efac;letter-spacing:.05em;display:block;margin-bottom:.35rem}
#sn-reedit a{color:#fde047}#sn-reedit .post{border-bottom:1px solid #1e2228;padding:.35rem 0}
#sn-reedit .post em{color:#7dd3fc;font-style:normal;font-size:11px}
#sn-reedit input,#sn-reedit textarea{width:100%;box-sizing:border-box;background:#02060e;color:#e6d7c3;border:1px solid #334155;border-radius:8px;padding:.4rem .5rem;margin:.2rem 0;font:12px/1.4 ui-monospace,monospace}
#sn-reedit button{margin-top:.3rem}`;
  function box() {
    let el = document.getElementById('sn-reedit');
    if (el) return el;
    el = document.createElement('section'); el.id = 'sn-reedit';
    (document.querySelector('.phi-minor, article.zh-body, main') || document.body).appendChild(el);
    return el;
  }
  function esc(s) { return String(s || '').replace(/[&<>]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]; }); }
  function paint(d) {
    const el = box();
    const posts = d.posts || [];
    el.innerHTML = '<b>REEDIT · ask · neutrino</b><p>Not Reddit. Not giscus. Ledger is neutrino. Mail is SMTP. scyBorg.</p>'
      + '<input id="re-who" placeholder="name (optional)" maxlength="80"/>'
      + '<input id="re-title" placeholder="thread title" maxlength="160"/>'
      + '<textarea id="re-body" rows="3" maxlength="2000" placeholder="ask Kevin · pour a thread"></textarea>'
      + '<button class="grx-vbtn" id="re-send">post → reedit</button>'
      + '<p><a class="grx-vbtn" href="https://reedit.primals.eco/">reedit face</a> <a class="grx-vbtn" href="https://hud.primals.eco/senses#watering">wateringHole</a> <a class="grx-vbtn" href="mailto:gaia@primals.eco">gaia@primals.eco</a></p>'
      + '<div id="re-feed">' + posts.slice().reverse().map(function (p) {
        return '<div class="post"><em>' + esc(p.author || '?') + ' · ' + esc(p.title || p.channel || 'thread') + '</em><div>' + esc(p.body || '') + '</div></div>';
      }).join('') + '</div>';
    const send = document.getElementById('re-send');
    if (send) send.onclick = pour;
  }
  function pour() {
    const author = ((document.getElementById('re-who') || {}).value || '').trim() || (document.documentElement.dataset.who === 'visitor' ? 'visitor' : 'human');
    const title = ((document.getElementById('re-title') || {}).value || '').trim() || 'Ask Kevin';
    const body = ((document.getElementById('re-body') || {}).value || '').trim();
    if (!body) return;
    const bead = JSON.stringify({ channel: 'reedit', author: author, title: title, body: body });
    fetch('/api/reedit', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: bead }).then(function (r) { return r.json(); }).then(function (d) {
      if (d && d.ok) { const t = document.getElementById('re-body'); if (t) t.value = ''; load(); }
    }).catch(function () {});
  }
  function load() {
    fetch('/api/reedit', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () { paint({ posts: [] }); });
  }
  function boot() {
    if (!document.getElementById('sn-reedit-css')) {
      const s = document.createElement('style'); s.id = 'sn-reedit-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    load();
  }
  window.GaiaReedit = { boot: boot, load: load, v: 1 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

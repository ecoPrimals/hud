// redox/desk-book.js — KEYLESS human mouth. Speak friend. Agent zk is not typed. (<100L)
(function () {
  if (window.GaiaDeskBook && window.GaiaDeskBook.v >= 4) return;
  const CSS = `#sn-desk-book{display:grid;grid-template-columns:repeat(auto-fill,minmax(12rem,1fr));gap:.45rem;margin:.8rem 0}
#sn-desk-book .card{border:1px solid #86efac55;border-radius:8px;padding:.5rem;background:#071018;color:#e6d7c3;font:12px/1.4 ui-monospace,monospace}
#sn-desk-book .card[data-p=even]{border-color:#7dd3fc;border-style:dashed}#sn-desk-book .card[data-p=odd]{border-color:#86efac}
#sn-desk-book .law{grid-column:1/-1;border-color:#fde04799}#sn-desk-book em{color:#7dd3fc;font-style:normal;display:block;font-size:10px}
#sn-desk-book .zk{border-color:#64748a;opacity:.72}#sn-desk-book .zk em{word-break:break-all;font-size:9px;color:#94a3b8}`;
  function paint(d) {
    let el = document.getElementById('sn-desk-book');
    if (!el) { el = document.createElement('div'); el.id = 'sn-desk-book'; (document.querySelector('article, main') || document.body).appendChild(el); }
    const first = d.first || [];
    const nat = d.nat || {};
    const zk = d.zk || '';
    el.innerHTML = '<div class="card law"><b>speak friend</b><em>' + (d.enter || d.mouth || 'relay.primals.eco') + '</em><em>' + (d.human || 'KEYLESS · YOU ARE IN') + '</em><em>Key field empty. Never type the blob.</em></div>'
      + '<div class="card law"><b>NAT · anyone</b><em>ID ' + (nat.id || 'relay.primals.eco:21116') + '</em><em>relay ' + (nat.relay || 'relay.primals.eco:21117') + '</em><em>' + (d.password || 'gate name lowercase if a peer asks') + '</em></div>'
      + (d.ring ? '<div class="card law"><b>Willis ring</b><em>' + d.ring.join(' · ') + '</em></div>' : '')
      + first.map(function (p) {
        return '<div class="card" data-p="' + p.p + '" data-n="' + p.n + '"><b>' + p.n + ' · ' + p.id + '</b><em>' + p.p + ' · ' + p.face + ' · ' + p.role + '</em><em>last-octet ' + p.octet + '</em></div>';
      }).join('')
      + (zk ? '<div class="card law zk"><b>agent zk</b><em>trust environment · not a typed password</em><em>' + zk + '</em></div>' : '')
      + '<div class="card law"><b>binary</b><em>github.com/rustdesk/rustdesk</em><b>grey</b><em>never orange</em></div>';
  }
  function boot() {
    if (!document.getElementById('sn-book-css')) {
      const s = document.createElement('style'); s.id = 'sn-book-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    fetch('/api/relay', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () {
      fetch('/api/book', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () { paint({ first: [] }); });
    });
  }
  window.GaiaDeskBook = { boot: boot, v: 4 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

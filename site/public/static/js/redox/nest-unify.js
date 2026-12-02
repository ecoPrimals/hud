// redox/nest-unify.js — composite homes. even OUT · odd IN. (<100L)
(function () {
  if (window.GaiaNestUnify && window.GaiaNestUnify.v >= 3) return;
  const CSS = `#sn-nest-homes{display:grid;grid-template-columns:repeat(auto-fill,minmax(11rem,1fr));gap:.4rem;margin:.8rem 0}
#sn-nest-homes .card{border:1px solid #86efac55;border-radius:8px;padding:.45rem;background:#071018;color:#e6d7c3;font:12px/1.4 ui-monospace,monospace}
#sn-nest-homes .card a{color:#86efac}#sn-nest-homes .card em{color:#7dd3fc;font-style:normal;display:block;font-size:10px}
#sn-nest-homes .card[data-p=even]{border-color:#7dd3fc;border-style:dashed}#sn-nest-homes .card[data-p=odd]{border-color:#86efac}
#sn-nest-homes .law{grid-column:1/-1;border-color:#fde04799}`;
  function paint(d) {
    let el = document.getElementById('sn-nest-homes');
    if (!el) { el = document.createElement('div'); el.id = 'sn-nest-homes'; (document.querySelector('article, main') || document.body).appendChild(el); }
    const p = d.parity || {};
    const mouths = d.mouths || {};
    const n = p.n || [];
    const homes = d.homes || [];
    el.innerHTML = '<div class="card law"><b>' + (p.law || 'even OUT · odd IN') + '</b><em>' + (p.keep || '') + '</em><em>' + (p.zero || '0 is NULL') + '</em></div>'
      + n.map(function (m) {
        return '<div class="card" data-p="' + m.p + '" data-n="' + m.n + '"><a href="' + m.home + '">' + m.n + ' · ' + m.id + '</a><em>' + m.p + ' · ' + m.face + '</em></div>';
      }).join('')
      + '<div class="card"><b>MOUTHS</b><br><a href="' + (mouths.IN || '#') + '">IN primals</a><br><a href="' + (mouths.UP || '#') + '">UP primal</a><br><a href="' + (mouths.THROUGH || '#') + '">THROUGH nestgate</a></div>'
      + homes.map(function (h, i) {
        const odd = (i + 1) % 2 === 1;
        return '<div class="card" data-p="' + (odd ? 'odd' : 'even') + '"><a href="' + h.home + '">' + h.id + '</a><em>' + (odd ? 'IN' : 'OUT') + ' · ' + (h.not || h.law || 'home') + '</em></div>';
      }).join('');
  }
  function boot() {
    if (!document.getElementById('sn-nest-css')) {
      const s = document.createElement('style'); s.id = 'sn-nest-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    fetch('/api/nest', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () { paint({ mouths: {}, homes: [] }); });
  }
  window.GaiaNestUnify = { boot: boot, v: 3 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

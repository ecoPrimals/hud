// redox/thymus-self.js — SELF is not food. Opsonize MHC-I. Unject living game through thymus. (<100L)
(function () {
  if (window.GaiaThymusSelf) return;
  function opsonize(el, kind) {
    if (!el) return;
    el.setAttribute('data-self', kind);
    el.setAttribute('data-mhc', 'I');
    el.setAttribute('data-food', '0');
  }
  function unject() {
    const corpus = document.getElementById('sn-corpus');
    const clutch = document.getElementById('sn-clutch-pane');
    if (!corpus) return;
    opsonize(corpus, 'mhc');
    document.documentElement.setAttribute('data-thymus', 'selected');
    if (!clutch) return;
    const game = corpus.querySelector('#investigate') || corpus.querySelector('.investigation-game');
    if (!game) return;
    opsonize(game, 'unject');
    clutch.querySelectorAll('#investigation-graph, #sn-clutch-graph').forEach(function (dup) { dup.remove(); });
    clutch.appendChild(game);
    clutch.setAttribute('data-self', 'unject');
    clutch.removeAttribute('data-food');
  }
  function boot() { unject(); }
  window.GaiaThymusSelf = { boot: boot, unject: unject, opsonize: opsonize };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

// redox/round-term.js — HUD = BOX. Gaia/senses = TR-49 disc. Polar null → Polaris N · solar-iris S. (<100L)
(function () {
  if (window.GaiaRoundTerm) return;
  const KEY = 'gaia.term';
  const PTS = [['.sn-angle', 135], ['.sn-ne', 45], ['.sn-obtuse', 315], ['.sn-sw', 225]];

  function want() {
    const h = (location.hash || '').toLowerCase();
    if (/term|tr-?49|crt|round|gaia/.test(h)) return 'round';
    if (/hud|box|rect/.test(h)) return 'hud';
    try { return localStorage.getItem(KEY) || 'hud'; } catch (_) { return 'hud'; }
  }

  function setTerm(mode) {
    const m = mode === 'round' ? 'round' : 'hud';
    document.documentElement.dataset.term = m;
    document.documentElement.dataset.polar = 'null';
    try { localStorage.setItem(KEY, m); } catch (_) {}
    place();
  }

  function place() {
    const round = document.documentElement.dataset.term === 'round';
    const cx = innerWidth / 2, cy = innerHeight / 2;
    const R = Math.min(innerWidth, innerHeight) * 0.46;
    PTS.forEach(([sel, deg]) => {
      const el = document.querySelector(sel); if (!el) return;
      if (!round) { el.style.cssText = ''; return; }
      const a = deg * Math.PI / 180;
      el.style.cssText = `position:fixed;left:${cx + R * Math.cos(a)}px;top:${cy - R * Math.sin(a)}px;right:auto;bottom:auto;width:8vmin;height:8vmin;border-radius:50%;transform:translate(-50%,-50%);z-index:120`;
    });
  }

  function poles() {
    if (document.getElementById('hud-ouroboros')) return;
    if (document.getElementById('sn-gaia-eye')) return;
    document.body.insertAdjacentHTML('afterbegin',
      "<div id='sn-gaia-eye' aria-hidden='true'></div>"
      + "<div id='sn-axis' title='polar axis'></div>"
      + "<div id='sn-polaris' title='Polaris · north pole'>POLARIS</div>"
      + "<div id='sn-solar' title='solar iris · south pole'>SOLAR IRIS</div>");
    const p = document.querySelector('.sn-pupil');
    if (p) { p.title = 'Gaia null · Earth core iris · cross-axis of the poles'; p.style.width = '22px'; p.style.height = '22px'; p.style.margin = '-11px'; }
  }

  function boot() {
    const css = document.createElement('style');
    css.textContent = `#sn-gaia-eye{position:fixed;left:50%;top:50%;width:min(72vmin,calc(100vw - 2*var(--rail,58px)));height:min(72vmin,calc(100vh - 2*var(--rail,58px)));transform:translate(-50%,-50%);border-radius:50%;z-index:5;pointer-events:none;border:2px solid var(--band-green,#4ade80);box-shadow:inset 0 0 48px rgba(74,222,128,.28),0 0 0 1px #05080f}
#sn-axis{position:fixed;left:50%;top:calc(50% - 36vmin);width:2px;height:72vmin;margin-left:-1px;z-index:6;pointer-events:none;background:linear-gradient(#7dd3fc,transparent 46%,#000 50%,transparent 54%,var(--sun-song,#fb923c))}
#sn-polaris,#sn-solar{position:fixed;left:50%;transform:translateX(-50%);z-index:9;font:700 10px ui-monospace,monospace;letter-spacing:.12em;pointer-events:none}
#sn-polaris{top:calc(50% - 38vmin);color:#7dd3fc}#sn-solar{top:calc(50% + 34vmin);color:var(--sun-song,#fb923c)}
html[data-term=round] body.sn-pane{position:fixed;left:50%;top:50%;width:100vmin;height:100vmin;transform:translate(-50%,-50%);border-radius:50%;overflow:hidden;box-shadow:0 0 0 100vmax #010308,inset 0 0 48px rgba(74,222,128,.28)}
html[data-term=round] .sn-top,html[data-term=round] .sn-bottom{background:transparent;border:none}
html[data-term=round] .sn-wrap{margin:10vmin;border-radius:50%;padding:12vmin 10vmin}
html[data-term=hud] #sn-crt{display:none}#sn-crt{position:fixed;inset:0;z-index:180;pointer-events:none;background:repeating-linear-gradient(180deg,transparent 0 2px,rgba(0,255,70,.04) 2px 3px);mix-blend-mode:screen}
#sn-pi-orbit{position:fixed;left:50%;top:50%;width:58vmin;height:58vmin;margin:-29vmin;border-radius:50%;z-index:6;pointer-events:none;border:1px dashed #4ade8055;animation:gaia-spin 240s linear infinite;transform-origin:center}
@keyframes gaia-spin{to{transform:rotate(360deg)}}
html[data-axis=gaia-null] .sn-iris{animation:gaia-spin 240s linear infinite}
html[data-term=round] #sn-crt{display:block}`;
    document.head.appendChild(css);
    if (!document.getElementById('sn-crt')) {
      const crt = document.createElement('div'); crt.id = 'sn-crt'; document.body.appendChild(crt);
    }
    poles();
    if (!document.getElementById('sn-pi-orbit')) {
      const o = document.createElement('div'); o.id = 'sn-pi-orbit'; o.title = 'π-bodies orbit Gaia null'; document.body.appendChild(o);
    }
    const ne = document.querySelector('.sn-ne'), sw = document.querySelector('.sn-sw');
    if (ne) ne.title = '+90 · Gaia/senses TR-49 round';
    if (sw) sw.title = '−90 · HUD box';
    document.addEventListener('click', (e) => {
      if (e.target.closest('.sn-ne')) setTerm('round');
      if (e.target.closest('.sn-sw')) setTerm('hud');
    });
    window.addEventListener('resize', place);
    setTerm(want());
  }

  window.GaiaRoundTerm = { setTerm, place };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

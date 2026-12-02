// redox/read-type.js — Written faces stay readable on the SMALL aperture. detroit · sporePrint · kevin. (<100L)
(function () {
  if (window.GaiaReadType && window.GaiaReadType.v >= 1) return;
  const h = (location.hostname || '').toLowerCase();
  const p = (location.pathname || '').toLowerCase();
  const written = /detroit|sporeprint|cogen|hypothesis|kevin|clutch|tuebor|publicrecord|lansing|gorilla|reedit|^me\./.test(h)
    || /\/sporeprint|\/resume|\/me|\/hire|\/detroit|\/nest|\/composite/.test(p)
    || document.documentElement.hasAttribute('data-paint')
    || (document.documentElement.getAttribute('data-face') || '') === 'human';
  if (!written) return;
  const CSS = `html[data-read]{overflow-x:hidden}
html[data-read] article,html[data-read] #sn-corpus,html[data-read] .zh-body,html[data-read] .phi-major,html[data-read] .phi-card{
  font-size:clamp(16px,4.2vw,20px);line-height:1.55;overflow-wrap:anywhere;word-break:break-word
}
html[data-read] #sn-corpus,html[data-read] .zh-body{max-width:42rem;padding:0 1rem 3.2rem}
html[data-read] h1{font-size:clamp(1.4rem,5vw,2.1rem);line-height:1.2}
html[data-read] h2{font-size:clamp(1.15rem,3.6vw,1.5rem)}
html[data-read] img,html[data-read] canvas,html[data-read] iframe,html[data-read] table,html[data-read] pre,html[data-read] video{max-width:100%;height:auto}
html[data-read] table{display:block;overflow-x:auto}
html[data-read][data-ap=S] .sn-left,html[data-read][data-ap=S] .sn-right,html[data-read][data-ap=S] .sn-horizon,html[data-read][data-ap=S] .sn-angle,html[data-read][data-ap=S] .sn-obtuse,html[data-read][data-ap=S] .sn-ne,html[data-read][data-ap=S] .sn-sw{display:none!important}
html[data-read][data-ap=S],html[data-read][data-ap=S] body{height:auto!important;max-height:none!important;overflow:auto!important;overflow-x:hidden!important}
html[data-read][data-ap=S] #sn-corpus{order:1!important;overflow:visible!important;min-height:60vh}
html[data-read][data-ap=S] #sn-index,html[data-read][data-ap=S] #sn-clutch-pane{order:2;max-height:none!important;position:static!important}
html[data-read][data-ap=S] .phi-face{grid-template-columns:1fr!important}
html[data-read][data-ap=S] .sn-wrap{margin:0!important;padding:8px 12px 64px!important;max-width:100vw!important}`;
  function boot() {
    document.documentElement.setAttribute('data-read', '1');
    if (!document.getElementById('sn-read-css')) {
      const s = document.createElement('style'); s.id = 'sn-read-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    const vp = document.querySelector('meta[name=viewport]');
    if (vp) vp.setAttribute('content', 'width=device-width,initial-scale=1,viewport-fit=cover');
    else {
      const m = document.createElement('meta'); m.name = 'viewport'; m.content = 'width=device-width,initial-scale=1,viewport-fit=cover'; document.head.appendChild(m);
    }
  }
  window.GaiaReadType = { boot: boot, v: 1 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

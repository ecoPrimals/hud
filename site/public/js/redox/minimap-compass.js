// redox/minimap-compass.js — GIS globe is CIS. Kenshi mercator lives in TRANS fold. Dedup. (<100L)
(function () {
  if (window.GaiaMinimap) return;
  const CSS = `#hud-ouroboros{position:relative;min-height:72vh}
#hud-ouroboros .ob-grid{display:block!important;position:relative;min-height:68vh}
#hud-ouroboros .ob-left-col{display:block!important;width:100%!important;max-width:none!important;border:none;background:transparent}
#hud-ouroboros .ob-canvas-wrap{min-height:64vh;display:flex;justify-content:center;align-items:center}
#ob-circle-cv{display:block!important;width:min(72vh,92%)!important;max-width:none!important;height:auto!important;margin:0 auto}
#hud-ouroboros .ob-right-col{display:none!important}
html[data-face=gis] #hud-one{display:flex!important;flex-direction:column;max-width:none!important;width:100%!important;flex:1}
html[data-face=gis] #hud-klein-split{position:relative;min-height:78vh;width:100%;flex:1}
html[data-face=gis] #sn-street{display:grid!important;grid-template-rows:auto 1fr;min-width:0;background:#05060a;color:#e6d7c3;border-left:1px solid #243044}
html[data-face=gis] #hud-klein-fold{display:none!important}
html[data-face=gis] #sn-bounty,#sn-circuit{display:block!important;overflow:auto;background:#0c1218;color:#e6d7c3;border-top:1px solid #243044;padding:.5rem .9rem 1.2rem;font:14px/1.4 Georgia,serif}
#sn-bounty h1{font-size:1.2rem;font-weight:400;margin:.2rem 0}
#sn-bounty h2{font-size:.78rem;letter-spacing:.08em;text-transform:uppercase;color:#8eb0c8;margin:1rem 0 .3rem}
#sn-bounty button,#sn-bounty .grx-vbtn{display:block;width:100%;text-align:left;margin:.3rem 0}
#hud-trans,#sn-merc-fold,#sn-merc-host{display:block!important;min-height:56vh;width:100%}
#hud-trans .ob-merc-card,#hud-trans .ob-right-col{display:block!important;position:relative;margin:0;padding:6px;background:#1a4a9c;border:1px solid #fde047;border-radius:12px;height:auto;min-height:56vh}
#hud-trans #ob-merc-cv,#sn-merc-host #ob-merc-cv{display:block!important;width:100%!important;min-height:56vh!important;height:auto!important;aspect-ratio:2/1;image-rendering:pixelated;transform:none!important;background:#1a4a9c}
#hud-kenshi{display:none!important}
html.gaia-klein-inverted #hud-trans,html.gaia-klein-inverted #hud-trans .ob-merc-card,html.gaia-klein-inverted #hud-trans #ob-merc-cv{transform:none!important}
html[data-fold=open] #hud-trans .klein-mirror{transform:none!important}
#sn-compass-rose{position:absolute;top:8px;left:8px;width:52px;height:52px;z-index:46;pointer-events:none}
html[data-face=gis] #hud-stage{max-height:12vh;overflow:auto}`;
  function rose() {
    const card = document.querySelector('#hud-trans .ob-merc-card') || document.querySelector('#hud-ouroboros .ob-merc-card');
    if (!card || document.getElementById('sn-compass-rose')) return;
    card.style.position = 'relative';
    const el = document.createElement('div'); el.id = 'sn-compass-rose';
    el.innerHTML = '<svg viewBox="0 0 52 52" width="52" height="52"><circle cx="26" cy="26" r="24" fill="#050b16ee" stroke="#3dff3d" stroke-width="1.4"/><polygon points="26,4 30,26 26,24 22,26" fill="#f87171"/><polygon points="26,48 30,26 26,28 22,26" fill="#60a5fa"/><text x="26" y="14" text-anchor="middle" fill="#3dff3d" font-size="8" font-family="monospace" font-weight="700">N</text></svg>';
    card.appendChild(el);
    const head = card.querySelector('.ob-card-head strong');
    if (head) head.textContent = 'INDEX · footPrint CAD';
    const badge = document.querySelector('#hud-ouroboros .ob-badge');
    if (badge) badge.textContent = 'GLOBE · ☮ cross';
  }
  function boot() {
    if (!document.getElementById('sn-minimap-css')) {
      const s = document.createElement('style'); s.id = 'sn-minimap-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    const place = function (n) {
      rose();
      if (window.GaiaSensesViews) window.GaiaSensesViews.mountTrans(document.getElementById('hud-trans'));
      if (window.GaiaOuroborosHUD) window.GaiaOuroborosHUD.setMode('dual');
      if (n < 24) setTimeout(function () { place(n + 1); }, 200);
    };
    place(0);
  }
  window.GaiaMinimap = { rose };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

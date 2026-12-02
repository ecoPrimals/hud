// redox/aperture-pair.js — LARGE desk ⟂ SMALL phone. HUD is the instrument. Written faces must stay readable. (<100L)
(function () {
  if (window.GaiaAperturePair && window.GaiaAperturePair.v >= 1) return;
  const path = (location.pathname || '').toLowerCase();
  if (!/bench|scale|reagent|agentreag/.test(path)) return;
  const FACES = [
    ['HUD', 'https://hud.primals.eco/senses'],
    ['verse', 'https://metaverse.primals.eco/'],
    ['detroit', 'https://detroit.primals.eco/'],
    ['spore', 'https://sporeprint.primals.eco/'],
    ['kevin', 'https://kevin.primals.eco/']
  ];
  const CSS = `#ap-pair{margin:10px 0 16px;padding:10px;border:1px solid #4ade80;border-radius:12px;background:#071018;color:#e6d7c3}
#ap-pair h3{margin:0 0 8px;color:#4ade80;font:700 13px/1.3 ui-monospace,monospace}
#ap-pair .faces{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 10px}
#ap-pair .faces button{padding:.25rem .55rem;border:1px solid #fde047;border-radius:8px;background:#02060e;color:#fde047;cursor:pointer;font:11px ui-monospace,monospace}
#ap-pair .faces button.on{background:#fde047;color:#041008}
#ap-pair .eyes{display:grid;grid-template-columns:minmax(0,1.618fr) minmax(140px,.618fr);gap:10px;align-items:start}
#ap-pair .eye{position:relative;background:#02060e;border:1px solid #334155;border-radius:12px;overflow:hidden;min-height:220px}
#ap-pair .eye b{position:absolute;top:6px;left:8px;z-index:2;font:10px ui-monospace,monospace;color:#fde047;pointer-events:none}
#ap-pair .desk iframe{width:1280px;height:800px;border:0;transform-origin:0 0;background:#02060e}
#ap-pair .phone{max-width:390px;justify-self:center;width:100%;aspect-ratio:9/19.5;border-radius:22px;border:3px solid #64748b;box-shadow:0 0 0 1px #fde04766}
#ap-pair .phone iframe{width:390px;height:844px;border:0;transform-origin:0 0;background:#02060e}
@media (max-width:720px){#ap-pair .eyes{grid-template-columns:1fr}}`;
  let face = FACES[0][1];
  function scale() {
    const desk = document.querySelector('#ap-pair .desk');
    const phone = document.querySelector('#ap-pair .phone');
    const di = desk && desk.querySelector('iframe');
    const pi = phone && phone.querySelector('iframe');
    if (desk && di) {
      const s = Math.max(0.2, desk.clientWidth / 1280);
      di.style.transform = 'scale(' + s + ')';
      desk.style.height = Math.round(800 * s) + 'px';
    }
    if (phone && pi) {
      const w = phone.clientWidth || 180;
      const s = Math.max(0.2, w / 390);
      pi.style.transform = 'scale(' + s + ')';
    }
  }
  function mount() {
    let box = document.getElementById('ap-pair');
    if (!box) {
      box = document.createElement('section'); box.id = 'ap-pair';
      const host = document.querySelector('.ap-lab-host') || document.getElementById('ap-lab') || document.querySelector('main.sn-wrap') || document.body;
      host.appendChild(box);
    }
    box.innerHTML = '<h3>aperture impact · LARGE desk ⟂ SMALL phone</h3>' +
      '<p>Desktop has more pixels — more of the HUD. Phone is condensed. HUD is the instrument. detroit · sporePrint · kevin must stay readable in the small eye.</p>' +
      '<div class="faces">' + FACES.map(function (f) { return '<button data-src="' + f[1] + '">' + f[0] + '</button>'; }).join('') + '</div>' +
      '<div class="eyes"><figure class="eye desk"><b>LARGE · 1280×800</b><iframe title="large aperture" sandbox="allow-scripts allow-same-origin allow-forms"></iframe></figure>' +
      '<figure class="eye phone"><b>SMALL · 390×844</b><iframe title="small aperture" sandbox="allow-scripts allow-same-origin allow-forms"></iframe></figure></div>';
    box.querySelectorAll('.faces button').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-src') === face);
      b.onclick = function () { face = b.getAttribute('data-src'); mount(); };
    });
    box.querySelectorAll('iframe').forEach(function (f) { f.src = face; });
    requestAnimationFrame(scale);
  }
  function boot() {
    if (!document.getElementById('ap-pair-css')) {
      const s = document.createElement('style'); s.id = 'ap-pair-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    mount();
    window.addEventListener('resize', scale);
  }
  window.GaiaAperturePair = { boot: boot, v: 1 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

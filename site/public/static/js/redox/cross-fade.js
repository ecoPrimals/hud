// redox/cross-fade.js — SUN · MOON · AURORA triad: shadow, cross-hatch, depth on the HUD (<100L).
(function () {
  if (window.GaiaCrossFade) return;
  const MODES = ['auto', 'sun', 'moon', 'aurora'];
  const st = { mode: 'auto', t: 0, lit: 0.5 };

  function mix() {
    const n = new Date(), h = n.getUTCHours() + n.getUTCMinutes() / 60;
    const sun = Math.max(0, Math.cos((h - 12) * Math.PI / 12));
    const night = 1 - sun;
    const aur = night * ((h < 5 || h > 21) ? 0.72 : 0.22);
    const moon = night * (0.28 + st.lit * 0.7) * (1 - aur * 0.45);
    if (st.mode === 'sun') return [1, 0, 0];
    if (st.mode === 'moon') return [0, 1, 0];
    if (st.mode === 'aurora') return [0, 0, 1];
    return [sun, moon, aur];
  }

  function paint(cv, ctx) {
    const w = cv.width = innerWidth, hgt = cv.height = innerHeight;
    const [s, m, a] = mix();
    ctx.clearRect(0, 0, w, hgt);
    const sunG = ctx.createRadialGradient(w * 0.82, hgt * 0.06, 8, w * 0.82, hgt * 0.06, w * 0.72);
    sunG.addColorStop(0, `rgba(253,224,71,${0.26 * s})`); sunG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sunG; ctx.fillRect(0, 0, w, hgt);
    const moonG = ctx.createRadialGradient(w * 0.16, hgt * 0.1, 6, w * 0.16, hgt * 0.1, w * 0.48);
    moonG.addColorStop(0, `rgba(226,232,240,${0.2 * m})`); moonG.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = moonG; ctx.fillRect(0, 0, w, hgt);
    for (let i = 0; i < 6; i++) {
      const x = w * (0.12 + i * 0.14) + Math.sin(st.t / 18 + i) * 36;
      const ag = ctx.createLinearGradient(x, 0, x + 50, hgt * 0.72);
      ag.addColorStop(0, `rgba(74,222,128,${0.14 * a})`);
      ag.addColorStop(0.45, `rgba(192,132,252,${0.1 * a})`);
      ag.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = ag;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x + 90, 0); ctx.lineTo(x + 36, hgt * 0.78); ctx.closePath(); ctx.fill();
    }
    const lx = (20 * s - 16 * m).toFixed(1), ly = (8 + 10 * s + 4 * a).toFixed(1);
    const lc = s >= m && s >= a ? 'rgba(251,146,60,.32)' : a >= m ? 'rgba(74,222,128,.26)' : 'rgba(226,232,240,.22)';
    const root = document.documentElement;
    root.style.setProperty('--lx', lx + 'px'); root.style.setProperty('--ly', ly + 'px'); root.style.setProperty('--lc', lc);
    root.dataset.sky = s >= m && s >= a ? 'sun' : a >= m ? 'aurora' : 'moon';
  }

  function boot() {
    const css = document.createElement('style');
    css.textContent = `#sn-sky{position:fixed;inset:0;z-index:2;pointer-events:none;mix-blend-mode:screen}
body::before{content:"";position:fixed;inset:0;z-index:3;pointer-events:none;
background:repeating-linear-gradient(135deg,transparent 0 5px,rgba(0,0,0,.08) 5px 6px),repeating-linear-gradient(45deg,transparent 0 9px,rgba(255,255,255,.035) 9px 10px);mix-blend-mode:multiply}
.sn-wrap,.sn-box,.grx-card,.sn-tab{box-shadow:var(--lx,12px) var(--ly,10px) 26px rgba(0,0,0,.58),calc(var(--lx,12px)*-.25) calc(var(--ly,10px)*-.15) 16px var(--lc,transparent)}
html[data-sky=sun] .sn-angle{color:#fde047}html[data-sky=moon] .sn-angle{color:#e2e8f0}html[data-sky=aurora] .sn-angle{color:#4ade80}
.sn-angle{cursor:pointer}`;
    document.head.appendChild(css);
    const cv = document.createElement('canvas'); cv.id = 'sn-sky'; document.body.prepend(cv);
    const ctx = cv.getContext('2d');
    const tick = () => { st.t += 1; paint(cv, ctx); setTimeout(tick, 90); };
    tick();
    fetch('/api/nestgate/corona', { cache: 'no-store' }).then(r => r.json()).then(d => { st.lit = (d.moon_lit_pct || 50) / 100; }).catch(() => {});
    if (!document.querySelector('.sn-ne')) {
      document.body.insertAdjacentHTML('afterbegin', "<div class='sn-ne' title='+90 = +i'>+90</div><div class='sn-sw' title='-90 = -i'>−90</div><div class='sn-horizon'></div>");
    }
    if (!document.querySelector('.sn-right')) {
      document.body.insertAdjacentHTML('afterbegin', "<div class='sn-obtuse' title='NP obtuse'>NP</div><aside class='sn-right'><button data-sky='sun'>sun</button><button data-sky='moon'>moon</button><button data-sky='aurora'>aurora</button><a href='/rss'>rss</a></aside><footer class='sn-bottom'><a href='/senses#mesh'>mouth</a><a href='/senses#membrane'>pore</a><a href='/rss'>anus</a></footer>");
    }
    document.body.classList.add('sn-pane');
    document.body.dataset.pane = 'i';
    document.addEventListener('click', (ev) => {
      const sky = ev.target.closest('[data-sky]');
      if (sky) { st.mode = sky.dataset.sky; return; }
      if (ev.target.closest('.sn-obtuse')) { st.mode = 'aurora'; return; }
      if (!ev.target.closest('.sn-angle')) return;
      st.mode = MODES[(MODES.indexOf(st.mode) + 1) % MODES.length];
      const ang = document.querySelector('.sn-angle');
      if (ang) ang.title = 'acute · sky ' + st.mode;
    });
  }

  window.GaiaCrossFade = { mix, st };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

// redox/styles.js — Compact 4-Seat Torus Prism, 5-Band Ectoderm & Chiasm Styles (<100 lines).
(function () {
  if (document.getElementById('gaia-redox-css')) return;
  const st = document.createElement('style');
  st.id = 'gaia-redox-css';
  st.textContent = `
    .grx-prism{margin:8px auto 10px;max-width:1360px;padding:10px 12px;border-radius:10px;background:linear-gradient(180deg,#0a111df2,#060a12f5);border:1px solid rgba(90,173,114,.42);box-shadow:0 8px 26px rgba(0,0,0,.48);font-family:ui-monospace,Consolas,monospace;color:#dbe7f3}
    .grx-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px}
    .grx-tabs{display:flex;flex-wrap:wrap;gap:6px}
    .grx-vbtn{cursor:pointer;padding:6px 11px;border-radius:7px;border:1px solid rgba(148,163,184,.32);background:#0c1422;color:#cbd5e1;font:600 11px/1.2 ui-monospace,monospace;transition:all .15s}
    .grx-vbtn:hover{border-color:#86efac;color:#fff}
    .grx-vbtn.active[data-v="local"]{background:#102b1f;border-color:#4ade80;color:#86efac;box-shadow:0 0 12px rgba(74,222,128,.25)}
    .grx-vbtn.active[data-v="out"]{background:#2e190b;border-color:#fb923c;color:#fed7aa;box-shadow:0 0 12px rgba(251,146,60,.28)}
    .grx-vbtn.active[data-v="in"]{background:#0b2928;border-color:#2dd4bf;color:#99f6e4;box-shadow:0 0 12px rgba(45,212,191,.28)}
    .grx-vbtn.active[data-v="eye"]{background:#231236;border-color:#c084fc;color:#f3e8ff;box-shadow:0 0 12px rgba(192,132,252,.3)}
    .grx-meta{font-size:10.5px;color:#94a3b8;display:flex;flex-wrap:wrap;gap:8px;align-items:center}
    .grx-badge{padding:2px 7px;border-radius:999px;background:#111c2d;border:1px solid rgba(148,163,184,.25);color:#fde68a;font-size:10px}
    .grx-deck{display:grid;grid-template-columns:1.15fr 1fr;gap:10px;margin-top:9px;align-items:stretch}
    @media(max-width:920px){.grx-deck{grid-template-columns:1fr}}
    .grx-card{background:#070c15;border:1px solid rgba(148,163,184,.22);border-radius:8px;padding:8px 10px}
    .grx-primals{display:grid;grid-template-columns:repeat(auto-fill,minmax(122px,1fr));gap:5px;margin-top:6px}
    .grx-pill{display:flex;justify-content:space-between;align-items:center;padding:3px 6px;border-radius:5px;font-size:10px;background:#0c1524;border:1px solid rgba(74,222,128,.32);color:#d1fae5}
    .grx-pill.off{border-color:rgba(248,113,113,.35);color:#fecaca;opacity:.75}
    .grx-tube{display:grid;grid-template-columns:1fr 1.05fr 1fr;gap:5px;margin-top:7px;font-size:10.5px}
    .grx-cell{padding:5px 7px;border-radius:6px;background:#0a1220;border:1px solid rgba(148,163,184,.2)}
    .grx-cell.tube-col{background:#111c2e;border-color:rgba(250,204,21,.42);text-align:center;font-weight:600}
    .grx-mini-btn{cursor:pointer;padding:3px 7px;border-radius:5px;border:1px solid rgba(148,163,184,.3);background:#0f192b;color:#e2e8f0;font:10px ui-monospace,monospace;text-decoration:none}
    .grx-mini-btn.on{border-color:#2dd4bf;color:#5eead4;background:#0b2928}
    .grx-chiasm{position:fixed;left:50%;bottom:8px;transform:translateX(-50%);z-index:9990;display:flex;flex-wrap:wrap;gap:5px;align-items:center;padding:5px 10px;border-radius:999px;background:rgba(7,12,21,.93);border:1px solid rgba(90,173,114,.48);box-shadow:0 6px 24px rgba(0,0,0,.6);font:10.5px ui-monospace,monospace;color:#e2e8f0}
    html[data-hud-vantage="out"] #ouro-circle-canvas{box-shadow:inset 0 0 28px rgba(251,146,60,.28),0 0 16px rgba(251,146,60,.18);border-radius:10px}
    html[data-hud-vantage="in"] #ouro-circle-canvas{box-shadow:inset 0 0 28px rgba(45,212,191,.28),0 0 16px rgba(45,212,191,.18);border-radius:10px}
    html[data-hud-vantage="eye"] #ouro-circle-canvas{box-shadow:inset 0 0 28px rgba(192,132,252,.3),0 0 16px rgba(192,132,252,.2);border-radius:10px}
  `;
  document.head.appendChild(st);
})();

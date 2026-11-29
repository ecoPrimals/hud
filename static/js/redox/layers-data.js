// redox/layers-data.js — 8 Torus Tissue Layers (Ectoderm 365 → Berry Null 0.00) + Cron (<100 lines).
(function () {
  if (window.GaiaRedoxLayers) return;
  window.GaiaRedoxLayers = {
    LAYERS: [
      { n: 8, id: 'skin',   color: '#5aad72', r: '1.00→∞',    cis: '365 Ectoderm Paintings · petalTongue', tube: 'Outer Outside Armor (1.7m² · 27d · 1/π)', trans: 'primals.eco · hud.primals.eco WAN' },
      { n: 7, id: 'head',   color: '#ff8c6b', r: '0.92–1.00', cis: 'Cochlea (Waves) · 3-Axis Vestibular',  tube: 'π-Pupil Optic Chiasm · N:nestGate Lips', trans: 'grapheneGate Pixel 8a Left-Eye' },
      { n: 6, id: 'brain',  color: '#9b7ed4', r: '0.78–0.92', cis: 'biomeOS neuralAPI · 14 Rust Primals',  tube: 'Mesoderm Lattice (560 Nodes · 236 ZK)',  trans: 'Gonzales Engine · TideGlass NF1' },
      { n: 5, id: 'heart',  color: '#e2e8f0', r: '0.64–0.78', cis: 'Silver Ring of Time (Ag · Chronos)',   tube: '1 Hz Cross-Pole · Beat/Breath HOTP',     trans: '6-VPS Rapping Chipmunk Big Band' },
      { n: 4, id: 'guts',   color: '#ffd93d', r: '0.50–0.64', cis: 'Inner Outside Sieve (32m² · 59 Villi)',tube: 'E:eastGate Stomach · Klein Fold Here',   trans: 'kevin.primals.eco Vault Intake' },
      { n: 3, id: 'metab',  color: '#f0883e', r: '0.35–0.50', cis: 'sweetGrass · toadStool [0xEC,0x01]',   tube: 'Endoderm Phase Separation (Gas/Liq/Sol)',trans: 'Cloudflare WAN Tunnel Ingress' },
      { n: 2, id: 'muscle', color: '#d45b5b', r: '0.19–0.35', cis: 'W:loamSpine Memory · bearDog :9200',   tube: '8 Octopus Arms Across N·E·W·S Gates',   trans: 'S:southGate Output · .147 ⇄ .248' },
      { n: 1, id: 'ground', color: '#fde047', r: '0.00–0.19', cis: 'Berry 🐿️🔑 Null Vacuum Resident',       tube: 'SELF + NULL = REALITY (r = 0.00)',       trans: '///3-Words GIS · Michigan Navel' }
    ],
    CRON: [
      { id: 'R0', hz: '1.2 Hz', label: 'lub-DUB',   color: '#fb7185' },
      { id: 'R1', hz: '0.3 Hz', label: 'breath',    color: '#38bdf8' },
      { id: 'R2', hz: '1/15s',  label: 'squirrel',  color: '#fbbf24' },
      { id: 'R3', hz: '1/60s',  label: 'crossPole', color: '#a78bfa' },
      { id: 'R4', hz: '3d',     label: 'gutSieve',  color: '#34d399' },
      { id: 'R5', hz: '27d',    label: 'skinArmor', color: '#f472b6' },
      { id: 'R6', hz: '365d',   label: '365-Art',   color: '#c084fc' }
    ]
  };
})();

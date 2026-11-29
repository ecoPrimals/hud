// redox/layers-data.js — 8 Concentric CIS ⇄ nestgate.io TUBE ⇄ TRANS Layers + Cron Rings (<100 lines).
(function () {
  if (window.GaiaRedoxLayers) return;
  window.GaiaRedoxLayers = {
    LAYERS: [
      { n: 8, id: 'skin',   color: '#5aad72', r: '1.00→∞',    cis: 'petalTongue SVG · Chipmunk HUD', tube: 'nestgate.io Skin Membrane', trans: 'primals.eco · hud.primals.eco WAN' },
      { n: 7, id: 'head',   color: '#ff8c6b', r: '0.92–1.00', cis: '3-Eye Optic Chiasm · Audio Gaze', tube: 'Sensory CrownAperture',     trans: 'grapheneGate Pixel 8a Left-Eye' },
      { n: 6, id: 'brain',  color: '#9b7ed4', r: '0.78–0.92', cis: 'biomeOS neuralAPI (:31415/UDS)',  tube: '14-Primal Neural Switch',   trans: 'MCP Bridge · Gonzales Engine' },
      { n: 5, id: 'heart',  color: '#e056fd', r: '0.64–0.78', cis: '72 BPM Beat / 18 Breath HOTP',    tube: '1 Hz Cross-Pole Pacemaker', trans: '6-VPS Big Band Syncopation' },
      { n: 4, id: 'guts',   color: '#ffd93d', r: '0.50–0.64', cis: 'loamSpine · squirrel Shadows',    tube: 'Digestive Cipher Conduit',  trans: 'kevin.primals.eco Vault Intake' },
      { n: 3, id: 'metab',  color: '#f0883e', r: '0.35–0.50', cis: 'sweetGrass · toadStool [ribo]',   tube: 'riboCipher [0xEC,0x01] Bus', trans: 'Cloudflare WAN Tunnel Ingress' },
      { n: 2, id: 'muscle', color: '#d45b5b', r: '0.19–0.35', cis: 'bearDog :9200 · barraCuda Mesh',  tube: 'WireGuard + Gate Actuator', trans: 'eastGate .248 ⇄ northGate .147' },
      { n: 1, id: 'ground', color: '#58a6ff', r: '0.00–0.19', cis: 'rhizoCrypt · Null Point 0.00',    tube: 'Plumb +90°N ↕ -90°S Axis',  trans: '///3-Words GIS · Google Earth' }
    ],
    CRON: [
      { id: 'R0', hz: '1.2 Hz', label: 'lub-DUB',   color: '#fb7185' },
      { id: 'R1', hz: '0.3 Hz', label: 'breath',    color: '#38bdf8' },
      { id: 'R2', hz: '1/15s',  label: 'squirrel',  color: '#fbbf24' },
      { id: 'R3', hz: '1/60s',  label: 'crossPole', color: '#a78bfa' },
      { id: 'R4', hz: '1/15m',  label: 'synoptic',  color: '#34d399' },
      { id: 'R5', hz: '24h',    label: 'diurnal',   color: '#f472b6' },
      { id: 'R6', hz: '365d',   label: 'orbital',   color: '#60a5fa' }
    ]
  };
})();

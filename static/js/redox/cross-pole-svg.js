// redox/cross-pole-svg.js — 1 Hz Spinning Cross-Pole Compass + Vantage Ray SVG (<100 lines).
(function () {
  if (window.GaiaCrossPoleSvg) return;
  function render(deg, vantage, klein) {
    const rot = ((Number(deg) || 0) + (klein ? 180 : 0)) % 360;
    const col = vantage === 'out' ? '#fb923c' : (vantage === 'in' ? '#2dd4bf' : '#86efac');
    const ray = vantage === 'out'
      ? '<path d="M10,10 L32,32 M78,10 L56,32 M10,78 L32,56 M78,78 L56,56" stroke="#fb923c" stroke-width="1.6" stroke-dasharray="3 2"/>'
      : (vantage === 'in'
        ? '<path d="M44,44 L10,10 M44,44 L78,10 M44,44 L10,78 M44,44 L78,78" stroke="#2dd4bf" stroke-width="1.6"/>'
        : '<circle cx="44" cy="44" r="28" fill="none" stroke="#86efac" stroke-width="1.2" stroke-dasharray="3 3"/>');
    return `
      <svg viewBox="0 0 88 88" width="76" height="76" style="flex:0 0 auto;background:#060a12;border-radius:50%;border:1px solid ${col}66">
        <circle cx="44" cy="44" r="39" fill="none" stroke="#334155" stroke-width="1"/>
        ${ray}
        <g transform="rotate(${rot.toFixed(1)} 44 44)">
          <line x1="44" y1="9" x2="44" y2="79" stroke="${col}" stroke-width="1.8"/>
          <line x1="9" y1="44" x2="79" y2="44" stroke="#fde68a" stroke-width="1.8"/>
          <circle cx="44" cy="11" r="3" fill="#4ade80"/>
          <circle cx="44" cy="77" r="3" fill="#60a5fa"/>
          <circle cx="11" cy="44" r="3" fill="#2dd4bf"/>
          <circle cx="77" cy="44" r="3" fill="#fb923c"/>
        </g>
        <circle cx="44" cy="44" r="6" fill="#0b1322" stroke="#fde68a" stroke-width="1.5"/>
        <text x="44" y="47" text-anchor="middle" fill="#fde68a" font-size="8" font-family="monospace">✚</text>
        <text x="44" y="8" text-anchor="middle" fill="#86efac" font-size="6.5" font-family="monospace">up⟳</text>
        <text x="44" y="86" text-anchor="middle" fill="#93c5fd" font-size="6.5" font-family="monospace">down⟲</text>
      </svg>`;
  }
  window.GaiaCrossPoleSvg = { render };
})();

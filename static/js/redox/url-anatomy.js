// redox/url-anatomy.js — Live URL-is-Anatomy Decoder (#246-url-is-anatomy.jpg) (<100 lines).
(function () {
  if (window.GaiaUrlAnatomy) return;
  function render() {
    const u = location.href;
    const hasQ = u.includes('?');
    const hasAmp = u.includes('&');
    const hasHash = u.includes('#');
    return `
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-top:6px;padding-top:6px;border-top:1px dashed rgba(148,163,184,.2);font-size:9.8px;color:#94a3b8;align-items:center">
        <span style="color:#86efac;font-weight:700">🧬 URL IS ANATOMY:</span>
        <span class="grx-badge" title="Protocol Gate Eyes"><b>:</b> nestGate(eyes)</span>
        <span class="grx-badge" title="Null Pinhole Aperture"><b>.</b> petalTongue(pinhole)</span>
        <span class="grx-badge" title="Diagonal Salt Cut"><b>//</b> loamSpine(cut)</span>
        <span class="grx-badge" style="${hasQ ? 'border-color:#fbbf24;color:#fde68a' : 'opacity:.65'}"><b>?</b> songBird(CIS)</span>
        <span class="grx-badge" style="${hasAmp ? 'border-color:#c084fc;color:#e9d5ff' : 'opacity:.65'}"><b>&amp;</b> swarmVine(Klein)</span>
        <span class="grx-badge" title="Identity -> Relation"><b>@</b> bingoCube(id)</span>
        <span class="grx-badge" style="${hasHash ? 'border-color:#2dd4bf;color:#99f6e4' : 'opacity:.65'}"><b>#</b> squirrel(${location.hash || '#root'})</span>
      </div>`;
  }
  window.GaiaUrlAnatomy = { render };
})();

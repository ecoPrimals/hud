// redox/guidestone-spectrum.js — Reinjection of 365 colors as concepts + light + sound (<100 lines).
(function () {
  if (window.GaiaSpectrum) return;
  const st = { data: null };

  function playTone(hz, dur, type) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = window.__gaiaAc || (window.__gaiaAc = new AC());
    if (ac.state === 'suspended') ac.resume();
    const now = ac.currentTime;
    [[hz, type || 'sine', 0.14], [hz * 1.5, 'triangle', 0.05], [hz * 0.5, 'sine', 0.08]].forEach(([f, t, g]) => {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = t; o.frequency.setValueAtTime(Math.min(1760, Math.max(48, f)), now);
      gn.gain.setValueAtTime(g, now); gn.gain.exponentialRampToValueAtTime(0.0008, now + (dur || 1.2));
      o.connect(gn); gn.connect(ac.destination); o.start(now); o.stop(now + (dur || 1.2));
    });
  }

  function reinject(cssBands) {
    const root = document.documentElement;
    (cssBands || []).forEach(b => root.style.setProperty(`--band-${b.band}`, b.hex));
    const sun = (st.data && st.data.answer) || {};
    if (sun.hex) {
      root.style.setProperty('--sun-song', sun.hex);
      root.style.setProperty('--gold', sun.hex);
      root.style.setProperty('--ox', sun.hex);
    }
    root.style.setProperty('--mint', (cssBands.find(b => b.band === 'green') || {}).hex || '#4ade80');
    root.style.setProperty('--violet', (cssBands.find(b => b.band === 'violet') || {}).hex || '#c084fc');
    root.style.setProperty('--cyan', '#2dd4bf');
  }

  async function ensure() {
    if (st.data) return st.data;
    st.data = await fetch('/api/spectrum', { cache: 'no-store' }).then(r => r.json()).catch(() => null);
    if (st.data && st.data.bands) reinject(st.data.bands);
    return st.data;
  }

  function mount(host) {
    if (!host) return;
    ensure().then(d => {
      if (!d) { host.innerHTML = '<div class="sn-box">spectrum offline</div>'; return; }
      const a = d.answer || {};
      host.innerHTML = `
        <div class="sn-box" style="border-color:${a.hex || '#fb923c'}">
          <h3><span>☀️ WHAT COLOR IS THE SONG OF THE SUN?</span>
            <button class="grx-vbtn active" id="gs-sun-play">▶ Play G2 · 98Hz · 72 BPM</button></h3>
          <div class="sn-kv" style="font-size:13px;line-height:1.6">
            <b style="color:${a.hex}">${(a.color || 'gold-amber').toUpperCase()}</b>
            · hex <code>${a.hex}</code> · band <b>OX</b> · concept <b>sun_song</b> · note <b>${a.note}</b> @ ${a.hz}Hz · ${a.bpm} BPM<br/>
            <span style="color:#94a3b8">${a.physics || ''}</span>
          </div>
        </div>
        <div class="sn-grid3">${(d.bands || []).map(b => `
          <button class="sn-box" data-band-tone="${b.hz}" data-band-hex="${b.hex}" style="cursor:pointer;border-color:${b.hex};text-align:left">
            <div style="color:${b.hex};font-weight:700">${b.band.toUpperCase()} · ${b.concept}</div>
            <div class="sn-kv">${b.note} · ${b.hz}Hz<br/>${b.hud_fn}<br/><em>${b.guidestone_hint}</em></div>
          </button>`).join('')}</div>
        <div class="sn-box"><h3><span>🗿 Guidestones · paintings that teach HUD look &amp; function</span>
          <a class="grx-vbtn" href="/paintings" target="_blank">Full 365 ↗</a></h3>
          <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:7px">
            ${(d.guidestones || []).map(g => `
              <div data-gs="${g.file}" style="cursor:pointer;border:1px solid ${g.hex}66;border-radius:8px;overflow:hidden;background:#050912">
                <img src="${g.url}" alt="${g.file}" loading="lazy" style="width:100%;height:90px;object-fit:cover;display:block"/>
                <div style="padding:5px 6px;font-size:9px"><b style="color:${g.hex}">${g.band} · ${g.note}</b><div style="color:#cbd5e1">${g.why}</div></div>
              </div>`).join('')}
          </div>
        </div>`;
      host.querySelector('#gs-sun-play')?.addEventListener('click', () => playTone(a.hz || 98, 1.6, 'sawtooth'));
      host.addEventListener('click', (ev) => {
        const tone = ev.target.closest('[data-band-tone]');
        if (tone) playTone(+tone.dataset.bandTone, 0.9);
        const gs = ev.target.closest('[data-gs]');
        if (gs && d.guidestones) {
          const g = d.guidestones.find(x => x.file === gs.dataset.gs);
          if (g) {
            playTone(g.hz, 0.7);
            if (window.GaiaEctodermLightbox) window.GaiaEctodermLightbox.open({
              canonical: `GUIDESTONE · ${g.file}`, title: g.why, url: g.url, band: g.band,
              dim: `${g.concept} · ${g.note}`, tissue: 'guidestone', silo: 'spectrum', deg: 0
            });
          }
        }
      });
    });
  }

  window.GaiaSpectrum = { ensure, mount, playTone, reinject };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => ensure());
  else ensure();
})();

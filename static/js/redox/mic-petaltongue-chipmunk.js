// redox/mic-petaltongue-chipmunk.js — Live Mic -> Gaia petalTongue Speech + Chipmunk Music Duet (<100 lines).
(function () {
  if (window.GaiaPetalMic) return;
  const NOTES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
  const st = { active: false, hz: 130.8, note: 'C3', bpm: 102, lastBeat: 0, ctx: null, rec: null };
  const hzToNote = (hz) => { const m = Math.round(12 * Math.log2(Math.max(hz, 55) / 440) + 69); return `${NOTES[((m % 12) + 12) % 12]}${Math.floor(m / 12) - 1}`; };

  function playChipmunkDuet(hz, dur) {
    const ac = st.ctx || (st.ctx = new (window.AudioContext || window.webkitAudioContext)());
    if (ac.state === 'suspended') ac.resume();
    const now = ac.currentTime;
    [[hz * 0.5, 'sine', 0.12], [hz * 1.5, 'sawtooth', 0.05], [hz * 2.0, 'triangle', 0.08]].forEach(([f, type, g]) => {
      const o = ac.createOscillator(), gn = ac.createGain();
      o.type = type; o.frequency.setValueAtTime(Math.min(1760, Math.max(48, f)), now);
      gn.gain.setValueAtTime(g, now); gn.gain.exponentialRampToValueAtTime(0.0008, now + dur);
      o.connect(gn); gn.connect(ac.destination); o.start(now); o.stop(now + dur);
    });
  }

  function detectPitch(buf, sr) {
    let rms = 0;
    for (let i = 0; i < buf.length; i++) rms += buf[i] * buf[i];
    if (Math.sqrt(rms / buf.length) < 0.018) return null;
    let bestK = -1, bestC = 0;
    for (let k = Math.floor(sr / 520); k < Math.floor(sr / 75); k++) {
      let c = 0;
      for (let i = 0; i < 512; i++) c += buf[i] * buf[i + k];
      if (c > bestC) { bestC = c; bestK = k; }
    }
    return bestK > 0 ? sr / bestK : null;
  }

  async function converse(text) {
    const v = (window.GaiaRedoxBus && window.GaiaRedoxBus.state.vantage) || 'local';
    const out = document.getElementById('gpm-status');
    if (out) out.textContent = `🌸 petalTongue hearing "${text}" (${st.note} · ${Math.round(st.bpm)} BPM)…`;
    playChipmunkDuet(st.hz, 0.34);
    const r = await fetch('/api/voice/converse', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify({ text, note: st.note, pitch_hz: st.hz, bpm: st.bpm, vantage: v })
    }).then(x => x.json()).catch(() => null);
    if (!r) return;
    if (out) out.innerHTML = `<b style="color:#86efac">Gaia:</b> ${r.gaia_reply}<br><b style="color:#fbbf24">🐿️ Chipmunk:</b> ${r.chipmunk_bar}`;
    if (window.speechSynthesis) { speechSynthesis.cancel(); speechSynthesis.speak(new SpeechSynthesisUtterance(r.gaia_reply)); }
    if (r.intent && r.intent.startsWith('veil:') && window.GaiaBingoVeil) window.GaiaBingoVeil.setMode(r.intent.split(':')[1]);
    if (r.intent && r.intent.startsWith('vantage:') && window.GaiaRedoxBus) window.GaiaRedoxBus.setVantage(r.intent.split(':')[1]);
    if (r.intent && r.intent.startsWith('nav:')) location.href = r.intent.slice(4);
  }

  async function toggleMic() {
    const btn = document.getElementById('gpm-mic-btn');
    if (st.active) { st.active = false; st.rec && st.rec.stop(); if (btn) btn.textContent = '🎙️ Start Mic (Talk + Make Music)'; return; }
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    st.ctx = st.ctx || new (window.AudioContext || window.webkitAudioContext)();
    const src = st.ctx.createMediaStreamSource(stream), an = st.ctx.createAnalyser();
    an.fftSize = 2048; src.connect(an); st.active = true;
    if (btn) btn.textContent = '🔴 Listening + Jamming';
    const buf = new Float32Array(an.fftSize);
    const loop = () => {
      if (!st.active) return;
      an.getFloatTimeDomainData(buf);
      const hz = detectPitch(buf, st.ctx.sampleRate);
      if (hz) {
        st.hz = hz; st.note = hzToNote(hz);
        const now = performance.now(), dt = now - st.lastBeat;
        if (dt > 290) {
          if (dt < 1400) st.bpm = Math.max(72, Math.min(164, 60000 / dt));
          st.lastBeat = now; playChipmunkDuet(st.hz, 0.22);
          const tag = document.getElementById('gpm-pitch');
          if (tag) tag.textContent = `${st.note} (${Math.round(st.hz)}Hz · ${Math.round(st.bpm)} BPM)`;
        }
      }
      requestAnimationFrame(loop);
    };
    loop();
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SR) { st.rec = new SR(); st.rec.continuous = true; st.rec.onresult = (e) => { const t = e.results[e.results.length - 1][0].transcript; if (t) converse(t.trim()); }; st.rec.start(); }
  }

  function mount() {
    if (document.getElementById('gaia-petal-mic')) return;
    const d = document.createElement('section');
    d.id = 'gaia-petal-mic';
    d.style.cssText = 'max-width:1280px;margin:8px auto;padding:8px 12px;background:#091224;border:1px solid #1e3a5f;border-radius:10px;font:12px monospace;color:#e2e8f0';
    d.innerHTML = `<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><strong style="color:#f472b6">🌸🎙️ petalTongue Voice + Chipmunk Jam</strong><button class="grx-vbtn active" id="gpm-mic-btn">🎙️ Start Mic (Talk + Make Music)</button><span id="gpm-pitch" style="color:#7dd3fc">C3 (131Hz · 102 BPM)</span><input id="gpm-say" placeholder="Speak into mic or type to Gaia & Chipmunk…" style="flex:1;min-width:170px;background:#050811;border:1px solid #334155;color:#e2e8f0;padding:4px 8px;border-radius:6px;font:12px monospace"/><button class="grx-vbtn" id="gpm-send">Send / Jam 🎵</button></div><div id="gpm-status" style="margin-top:6px;color:#94a3b8;line-height:1.45">Speak into your mic: Gaia replies via petalTongue &amp; Chipmunk locks Big Band brass/bass harmony to your live voice!</div>`;
    (document.querySelector('.sn-wrap') || document.querySelector('.grx-shell') || document.body).prepend(d);
    document.getElementById('gpm-mic-btn').onclick = () => toggleMic().catch(e => { document.getElementById('gpm-status').textContent = 'Mic permission needed: ' + e.message; });
    document.getElementById('gpm-send').onclick = () => { const inp = document.getElementById('gpm-say'); converse((inp && inp.value) || 'Sing with me across the membrane'); };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
  window.GaiaPetalMic = { converse, toggleMic, playChipmunkDuet };
})();

// redox/io-bus.js — One HUD, many I/O. Touch · scan · accel · mouse · keyboard. LARGE is more interactable. (<100L)
(function () {
  if (window.GaiaIO && window.GaiaIO.v >= 1) return;
  const st = { x: 0.5, y: 0.5, keys: {}, a: 0, b: 0, g: 0, cam: false, ptr: 'mouse' };
  const CSS = `#io-dock{position:fixed;right:max(8px,var(--rail-r,8px));top:max(8px,var(--rail-t,8px));z-index:90;display:flex;flex-wrap:wrap;gap:5px;max-width:42vw;pointer-events:auto}
#io-dock button{padding:.2rem .45rem;border:1px solid #86efac;border-radius:8px;background:#071018ee;color:#86efac;font:10px ui-monospace,monospace;cursor:pointer}
#io-dock button.on{background:#86efac;color:#041008}
#io-scan{position:fixed;right:max(8px,var(--rail-r,8px));bottom:max(72px,var(--rail-b,48px));z-index:89;width:min(180px,28vw);aspect-ratio:3/4;border-radius:12px;border:1px solid #86efac;background:#000;object-fit:cover}
html[data-ap=S] #io-dock{max-width:96vw;left:8px;right:8px;top:auto;bottom:8px}`;
  function emit(extra) {
    const r = document.documentElement;
    r.style.setProperty('--io-x', st.x.toFixed(3));
    r.style.setProperty('--io-y', st.y.toFixed(3));
    r.style.setProperty('--io-b', String(st.b));
    r.style.setProperty('--io-g', String(st.g));
    r.dataset.io = st.ptr;
    window.dispatchEvent(new CustomEvent('gaia-io', { detail: Object.assign({ x: st.x, y: st.y, a: st.a, b: st.b, g: st.g, ptr: st.ptr }, extra || {}) }));
  }
  function ptr(ev) {
    st.ptr = ev.pointerType || (ev.touches ? 'touch' : 'mouse');
    st.x = ev.clientX / Math.max(1, innerWidth);
    st.y = ev.clientY / Math.max(1, innerHeight);
    emit();
  }
  let sx = 0;
  function boot() {
    if (!document.getElementById('io-css')) {
      const s = document.createElement('style'); s.id = 'io-css'; s.textContent = CSS; document.head.appendChild(s);
    }
    let dock = document.getElementById('io-dock');
    if (!dock) { dock = document.createElement('nav'); dock.id = 'io-dock'; document.body.appendChild(dock); }
    dock.innerHTML = '<button data-io="gyro">accel</button><button data-io="scan">scan</button><span class="pill" id="io-readout">mouse</span>';
    window.addEventListener('pointermove', ptr, { passive: true });
    window.addEventListener('pointerdown', function (ev) { sx = ev.clientX; ptr(ev); }, { passive: true });
    window.addEventListener('pointerup', function (ev) {
      const dx = ev.clientX - sx;
      if (Math.abs(dx) > 64 && st.ptr === 'touch') emit({ swipe: dx < 0 ? 'left' : 'right' });
    });
    window.addEventListener('keydown', function (ev) {
      st.keys[ev.key] = 1; st.ptr = 'key';
      emit({ key: ev.key });
    });
    window.addEventListener('keyup', function (ev) { st.keys[ev.key] = 0; });
    dock.onclick = async function (ev) {
      const b = ev.target.closest('[data-io]'); if (!b) return;
      if (b.getAttribute('data-io') === 'gyro') {
        if (typeof DeviceOrientationEvent !== 'undefined' && DeviceOrientationEvent.requestPermission) {
          const p = await DeviceOrientationEvent.requestPermission().catch(function () { return 'denied'; });
          if (p !== 'granted') return;
        }
        window.addEventListener('deviceorientation', function (e) {
          if (e.beta == null) return;
          st.a = e.alpha || 0; st.b = e.beta; st.g = e.gamma || 0; st.ptr = 'accel';
          st.x = Math.max(0, Math.min(1, 0.5 + (st.g / 70)));
          st.y = Math.max(0, Math.min(1, 0.5 + ((st.b - 35) / 80)));
          emit();
        });
        b.classList.add('on');
      }
      if (b.getAttribute('data-io') === 'scan' && navigator.mediaDevices) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          let v = document.getElementById('io-scan');
          if (!v) { v = document.createElement('video'); v.id = 'io-scan'; v.autoplay = true; v.playsInline = true; document.body.appendChild(v); }
          v.srcObject = stream; st.cam = true; st.ptr = 'scan'; b.classList.add('on'); emit();
        } catch (e) { b.textContent = 'scan denied'; }
      }
    };
    const ro = document.getElementById('io-readout');
    setInterval(function () { if (ro) ro.textContent = st.ptr + ' ' + Math.round(st.x * 100) + ',' + Math.round(st.y * 100); }, 250);
  }
  window.GaiaIO = { st: st, emit: emit, v: 1 };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

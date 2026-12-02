// redox/gpu-thermal.js — 80% die envelope. 3090 MHz/600 W is cliff. Never wrap JSON.
(function () {
  if (window.GaiaGpuThermal) return;
  function paint(j) {
    const el = document.getElementById('sn-gpu');
    if (!el || !j || !j.ok) return;
    el.textContent = 'GPU ' + j.temp_c + '°C · ' + j.clock_mhz + '/' + j.clock_lock_mhz + ' MHz · ' + j.power_limit_w + 'W · ' + j.use_max_pct + '%';
    el.style.color = j.cliff ? '#f87171' : (j.tlimit_remain_c < 12 ? '#fbbf24' : '#86efac');
    el.title = (j.name || 'GPU') + ' fan ' + j.fan_pct + '% util ' + j.util_pct + '% ' + j.watts + 'W · die lock ' + j.die_lock_pct + '% of ' + j.silicon_mhz + ' MHz · TΔ' + j.tlimit_remain_c;
  }
  function tick() {
    fetch('/api/gpu', { cache: 'no-store' }).then(function (r) { return r.json(); }).then(paint).catch(function () {});
  }
  window.GaiaGpuThermal = { tick: tick };
  tick();
  setInterval(tick, 4000);
})();

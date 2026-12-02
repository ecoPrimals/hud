// redox/orrery-orbits.js — NEXT REDOX: Klein π/4 orrery onto snowglobe orbits.
// FRONT=GIS · BACK=π glass · ORBITS=8 models (each correct from self).
// Loads gaia-orrery when present; paints bodies on nested shells (LAN→WAN).
(function () {
  if (window.GaiaOrreryOrbits) return;
  var TAU = Math.PI * 2;
  var PI4 = Math.PI / 4;
  var R_FRAC = (window.GaiaPiBody && window.GaiaPiBody.EARTH_R_FRAC) || 0.42;

  // Fallback if gaia-orrery.js not yet loaded — same 8 Klein faces
  var FALLBACK = [
    { name: 'Ptolemy', type: 'geocentric', turn: 0, color: [200, 200, 210] },
    { name: 'Copernicus', type: 'heliocentric', turn: PI4, color: [201, 168, 76] },
    { name: 'Kepler', type: 'elliptical', turn: PI4 * 2, color: [63, 185, 80] },
    { name: 'Galileo', type: 'observational', turn: PI4 * 3, color: [88, 166, 255] },
    { name: 'Newton', type: 'gravitational', turn: PI4 * 4, color: [248, 81, 73] },
    { name: 'Einstein', type: 'relativistic', turn: PI4 * 5, color: [188, 140, 255] },
    { name: 'Bohr', type: 'quantized', turn: PI4 * 6, color: [240, 136, 62] },
    { name: 'Schrödinger', type: 'probabilistic', turn: PI4 * 7, color: [57, 211, 245] },
  ];

  // Shell radii match organism-pi-body LAYERS (orbit tracks)
  var TRACKS = [0.28, 0.48, 0.7, 0.88]; // LAN · mesh · VPS · WAN

  var state = { model: 0, t0: performance.now(), raf: 0 };

  function models() {
    var O = window.GAIA_ORRERY;
    return (O && O.models && O.models.length) ? O.models : FALLBACK;
  }

  function ensureOrrery() {
    if (window.GAIA_ORRERY || document.getElementById('gaia-orrery-js')) return;
    var s = document.createElement('script');
    s.id = 'gaia-orrery-js';
    s.src = '/static/js/gaia-orrery.js?v=72';
    s.async = true;
    // gaia-orrery expects window.G.drawModules — stub if absent
    window.G = window.G || {};
    window.G.drawModules = window.G.drawModules || [];
    document.head.appendChild(s);
  }

  function bar() {
    var el = document.getElementById('sn-orrery');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'sn-orrery';
    el.className = 'sn-box';
    el.style.cssText = 'margin:8px 0;border-color:#c9a84c';
    el.innerHTML =
      '<h3><span>⚙ ORRERY · π/4 Klein orbits on snowglobe</span>' +
      '<span class="sn-pill" id="sn-orrery-model">Copernicus</span></h3>' +
      '<div class="sn-kv">each model correct from self · torque = info between faces</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' +
      '<button class="grx-vbtn" type="button" data-or="back">↶ turn</button>' +
      '<button class="grx-vbtn active" type="button" data-or="fwd">turn ↷</button>' +
      '<button class="grx-vbtn" type="button" data-or="torque">torque</button>' +
      '</div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-or]');
      if (!b) return;
      var O = window.GAIA_ORRERY;
      if (b.dataset.or === 'fwd') {
        if (O && O.rotate) O.rotate(1);
        else state.model = (state.model + 1) % models().length;
      } else if (b.dataset.or === 'back') {
        if (O && O.rotate) O.rotate(-1);
        else state.model = (state.model - 1 + models().length) % models().length;
      } else if (b.dataset.or === 'torque' && O && O.commands === undefined) {
        var pill = document.getElementById('sn-orrery-model');
        if (pill && O.torqueMatrix) {
          var i = (O.synthase && O.synthase.currentModel) || state.model;
          var j = (i + 1) % models().length;
          pill.textContent = 'τ=' + O.torqueMatrix[i][j].toFixed(2);
        }
      }
      syncPill();
    });
    var host = document.getElementById('hud-ouroboros') || document.getElementById('hud-stage');
    if (host) host.prepend(el);
    return el;
  }

  function syncPill() {
    var O = window.GAIA_ORRERY;
    var i = (O && O.synthase && O.synthase.currentModel) || state.model;
    var m = models()[i];
    var pill = document.getElementById('sn-orrery-model');
    if (pill && m) pill.textContent = m.name + ' · ' + ((m.turn || i * PI4) / PI4).toFixed(0) + '×π/4';
  }

  function paintOrbits(ctx, W, H) {
    if (!ctx || !W || !H) return;
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * R_FRAC;
    var ms = models();
    var O = window.GAIA_ORRERY;
    var cur = (O && O.synthase && O.synthase.currentModel) || state.model;
    var t = (performance.now() - state.t0) / 1000;
    var squash = 0.92; // match snowglobe foreshorten

    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      var track = TRACKS[i % TRACKS.length];
      var orbitR = R * track;
      var ang0 = (m.turn != null ? m.turn : i * PI4) + t * (0.08 + i * 0.01);
      var isCur = i === cur;
      var col = m.color || [88, 166, 255];
      var a = isCur ? 0.55 : 0.22;

      // orbital track (faint)
      ctx.beginPath();
      if (ctx.ellipse) ctx.ellipse(cx, cy, orbitR, orbitR * squash, 0, 0, TAU);
      else ctx.arc(cx, cy, orbitR, 0, TAU);
      ctx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (a * 0.35).toFixed(3) + ')';
      ctx.lineWidth = isCur ? 1.2 : 0.6;
      ctx.stroke();

      // body on orbit — radius modulated by model if available
      var rr = 1;
      if (typeof m.radius === 'function') {
        try { rr = m.radius(t * 0.4 + i); } catch (e) { rr = 1; }
      }
      var br = orbitR * (0.92 + 0.08 * (rr || 1));
      var bx = cx + Math.cos(ang0) * br;
      var by = cy + Math.sin(ang0) * br * squash;
      ctx.beginPath();
      ctx.arc(bx, by, isCur ? 4.5 : 3, 0, TAU);
      ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a.toFixed(3) + ')';
      ctx.shadowColor = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.8)';
      ctx.shadowBlur = isCur ? 10 : 4;
      ctx.fill();
      ctx.shadowBlur = 0;

      if (isCur) {
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.75)';
        ctx.font = '8px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(m.name, bx + 6, by - 2);
      }
    }

    // synthase rotor spokes (3 catalytic sites) around @
    var rotorR = R * 0.12;
    var rot = ((O && O.synthase && O.synthase.rotation) || cur * PI4) + t * 0.15;
    for (var s = 0; s < 3; s++) {
      var sa = rot + s * (TAU / 3);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(sa) * rotorR, cy + Math.sin(sa) * rotorR * squash);
      ctx.strokeStyle = 'rgba(201,168,76,0.35)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function boot() {
    ensureOrrery();
    bar();
    // globe-lithosphere calls GaiaOrreryOrbits.paint after snowglobe glass each frame
    // at=home mount: wrap GaiaPiBody.paint once
    function hookPi() {
      if (!window.GaiaPiBody || !window.GaiaPiBody.paint || window.GaiaPiBody.paint._orreryWrapped) return;
      var prev = window.GaiaPiBody.paint;
      window.GaiaPiBody.paint = function (ctx, W, H, opts) {
        prev(ctx, W, H, opts);
        paintOrbits(ctx, W, H);
      };
      window.GaiaPiBody.paint._orreryWrapped = true;
    }
    hookPi();
    setTimeout(hookPi, 600);
    setInterval(function () {
      var O = window.GAIA_ORRERY;
      if (O && O.rotate) O.rotate(1);
      else state.model = (state.model + 1) % models().length;
      syncPill();
    }, 12000);
    syncPill();
  }

  window.GaiaOrreryOrbits = { paint: paintOrbits, turn: function (d) {
    var O = window.GAIA_ORRERY;
    if (O && O.rotate) O.rotate(d || 1);
    else state.model = (state.model + (d || 1) + models().length) % models().length;
    syncPill();
  }, state: state };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

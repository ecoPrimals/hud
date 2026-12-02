// redox/orrery-orbits.js — Klein π/4 orrery on snowglobe.
// COUNTER-IMPOSITION: speck (left) + dual red rings + line through @
// = turn axis. Each π/4 turn lifts 2D→3D on the plane (GaiaTurn3d.elev).
(function () {
  if (window.GaiaOrreryOrbits) return;
  var TAU = Math.PI * 2;
  var PI4 = Math.PI / 4;
  var R_FRAC = (window.GaiaPiBody && window.GaiaPiBody.EARTH_R_FRAC) || 0.42;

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
  var TRACKS = [0.28, 0.48, 0.7, 0.88];
  var state = { model: 0, t0: performance.now() };

  function models() {
    var O = window.GAIA_ORRERY;
    return O && O.models && O.models.length ? O.models : FALLBACK;
  }

  function ensureOrrery() {
    if (window.GAIA_ORRERY || document.getElementById('gaia-orrery-js')) return;
    window.G = window.G || {};
    window.G.drawModules = window.G.drawModules || [];
    var s = document.createElement('script');
    s.id = 'gaia-orrery-js';
    s.src = '/static/js/gaia-orrery.js?v=73';
    s.async = true;
    document.head.appendChild(s);
  }

  function ensureTurn3d() {
    if (window.GaiaTurn3d) return window.GaiaTurn3d;
    window.GaiaTurn3d = {
      elev: Math.PI / 5,
      axis: Math.PI,
      turn: function (steps) {
        steps = steps == null ? 1 : steps;
        this.elev = (this.elev + steps * PI4) % Math.PI;
        return this.elev;
      },
    };
    return window.GaiaTurn3d;
  }

  function doTurn(dir) {
    dir = dir || 1;
    var O = window.GAIA_ORRERY;
    if (O && O.rotate) O.rotate(dir);
    else state.model = (state.model + dir + models().length) % models().length;
    // THE MOVE: Klein π/4 turn = counter-axis elev → 3D on 2D
    ensureTurn3d().turn(dir);
    syncPill();
  }

  function bar() {
    var el = document.getElementById('sn-orrery');
    if (el) return el;
    el = document.createElement('div');
    el.id = 'sn-orrery';
    el.className = 'sn-box';
    el.style.cssText = 'margin:8px 0;border-color:#c9a84c';
    el.innerHTML =
      '<h3><span>⚙ ORRERY · counter-axis turn → 3D</span>' +
      '<span class="sn-pill" id="sn-orrery-model">turn</span></h3>' +
      '<div class="sn-kv">speck · dual red rings · line through @ = counter-imposition</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' +
      '<button class="grx-vbtn" type="button" data-or="back">↶ turn</button>' +
      '<button class="grx-vbtn active" type="button" data-or="fwd">turn ↷ π/4</button>' +
      '<button class="grx-vbtn" type="button" data-or="face">face-on</button>' +
      '<button class="grx-vbtn" type="button" data-or="edge">edge-on</button>' +
      '</div>';
    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-or]');
      if (!b) return;
      var T = ensureTurn3d();
      if (b.dataset.or === 'fwd') doTurn(1);
      else if (b.dataset.or === 'back') doTurn(-1);
      else if (b.dataset.or === 'face') {
        T.elev = 0.12;
        syncPill();
      } else if (b.dataset.or === 'edge') {
        T.elev = Math.PI / 2 - 0.08;
        syncPill();
      }
    });
    var host = document.getElementById('hud-ouroboros') || document.getElementById('hud-stage');
    if (host) host.prepend(el);
    return el;
  }

  function syncPill() {
    var O = window.GAIA_ORRERY;
    var T = ensureTurn3d();
    var i = (O && O.synthase && O.synthase.currentModel) || state.model;
    var m = models()[i];
    var pill = document.getElementById('sn-orrery-model');
    if (pill && m) {
      pill.textContent =
        m.name + ' · elev=' + ((T.elev / PI4).toFixed(1)) + '×π/4';
    }
  }

  function paintOrbits(ctx, W, H) {
    if (!ctx || !W || !H) return;
    var T = ensureTurn3d();
    var cx = W / 2;
    var cy = H / 2;
    var R = Math.min(W, H) * R_FRAC;
    var squash = Math.max(0.08, Math.abs(Math.cos(T.elev)));
    var axis = T.axis;
    var ms = models();
    var O = window.GAIA_ORRERY;
    var cur = (O && O.synthase && O.synthase.currentModel) || state.model;
    var t = (performance.now() - state.t0) / 1000;
    var ca = Math.cos(axis);
    var sa = Math.sin(axis);

    function onEllipse(phi, r) {
      var xLocal = Math.cos(phi) * r;
      var yLocal = Math.sin(phi) * r * squash;
      return { x: cx + ca * xLocal - sa * yLocal, y: cy + sa * xLocal + ca * yLocal };
    }

    for (var i = 0; i < ms.length; i++) {
      var m = ms[i];
      var track = TRACKS[i % TRACKS.length];
      var orbitR = R * track;
      var ang0 = (m.turn != null ? m.turn : i * PI4) + t * (0.08 + i * 0.01);
      var isCur = i === cur;
      var col = m.color || [88, 166, 255];
      var a = isCur ? 0.55 : 0.2;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(axis);
      ctx.beginPath();
      if (ctx.ellipse) ctx.ellipse(0, 0, orbitR, orbitR * squash, 0, 0, TAU);
      else ctx.arc(0, 0, orbitR, 0, TAU);
      ctx.strokeStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + (a * 0.3).toFixed(3) + ')';
      ctx.lineWidth = isCur ? 1.2 : 0.5;
      ctx.stroke();
      ctx.restore();

      var p = onEllipse(ang0, orbitR);
      ctx.beginPath();
      ctx.arc(p.x, p.y, isCur ? 4.5 : 2.8, 0, TAU);
      ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',' + a.toFixed(3) + ')';
      ctx.shadowColor = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.7)';
      ctx.shadowBlur = isCur ? 10 : 3;
      ctx.fill();
      ctx.shadowBlur = 0;
      if (isCur) {
        ctx.fillStyle = 'rgba(' + col[0] + ',' + col[1] + ',' + col[2] + ',0.8)';
        ctx.font = '8px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.fillText(m.name, p.x + 6, p.y - 2);
      }
    }

    // synthase rotor in turned plane
    var rotorR = R * 0.12;
    var rot = ((O && O.synthase && O.synthase.rotation) || cur * PI4) + t * 0.15;
    for (var s = 0; s < 3; s++) {
      var sp = onEllipse(rot + s * (TAU / 3), rotorR);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(sp.x, sp.y);
      ctx.strokeStyle = 'rgba(201,168,76,0.4)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }
  }

  function boot() {
    ensureOrrery();
    ensureTurn3d();
    bar();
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
    setInterval(function () { doTurn(1); }, 14000);
    syncPill();
  }

  window.GaiaOrreryOrbits = {
    paint: paintOrbits,
    turn: doTurn,
    state: state,
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/**
 * chipmunk-bigband-ga.js
 * Rapping Chipmunk & The Sovereign Big Band — Core HUD Entry Engine
 *
 * 1. West-Coast Bounce + 6-VPS Big Band Web Audio Synthesizer (zero external deps)
 * 2. Real-time Genetic Algorithm Chromosome Sorter (music + lyric rhyme/cadence fitness)
 * 3. Beat & Breath Monotonic RFC 4226 HOTP Regenerator (CSPRNG + HKDF-SHA256 whitened; NO wall-clock TOTP)
 */
(function (global) {
  'use strict';

  var C2_HZ = 65.40639;
  var BOUNCE_SEMITONES = [0, 2, 3, 5, 7, 8, 10, 12]; // C minor bounce + octave

  var DEFAULT_CHAIRS = [
    { id: 'northgate-hud', chair: 'Lead Rapping Chipmunk', provider: 'NorthGate HUD', icon: '🐿️', color: '#56d364', duty: 'Membrane sort & GA conductor', stem: '/audio/tracks/track-02-self_chipmunk.wav' },
    { id: 'hetzner-chipmunk', chair: 'West-Coast 808 Bass', provider: 'Hetzner VPS', icon: '🎸', color: '#ff8844', duty: 'WireGuard heartbeat & 808 glide', stem: '/audio/tracks/track-04-bass_beardog.wav' },
    { id: 'digitalocean-chipmunk', chair: 'Big Band Brass', provider: 'DigitalOcean VPS', icon: '🎺', color: '#f0c648', duty: 'Edge scrub & horn stabs', stem: '/audio/tracks/track-00-hype_man.wav' },
    { id: 'vultr-chipmunk', chair: 'Songbird π-Harmony', provider: 'Vultr VPS', icon: '🐦', color: '#bc8cff', duty: 'SweetGrass braid & π-fifths', stem: '/audio/tracks/track-03-harmony_songbird.wav' },
    { id: 'ovh-chipmunk', chair: 'Bounce Claps & Kit', provider: 'OVHcloud VPS', icon: '🥁', color: '#39d3f5', duty: 'Replay guard & 2-and-4 clap', stem: '/audio/tracks/track-05-chorus.wav' },
    { id: 'gaia-lung-core', chair: 'Willis Breath Pad', provider: 'Blind Librarian', icon: '🫀', color: '#f778ba', duty: 'riboCipher & breath OTP gate', stem: '/audio/tracks/track-06-background_willis_hum.wav' }
  ];

  var DEFAULT_LYRIC_POOL = [
    { text: "Keys in the blind vault, cloud can't see the lock", rhyme: 'lock', syllables: 11 },
    { text: 'Chipmunks on the VPS, Big Band on the clock', rhyme: 'lock', syllables: 11 },
    { text: 'Passkey and BearDog, guard every block', rhyme: 'lock', syllables: 10 },
    { text: 'Plaintext never lands, solid as a rock', rhyme: 'lock', syllables: 10 },
    { text: 'Beats and breaths turn keys, throw away the time', rhyme: 'pulse', syllables: 10 },
    { text: 'Every lung inhale mints a fresh prime', rhyme: 'pulse', syllables: 10 },
    { text: 'Heartbeat steps the counter, sovereign by design', rhyme: 'pulse', syllables: 11 },
    { text: 'No NTP drift, pulse is on the line', rhyme: 'pulse', syllables: 10 },
    { text: 'RiboCipher sealed, zero bytes in the clear', rhyme: 'clear', syllables: 11 },
    { text: 'Hetzner to Vultr, brass section in your ear', rhyme: 'clear', syllables: 11 },
    { text: 'Songbird carries ciphertext far and near', rhyme: 'clear', syllables: 10 },
    { text: 'Cloud rent-seekers panic when the chipmunk steers', rhyme: 'clear', syllables: 11 },
    { text: 'They rent their whole mind — nah, they not like us', rhyme: 'band', syllables: 10 },
    { text: 'Six sovereign stewards riding on the Big Band bus', rhyme: 'band', syllables: 12 },
    { text: 'Genetic sort picks the cleanest chorus truss', rhyme: 'band', syllables: 11 },
    { text: 'Anti-secret shining, zero cloud to trust', rhyme: 'band', syllables: 10 }
  ];

  function csprngU32() {
    var buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return buf[0] >>> 0;
  }

  function popcount16(x) {
    x = x & 0xffff;
    var c = 0;
    while (x) {
      x &= x - 1;
      c++;
    }
    return c;
  }

  function degreeToHz(deg) {
    var semi = BOUNCE_SEMITONES[deg & 7] || 0;
    return +(C2_HZ * Math.pow(2, semi / 12)).toFixed(2);
  }

  function randomChromosome(lyricPool) {
    var nLyrics = lyricPool.length;
    var bass = [];
    for (var i = 0; i < 8; i++) bass.push(csprngU32() & 7);
    return {
      id: (csprngU32() & 0xfffff).toString(16).padStart(5, '0'),
      kickMask: csprngU32() & 0xffff,
      clapMask: csprngU32() & 0xffff,
      brassMask: csprngU32() & 0xffff,
      bassDegrees: bass,
      lyricIdx: [
        csprngU32() % nLyrics,
        csprngU32() % nLyrics,
        csprngU32() % nLyrics,
        csprngU32() % nLyrics
      ],
      voicesMask: 0x21 | (csprngU32() & 0x3f),
      bpm: 96 + (csprngU32() % 17),
      fitness: 0
    };
  }

  function scoreChromosome(ch, lyricPool) {
    var score = 0;
    var backbeat = (1 << 4) | (1 << 12);
    if ((ch.clapMask & backbeat) === backbeat) score += 220;
    var extraClaps = popcount16(ch.clapMask & ~backbeat);
    if (extraClaps <= 2) score += 60;
    else score -= extraClaps * 12;

    if (ch.kickMask & 1) score += 120;
    if (ch.kickMask & ((1 << 3) | (1 << 6) | (1 << 10))) score += 90;
    var kicks = popcount16(ch.kickMask);
    if (kicks >= 4 && kicks <= 7) score += 80;
    else score -= Math.abs(kicks - 5) * 14;

    if (ch.bassDegrees[0] === 0) score += 90;
    var octaves = 0;
    var distinct = {};
    for (var i = 0; i < 8; i++) {
      if (ch.bassDegrees[i] === 7) octaves++;
      distinct[ch.bassDegrees[i]] = true;
    }
    if (octaves >= 1 && octaves <= 3) score += 65;
    if (Object.keys(distinct).length >= 3) score += 50;

    var brassHits = popcount16(ch.brassMask);
    if (brassHits >= 2 && brassHits <= 5) score += 70;
    if ((ch.brassMask & ((1 << 7) | (1 << 14) | (1 << 15))) !== 0) score += 55;

    var lines = ch.lyricIdx.map(function (idx) { return lyricPool[idx % lyricPool.length]; });
    var seen = {};
    lines.forEach(function (l, k) {
      seen[ch.lyricIdx[k]] = true;
      if (l.syllables >= 9 && l.syllables <= 12) score += 25;
    });
    if (Object.keys(seen).length === 4) score += 90;
    var aabb = lines[0].rhyme === lines[1].rhyme && lines[2].rhyme === lines[3].rhyme;
    var abab = lines[0].rhyme === lines[2].rhyme && lines[1].rhyme === lines[3].rhyme;
    if (aabb || abab) score += 140;

    score += popcount16(ch.voicesMask & 0x3f) * 18;
    if (ch.bpm >= 100 && ch.bpm <= 106) score += 45;

    return Math.max(0, score);
  }

  function cloneChromosome(c) {
    return {
      id: c.id,
      kickMask: c.kickMask,
      clapMask: c.clapMask,
      brassMask: c.brassMask,
      bassDegrees: c.bassDegrees.slice(),
      lyricIdx: c.lyricIdx.slice(),
      voicesMask: c.voicesMask,
      bpm: c.bpm,
      fitness: c.fitness
    };
  }

  function createGeneticBandSorter(lyricPool) {
    var pool = (lyricPool && lyricPool.length >= 4) ? lyricPool : DEFAULT_LYRIC_POOL;
    var popSize = 16;
    var generation = 0;
    var population = [];
    for (var i = 0; i < popSize; i++) {
      var c = randomChromosome(pool);
      c.fitness = scoreChromosome(c, pool);
      population.push(c);
    }
    population.sort(function (a, b) { return b.fitness - a.fitness; });

    function tournamentPick() {
      var best = population[csprngU32() % population.length];
      for (var k = 0; k < 2; k++) {
        var cand = population[csprngU32() % population.length];
        if (cand.fitness > best.fitness) best = cand;
      }
      return best;
    }

    function stepGeneration() {
      population.forEach(function (c) { c.fitness = scoreChromosome(c, pool); });
      population.sort(function (a, b) { return b.fitness - a.fitness; });
      var next = [cloneChromosome(population[0]), cloneChromosome(population[1])];

      while (next.length < popSize) {
        var p1 = tournamentPick();
        var p2 = tournamentPick();
        var split = csprngU32() & 0xffff;
        var child = {
          id: (csprngU32() & 0xfffff).toString(16).padStart(5, '0'),
          kickMask: (p1.kickMask & split) | (p2.kickMask & (~split & 0xffff)),
          clapMask: (p1.clapMask & split) | (p2.clapMask & (~split & 0xffff)),
          brassMask: (p1.brassMask & split) | (p2.brassMask & (~split & 0xffff)),
          bassDegrees: [
            p1.bassDegrees[0], p1.bassDegrees[1], p1.bassDegrees[2], p1.bassDegrees[3],
            p2.bassDegrees[4], p2.bassDegrees[5], p2.bassDegrees[6], p2.bassDegrees[7]
          ],
          lyricIdx: [p1.lyricIdx[0], p1.lyricIdx[1], p2.lyricIdx[2], p2.lyricIdx[3]],
          voicesMask: (p1.voicesMask | p2.voicesMask) & 0x3f,
          bpm: (csprngU32() & 1) ? p1.bpm : p2.bpm,
          fitness: 0
        };
        var mut = csprngU32();
        if ((mut & 3) === 0) child.kickMask ^= (1 << ((mut >>> 4) & 15));
        if (((mut >>> 8) & 3) === 0) child.clapMask ^= (1 << ((mut >>> 12) & 15));
        if (((mut >>> 16) & 3) === 0) child.brassMask ^= (1 << ((mut >>> 20) & 15));
        if (((mut >>> 24) & 3) === 0) {
          child.bassDegrees[(mut >>> 26) & 7] = csprngU32() & 7;
        }
        if ((csprngU32() & 3) === 0) {
          child.lyricIdx[csprngU32() & 3] = csprngU32() % pool.length;
        }
        child.voicesMask |= 0x21;
        if ((csprngU32() & 3) === 0) {
          child.voicesMask |= (1 << (csprngU32() % 6));
        }
        child.fitness = scoreChromosome(child, pool);
        next.push(child);
      }

      next.sort(function (a, b) { return b.fitness - a.fitness; });
      population = next;
      generation += 1;
      return snapshot();
    }

    function snapshot() {
      var winner = population[0];
      return {
        generation: generation,
        winner: winner,
        topFitness: winner.fitness,
        medianFitness: population[population.length >> 1].fitness,
        leaderboard: population.slice(0, 5),
        lyrics: winner.lyricIdx.map(function (idx) { return pool[idx % pool.length]; }),
        bassHz: winner.bassDegrees.map(degreeToHz)
      };
    }

    for (var g = 0; g < 6; g++) stepGeneration();

    return {
      stepGeneration: stepGeneration,
      snapshot: snapshot
    };
  }

  function createBeatBreathHotpEngine() {
    var ikm = new Uint8Array(32);
    var salt = new Uint8Array(32);
    crypto.getRandomValues(ikm);
    crypto.getRandomValues(salt);

    var BEATS_PER_STEP = 16;
    var BREATHS_PER_STEP = 4;
    var lastStep = -1;
    var currentCode = '------';
    var currentSeedFingerprint = 'whitening...';

    function epochStep(totalBeats, totalBreaths) {
      return Math.floor(totalBeats / BEATS_PER_STEP) + Math.floor(totalBreaths / BREATHS_PER_STEP);
    }

    async function deriveWhitenedHotpKey(auxText) {
      var enc = new TextEncoder();
      var baseKey = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
      var infoBytes = enc.encode('gaia.chipmunk-bigband.hotp-seed.v1|' + auxText);
      var bits = await crypto.subtle.deriveBits(
        { name: 'HKDF', hash: 'SHA-256', salt: salt, info: infoBytes },
        baseKey,
        160
      );
      return new Uint8Array(bits);
    }

    async function computeRfc4226Hotp(secretBytes, counter) {
      var counterBuf = new ArrayBuffer(8);
      var view = new DataView(counterBuf);
      var hi = Math.floor(counter / 0x100000000);
      var lo = counter >>> 0;
      view.setUint32(0, hi, false);
      view.setUint32(4, lo, false);

      var hmacKey = await crypto.subtle.importKey(
        'raw',
        secretBytes,
        { name: 'HMAC', hash: 'SHA-1' },
        false,
        ['sign']
      );
      var mac = new Uint8Array(await crypto.subtle.sign('HMAC', hmacKey, new Uint8Array(counterBuf)));
      var offset = mac[19] & 0x0f;
      var binCode =
        ((mac[offset] & 0x7f) << 24) |
        ((mac[offset + 1] & 0xff) << 16) |
        ((mac[offset + 2] & 0xff) << 8) |
        (mac[offset + 3] & 0xff);
      var otp = (binCode >>> 0) % 1000000;
      return String(otp).padStart(6, '0');
    }

    async function updateForPulse(totalBeats, totalBreaths, arrangementId, forceReseed) {
      if (forceReseed) {
        crypto.getRandomValues(ikm);
        crypto.getRandomValues(salt);
        lastStep = -1;
      }
      var step = epochStep(totalBeats, totalBreaths);
      if (step !== lastStep || currentCode === '------') {
        lastStep = step;
        var secret = await deriveWhitenedHotpKey(arrangementId || 'genesis');
        currentCode = await computeRfc4226Hotp(secret, step);
        currentSeedFingerprint = Array.from(secret.slice(0, 4))
          .map(function (b) { return b.toString(16).padStart(2, '0'); })
          .join('');
      }
      var beatsIntoStep = totalBeats % BEATS_PER_STEP;
      var breathsIntoStep = totalBreaths % BREATHS_PER_STEP;
      return {
        code: currentCode,
        step: step,
        totalBeats: totalBeats,
        totalBreaths: totalBreaths,
        beatsUntilNext: BEATS_PER_STEP - beatsIntoStep,
        breathsUntilNext: BREATHS_PER_STEP - breathsIntoStep,
        fingerprint: currentSeedFingerprint
      };
    }

    return {
      epochStep: epochStep,
      updateForPulse: updateForPulse
    };
  }

  function createBigBandSynth(options) {
    var opts = options || {};
    var ctx = null;
    var master = null;
    var analyser = null;
    var noiseBuffer = null;
    var isPlaying = false;
    var speechEnabled = opts.speechEnabled !== false;
    var stemsEnabled = false;
    var stemEls = {};
    var stepIndex = 0;
    var barCount = 0;
    var totalBeats = 0;
    var totalBreaths = 0;
    var timerId = null;
    var nextNoteTime = 0;
    var swing = 0.14;
    var pitchScale = 1.0;

    var sorter = createGeneticBandSorter(opts.lyricPool);
    var otpEngine = createBeatBreathHotpEngine();
    var currentSnap = sorter.snapshot();
    var latestOtp = { code: '------', step: 0, beatsUntilNext: 16, breathsUntilNext: 4, fingerprint: 'init' };

    function ensureAudio() {
      if (ctx) return;
      var AudioCtx = global.AudioContext || global.webkitAudioContext;
      ctx = new AudioCtx();
      master = ctx.createGain();
      master.gain.value = 0.78;
      analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      master.connect(analyser);
      analyser.connect(ctx.destination);

      var len = Math.floor(ctx.sampleRate * 0.25);
      noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
      var data = noiseBuffer.getChannelData(0);
      for (var i = 0; i < len; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ctx.sampleRate * 0.045));
      }
    }

    function playKick(t) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(148, t);
      osc.frequency.exponentialRampToValueAtTime(41, t + 0.11);
      g.gain.setValueAtTime(0.95, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.24);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.25);
    }

    function playClap(t) {
      [0, 0.014].forEach(function (offset) {
        var src = ctx.createBufferSource();
        src.buffer = noiseBuffer;
        var bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(1350, t + offset);
        bp.Q.value = 1.4;
        var g = ctx.createGain();
        g.gain.setValueAtTime(0.55, t + offset);
        g.gain.exponentialRampToValueAtTime(0.001, t + offset + 0.14);
        src.connect(bp);
        bp.connect(g);
        g.connect(master);
        src.start(t + offset);
        src.stop(t + offset + 0.15);
      });
    }

    function playHat(t, accent) {
      var src = ctx.createBufferSource();
      src.buffer = noiseBuffer;
      var hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 7200;
      var g = ctx.createGain();
      g.gain.setValueAtTime(accent ? 0.16 : 0.07, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
      src.connect(hp);
      hp.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + 0.05);
    }

    function play808Bass(t, hz, dur) {
      var osc = ctx.createOscillator();
      var sub = ctx.createOscillator();
      var lp = ctx.createBiquadFilter();
      var g = ctx.createGain();
      osc.type = 'sawtooth';
      sub.type = 'sine';
      osc.frequency.setValueAtTime(hz * 1.04, t);
      osc.frequency.exponentialRampToValueAtTime(hz, t + 0.04);
      sub.frequency.setValueAtTime(hz, t);
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(290, t);
      lp.frequency.exponentialRampToValueAtTime(110, t + dur);
      g.gain.setValueAtTime(0.46, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(lp);
      sub.connect(lp);
      lp.connect(g);
      g.connect(master);
      osc.start(t);
      sub.start(t);
      osc.stop(t + dur + 0.02);
      sub.stop(t + dur + 0.02);
    }

    function playBrassStab(t, rootHz) {
      var ratios = [4.0, 4.7568, 5.993, 7.127];
      ratios.forEach(function (r, idx) {
        var osc = ctx.createOscillator();
        var lp = ctx.createBiquadFilter();
        var g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.detune.value = (idx - 1.5) * 7;
        osc.frequency.setValueAtTime(rootHz * r * pitchScale, t);
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(2600, t);
        lp.frequency.exponentialRampToValueAtTime(680, t + 0.16);
        g.gain.setValueAtTime(0.095, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.17);
        osc.connect(lp);
        lp.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.18);
      });
    }

    function playSongbirdPiHarmony(t, rootHz) {
      [3.0, Math.PI, 4.5].forEach(function (mult) {
        var osc = ctx.createOscillator();
        var g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(rootHz * mult * pitchScale, t);
        g.gain.setValueAtTime(0.06, t);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
        osc.connect(g);
        g.connect(master);
        osc.start(t);
        osc.stop(t + 0.3);
      });
    }

    function playWillisBreathSwell(t, durationSec) {
      var osc = ctx.createOscillator();
      var g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(C2_HZ * 2, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.11, t + durationSec * 0.45);
      g.gain.exponentialRampToValueAtTime(0.001, t + durationSec);
      osc.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + durationSec + 0.05);
    }

    function playChipmunkFormantChirp(t, step) {
      var notes = [523.25, 622.25, 587.33, 783.99, 698.46, 622.25, 523.25, 783.99];
      var f0 = notes[step & 7] * pitchScale;
      var osc = ctx.createOscillator();
      var f1 = ctx.createBiquadFilter();
      var g = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * 1.09, t + 0.055);
      f1.type = 'bandpass';
      f1.frequency.value = 1480;
      f1.Q.value = 3.2;
      g.gain.setValueAtTime(0.085, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(f1);
      f1.connect(g);
      g.connect(master);
      osc.start(t);
      osc.stop(t + 0.09);
    }

    function speakRapLine(lineText) {
      if (!speechEnabled || !('speechSynthesis' in global)) return;
      try {
        if (global.speechSynthesis.speaking) return;
        var u = new SpeechSynthesisUtterance(lineText);
        u.rate = 1.18;
        u.pitch = 1.42;
        u.volume = 0.85;
        global.speechSynthesis.speak(u);
      } catch (_) {}
    }

    function scheduleStep(step, t) {
      var w = currentSnap.winner;
      var stepBit = 1 << step;
      var activeChairs = {};

      if (step % 4 === 0) {
        totalBeats += 1;
        if (totalBeats % 4 === 0) {
          totalBreaths += 1;
          if (w.voicesMask & (1 << 5)) {
            var breathDur = (60 / w.bpm) * 3.6;
            playWillisBreathSwell(t, breathDur);
            activeChairs['gaia-lung-core'] = true;
          }
        }
        otpEngine.updateForPulse(totalBeats, totalBreaths, w.id, false).then(function (otpState) {
          latestOtp = otpState;
          if (opts.onOtp) opts.onOtp(otpState);
        });
      }

      if (w.voicesMask & (1 << 4)) {
        if (w.kickMask & stepBit) {
          playKick(t);
          activeChairs['ovh-chipmunk'] = true;
        }
        if (w.clapMask & stepBit) {
          playClap(t);
          activeChairs['ovh-chipmunk'] = true;
        }
        if (step % 2 === 0 || step === 15) {
          playHat(t, step % 4 === 2);
        }
      }

      if ((w.voicesMask & (1 << 1)) && (step % 2 === 0 || (w.kickMask & stepBit))) {
        var bassHz = currentSnap.bassHz[(step >> 1) & 7] || C2_HZ;
        play808Bass(t, bassHz, (60 / w.bpm) * 0.46);
        activeChairs['hetzner-chipmunk'] = true;
      }

      if ((w.voicesMask & (1 << 2)) && (w.brassMask & stepBit)) {
        playBrassStab(t, C2_HZ);
        activeChairs['digitalocean-chipmunk'] = true;
      }

      if ((w.voicesMask & (1 << 3)) && (step === 0 || step === 6 || step === 12)) {
        playSongbirdPiHarmony(t, C2_HZ * 2);
        activeChairs['vultr-chipmunk'] = true;
      }

      if ((w.voicesMask & 1) && ((step % 2 === 0 && step !== 4 && step !== 12) || step === 3 || step === 11)) {
        playChipmunkFormantChirp(t, step);
        activeChairs['northgate-hud'] = true;
      }

      var lyricIdx = barCount % 4;
      var activeLyric = currentSnap.lyrics[lyricIdx];
      if (step === 0) {
        speakRapLine(activeLyric.text);
      }

      if (opts.onStep) {
        opts.onStep({
          step: step,
          bar: barCount,
          totalBeats: totalBeats,
          totalBreaths: totalBreaths,
          activeChairs: activeChairs,
          lyricIdx: lyricIdx,
          lyric: activeLyric,
          snapshot: currentSnap,
          otp: latestOtp
        });
      }

      var eyeR = document.getElementById('eye-red');
      var eyeG = document.getElementById('eye-green');
      var eyeB = document.getElementById('eye-blue');
      if (eyeR && activeChairs['ovh-chipmunk']) {
        eyeR.style.color = '#f85149';
        setTimeout(function () { eyeR.style.color = 'rgba(248,81,73,0.35)'; }, 95);
      }
      if (eyeG && activeChairs['northgate-hud']) {
        eyeG.style.color = '#3fb950';
        setTimeout(function () { eyeG.style.color = 'rgba(63,185,80,0.35)'; }, 95);
      }
      if (eyeB && (activeChairs['digitalocean-chipmunk'] || activeChairs['vultr-chipmunk'])) {
        eyeB.style.color = '#58a6ff';
        setTimeout(function () { eyeB.style.color = 'rgba(88,166,255,0.35)'; }, 95);
      }
    }

    function schedulerLoop() {
      if (!isPlaying || !ctx) return;
      while (nextNoteTime < ctx.currentTime + 0.11) {
        var bpm = currentSnap.winner.bpm || 102;
        var sixteenth = (60 / bpm) / 4;
        var swingOffset = (stepIndex % 2 === 1) ? sixteenth * swing : 0;
        scheduleStep(stepIndex, nextNoteTime + swingOffset);
        nextNoteTime += sixteenth;
        stepIndex += 1;
        if (stepIndex >= 16) {
          stepIndex = 0;
          barCount += 1;
          if (barCount % 4 === 0) {
            currentSnap = sorter.stepGeneration();
            if (opts.onEvolution) opts.onEvolution(currentSnap);
          }
        }
      }
      timerId = setTimeout(schedulerLoop, 25);
    }

    function syncLiveOrganismPulse() {
      fetch('/pulse')
        .then(function (r) { return r.ok ? r.json() : Promise.reject(); })
        .then(function (p) {
          var liveBeats = p.total_beats || (p.heart && p.heart.total_beats) || 0;
          var liveBreaths = p.total_breaths || (p.lungs && p.lungs.total_breaths) || Math.floor(liveBeats / 4);
          if (liveBeats > totalBeats) totalBeats = liveBeats;
          if (liveBreaths > totalBreaths) totalBreaths = liveBreaths;
          otpEngine.updateForPulse(totalBeats, totalBreaths, currentSnap.winner.id, false).then(function (otpState) {
            latestOtp = otpState;
            if (opts.onOtp) opts.onOtp(otpState);
          });
        })
        .catch(function () {});
    }

    function start() {
      ensureAudio();
      if (ctx.state === 'suspended') ctx.resume();
      if (isPlaying) return;
      isPlaying = true;
      nextNoteTime = ctx.currentTime + 0.04;
      syncLiveOrganismPulse();
      if (stemsEnabled) toggleStems(true);
      schedulerLoop();
    }

    function stop() {
      isPlaying = false;
      if (timerId) clearTimeout(timerId);
      if ('speechSynthesis' in global) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }
      Object.keys(stemEls).forEach(function (k) {
        try { stemEls[k].pause(); } catch (_) {}
      });
    }

    function evolveNow() {
      currentSnap = sorter.stepGeneration();
      totalBeats += 4;
      totalBreaths += 1;
      otpEngine.updateForPulse(totalBeats, totalBreaths, currentSnap.winner.id, false).then(function (otpState) {
        latestOtp = otpState;
        if (opts.onOtp) opts.onOtp(otpState);
      });
      if (opts.onEvolution) opts.onEvolution(currentSnap);
      return currentSnap;
    }

    function setMusinoFeel(faceCfg) {
      if (!faceCfg) return;
      if (typeof faceCfg.swing === 'number') swing = faceCfg.swing;
      if (faceCfg.bpm) currentSnap.winner.bpm = faceCfg.bpm;
      if (faceCfg.speech && faceCfg.speech.pitch) pitchScale = faceCfg.speech.pitch / 1.38;
    }

    function toggleSpeech(on) {
      speechEnabled = (typeof on === 'boolean') ? on : !speechEnabled;
      if (!speechEnabled && ('speechSynthesis' in global)) {
        try { global.speechSynthesis.cancel(); } catch (_) {}
      }
      return speechEnabled;
    }

    function toggleStems(on, chairs) {
      stemsEnabled = (typeof on === 'boolean') ? on : !stemsEnabled;
      var list = chairs || DEFAULT_CHAIRS;
      if (stemsEnabled) {
        list.forEach(function (c) {
          if (!c.stem) return;
          if (!stemEls[c.id]) {
            var a = new Audio(c.stem);
            a.loop = true;
            a.volume = 0.22;
            stemEls[c.id] = a;
          }
          if (isPlaying) {
            stemEls[c.id].play().catch(function () {});
          }
        });
      } else {
        Object.keys(stemEls).forEach(function (k) {
          try { stemEls[k].pause(); } catch (_) {}
        });
      }
      return stemsEnabled;
    }

    function getSpectrum(outArray) {
      if (!analyser || !isPlaying) return false;
      analyser.getByteFrequencyData(outArray);
      return true;
    }

    otpEngine.updateForPulse(16, 4, currentSnap.winner.id, false).then(function (s) {
      latestOtp = s;
      totalBeats = Math.max(totalBeats, 16);
      totalBreaths = Math.max(totalBreaths, 4);
      if (opts.onOtp) opts.onOtp(s);
    });

    return {
      start: start,
      stop: stop,
      isPlaying: function () { return isPlaying; },
      evolveNow: evolveNow,
      snapshot: function () { return currentSnap; },
      setMusinoFeel: setMusinoFeel,
      toggleSpeech: toggleSpeech,
      toggleStems: toggleStems,
      getSpectrum: getSpectrum,
      reseedOtp: function () {
        return otpEngine.updateForPulse(totalBeats, totalBreaths, currentSnap.winner.id, true).then(function (s) {
          latestOtp = s;
          if (opts.onOtp) opts.onOtp(s);
          return s;
        });
      }
    };
  }

  function mountEntryPortal(config) {
    var chairs = DEFAULT_CHAIRS.slice();
    var lyricPool = DEFAULT_LYRIC_POOL.slice();

    var style = document.createElement('style');
    style.textContent = [
      '#cb-portal-backdrop{position:fixed;inset:0;z-index:9500;background:radial-gradient(circle at 50% 18%,rgba(63,185,80,0.18),rgba(6,8,16,0.94) 68%);backdrop-filter:blur(10px);display:flex;align-items:center;justify-content:center;padding:16px;transition:opacity .32s ease,transform .32s ease}',
      '#cb-portal-backdrop.cb-docked{opacity:0;pointer-events:none;transform:scale(0.96)}',
      '.cb-card{width:min(940px,96vw);max-height:90vh;overflow-y:auto;background:rgba(12,16,24,0.96);border:1px solid #263248;border-radius:14px;box-shadow:0 24px 80px rgba(0,0,0,0.75),0 0 40px rgba(63,185,80,0.12);padding:20px 22px;color:#e6edf3;font-family:"JetBrains Mono",monospace}',
      '.cb-eyebrow{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:10px;letter-spacing:.14em;text-transform:uppercase;color:#3fb950;margin-bottom:6px;flex-wrap:wrap}',
      '.cb-title{font-size:clamp(16px,2.6vw,24px);font-weight:700;color:#fff;letter-spacing:-.02em;margin-bottom:4px}',
      '.cb-sub{font-size:11px;color:#8b949e;line-height:1.5;margin-bottom:14px}',
      '.cb-cta-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:14px}',
      '.cb-btn{font:700 11px "JetBrains Mono",monospace;padding:9px 15px;border-radius:8px;border:1px solid transparent;cursor:pointer;transition:all .15s}',
      '.cb-btn-primary{background:#3fb950;color:#041008;box-shadow:0 0 22px rgba(63,185,80,0.35)}',
      '.cb-btn-primary:hover{background:#56d364}',
      '.cb-btn-sec{background:rgba(22,27,34,0.9);color:#c9d1d9;border-color:#30363d}',
      '.cb-btn-sec:hover{border-color:#58a6ff;color:#fff}',
      '.cb-grid{display:grid;grid-template-columns:1.25fr 1fr;gap:12px}',
      '@media(max-width:760px){.cb-grid{grid-template-columns:1fr}}',
      '.cb-panel{background:rgba(6,8,16,0.78);border:1px solid #1e2636;border-radius:10px;padding:11px 12px}',
      '.cb-panel-h{font-size:9px;letter-spacing:.12em;text-transform:uppercase;color:#6e7681;margin-bottom:8px;display:flex;justify-content:space-between}',
      '.cb-chairs{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin-bottom:10px}',
      '@media(max-width:520px){.cb-chairs{grid-template-columns:repeat(2,1fr)}}',
      '.cb-chair{border:1px solid #1e2636;border-radius:8px;padding:6px 7px;background:rgba(13,17,23,0.85);transition:all .12s}',
      '.cb-chair.playing{transform:translateY(-2px);box-shadow:0 0 14px rgba(86,211,100,0.22);border-color:#56d364}',
      '.cb-chair-top{display:flex;align-items:center;gap:5px;font-size:10px;font-weight:700;color:#e6edf3}',
      '.cb-chair-sub{font-size:8px;color:#8b949e;margin-top:2px}',
      '.cb-lyrics{border-left:2px solid #3fb950;padding-left:10px;margin:6px 0}',
      '.cb-lyric{font-size:11px;color:#6e7681;padding:3px 0;transition:all .15s}',
      '.cb-lyric.active{color:#fff;font-weight:700;text-shadow:0 0 12px rgba(63,185,80,0.4)}',
      '.cb-viz{display:flex;align-items:flex-end;gap:2px;height:30px;margin-top:8px}',
      '.cb-viz span{flex:1;background:linear-gradient(180deg,#39d3f5,#3fb950);border-radius:2px 2px 0 0;min-height:2px;height:3px;transition:height .06s}',
      '.cb-otp-box{display:flex;align-items:center;justify-content:space-between;gap:8px;background:rgba(57,211,245,0.06);border:1px solid rgba(57,211,245,0.28);border-radius:8px;padding:8px 10px;margin-bottom:8px}',
      '.cb-otp-code{font-size:20px;font-weight:700;letter-spacing:.18em;color:#39d3f5}',
      '.cb-chrom-row{display:flex;justify-content:space-between;font-size:9px;padding:3px 5px;border-radius:4px;color:#8b949e}',
      '.cb-chrom-row.elite{background:rgba(63,185,80,0.12);color:#56d364;font-weight:700}',
      '#cb-mini-dock{position:fixed;bottom:34px;left:14px;z-index:9200;display:none;align-items:center;gap:8px;background:rgba(10,14,22,0.92);border:1px solid #2b384e;border-radius:999px;padding:5px 11px;font:10px "JetBrains Mono",monospace;color:#c9d1d9;box-shadow:0 8px 24px rgba(0,0,0,0.5);backdrop-filter:blur(8px)}',
      '#cb-mini-dock.visible{display:flex}',
      '#cb-mini-dock button{background:none;border:1px solid #30363d;color:#56d364;border-radius:999px;padding:2px 8px;font:700 9px "JetBrains Mono",monospace;cursor:pointer}'
    ].join('\n');
    document.head.appendChild(style);

    var backdrop = document.createElement('div');
    backdrop.id = 'cb-portal-backdrop';
    backdrop.innerHTML = [
      '<div class="cb-card" role="dialog" aria-label="Rapping Chipmunk Sovereign Big Band HUD Entry">',
      '  <div class="cb-eyebrow">',
      '    <span>🐿️🎤 CORE HUD ENTRY · CLOUD NOT LIKE US · SOVEREIGN BOUNCE</span>',
      '    <span id="cb-meta-gen">GA GEN #6 · 102 BPM · ZERO WALL-CLOCK</span>',
      '  </div>',
      '  <div class="cb-title">Chipmunk &amp; The 6-VPS Big Band</div>',
      '  <div class="cb-sub">',
      '    Every VPS runs a Chipmunk Steward tending the membrane while learning its chair in the Big Band. ',
      '    A live Genetic Algorithm sorts beats, 808 basslines, horn stabs &amp; rhymes every phrase — and ',
      '    <strong>Beats + Breaths</strong> (never wall-clock time) step our CSPRNG-whitened RFC 4226 OTP.',
      '  </div>',
      '  <div class="cb-cta-row">',
      '    <button type="button" class="cb-btn cb-btn-primary" id="cb-enter-play">▶ DROP BEAT &amp; ENTER HUD</button>',
      '    <button type="button" class="cb-btn cb-btn-sec" id="cb-preview-toggle">🔊 Preview Stage Here</button>',
      '    <button type="button" class="cb-btn cb-btn-sec" id="cb-sort-next">🧬 Sort Next GA Gen</button>',
      '    <button type="button" class="cb-btn cb-btn-sec" id="cb-speech-btn">🎤 Rap Voice: ON</button>',
      '    <a href="/chipmunk-song-live.html" class="cb-btn cb-btn-sec" style="text-decoration:none">🎼 Full Song Studio ↗</a>',
      '    <button type="button" class="cb-btn cb-btn-sec" id="cb-enter-quiet">Enter Silent →</button>',
      '  </div>',
      '  <div class="cb-grid">',
      '    <div class="cb-panel">',
      '      <div class="cb-panel-h"><span>6-VPS BIG BAND STEWARD CHAIRS</span><span id="cb-step-readout">BAR 1 · STEP 1/16</span></div>',
      '      <div class="cb-chairs" id="cb-chairs-grid"></div>',
      '      <div class="cb-panel-h" style="margin-top:6px"><span>GA-SORTED SOVEREIGN VERSE</span><span id="cb-rhyme-tag">ABAB / AABB</span></div>',
      '      <div class="cb-lyrics" id="cb-lyrics-box"></div>',
      '      <div class="cb-viz" id="cb-viz-bars"></div>',
      '    </div>',
      '    <div class="cb-panel">',
      '      <div class="cb-panel-h"><span>BEAT + BREATH RFC 4226 HOTP (OSRNG WHITENED)</span><span>NO NTP / NO CLOCK</span></div>',
      '      <div class="cb-otp-box">',
      '        <div>',
      '          <div style="font-size:8px;color:#8b949e">CURRENT EPOCH OTP</div>',
      '          <div class="cb-otp-code" id="cb-otp-code">------</div>',
      '        </div>',
      '        <div style="text-align:right;font-size:9px;color:#8b949e">',
      '          <div>BEAT <strong style="color:#3fb950" id="cb-beat-cnt">16</strong> · BREATH <strong style="color:#f778ba" id="cb-breath-cnt">4</strong></div>',
      '          <div>STEP #<span id="cb-epoch-step">2</span> · HKDF <span id="cb-hkdf-fp">init</span></div>',
      '        </div>',
      '      </div>',
      '      <div class="cb-panel-h" style="margin-top:8px"><span>CHIPMUNK GENETIC ALGORITHM LEADERBOARD</span><span id="cb-fit-top">FIT —</span></div>',
      '      <div id="cb-ga-board"></div>',
      '    </div>',
      '  </div>',
      '</div>'
    ].join('\n');
    document.body.appendChild(backdrop);

    var dock = document.createElement('div');
    dock.id = 'cb-mini-dock';
    dock.innerHTML = [
      '<span id="cb-dock-led" style="color:#3fb950">●</span>',
      '<span>🐿️🎺 <strong>BIG BAND</strong></span>',
      '<span id="cb-dock-gen" style="color:#c9a84c">GEN #6</span>',
      '<span>·</span>',
      '<span id="cb-dock-pulse" style="color:#8b949e">B:16 R:4</span>',
      '<span>·</span>',
      '<span style="color:#39d3f5">OTP <strong id="cb-dock-otp">------</strong></span>',
      '<button type="button" id="cb-dock-play">⏸</button>',
      '<button type="button" id="cb-dock-open">Stage ↗</button>'
    ].join('');
    document.body.appendChild(dock);

    var vizBox = document.getElementById('cb-viz-bars');
    var vizSpans = [];
    for (var v = 0; v < 28; v++) {
      var sp = document.createElement('span');
      vizBox.appendChild(sp);
      vizSpans.push(sp);
    }

    function renderChairs(activeMap) {
      var grid = document.getElementById('cb-chairs-grid');
      if (!grid) return;
      if (!grid.children.length) {
        grid.innerHTML = chairs.map(function (c) {
          return '<div class="cb-chair" id="cbc-' + c.id + '">' +
            '<div class="cb-chair-top"><span>' + c.icon + '</span><span style="color:' + c.color + '">' + c.provider + '</span></div>' +
            '<div class="cb-chair-sub">' + c.chair + '</div>' +
            '</div>';
        }).join('');
      }
      chairs.forEach(function (c) {
        var el = document.getElementById('cbc-' + c.id);
        if (!el) return;
        if (activeMap && activeMap[c.id]) el.classList.add('playing');
        else el.classList.remove('playing');
      });
    }

    function renderSnapshot(snap, activeLineIdx) {
      document.getElementById('cb-meta-gen').textContent =
        'GA GEN #' + snap.generation + ' · ' + snap.winner.bpm + ' BPM · ZERO WALL-CLOCK';
      document.getElementById('cb-dock-gen').textContent = 'GEN #' + snap.generation;
      document.getElementById('cb-fit-top').textContent = 'TOP FIT ' + snap.topFitness;

      var lBox = document.getElementById('cb-lyrics-box');
      lBox.innerHTML = snap.lyrics.map(function (l, idx) {
        var cls = (idx === (activeLineIdx || 0)) ? 'cb-lyric active' : 'cb-lyric';
        return '<div class="' + cls + '">"' + l.text + '" <span style="font-size:8px;color:#58a6ff">[' + l.rhyme + ']</span></div>';
      }).join('');

      var board = document.getElementById('cb-ga-board');
      board.innerHTML = snap.leaderboard.map(function (ch, idx) {
        var cls = idx < 2 ? 'cb-chrom-row elite' : 'cb-chrom-row';
        return '<div class="' + cls + '">' +
          '<span>' + (idx < 2 ? '★ ELITE ' : '  CAND  ') + '#' + ch.id + '</span>' +
          '<span>K:' + popcount16(ch.kickMask) + ' C:' + popcount16(ch.clapMask) + ' B:' + popcount16(ch.brassMask) + '</span>' +
          '<span>FIT ' + ch.fitness + '</span>' +
          '</div>';
      }).join('');
    }

    function renderOtp(otp) {
      if (!otp) return;
      document.getElementById('cb-otp-code').textContent = otp.code;
      document.getElementById('cb-dock-otp').textContent = otp.code;
      document.getElementById('cb-beat-cnt').textContent = otp.totalBeats;
      document.getElementById('cb-breath-cnt').textContent = otp.totalBreaths;
      document.getElementById('cb-epoch-step').textContent = otp.step;
      document.getElementById('cb-hkdf-fp').textContent = otp.fingerprint;
      document.getElementById('cb-dock-pulse').textContent = 'B:' + otp.totalBeats + ' R:' + otp.totalBreaths;
    }

    var synth = createBigBandSynth({
      lyricPool: lyricPool,
      onStep: function (ev) {
        renderChairs(ev.activeChairs);
        document.getElementById('cb-step-readout').textContent =
          'BAR ' + (ev.bar + 1) + ' · STEP ' + (ev.step + 1) + '/16';
        var lines = document.querySelectorAll('#cb-lyrics-box .cb-lyric');
        lines.forEach(function (el, idx) {
          if (idx === ev.lyricIdx) el.classList.add('active');
          else el.classList.remove('active');
        });
      },
      onEvolution: function (snap) {
        renderSnapshot(snap, 0);
      },
      onOtp: renderOtp
    });

    fetch('/chipmunk-song-live.json')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        if (!d) return;
        if (d.vps_big_band_chairs && d.vps_big_band_chairs.length) {
          chairs = d.vps_big_band_chairs;
          document.getElementById('cb-chairs-grid').innerHTML = '';
          renderChairs({});
        }
      })
      .catch(function () {});

    renderChairs({});
    renderSnapshot(synth.snapshot(), 0);

    var freqBuf = new Uint8Array(32);
    function animViz() {
      if (synth.getSpectrum(freqBuf)) {
        for (var i = 0; i < vizSpans.length; i++) {
          var h = Math.max(2, Math.round((freqBuf[i] / 255) * 30));
          vizSpans[i].style.height = h + 'px';
        }
      }
      requestAnimationFrame(animViz);
    }
    requestAnimationFrame(animViz);

    function dockStage(startAudio) {
      if (startAudio) synth.start();
      backdrop.classList.add('cb-docked');
      dock.classList.add('visible');
      document.getElementById('cb-dock-play').textContent = synth.isPlaying() ? '⏸' : '▶';
      document.getElementById('cb-dock-led').style.color = synth.isPlaying() ? '#3fb950' : '#6e7681';
    }

    document.getElementById('cb-enter-play').onclick = function () { dockStage(true); };
    document.getElementById('cb-enter-quiet').onclick = function () { dockStage(false); };
    document.getElementById('cb-preview-toggle').onclick = function () {
      if (synth.isPlaying()) {
        synth.stop();
        this.textContent = '🔊 Preview Stage Here';
      } else {
        synth.start();
        this.textContent = '⏸ Pause Stage';
      }
    };
    document.getElementById('cb-sort-next').onclick = function () {
      renderSnapshot(synth.evolveNow(), 0);
    };
    document.getElementById('cb-speech-btn').onclick = function () {
      var on = synth.toggleSpeech();
      this.textContent = on ? '🎤 Rap Voice: ON' : '🎤 Rap Voice: OFF';
    };
    document.getElementById('cb-dock-play').onclick = function () {
      if (synth.isPlaying()) synth.stop();
      else synth.start();
      this.textContent = synth.isPlaying() ? '⏸' : '▶';
      document.getElementById('cb-dock-led').style.color = synth.isPlaying() ? '#3fb950' : '#6e7681';
    };
    document.getElementById('cb-dock-open').onclick = function () {
      backdrop.classList.remove('cb-docked');
    };

    if (new URLSearchParams(global.location.search).get('docked') === '1') {
      dockStage(false);
    }

    return synth;
  }

  global.ChipmunkBigBandHUD = {
    DEFAULT_CHAIRS: DEFAULT_CHAIRS,
    DEFAULT_LYRIC_POOL: DEFAULT_LYRIC_POOL,
    createGeneticBandSorter: createGeneticBandSorter,
    createBeatBreathHotpEngine: createBeatBreathHotpEngine,
    createBigBandSynth: createBigBandSynth,
    mountEntryPortal: mountEntryPortal
  };
})(window);

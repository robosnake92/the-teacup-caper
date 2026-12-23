/* The Teacup Caper — original score and sound cues, synthesized in Web Audio. */
(() => {
  'use strict';

  // A sixteen-bar minor-key swing: statement, answer, bridge, and turnaround.
  // Each bar supplies a walking bass, close-voiced comping, and a swung melody.
  const bars = [
    [[38, 45, 41, 44], [53, 57, 59, 64], [69, null, 65, 67, 68, 69, null, 72]],
    [[38, 41, 45, 42], [53, 57, 59, 64], [71, null, 69, null, 65, null, null, 64]],
    [[43, 46, 50, 44], [53, 57, 58, 62], [67, null, 70, 69, 65, null, 62, 65]],
    [[45, 49, 43, 37], [55, 58, 61, 64], [64, null, 61, 64, 67, null, null, 68]],
    [[38, 41, 45, 48], [53, 57, 60, 64], [69, null, 65, 67, 68, 69, 72, 74]],
    [[46, 43, 41, 39], [53, 56, 60, 62], [72, null, 68, null, 65, 62, null, 60]],
    [[40, 43, 46, 37], [55, 58, 62, 65], [62, 65, 67, null, 70, null, 69, 67]],
    [[45, 43, 40, 41], [55, 58, 61, 64], [64, null, 67, 64, 61, null, null, null]],
    [[41, 45, 48, 49], [52, 57, 60, 64], [72, null, 76, null, 77, 76, 74, 72]],
    [[42, 45, 48, 42], [54, 57, 60, 63], [75, null, 72, 69, 66, null, null, 65]],
    [[43, 46, 50, 47], [53, 57, 58, 62], [67, null, 70, 74, 72, 70, null, 67]],
    [[48, 43, 46, 44], [52, 58, 62, 67], [64, 67, 70, null, 74, null, 72, null]],
    [[45, 48, 43, 36], [55, 57, 60, 64], [72, null, 69, 67, 64, 67, null, 69]],
    [[38, 42, 36, 42], [54, 57, 60, 63], [66, null, 69, null, 72, 75, null, 74]],
    [[43, 50, 46, 44], [53, 58, 62, 67], [70, null, 67, 65, 62, 65, null, 70]],
    [[45, 43, 40, 37], [55, 58, 61, 64], [69, 67, 64, null, 61, null, 64, 68]],
  ];

  const cues = {
    step:   [[0, 45, 0.095, 'wood', 0.055]],
    wait:   [[0, 57, 0.12, 'wood', 0.09], [0.13, 55, 0.08, 'wood', 0.05]],
    toss:   [[0, 74, 0.12, 'wood', 0.1], [0.09, 65, 0.08, 'wood', 0.08], [0.17, 59, 0.15, 'bell', 0.10]],
    coin:   [[0, 81, 0.17, 'bell', 0.13], [0.075, 88, 0.26, 'bell', 0.12]],
    cup:    [[0, 65, 0.18, 'piano', 0.12], [0.11, 69, 0.22, 'bell', 0.12], [0.24, 74, 0.30, 'bell', 0.12], [0.38, 77, 0.54, 'bell', 0.11]],
    gem:    [[0, 77, 0.20, 'bell', 0.11], [0.07, 81, 0.23, 'bell', 0.11], [0.16, 84, 0.42, 'bell', 0.10]],
    caught: [[0, 43, 0.26, 'bass', 0.18], [0, 61, 0.25, 'piano', 0.15], [0, 67, 0.25, 'piano', 0.12], [0.24, 60, 0.18, 'piano', 0.13], [0.38, 49, 0.42, 'bass', 0.15]],
    win:    [[0, 62, 0.19, 'piano', 0.13], [0.13, 65, 0.20, 'piano', 0.12], [0.27, 69, 0.32, 'bell', 0.13], [0.41, 71, 0.52, 'bell', 0.13], [0.41, 74, 0.56, 'bell', 0.12]],
    finale: [[0, 38, 0.31, 'bass', 0.17], [0, 62, 0.22, 'piano', 0.13], [0.16, 65, 0.24, 'piano', 0.12], [0.33, 69, 0.28, 'bell', 0.12], [0.50, 72, 0.24, 'bell', 0.12], [0.66, 71, 0.26, 'bell', 0.12], [0.86, 38, 0.75, 'bass', 0.14], [0.86, 65, 0.75, 'piano', 0.10], [0.86, 69, 0.75, 'piano', 0.09], [0.86, 74, 0.80, 'bell', 0.12], [0.86, 81, 0.67, 'bell', 0.065]],
    undo:   [[0, 72, 0.13, 'piano', 0.09], [0.08, 69, 0.12, 'piano', 0.09], [0.17, 65, 0.19, 'piano', 0.08]],
    hint:   [[0, 69, 0.20, 'bell', 0.09], [0.14, 76, 0.28, 'bell', 0.09]],
    click:  [[0, 66, 0.09, 'wood', 0.06]],
    start:  [[0, 50, 0.17, 'bass', 0.10], [0.12, 57, 0.22, 'bass', 0.11], [0.25, 65, 0.22, 'piano', 0.11], [0.35, 69, 0.32, 'bell', 0.11]],
  };

  // Partial ratios and amplitudes for nylon bass, soft piano, vibraphone,
  // and a small, dry wooden clack. Every oscillator has a finite envelope.
  const instruments = {
    bass: [['triangle', 1, 1], ['sine', 2, 0.19], ['sine', 3, 0.08]],
    piano: [['triangle', 1, 0.74], ['sine', 2.003, 0.28], ['sine', 3, 0.12]],
    bell: [['sine', 1, 1], ['sine', 4, 0.12], ['sine', 9.005, 0.025]],
    wood: [['triangle', 1, 0.72], ['sine', 2.76, 0.30], ['sine', 5.4, 0.085]],
  };

  const beat = 60 / 102;
  const swing = 0.61;
  let audio, master, music, effects, brushes;
  let timer = null;
  let muted = false;
  let carrying = false;
  let next = 0;
  let position = 0;
  let duckUntil = 0;
  const hidden = () => typeof document !== 'undefined' && document.hidden;
  const frequency = midi => 440 * 2 ** ((midi - 69) / 12);

  function tone(when, note, length, kind, volume, destination) {
    const attack = kind === 'bell' ? 0.012 : 0.006;
    instruments[kind].forEach(([type, ratio, strength], i) => {
      const oscillator = audio.createOscillator();
      const envelope = audio.createGain();
      const peak = volume * strength;
      const end = when + length * (i === 0 ? 1 : 0.58);
      oscillator.type = type;
      oscillator.frequency.value = frequency(note) * ratio;
      envelope.gain.setValueAtTime(0.0001, when);
      envelope.gain.exponentialRampToValueAtTime(peak, when + attack);
      envelope.gain.exponentialRampToValueAtTime(Math.max(0.0001, peak * 0.45), when + Math.min(0.08, length * 0.32));
      envelope.gain.exponentialRampToValueAtTime(0.0001, end);
      oscillator.connect(envelope);
      envelope.connect(destination);
      oscillator.onended = () => {
        oscillator.disconnect();
        envelope.disconnect();
      };
      oscillator.start(when);
      oscillator.stop(end + 0.015);
    });
  }

  function brush(when, duration, level, bright) {
    const source = audio.createBufferSource();
    const filter = audio.createBiquadFilter();
    const env = audio.createGain();
    source.buffer = brushes;
    filter.type = 'bandpass';
    filter.Q.value = 0.65;
    filter.frequency.value = bright ? 4300 : 2150;
    env.gain.setValueAtTime(0.0001, when);
    env.gain.exponentialRampToValueAtTime(level, when + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, when + duration);
    source.connect(filter);
    filter.connect(env);
    env.connect(music);
    source.onended = () => {
      source.disconnect();
      filter.disconnect();
      env.disconnect();
    };
    source.start(when, 0, duration);
  }

  function eighth(when, index) {
    const barNumber = Math.floor(index / 8);
    const slot = index % 8;
    const chorus = Math.floor(barNumber / bars.length);
    const [bass, chord, melody] = bars[barNumber % bars.length];
    const tension = carrying;
    const strong = slot % 2 === 0;

    if (strong) {
      const note = bass[slot / 2];
      tone(when, note, beat * (tension ? 0.50 : 0.67), 'bass', slot === 0 ? 0.14 : 0.10, music);
    }
    if (slot === 2 || slot === 6) {
      brush(when, 0.15, tension ? 0.074 : 0.055, true);
    } else if (slot === 0 || slot === 4 || (tension && slot === 7)) {
      brush(when, 0.20, tension ? 0.04 : 0.025, false);
    }

    if (slot === 1 || slot === 4 || (tension && slot === 7)) {
      chord.forEach((note, voice) => {
        tone(when + voice * 0.013, note, slot === 4 ? 0.40 : 0.29, 'piano', tension ? 0.033 : 0.026, music);
      });
    }

    // After each chorus the same motif moves between piano and vibes, with
    // pauses for the rhythm section. The stolen cup adds a low answering figure.
    const instrumentalBreak = chorus % 3 === 2 && barNumber % 16 >= 8 && barNumber % 16 < 12;
    if (!instrumentalBreak && melody[slot] !== null) {
      const nextIsRest = melody[slot + 1] == null;
      const length = nextIsRest ? 0.44 : 0.22;
      const voice = chorus % 2 === 0 ? 'bell' : 'piano';
      tone(when, melody[slot], length, voice, strong ? 0.08 : 0.052, music);
    }
    if ((tension || instrumentalBreak) && (slot === 3 || slot === 7) && melody[slot] === null) {
      const answer = chord[(barNumber + slot) % chord.length];
      tone(when, answer, 0.23, 'piano', 0.062, music);
    }
  }

  function schedule() {
    if (!audio || muted || hidden() || audio.state !== 'running') return;
    const now = audio.currentTime;
    if (next < now) next = now + 0.035;
    while (next < now + 0.20) {
      eighth(next, position);
      next += beat * (position % 2 === 0 ? swing : 1 - swing);
      position += 1;
    }
  }

  function stopClock() {
    if (timer !== null) clearInterval(timer);
    timer = null;
  }

  function startClock() {
    if (timer !== null || muted || hidden()) return;
    schedule();
    timer = setInterval(schedule, 55);
  }

  function changeVolume(node, value, seconds = 0.025) {
    node.gain.cancelScheduledValues(audio.currentTime);
    node.gain.setTargetAtTime(value, audio.currentTime, seconds);
  }

  function addRoomTone() {
    if (!audio.createConvolver) return;
    const room = audio.createConvolver();
    const returnGain = audio.createGain();
    const frames = Math.ceil(audio.sampleRate * 0.48);
    const impulse = audio.createBuffer(2, frames, audio.sampleRate);
    let seed = 7169;
    for (let channel = 0; channel < 2; channel++) {
      const samples = impulse.getChannelData(channel);
      let warmth = 0;
      for (let i = 0; i < frames; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        warmth = warmth * 0.68 + (seed / 2147483648 - 1) * 0.32;
        const progress = i / frames;
        samples[i] = warmth * Math.min(1, progress * 40) * (1 - progress) ** 3.2;
      }
    }
    room.buffer = impulse;
    returnGain.gain.value = 0.12;
    music.connect(room);
    room.connect(returnGain);
    returnGain.connect(master);
  }

  function initialize() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return false;
    try {
      audio = new Audio();
      master = audio.createGain();
      music = audio.createGain();
      effects = audio.createGain();
      master.gain.value = muted ? 0 : 0.75;
      music.gain.value = 0.73;
      effects.gain.value = 0.84;
      music.connect(master);
      effects.connect(master);
      master.connect(audio.destination);
      addRoomTone();
      const frameCount = Math.ceil(audio.sampleRate * 0.3);
      brushes = audio.createBuffer(1, frameCount, audio.sampleRate);
      const samples = brushes.getChannelData(0);
      // Fixed-seed noise provides a softly textured brush without loading a file.
      let seed = 4582;
      for (let i = 0; i < samples.length; i++) {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        samples[i] = seed / 2147483648 - 1;
      }
      return true;
    } catch {
      audio = undefined;
      return false;
    }
  }

  function unlock() {
    if (hidden() || (!audio && !initialize()) || audio.state === 'closed') return;
    // Browsers may defer the transition to running until after the gesture.
    // Retry on later gestures if autoplay policy has kept the context suspended.
    try {
      if (audio.state !== 'running') {
        Promise.resolve(audio.resume()).then(startClock).catch(stopClock);
      }
      startClock();
    } catch {
      stopClock();
    }
  }

  function setMuted(value) {
    muted = Boolean(value);
    if (!audio) return;
    changeVolume(master, muted ? 0 : 0.75);
    if (muted) stopClock();
    else startClock();
  }

  function play(name) {
    if (!audio || muted || hidden() || audio.state === 'closed' || !Object.hasOwn(cues, name)) return;
    const when = audio.currentTime + 0.012;
    if (['cup', 'caught', 'win', 'finale'].includes(name)) {
      // Let a distinctive game event speak above the continuous jazz ensemble.
      duckUntil = Math.max(duckUntil, when + (name === 'finale' ? 1.55 : 0.78));
      changeVolume(music, 0.30, 0.035);
      music.gain.setTargetAtTime(0.73, duckUntil, 0.20);
    }
    for (const [offset, note, length, kind, level] of cues[name]) {
      tone(when + offset, note, length, kind, level, effects);
    }
  }

  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', () => {
      if (!audio || audio.state === 'closed') return;
      if (hidden()) {
        stopClock();
        Promise.resolve(audio.suspend()).catch(() => {});
      } else {
        unlock();
      }
    });
  }

  globalThis.Score = Object.freeze({ unlock, setMuted, carrying(value) { carrying = Boolean(value); }, play });
})();

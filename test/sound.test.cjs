const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const { test } = require('node:test');

const source = fs.readFileSync(path.join(__dirname, '../docs/sound.js'), 'utf8');

function harness({ unsupported = false, blocked = false } = {}) {
  const timers = new Map();
  const events = new Map();
  const contexts = [];
  let nextTimer = 0;

  function parameter() {
    return {
      value: 0,
      automation: [],
      setValueAtTime(...args) { this.automation.push(['set', ...args]); },
      exponentialRampToValueAtTime(...args) { this.automation.push(['ramp', ...args]); },
      setTargetAtTime(...args) { this.automation.push(['target', ...args]); },
      cancelScheduledValues(...args) { this.automation.push(['cancel', ...args]); },
    };
  }

  function node() {
    return { connect(destination) { this.destination = destination; }, disconnect() {} };
  }

  class MockAudioContext {
    constructor() {
      this.state = 'suspended';
      this.currentTime = 0;
      this.sampleRate = 8000;
      this.destination = node();
      this.oscillators = [];
      this.gains = [];
      this.sources = [];
      this.rooms = [];
      contexts.push(this);
    }
    resume() {
      if (blocked) return Promise.reject(new Error('Gesture required'));
      this.state = 'running';
      return Promise.resolve();
    }
    suspend() { this.state = 'suspended'; return Promise.resolve(); }
    createGain() {
      const gain = { ...node(), gain: parameter() };
      this.gains.push(gain);
      return gain;
    }
    createOscillator() {
      const oscillator = {
        ...node(), frequency: parameter(),
        start(when) { this.started = when; },
        stop(when) { this.stopped = when; },
      };
      this.oscillators.push(oscillator);
      return oscillator;
    }
    createBuffer(channels, frames) {
      const data = Array.from({ length: channels }, () => new Float32Array(frames));
      return { numberOfChannels: channels, getChannelData(channel) { return data[channel]; } };
    }
    createConvolver() {
      const room = node();
      this.rooms.push(room);
      return room;
    }
    createBufferSource() {
      const source = {
        ...node(), start(when, offset, duration) { this.started = [when, offset, duration]; },
      };
      this.sources.push(source);
      return source;
    }
    createBiquadFilter() { return { ...node(), frequency: parameter(), Q: parameter() }; }
  }

  const document = {
    hidden: false,
    addEventListener(name, listener) { events.set(name, listener); },
  };
  const sandbox = {
    document,
    setInterval(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearInterval(id) { timers.delete(id); },
  };
  if (!unsupported) sandbox.AudioContext = MockAudioContext;
  vm.runInNewContext(source, sandbox);

  return {
    Score: sandbox.Score,
    contexts,
    timers,
    advance(seconds) {
      const audio = contexts[0];
      const until = audio.currentTime + seconds;
      while (audio.currentTime < until) {
        audio.currentTime += 0.055;
        for (const callback of timers.values()) callback();
      }
    },
    hide(value) {
      document.hidden = value;
      events.get('visibilitychange')();
    },
  };
}

const flush = () => new Promise(resolve => setImmediate(resolve));

function verifyNotes(notes) {
  assert.ok(notes.length > 0);
  for (const note of notes) {
    assert.ok(Number.isFinite(note.frequency.value) && note.frequency.value > 0);
    assert.ok(Number.isFinite(note.started) && note.stopped > note.started);
    const envelope = note.destination.gain.automation;
    const times = envelope.map(event => event[2]);
    assert.ok(times.every((time, index) => index === 0 || time >= times[index - 1]));
    assert.ok(envelope.every(event => event[1] > 0));
  }
}

test('unlock lazily creates one context and schedules a swung accompaniment', async () => {
  const h = harness();
  assert.equal(h.contexts.length, 0);
  h.Score.unlock();
  h.Score.unlock();
  await flush();
  assert.equal(h.contexts.length, 1);
  assert.equal(h.timers.size, 1);
  const audio = h.contexts[0];
  assert.equal(audio.state, 'running');
  assert.equal(audio.rooms.length, 1);
  assert.equal(audio.rooms[0].buffer.numberOfChannels, 2);
  assert.ok(audio.rooms[0].buffer.getChannelData(0).some(sample => sample !== 0));
  h.advance(4);
  verifyNotes(audio.oscillators);
  assert.ok(audio.sources.length >= 4);
  assert.ok(audio.oscillators.some(note => note.started > 0.35 && note.started < 0.38));
  assert.ok(audio.oscillators.some(note => note.started > 0.58 && note.started < 0.61));
});

test('the arrangement changes over time, with a busier texture when carrying the cup', async () => {
  const calm = harness();
  const heist = harness();
  heist.Score.carrying(true);
  calm.Score.unlock();
  heist.Score.unlock();
  await flush();
  calm.advance(39);
  heist.advance(39);
  const calmAudio = calm.contexts[0];
  const heistAudio = heist.contexts[0];
  assert.ok(heistAudio.oscillators.length > calmAudio.oscillators.length);
  assert.ok(heistAudio.sources.length > calmAudio.sources.length);
  const chorusOne = calmAudio.oscillators.filter(note => note.started < 1).map(note => note.type);
  const chorusTwo = calmAudio.oscillators.filter(note => note.started > 37.6 && note.started < 38.6).map(note => note.type);
  assert.notDeepEqual(chorusOne, chorusTwo);
  verifyNotes(calmAudio.oscillators);
  verifyNotes(heistAudio.oscillators);
});

test('all game actions have bounded, finite sound cues and major events duck music', async () => {
  const h = harness();
  h.Score.unlock();
  await flush();
  const audio = h.contexts[0];
  const known = ['step', 'wait', 'toss', 'coin', 'cup', 'gem', 'caught', 'win', 'finale', 'undo', 'hint', 'click', 'start'];
  for (const name of known) {
    const count = audio.oscillators.length;
    h.Score.play(name);
    const notes = audio.oscillators.slice(count);
    verifyNotes(notes);
    assert.ok(notes.every(note => note.stopped < audio.currentTime + 2));
  }
  const count = audio.oscillators.length;
  h.Score.play('unknown');
  h.Score.play('toString');
  assert.equal(audio.oscillators.length, count);
  assert.ok(audio.gains[1].gain.automation.some(event => event[0] === 'target' && event[1] === 0.30));
});

test('muting applies before unlock and pauses both music scheduling and cue creation', async () => {
  const h = harness();
  h.Score.setMuted(true);
  h.Score.play('coin');
  h.Score.unlock();
  await flush();
  const audio = h.contexts[0];
  assert.equal(audio.gains[0].gain.value, 0);
  assert.equal(h.timers.size, 0);
  h.Score.play('win');
  assert.equal(audio.oscillators.length, 0);
  h.Score.setMuted(false);
  assert.equal(h.timers.size, 1);
  assert.ok(audio.oscillators.length > 0);
  const count = audio.oscillators.length;
  h.Score.setMuted(true);
  h.Score.play('step');
  h.advance(5);
  assert.equal(audio.oscillators.length, count);
  assert.equal(h.timers.size, 0);
});

test('visibility suspension stops scheduling and visible state resumes one timer', async () => {
  const h = harness();
  h.Score.unlock();
  await flush();
  const audio = h.contexts[0];
  h.hide(true);
  assert.equal(audio.state, 'suspended');
  assert.equal(h.timers.size, 0);
  const count = audio.oscillators.length;
  h.Score.play('coin');
  assert.equal(audio.oscillators.length, count);
  h.hide(false);
  await flush();
  assert.equal(audio.state, 'running');
  assert.equal(h.timers.size, 1);
  h.advance(1);
  assert.ok(audio.oscillators.length > count);
});

test('unsupported and blocked audio APIs never interrupt the game', async () => {
  const unavailable = harness({ unsupported: true });
  unavailable.Score.unlock();
  unavailable.Score.play('step');
  unavailable.Score.carrying(true);
  unavailable.Score.setMuted(true);
  assert.equal(unavailable.contexts.length, 0);

  const denied = harness({ blocked: true });
  denied.Score.unlock();
  await flush();
  assert.equal(denied.timers.size, 0);
  assert.equal(denied.contexts[0].state, 'suspended');
});

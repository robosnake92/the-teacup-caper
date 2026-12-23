'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../docs/rules.js');

// Reference escapes and three-star runs. Each letter costs one turn.
// U/R/D/L move, W waits, (n) throws the pocket watch to tile n.
const solutions = [
  ['rrrrrruddd', 'uurrrrrrdddd'],
  ['rrllulldll', 'rruullullulldddd'],
  ['uurrrrlwluull', 'uurrrruurrddlllwluull'],
  ['lluuuurrdrrrdwrdd', 'lluuuurrdrrurrwlddwwrdd'],
  ['ll(17)lllluudddd', 'dduull(17)lllluudddd'],
  ['uurrdwww(17)rrurrdduuu', 'uurrdwww(17)rrurrddduuuu'],
  ['ddrd(29)dlwrrrururrdd', 'ddrd(29)dlwrrrururruudddd'],
  ['lldlwdwulullddd', 'dddlwl(24)lu(10)ulullddd'],
  ['(22)uuudddrrurrrruu', '(22)uuudddrrurrrrdduuuu'],
  ['rw(10)ddw(24)ddlllrrrrrr', 'rrrrlllw(10)ddw(24)ddlllrrrrrr'],
  ['lldl(24)ldddllrruuuwull', 'lld(18)dddrrllullwdllrruuuull'],
  ['rr(3)rdd(31)ddlllrwr(31)ruw(31)drrr', 'rr(3)rdw(3)urrrl(3)llddd(31)dlllrwr(31)ruw(31)drrr'],
];

function read(route) {
  const move = { u: 'up', r: 'right', d: 'down', l: 'left', w: 'wait' };
  return route.match(/[urdlw]|\(\d+\)/g).map(t => move[t] || 'toss:' + t.slice(1, -1));
}

function replay(level, route) {
  let s = C.start(level);
  for (const a of typeof route === 'string' ? read(route) : route) {
    assert.ok(C.actions(s).includes(a), 'Unexpected ' + a + ' at turn ' + s.turn);
    const expected = C.forecast(s, a);
    const after = C.step(s, a);
    assert.equal(after.turn, s.turn + 1);
    if (after.status !== 'caught') assert.deepEqual(after.dogs, expected);
    s = after;
  }
  return s;
}

// Independent breadth-first search over the public API. Ignore turn number
// when deduplicating cycles. A win without the gem ends a branch immediately.
function measure(level, maxThrows = Infinity) {
  const queue = [C.start(level)], seen = new Set();
  const stats = { escape: null, gem: null };
  for (const s of queue) {
    if (s.status === 'won') {
      stats.escape ??= s.turn;
      if (s.gem) {
        stats.gem = s.turn;
        break;
      }
      continue;
    }
    const k = [s.cat, s.coin, s.cup, s.gem, ...s.phases, s.throws].join();
    if (seen.has(k)) continue;
    seen.add(k);
    for (const a of C.actions(s)) {
      const count = (s.throws || 0) + Number(a.startsWith('toss:'));
      if (count > maxThrows) continue;
      const next = C.step(s, a);
      if (next.status !== 'caught') queue.push(maxThrows === Infinity ? next : { ...next, throws: count });
    }
  }
  return stats;
}

test('all galleries fit the board and have separate, continuous patrols', () => {
  assert.equal(C.levels.length, solutions.length);
  assert.equal(new Set(C.levels.map(m => m.name)).size, solutions.length);
  for (const m of C.levels) {
    const occupied = new Set();
    for (const id of [m.start, m.exit, m.gem, m.cup, ...m.walls]) {
      assert.ok(Number.isInteger(id) && id >= 0 && id < 35 && !occupied.has(id), m.name);
      occupied.add(id);
    }
    for (const path of m.paths) {
      path.forEach((id, i) => {
        const next = path[(i + 1) % path.length];
        assert.ok(Number.isInteger(id) && id >= 0 && id < 35 && !occupied.has(id), m.name);
        assert.equal(Math.abs(id % 7 - next % 7) + Math.abs(Math.floor(id / 7) - Math.floor(next / 7)), 1, m.name);
      });
      path.forEach(id => occupied.add(id));
    }
  }
});

for (const [i, room] of C.levels.entries()) {
  test(room.name + ' has optimal hints, an optional detour and an attainable par', t => {
    const stats = measure(i);
    assert.ok(stats.escape >= 10);
    assert.equal(stats.gem, room.par);
    assert.ok(stats.gem >= stats.escape + 2);
    for (const gem of [false, true]) {
      const optimal = gem ? stats.gem : stats.escape;
      const route = read(solutions[i][Number(gem)]);
      for (const path of [route, C.solve(C.start(i), gem)]) {
        const end = replay(i, path);
        assert.equal(end.status, 'won');
        assert.equal(end.gem, gem);
        assert.equal(end.turn, optimal);
      }
      // Waiting a full patrol cycle still wins but misses the turn star.
      if (gem) {
        const period = room.paths.reduce((n, path) => n * path.length, 1);
        const late = replay(i, [...Array(period).fill('wait'), ...route]);
        assert.equal(late.status, 'won');
        assert.ok(late.turn > room.par);
      }
      const mid = replay(i, route.slice(0, Math.floor(optimal / 2)));
      assert.equal(C.solve(mid, gem).length, optimal - mid.turn);
    }
    const ordinary = room.coin ? measure(i, 0) : stats;
    if (room.coin) assert.ok(!ordinary.gem || ordinary.gem > room.par);
    t.diagnostic('Escape ' + stats.escape + ', gem ' + stats.gem +
      ', gem without watch ' + (ordinary.gem ?? 'impossible'));
  });
}

test('later rooms require watch recovery', () => {
  for (const i of [9, 11]) assert.equal(measure(i, 1).escape, null);
});

test('blocked moves and invalid throws preserve the same immutable state', () => {
  const s = C.start(0);
  assert.ok(Object.isFrozen(s) && Object.isFrozen(s.dogs) && Object.isFrozen(s.phases));
  for (const a of ['left', 'toss:15', 'fly', null]) assert.equal(C.step(s, a), s);
  assert.equal(s.coin, 'disabled');
  const one = C.step(s, 'right');
  assert.equal(C.step(one, 'up'), one);
  assert.equal(s.turn, 0);
  const watch = C.start(4);
  for (const a of ['toss:20', 'toss:16', 'toss:34', 'toss:12', 'toss:37']) {
    assert.equal(C.step(watch, a), watch);
  }
  assert.ok(C.actions(watch).includes('toss:17'));
  const wall = replay(4, 'u');
  assert.ok(!C.actions(wall).includes('toss:10'));
  assert.ok(!C.actions(C.start(11)).includes('toss:3')); // dog on tile 2
});

test('entering a dog, walking into its next step and swapping all lose', () => {
  for (const route of ['rrdwr', 'rrrd', 'rrrwd']) {
    const end = replay(0, route);
    assert.equal(end.status, 'caught');
    assert.ok(end.dogs.includes(end.cat));
    assert.deepEqual(C.actions(end), []);
    assert.equal(C.step(end, 'wait'), end);
    assert.equal(C.solve(end), null);
  }
});

test('the door needs the cup and ends the run immediately', () => {
  assert.equal(replay(0, 'ddrrrrrr').status, 'playing');
  const end = replay(0, solutions[0][0]);
  assert.equal(C.solve(end, true), null);
  assert.deepEqual(C.solve(end), []);
  assert.deepEqual(C.actions(end), []);
  assert.equal(C.step(end, 'wait'), end);
});

test('the cup rewinds from the following turn, even during a wait', () => {
  const before = replay(1, 'r');
  const after = C.step(before, 'right');
  assert.deepEqual(after.dogs, C.forecast(before));
  assert.deepEqual(C.forecast(after), before.dogs);
  assert.deepEqual(C.step(after, 'wait').phases, before.phases);
  // A forward loop would block the short crossing in Rose Arcade. Rewind
  // opens the shortcut there, but creates a mandatory wait in Clockwork Court.
  const shortcut = replay(1, 'rrllull');
  assert.equal(shortcut.cat, 23);
  assert.equal(C.levels[1].paths[0][7], shortcut.cat);
  assert.equal(shortcut.status, 'playing');
  const court = replay(2, 'uurrrrl');
  assert.equal(C.step(court, 'left').status, 'caught');
  assert.equal(C.step(C.step(court, 'wait'), 'left').status, 'playing');
});

test('the watch freezes adjacent dogs immediately through its pickup turn', () => {
  const initial = C.start(4);
  assert.deepEqual(C.forecast(initial), [17]);
  assert.deepEqual(C.forecast(initial, 'toss:17'), [10]);
  const frozen = replay(4, '(17)ll');
  assert.equal(frozen.coin, 17);
  assert.deepEqual(frozen.dogs, [10]);
  assert.equal(C.step(frozen, 'toss:19'), frozen);
  const recovered = C.step(frozen, 'left');
  assert.equal(recovered.coin, 'ready');
  assert.deepEqual(recovered.dogs, [10]);
  assert.deepEqual(C.forecast(recovered), [17]);
  const two = replay(10, 'lld(10)');
  assert.deepEqual(two.dogs, [32, 17, 3]);
  assert.deepEqual(C.forecast(two), [31, 17, 3]);
  assert.equal(C.solve(replay(4, 'll(17)lu')), null);
});

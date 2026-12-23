(function (root) {
  'use strict';

  const width = 7, size = width * 5;
  const deltas = { up: -width, right: 1, down: width, left: -1 };
  const directions = Object.keys(deltas);

  function adjacent(a, b) {
    return Math.abs(a % width - b % width) +
      Math.abs(Math.floor(a / width) - Math.floor(b / width)) === 1;
  }

  function gallery(name, tip, par, coin, rows, ...paths) {
    const tiles = rows.join('');
    return {
      name, tip, par, coin, paths,
      start: tiles.indexOf('S'), exit: tiles.indexOf('E'),
      cup: tiles.indexOf('T'), gem: tiles.indexOf('G'),
      walls: Array.from(tiles, (tile, i) => tile === '#' ? i : -1).filter(i => i >= 0),
    };
  }

  // List each tile from one end of a patrol to the other. Loops use arrays directly.
  function patrol(...tiles) {
    return tiles.concat(tiles.slice(1, -1).reverse());
  }

  const levels = [
    gallery('Porcelain Hall', 'Steal the cup to reverse the guards. Then reach the green door.', 12, false, [
      '..G....',
      '.##..#T',
      'S......',
      '.#..##.',
      '......E',
    ], patrol(10, 17, 24, 31)),
    gallery('The Rose Arcade', 'Taking the cup reverses every patrol.', 16, false, [
      'G..#...',
      '.#...#.',
      '...#...',
      '.#...#.',
      'E..#S.T',
    ], [6, 5, 4, 11, 10, 9, 16, 23, 24, 25, 18, 19, 20, 13]),
    gallery('Clockwork Court', 'Wait to let a patrol pass before crossing.', 21, false, [
      'E..#..G',
      '.#.#.#.',
      '....T..',
      '.#.#.#.',
      'S..#...',
    ], [9, 16, 23, 30, 23, 16, 9, 2]),
    gallery('Twin Portraits', 'Watch both dogs before leaving the middle aisle.', 23, false, [
      'T..#..G',
      '.#.....',
      '..#.#..',
      '.#...#.',
      '..S#..E',
    ], patrol(10, 17, 24), patrol(27, 20, 13, 12)),
    gallery('The Silver Salon', 'Toss a watch beside a dog to hold it still.', 17, true, [
      'T..#...',
      '.##.##.',
      '......S',
      '.##.##.',
      'E..#..G',
    ], patrol(10, 17, 24)),
    gallery('The Jade Elbow', 'Dogs stop beside the watch, never diagonally.', 21, true, [
      '...#..E',
      '...#...',
      '.#...#.',
      'S.#.#.T',
      '..###.G',
    ], patrol(24, 17, 18)),
    gallery('The Bird Gallery', 'Stop the dog before reversing its patrol.', 22, true, [
      'S....#G',
      '.#.#.#.',
      '...#...',
      '#.#..#.',
      'T....#E',
    ], [18, 25, 24, 31, 30, 29, 22, 15, 16, 9, 2, 3, 4, 11]),
    gallery('The Brass Duet', 'Step onto your watch to use it again.', 18, true, [
      'T..#..S',
      '.#...#.',
      '.##.##.',
      'E.....G',
      '.#####.',
    ], patrol(4, 11, 10, 9, 2), patrol(25, 24, 23)),
    gallery('Velvet Vault', 'Try tossing to the side of your route.', 20, true, [
      'T..#..E',
      '..##.#.',
      '.#.....',
      'S..#.#.',
      '...#..G',
    ], patrol(29, 22, 23, 30), patrol(32, 25, 18, 11, 4)),
    gallery('The Two Locks', 'Retrieve the watch between the two crossings.', 24, true, [
      '..S...G',
      '##...##',
      '###.###',
      '##...##',
      'T.....E',
    ], patrol(9, 10, 11), patrol(25, 24, 23)),
    gallery('The Triptych', 'One watch can freeze several dogs at once.', 26, true, [
      'E.....S',
      '##...##',
      '.......',
      '##...##',
      'T.....G',
    ], patrol(32, 31, 30), patrol(18, 17, 16), patrol(4, 3, 2)),
    gallery('Crown Collection', 'Plan your return trip before taking the cup.', 35, true, [
      'S.....G',
      '###.###',
      '#.....#',
      '###.###',
      'T.....E',
    ], patrol(2, 3, 4), patrol(30, 31, 32)),
  ];

  function seal(s) {
    Object.freeze(s.dogs);
    Object.freeze(s.phases);
    return Object.freeze(s);
  }

  function start(level) {
    const { start: cat, paths, coin } = levels[level];
    return seal({
      level, cat, dogs: paths.map(path => path[0]), phases: paths.map(() => 0),
      cup: false, gem: false, coin: coin ? 'ready' : 'disabled', turn: 0, status: 'playing',
    });
  }

  const rays = Array.from({ length: size }, (_, tile) => directions.map(dir => {
    const ray = [];
    for (let at = tile, n = 0; n < 3; n++) {
      const next = at + deltas[dir];
      if (next < 0 || next >= size || !adjacent(at, next)) break;
      ray.push(next);
      at = next;
    }
    return ray;
  }));

  function actions(s) {
    if (s.status !== 'playing') return [];
    const room = levels[s.level], list = [], tosses = [];
    rays[s.cat].forEach((ray, i) => {
      if (!ray.length || room.walls.includes(ray[0])) return;
      list.push(directions[i]);
      if (s.coin !== 'ready') return;
      for (const id of ray) {
        if (room.walls.includes(id) || s.dogs.includes(id)) break;
        if (id === room.exit || (!s.cup && id === room.cup) || (!s.gem && id === room.gem)) continue;
        tosses.push('toss:' + id);
      }
    });
    list.push('wait', ...tosses);
    return list;
  }

  function patrolStep(s, coin) {
    const paths = levels[s.level].paths;
    // The pickup turn finishes in the original direction. The following turn
    // starts the rewind, including waits and throws. A stopped dog keeps its phase.
    const phases = s.phases.map((phase, i) => {
      if (typeof coin === 'number' && adjacent(s.dogs[i], coin)) return phase;
      const period = paths[i].length;
      return (phase + period + (s.cup ? -1 : 1)) % period;
    });
    return { phases, dogs: paths.map((path, i) => path[phases[i]]) };
  }

  function forecast(s, action = 'wait') {
    if (s.status !== 'playing') return s.dogs.slice();
    const coin = action.startsWith('toss:') && actions(s).includes(action)
      ? Number(action.slice(5)) : s.coin;
    return patrolStep(s, coin).dogs;
  }

  function advance(s, action) {
    const room = levels[s.level];
    const cat = s.cat + (deltas[action] || 0);
    const coin = action.startsWith('toss:') ? Number(action.slice(5)) : s.coin;
    const { phases, dogs } = patrolStep(s, coin);
    // The cat moves first, so even a dog leaving a tile guards it this turn.
    const bumped = s.dogs.includes(cat);
    const caught = bumped || dogs.includes(cat);
    const cup = s.cup || (!caught && cat === room.cup);
    return {
      level: s.level, cat, dogs: bumped ? s.dogs : dogs, phases: bumped ? s.phases : phases,
      cup, gem: s.gem || (!caught && cat === room.gem),
      coin: cat === coin ? 'ready' : coin,
      turn: s.turn + 1, status: caught ? 'caught' : cup && cat === room.exit ? 'won' : 'playing',
    };
  }

  function step(s, action) {
    return actions(s).includes(action) ? seal(advance(s, action)) : s;
  }

  // Phases, rather than just dog positions, distinguish the two directions of a patrol.
  function key(s) {
    let n = (s.cat * 2 + Number(s.cup)) * 2 + Number(s.gem);
    n = n * (size + 1) + (typeof s.coin === 'number' ? s.coin : size);
    const paths = levels[s.level].paths;
    for (let i = 0; i < paths.length; i++) n = n * paths[i].length + s.phases[i];
    return n;
  }

  // Shortest walking distances ignoring dogs are a lower bound for live hints.
  function distances(room, from) {
    const d = Array(size).fill(Infinity), queue = [from];
    d[from] = 0;
    for (const tile of queue) {
      for (const [id] of rays[tile]) {
        if (d[id] !== Infinity || room.walls.includes(id)) continue;
        d[id] = d[tile] + 1;
        queue.push(id);
      }
    }
    return d;
  }

  const walks = levels.map(room => {
    const cup = distances(room, room.cup), gem = distances(room, room.gem);
    const exit = distances(room, room.exit);
    return (s, wantGem) => {
      if (!wantGem || s.gem) return s.cup ? exit[s.cat] : cup[s.cat] + exit[room.cup];
      if (s.cup) return gem[s.cat] + exit[room.gem];
      return cup[room.gem] + Math.min(cup[s.cat] + exit[room.gem], gem[s.cat] + exit[room.cup]);
    };
  });

  function solve(s, wantGem = false) {
    if (s.status === 'caught') return null;
    if (s.status === 'won') return !wantGem || s.gem ? [] : null;

    // A* with integer priorities. Each action costs one turn and reduces
    // walking distance by at most one, so we visit buckets in ascending order.
    const bound = walks[s.level], best = new Map(), buckets = [];
    function enqueue(state, parent, action) {
      const id = key(state);
      if (best.get(id) <= state.turn) return;
      best.set(id, state.turn);
      const score = state.turn - s.turn + bound(state, wantGem);
      if (!buckets[score]) buckets[score] = [];
      buckets[score].push({ state, parent, action });
    }
    enqueue(s);
    for (const bucket of buckets) {
      if (!bucket) continue;
      for (const current of bucket) {
        if (best.get(key(current.state)) < current.state.turn) continue;
        if (current.state.status === 'won') {
          const route = [];
          for (let p = current; p.parent; p = p.parent) route.push(p.action);
          return route.reverse();
        }
        for (const action of actions(current.state)) {
          const next = advance(current.state, action);
          if (next.status === 'caught') continue;
          if (next.status === 'won' && wantGem && !next.gem) continue;
          enqueue(next, current, action);
        }
      }
    }
    return null;
  }

  root.Caper = { levels, start, actions, step, forecast, solve };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.Caper;
})(globalThis);

import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { levels, start, step, solve } = createRequire(import.meta.url)('../docs/rules.js');
const keys = { up: 'ArrowUp', right: 'ArrowRight', down: 'ArrowDown', left: 'ArrowLeft', wait: 'Space' };
const number = n => String(n + 1).padStart(2, '0');

export async function play({ page, mobile, live, shot }) {
  const stage = page.locator('.stage');
  const result = page.locator('.result');
  const button = (command, scope = page) => scope.locator(`button[data-do="${command}"]`);
  const cell = id => stage.locator(`[data-cell="${id}"]`);
  const press = async locator => mobile ? locator.tap() : locator.click();
  const command = (id, scope) => press(button(id, scope));
  const capture = async name => {
    // Give the board's short movement animation time to settle before recording evidence.
    await page.waitForTimeout(200);
    await shot(name);
  };

  async function inside(locator, description) {
    const box = await locator.boundingBox();
    const viewport = page.viewportSize();
    assert.ok(box && box.x >= -1 && box.y >= -1 && box.width > 0 && box.height > 0 &&
      box.x + box.width <= viewport.width + 1 && box.y + box.height <= viewport.height + 1,
    `${description} does not fit ${viewport.width}×${viewport.height}: ${JSON.stringify(box)}`);
  }

  async function controlsFit() {
    await inside(stage.locator('.board'), 'Museum floor');
    for (const control of await stage.locator('button').all()) {
      await inside(control, await control.getAttribute('data-do'));
    }
  }

  // Observe the rendered UI only. The independently replayed local route gives expected values.
  async function check(s) {
    const shown = await stage.evaluate(el => {
      const tile = role => [...el.querySelectorAll(`[data-cell][aria-label*=" ${role}"]`)]
        .map(cell => Number(cell.dataset.cell));
      return {
        level: Number(el.dataset.room), turn: Number(el.dataset.turn), status: el.dataset.status,
        cat: tile('cat')[0], dogs: tile('guard'), cup: el.classList.contains('rewind'),
        treasures: el.querySelectorAll('.mission .have').length,
        watch: el.querySelector('[data-do="watch"]')?.textContent,
        watchTile: tile('watch')[0],
      };
    });
    const context = `${levels[s.level].name}, turn ${s.turn}`;
    assert.equal(shown.level, s.level, context);
    assert.equal(shown.turn, s.turn, context);
    assert.equal(shown.status, s.status, context);
    assert.equal(shown.cat, s.cat, context);
    assert.equal(shown.cup, s.cup, context);
    assert.equal(shown.treasures, Number(s.cup) + Number(s.gem), context);
    if (s.status !== 'caught') assert.deepEqual(shown.dogs, [...s.dogs].sort((a, b) => a - b), context);
    assert.equal(shown.watch, s.coin === 'disabled' ? undefined : s.coin === 'ready' ? 'Toss watch' : 'Placed', context);
    assert.equal(shown.watchTile, typeof s.coin === 'number' ? s.coin : undefined, context);
  }

  let state = start(0);
  async function move(action) {
    const next = step(state, action);
    assert.notEqual(next, state, `Invalid reference move ${action}`);
    if (action.startsWith('toss:')) {
      const target = Number(action.slice(5));
      await command('watch', stage);
      assert.equal(await button('watch', stage).textContent(), 'Cancel');
      assert.match(await cell(target).getAttribute('aria-label'), /toss here/);
      await press(cell(target));
    } else if (mobile || state.turn % 2 === 0) {
      await press(cell(next.cat));
    } else {
      await page.keyboard.press(keys[action]);
    }
    state = next;
    await check(state);
  }

  await page.locator('.title').waitFor();
  assert.equal(await page.locator('h1 img').getAttribute('alt'), 'The Teacup Caper');
  assert.equal(await button('play').textContent(), 'Begin heist');
  await command('audio');
  assert.equal(await button('audio').textContent(), 'Enable sound');
  await inside(button('play'), 'Begin heist');
  await capture('title');
  await command('help');
  const guide = page.getByRole('dialog', { name: 'How to play' });
  await guide.waitFor();
  assert.match(await guide.textContent(), /every patrol runs backwards/);
  await inside(button('help', guide), 'Help dismissal');
  await capture('help');
  if (mobile) await command('help', guide);
  else await page.keyboard.press('Escape');
  await guide.waitFor({ state: 'hidden' });
  await command('map');
  assert.equal(await button('room-0').isEnabled(), true);
  assert.equal(await button('room-1').isDisabled(), true);
  await command('back');
  await command('play');
  await check(state);
  await controlsFit();
  await capture('gallery-01');

  await move('right');
  await move('right');
  await page.reload();
  assert.equal(await button('play').textContent(), 'Continue heist');
  assert.equal(await button('audio').textContent(), 'Enable sound');
  await command('play');
  await check(state);
  await capture('resumed');

  await move('right');
  const beforeCatch = state;
  await move('down');
  assert.equal(state.status, 'caught');
  assert.equal(await result.locator('h2').textContent(), 'Caught!');
  await inside(button('undo', result), 'Undo move');
  await capture('caught');
  if (mobile) await command('undo', result);
  else await page.keyboard.press('z');
  state = beforeCatch;
  await check(state);
  await result.waitFor({ state: 'hidden' });
  await command('undo', stage);
  state = step(step(start(0), 'right'), 'right');
  await check(state);
  await capture('undo');
  await command('restart', stage);
  state = start(0);
  await check(state);
  assert.equal(await button('undo', stage).isDisabled(), true);
  if (mobile) await command('hint', stage);
  else await page.keyboard.press('h');
  assert.match(await stage.locator('.tip').textContent(), /Move up onto the mint square/);
  await check(state);

  const rooms = live ? 1 : levels.length;
  let watchEvidence = false;
  for (let level = 0; level < rooms; level++) {
    if (level) {
      await check(state);
      await controlsFit();
      await capture(`gallery-${number(level)}`);
    }
    const route = solve(state, true);
    assert.ok(route && route.length === levels[level].par, `No par route for gallery ${level + 1}`);
    for (const action of route) {
      const before = state;
      if (!watchEvidence && action.startsWith('toss:')) {
        if (mobile) await command('watch', stage);
        else await page.keyboard.press('t');
        assert.equal(await button('watch', stage).textContent(), 'Cancel');
        await controlsFit();
        await capture('watch-aim');
        if (mobile) await command('watch', stage);
        else await page.keyboard.press('Escape');
        await check(state);
      }
      await move(action);
      if (level === 0 && !before.cup && state.cup) await capture('rewind');
      if (!watchEvidence && typeof state.coin === 'number' && before.coin === 'ready') {
        assert.equal(await button('watch', stage).isDisabled(), true);
        await capture('watch-placed');
      }
      if (!watchEvidence && typeof before.coin === 'number' && state.coin === 'ready') {
        assert.equal(await button('watch', stage).isEnabled(), true);
        await capture('watch-recovered');
        watchEvidence = true;
      }
    }
    assert.equal(state.status, 'won');
    assert.equal(state.gem, true);
    await result.waitFor();
    assert.equal(await result.locator('.stars').getAttribute('aria-label'), '3 of 3 stars');
    assert.match(await result.textContent(), /Ruby secured/);
    const last = level === levels.length - 1;
    const advance = last ? 'collection' : 'next';
    await inside(button(advance, result), 'Advance from results');
    if (level === 0 || level === 4 || last) await capture(`victory-${number(level)}`);
    if (last) {
      assert.equal(await result.locator('h2').textContent(), 'Midnight tea');
      assert.equal(await result.locator('.accent').textContent(), `${levels.length * 3} of ${levels.length * 3} stars`);
    }
    await command(advance, result);
    if (!last) state = start(level + 1);
  }

  if (live) {
    await check(state);
    await controlsFit();
    await capture('next-gallery');
    await command('map', stage);
    assert.equal(await button('room-0').locator('.stars').getAttribute('aria-label'), '3 of 3 stars');
    assert.equal(await button('room-1').isEnabled(), true);
    assert.equal(await button('room-2').isDisabled(), true);
    return;
  }

  assert.ok(watchEvidence, 'Campaign never retrieved the watch');
  const catalog = page.locator('.catalog');
  await catalog.waitFor();
  assert.match(await catalog.locator('.accent').textContent(), /36 \/ 36/);
  for (let level = 0; level < levels.length; level++) {
    const room = button(`room-${level}`, catalog);
    assert.equal(await room.isEnabled(), true);
    assert.equal(await room.locator('.stars').getAttribute('aria-label'), '3 of 3 stars');
  }
  await capture('collection');
  await page.reload();
  assert.equal(await button('play').textContent(), 'Revisit the museum');
  await command('play');
  assert.match(await catalog.locator('.accent').textContent(), /36 \/ 36/);
  // A completed gallery remains playable and preserves its previously earned best score.
  await command('room-0', catalog);
  state = start(0);
  await check(state);
  assert.equal(await stage.locator('.meter .stars').getAttribute('aria-label'), '3 of 3 stars');
  await controlsFit();
}

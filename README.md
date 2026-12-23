# The Teacup Caper

A tuxedo cat, twelve museum galleries and a porcelain cup that turns back time.

Open [docs/index.html](docs/index.html) in a modern browser. The game works from a local copy with no server, install or internet connection. Progress and your sound preference stay in your browser when local storage is available.

## The heist

Get the blue cup to the green exit. Every turn, each guard takes one step. Both red squares are dangerous. When you steal the cup, the guards start walking their routes backwards. The little arrow always points to the next square.

From gallery five, toss your watch up to three squares in a straight line. Guards next to it freeze, except on diagonals. Walk over the watch to pick it back up. Your first star is for escaping, your second is for bringing the ruby and your third is for doing both at par.

| Action | Tap or click | Keyboard |
| --- | --- | --- |
| Move | Highlighted tile | Arrow keys or WASD |
| Wait | Cat or Wait | Space |
| Use watch | Toss watch, then target | T, direction, Enter |
| Change distance | Another target | Repeat direction before Enter |
| Cancel aim | Cancel | Escape |
| Undo or restart | Undo or Restart | Z or R |
| Suggest one move | Hint | H |
| Toggle audio | Speaker | M |

## Inside the game

The game uses JavaScript, illustrated SVG pieces, an AI-generated title illustration with custom vector lettering and an original Web Audio swing score. There are no third-party services. The game respects reduced motion. On GitHub Pages, publish the `docs` folder of the main branch.

To test with Node.js 22 or newer, run `node --test test/*.test.cjs`. These suites check every route with a separate search, exercise the input callbacks and saved progress, and inspect audio scheduling without playing any sound. The Playwright scenario in `test/play.mjs` accepts a browser page and a screenshot callback. It uses real controls and does not write to the game model.

The art, levels, code and music were made for this game with Codex and OpenAI image generation. All rights reserved.

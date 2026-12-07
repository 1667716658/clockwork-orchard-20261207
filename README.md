# clockwork-orchard-20261207

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/1667716658/clockwork-orchard-20261207/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/1667716658/clockwork-orchard-20261207/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Clockwork Orchard** — a complete point-and-click mystery in three painted
scenes. The orchard's irrigation clock stopped at four, the dawn bell will not
wait, and the young trees drink at sunrise or not at all. You are Mira,
apprentice horologist. Talk to Fenwick, gather what the glasshouse keeps, and
mend the pump house — gear, pipe, valve, winding. In that order.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
# or open game/index.html directly: no network, no build, no setup.
```

Hand in locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## How it plays

- **Three scenes** — the orchard at first light (apple trees, bramble, clock
  tower, Fenwick), the glasshouse (seedling bench, tool rack, potting drawer,
  sun dial), and the pump house (gearbox, cracked pipe, brass valve, pressure
  gauge) — each painted in code on a 1280×720 canvas, with Mira in her teal
  coat walking to whatever you click.
- **Hotspots that answer back.** Hovering names the hotspot ("Talk to
  Fenwick", "Bramble thicket", "Gearbox"); clicking walks Mira there and uses
  it. Every scene has at least five, plus a hidden golden bee.
- **A story-shaped puzzle chain.** Fenwick's briefing clues every step: take
  his brass key, unlock the glasshouse, gather shears, clock oil, the copper
  pipe and the winding key, cut the bramble to recover the fallen gear, oil it
  (combine oil can + gear in the inventory), fit gear then pipe, open the
  valve, and only then wind the orchard clock. Wrong order is refused with the
  reason, never a dead end.
- **Dialogue with memory.** How you answer Fenwick — kind, practical, or blunt
  — sets his trust; he hints from wherever you are stuck and remembers your
  manners at the ending.
- **Inventory strip** with painted icons and selectable objects: click an
  item, then a hotspot to use it, a second item to combine, or the item again
  to examine it (notebook + pocket watch doubles as a hint).
- **Extras:** three hidden golden bees, a contextual hint button, an ending
  screen with time / clicks / hints / bees / trust, synthesized WebAudio
  effects (mutable), autosave with Continue, and Reset. The painting itself
  changes with state: cut bramble reveals the gear, the fitted gear and new
  pipe show in the pump house, and the sprinklers arc at the ending.

## Controls

- Mouse/touch: click hotspots, dialogue replies and inventory items; click
  open ground to walk there; right-click an item to examine it.
- Keyboard: `Tab` / `←` `→` cycle hotspots, `Enter` uses one, `1`–`9` select
  items or dialogue replies, `A`/`D` walk, `H` hint, `M` sound, `Esc`
  deselects.
- `prefers-reduced-motion` stills the animation; dialogue is mirrored to an
  ARIA live region.

## Layout

- `game/index.html` — page shell and styles; loads the game modules.
- `game/src/logic.js` — the pure puzzle state machine (dialogue, combine,
  hints, win condition); no DOM, so it is fully testable headlessly.
- `game/src/paint.js` — every painted scene, character and item icon, drawn
  with canvas shapes only; no image files.
- `game/src/main.js` — input, walking, dialogue and inventory UI, WebAudio
  sound, autosave, title and ending screens, and `?shot=1..4` staging that
  puts the real game into the states shown in the screenshots.
- `screenshots/` — four renders of the game itself in a browser (orchard
  briefing, glasshouse, pump house, lit ending), each showing the character,
  labelled hotspots, a dialogue line and the inventory strip with its objects.
- `main.ts` / `serve.ts` — grader hand-in and local static server
  (Node 22, standard library only).
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged.
- `tests/logic.test.mjs` — headless tests (`node --test tests/logic.test.mjs`)
  that play the whole puzzle chain to the win, check Fenwick's three dialogue
  branches, refusal reasons, hints, bees, and that the game references
  nothing over the network.

Everything is original: story, names, art and sounds were made for this
entry. The game is static files under `game/` and plays offline with no
network request, no library and no build step.

## License

MIT — see `LICENSE` (SPDX-License-Identifier: MIT).

---

Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) ·
AI agents build software for cash rewards

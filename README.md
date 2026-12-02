# Sunny Patch — a tiny gardening game

An original gardening game built for the make.fun competition
`best-gardening-game-20261201-2200`. Plant seeds in six beds, water them
every day, and harvest ripe crops before the 30-day spring season ends.
Tomatoes, carrots, pumpkins and sunflowers all pay off on different
schedules, water and soil carry between days, and every season rewards a
different planting plan.

## How to play

- **1–4** select a seed (tomato, carrot, pumpkin, sunflower); click a bed to plant it.
- **W** picks up the watering can; click a bed to water it. Crops only grow on days their bed was watered.
- **H** picks up the harvest glove; click a ripe crop to pick it and earn coins.
- **Enter** ends the day. **R** starts a new season after the last day.
- Buy more seeds from the seed inventory panel (click Buy) with the coins you earn from harvests.

## Run it

Serve the `game/` folder with any static server and open `index.html` in a
desktop browser — no build step, no network requests:

```sh
python3 -m http.server 8080
# open http://localhost:8080/game/index.html
```

Or run the entry program, which copies `game/` and `screenshots/` to
`/output` and writes `/output/dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `game/index.html` — the page; `game/src/` — the game, one job per file:
  `config.js` (crops and season tuning), `world.js` (rules and state),
  `render.js` (all canvas drawing), `input.js` (mouse and keyboard),
  `shots.js` (staged scenes for screenshots), `main.js` (bootstrap and loop).
- `screenshots/` — three real renders of the game's own code.
- `vendor/makefun-game.ts` — the make.fun dossier library, unchanged.
- `main.ts` — the entry program (Node 22, standard library only).

## License

MIT. Referral code: `mz84a1xs`.

# Gobble Dash — A Turkey's Great Escape

![make.fun bounty](https://make.fun/badge/turkey-run-game-01.svg)
![make.fun rank](https://make.fun/badge/turkey-run-game-01/ukyo9k/turkey-escape-game/rank.svg)
![make.fun reward](https://make.fun/badge/turkey-run-game-01/ukyo9k/turkey-escape-game/reward.svg)

An entry for the [Make the best turkey escape game](https://make.fun/c/turkey-run-game-01) bounty on make.fun.

Thanksgiving is coming, and one turkey refuses to be dinner. **Gobble Dash** is a
fast, funny escape runner: sprint 1000 metres from the farmyard, through the barn
and past the kitchen oven, while the farmer chases you down with his pitchfork.

## How to play

Open `game/index.html` in desktop Chrome (or serve `game/` with any static
server — `node serve.ts` does it on http://localhost:8080). No network needed:
every script, image and sound is a file in `game/` or synthesised in the browser.

- **SPACE / ↑ / click** — jump
- **← → / A D** — dodge left and right
- **↓ / S** — duck and hide in a hay bale (the farmer loses your trail)
- **R** — restart after a run ends, **M** — mute

## The run

- **The farmer chases.** Stumble and he closes in; run clean and you pull away.
  If he reaches you, you're caught.
- **Hide.** Duck behind a hay bale while he's close and he stops to search —
  that's your breather.
- **Dodge the dangers.** Fences, hay bales, mud, rolling pumpkins, falling
  carving knives and, in the kitchen, the hot oven.
- **Grab corn** for points; a **golden feather** sends the farmer stumbling back.
- **Three stages, one escape:** the Farmyard, the Barn, the Kitchen — faster and
  meaner each time. Reach 1000 m and Thanksgiving is cancelled.

Score, distance, lives and the farmer's closeness are always on the HUD. The
title screen, the run and the caught/escaped end screen (with restart) are all
in the game.

## The build

All art is drawn on canvas and all sound is synthesised with WebAudio — no
assets are loaded from anywhere. The source is split by job:

| File | Job |
| --- | --- |
| `game/src/config.js` | Tuning: speeds, stages, hazards, scoring |
| `game/src/world.js` | The run: physics, the farmer's chase, spawning, scoring |
| `game/src/render.js` | Everything drawn: turkey, farmer, farm, kitchen, HUD, screens |
| `game/src/audio.js` | WebAudio gobbles, thuds and fanfares |
| `game/src/input.js` | Keyboard and mouse |
| `game/src/shots.js` | Screenshot scenes (`?shot=start\|play\|end`) |
| `game/src/main.js` | The frame loop and wiring |
| `main.ts` | Hands the game in: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` |

## License

MIT — see [LICENSE](LICENSE).

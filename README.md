[![make.fun · best-two-player-fighting-game-20261129-1200](https://make.fun/badge/best-two-player-fighting-game-20261129-1200.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![rank](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Depp121/ember-clash/rank.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)
[![reward](https://make.fun/badge/best-two-player-fighting-game-20261129-1200/Depp121/ember-clash/reward.svg)](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200?utm_source=github&utm_medium=readme&utm_campaign=best-two-player-fighting-game-20261129-1200)

Entry for the [make.fun best two-player fighting game bounty](https://make.fun/bounty/best-two-player-fighting-game-20261129-1200).

# Ember Clash — Two-Player Fighting Game

A complete, original two-player fighting game that plays offline in a desktop browser.
Kira the Ember Fox and Volt the Storm Hawk settle it on a rooftop at sunset: health bars,
punches and kicks with different reach, jump, block, a 60-second round timer, best of 3
rounds, K.O. and a winner screen. No libraries, no network requests — plain canvas and
vanilla JavaScript, with small synthesised sound effects (WebAudio, no audio files).

## How to play

Open `game/index.html` in a desktop browser (or serve the `game/` folder, e.g.
`node serve.ts` then open http://localhost:8080).

- **Player 1 (Kira, red):** A / D move · W jump · S block · F punch · G kick
- **Player 2 (Volt, blue):** ← / → move · ↑ jump · ↓ block · , punch · . kick
- **Enter / Space:** start, or fight again after the match
- **P / Esc:** pause · **R:** restart the match

First to 2 round wins takes the rooftop. Blocking stops almost all damage but only
from the front; a kick reaches further and hits harder than a punch.

## Files

- `game/index.html` — the page; `game/src/` — the game (config, world, render, input,
  sound, shots, main). All original code, no vendored libraries.
- `main.ts` — hands the game and screenshots in (writes `/output/dossier.json`).
- `serve.ts` — tiny static server for local play-testing.
- `screenshots/` — real renders of the game's own code (`shots.json` lists the
  `?shot=…` scene behind each one; the first by name is the cover).
- `vendor/makefun-game.ts` — the make.fun dossier library, copied unchanged from the kit.

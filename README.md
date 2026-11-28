# Pluck & Run: The Great Gobble Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/LeVietXuanKG/pluck-and-run-gobble-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/LeVietXuanKG/pluck-and-run-gobble-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

Built for the [make.fun turkey-run-game-01 bounty](https://make.fun/bounty/turkey-run-game-01). An original, offline-first HTML5 Canvas Thanksgiving stealth-and-chase arcade game built with zero external dependencies.

Help **Barnaby the Turkey** rescue his caged flock pals and outwit **Farmer / Chef Jed** across four escalating stages—from the sunlit **Autumn Barnyard** and sunset **Scarecrow Cornfield** through the **Harvest Timber Barn** to the final **Thanksgiving Kitchen** gauntlet—vaulting flying carving knives, dodging roaring 450°F cast-iron roasting ovens, tossing Acorn Decoys, and leaping through the moonlit **Pine Woods Freedom Window**.

## Controls
- **WASD / Arrow Keys** — Run & weave around counters, fences, and cornrows
- **Space / Right-Click** — Buffered coyote Flutter-Jump (vault fences & carving knives)
- **Shift / Left-Click** — Feather-Dash burst with brief i-frames
- **E** — Hide inside haystacks, cider barrels, or kitchen crates / Free caged flock pals for a Feathered Shield
- **Q** — Toss an Acorn Decoy (`*CLACK!*`) to lure Farmer Jed & cool the Farm Alarm
- **P / R / Enter / Esc** — Pause/Resume, instant restart, advance stage, or open Title Menu

## Architecture
- `game/index.html` & `game/styles/barnyard.css` — High-contrast storybook arcade HUD, Title Deck & Victory/Caught overlays
- `game/src/main.js` — Main game loop, input dispatch, hitstop/screen-shake, and 4-stage campaign flow
- `game/src/levels/stages.js` & `shot-scenes.js` — Four escalating stage layouts & deterministic showcase scenes
- `game/src/entities/turkey.js`, `farmer.js`, `hazards.js` — Player physics, corner-flanking raycast Farmer AI, cyclic ovens & knives
- `game/src/systems/` — `game-modes.js` (Campaign, Daily Seed & Endless), `stealth-raycast.js`, `acorn-lure.js`, `alarm-director.js`, `flock-rescue.js`, `route-choice.js`, `escape-perks.js`, `wind-scent.js`, `threat-telegraph.js`
- `game/src/render/` — `canvas-kit.js`, `textures.js`, `biomes.js`, `world-props.js`, `characters.js`, `lighting.js`
- `game/src/hud/score-hud.js` — Live HUD synchronization
- `game/src/audio/barnyard-sfx.js` & `autumn-music.js` — Procedural Web Audio sound effects & dynamic folk/bluegrass score

## Local Play & Verification
```bash
node serve.ts --port 8080
```
Open `http://127.0.0.1:8080` in desktop Chrome.

To build the hand-in dossier:
```bash
MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License
MIT — see [LICENSE](./LICENSE).

# Pluck & Run: The Great Gobble Escape

[![make.fun · turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/LeVietXuanKG/pluck-and-run-turkey-escape/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/LeVietXuanKG/pluck-and-run-turkey-escape/reward.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

**Pluck & Run: The Great Gobble Escape** is a zero-dependency, hand-illustrated 2.5D HTML5 Canvas stealth-and-chase arcade game built for the [make.fun Turkey Escape Game bounty](https://make.fun/bounty/turkey-run-game-01). Play as **Barnaby the Turkey** breaking out across **4 escalating Thanksgiving stages** — from the sunlit **Autumn Barnyard** and sunset **Scarecrow Cornfield**, through the lantern-lit **Harvest Timber Barn**, to the roaring 450°F **Thanksgiving Kitchen**!

## Interacting Tactical Systems (v4)
- **True 2D Raycast-Occluded Stealth (`stealth-raycast.js`) & Acorn Decoys (`acorn-lure.js`):** Farmer/Chef Jed's vision cones clip realistically behind haystacks, cornrows, oak stalls, and butcher counters. Hide in cover (`[E]`) or toss Acorn Decoys (`[Q]`) that ring with concentric sound waves to lure Jed away and cool the farm alarm.
- **Dynamic 3-Tier Farm Alarm Director (`alarm-director.js`):** Sightings and hits escalate the barnyard from **CALM -> ALERT -> LOCKDOWN**, accelerating oven blast cycles, carving knife tempo, and Farmer Jed's pursuit speed; hiding and decoys cool Alarm back down.
- **Between-Stage Escape Route Forks (`route-choice.js`) & Escape Perks (`escape-perks.js`):** After each stage, pair one of 6 stackable Escape Perks with a tactical route fork — **Smokehouse Shortcut** (`2x Score`, faster ovens & knives) vs. **Misty Creek Detour** (`+2 Acorn Lures`, wind-masked footsteps, calmer patrols).
- **Caged Flock Rescue (`flock-rescue.js`):** Risk off-path lanes to free **Pip & Clover** (`[E]`) from locked barnyard coops for `+500` bonus points, a V-formation trailing flock, a 1-hit **Feathered Shield**, and the `FLOCK SAVIOR` feat.
- **Autumn Wind & Feather Scent (`wind-scent.js`):** Dynamic gusts push falling leaves, grant downwind flutter-jump/dash boosts, and carry feather scent wisps toward nearby patrols unless broken with cover or decoys.
- **Procedural WebAudio Folk Soundtrack & SFX (`autumn-music.js`, `barnyard-sfx.js`):** Zero external files, 100% offline deterministic gameplay.

## Controls
- **WASD / Arrow Keys:** Run
- **Space / Right-Click:** Flutter-Jump (hold to glide, mid-air flap with Double Flutter)
- **Shift / Left-Click:** Feather-Dash burst
- **E:** Hide in Haystack/Crate or Free Caged Flock Pal
- **Q:** Toss Acorn Decoy Lure (cools Alarm)
- **R / Esc:** Quick Restart / Menu

## Run Locally
```bash
node serve.ts
# Open http://localhost:8080
```

## License
MIT (see `LICENSE`).

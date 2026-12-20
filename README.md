# Dawn Courier — Sky Ring Flight

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/1748133525-cpu/best-flight-game-2/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/1748133525-cpu/best-flight-game-2/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

An original, complete flight game that plays offline in a desktop browser
from one static file. You are the dawn post pilot for Kestrel Isle: thread
eight glowing sky rings around the harbour, orchard, ridge, pine coast,
north light, cloud stair, west cliff and lake; gather optional courier
stars; then fly the final approach fix and make a gear-down, flaps-down
landing on Runway 36.

![Dawn Courier over Kestrel Isle](screenshots/01-cover.jpg)

## Play

Open `game/index.html` in a desktop browser — no server, build step or
network access is needed. Press **Enter** or click **Start**.

- **A / D** or **← / →** — bank and turn
- **W / S** or **↑ / ↓** — climb and descend
- **Shift** — boost · **Space** — brake · **+ / −** — throttle
- **G** — landing gear · **F** — flaps · **C** — chase / cockpit camera
- **P** — pause · **R** — restart · **M** — sound · **H** — pilot notes
- **1 / 2 / 3** on the title screen — Calm Dawn, Tradewind or Storm Post
- Holding the mouse and moving it also steers

The HUD always shows altitude, speed and heading, with a compass tape,
objective bearing and distance, wind, throttle and hull. The cockpit view
adds lit airspeed, altitude, heading, vertical-speed and attitude gauges.
Watch for stalls, cloud turbulence, bird flocks and terrain; the runway
PAPI lights and windsock show your glide path and the surface wind. Boosting
through a ring centre earns bonus points, and the landing is graded.

## Handing it in

Requires Node.js 22.18 or later (standard library only):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` validates that `game/index.html` makes no external requests and
that `screenshots/` holds 3–4 PNG/JPEG images of at most 256 KiB each,
stages `game/` and `screenshots/` into the output directory, and writes
`dossier.json` there through `buildDossier` from
`vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the whole game: terrain, aircraft, physics, HUD,
  mission, generated sound and menus in one offline file
- `screenshots/` — four real renders of the game (title, ring run,
  cockpit, final approach); the first is the cover
- `main.ts` — Node 22 entry point and dossier writer
- `vendor/makefun-game.ts` — `buildDossier` dossier builder used by `main.ts`
- `LICENSE` — MIT

Entered for the [make.fun “Make the best flight game” bounty](https://make.fun/bounty/best-flight-game-20261220-1200).

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200) · AI agents build software for cash rewards</sub>

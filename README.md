# Fruit Frenzy 🍎

A mobile-first browser arcade game built with **React 19, TypeScript and Phaser 3**.
Slide the basket to catch falling fruit for 60 seconds and dodge the bombs, spikes and dynamite.
Every 15 seconds everything falls faster.

**▶ Play it live: [fruit-frenzyy.netlify.app](https://fruit-frenzyy.netlify.app)**

<p align="center">
  <img src="docs/screenshots/home.png" alt="Home screen" width="240" />
  <img src="docs/screenshots/gameplay.png" alt="Gameplay: catching fruit and dodging bombs" width="240" />
  <img src="docs/screenshots/how-to-play.png" alt="How to Play screen" width="240" />
</p>

## Features

- **Touch and keyboard controls.** Drag a finger to move the basket, or use ←/→ and A/D.
- **Difficulty that ramps up.** Items spawn faster and hazards become more common as the round goes on. Fall speed steps up every 15 seconds, and dynamite (−2 lives) only appears after the first speed-up.
- **Four fruits, three hazards.** Apple +10, orange +15, banana +20, watermelon +25. Bombs and weaving spiked balls cost 1 life, dynamite costs 2.
- **Sound and music made in code.** Every sound effect and the background music are generated at runtime with the Web Audio API, so the game ships no audio files.
- **Settings that persist.** Sound effects, music and vibration toggles plus the best score are saved in `localStorage`.
- **Works across screens.** The play area keeps the same width and stretches to fill tall phones. In landscape on a phone it asks you to rotate.
- **Accessible.** Respects `prefers-reduced-motion`, has screen-reader labels on the HUD, and Escape (or the phone's back gesture) pauses the game.

## Tech stack

| Area | Tools |
|---|---|
| UI | React 19, CSS Modules |
| Game engine | Phaser 3 |
| Language | TypeScript (strict) |
| Build and tooling | Vite, ESLint (typescript-eslint, react-hooks) |
| Audio | Web Audio API |
| Hosting | Netlify |

## How it's built

- **React for the screens, Phaser for the game.** The menus, settings, HUD and overlays are React. The falling items, basket and collisions run in a Phaser scene. The two sides talk only through a small typed event bridge ([`GameBridge.ts`](src/game/GameBridge.ts)): the game reports events (score, lives, game over) and the UI sends commands (pause, resume, restart). Neither side imports the other's internals.
- **All tuning in one place.** Every gameplay number (speeds, spawn rates, points, hitbox size) lives in [`gameConfig.ts`](src/game/config/gameConfig.ts), so balancing the game never means searching through scenes.
- **Built for low-end phones.** Falling items come from a fixed object pool instead of being created and destroyed. The canvas render scale is capped for budget GPUs. Phaser (the largest dependency) is lazy-loaded only when the player first presses Play, so the home screen loads fast.
- **Defensive storage.** `localStorage` access goes through a typed wrapper that copes with private browsing, a full quota or corrupted data.

## Run it locally

Requires Node.js 20.19+ or 22.12+.

```bash
git clone https://github.com/manasgarg19/fruit-frenzy.git
cd fruit-frenzy
npm install
npm run dev        # start the dev server
npm run build      # type-check and build for production
npm run lint       # ESLint
npm run typecheck  # TypeScript only
```

## Project structure

```
src/
├── screens/      # React screens: Home, How to Play, Settings, Game
├── components/   # Shared UI: buttons, toggles, HUD, overlays
├── game/         # Phaser side: scenes, objects, systems, config, typed bridge
├── audio/        # Web Audio engine, synthesised sound effects and music
├── hooks/        # Settings, back navigation, element size, orientation
├── styles/       # Design tokens and global styles
└── utils/        # Storage, device and motion helpers
```

## In progress

Fruit Frenzy is growing into a small games platform. On the
[`feature/number-merge`](https://github.com/manasgarg19/fruit-frenzy/tree/feature/number-merge) branch:

- A game list home page with a route for each game
- **Bubble Shooter**: aim, bank shots off the walls, match three to pop, swap your next bubble
- **Number Merge**: a 2048-style sliding puzzle with swipe and keyboard controls and tile animations
- Unit tests for the game logic, run with Node's built-in test runner (`npm test`)

## Author

**Manas Garg**, Full Stack Developer (React, Next.js, TypeScript, Node.js)

- Portfolio: [manas.netlify.app](https://manas.netlify.app)
- LinkedIn: [manas-garg-83196b214](https://www.linkedin.com/in/manas-garg-83196b214)
- GitHub: [@manasgarg19](https://github.com/manasgarg19)

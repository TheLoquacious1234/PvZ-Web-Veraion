# Plants vs. Zombies — Web Edition

A lightweight, browser-based tower-defence prototype inspired by the core Plants vs. Zombies gameplay loop. The game is drawn on an HTML canvas and uses vanilla HTML, CSS, and JavaScript.

## Current features

- Profile creation, selection, and browser-based profile storage using `localStorage`.
- Adventure menu with 50 generated levels.
- Five level environments: daytime lawn, night, pool, fog, and roof.
- Pre-level seed selection and plant unlock progression.
- Plant and zombie entity systems, projectiles, sun collection, cooldowns, lawnmowers, waves, and a basic HUD.
- Mouse/touch placement and shovel interaction.
- Pause handling with the Escape key.

## Run it

No package installation or build step is required.

1. Clone or download the repository.
2. Open `index.html` in a modern browser.
3. Create or select a profile, choose Adventure, select a level and seeds, and start playing.

You can also serve it with `python -m http.server 8000` and visit `http://localhost:8000`.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Canvas, menus, HUD, and script loading |
| `styles.css` | Game layout and interface styling |
| `main.js` | Game state, menus, input, rendering loop, and gameplay coordination |
| `entities.js` | Plant, zombie, projectile, sun, lawnmower, and grave entities |
| `levels.js` | Level environments, unlock progression, and wave generation |
| `storage.js` | Local profile and progression persistence |
| `LICENSE` | MIT license |

## Known limitations

- This is a fan-inspired prototype, not a complete recreation of the original game.
- Graphics are drawn shapes rather than original game artwork.
- Some advanced plant and zombie behaviors are simplified.
- The Mini-games and Options menu entries currently display placeholder messages.
- Progress is stored in the current browser's local storage and is not synchronised between devices.
- There is no package manager, automated test suite, or build pipeline.

## License and trademarks

Licensed under the [MIT License](LICENSE).

Plants vs. Zombies and related names and characters are the property of their respective owners. This independent fan project is not affiliated with or endorsed by EA or PopCap.

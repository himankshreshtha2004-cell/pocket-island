# Pocket Island — Your World, Your Way

A cozy 3D sandbox game for the browser. You get a small tropical island and can build, decorate, paint and landscape it however you like. Everything is unlocked from the start: there's no currency, no levels and no waiting.

The whole game is one `index.html` file built with [Three.js](https://threejs.org). It needs no install, no server code and no image files: every model, texture and sound is generated in code.

## Play it

- **Locally:** open `index.html` in Chrome, Edge, Firefox or Safari. An internet connection is needed the first time, so the Three.js library and the font can load from their CDNs.
- **On GitHub Pages:**
  1. Push this repo.
  2. Go to **Settings → Pages**, choose **Deploy from a branch**, then pick `main` / root.
  3. The game will be live at `https://<your-username>.github.io/<repo-name>/`.

## What you can do

- **Build:**
  - An expandable cottage of up to 6 × 5 rooms. You can knock down or rebuild single walls between rooms.
  - Eight other house styles, a shed and a barn, plus bridges, fences, a jetty, a lighthouse, a gazebo and paths.
- **Go inside:** the roof lifts off for dollhouse-style decorating, and there's an eye-level view.
- **Decorate:** over 150 objects, including furniture for every room, outdoor and play items, plants, vehicles, 38 animal breeds and 10 people.
- **Paint:** every part of every object can be painted, with 40 colours, a custom picker, 8 finishes and 7 patterns. Each room gets its own wall and floor colour.
- **Terrain:** paint grass, sand, stone, paths and decking; dig ponds; raise hills. Raising the sea grows the island.
- **Living world:**
  - Animals wander, swim and fly, and people sit, sleep, read, fish and ride bikes.
  - Weeds and saplings sprout over time.
  - Weather changes on its own, including snow that settles and melts.
  - There are day and night with glowing windows.
- **No mess:** objects snap to walls and can't overlap or pass through each other. Undo/redo covers up to 80 steps.
- **Saving:**
  - Autosave to the browser, with 3 island slots.
  - JSON export/import by copy and paste.
  - Screenshot mode.

## Controls

| Action | Mouse | Touch |
|---|---|---|
| Rotate view | Drag empty space | One-finger drag |
| Slide view | Right-drag | Two-finger drag |
| Zoom | Scroll wheel | Pinch |
| Select / pick a part | Click | Tap |
| Move an object | Select it, then drag it | Select, then drag |
| Go inside a house | Double-click it | Select it, then tap the door button |

Keys: **R** rotate · **Delete** remove · **Ctrl+D** duplicate · **Ctrl+Z / Ctrl+Y** undo/redo · **arrows / Q / E** turn · **G** grid snap · **Esc** cancel.

## Project layout

```
index.html        The built game. This is the only file needed to play.
src/
  shell.html      Page markup, styles and icons
  1_core.js       Renderer, lights, sky, materials, procedural textures, snow shader
  2_terrain.js    Island terrain, ocean shader, starter island generator
  3_assets.js     Object catalogue (furniture, outdoor, plants, vehicles)
  4_buildings.js  Houses and the expandable cottage
  5_creatures.js  Animal breeds and people
  6_world.js      Environment, weather, saving, history, creature behaviour
  6b_collide.js   Collision, wall snapping and alignment
  6c_wild.js      Wild growth (weeds, stones, saplings)
  7_ui.js         Camera, input, panels and tools
  8_audio.js      Synthesized music, ambience and sound effects
  9_main.js       Main loop and start-up
tools/build.sh    Joins src/ into index.html
```

If you edit anything in `src/`, rebuild with:

```bash
./tools/build.sh
```

On Windows, run it from Git Bash or WSL.

## Notes

- Islands are saved in your browser's local storage. Clearing site data removes them, so use **Settings → Export** to keep a copy.
- Three.js is loaded from `cdn.jsdelivr.net` (version 0.170.0) and the Nunito font from Google Fonts.

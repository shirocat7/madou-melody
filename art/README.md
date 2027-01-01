# Pixel art

| Path | What it is |
|---|---|
| `src/*.aseprite` | The art. Open and edit these in Aseprite |
| `spec.json` | Palette, canvas sizes, pivots, hitboxes and the animation tags each sprite needs |
| `palette.gpl` | The palette, to load in Aseprite |
| `preview.html` | Open in a browser to play every animation with its hitbox |
| `out/` | The packed sheet. Generated, do not edit |

## Editing a sprite

Needs [Node.js](https://nodejs.org) 22.2 or newer. There is nothing to install with npm.

1. Run `npm run art:watch` in the repo folder.
2. Edit a file from `art/src` in Aseprite and save it.
3. Refresh `index.html` or `art/preview.html`.

`npm run art` builds once. `npm run art:check` only checks. A wrong canvas size, a missing tag, or an off-palette or see-through pixel stops the build and says where it is. `node tools/build.mjs --snap` moves stray colours to the nearest palette colour in the build and leaves the source file alone.

## Rules

- One art pixel is one game pixel. The view is 640x360, tiles are 20x20, and her hitbox is 12x28.
- Characters face right. The game flips them.
- Keep tag names, frame counts and the ground line (pivot) as in `spec.json`. To change a frame count, change it there too.
- Costumes share the group `girl` and should use the same tags and poses, so a mid-animation swap lines up.
- The long hair tails are drawn by the game, because they swing with her movement.

## Scripts that draw

`npm run art:draw` regenerates the first-pass sprites from `tools/draw`. It skips any file edited by hand since then; `--force` on a single script replaces it.

## Adding a costume

Save `valkyrie.aseprite` or `maiden.aseprite` in `src` and add it to `spec.json`. The game uses it as soon as it is built; until then that costume keeps its vector drawing. The sword swing and shield poses still need to be connected in `girlFrame` in `index.html`.

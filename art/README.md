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
- `heroine` is the school uniform she starts and respawns in. The game also uses it for any costume without its own sprite, with the ribbon in the costume colour.
- `ninja`, `valkyrie` and `maiden` share the group `girl`, the same basic tags and the same poses, so a mid-animation swap lines up.
- `shield` has the same tags and frame counts as `maiden` and is drawn on top of her. The game recolours it gold for a parry and grey when it can only block, and hides it while broken. Change a frame count in one and change it in the other.

## White glow on her clothes

Her clothes glow white when she swaps costume or holds the wand. The build works out which pixels are clothes: everything except the layers in `skipLayers` (outline, braid, sword, wand) and the skin, hair and eye colours in `notCloth` in `spec.json`. Keep those layer names when you edit a costume.

## Costume moves

| Tag | Used for |
|---|---|
| `wand`, `wandAir` | School uniform: wand held up. Her clothes glow white while it is held |
| `throw`, `throwAir`, `slide` | Ninja: star throw, wall slide |
| `swing`, `swingAir` | Valkyrie: frames follow the swing's own timer, so their lengths should still add up to 0.5 s. It can hit from 0.10 to 0.23 s |
| `guard`, `guardRun`, `guardAir`, `parry`, `break` | Iron Maiden: shield up, parry, shield breaking |

## Ground tiles

The game builds ground from layers: `soil` (or `deep` two tiles in from any opening, with `join` and `nub` where the two meet), then `left`, `right` and `bottom` where a side is open, then `grass` with `endL` and `endR` at the ends. `tuft` is drawn one tile above the grass. Each tag's frames are random variants. `ledge` is the drop-through platform: middle, left end, right end, single.

## City background

`sky` and the three `city` skylines repeat sideways (every 320 and 640 px), so their left and right edges must match. Each skyline scrolls at its own speed, and the game fills below it with its wall colour. Keep them dark, still and without outlines or bright lights, so the heroine and enemies stand out.

`gem` is the pickup, `lamp` is the checkpoint (`off`, then `on` once reached) and `goal` is the exit.

The second frame of each skyline is the same city with some neon and beacons dimmed.

## Enemies

`crow`, `turret`, `brute` and `mute` face right. The code still calls the crow `bell` and the turret `horn`. The turret's `charge` frames cover the last 0.5 s before a shot. The brute's `wind` covers the 0.55 s before his hammer lands and `slam` starts as it does, so keep those lengths if you redraw them.

The game adds a thin pale edge around the heroine and enemies so their dark outlines show up at night. Do not draw it into the sprites.

## Effects and on-screen display

`slash` is centred on the swing and plays over 0.24 s. `impact`, `ninjaStar`, `heart`, `hudGem`, `pip` (shield hits left) and `slot` (costume buttons, in the order Ninja, Valkyrie, Iron Maiden) are also sprites. Sparks, rings, the parry timer and the 5x7 text font are drawn in code on the same pixel grid.

## Still placeholders

The Mute, spikes, crystal and gate are early art. The title, menu buttons and everything below the game are normal web page text.

## Scripts that draw

`npm run art:draw` regenerates the Mute, the tiles and the city from `tools/draw`. It skips any file edited by hand since then. The heroine and her costumes have no script here; edit them in Aseprite.

# Madou Melody: game summary

As of 1 January 2027, on `main` in [shirocat7/madou-melody](https://github.com/shirocat7/madou-melody), after the pixel art update.

## What it is

A fast 2D action platformer about a magical girl who swaps between three costumes mid-jump and mid-fight. Each costume has one passive and one action, so the skill is in wearing the right one at the right moment. The current build has the tutorial, which is the 40th battle as one long level, and the three levels of Act 1, and runs in the browser from a single file, `index.html`.


## Act 1, new version

On the `act-1-redesign` branch, built scene by scene from the author's sketches. Level id `not-again`. Melody has lost Valkyrie and Iron Maiden, so only Ninja can be worn. So far: her apartment, the elevator ride and the power cut, the climb up the shaft past five dark rooms and two timed sparking cables, and the rooftops, joined by a thick electric cable that turns on and off until its power box is switched off.

There are no lamps. Her bed is the only checkpoint: out of hearts, she wakes up there, and everything opened or found stays so. A fall costs one heart and puts her back on the last roof she stood on. The heart behind crystal on the ground floor is for later, once Valkyrie is back.

Past the third roof the level goes on: down through a building site, into an underground station, and back up a vent to the elevator she left from. That opens the way over the rooftops to the end.

- **Ninja Hook:** a hurt girl in the station gives it with her star. The gap before the last tower needs it.
- **Pom:** the old team's mascot, on the third roof, sells five upgrades for gems (`PERKS` in the code). Two can be worn at a time, three with the hidden charm slot. All five cost more than the 20 gems in the level.
- **Minimap:** always on screen in the top right, also in the connected city. M opens the full map.

## Test: the connected city

An experiment that joins Act 1's three levels into one looping map (level id `city`, built from their own data). Open it from Levels, or with `#city` at the end of the address.

- **Ninja Hook**: found deep in the hideout. As Ninja, a second jump press in the air pulls Melody to a ring nearby and throws her up off it. No other costume can use it.
- **Only reachable with it**: the way back under the school, a hatch up to the rooftops, three extra hearts, and the tower where the test ends.
- **Lamps** save in any order and refill health. Cleared rooms, broken crystal and found items stay that way.
- **Map**: M, the Back button on a gamepad, or the Map button under the game.

## Core rules

- **Swapping only swaps.** It is instant, has no cooldown and never triggers an action. A held or waiting action press does not carry into the new costume.
- **One separate action button** does whatever the current costume does.
- **Speed carries through a swap.** Ninja's extra speed fades gradually in the air after changing costume.
- **Passives count at the moment of impact.** A star thrown as Ninja does 50% more damage if she is Valkyrie when it lands.

## Costumes

| Costume | Role | Passive | Action |
|---|---|---|---|
| Ninja | Speed | Runs 35% faster; wall slide and wall jump | Ninja star: flies straight ahead, 1 damage |
| Valkyrie | Attack | 50% more damage | Greatsword: one slow, wide swing, 3 damage with the passive; the only thing that breaks crystal |
| Iron Maiden | Defense | Takes half damage | Shield: hold to block from the front and to pass through energy beams; raise it within 0.16 s of impact to parry |

She starts the level, and every respawn, in her **school uniform**, with normal speed and damage. Hold action and she stands still, raises a wand while her uniform glows white; let go and she becomes a random costume. Getting hit or pausing cancels it. A costume key still picks a costume directly, and next costume goes to Ninja first. She cannot swap back to the uniform.

Health is five hearts: a normal hit costs one heart, or half a heart as Iron Maiden. Spikes and falls send her back to the checkpoint in any costume.

## Shield and parry

- **Parry:** reflects shots, staggers enemies and refills the shield. The next star or greatsword hit within 1.6 seconds does double damage. Iron Maiden cannot attack, so using the bonus means swapping.
- **Missed parry:** she cannot parry again until 0.32 seconds after the window closes. Raising the shield again too early only blocks, and restarts that wait.
- **Blocking:** the shield takes three hits, and the Brute's hammer counts as two. It recovers while lowered. When it breaks, it is gone for 2.2 seconds.
- **Limits:** it covers only the front, and she moves at half speed with it raised, in the air too. Speed carried from Ninja still fades gradually.
- **Signals:** the shield is gold while a parry is possible and grey when it can only block. Small shields above her head show the hits left, and a gold ring shows the time left on the bonus hit.

## Default controls

| Input | WASD layout | Arrow layout | Gamepad |
|---|---|---|---|
| Move | A / D | ← / → | Stick or D-pad |
| Jump | Space | Z | A |
| Action | J | X | X |
| Next costume | K | C | B |
| Ninja / Valkyrie / Iron Maiden | U / I / O | A / S / D | LB / Y / RB |

Down plus jump drops through thin platforms. Keys can be remapped, and touch controls appear on touch screens.

Every hit shows a damage number: white on enemies, gold for the stronger hit after a parry, red on Melody. 20 is one heart.

## Enemies

| Enemy | Health | Behaviour |
|---|---|---|
| Mute | 3 | Patrols the ground; hurts on contact |
| Crow | 1 | Hovers in jump paths; returns after about 6 seconds |
| Turret | 4 | Fires shots that can be parried back |
| Snatcher | 2 | Hangs from the ceiling and drops on whoever is below; the shield does not cover above. Act 1 |
| Warden | 6 | Its shield stops everything from the front: parry its shove, or jump over and hit its back. Act 1 |
| Wall Crawler | 2 | Goes up and down a wall, so the wall is not always safe. New Act 1 |
| Shade | 2 | Stands still and blocks while Melody faces it, comes when she looks away, and can be hit just after she turns back. New Act 1 |
| Thread Puppet | 3 | Hangs on a red thread and swings at her. A star through the thread drops it. New Act 1 |
| Brute (boss) | 18 | Armoured until its hammer swing is parried, then open for 1.5 seconds; beating it opens the gate to the goal. Only in the hidden prototype level for now |
| Android (boss) | 80 | The tutorial's boss. Hovers in phase 1, fights on the ground in phase 2 |

## Tutorial: The 40th Battle

One long level, **Wake Up**. After an opening scene, Yoru guides Melody while she remembers Ninja, Valkyrie and Iron Maiden one at a time. It ends with a fight against the android in two phases, a run to get it out of the city before it explodes, and a closing scene. She wears only the costumes she has remembered, and always comes back as Ninja once she knows it.

All dialogue, portraits, Yoru, the android and the closing scene are placeholders. The android's numbers are together in `DR` in `index.html`.

**Debug** on the title and pause screens skips to the boss, its second phase or the ending. Those runs do not save a time.

## Act 1: The Bait

| Level | What it is about |
|---|---|
| 1. After Hours | Melody's school: Snatchers in low corridors and on a stairwell |
| 2. Red Thread | Rooftops: Xiao Xiao's blood bridges, which fade behind Melody, with slower low routes |
| 3. Unread | The group's empty hideout: Wardens, and the chat messages Melody muted. Ends in an empty arena kept for the Collector |

Xiao Xiao appears as a dark red silhouette ahead of Melody. Captions never stop play. There are no gameplay tips after the tutorial, so players work things out themselves.

Every level is open from the start, from **Levels** on the title and pause screens. The game keeps the best time and most gems for each level, and tracks the longest hit chain and falls in each run.

Levels are data in `LEVELS` in `index.html`; the comment above it explains the format. The first test level is kept there as `prototype`, out of the menu. Add `#prototype` to the address to open it.

`node tools/solve.mjs <level id> --map` prints a level's map and looks for a run that clears it without being hit, in the game's real rules. It needs only Node.

## Look and sound

- **Style:** pixel art at 640x360, with dark outlines, chunky shapes and few colours. No music theme in the visuals.
- **Heroine:** messy dark hair with a curl on top, a long braid, violet eyes, and about 42 px tall. She wears a plain school sailor uniform until she transforms.
- **Costumes:** Ninja has a teal tunic, mask, headband and long red scarf. Valkyrie has gold armour, a crimson skirt, wings and a greatsword. Iron Maiden has full steel plate, a plumed knight's helmet and a shield.
- **World:** grassy earth and wooden ledges in front of a dark city at night. Checkpoints are street lamps, pickups are gems, and the goal is a glowing archway. The background stays dark and quiet, because bright lights were too distracting.
- **Enemies:** the Crow was the Bell and the Turret was the Horn in earlier versions. The code still uses the old names.
- **Swapping:** her clothes glow solid white for a moment, then show the new costume. Her face, hair and weapons do not change colour.
- **Sound:** each costume has its own music layer, which changes on swap. In the school uniform only the base music plays.

Each costume keeps its colour: teal, crimson and steel blue.

## Changing the art

Sprites are Aseprite files in `art/src`. Edit one, run `npm run art`, and the game file is updated. `art/README.md` has the rules and the full list.

## Status

- **Checked for the tutorial:** scripted runs clear every section, and a scripted player beats the android in most fights. The author has playtested most of it by hand.
- **Checked for Act 1:** a scripted run clears each level without being hit, also in the running game, and each can be cleared without Ninja. Nobody has played them by hand.
- **Act 1 still to do:** the Collector, and real art for the Snatcher, Warden, Xiao Xiao, blood bridges and buildings, which are placeholders drawn in code.
- **Art still to do:** the Mute, spikes, crystal and gate are early art. The train carriages are drawn in code, not in Aseprite. The title, menu buttons and the page below the game are still normal web page text.
- **Checked since the art update:** each costume move, enemy and effect in the running game, the school uniform and wand, and the win screen. The only rule added since then is the school uniform.
- **Checked with scripted runs before the art update:** a full start-to-finish run, costume rules, gaps, climbs, the crow pit, beams, the boss, and the parry against mashing and constant blocking.
- **Not checked yet:** a full start-to-finish playthrough by a person, how the new parry feels, and gamepad and touch controls.
- **Removed in the redesign:** dash, double jump, three-hit combo and downward bounce.
- **Known issue:** swapping cancels the greatsword's recovery, which allows much faster swings.
- **To tune by feel:** Ninja speed, the parry window, parry recovery and the parry bonus hit have live sliders under the game, alongside the movement values.

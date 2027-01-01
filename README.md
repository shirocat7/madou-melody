# Madou Melody: game summary

As of 1 January 2027, on `main` in [shirocat7/madou-melody](https://github.com/shirocat7/madou-melody), after the pixel art update.

## What it is

A fast 2D action platformer about a magical girl who swaps between three costumes mid-jump and mid-fight. Each costume has one passive and one action, so the skill is in wearing the right one at the right moment. The current build is a playable one-level prototype that runs in the browser from a single file, `index.html`.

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

## Enemies

| Enemy | Health | Behaviour |
|---|---|---|
| Mute | 3 | Patrols the ground; hurts on contact |
| Crow | 1 | Hovers in jump paths; returns after about 6 seconds |
| Turret | 4 | Fires shots that can be parried back |
| Brute (boss) | 18 | Armoured until its hammer swing is parried, then open for 1.5 seconds; beating it opens the gate to the goal |

## Level flow

1. Basic movement and jumping
2. A long gap that needs Ninja's speed, then a wall-jump shaft
3. Mutes and a crystal wall for Valkyrie
4. A pit with crows to clear using stars
5. A turret to parry and beams to walk through as Iron Maiden
6. Beam gaps: jump as Ninja, swap, then shield in mid-air
7. A climb that mixes wall jumps with breaking crystal
8. The Brute, then the goal

There are 31 gems to collect. The game tracks time, longest hit chain and falls.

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

- **Art still to do:** the Mute, spikes, crystal and gate are early art. The title, menu buttons and the page below the game are still normal web page text.
- **Checked since the art update:** each costume move, enemy and effect in the running game, the school uniform and wand, and the win screen. The only rule added since then is the school uniform.
- **Checked with scripted runs before the art update:** a full start-to-finish run, costume rules, gaps, climbs, the crow pit, beams, the boss, and the parry against mashing and constant blocking.
- **Not checked yet:** a full start-to-finish playthrough by a person, how the new parry feels, and gamepad and touch controls.
- **Removed in the redesign:** dash, double jump, three-hit combo and downward bounce.
- **Known issue:** swapping cancels the greatsword's recovery, which allows much faster swings.
- **To tune by feel:** Ninja speed, the parry window, parry recovery and the parry bonus hit have live sliders under the game, alongside the movement values.

# Legends Strike

A complete, playable browser hero shooter with 5v5 and 3v3 squad battles. Built as an original game with no copyrighted assets — everything is procedural HTML, CSS, Canvas, and Web Audio.

## Play

The project is a static site. Run it with the repository's normal start command:

```bash
./start.sh
```

Then open `http://localhost:3000` (or the configured preview URL).

## Modes

- **Tactical 5v5** — full squads, 6s respawns, first squad to 20 eliminations (or highest score when the 5:00 clock expires).
- **Skirmish 3v3** — smaller squads, 4s respawns, first to 15 eliminations (or highest score when the 3:30 clock expires).

Bots push three lanes and converge on the central sector, using their full kit as the fight develops.

## Features

- 10 original operators with unique roles, health, armor, movement speed, passives, and four abilities each
- Mouse-aim shooting with per-weapon damage, fire rate, spread, range, magazine, reload, handling, and recoil
- **Gunsmith** with six weapon classes and 5 attachment slots (optic, barrel, magazine, grip, muzzle) that visibly retune stats and the live weapon preview
- Frag, flash, smoke, and shock grenades with distinct tactical effects
- Three-lane AI battles with grid pathfinding around cover, target selection, strafing, abilities, grenades, retreating, and respawns
- Procedural arena, operator artwork, weapon renders, particles, screen shake, and synthesized gunfire/impact audio
- Live HUD, minimap, kill feed, objective strip, Tab scoreboard, pause menu, settings, and post-match results
- Mobile layout with a virtual joystick, FIRE button, ability bar, grenade, reload, scoreboard, pause, a 5V5/3V3 mode switch, and Gunsmith access
- Loadout and settings persist locally between sessions

## Controls

| Action | Desktop | Mobile |
| --- | --- | --- |
| Move | WASD / arrow keys | Drag joystick |
| Aim | Mouse | Auto-aims nearest enemy |
| Fire | Hold left mouse | Hold FIRE |
| Abilities | Q / E / F / X | Skill buttons |
| Reload | R | Reload button |
| Grenade | G | Grenade button |
| Gunsmith | B | Loadout button |
| Scoreboard | Tab | ☰ |
| Pause | Esc | Ⅱ |

Eliminate the enemy squad to score. The first squad to the mode's elimination target wins; if time runs out, the squad with the higher score takes the sector.

> All operator names, weapons, maps, art, and code are original.

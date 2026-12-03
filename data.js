'use strict';

/* ============================================================
   LEGENDS STRIKE — content data
   ============================================================ */

const HEROES = [
  {
    id: 'shade', name: 'SHADE', title: 'THE VEILED BLADE', role: 'Assassin', difficulty: 3,
    color: '#68e6cf', accent: '#166f61', skin: '#d9b79c', hair: '#d9f7ee', weapon: 'smg', look: 'hood',
    lore: 'A ghost with a suppressed SMG and a knife for the last ten meters. Shade starts every fight from the angle you forgot to check.',
    stats: { damage: 8, defense: 3, mobility: 10, handling: 8 },
    passive: { name: 'GHOST PROTOCOL', desc: '12% tighter spread and 5% faster reload.' },
    grenade: 'smoke', preferredGun: 'smg',
    base: { hp: 600, armor: 12, speed: 310 },
    shooter: { damage: 1.04, fireRate: 1.04, reload: .95, spread: .88, recoil: .88, move: 1.03, ability: .95, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Splinter Volley', icon: '✦', desc: 'Fire a close-range fan of shrapnel that shreds anything in front of you.', kind: 'cone', cd: 6, range: 290, angle: .95, damage: 88, color: '#79ffe2' },
      { key: 'E', name: 'Shadow Step', icon: '➤', desc: 'Dash through danger and leave a trail of smoke behind you.', kind: 'dash', cd: 9, range: 330, damage: 52, color: '#4de0c5' },
      { key: 'F', name: 'Veil of Night', icon: '◈', desc: 'Cloak in a shimmering shield and gain a burst of movement speed.', kind: 'buff', cd: 14, shield: 90, speed: 1.35, duration: 2.5, color: '#9dffe9' },
      { key: 'X', name: 'Death Mark', icon: '✹', desc: 'Blink to the lowest-health enemy in range and execute them.', kind: 'execute', cd: 38, range: 480, damage: 165, executeBonus: .25, color: '#ff8e9f' }
    ]
  },
  {
    id: 'lyra', name: 'LYRA', title: 'THE HAWKEYE', role: 'Marksman', difficulty: 2,
    color: '#ffd277', accent: '#9e6b22', skin: '#e9c6a6', hair: '#f6df9b', weapon: 'sniper', look: 'ponytail',
    lore: 'The last round always finds its mark. Lyra turns distance into a weapon and never takes a fight she cannot see.',
    stats: { damage: 9, defense: 3, mobility: 8, handling: 9 },
    passive: { name: 'DEADEYE', desc: '20% tighter spread and 20% faster recoil recovery.' },
    grenade: 'flash', preferredGun: 'sniper',
    base: { hp: 560, armor: 10, speed: 292 },
    shooter: { damage: 1.02, fireRate: .98, reload: 1, spread: .8, recoil: .8, move: 1, ability: 1, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Rail Shot', icon: '➤', desc: 'Fire a piercing rail slug that punches through the first target.', kind: 'projectile', cd: 7, range: 1000, speed: 2600, radius: 12, damage: 125, pierce: true, color: '#ffe09a' },
      { key: 'E', name: 'Snare Mine', icon: '✧', desc: 'Place a hidden mine that roots and marks the first enemy to step on it.', kind: 'trap', cd: 11, range: 450, radius: 72, damage: 55, root: 1.25, color: '#e8b95f' },
      { key: 'F', name: 'Combat Roll', icon: '◈', desc: 'Roll away from danger and gain a burst of fire rate.', kind: 'blink', cd: 10, range: 280, backwards: true, buffAs: 1.45, duration: 3, color: '#ffe8ac' },
      { key: 'X', name: 'Deadeye', icon: '✹', desc: 'Charge a devastating shot that pierces every enemy in a line.', kind: 'projectile', cd: 34, range: 1600, speed: 3600, radius: 14, damage: 235, pierce: true, color: '#fff1bd' }
    ]
  },
  {
    id: 'nyx', name: 'NYX', title: 'THE STARWEAVER', role: 'Mage', difficulty: 3,
    color: '#b99bff', accent: '#5b39b8', skin: '#cbb5e8', hair: '#e4d7ff', weapon: 'rifle', look: 'hood',
    lore: 'A combat technomancer who weaponizes hard light. Every shot is a calculation and every calculation ends in fire.',
    stats: { damage: 9, defense: 3, mobility: 7, handling: 8 },
    passive: { name: 'OVERCLOCK', desc: 'Tactical abilities recharge 15% faster.' },
    grenade: 'frag', preferredGun: 'ar',
    base: { hp: 580, armor: 12, speed: 285 },
    shooter: { damage: .95, fireRate: 1, reload: .9, spread: 1, recoil: 1.05, move: 1, ability: .85, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Plasma Bolt', icon: '✦', desc: 'Launch a plasma orb that bursts on impact.', kind: 'projectile', cd: 5, range: 700, speed: 1500, radius: 12, damage: 95, splash: 46, color: '#c9b1ff' },
      { key: 'E', name: 'Cryo Field', icon: '❖', desc: 'Freeze a target area, damaging and slowing everyone inside.', kind: 'aoe', cd: 9, range: 520, radius: 142, damage: 72, slow: .45, slowDur: 2, color: '#89c7ff' },
      { key: 'F', name: 'Phase Dash', icon: '◈', desc: 'Blink forward and deploy a small hard-light shield.', kind: 'blink', cd: 12, range: 330, shield: 60, color: '#d8c6ff' },
      { key: 'X', name: 'Orbital Strike', icon: '☄', desc: 'Call a precision strike onto a target area after a short delay.', kind: 'meteor', cd: 40, range: 720, radius: 190, damage: 220, delay: 1.1, color: '#ff9e7a' }
    ]
  },
  {
    id: 'rook', name: 'ROOK', title: 'THE IRON WALL', role: 'Tank', difficulty: 1,
    color: '#e0a45f', accent: '#7a4d1f', skin: '#c99269', hair: '#2e2119', weapon: 'lmg', look: 'horned',
    lore: 'The line holds where Rook stands. He carries the heavy gun so his squad does not have to.',
    stats: { damage: 6, defense: 10, mobility: 5, handling: 5 },
    passive: { name: 'IRON HIDE', desc: 'Takes 15% less damage from all sources.' },
    grenade: 'frag', preferredGun: 'lmg',
    base: { hp: 900, armor: 30, speed: 255 },
    shooter: { damage: .85, fireRate: .85, reload: 1.15, spread: 1.15, recoil: 1.2, move: .97, ability: 1, dmgTaken: .85, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Shock Slam', icon: '✹', desc: 'Slam the ground, damaging and slowing all nearby enemies.', kind: 'selfAoe', cd: 7, radius: 160, damage: 78, slow: .4, slowDur: 1.5, color: '#ffc477' },
      { key: 'E', name: 'Iron Charge', icon: '➤', desc: 'Charge forward and stun the first enemy in your path.', kind: 'dash', cd: 10, range: 380, damage: 68, stun: .7, color: '#e3a860' },
      { key: 'F', name: 'Bulwark', icon: '◈', desc: 'Deploy a heavy shield that absorbs incoming damage.', kind: 'buff', cd: 14, shield: 185, duration: 3.5, color: '#ffd79b' },
      { key: 'X', name: 'Seismic Hammer', icon: '☄', desc: 'Unleash a shockwave that stuns and damages every enemy around you.', kind: 'selfAoe', cd: 42, radius: 300, damage: 145, stun: 1.2, color: '#ffb45d' }
    ]
  },
  {
    id: 'kael', name: 'KAEL', title: 'THE CRIMSON BLADE', role: 'Fighter', difficulty: 2,
    color: '#ff7e6d', accent: '#a52f2d', skin: '#e0b091', hair: '#3b1c1b', weapon: 'shotgun', look: 'hair',
    lore: 'A close-quarters breacher who treats every doorway like a personal invitation. His shotgun does the talking.',
    stats: { damage: 8, defense: 7, mobility: 7, handling: 6 },
    passive: { name: 'BLOODRUSH', desc: 'Reloads 20% faster below 35% health.' },
    grenade: 'incendiary', preferredGun: 'shotgun',
    base: { hp: 760, armor: 20, speed: 282 },
    shooter: { damage: 1.05, fireRate: .95, reload: .9, spread: 1.05, recoil: 1, move: 1, ability: 1, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Scatterblast', icon: '✦', desc: 'Blast a wide cone of pellets and shrapnel in front of you.', kind: 'cone', cd: 6, range: 270, angle: 1.2, damage: 82, color: '#ff8b74' },
      { key: 'E', name: 'Breach Rush', icon: '➤', desc: 'Rush forward and strike the first enemy in your path.', kind: 'dash', cd: 8, range: 340, damage: 58, color: '#ff6d5c' },
      { key: 'F', name: 'Battle Roar', icon: '◈', desc: 'Gain a shield, movement speed, and a short fire-rate boost.', kind: 'buff', cd: 15, shield: 100, speed: 1.12, buffAs: 1.25, duration: 4, color: '#ffb7a1' },
      { key: 'X', name: 'Blade Cyclone', icon: '✹', desc: 'Become a storm of steel, damaging nearby enemies repeatedly.', kind: 'cyclone', cd: 40, radius: 190, damage: 52, pulses: 5, duration: 2.5, color: '#ff725d' }
    ]
  },
  {
    id: 'aria', name: 'ARIA', title: 'THE DAWNKEEPER', role: 'Support', difficulty: 2,
    color: '#ffa7cf', accent: '#b64c85', skin: '#f0cfc3', hair: '#ffe4f1', weapon: 'smg', look: 'halo',
    lore: 'A field medic with a submachine gun and a stubborn refusal to lose anyone. Her squad fights longer when she is close.',
    stats: { damage: 4, defense: 6, mobility: 7, handling: 7 },
    passive: { name: 'FIELD MEDIC', desc: 'All healing you provide is increased by 25%.' },
    grenade: 'smoke', preferredGun: 'smg',
    base: { hp: 640, armor: 15, speed: 290 },
    shooter: { damage: .9, fireRate: .95, reload: .92, spread: 1, recoil: .95, move: 1, ability: 1, dmgTaken: 1, heal: 1.25 },
    abilities: [
      { key: 'Q', name: 'Nanite Burst', icon: '✦', desc: 'Release healing nanites and sear nearby enemies.', kind: 'healBurst', cd: 7, range: 400, radius: 170, heal: 80, damage: 38, color: '#ffc2de' },
      { key: 'E', name: 'Radiant Orb', icon: '❖', desc: 'Send a hard-light orb that stuns the first enemy struck.', kind: 'projectile', cd: 10, range: 650, speed: 1100, radius: 14, damage: 46, stun: 1, color: '#ffd2e7' },
      { key: 'F', name: 'Aegis', icon: '◈', desc: 'Shield yourself and a nearby ally while granting movement speed.', kind: 'allyShield', cd: 14, range: 400, shield: 110, speed: 1.16, duration: 3, color: '#ffe0ef' },
      { key: 'X', name: 'Sanctuary', icon: '✹', desc: 'Consecrate the ground, healing and speeding up allies inside.', kind: 'sanctuary', cd: 45, range: 480, radius: 205, heal: 170, duration: 4, color: '#ffd6e8' }
    ]
  },
  {
    id: 'brutus', name: 'BRUTUS', title: 'THE UNBROKEN', role: 'Fighter', difficulty: 2,
    color: '#f2a04c', accent: '#7b3f17', skin: '#b97a4f', hair: '#23160f', weapon: 'lmg', look: 'horned',
    lore: 'The arena has broken a thousand champions. Brutus has broken the arena, and he brought a belt-fed gun to prove it.',
    stats: { damage: 7, defense: 8, mobility: 6, handling: 4 },
    passive: { name: 'UNBROKEN', desc: '+15% maximum health.' },
    grenade: 'frag', preferredGun: 'lmg',
    base: { hp: 840, armor: 24, speed: 270 },
    shooter: { damage: 1, fireRate: .9, reload: 1.05, spread: 1.1, recoil: 1.1, move: .98, ability: 1, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Fissure', icon: '✦', desc: 'Smash a fissure forward that damages and slows enemies.', kind: 'line', cd: 7, range: 400, width: 80, damage: 78, slow: .35, slowDur: 1.5, color: '#ffb95f' },
      { key: 'E', name: 'Savage Leap', icon: '➤', desc: 'Leap to a target area, damaging and stunning enemies on landing.', kind: 'leap', cd: 11, range: 400, radius: 128, damage: 72, stun: .7, color: '#ffa33d' },
      { key: 'F', name: 'Thick Hide', icon: '◈', desc: 'Harden your hide, gaining a shield and damage reduction.', kind: 'buff', cd: 15, shield: 165, duration: 3.5, color: '#ffd08b' },
      { key: 'X', name: 'Berserk', icon: '✹', desc: 'Enter a frenzy, gaining attack speed and movement speed.', kind: 'buff', cd: 42, speed: 1.3, buffAs: 1.3, duration: 6, color: '#ff8f36' }
    ]
  },
  {
    id: 'selene', name: 'SELENE', title: 'THE MOONWARDEN', role: 'Mage', difficulty: 3,
    color: '#8fc4ff', accent: '#3a64a7', skin: '#d8dff2', hair: '#e9f3ff', weapon: 'sniper', look: 'crown',
    lore: 'A silent overwatch who turns moonlight into a targeting laser. Selene never misses twice.',
    stats: { damage: 9, defense: 4, mobility: 6, handling: 8 },
    passive: { name: 'MOONLIT', desc: '8% faster movement speed.' },
    grenade: 'flash', preferredGun: 'sniper',
    base: { hp: 570, armor: 11, speed: 300 },
    shooter: { damage: .92, fireRate: 1, reload: .9, spread: .85, recoil: .85, move: 1.08, ability: 1, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Moonlance', icon: '✦', desc: 'Fire a crescent of lunar energy that pierces enemies.', kind: 'projectile', cd: 6, range: 800, speed: 1800, radius: 13, damage: 92, pierce: true, color: '#b8dbff' },
      { key: 'E', name: 'Eclipse', icon: '❖', desc: 'Darken a target area, damaging and slowing all inside.', kind: 'aoe', cd: 10, range: 540, radius: 150, damage: 78, slow: .4, slowDur: 2.2, color: '#7eabff' },
      { key: 'F', name: 'Moonstep', icon: '◈', desc: 'Blink a short distance, leaving a damaging moon trail.', kind: 'blink', cd: 12, range: 310, damage: 38, color: '#cfe6ff' },
      { key: 'X', name: 'Falling Star', icon: '☄', desc: 'Summon a falling star that detonates after a delay.', kind: 'meteor', cd: 38, range: 680, radius: 200, damage: 208, delay: 1, color: '#d8e9ff' }
    ]
  },
  {
    id: 'flint', name: 'FLINT', title: 'THE POWDER KING', role: 'Marksman', difficulty: 2,
    color: '#ffcf6e', accent: '#8b5a16', skin: '#c78f63', hair: '#3a2414', weapon: 'pistol', look: 'hat',
    lore: 'One spark is all it takes. Flint brings enough for everyone, and his hands are faster than your excuses.',
    stats: { damage: 9, defense: 3, mobility: 8, handling: 9 },
    passive: { name: 'GUNSLINGER', desc: '12% faster fire rate with every weapon.' },
    grenade: 'incendiary', preferredGun: 'pistol',
    base: { hp: 590, armor: 12, speed: 295 },
    shooter: { damage: 1, fireRate: 1.12, reload: .9, spread: 1.08, recoil: 1.1, move: 1.02, ability: 1, dmgTaken: 1, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Buckshot', icon: '✦', desc: 'Blast a cone of shrapnel in front of you.', kind: 'cone', cd: 6, range: 300, angle: 1.05, damage: 76, color: '#ffe08a' },
      { key: 'E', name: 'Powder Keg', icon: '❖', desc: 'Toss a keg that explodes after a short fuse.', kind: 'meteor', cd: 9, range: 480, radius: 130, damage: 92, delay: .7, color: '#ffb44f' },
      { key: 'F', name: 'Quickdraw', icon: '◈', desc: 'Roll forward and gain a burst of fire rate.', kind: 'dash', cd: 10, range: 280, damage: 28, buffAs: 1.5, duration: 3, color: '#ffe8b5' },
      { key: 'X', name: 'Carpet Bomb', icon: '✹', desc: 'Call down a line of explosions across the battlefield.', kind: 'barrage', cd: 36, range: 850, radius: 112, damage: 68, count: 4, color: '#ff9f3f' }
    ]
  },
  {
    id: 'terra', name: 'TERRA', title: 'THE STONE SENTINEL', role: 'Tank', difficulty: 1,
    color: '#8fe3a9', accent: '#327253', skin: '#b8a387', hair: '#6b7567', weapon: 'lmg', look: 'helm',
    lore: 'Older than the arena walls, Terra waits for those who mistake patience for weakness. The wall always wins.',
    stats: { damage: 5, defense: 10, mobility: 5, handling: 5 },
    passive: { name: 'FORTIFIED', desc: 'Takes 10% less damage and carries extra armor.' },
    grenade: 'frag', preferredGun: 'lmg',
    base: { hp: 920, armor: 32, speed: 250 },
    shooter: { damage: .9, fireRate: .88, reload: 1.1, spread: 1.2, recoil: 1.25, move: .96, ability: 1, dmgTaken: .9, heal: 1 },
    abilities: [
      { key: 'Q', name: 'Stone Fist', icon: '✦', desc: 'Punch the earth, sending a shockwave through nearby enemies.', kind: 'selfAoe', cd: 6, radius: 150, damage: 70, slow: .3, slowDur: 1.4, color: '#a8f0c0' },
      { key: 'E', name: 'Tectonic Shift', icon: '➤', desc: 'Surge forward on a wave of stone, slowing enemies hit.', kind: 'dash', cd: 10, range: 340, damage: 58, slow: .4, slowDur: 1.5, color: '#8fe3a9' },
      { key: 'F', name: 'Granite Skin', icon: '◈', desc: 'Turn your skin to granite, absorbing a huge amount of damage.', kind: 'buff', cd: 16, shield: 205, duration: 4, color: '#b6f2c8' },
      { key: 'X', name: 'Earthshatter', icon: '✹', desc: 'Shatter the ground in a wide area, stunning all enemies hit.', kind: 'selfAoe', cd: 44, radius: 320, damage: 138, stun: 1.3, color: '#8fe3a9' }
    ]
  }
];

const HERO_BY_ID = Object.fromEntries(HEROES.map(h => [h.id, h]));

/* ============================================================
   WEAPONS
   ============================================================ */

const GUNS = [
  {
    id: 'ar', name: 'VANGUARD AR', class: 'ASSAULT RIFLE', short: 'AR', glyph: '▰',
    desc: 'Reliable full-auto rifle with balanced damage, range, and control.',
    damage: 38, rpm: 620, mag: 30, reload: 2.0, spread: 2.1, range: 920, speed: 3000,
    pellets: 1, handling: 6, mobility: 1.00, color: '#ffcf6e'
  },
  {
    id: 'smg', name: 'WHISPER-9', class: 'SUBMACHINE GUN', short: 'SMG', glyph: '▱',
    desc: 'High fire rate and blazing handling. Falls off hard at long range.',
    damage: 25, rpm: 900, mag: 36, reload: 1.7, spread: 3.7, range: 620, speed: 2500,
    pellets: 1, handling: 9, mobility: 1.08, color: '#6be7d3'
  },
  {
    id: 'shotgun', name: 'BREACH-12', class: 'COMBAT SHOTGUN', short: 'SG', glyph: '▰▰',
    desc: 'Eight-pellet breacher. Deletes anyone inside a doorway, useless outside it.',
    damage: 15, rpm: 78, mag: 6, reload: 2.7, spread: 7.2, range: 430, speed: 2100,
    pellets: 8, handling: 4, mobility: 1.02, color: '#ff9c5b'
  },
  {
    id: 'sniper', name: 'LONGBOW X', class: 'BOLT-ACTION SNIPER', short: 'SR', glyph: '—',
    desc: 'One shot, one kill if you can land it. Slow follow-up and punishing reload.',
    damage: 158, rpm: 46, mag: 5, reload: 3.1, spread: .35, range: 1600, speed: 4400,
    pellets: 1, handling: 3, mobility: .92, color: '#9ed2ff'
  },
  {
    id: 'lmg', name: 'BULWARK-60', class: 'LIGHT MACHINE GUN', short: 'LMG', glyph: '▰▰▰',
    desc: 'Belt-fed suppression with a huge magazine and heavy handling.',
    damage: 36, rpm: 720, mag: 70, reload: 4.2, spread: 4.2, range: 1050, speed: 2800,
    pellets: 1, handling: 3, mobility: .86, color: '#ff7f72'
  },
  {
    id: 'pistol', name: 'SIDEWINDER', class: 'TACTICAL PISTOL', short: 'PST', glyph: '▭',
    desc: 'Precise semi-auto sidearm. Rewards trigger discipline and head clicks.',
    damage: 46, rpm: 340, mag: 12, reload: 1.45, spread: 1.7, range: 720, speed: 2700,
    pellets: 1, handling: 9, mobility: 1.12, color: '#e6e9df'
  }
];

const GUN_BY_ID = Object.fromEntries(GUNS.map(g => [g.id, g]));

const ATTACH_SLOTS = [
  {
    id: 'optic', name: 'OPTIC', options: [
      { id: 'iron', name: 'Iron Sights', mods: {}, desc: 'Clean sight picture' },
      { id: 'reflex', name: 'Reflex', mods: { spread: -.12, handling: 1 }, desc: 'Faster target picture' },
      { id: 'holo', name: 'Holo', mods: { spread: -.2, range: .05 }, desc: 'Precision reticle' },
      { id: 'scope', name: '4x Scope', mods: { spread: -.45, range: .22, handling: -2, mobility: -.03 }, desc: 'Long-range glass' }
    ]
  },
  {
    id: 'barrel', name: 'BARREL', options: [
      { id: 'standard', name: 'Standard', mods: {}, desc: 'Factory barrel' },
      { id: 'long', name: 'Long Barrel', mods: { range: .18, damage: .05, handling: -1, mobility: -.02 }, desc: 'Range and damage' },
      { id: 'cqb', name: 'CQB Barrel', mods: { spread: -.12, rpm: .05, range: -.12, handling: 1 }, desc: 'Close-quarters speed' },
      { id: 'heavy', name: 'Heavy Barrel', mods: { damage: .14, rpm: -.05, handling: -2 }, desc: 'Harder-hitting rounds' }
    ]
  },
  {
    id: 'mag', name: 'MAGAZINE', options: [
      { id: 'standard', name: 'Standard', mods: {}, desc: 'Factory capacity' },
      { id: 'extended', name: 'Extended', mods: { mag: .5, reload: .2, mobility: -.02 }, desc: '+50% capacity' },
      { id: 'quick', name: 'Quick Mag', mods: { reload: -.3, mag: -.2 }, desc: 'Faster reloads' },
      { id: 'drum', name: 'Drum', mods: { mag: 1.0, reload: .45, mobility: -.06, handling: -1 }, desc: 'Maximum capacity' }
    ]
  },
  {
    id: 'grip', name: 'GRIP', options: [
      { id: 'standard', name: 'Standard', mods: {}, desc: 'Factory grip' },
      { id: 'vertical', name: 'Vertical', mods: { spread: -.15, handling: 2 }, desc: 'Recoil control' },
      { id: 'angled', name: 'Angled', mods: { handling: 1, reload: -.12 }, desc: 'Fast handling' },
      { id: 'laser', name: 'Laser', mods: { spread: -.25, range: -.05 }, desc: 'Hip-fire accuracy' }
    ]
  },
  {
    id: 'muzzle', name: 'MUZZLE', options: [
      { id: 'standard', name: 'Standard', mods: {}, desc: 'Factory muzzle' },
      { id: 'comp', name: 'Compensator', mods: { spread: -.18, handling: 1 }, desc: 'Tighter bursts' },
      { id: 'suppressor', name: 'Suppressor', mods: { spread: -.1, range: -.1, handling: 1 }, desc: 'Quieter signature' },
      { id: 'brake', name: 'Muzzle Brake', mods: { spread: -.08, handling: 1.5, rpm: -.02 }, desc: 'Recoil reduction' },
      { id: 'choke', name: 'Choke', mods: { spread: -.35, range: .08 }, desc: 'Tighter pellet spread' }
    ]
  }
];

const DEFAULT_LOADOUT = {
  gun: 'ar',
  attachments: { optic: 'reflex', barrel: 'standard', mag: 'quick', grip: 'vertical', muzzle: 'comp' }
};

/* ============================================================
   GRENADES
   ============================================================ */

const GRENADES = {
  frag: { id: 'frag', name: 'FRAG', icon: '✹', color: '#ff9e5c', radius: 148, damage: 118, fuse: 1.15, desc: 'Lethal fragmentation charge. Cooks for just over a second.' },
  flash: { id: 'flash', name: 'FLASH', icon: '✸', color: '#fff3a8', radius: 185, damage: 16, fuse: 1.0, blind: 2.6, desc: 'Blinds and disorients enemies caught in the blast.' },
  smoke: { id: 'smoke', name: 'SMOKE', icon: '☁', color: '#b8c9c1', radius: 200, fuse: .9, duration: 8.5, desc: 'Deploys a dense cloud that breaks sightlines.' },
  incendiary: { id: 'fire', name: 'FIRE', icon: '♨', color: '#ff7a3d', radius: 165, damage: 14, fuse: 1.05, duration: 5, desc: 'Ignites the ground, burning anyone who stays inside.' }
};

/* ============================================================
   MODES + MAP
   ============================================================ */

const MODE_CONFIG = {
  classic: { name: 'TACTICAL 5V5', short: 'TACTICAL', teamSize: 5, scoreLimit: 20, timeLimit: 300, respawn: 6 },
  brawl: { name: 'SKIRMISH 3V3', short: 'SKIRMISH', teamSize: 3, scoreLimit: 15, timeLimit: 210, respawn: 4 }
};

const WORLD = { w: 3000, h: 3000 };
const BASES = {
  blue: { x: 360, y: 2640, color: '#52b7ff' },
  red: { x: 2640, y: 360, color: '#ff5d6c' }
};

const COVER = [];
const COVER_CIRCLES = [];
const coverSeeds = [
  [560, 2050, 190, 62, 'container'],
  [830, 1880, 62, 190, 'container'],
  [430, 1640, 230, 52, 'wall'],
  [990, 2260, 96, 96, 'crate'],
  [1230, 2050, 150, 56, 'container'],
  [1140, 1660, 86, 86, 'crate'],
  [760, 1320, 200, 54, 'wall'],
  [1150, 1180, 120, 120, 'crate'],
  [980, 900, 160, 56, 'container'],
  [1360, 1080, 60, 180, 'container'],
  [420, 880, 110, 110, 'crate'],
  [610, 600, 200, 58, 'container'],
  [880, 390, 58, 180, 'container'],
  [1490, 390, 120, 54, 'wall'],
  [250, 1250, 60, 170, 'wall'],
  [1720, 2240, 120, 54, 'wall']
];
coverSeeds.forEach(([x, y, w, h, t]) => {
  COVER.push({ x, y, w, h, t });
  COVER.push({ x: WORLD.w - x - w, y: WORLD.h - y - h, w, h, t });
});
// Central hard cover with four open corners.
COVER.push(
  { x: 1400, y: 1400, w: 200, h: 34, t: 'wall' },
  { x: 1400, y: 1566, w: 200, h: 34, t: 'wall' },
  { x: 1400, y: 1434, w: 34, h: 132, t: 'wall' },
  { x: 1566, y: 1434, w: 34, h: 132, t: 'wall' },
  { x: 1476, y: 1480, w: 48, h: 48, t: 'crate' }
);
[
  [710, 780], [2290, 2220], [1010, 1490], [1990, 1510], [1490, 990], [1510, 2010],
  [1330, 2320], [1670, 680], [520, 1460], [2480, 1540], [1460, 520], [1540, 2480]
].forEach(([x, y]) => COVER_CIRCLES.push({ x, y, r: 26 }));

const ROAM_POINTS = [
  [760, 1700], [1100, 1350], [1450, 1250], [1850, 1280], [2220, 1660],
  [1700, 2050], [1250, 2180], [900, 2350], [2100, 2150], [2350, 1850],
  [650, 1150], [950, 710], [1300, 560], [1900, 600], [2250, 920],
  [1500, 1500], [1800, 1500], [1200, 1500]
];

const LOADING_TIPS = [
  'Tip: Aim for the head. Control recoil. Reload behind cover.',
  'Tip: Tighter spread wins duels. Attachments change your gun more than your hero.',
  'Tip: Grenades are free pressure. Use smoke to cross open ground.',
  'Tip: Armor reduces incoming damage. Heavy operators survive more shots.',
  'Tip: Your first shot is the most accurate. Tap-fire at long range.',
  'Tip: Swap weapons in the Gunsmith. Every attachment has a trade-off.'
];

const FEATURED = ['shade', 'lyra', 'nyx', 'rook', 'kael'];

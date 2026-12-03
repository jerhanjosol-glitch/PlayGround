'use strict';

/* ============================================================
   LEGENDS ARENA — an original browser MOBA tribute
   ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const now = () => performance.now() / 1000;
const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const uid = (() => { let n = 0; return () => ++n; })();
const GLYPHS = ['✦', '✧', '◆', '⚡', '☄', '✹', '❖', '✶', '◈', '➤'];

/* ============================================================
   HERO DATA
   ============================================================ */

const HEROES = [
  {
    id: 'shade', name: 'SHADE', title: 'THE VEILED BLADE', role: 'Assassin', difficulty: 3,
    color: '#68e6cf', accent: '#166f61', skin: '#d9b79c', hair: '#d9f7ee', weapon: 'daggers', look: 'hood',
    lore: 'A blade without a shadow. Shade cuts through the backline before the enemy can blink.',
    stats: { damage: 9, defense: 3, mobility: 10 },
    base: { hp: 980, mana: 380, atk: 82, armor: 20, range: 155, speed: 286, as: .95 },
    abilities: [
      { key: 'Q', name: 'Umbral Fan', icon: '✦', desc: 'Throw a fan of spectral blades that shreds enemies in a cone.', kind: 'cone', cd: 6, mana: 45, range: 330, angle: 1.15, damage: 110, color: '#79ffe2' },
      { key: 'W', name: 'Shadow Step', icon: '➤', desc: 'Dash through enemies, leaving a trail of shadow damage.', kind: 'dash', cd: 8, mana: 55, range: 360, damage: 100, color: '#4de0c5' },
      { key: 'E', name: 'Veil of Night', icon: '◈', desc: 'Gain a shield and a burst of movement speed for 2.5s.', kind: 'buff', cd: 13, mana: 60, range: 0, shield: 220, speed: 1.45, duration: 2.5, color: '#9dffe9' },
      { key: 'R', name: 'Death Mark', icon: '✹', desc: 'Blink to the lowest-health enemy hero and execute them for heavy damage.', kind: 'execute', cd: 38, mana: 110, range: 560, damage: 310, executeBonus: .28, color: '#ff8e9f' }
    ]
  },
  {
    id: 'lyra', name: 'LYRA', title: 'THE HAWKEYE', role: 'Marksman', difficulty: 2,
    color: '#ffd277', accent: '#9e6b22', skin: '#e9c6a6', hair: '#f6df9b', weapon: 'bow', look: 'ponytail',
    lore: 'The last arrow always finds its mark. Lyra turns distance into a weapon.',
    stats: { damage: 8, defense: 4, mobility: 8 },
    base: { hp: 900, mana: 400, atk: 90, armor: 16, range: 500, speed: 270, as: 1.0 },
    abilities: [
      { key: 'Q', name: 'Piercing Arrow', icon: '➤', desc: 'Fire an arrow that pierces all enemies in a line and slows them.', kind: 'projectile', cd: 7, mana: 50, range: 820, speed: 1350, radius: 20, damage: 150, slow: .35, slowDur: 1.5, pierce: true, color: '#ffe09a' },
      { key: 'W', name: 'Snare Trap', icon: '✧', desc: 'Place a hidden trap that roots and bleeds the first enemy to enter.', kind: 'trap', cd: 11, mana: 55, range: 480, radius: 80, damage: 90, root: 1.3, color: '#e8b95f' },
      { key: 'E', name: 'Backstep', icon: '◈', desc: 'Leap away from danger and gain attack speed for 3s.', kind: 'blink', cd: 10, mana: 45, range: 300, backwards: true, buffAs: 1.5, duration: 3, color: '#ffe8ac' },
      { key: 'R', name: "Sniper's Mark", icon: '✹', desc: 'Charge a devastating shot that deals bonus damage based on distance.', kind: 'projectile', cd: 34, mana: 100, range: 1500, speed: 2100, radius: 24, damage: 360, pierce: true, color: '#fff1bd' }
    ]
  },
  {
    id: 'nyx', name: 'NYX', title: 'THE STARWEAVER', role: 'Mage', difficulty: 3,
    color: '#b99bff', accent: '#5b39b8', skin: '#cbb5e8', hair: '#e4d7ff', weapon: 'staff', look: 'hood',
    lore: 'She pulls at the seams of the sky. Every star is a spell waiting to fall.',
    stats: { damage: 9, defense: 3, mobility: 7 },
    base: { hp: 850, mana: 520, atk: 62, armor: 15, range: 460, speed: 262, as: .82 },
    abilities: [
      { key: 'Q', name: 'Arcane Bolt', icon: '✦', desc: 'Launch a bolt of condensed starlight that explodes on impact.', kind: 'projectile', cd: 5, mana: 50, range: 700, speed: 1100, radius: 16, damage: 160, splash: 80, color: '#c9b1ff' },
      { key: 'W', name: 'Frost Nova', icon: '❖', desc: 'Freeze the ground at a target area, damaging and slowing enemies.', kind: 'aoe', cd: 9, mana: 65, range: 520, radius: 150, damage: 150, slow: .45, slowDur: 2, color: '#89c7ff' },
      { key: 'E', name: 'Phase Shift', icon: '◈', desc: 'Blink to a target location and gain a small shield.', kind: 'blink', cd: 13, mana: 55, range: 380, shield: 100, color: '#d8c6ff' },
      { key: 'R', name: 'Meteor', icon: '☄', desc: 'Call down a meteor after a short delay. Deals massive area damage.', kind: 'meteor', cd: 40, mana: 130, range: 760, radius: 210, damage: 430, delay: 1.1, color: '#ff9e7a' }
    ]
  },
  {
    id: 'rook', name: 'ROOK', title: 'THE IRON WALL', role: 'Tank', difficulty: 1,
    color: '#e0a45f', accent: '#7a4d1f', skin: '#c99269', hair: '#2e2119', weapon: 'shield', look: 'horned',
    lore: 'The line holds where Rook stands. Behind his shield, armies break like waves.',
    stats: { damage: 5, defense: 10, mobility: 5 },
    base: { hp: 1320, mana: 360, atk: 66, armor: 34, range: 165, speed: 258, as: .7 },
    abilities: [
      { key: 'Q', name: 'Hammerfall', icon: '✹', desc: 'Slam the ground, damaging and slowing all nearby enemies.', kind: 'selfAoe', cd: 7, mana: 50, radius: 180, damage: 130, slow: .4, slowDur: 1.8, color: '#ffc477' },
      { key: 'W', name: 'Iron Charge', icon: '➤', desc: 'Charge forward, knocking aside and stunning the first enemy hit.', kind: 'dash', cd: 10, mana: 60, range: 420, damage: 120, stun: 1.0, color: '#e3a860' },
      { key: 'E', name: 'Bulwark', icon: '◈', desc: 'Raise a massive shield that absorbs damage for 3.5s.', kind: 'buff', cd: 14, mana: 55, shield: 380, duration: 3.5, color: '#ffd79b' },
      { key: 'R', name: 'Shockwave', icon: '☄', desc: 'Unleash a shockwave that stuns and damages every enemy around you.', kind: 'selfAoe', cd: 42, mana: 120, radius: 330, damage: 280, stun: 1.4, color: '#ffb45d' }
    ]
  },
  {
    id: 'kael', name: 'KAEL', title: 'THE CRIMSON BLADE', role: 'Fighter', difficulty: 2,
    color: '#ff7e6d', accent: '#a52f2d', skin: '#e0b091', hair: '#3b1c1b', weapon: 'sword', look: 'hair',
    lore: 'A wandering swordsman chasing the one duel that can quiet his blade.',
    stats: { damage: 8, defense: 7, mobility: 7 },
    base: { hp: 1120, mana: 400, atk: 86, armor: 25, range: 175, speed: 272, as: .86 },
    abilities: [
      { key: 'Q', name: 'Crescent Slash', icon: '✦', desc: 'Unleash a crimson arc that damages every enemy in front of you.', kind: 'cone', cd: 6, mana: 45, range: 300, angle: 1.4, damage: 135, color: '#ff8b74' },
      { key: 'W', name: 'Blade Rush', icon: '➤', desc: 'Dash forward and strike the first enemy in your path.', kind: 'dash', cd: 8, mana: 50, range: 380, damage: 115, color: '#ff6d5c' },
      { key: 'E', name: 'Battle Roar', icon: '◈', desc: 'Gain a shield and empower your attack for 4s.', kind: 'buff', cd: 15, mana: 55, shield: 200, buffAtk: .25, duration: 4, color: '#ffb7a1' },
      { key: 'R', name: 'Blade Cyclone', icon: '✹', desc: 'Become a storm of steel, damaging nearby enemies repeatedly.', kind: 'cyclone', cd: 40, mana: 115, radius: 220, damage: 120, pulses: 5, duration: 2.5, color: '#ff725d' }
    ]
  },
  {
    id: 'aria', name: 'ARIA', title: 'THE DAWNKEEPER', role: 'Support', difficulty: 2,
    color: '#ffa7cf', accent: '#b64c85', skin: '#f0cfc3', hair: '#ffe4f1', weapon: 'scepter', look: 'halo',
    lore: 'Hope is a light that refuses to die. Aria carries it into the darkest lanes.',
    stats: { damage: 4, defense: 6, mobility: 7 },
    base: { hp: 1000, mana: 520, atk: 58, armor: 22, range: 430, speed: 268, as: .78 },
    abilities: [
      { key: 'Q', name: 'Starlight', icon: '✦', desc: 'Heal yourself and the nearest ally while searing nearby enemies.', kind: 'healBurst', cd: 7, mana: 55, range: 430, radius: 190, heal: 120, damage: 90, color: '#ffc2de' },
      { key: 'W', name: 'Radiant Orb', icon: '❖', desc: 'Send a sphere of light that stuns the first enemy struck.', kind: 'projectile', cd: 10, mana: 60, range: 700, speed: 980, radius: 18, damage: 105, stun: 1.1, color: '#ffd2e7' },
      { key: 'E', name: 'Blessing', icon: '◈', desc: 'Shield yourself and a nearby ally, granting movement speed.', kind: 'allyShield', cd: 14, mana: 65, range: 430, shield: 240, speed: 1.2, duration: 3, color: '#ffe0ef' },
      { key: 'R', name: 'Sanctuary', icon: '✹', desc: 'Consecrate the ground, healing allies and speeding them up over time.', kind: 'sanctuary', cd: 45, mana: 130, range: 520, radius: 240, heal: 380, duration: 4, color: '#ffd6e8' }
    ]
  },
  {
    id: 'brutus', name: 'BRUTUS', title: 'THE UNBROKEN', role: 'Fighter', difficulty: 2,
    color: '#f2a04c', accent: '#7b3f17', skin: '#b97a4f', hair: '#23160f', weapon: 'axe', look: 'horned',
    lore: 'The arena has broken a thousand champions. Brutus has broken the arena.',
    stats: { damage: 7, defense: 8, mobility: 6 },
    base: { hp: 1240, mana: 380, atk: 82, armor: 30, range: 170, speed: 264, as: .76 },
    abilities: [
      { key: 'Q', name: 'Groundbreaker', icon: '✦', desc: 'Smash a fissure forward that damages and slows enemies.', kind: 'line', cd: 7, mana: 50, range: 440, width: 90, damage: 145, slow: .35, slowDur: 1.6, color: '#ffb95f' },
      { key: 'W', name: 'Savage Leap', icon: '➤', desc: 'Leap to a target area, damaging and stunning enemies on landing.', kind: 'leap', cd: 11, mana: 60, range: 430, radius: 150, damage: 135, stun: .8, color: '#ffa33d' },
      { key: 'E', name: 'Thick Hide', icon: '◈', desc: 'Harden your hide, gaining a shield and damage reduction.', kind: 'buff', cd: 15, mana: 50, shield: 330, duration: 3.5, color: '#ffd08b' },
      { key: 'R', name: 'Berserk', icon: '✹', desc: 'Enter a frenzy, gaining attack damage and movement speed.', kind: 'buff', cd: 42, mana: 110, buffAtk: .35, speed: 1.35, duration: 6, color: '#ff8f36' }
    ]
  },
  {
    id: 'selene', name: 'SELENE', title: 'THE MOONWARDEN', role: 'Mage', difficulty: 3,
    color: '#8fc4ff', accent: '#3a64a7', skin: '#d8dff2', hair: '#e9f3ff', weapon: 'moonstaff', look: 'crown',
    lore: 'The moon remembers every oath. Selene enforces them with silver fire.',
    stats: { damage: 9, defense: 4, mobility: 6 },
    base: { hp: 880, mana: 540, atk: 64, armor: 17, range: 470, speed: 260, as: .8 },
    abilities: [
      { key: 'Q', name: 'Moonbolt', icon: '✦', desc: 'Fire a crescent of lunar energy that pierces enemies.', kind: 'projectile', cd: 6, mana: 50, range: 760, speed: 1250, radius: 20, damage: 155, pierce: true, color: '#b8dbff' },
      { key: 'W', name: 'Eclipse', icon: '❖', desc: 'Darken a target area, damaging and slowing all inside.', kind: 'aoe', cd: 10, mana: 70, range: 560, radius: 170, damage: 165, slow: .4, slowDur: 2.2, color: '#7eabff' },
      { key: 'E', name: 'Moonstep', icon: '◈', desc: 'Blink a short distance, leaving a damaging moon trail.', kind: 'blink', cd: 12, mana: 50, range: 350, damage: 80, color: '#cfe6ff' },
      { key: 'R', name: 'Falling Star', icon: '☄', desc: 'Summon a falling star that detonates after a delay.', kind: 'meteor', cd: 38, mana: 125, range: 700, radius: 220, damage: 400, delay: 1.0, color: '#d8e9ff' }
    ]
  },
  {
    id: 'flint', name: 'FLINT', title: 'THE POWDER KING', role: 'Marksman', difficulty: 2,
    color: '#ffcf6e', accent: '#8b5a16', skin: '#c78f63', hair: '#3a2414', weapon: 'gun', look: 'hat',
    lore: 'One spark is all it takes. Flint brings enough for everyone.',
    stats: { damage: 9, defense: 3, mobility: 8 },
    base: { hp: 880, mana: 380, atk: 94, armor: 15, range: 490, speed: 272, as: .96 },
    abilities: [
      { key: 'Q', name: 'Scatter Shot', icon: '✦', desc: 'Blast a cone of shrapnel in front of you.', kind: 'cone', cd: 6, mana: 45, range: 330, angle: 1.05, damage: 140, color: '#ffe08a' },
      { key: 'W', name: 'Powder Keg', icon: '❖', desc: 'Toss a keg that explodes after a short fuse.', kind: 'meteor', cd: 9, mana: 55, range: 500, radius: 150, damage: 170, delay: .7, color: '#ffb44f' },
      { key: 'E', name: 'Quickdraw', icon: '◈', desc: 'Roll forward and gain a burst of attack speed.', kind: 'dash', cd: 10, mana: 45, range: 300, damage: 40, buffAs: 1.6, duration: 3, color: '#ffe8b5' },
      { key: 'R', name: 'Cannon Barrage', icon: '✹', desc: 'Call down a line of explosions across the battlefield.', kind: 'barrage', cd: 36, mana: 110, range: 900, radius: 130, damage: 150, count: 4, color: '#ff9f3f' }
    ]
  },
  {
    id: 'terra', name: 'TERRA', title: 'THE STONE SENTINEL', role: 'Tank', difficulty: 1,
    color: '#8fe3a9', accent: '#327253', skin: '#b8a387', hair: '#6b7567', weapon: 'gauntlet', look: 'helm',
    lore: 'Older than the arena walls, Terra waits for those who mistake patience for weakness.',
    stats: { damage: 5, defense: 10, mobility: 5 },
    base: { hp: 1380, mana: 340, atk: 68, armor: 38, range: 160, speed: 254, as: .68 },
    abilities: [
      { key: 'Q', name: 'Stone Fist', icon: '✦', desc: 'Punch the earth, sending a shockwave through nearby enemies.', kind: 'selfAoe', cd: 6, mana: 45, radius: 170, damage: 120, slow: .3, slowDur: 1.4, color: '#a8f0c0' },
      { key: 'W', name: 'Tectonic Shift', icon: '➤', desc: 'Surge forward on a wave of stone, slowing enemies hit.', kind: 'dash', cd: 10, mana: 55, range: 380, damage: 110, slow: .4, slowDur: 1.5, color: '#8fe3a9' },
      { key: 'E', name: 'Granite Skin', icon: '◈', desc: 'Turn your skin to granite, absorbing a huge amount of damage.', kind: 'buff', cd: 16, mana: 55, shield: 420, duration: 4, color: '#b6f2c8' },
      { key: 'R', name: 'Earthshatter', icon: '✹', desc: 'Shatter the ground in a wide area, stunning all enemies hit.', kind: 'selfAoe', cd: 44, mana: 120, radius: 360, damage: 300, stun: 1.5, color: '#8fe3a9' }
    ]
  }
];

const HERO_BY_ID = Object.fromEntries(HEROES.map(h => [h.id, h]));

/* ============================================================
   ITEMS
   ============================================================ */

const ITEMS = [
  { id: 'blade', name: 'Blade of Ruin', icon: '⚔', cat: 'Attack', cost: 950, desc: '+45 Attack. Cleave strikes deal bonus damage.', stats: { atk: 45 } },
  { id: 'berserk', name: 'Berserker Fury', icon: '⚡', cat: 'Attack', cost: 1200, desc: '+35 Attack, +15% critical strike chance.', stats: { atk: 35, crit: .15 } },
  { id: 'hunter', name: 'Hunter Strike', icon: '➤', cat: 'Attack', cost: 1050, desc: '+30 Attack, +8% movement speed.', stats: { atk: 30, speed: 20 } },
  { id: 'blood', name: 'Bloodlust Axe', icon: '✚', cat: 'Attack', cost: 1150, desc: '+25 Attack, +12% lifesteal.', stats: { atk: 25, lifesteal: .12 } },
  { id: 'wand', name: 'Star Wand', icon: '✦', cat: 'Magic', cost: 900, desc: '+55 Magic power, +10% cooldown reduction.', stats: { magic: 55, cdr: .1 } },
  { id: 'tome', name: 'Abyss Tome', icon: '❖', cat: 'Magic', cost: 1250, desc: '+80 Magic power. Spells burn for extra damage.', stats: { magic: 80 } },
  { id: 'orb', name: 'Oracle Orb', icon: '◈', cat: 'Magic', cost: 1000, desc: '+45 Magic power, +250 Mana.', stats: { magic: 45, mana: 250 } },
  { id: 'athena', name: 'Athena Shield', icon: '⬡', cat: 'Defense', cost: 1100, desc: '+500 Health, +25 Armor.', stats: { hp: 500, armor: 25 } },
  { id: 'ice', name: 'Dominance Ice', icon: '❄', cat: 'Defense', cost: 1050, desc: '+350 Health, +35 Armor. Slows nearby enemies.', stats: { hp: 350, armor: 35 } },
  { id: 'immortal', name: 'Immortal Plate', icon: '✹', cat: 'Defense', cost: 1500, desc: '+650 Health. Revive once with 40% health.', stats: { hp: 650, revive: true } },
  { id: 'boots', name: 'Swift Boots', icon: '➤', cat: 'Movement', cost: 600, desc: '+45 Movement speed, +10% attack speed.', stats: { speed: 45, as: .1 } },
  { id: 'wings', name: 'Blood Wings', icon: '✧', cat: 'Magic', cost: 1450, desc: '+65 Magic power, +300 Health.', stats: { magic: 65, hp: 300 } }
];

/* ============================================================
   MAP DATA
   ============================================================ */

const WORLD = { w: 3000, h: 3000 };
const BASES = {
  blue: { x: 360, y: 2640, color: '#52b7ff' },
  red: { x: 2640, y: 360, color: '#ff5d6c' }
};
const LANES = {
  top: [[430, 2540], [430, 1700], [470, 950], [720, 520], [1300, 400], [2200, 400], [2570, 680]],
  mid: [[470, 2510], [1100, 1900], [1500, 1500], [1900, 1100], [2530, 490]],
  bot: [[500, 2610], [1200, 2650], [2100, 2640], [2560, 2240], [2600, 1300], [2600, 620]]
};
const TOWER_POSITIONS = [
  ['blue', 'top', 430, 1780, 1], ['blue', 'top', 620, 770, 2],
  ['blue', 'mid', 1120, 1880, 1], ['blue', 'mid', 1500, 1520, 2],
  ['blue', 'bot', 1250, 2640, 1], ['blue', 'bot', 2050, 2630, 2],
  ['blue', 'base', 620, 2360, 3],
  ['red', 'top', 2020, 400, 1], ['red', 'top', 1420, 400, 2],
  ['red', 'mid', 1880, 1120, 1], ['red', 'mid', 1520, 1500, 2],
  ['red', 'bot', 2560, 1280, 1], ['red', 'bot', 2560, 2260, 2],
  ['red', 'base', 2380, 640, 3]
];
const JUNGLE_CAMPS = [
  { id: 'bluebuff', x: 790, y: 1960, team: 'blue', buff: 'blue', hp: 1500, atk: 70, name: 'AZURE SENTINEL', color: '#62d9ff', r: 34 },
  { id: 'redbuff', x: 2210, y: 1040, team: 'red', buff: 'red', hp: 1500, atk: 70, name: 'CRIMSON SENTINEL', color: '#ff8866', r: 34 },
  { id: 'turtle', x: 1510, y: 2100, team: 'neutral', buff: 'turtle', hp: 2600, atk: 105, name: 'ANCIENT TURTLE', color: '#73d2b3', r: 46 },
  { id: 'lord', x: 1490, y: 900, team: 'neutral', buff: 'lord', hp: 3600, atk: 135, name: 'ABYSS LORD', color: '#c98cff', r: 52 },
  { id: 'camp1', x: 850, y: 1150, team: 'neutral', buff: null, hp: 1000, atk: 55, name: 'THORN BEAST', color: '#a9ce7d', r: 28 },
  { id: 'camp2', x: 2150, y: 1850, team: 'neutral', buff: null, hp: 1000, atk: 55, name: 'THORN BEAST', color: '#a9ce7d', r: 28 }
];

/* ============================================================
   HERO ART (procedural SVG)
   ============================================================ */

function weaponArt(hero) {
  const c = hero.color, a = hero.accent;
  switch (hero.weapon) {
    case 'daggers': return `
      <g transform="translate(90 390) rotate(-28)"><path d="M0 0 18 -120 36 0 18 34Z" fill="url(#steel)" stroke="${c}" stroke-width="2"/><path d="M8 4 18 -96 28 4Z" fill="${c}" opacity=".6"/></g>
      <g transform="translate(330 380) rotate(25)"><path d="M0 0 16 -110 32 0 16 30Z" fill="url(#steel)" stroke="${c}" stroke-width="2"/><path d="M7 4 16 -86 25 4Z" fill="${c}" opacity=".6"/></g>`;
    case 'bow': return `
      <g transform="translate(78 330) rotate(8)"><path d="M0 0 Q-72 120 0 240" fill="none" stroke="${a}" stroke-width="12"/><path d="M0 0 Q-62 120 0 240" fill="none" stroke="${c}" stroke-width="5"/><path d="M0 6 Q-5 120 0 234" fill="none" stroke="#fff" stroke-width="1.5" opacity=".8"/><path d="M-9 120 46 120" stroke="${c}" stroke-width="3"/><path d="M40 112 58 120 40 128Z" fill="${c}"/></g>`;
    case 'staff': return `
      <g transform="translate(326 300) rotate(8)"><path d="M0 0 0 310" stroke="${a}" stroke-width="10"/><path d="M-3 0 0 310" stroke="${c}" stroke-width="3" opacity=".6"/><circle cx="0" cy="-22" r="38" fill="${a}" opacity=".3"/><circle cx="0" cy="-22" r="25" fill="${c}" opacity=".9"/><circle cx="0" cy="-22" r="14" fill="#fff" opacity=".85"/><path d="M0 -70 8 -48 30 -44 14 -28 18 -6 0 -18 -18 -6 -14 -28 -30 -44 -8 -48Z" fill="${c}" opacity=".55"/></g>`;
    case 'moonstaff': return `
      <g transform="translate(320 300) rotate(7)"><path d="M0 0 0 310" stroke="${a}" stroke-width="9"/><path d="M0 -25 A48 48 0 1 0 0 -25" fill="none" stroke="${c}" stroke-width="9"/><circle cx="-17" cy="-38" r="8" fill="#fff" opacity=".8"/><path d="M0 -72 6 -54 24 -50 10 -38 13 -20 0 -30 -13 -20 -10 -38 -24 -50 -6 -54Z" fill="${c}" opacity=".65"/></g>`;
    case 'shield': return `
      <g transform="translate(92 340)"><path d="M0 0 96 -28 150 40 126 210 54 270 0 210Z" fill="url(#metal)" stroke="${c}" stroke-width="4"/><path d="M24 34 96 8 126 58 108 180 54 224 24 180Z" fill="none" stroke="${c}" stroke-width="2" opacity=".65"/><path d="M76 22 92 104 58 164" fill="none" stroke="${c}" stroke-width="7" opacity=".5"/><circle cx="78" cy="104" r="17" fill="${c}" opacity=".8"/></g>
      <g transform="translate(318 420) rotate(8)"><path d="M0 0 0 200" stroke="${a}" stroke-width="12"/><path d="M-20 0 20 0 14 44 -14 44Z" fill="${c}" opacity=".8"/></g>`;
    case 'sword': return `
      <g transform="translate(338 340) rotate(16)"><path d="M0 0 24 -260 48 0 24 52Z" fill="url(#steel)" stroke="${c}" stroke-width="2"/><path d="M11 8 24 -218 37 8Z" fill="${c}" opacity=".55"/><path d="M-14 16 62 16 58 34 -10 34Z" fill="${a}"/><path d="M20 34 28 96 36 34Z" fill="${a}"/></g>`;
    case 'axe': return `
      <g transform="translate(325 330) rotate(14)"><path d="M0 0 0 310" stroke="${a}" stroke-width="13"/><path d="M-12 -12 Q-88 -44 -94 36 Q-88 110 -10 84 L-8 46 Q-58 66 -62 32 Q-58 2 -8 26Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/><path d="M-50 12 Q-78 36 -50 66" fill="none" stroke="${c}" stroke-width="3"/></g>`;
    case 'gun': return `
      <g transform="translate(320 390) rotate(8)"><path d="M0 0 82 -34 104 6 38 44Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/><path d="M18 24 34 108 54 104 44 20Z" fill="${a}"/><circle cx="82" cy="8" r="18" fill="${c}" opacity=".8"/><path d="M72 -4 90 14 98 -2 80 -20Z" fill="#fff" opacity=".25"/></g>`;
    case 'gauntlet': return `
      <g transform="translate(305 365)"><path d="M0 0 76 -34 110 20 94 92 24 112 -14 66Z" fill="url(#metal)" stroke="${c}" stroke-width="4"/><path d="M12 18 72 -6 90 32 74 72 26 84 2 54Z" fill="none" stroke="${c}" stroke-width="2"/><path d="M24 30 58 16M20 52 66 38" stroke="${c}" stroke-width="4" opacity=".6"/></g>`;
    case 'scepter': return `
      <g transform="translate(326 300) rotate(-7)"><path d="M0 0 0 300" stroke="${a}" stroke-width="8"/><path d="M0 -16 A30 30 0 1 1 0 -16" fill="none" stroke="${c}" stroke-width="5"/><path d="M-30 10 -10 -18 10 10 30 -18 44 16 0 60Z" fill="${c}" opacity=".8"/><circle cx="0" cy="12" r="12" fill="#fff" opacity=".9"/></g>`;
    default: return '';
  }
}

function heroArt(hero, opts = {}) {
  const c = hero.color, a = hero.accent, skin = hero.skin, hair = hero.hair;
  const id = `${hero.id}${opts.skin || 0}`;
  const halo = hero.look === 'halo';
  const hood = hero.look === 'hood';
  const horned = hero.look === 'horned';
  const crown = hero.look === 'crown';
  const hat = hero.look === 'hat';
  const helm = hero.look === 'helm';
  const hairStyle = hero.look === 'ponytail' || hero.look === 'hair';
  const eyeGlow = hero.role === 'Assassin' || hero.role === 'Mage';
  const cloak = `
    <path d="M120 612 142 336 Q154 272 210 254 Q266 272 278 336 L300 612Z" fill="${a}" opacity=".5"/>
    <path d="M138 612 156 348 Q178 300 210 292 Q242 300 264 348 L282 612Z" fill="#111d1b" opacity=".9"/>
    <path d="M154 590 164 370 186 322 210 314 234 322 256 370 266 590Z" fill="url(#body)" stroke="${c}" stroke-width="1.2" opacity=".95"/>`;
  const torso = `
    <path d="M150 600 154 400 Q166 326 210 318 Q254 326 266 400 L270 600Z" fill="url(#armor)" stroke="${c}" stroke-width="1.4"/>
    <path d="M168 386 Q210 366 252 386 L246 424 Q210 408 174 424Z" fill="${c}" opacity=".25"/>
    <path d="M180 446 210 430 240 446 234 540 210 566 186 540Z" fill="${a}" opacity=".55"/>
    <path d="M210 442 210 556M186 482 234 482M188 516 232 516" stroke="${c}" stroke-width="1.5" opacity=".6"/>
    <path d="M158 400 132 452 144 526 162 510 170 430Z" fill="url(#armor)" stroke="${c}" stroke-width="1"/>
    <path d="M262 400 288 452 276 526 258 510 250 430Z" fill="url(#armor)" stroke="${c}" stroke-width="1"/>
    <path d="M130 454 144 526 158 516 150 444Z" fill="${c}" opacity=".2"/>
    <path d="M290 454 276 526 262 516 270 444Z" fill="${c}" opacity=".2"/>`;
  const shoulders = `
    <path d="M140 372 104 398 122 448 166 424Z" fill="url(#metal)" stroke="${c}" stroke-width="2"/>
    <path d="M280 372 316 398 298 448 254 424Z" fill="url(#metal)" stroke="${c}" stroke-width="2"/>
    <path d="M120 400 132 430M300 400 288 430" stroke="${c}" stroke-width="2" opacity=".7"/>`;
  const head = `
    <ellipse cx="210" cy="230" rx="48" ry="57" fill="${skin}"/>
    <path d="M163 221 Q162 156 210 152 Q258 156 257 221 Q244 196 210 194 Q176 196 163 221Z" fill="${hair}"/>
    <path d="M164 224 Q158 280 180 300 L210 292 L240 300 Q262 280 256 224 Q246 246 210 248 Q174 246 164 224Z" fill="${skin}" opacity=".55"/>
    <path d="M178 244 Q210 258 242 244 L238 276 Q210 292 182 276Z" fill="${a}" opacity=".35"/>
    <path d="M178 228 Q190 220 202 226" stroke="#08110f" stroke-width="3" fill="none"/>
    <path d="M218 226 Q230 220 242 228" stroke="#08110f" stroke-width="3" fill="none"/>
    <ellipse cx="194" cy="230" rx="4.2" ry="5" fill="${eyeGlow ? c : '#1b2522'}"/>
    <ellipse cx="226" cy="230" rx="4.2" ry="5" fill="${eyeGlow ? c : '#1b2522'}"/>
    ${eyeGlow ? `<circle cx="194" cy="230" r="8" fill="${c}" opacity=".25"/><circle cx="226" cy="230" r="8" fill="${c}" opacity=".25"/>` : ''}
    <path d="M204 252 210 260 216 252" fill="none" stroke="${a}" stroke-width="1.4"/>
    <path d="M200 270 Q210 276 220 270" fill="none" stroke="#7e4c49" stroke-width="2" opacity=".7"/>`;
  const hoodShape = hood ? `<path d="M154 250 Q142 140 210 126 Q278 140 266 250 L242 294 Q210 314 178 294Z" fill="${a}" opacity=".9"/><path d="M166 248 Q160 158 210 146 Q260 158 254 248 L236 284 Q210 300 184 284Z" fill="#0c1715"/><path d="M176 248 Q190 230 210 232 Q230 230 244 248 Q232 272 210 272 Q188 272 176 248Z" fill="${skin}" opacity=".95"/>` : '';
  const hornArt = horned ? `<path d="M160 198 Q128 152 136 108 Q166 142 180 174Z" fill="url(#metal)" stroke="${c}" stroke-width="2"/><path d="M260 198 Q292 152 284 108 Q254 142 240 174Z" fill="url(#metal)" stroke="${c}" stroke-width="2"/>` : '';
  const crownArt = crown ? `<path d="M162 190 174 138 192 166 210 126 228 166 246 138 258 190Z" fill="${c}" opacity=".9"/><circle cx="210" cy="150" r="4" fill="#fff"/>` : '';
  const hatArt = hat ? `<path d="M138 194 Q170 168 210 168 Q250 168 282 194 Q258 210 210 208 Q162 210 138 194Z" fill="${a}"/><path d="M168 176 Q172 130 210 126 Q248 130 252 176Z" fill="${a}"/><path d="M160 192 Q210 178 260 192" stroke="${c}" stroke-width="3"/>` : '';
  const helmArt = helm ? `<path d="M158 222 Q156 154 210 148 Q264 154 262 222 L246 250 174 250Z" fill="url(#metal)" stroke="${c}" stroke-width="2"/><path d="M176 222 244 222 236 242 184 242Z" fill="#0b1513"/><path d="M184 228 202 228M218 228 236 228" stroke="${c}" stroke-width="3"/><path d="M210 152 210 198" stroke="${c}" stroke-width="1.5" opacity=".6"/>` : '';
  const hairExtra = hairStyle ? `<path d="M252 186 Q286 214 280 292 Q270 260 252 236Z" fill="${hair}" opacity=".9"/><path d="M164 188 Q128 224 136 292 Q150 256 168 236Z" fill="${hair}" opacity=".8"/>` : '';
  const haloArt = halo ? `<ellipse cx="210" cy="122" rx="76" ry="18" fill="none" stroke="${c}" stroke-width="3" opacity=".8"/><ellipse cx="210" cy="122" rx="76" ry="18" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>` : '';
  const hoodFace = hood ? `
    <path d="M181 230 Q192 224 203 230" fill="none" stroke="#07110f" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M217 230 Q228 224 239 230" fill="none" stroke="#07110f" stroke-width="2.4" stroke-linecap="round"/>
    <ellipse cx="193" cy="233" rx="3.6" ry="4.4" fill="${c}"/><ellipse cx="227" cy="233" rx="3.6" ry="4.4" fill="${c}"/>
    <circle cx="193" cy="233" r="7" fill="${c}" opacity=".22"/><circle cx="227" cy="233" r="7" fill="${c}" opacity=".22"/>
    <path d="M205 247 210 254 215 247" fill="none" stroke="${a}" stroke-width="1.3"/>
    <path d="M184 258 Q210 272 236 258 L232 274 Q210 286 188 274Z" fill="#0a1513" opacity=".85"/>
    <path d="M196 264 Q210 270 224 264" fill="none" stroke="${c}" stroke-width="1.2" opacity=".6"/>` : '';
  return `<svg viewBox="0 0 420 620" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMax meet">
    <defs>
      <linearGradient id="armor-${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#33433f"/><stop offset=".5" stop-color="#152622"/><stop offset="1" stop-color="#0a1412"/></linearGradient>
      <linearGradient id="metal-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".8"/><stop offset=".45" stop-color="#60756e"/><stop offset="1" stop-color="#1c2b27"/></linearGradient>
      <linearGradient id="steel-${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d7e5df"/><stop offset=".45" stop-color="#6f817a"/><stop offset=".55" stop-color="#d9e8e2"/><stop offset="1" stop-color="#4b5a54"/></linearGradient>
      <linearGradient id="body-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}" stop-opacity=".5"/><stop offset="1" stop-color="#0b1714"/></linearGradient>
      <radialGradient id="aura-${id}"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset=".55" stop-color="${c}" stop-opacity=".1"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
      <filter id="glow-${id}"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <linearGradient id="fade-${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c}" stop-opacity=".16"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></linearGradient>
    </defs>
    <ellipse cx="210" cy="560" rx="220" ry="100" fill="url(#aura-${id})"/>
    <ellipse cx="210" cy="596" rx="130" ry="18" fill="#000" opacity=".28"/>
    <g opacity=".95">${weaponArt(hero)}</g>
    ${haloArt}${hornArt}${cloak}
    ${torso}${shoulders}
    <path d="M196 284 210 310 224 284 218 300 210 320 202 300Z" fill="${skin}" opacity=".9"/>
    ${head}${hoodShape}${hoodFace}${helmArt}${hatArt}${crownArt}${hairExtra}
    <g filter="url(#glow-${id})" opacity=".8"><path d="M150 340 210 322 270 340" fill="none" stroke="${c}" stroke-width="1.2"/><circle cx="210" cy="330" r="4" fill="${c}"/></g>
    <path d="M0 620 420 620 420 580 Q210 530 0 580Z" fill="url(#fade-${id})"/>
  </svg>`.replace(/url\(#(armor|metal|steel|body|aura|glow|fade)\)/g, (m, key) => `url(#${key}-${id})`);
}

/* ============================================================
   AUDIO
   ============================================================ */
const Audio = {
  ctx: null, master: null, enabled: true, music: true, ambientTimer: null,
  init() {
    if (this.ctx) return;
    try {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ctx.createGain();
      this.master.gain.value = .22;
      this.master.connect(this.ctx.destination);
      this.startAmbient();
    } catch (e) { /* audio unavailable */ }
  },
  tone(freq, dur = .12, type = 'sine', vol = .25, slide = 0) {
    if (!this.enabled || !this.ctx) return;
    const t = this.ctx.currentTime;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(.001, t + dur);
    o.connect(g); g.connect(this.master);
    o.start(t); o.stop(t + dur);
  },
  noise(dur = .15, vol = .12, filterFreq = 900) {
    if (!this.enabled || !this.ctx) return;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = filterFreq;
    const g = this.ctx.createGain(); g.gain.value = vol;
    src.connect(filter); filter.connect(g); g.connect(this.master); src.start();
  },
  play(name) {
    if (!this.enabled || !this.ctx) return;
    switch (name) {
      case 'attack': this.tone(180, .06, 'square', .07, -40); break;
      case 'hit': this.noise(.07, .1, 600); break;
      case 'ability': this.tone(420, .16, 'sawtooth', .1, 280); break;
      case 'ultimate': this.tone(120, .5, 'sawtooth', .18, 260); this.noise(.4, .12, 1200); break;
      case 'kill': this.tone(520, .12, 'triangle', .16); setTimeout(() => this.tone(780, .22, 'triangle', .13), 90); break;
      case 'death': this.tone(210, .5, 'sawtooth', .14, -140); break;
      case 'gold': this.tone(900, .07, 'sine', .1); setTimeout(() => this.tone(1250, .1, 'sine', .08), 60); break;
      case 'tower': this.tone(90, .5, 'square', .14, -30); this.noise(.4, .1, 300); break;
      case 'click': this.tone(600, .04, 'sine', .06); break;
      case 'level': this.tone(440, .12, 'triangle', .1); setTimeout(() => this.tone(660, .12, 'triangle', .1), 100); setTimeout(() => this.tone(880, .2, 'triangle', .1), 200); break;
      case 'victory': [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => this.tone(f, .6, 'triangle', .13), i * 160)); break;
      case 'defeat': [392, 330, 262, 196].forEach((f, i) => setTimeout(() => this.tone(f, .7, 'sawtooth', .08), i * 190)); break;
    }
  },
  startAmbient() {
    if (!this.ctx || this.ambientTimer) return;
    let step = 0;
    const chords = [[110, 164.8, 220], [98, 146.8, 196], [130.8, 196, 261.6], [87.3, 130.8, 174.6]];
    this.ambientTimer = setInterval(() => {
      if (!this.music || !this.enabled || !this.ctx) return;
      const chord = chords[step++ % chords.length];
      chord.forEach((f, i) => {
        const t = this.ctx.currentTime;
        const o = this.ctx.createOscillator(), g = this.ctx.createGain();
        o.type = i === 0 ? 'sine' : 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.035, t + 1.4);
        g.gain.linearRampToValueAtTime(0, t + 4.8);
        o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 5);
      });
    }, 4200);
  }
};


function abilityIcon(a) {
  const kind = a.kind;
  const common = 'fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"';
  let inner = '';
  if (kind === 'cone') inner = `<path d="M5 25 27 5M5 25l4-10 10-4" ${common}/><path d="M8 24 24 8" stroke="currentColor" stroke-width="3" opacity=".35"/>`;
  else if (kind === 'projectile') inner = `<path d="M4 26 27 5M27 5l-2 9M27 5l-9 2" ${common}/><path d="M8 22 18 12" stroke="currentColor" stroke-width="4" opacity=".3"/>`;
  else if (kind === 'dash') inner = `<path d="M5 8 14 16 5 24M16 8 25 16 16 24" ${common}/>`;
  else if (kind === 'blink' || kind === 'leap') inner = `<path d="M16 3 19 13 29 16 19 19 16 29 13 19 3 16 13 13Z" ${common}/><circle cx="16" cy="16" r="2" fill="currentColor"/>`;
  else if (kind === 'buff') inner = `<path d="M16 4 27 9v7c0 6-5 10-11 12C10 26 5 22 5 16V9Z" ${common}/><path d="M16 10v10M11 15h10" ${common}/>`;
  else if (kind === 'aoe' || kind === 'trap') inner = `<circle cx="16" cy="16" r="11" ${common}/><circle cx="16" cy="16" r="6" ${common}/><circle cx="16" cy="16" r="2" fill="currentColor"/><path d="M16 1v4M16 27v4M1 16h4M27 16h4" ${common}/>`;
  else if (kind === 'selfAoe' || kind === 'cyclone') inner = `<path d="M16 2v5M16 25v5M2 16h5M25 16h5M6 6l4 4M22 22l4 4M26 6l-4 4M10 22l-4 4" ${common}/><circle cx="16" cy="16" r="6" ${common}/>`;
  else if (kind === 'line') inner = `<path d="M18 3 9 15h6l-2 14 10-13h-6Z" ${common}/>`;
  else if (kind === 'healBurst' || kind === 'allyShield' || kind === 'sanctuary') inner = `<path d="M16 4v24M4 16h24" stroke="currentColor" stroke-width="4" stroke-linecap="round"/><path d="M16 4v24M4 16h24" ${common} opacity=".45"/>`;
  else if (kind === 'meteor') inner = `<path d="M5 27 20 9M9 28 23 12" ${common}/><circle cx="22" cy="8" r="6" ${common}/><path d="M22 2v2M22 12v2M16 8h2M26 8h2" ${common}/>`;
  else if (kind === 'execute') inner = `<circle cx="16" cy="16" r="10" ${common}/><circle cx="16" cy="16" r="3" fill="currentColor"/><path d="M16 1v7M16 24v7M1 16h7M24 16h7" ${common}/>`;
  else if (kind === 'barrage') inner = `<path d="M7 4v9M16 8v12M25 3v10" ${common}/><circle cx="7" cy="18" r="3" ${common}/><circle cx="16" cy="25" r="3" ${common}/><circle cx="25" cy="18" r="3" ${common}/>`;
  else inner = `<path d="M16 3 19 13 29 16 19 19 16 29 13 19 3 16 13 13Z" ${common}/>`;
  return `<svg viewBox="0 0 32 32" aria-hidden="true">${inner}</svg>`;
}

/* ============================================================
   UI STATE + LOBBY
   ============================================================ */

const ui = {
  menu: $('#menuScreen'), select: $('#heroSelectScreen'), loading: $('#loadingScreen'),
  game: $('#gameUI'), result: $('#resultScreen'),
  menuArt: $('#menuHeroArt'), featuredRole: $('#featuredRole'), featuredName: $('#featuredName'),
  featuredLore: $('#featuredLore'), featuredStats: $('#featuredStats'), heroDots: $('#heroDots'),
  heroGrid: $('#heroGrid'), detailArt: $('#detailArt'), detailRole: $('#detailRole'),
  detailName: $('#detailName'), detailTitle: $('#detailTitle'), detailLore: $('#detailLore'),
  detailStats: $('#detailStats'), abilityPreview: $('#abilityPreview'), selectModePill: $('#selectModePill'),
  selectTimer: $('#selectTimer'), lockBtn: $('#lockHeroBtn'), loadingFill: $('#loadingFill'),
  loadingTip: $('#loadingTip'), loadingTeams: $('#loadingTeams'), loadingStatus: $('#loadingStatus'),
  toast: $('#toast'), killFeed: $('#killFeed'), announce: $('#announce'), objectiveBar: $('#objectiveBar'),
  shopModal: $('#shopModal'), scoreModal: $('#scoreModal'), pauseModal: $('#pauseModal'), settingsModal: $('#settingsModal'),
  shopGrid: $('#shopGrid'), shopGold: $('#shopGold'), shopCats: $('#shopCats'), buildList: $('#buildList'),
  scoreTeams: $('#scoreTeams'), scoreMatchTime: $('#scoreMatchTime'),
  hudHeroName: $('#hudHeroName'), hudLevel: $('#hudLevel'), hudKda: $('#hudKda'), hudGold: $('#hudGold'),
  hpFill: $('#hpFill'), hpText: $('#hpText'), manaFill: $('#manaFill'), manaText: $('#manaText'),
  xpFill: $('#xpFill'), playerPortrait: $('#playerPortrait'), itemSlots: $('#itemSlots'),
  abilityButtons: $('#abilityButtons'), matchClock: $('#matchClock'), mapTime: $('#mapTime'),
  blueScore: $('#blueScore'), redScore: $('#redScore'), blueTowers: $('#blueTowers'), redTowers: $('#redTowers'),
  minimap: $('#minimap'), quickChat: $('#quickChat'), desktopHint: $('#desktopHint'),
  resultBg: $('#resultBg'), resultKicker: $('#resultKicker'), resultTitle: $('#resultTitle'),
  resultSub: $('#resultSub'), resultBlue: $('#resultBlue'), resultRed: $('#resultRed'),
  resultDuration: $('#resultDuration'), resultKda: $('#resultKda'), resultGold: $('#resultGold'),
  resultDamage: $('#resultDamage')
};

const FEATURED = ['shade', 'lyra', 'nyx', 'rook', 'kael'];
let featuredIndex = 0;
let selectedMode = 'classic';
let selectedHero = HERO_BY_ID.shade;
let selectTimerHandle = null;
let selectTimeLeft = 30;
let audioStarted = false;
let selectedSkin = 0;
const SKIN_TINTS = [{ color: null, accent: null }, { color: '#ffd277', accent: '#9e6b22' }, { color: '#ff9bc8', accent: '#9c3d6f' }];

function toast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => ui.toast.classList.remove('show'), 1800);
}

function showScreen(screen) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  screen.classList.add('active');
}

function setMenuHero(id) {
  const hero = HERO_BY_ID[id];
  if (!hero) return;
  ui.menuArt.innerHTML = heroArt(hero);
  ui.featuredRole.textContent = `${hero.role.toUpperCase()} · ${hero.role === 'Assassin' ? 'BURST' : hero.role === 'Marksman' ? 'DAMAGE' : hero.role === 'Mage' ? 'CONTROL' : hero.role === 'Tank' ? 'FRONTLINE' : hero.role === 'Support' ? 'UTILITY' : 'BRUISER'}`;
  ui.featuredName.textContent = hero.name;
  ui.featuredLore.textContent = hero.lore;
  ui.featuredStats.innerHTML = `
    <div class="stat"><span>DAMAGE</span><b>${'◆'.repeat(Math.ceil(hero.stats.damage / 2))}</b><i><em style="width:${hero.stats.damage * 10}%"></em></i></div>
    <div class="stat"><span>DEFENSE</span><b>${'◆'.repeat(Math.ceil(hero.stats.defense / 2))}</b><i><em style="width:${hero.stats.defense * 10}%"></em></i></div>
    <div class="stat"><span>MOBILITY</span><b>${'◆'.repeat(Math.ceil(hero.stats.mobility / 2))}</b><i><em style="width:${hero.stats.mobility * 10}%"></em></i></div>`;
  ui.heroDots.innerHTML = FEATURED.map((h, i) => `<button data-idx="${i}" class="${h === id ? 'active' : ''}" aria-label="${HERO_BY_ID[h].name}"></button>`).join('');
  $$('#heroDots button').forEach(b => b.addEventListener('click', () => {
    featuredIndex = +b.dataset.idx;
    setMenuHero(FEATURED[featuredIndex]);
  }));
  Audio.play('click');
}

function setMode(mode) {
  selectedMode = mode;
  $$('.mode-card').forEach(c => c.classList.toggle('selected', c.dataset.mode === mode));
  const play = $('#quickPlayBtn');
  play.querySelector('small').textContent = mode === 'classic' ? 'CLASSIC 5V5' : 'BRAWL 3V3';
  ui.selectModePill.textContent = mode === 'classic' ? 'CLASSIC 5V5' : 'BRAWL 3V3';
  Audio.play('click');
}

function openHeroSelect(mode = selectedMode) {
  setMode(mode);
  showScreen(ui.select);
  $('.hero-detail').classList.remove('open');
  populateRoster('all');
  selectHero(selectedHero.id);
  selectTimeLeft = 30;
  updateSelectTimer();
  clearInterval(selectTimerHandle);
  selectTimerHandle = setInterval(() => {
    selectTimeLeft--;
    updateSelectTimer();
    if (selectTimeLeft <= 0) {
      clearInterval(selectTimerHandle);
      lockHero();
    }
  }, 1000);
}

function updateSelectTimer() {
  ui.selectTimer.textContent = `0:${String(Math.max(0, selectTimeLeft)).padStart(2, '0')}`;
}

function populateRoster(role) {
  const list = role === 'all' ? HEROES : HEROES.filter(h => h.role === role);
  ui.heroGrid.innerHTML = list.map(hero => `
    <button class="hero-card ${hero.id === selectedHero.id ? 'selected' : ''}" data-hero="${hero.id}">
      <div class="card-art">${heroArt(hero)}</div>
      <span class="card-role">${hero.role.toUpperCase()}</span>
      <span class="card-lock">${hero.id === selectedHero.id ? '✓' : ''}</span>
      <span class="card-name">${hero.name}</span>
      <span class="card-tier">${'★'.repeat(4 - Math.min(3, hero.difficulty))}${'☆'.repeat(Math.min(3, hero.difficulty))}</span>
    </button>`).join('');
  $$('.hero-card').forEach(card => card.addEventListener('click', () => {
    selectHero(card.dataset.hero, window.innerWidth <= 860);
    Audio.play('click');
  }));
}

function selectHero(id, openDetail = false) {
  selectedHero = HERO_BY_ID[id] || HERO_BY_ID.shade;
  ui.detailArt.innerHTML = heroArt(selectedHero);
  ui.detailRole.textContent = selectedHero.role.toUpperCase();
  ui.detailName.textContent = selectedHero.name;
  ui.detailTitle.textContent = selectedHero.title;
  ui.detailLore.textContent = selectedHero.lore;
  ui.detailStats.innerHTML = [
    ['DAMAGE', selectedHero.stats.damage], ['DEFENSE', selectedHero.stats.defense], ['MOBILITY', selectedHero.stats.mobility]
  ].map(([label, val]) => `<div class="stat"><span>${label} <b>${val}</b></span><i><em style="width:${val * 10}%"></em></i></div>`).join('');
  ui.abilityPreview.innerHTML = selectedHero.abilities.map(a => `<div class="ab" title="${a.desc}"><b style="--ab-color:${a.color}">${abilityIcon(a)}</b><span>${a.name}</span></div>`).join('');
  $$('.hero-card').forEach(c => {
    const on = c.dataset.hero === id;
    c.classList.toggle('selected', on);
    const lock = c.querySelector('.card-lock'); if (lock) lock.textContent = on ? '✓' : '';
  });
  if (openDetail) $('.hero-detail').classList.add('open');
  Audio.play('click');
}

function lockHero() {
  clearInterval(selectTimerHandle);
  Audio.play('ability');
  showScreen(ui.loading);
  beginLoadingSequence();
}

const LOADING_TIPS = [
  'Tip: Destroy the enemy crystal to win. Towers must fall first.',
  'Tip: Last-hitting minions grants bonus gold. Every coin matters.',
  'Tip: The Ancient Turtle grants team gold. The Abyss Lord is even stronger.',
  'Tip: Recall to base when low. A dead hero gives the enemy free gold.',
  'Tip: Ultimate abilities unlock at level 4. Play safe until then.',
  'Tip: Build defense against burst damage. Immortal Plate can save your life.'
];

function beginLoadingSequence() {
  ui.loadingTip.textContent = pick(LOADING_TIPS);
  ui.loadingFill.style.width = '0%';
  ui.loadingStatus.textContent = 'MATCHING TEAMS…';
  const playerHero = selectedHero;
  const allyHeroes = HEROES.filter(h => h.id !== playerHero.id).sort(() => Math.random() - .5).slice(0, selectedMode === 'classic' ? 4 : 2);
  const enemyHeroes = HEROES.filter(h => h.id !== playerHero.id && !allyHeroes.includes(h)).sort(() => Math.random() - .5).slice(0, selectedMode === 'classic' ? 5 : 3);
  ui.loadingTeams.innerHTML = `
    <div class="loading-hero blue"><div class="mini-ava">${playerHero.name[0]}</div><b>${playerHero.name}</b></div>
    ${allyHeroes.map(h => `<div class="loading-hero blue"><div class="mini-ava">${h.name[0]}</div><b>${h.name}</b></div>`).join('')}
    ${enemyHeroes.map(h => `<div class="loading-hero red"><div class="mini-ava">${h.name[0]}</div><b>${h.name}</b></div>`).join('')}`;
  let progress = 0;
  const timer = setInterval(() => {
    progress += rand(7, 17);
    ui.loadingFill.style.width = `${Math.min(100, progress)}%`;
    if (progress > 30) ui.loadingStatus.textContent = 'SYNCING BATTLEFIELD…';
    if (progress > 68) ui.loadingStatus.textContent = 'DEPLOYING HEROES…';
    if (progress >= 100) {
      clearInterval(timer);
      ui.loadingFill.style.width = '100%';
      setTimeout(() => startMatch(), 350);
    }
  }, 190);
}

function showResult(victory, data) {
  ui.game.classList.add('hidden');
  showScreen(ui.result);
  ui.resultBg.style.background = victory
    ? 'radial-gradient(circle at 50% 35%, rgba(31,126,100,.55), transparent 60%), linear-gradient(150deg, #050c0b, #0b1d18)'
    : 'radial-gradient(circle at 50% 35%, rgba(126,31,45,.42), transparent 60%), linear-gradient(150deg, #0b0708, #1a0c0f)';
  ui.resultKicker.textContent = victory ? 'VICTORY' : 'DEFEAT';
  ui.resultTitle.textContent = victory ? 'GLORIOUS' : 'DEFEATED';
  ui.resultTitle.style.color = victory ? '#f8f2db' : '#ffc1c6';
  ui.resultSub.textContent = victory ? 'The enemy crystal has fallen. The arena is yours.' : 'Your crystal has shattered. The enemy claims the arena.';
  ui.resultBlue.textContent = data.blueKills;
  ui.resultRed.textContent = data.redKills;
  ui.resultDuration.textContent = formatTime(data.duration);
  ui.resultKda.textContent = `${data.kills} / ${data.deaths} / ${data.assists}`;
  ui.resultGold.textContent = Math.round(data.gold).toLocaleString();
  ui.resultDamage.textContent = Math.round(data.damage).toLocaleString();
  Audio.play(victory ? 'victory' : 'defeat');
}

/* ============================================================
   MENU EVENTS
   ============================================================ */

$('#quickPlayBtn').addEventListener('click', () => openHeroSelect(selectedMode));
$('#heroRosterBtn').addEventListener('click', () => openHeroSelect(selectedMode));
$('#backToMenu').addEventListener('click', () => {
  clearInterval(selectTimerHandle);
  showScreen(ui.menu);
});
$$('.mode-card').forEach(card => card.addEventListener('click', () => setMode(card.dataset.mode)));
$$('.rail-btn').forEach(btn => btn.addEventListener('click', () => {
  if (btn.dataset.rail === 'heroes') { openHeroSelect(selectedMode); return; }
  $$('.rail-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  toast(btn.dataset.rail === 'home' ? 'Welcome back, Vanguard.' : `${btn.textContent.replace(/[^A-Z]/g, '')} opens after the next season.`);
}));
$('#heroDots').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  featuredIndex = +b.dataset.idx; setMenuHero(FEATURED[featuredIndex]);
});
$$('#roleFilters button').forEach(btn => btn.addEventListener('click', () => {
  $$('#roleFilters button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateRoster(btn.dataset.role);
  Audio.play('click');
}));
$('#lockHeroBtn').addEventListener('click', lockHero);
$('#detailClose').addEventListener('click', () => $('.hero-detail').classList.remove('open'));
$$('.skin').forEach(s => s.addEventListener('click', () => {
  $$('.skin').forEach(x => x.classList.remove('active'));
  s.classList.add('active');
  const skin = +s.dataset.skin;
  selectedSkin = skin;
  const tint = ['#68e6cf', '#e2b65d', '#d46e9e'][skin];
  const hero = { ...selectedHero, color: tint, accent: tint };
  ui.detailArt.innerHTML = heroArt(hero, { skin });
  Audio.play('click');
}));
$('#settingsBtn').addEventListener('click', () => ui.settingsModal.classList.remove('hidden'));
$('#closeSettings').addEventListener('click', () => ui.settingsModal.classList.add('hidden'));
$('#settingsDone').addEventListener('click', () => ui.settingsModal.classList.add('hidden'));
$('#pauseSettingsBtn').addEventListener('click', () => ui.settingsModal.classList.remove('hidden'));
$('#soundBtn').addEventListener('click', e => {
  Audio.init();
  Audio.enabled = !Audio.enabled;
  e.currentTarget.classList.toggle('muted', !Audio.enabled);
  toast(Audio.enabled ? 'Sound enabled' : 'Sound muted');
});
$$('.toggle').forEach(t => t.addEventListener('click', () => {
  t.classList.toggle('on');
  const key = t.dataset.setting;
  if (key === 'sfx') { Audio.enabled = t.classList.contains('on'); }
  if (key === 'music') { Audio.music = t.classList.contains('on'); }
  if (key === 'shake') state.settings.shake = t.classList.contains('on');
  if (key === 'damage') state.settings.damage = t.classList.contains('on');
  Audio.play('click');
}));
$('#qualitySelect').addEventListener('change', e => { toast(`Graphics: ${e.target.value.toUpperCase()}`); });

document.addEventListener('pointerdown', () => {
  if (audioStarted) return;
  audioStarted = true;
  Audio.init();
}, { once: true });

setMenuHero('shade');
setMode('classic');

/* ============================================================
   GAME STATE
   ============================================================ */

const canvas = $('#gameCanvas');
const ctx = canvas.getContext('2d');
const mapCanvas = document.createElement('canvas');
mapCanvas.width = WORLD.w; mapCanvas.height = WORLD.h;
const mapCtx = mapCanvas.getContext('2d');

const state = {
  mode: 'classic', running: false, paused: false, ended: false, time: 0,
  heroes: [], minions: [], towers: [], monsters: [], projectiles: [], effects: [], texts: [],
  traps: [], feed: [], blueKills: 0, redKills: 0, waveTimer: 6, waveCount: 0,
  player: null, camera: { x: 1500, y: 1500 }, zoom: .72, shake: 0,
  mouse: { x: 0, y: 0, worldX: 0, worldY: 0, active: false },
  keys: {}, joystick: { active: false, dx: 0, dy: 0, id: null },
  lastFrame: 0, announceTimer: null, damageDone: 0, respawnHandle: null,
  channel: null, towerTotal: 7, quality: 'high', settings: { shake: true, damage: true },
  stats: { kills: 0, deaths: 0, assists: 0, gold: 0, damage: 0 }
};

function resetMatchState(mode) {
  Object.assign(state, {
    mode, running: false, paused: false, ended: false, time: 0,
    heroes: [], minions: [], towers: [], monsters: [], projectiles: [], effects: [], texts: [],
    traps: [], feed: [], blueKills: 0, redKills: 0, waveTimer: 5, waveCount: 0,
    player: null, camera: { x: 1500, y: 1500 }, zoom: .72, shake: 0,
    channel: null, damageDone: 0,
    stats: { kills: 0, deaths: 0, assists: 0, gold: 0, damage: 0 }
  });
  state.keys = {};
  state.joystick = { active: false, dx: 0, dy: 0, id: null };
  state.lastFrame = performance.now();
  ui.killFeed.innerHTML = '';
  ui.announce.classList.remove('show');
  ui.quickChat.innerHTML = '';
  $$('.modal').forEach(m => m.classList.add('hidden'));
}

const LANE_NAMES = { top: 'TOP', mid: 'MID', bot: 'BOT', jungle: 'JUNGLE', base: 'BASE' };
const CALLSIGNS = ['NOVA', 'RAVEN', 'GHOST', 'IRIS', 'TITAN', 'ONYX', 'ECHO', 'SABLE', 'VOLT', 'MICA', 'JADE', 'RIFT'];

function buildTeams() {
  const teamSize = state.mode === 'classic' ? 5 : 3;
  const pool = HEROES.filter(h => h.id !== selectedHero.id).sort(() => Math.random() - .5);
  const allies = pool.slice(0, teamSize - 1);
  const enemies = pool.slice(teamSize - 1, teamSize - 1 + teamSize);
  const blueLanes = state.mode === 'classic' ? ['mid', 'top', 'bot', 'bot', 'jungle'] : ['mid', 'mid', 'mid'];
  const redLanes = state.mode === 'classic' ? ['mid', 'top', 'bot', 'bot', 'jungle'] : ['mid', 'mid', 'mid'];
  const names = CALLSIGNS.slice().sort(() => Math.random() - .5);
  const blue = [{ hero: selectedHero, isPlayer: true, lane: 'mid', name: 'VANGUARD' }];
  allies.forEach((h, i) => blue.push({ hero: h, isPlayer: false, lane: blueLanes[i + 1], name: names[i] }));
  const red = enemies.map((h, i) => ({ hero: h, isPlayer: false, lane: redLanes[i], name: names[i + teamSize] }));
  return { blue, red };
}

function setupMatch() {
  resetMatchState(selectedMode);
  const teams = buildTeams();
  const basePositions = { blue: { x: BASES.blue.x, y: BASES.blue.y }, red: { x: BASES.red.x, y: BASES.red.y } };
  teams.blue.forEach((slot, i) => state.heroes.push(makeHero(slot, 'blue', i)));
  teams.red.forEach((slot, i) => state.heroes.push(makeHero(slot, 'red', i)));
  state.player = state.heroes.find(h => h.isPlayer);
  state.player.x = 520; state.player.y = 2460;

  const towerList = state.mode === 'classic' ? TOWER_POSITIONS : TOWER_POSITIONS.filter(t => t[1] === 'mid' || t[1] === 'base');
  towerList.forEach(([team, lane, x, y, tier]) => state.towers.push(makeTower(team, lane, x, y, tier)));
  state.towers.push(makeCrystal('blue', 300, 2700), makeCrystal('red', 2700, 300));
  state.towerTotal = state.towers.filter(t => t.team === 'blue' && t.type === 'tower').length;

  if (state.mode === 'classic') JUNGLE_CAMPS.forEach(c => state.monsters.push(makeMonster(c)));

  state.camera.x = state.player.x; state.camera.y = state.player.y;
  state.zoom = computeZoom();
  state.running = true;
  state.paused = false;
  state.lastFrame = performance.now();
  showScreen(ui.game);
  ui.game.classList.remove('hidden');
  const modeLabel = $('.score-label');
  if (modeLabel) modeLabel.textContent = state.mode === 'classic' ? 'CLASSIC 5V5' : 'BRAWL 3V3';
  buildAbilityButtons();
  buildItemSlots();
  buildScoreboard();
  updateHUD(true);
  announce(state.mode === 'classic' ? 'WELCOME TO THE ARENA' : 'BRAWL — FIRST BLOOD WINS THE CROWD', 'blue', 2600);
  setTimeout(() => announce('MINIONS DEPLOY IN 5 SECONDS', '', 1800), 900);
  if (innerWidth <= 700) setTimeout(() => toast('Drag the joystick to move · tap skills to fight'), 1800);
}

function makeHero(slot, team, index) {
  let def = slot.hero;
  if (slot.isPlayer && selectedSkin > 0 && SKIN_TINTS[selectedSkin]) {
    def = { ...def, color: SKIN_TINTS[selectedSkin].color, accent: SKIN_TINTS[selectedSkin].accent };
  }
  const base = def.base;
  const spawn = BASES[team];
  const angle = index * 1.1 + (team === 'blue' ? .4 : 3.5);
  const h = {
    id: uid(), kind: 'hero', def, heroId: def.id, name: slot.name, team, isPlayer: slot.isPlayer,
    lane: slot.lane, x: spawn.x + Math.cos(angle) * (45 + index * 12), y: spawn.y + Math.sin(angle) * (45 + index * 12),
    r: 22, level: 1, xp: 0, xpNext: 130, gold: 500, kills: 0, deaths: 0, assists: 0,
    hp: base.hp, maxHp: base.hp, mana: base.mana, maxMana: base.mana, atk: base.atk, armor: base.armor,
    magic: 0, range: base.range, speed: base.speed, as: base.as, crit: 0, lifesteal: 0, cdr: 0,
    alive: true, facing: team === 'blue' ? -.7 : 2.4, moveDir: { x: 0, y: 0 },
    attackCd: 0, respawnTimer: 0, cooldowns: [0, 0, 0, 0], items: [], shield: 0, shieldTimer: 0,
    slowUntil: 0, slowFactor: 1, stunUntil: 0, rootUntil: 0, speedBuff: 0, speedBuffUntil: 0,
    atkBuff: 0, atkBuffUntil: 0, asBuff: 0, asBuffUntil: 0, lastDamaged: 0, damageTaken: 0,
    contributors: new Map(), channel: 0, recallCd: 0, healCd: 0, pathIndex: 0, aiTimer: 0,
    goal: null, reviveUsed: false, spawnShield: 3, lastAttackTarget: null, cycloneUntil: 0,
    cycloneTick: 0, killsStreak: 0, isBot: !slot.isPlayer
  };
  if (team === 'red') h.pathIndex = 0;
  return h;
}

function makeTower(team, lane, x, y, tier) {
  const hp = tier === 3 ? 4800 : tier === 2 ? 3600 : 3000;
  return {
    id: uid(), kind: 'tower', type: 'tower', team, lane, x, y, tier,
    r: tier === 3 ? 56 : 44, hp, maxHp: hp, atk: tier === 3 ? 210 : tier === 2 ? 170 : 135,
    range: tier === 3 ? 470 : 430, armor: tier === 3 ? 65 : 45, attackCd: 0, alive: true,
    target: null, hitFlash: 0
  };
}

function makeCrystal(team, x, y) {
  return {
    id: uid(), kind: 'tower', type: 'crystal', team, lane: 'base', x, y, r: 62,
    hp: 7200, maxHp: 7200, atk: 0, range: 0, armor: 55, attackCd: 0, alive: true,
    invulnerable: true, hitFlash: 0, exposed: false
  };
}

function makeMonster(c) {
  return {
    id: uid(), kind: 'monster', type: 'monster', camp: c.id, team: 'neutral', name: c.name,
    x: c.x, y: c.y, homeX: c.x, homeY: c.y, r: c.r, hp: c.hp, maxHp: c.hp, atk: c.atk,
    armor: 18, range: 120, speed: 165, attackCd: 0, alive: true, respawnTimer: 0,
    aggro: null, buff: c.buff, color: c.color, leash: 440, hitFlash: 0
  };
}

/* ============================================================
   MAP RENDERING
   ============================================================ */

function seeded(seed) {
  let s = seed;
  return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
}

function tracePath(c, pts) {
  c.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2;
    const my = (pts[i][1] + pts[i + 1][1]) / 2;
    c.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  const last = pts[pts.length - 1];
  c.lineTo(last[0], last[1]);
}

function pointSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}
function distToLanes(x, y) {
  let best = 9999;
  for (const pts of Object.values(LANES)) {
    for (let i = 0; i < pts.length - 1; i++) best = Math.min(best, pointSegDist(x, y, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]));
  }
  return best;
}

function buildMap() {
  const c = mapCtx;
  const rng = seeded(77123);
  c.clearRect(0, 0, WORLD.w, WORLD.h);
  const bg = c.createLinearGradient(0, 0, WORLD.w, WORLD.h);
  bg.addColorStop(0, '#10251e'); bg.addColorStop(.5, '#0d211b'); bg.addColorStop(1, '#0a1a16');
  c.fillStyle = bg; c.fillRect(0, 0, WORLD.w, WORLD.h);

  // jungle mottling
  for (let i = 0; i < 950; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h, r = 12 + rng() * 60;
    c.fillStyle = `rgba(${30 + rng() * 30},${58 + rng() * 34},${42 + rng() * 20},${.05 + rng() * .1})`;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  }
  for (let i = 0; i < 500; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    c.fillStyle = `rgba(120,160,110,${.03 + rng() * .05})`;
    c.beginPath(); c.arc(x, y, 1 + rng() * 3, 0, Math.PI * 2); c.fill();
  }

  // river crossing the map
  const river = [[-80, 880], [520, 1160], [1100, 1560], [1500, 1880], [2050, 2230], [2680, 2460], [3100, 2880]];
  c.save();
  c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath(); tracePath(c, river); c.strokeStyle = 'rgba(3,11,13,.55)'; c.lineWidth = 198; c.stroke();
  c.beginPath(); tracePath(c, river); c.strokeStyle = '#123b41'; c.lineWidth = 172; c.stroke();
  const riverGrad = c.createLinearGradient(0, 700, 3000, 2800);
  riverGrad.addColorStop(0, '#175158'); riverGrad.addColorStop(.45, '#19666c'); riverGrad.addColorStop(1, '#103641');
  c.beginPath(); tracePath(c, river); c.strokeStyle = riverGrad; c.lineWidth = 152; c.stroke();
  c.beginPath(); tracePath(c, river); c.strokeStyle = 'rgba(126,226,228,.10)'; c.lineWidth = 112; c.stroke();
  c.beginPath(); tracePath(c, river); c.strokeStyle = 'rgba(190,255,255,.22)'; c.lineWidth = 4; c.stroke();
  for (let i = 0; i < 32; i++) {
    const t = i / 31;
    const x = 180 + t * 2700, y = 1020 + t * 1640;
    c.strokeStyle = `rgba(190,255,255,${.06 + rng() * .1})`; c.lineWidth = 1 + rng() * 2;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 40, y - 15, x + 90, y + 5); c.stroke();
  }
  c.restore();

  // lane underlay
  c.save(); c.lineCap = 'round'; c.lineJoin = 'round';
  for (const pts of Object.values(LANES)) {
    c.beginPath(); tracePath(c, pts); c.strokeStyle = 'rgba(2,9,7,.55)'; c.lineWidth = 138; c.stroke();
    c.beginPath(); tracePath(c, pts); c.strokeStyle = '#233225'; c.lineWidth = 122; c.stroke();
    c.beginPath(); tracePath(c, pts); c.strokeStyle = '#3a462e'; c.lineWidth = 104; c.stroke();
    c.beginPath(); tracePath(c, pts); c.strokeStyle = '#4b5136'; c.lineWidth = 88; c.stroke();
    c.beginPath(); tracePath(c, pts); c.strokeStyle = 'rgba(181,177,119,.09)'; c.lineWidth = 58; c.stroke();
  }
  c.restore();

  // lane texture stones
  for (let i = 0; i < 500; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (distToLanes(x, y) > 60) continue;
    c.fillStyle = `rgba(${90 + rng() * 50},${94 + rng() * 44},${62 + rng() * 30},${.08 + rng() * .12})`;
    c.beginPath(); c.ellipse(x, y, 4 + rng() * 14, 2 + rng() * 7, rng() * 3, 0, Math.PI * 2); c.fill();
  }

  // side jungle terrain patches
  const patches = [[620, 1520, 320], [1900, 820, 320], [1040, 620, 280], [2450, 1900, 300], [1500, 1250, 240], [1500, 1800, 260]];
  patches.forEach(([x, y, r]) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, 'rgba(41,82,55,.42)'); g.addColorStop(1, 'rgba(20,44,32,0)');
    c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
  });

  // base plazas
  drawBaseFloor(c, BASES.blue, '#52b7ff');
  drawBaseFloor(c, BASES.red, '#ff5d6c');

  // jungle camps ground markings
  JUNGLE_CAMPS.forEach(camp => {
    c.save();
    c.translate(camp.x, camp.y);
    c.strokeStyle = camp.color + '33'; c.lineWidth = 2;
    c.beginPath(); c.arc(0, 0, camp.r + 42, 0, Math.PI * 2); c.stroke();
    c.setLineDash([5, 9]); c.beginPath(); c.arc(0, 0, camp.r + 22, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
    c.fillStyle = camp.color + '10'; c.beginPath(); c.arc(0, 0, camp.r + 30, 0, Math.PI * 2); c.fill();
    c.restore();
  });

  // bushes
  const bushSpots = [
    [650, 1900], [350, 1200], [760, 850], [1200, 480], [1850, 520], [2250, 780], [2400, 1180],
    [2250, 1800], [1850, 2250], [1300, 2400], [760, 2180], [1180, 1300], [1750, 1720], [950, 1540], [2020, 1450]
  ];
  bushSpots.forEach(([x, y], i) => {
    for (let j = 0; j < 9; j++) {
      const bx = x + rand(-46, 46), by = y + rand(-28, 28), br = rand(15, 30);
      c.fillStyle = j % 2 ? 'rgba(22,58,36,.95)' : 'rgba(33,76,44,.9)';
      c.beginPath(); c.arc(bx, by, br, 0, Math.PI * 2); c.fill();
      c.fillStyle = 'rgba(105,158,82,.18)';
      c.beginPath(); c.arc(bx - 5, by - 5, br * .55, 0, Math.PI * 2); c.fill();
    }
  });

  // trees
  for (let i = 0; i < 230; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (distToLanes(x, y) < 160) continue;
    if (Math.hypot(x - BASES.blue.x, y - BASES.blue.y) < 430) continue;
    if (Math.hypot(x - BASES.red.x, y - BASES.red.y) < 430) continue;
    if (x < 60 || y < 60 || x > WORLD.w - 60 || y > WORLD.h - 60) continue;
    const r = 10 + rng() * 18;
    c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(x + 6, y + 7, r * .9, r * .5, 0, 0, Math.PI * 2); c.fill();
    c.fillStyle = `rgb(${20 + rng() * 14},${55 + rng() * 22},${35 + rng() * 16})`;
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
    c.fillStyle = `rgba(${74 + rng() * 40},${125 + rng() * 38},${64 + rng() * 24},.5)`;
    c.beginPath(); c.arc(x - r * .28, y - r * .3, r * .52, 0, Math.PI * 2); c.fill();
  }

  // rocks
  for (let i = 0; i < 70; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (distToLanes(x, y) < 120 || Math.hypot(x - BASES.blue.x, y - BASES.blue.y) < 360 || Math.hypot(x - BASES.red.x, y - BASES.red.y) < 360) continue;
    const r = 5 + rng() * 12;
    c.fillStyle = 'rgba(50,65,55,.7)'; c.beginPath(); c.ellipse(x, y, r, r * .65, rng() * 3, 0, Math.PI * 2); c.fill();
    c.fillStyle = 'rgba(130,146,124,.2)'; c.beginPath(); c.ellipse(x - 2, y - 2, r * .5, r * .25, 0, 0, Math.PI * 2); c.fill();
  }

  // border
  const border = c.createLinearGradient(0, 0, 0, 200);
  border.addColorStop(0, 'rgba(2,8,7,.9)'); border.addColorStop(1, 'rgba(2,8,7,0)');
  c.fillStyle = border; c.fillRect(0, 0, WORLD.w, 200);
  c.fillStyle = 'rgba(2,8,7,.35)'; c.fillRect(0, WORLD.h - 120, WORLD.w, 120);
  c.strokeStyle = 'rgba(233,189,103,.12)'; c.lineWidth = 2; c.strokeRect(4, 4, WORLD.w - 8, WORLD.h - 8);
}

function drawBaseFloor(c, base, color) {
  c.save(); c.translate(base.x, base.y);
  const g = c.createRadialGradient(0, 0, 10, 0, 0, 390);
  g.addColorStop(0, color + '2e'); g.addColorStop(.55, color + '0c'); g.addColorStop(1, 'transparent');
  c.fillStyle = g; c.beginPath(); c.arc(0, 0, 390, 0, Math.PI * 2); c.fill();
  c.strokeStyle = color + '3b'; c.lineWidth = 3;
  for (let r = 150; r < 360; r += 52) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); }
  c.strokeStyle = color + '20'; c.lineWidth = 1;
  for (let i = 0; i < 12; i++) { c.beginPath(); c.moveTo(Math.cos(i / 12 * 6.28) * 120, Math.sin(i / 12 * 6.28) * 120); c.lineTo(Math.cos(i / 12 * 6.28) * 370, Math.sin(i / 12 * 6.28) * 370); c.stroke(); }
  c.restore();
}

buildMap();

/* ============================================================
   INPUT
   ============================================================ */

function computeZoom() {
  const w = innerWidth, h = innerHeight;
  if (w < 700) return .54;
  return clamp(Math.min(w / 1700, h / 1000), .62, .82);
}

function resizeCanvas() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.floor(innerWidth * dpr);
  canvas.height = Math.floor(innerHeight * dpr);
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  state.zoom = computeZoom();
  ui.minimap.width = ui.minimap.clientWidth * 2 || 308;
  ui.minimap.height = ui.minimap.clientHeight * 2 || 308;
}
addEventListener('resize', resizeCanvas);
resizeCanvas();

addEventListener('keydown', e => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  state.keys[k] = true;
  if (!state.running || state.ended) return;
  if (k === 'tab') { e.preventDefault(); toggleScoreboard(); }
  if (k === 'escape') {
    if (!ui.settingsModal.classList.contains('hidden')) { ui.settingsModal.classList.add('hidden'); return; }
    togglePause();
  }
  if (k === 'b') toggleShop();
  if (k === 'q' || k === 'w' || k === 'e' || k === 'r') {
    const idx = { q: 0, w: 1, e: 2, r: 3 }[k];
    playerCast(idx);
  }
  if (k === 'f') doRecall();
  if (k === '1') doHeal();
  if (k === 'a') basicAttack();
});
addEventListener('keyup', e => { state.keys[e.key.toLowerCase()] = false; });
addEventListener('blur', () => { state.keys = {}; state.joystick.active = false; state.joystick.dx = 0; state.joystick.dy = 0; joyKnob.style.transform = 'translate(0,0)'; });

canvas.addEventListener('mousemove', e => {
  const rect = canvas.getBoundingClientRect();
  const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
  state.mouse.x = sx; state.mouse.y = sy; state.mouse.active = true;
  const cam = state.camera;
  state.mouse.worldX = cam.x + (sx - innerWidth / 2) / state.zoom;
  state.mouse.worldY = cam.y + (sy - innerHeight / 2) / state.zoom;
});
canvas.addEventListener('contextmenu', e => e.preventDefault());
canvas.addEventListener('pointerdown', e => {
  if (!state.running || state.ended || e.button === 2) return;
  state.mouse.active = true;
  state.mouse.x = e.clientX; state.mouse.y = e.clientY;
  state.mouse.worldX = state.camera.x + (e.clientX - innerWidth / 2) / state.zoom;
  state.mouse.worldY = state.camera.y + (e.clientY - innerHeight / 2) / state.zoom;
});

const joyZone = $('#joystickZone');
const joyKnob = $('#joystickKnob');
function updateJoystick(e) {
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  let dx = e.clientX - cx, dy = e.clientY - cy;
  const len = Math.hypot(dx, dy), max = rect.width * .3;
  if (len > max) { dx = dx / len * max; dy = dy / len * max; }
  joyKnob.style.transform = `translate(${dx}px,${dy}px)`;
  state.joystick.dx = dx / max;
  state.joystick.dy = dy / max;
}
joyZone.addEventListener('pointerdown', e => {
  e.preventDefault();
  joyZone.setPointerCapture(e.pointerId);
  state.joystick.active = true;
  state.joystick.id = e.pointerId;
  updateJoystick(e);
});
joyZone.addEventListener('pointermove', e => {
  if (!state.joystick.active || state.joystick.id !== e.pointerId) return;
  updateJoystick(e);
});
function endJoystick(e) {
  if (state.joystick.id !== e.pointerId) return;
  state.joystick.active = false; state.joystick.id = null;
  state.joystick.dx = 0; state.joystick.dy = 0;
  joyKnob.style.transform = 'translate(0,0)';
}
joyZone.addEventListener('pointerup', endJoystick);
joyZone.addEventListener('pointercancel', endJoystick);

function buildAbilityButtons() {
  const hero = state.player;
  if (!hero) return;
  ui.abilityButtons.innerHTML = hero.def.abilities.map((a, i) => `
    <button class="skill-btn ${i === 3 ? 'ultimate' : ''}" data-ability="${i}" aria-label="${a.name}" style="--ab-color:${a.color}">
      <span class="skill-key">${a.key}</span>
      <span class="skill-glyph">${abilityIcon(a)}</span>
      <small>${a.name.split(' ')[0].toUpperCase()}</small>
      <span class="cd-mask">0</span>
    </button>`).join('');
  $$('#abilityButtons .skill-btn').forEach(btn => btn.addEventListener('click', () => playerCast(+btn.dataset.ability)));
}

function buildItemSlots() {
  ui.itemSlots.innerHTML = Array.from({ length: 6 }, (_, i) => `<div class="item-slot" data-slot="${i}">·</div>`).join('');
}

function playerCast(index) {
  const p = state.player;
  if (!p || !p.alive || state.paused || state.ended) return;
  if (p.level < index + 1) { toast(`${p.def.abilities[index].name} unlocks at level ${index + 1}`); return; }
  if (p.cooldowns[index] > 0) return;
  if (p.mana < p.def.abilities[index].mana) { toast('Not enough mana'); return; }
  const aim = getAimPoint(p, p.def.abilities[index]);
  castAbility(p, index, aim);
}

function getAimPoint(hero, ability) {
  if (state.mouse.active && innerWidth > 700) {
    const d = Math.hypot(state.mouse.worldX - hero.x, state.mouse.worldY - hero.y);
    const max = ability.range || 300;
    if (d > max) return { x: hero.x + (state.mouse.worldX - hero.x) / d * max, y: hero.y + (state.mouse.worldY - hero.y) / d * max };
    return { x: state.mouse.worldX, y: state.mouse.worldY };
  }
  const t = findNearestEnemy(hero, (ability.range || 400) + 80, true);
  if (t) return { x: t.x, y: t.y };
  return { x: hero.x + Math.cos(hero.facing) * (ability.range || 300), y: hero.y + Math.sin(hero.facing) * (ability.range || 300) };
}

/* ============================================================
   COMBAT HELPERS
   ============================================================ */

function allEntities() { return [...state.heroes, ...state.minions, ...state.towers, ...state.monsters]; }
function aliveOf(team, includeNeutral = false) {
  return allEntities().filter(e => e.alive && (e.team === team || (includeNeutral && e.team === 'neutral')));
}
function enemiesOf(team, includeNeutral = false) {
  return allEntities().filter(e => e.alive && ((e.team !== team && e.team !== 'neutral') || (includeNeutral && e.team === 'neutral')));
}
function findNearestEnemy(source, range, includeNeutral = false, filterFn = null) {
  let best = null, bd = range;
  for (const e of enemiesOf(source.team, includeNeutral)) {
    if (filterFn && !filterFn(e)) continue;
    const d = Math.hypot(e.x - source.x, e.y - source.y) - (e.r || 0);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
function findNearestAlly(source, range, includeSelf = false) {
  let best = null, bd = range;
  for (const e of state.heroes) {
    if (!e.alive || e.team !== source.team || (!includeSelf && e === source)) continue;
    const d = Math.hypot(e.x - source.x, e.y - source.y);
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}

function recalcHero(hero, healDelta = false) {
  const b = hero.def.base;
  const it = hero.items.reduce((acc, id) => {
    const item = ITEMS.find(i => i.id === id);
    if (item) for (const k in item.stats) acc[k] = (acc[k] || 0) + item.stats[k];
    return acc;
  }, {});
  const oldMax = hero.maxHp;
  hero.maxHp = Math.round(b.hp + (hero.level - 1) * 92 + (it.hp || 0));
  hero.maxMana = Math.round(b.mana + (hero.level - 1) * 28 + (it.mana || 0));
  hero.atk = Math.round(b.atk + (hero.level - 1) * 6.2 + (it.atk || 0));
  hero.armor = Math.round(b.armor + (hero.level - 1) * 2.2 + (it.armor || 0));
  hero.mr = Math.round(16 + (hero.level - 1) * 1.6 + (it.mr || 0));
  hero.magic = Math.round((it.magic || 0) + (hero.level - 1) * 3);
  hero.range = b.range;
  hero.speed = b.speed + (it.speed || 0);
  hero.as = b.as * (1 + (it.as || 0));
  hero.crit = it.crit || 0;
  hero.lifesteal = it.lifesteal || 0;
  hero.cdr = Math.min(.35, it.cdr || 0);
  hero.reviveItem = !!it.revive;
  if (healDelta) hero.hp = Math.min(hero.maxHp, hero.hp + (hero.maxHp - oldMax));
  hero.hp = Math.min(hero.hp, hero.maxHp);
  hero.mana = Math.min(hero.mana, hero.maxMana);
}

function gainXP(hero, amount) {
  if (!hero.alive || hero.level >= 15) return;
  hero.xp += amount;
  while (hero.xp >= hero.xpNext && hero.level < 15) {
    hero.xp -= hero.xpNext;
    hero.level++;
    hero.xpNext = Math.round(130 + hero.level * 92);
    recalcHero(hero, true);
    hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * .18);
    hero.mana = Math.min(hero.maxMana, hero.mana + hero.maxMana * .2);
    addEffect({ kind: 'level', x: hero.x, y: hero.y, r: 70, color: hero.def.color, life: .8 });
    if (hero.isPlayer) {
      announce(`LEVEL ${hero.level}`, 'blue', 1000);
      Audio.play('level');
    }
  }
}

function addText(x, y, text, color = '#fff', size = 12) {
  if (!state.settings.damage && /^\d/.test(text)) return;
  state.texts.push({ x, y, text, color, size, life: .9, maxLife: .9, vy: -42 });
}

function addEffect(opts) {
  state.effects.push({ life: opts.life || .5, maxLife: opts.life || .5, ...opts });
}

function dealDamage(source, target, amount, opts = {}) {
  if (!target || !target.alive) return 0;
  if (target.type === 'crystal' && target.invulnerable) {
    addText(target.x, target.y - 60, 'INVULNERABLE', '#e9bd67', 11);
    return 0;
  }
  const owner = source?.kind === 'hero' ? source : source?.owner;
  const resist = opts.magic ? (target.mr || 0) : (target.armor || 0);
  let dmg = amount * (100 / (100 + resist));
  let crit = false;
  if (!opts.noCrit && owner?.crit && Math.random() < owner.crit) { dmg *= 1.75; crit = true; }
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, dmg);
    target.shield -= absorbed; dmg -= absorbed;
    if (absorbed > 0) addText(target.x + rand(-8, 8), target.y - 45, `-${Math.round(absorbed)}`, '#b8e4ff', 10);
  }
  target.hp -= dmg;
  target.lastDamaged = state.time;
  if (target.isPlayer && state.channel > 0) { state.channel = 0; toast('Recall interrupted'); }
  if (target.kind === 'monster' && owner) target.aggro = owner;
  target.hitFlash = .12;
  target.damageTaken = (target.damageTaken || 0) + dmg;
  if (owner) {
    owner.damageDealt = (owner.damageDealt || 0) + dmg;
    if (target.kind === 'hero') target.contributors.set(owner.id, state.time);
  }
  if (state.settings.damage) addText(target.x + rand(-7, 7), target.y - 38, `${crit ? '✦' : ''}${Math.round(dmg)}`, crit ? '#ffe08a' : (opts.magic ? '#c9b1ff' : '#f4f6ee'), crit ? 15 : 11);
  if (opts.slow) { target.slowUntil = Math.max(target.slowUntil || 0, state.time + opts.slowDur); target.slowFactor = 1 - opts.slow; }
  if (opts.stun) target.stunUntil = Math.max(target.stunUntil || 0, state.time + opts.stun);
  if (opts.root) target.rootUntil = Math.max(target.rootUntil || 0, state.time + opts.root);
  if (owner && owner.lifesteal && opts.basic) {
    const heal = dmg * owner.lifesteal;
    owner.hp = Math.min(owner.maxHp, owner.hp + heal);
  }
  if (target.kind === 'hero') target.lastAttacker = owner || source;
  if (target.hp <= 0) killEntity(target, owner || source);
  return dmg;
}

function healHero(hero, amount, source) {
  if (!hero.alive) return;
  const before = hero.hp;
  hero.hp = Math.min(hero.maxHp, hero.hp + amount);
  if (hero.hp > before) addText(hero.x, hero.y - 50, `+${Math.round(hero.hp - before)}`, '#7dffb2', 12);
}

function shieldHero(hero, amount) {
  if (!hero.alive) return;
  hero.shield = Math.max(hero.shield || 0, amount);
  hero.shieldTimer = 3.5;
  addEffect({ kind: 'shield', x: hero.x, y: hero.y, r: 40, color: '#b9e7ff', life: .7 });
}

function killEntity(target, source) {
  if (!target.alive) return;
  const owner = source?.kind === 'hero' ? source : source?.owner;
  if (target.kind === 'hero' && target.reviveItem && !target.reviveUsed) {
    target.reviveUsed = true;
    target.hp = target.maxHp * .4;
    target.shield = target.maxHp * .15;
    target.shieldTimer = 3;
    target.stunUntil = state.time + 1.2;
    addEffect({ kind: 'level', x: target.x, y: target.y, r: 90, color: '#ffd277', life: 1.2 });
    addFeed(`${target.name}  ✦  IMMORTAL PLATE`, target.team, '✦');
    if (target.isPlayer) announce('IMMORTAL PLATE TRIGGERED', 'blue', 1600);
    Audio.play('level');
    return;
  }
  target.alive = false;
  target.hp = 0;
  if (target.kind === 'hero') {
    target.deaths++;
    target.killsStreak = 0;
    target.respawnTimer = state.mode === 'brawl' ? 5 + target.level * 1.2 : 6 + target.level * 1.7;
    target.channel = 0;
    target.shield = 0;
    addEffect({ kind: 'death', x: target.x, y: target.y, r: 64, color: target.def.color, life: 1 });
    if (owner && owner.team !== target.team) {
      owner.kills++;
      owner.killsStreak = (owner.killsStreak || 0) + 1;
      const bounty = 240 + Math.min(300, owner.killsStreak * 35);
      owner.gold += bounty;
      if (owner.isPlayer) { state.stats.kills++; state.stats.gold += bounty; }
      gainXP(owner, 180 + target.level * 22);
      // assists
      target.contributors.forEach((t, id) => {
        if (state.time - t > 9) return;
        const ally = state.heroes.find(h => h.id === id);
        if (ally && ally !== owner && ally.team === owner.team && ally.alive) {
          ally.assists++; ally.gold += 120;
          if (ally.isPlayer) { state.stats.assists++; state.stats.gold += 120; }
          gainXP(ally, 80);
        }
      });
      addKillFeed(owner, target);
      if (state.blueKills + state.redKills === 0) announce('FIRST BLOOD', 'kill', 1700);
      if (owner.killsStreak === 3) announce(`${owner.name} — KILLING SPREE`, owner.team, 1600);
      if (owner.killsStreak === 5) announce(`${owner.name} — UNSTOPPABLE`, owner.team, 1900);
      if (owner.isPlayer) {
        announce(owner.killsStreak >= 3 ? `${owner.killsStreak} KILL STREAK` : `SLAIN ${target.name}`, 'blue', 1200);
        Audio.play('kill');
      } else if (target.isPlayer) {
        announce('YOU HAVE FALLEN', 'kill', 1700);
        Audio.play('death');
      }
    } else if (target.isPlayer) {
      announce('YOU HAVE FALLEN', 'kill', 1700);
      Audio.play('death');
    }
    if (target.team === 'blue') state.redKills++; else state.blueKills++;
    if (target.isPlayer) state.stats.deaths++;
  } else if (target.kind === 'minion') {
    if (owner) {
      owner.gold += 38;
      gainXP(owner, 44);
      if (owner.isPlayer) { state.stats.gold += 38; Audio.play('gold'); }
    }
    // nearby allied heroes share a little xp
    state.heroes.forEach(h => {
      if (h.alive && h.team !== target.team && Math.hypot(h.x - target.x, h.y - target.y) < 650) gainXP(h, 9);
    });
    addEffect({ kind: 'death', x: target.x, y: target.y, r: 20, color: target.team === 'blue' ? '#52b7ff' : '#ff5d6c', life: .45 });
  } else if (target.kind === 'monster') {
    target.respawnTimer = target.buff === 'lord' ? 150 : target.buff === 'turtle' ? 110 : 75;
    if (owner) {
      owner.gold += target.buff ? 220 : 90;
      gainXP(owner, target.buff ? 220 : 90);
      if (owner.isPlayer) { state.stats.gold += target.buff ? 220 : 90; Audio.play('gold'); }
      if (target.buff === 'blue' || target.buff === 'red') {
        owner.speedBuff = 1.15; owner.speedBuffUntil = state.time + 70;
        addEffect({ kind: 'buff', x: owner.x, y: owner.y, r: 55, color: target.color, life: 1 });
      }
    }
    addEffect({ kind: 'death', x: target.x, y: target.y, r: 38, color: target.color, life: .8 });
    announce(`${target.name} SLAIN`, '', 1000);
  } else if (target.kind === 'tower') {
    if (target.type === 'crystal') {
      endGame(target.team === 'red');
      return;
    }
    const teamName = target.team === 'blue' ? 'BLUE' : 'RED';
    addEffect({ kind: 'tower', x: target.x, y: target.y, r: 100, color: target.team === 'blue' ? '#52b7ff' : '#ff5d6c', life: 1.2 });
    addFeed(`${teamName} TOWER DESTROYED`, target.team === 'blue' ? 'red' : 'blue', '⌂');
    announce(`${teamName} TOWER DESTROYED`, target.team === 'blue' ? 'kill' : 'blue', 1600);
    Audio.play('tower');
    state.heroes.forEach(h => {
      if (h.alive && h.team !== target.team && Math.hypot(h.x - target.x, h.y - target.y) < 850) {
        h.gold += 280; gainXP(h, 140);
        if (h.isPlayer) { state.stats.gold += 280; toast('+280 gold · Tower destroyed'); }
      }
    });
    if (target.tier === 3) {
      const crystal = state.towers.find(t => t.team === target.team && t.type === 'crystal');
      if (crystal) { crystal.invulnerable = false; crystal.exposed = true; announce('ENEMY CRYSTAL EXPOSED', target.team === 'blue' ? 'blue' : 'kill', 1900); }
    }
  }
}

function addKillFeed(killer, victim) {
  addFeed(`${killer.name}  ⚔  ${victim.name}`, killer.team, '✹');
}

function addFeed(text, team, icon) {
  state.feed.unshift({ text, team, icon });
  state.feed = state.feed.slice(0, 5);
  ui.killFeed.innerHTML = state.feed.map(f => `<div class="feed-item ${f.team}"><span class="feed-icon">${f.icon}</span><b>${f.text}</b></div>`).join('');
}

/* ============================================================
   ABILITIES
   ============================================================ */

function abilityPower(hero, a) {
  return (a.damage || 0) + hero.atk * .42 + hero.magic * .68 + hero.level * 7;
}

function areaDamage(owner, x, y, radius, amount, opts = {}) {
  const targets = enemiesOf(owner.team, true);
  let hits = 0;
  targets.forEach(t => {
    const d = Math.hypot(t.x - x, t.y - y) - (t.r || 0) * .5;
    if (d <= radius) { dealDamage(owner, t, amount, opts); hits++; }
  });
  return hits;
}

function castAbility(hero, index, aim) {
  const a = hero.def.abilities[index];
  if (!a || !hero.alive) return;
  if (hero.level < index + 1) { if (hero.isPlayer) toast(`Unlocks at level ${index + 1}`); return; }
  if (hero.cooldowns[index] > 0 || hero.mana < a.mana) return;
  if (hero.stunUntil > state.time) return;
  hero.cooldowns[index] = a.cd * (1 - hero.cdr);
  hero.mana -= a.mana;
  if (hero.isPlayer) state.channel = null;
  const dx = aim.x - hero.x, dy = aim.y - hero.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const angle = Math.atan2(dy, dx);
  hero.facing = angle;
  const power = abilityPower(hero, a);
  const color = a.color || hero.def.color;
  Audio.play(index === 3 ? 'ultimate' : 'ability');
  if (index === 3) state.shake = state.settings.shake ? 7 : 0;

  switch (a.kind) {
    case 'cone': {
      const range = a.range || 300;
      addEffect({ kind: 'cone', x: hero.x, y: hero.y, r: range, angle, spread: a.angle, color, life: .38 });
      enemiesOf(hero.team, true).forEach(t => {
        const d = Math.hypot(t.x - hero.x, t.y - hero.y);
        if (d > range + (t.r || 0)) return;
        let da = Math.atan2(t.y - hero.y, t.x - hero.x) - angle;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < (a.angle || 1.2) / 2) dealDamage(hero, t, power, { magic: hero.role === 'Mage' });
      });
      break;
    }
    case 'selfAoe': {
      addEffect({ kind: 'ring', x: hero.x, y: hero.y, r: a.radius, color, life: .55, width: 8 });
      addEffect({ kind: 'burst', x: hero.x, y: hero.y, r: a.radius * .8, color, life: .4 });
      areaDamage(hero, hero.x, hero.y, a.radius, power, { magic: hero.def.role === 'Mage', slow: a.slow, slowDur: a.slowDur, stun: a.stun });
      state.shake = state.settings.shake ? 5 : 0;
      break;
    }
    case 'aoe': {
      const x = hero.x + ux * Math.min(len, a.range), y = hero.y + uy * Math.min(len, a.range);
      addEffect({ kind: 'ring', x, y, r: a.radius, color, life: .5, width: 5 });
      addEffect({ kind: 'burst', x, y, r: a.radius * .85, color, life: .5 });
      areaDamage(hero, x, y, a.radius, power, { magic: true, slow: a.slow, slowDur: a.slowDur, stun: a.stun });
      break;
    }
    case 'line': {
      const x = hero.x + ux * a.range * .5, y = hero.y + uy * a.range * .5;
      addEffect({ kind: 'beam', x: hero.x, y: hero.y, x2: hero.x + ux * a.range, y2: hero.y + uy * a.range, width: a.width, color, life: .45 });
      enemiesOf(hero.team, true).forEach(t => {
        const d = pointSegDist(t.x, t.y, hero.x, hero.y, hero.x + ux * a.range, hero.y + uy * a.range);
        if (d < (a.width || 70) / 2 + (t.r || 0)) dealDamage(hero, t, power, { magic: hero.def.role === 'Mage', slow: a.slow, slowDur: a.slowDur });
      });
      break;
    }
    case 'projectile': {
      spawnProjectile(hero, {
        x: hero.x, y: hero.y, vx: ux * a.speed, vy: uy * a.speed,
        range: a.range, radius: a.radius || 16, damage: power, color,
        pierce: !!a.pierce, slow: a.slow, slowDur: a.slowDur, stun: a.stun,
        splash: a.splash, magic: hero.def.role === 'Mage'
      });
      break;
    }
    case 'dash': {
      const dashLen = Math.min(len, a.range);
      const startX = hero.x, startY = hero.y;
      const endX = clamp(hero.x + ux * dashLen, 60, WORLD.w - 60);
      const endY = clamp(hero.y + uy * dashLen, 60, WORLD.h - 60);
      addEffect({ kind: 'dash', x: startX, y: startY, x2: endX, y2: endY, color, life: .3, width: 22 });
      enemiesOf(hero.team, true).forEach(t => {
        if (pointSegDist(t.x, t.y, startX, startY, endX, endY) < 44 + (t.r || 0)) {
          dealDamage(hero, t, power, { stun: a.stun, slow: a.slow, slowDur: a.slowDur, basic: false });
        }
      });
      hero.x = endX; hero.y = endY;
      if (a.buffAs) { hero.asBuff = a.buffAs; hero.asBuffUntil = state.time + (a.duration || 3); }
      addEffect({ kind: 'burst', x: endX, y: endY, r: 30, color, life: .3 });
      break;
    }
    case 'blink': {
      const dashLen = Math.min(len, a.range);
      const dir = a.backwards ? -1 : 1;
      const endX = clamp(hero.x + ux * dashLen * dir, 60, WORLD.w - 60);
      const endY = clamp(hero.y + uy * dashLen * dir, 60, WORLD.h - 60);
      addEffect({ kind: 'blink', x: hero.x, y: hero.y, x2: endX, y2: endY, color, life: .4 });
      hero.x = endX; hero.y = endY;
      if (a.shield) shieldHero(hero, a.shield);
      if (a.damage) areaDamage(hero, endX, endY, 70, power * .7, { magic: true });
      if (a.buffAs) { hero.asBuff = a.buffAs; hero.asBuffUntil = state.time + (a.duration || 3); }
      break;
    }
    case 'leap': {
      const x = clamp(hero.x + ux * Math.min(len, a.range), 60, WORLD.w - 60);
      const y = clamp(hero.y + uy * Math.min(len, a.range), 60, WORLD.h - 60);
      addEffect({ kind: 'blink', x: hero.x, y: hero.y, x2: x, y2: y, color, life: .35 });
      hero.x = x; hero.y = y;
      addEffect({ kind: 'ring', x, y, r: a.radius, color, life: .5, width: 7 });
      addEffect({ kind: 'burst', x, y, r: a.radius, color, life: .4 });
      areaDamage(hero, x, y, a.radius, power, { stun: a.stun, magic: false });
      state.shake = state.settings.shake ? 6 : 0;
      break;
    }
    case 'buff': {
      if (a.shield) shieldHero(hero, a.shield + hero.maxHp * .04);
      if (a.speed) { hero.speedBuff = a.speed; hero.speedBuffUntil = state.time + (a.duration || 3); }
      if (a.buffAtk) { hero.atkBuff = a.buffAtk; hero.atkBuffUntil = state.time + (a.duration || 4); }
      if (a.buffAs) { hero.asBuff = a.buffAs; hero.asBuffUntil = state.time + (a.duration || 4); }
      addEffect({ kind: 'buff', x: hero.x, y: hero.y, r: 58, color, life: .8 });
      break;
    }
    case 'healBurst': {
      healHero(hero, a.heal + hero.magic * .4, hero);
      const ally = findNearestAlly(hero, a.range, false);
      if (ally) healHero(ally, a.heal * .8 + hero.magic * .35, hero);
      addEffect({ kind: 'heal', x: hero.x, y: hero.y, r: a.radius, color, life: .8 });
      areaDamage(hero, hero.x, hero.y, a.radius, power, { magic: true });
      break;
    }
    case 'allyShield': {
      shieldHero(hero, a.shield);
      hero.speedBuff = a.speed; hero.speedBuffUntil = state.time + (a.duration || 3);
      const ally = findNearestAlly(hero, a.range, false);
      if (ally) { shieldHero(ally, a.shield); ally.speedBuff = a.speed; ally.speedBuffUntil = state.time + (a.duration || 3); }
      addEffect({ kind: 'heal', x: hero.x, y: hero.y, r: 80, color, life: .7 });
      break;
    }
    case 'sanctuary': {
      const x = hero.x + ux * Math.min(len, a.range), y = hero.y + uy * Math.min(len, a.range);
      addEffect({ kind: 'sanctuary', x, y, r: a.radius, color, life: a.duration });
      state.heroes.forEach(h => {
        if (h.alive && h.team === hero.team && Math.hypot(h.x - x, h.y - y) < a.radius) {
          healHero(h, a.heal, hero);
          h.speedBuff = 1.2; h.speedBuffUntil = state.time + a.duration;
        }
      });
      break;
    }
    case 'meteor': {
      const x = hero.x + ux * Math.min(len, a.range), y = hero.y + uy * Math.min(len, a.range);
      state.effects.push({ kind: 'meteor', x, y, r: a.radius, color, life: (a.delay || 1) + .5, maxLife: (a.delay || 1) + .5, delay: a.delay || 1, timer: a.delay || 1, damage: power, owner: hero, team: hero.team });
      addEffect({ kind: 'target', x, y, r: a.radius, color, life: a.delay || 1 });
      break;
    }
    case 'trap': {
      const x = hero.x + ux * Math.min(len, a.range), y = hero.y + uy * Math.min(len, a.range);
      state.traps.push({ x, y, r: a.radius, team: hero.team, owner: hero, damage: power, root: a.root, color, armed: true, life: 20 });
      addEffect({ kind: 'target', x, y, r: a.radius, color, life: .6 });
      break;
    }
    case 'execute': {
      const targets = enemiesOf(hero.team).filter(e => e.kind === 'hero' && Math.hypot(e.x - hero.x, e.y - hero.y) <= a.range);
      targets.sort((a1, b1) => a1.hp - b1.hp);
      const target = targets[0];
      if (target) {
        addEffect({ kind: 'blink', x: hero.x, y: hero.y, x2: target.x - 34, y2: target.y, color, life: .25 });
        hero.x = target.x - 34 * Math.sign(target.x - hero.x || 1); hero.y = target.y;
        hero.facing = angleTo(hero, target);
        const dmg = power + (target.maxHp - target.hp) * (a.executeBonus || 0);
        addEffect({ kind: 'slash', x: target.x, y: target.y, r: 65, angle: hero.facing, color, life: .4 });
        dealDamage(hero, target, dmg, {});
      } else {
        toast('No enemy hero in range');
      }
      break;
    }
    case 'cyclone': {
      hero.cycloneUntil = state.time + a.duration;
      hero.cycloneTick = 0;
      hero.cycloneDamage = power;
      hero.cycloneRadius = a.radius;
      hero.cycloneColor = color;
      addEffect({ kind: 'ring', x: hero.x, y: hero.y, r: a.radius, color, life: a.duration, width: 3, follow: hero });
      break;
    }
    case 'barrage': {
      for (let i = 0; i < a.count; i++) {
        const x = hero.x + ux * (a.range * (i + 1) / (a.count + 1)) + rand(-20, 20);
        const y = hero.y + uy * (a.range * (i + 1) / (a.count + 1)) + rand(-20, 20);
        state.effects.push({ kind: 'meteor', x, y, r: a.radius, color, life: .55 + i * .18, maxLife: .55 + i * .18, delay: .55 + i * .18, timer: .55 + i * .18, damage: power * .85, owner: hero, team: hero.team });
      }
      break;
    }
  }
}

function spawnProjectile(owner, opts) {
  state.projectiles.push({
    id: uid(), x: opts.x, y: opts.y, vx: opts.vx, vy: opts.vy, radius: opts.radius,
    range: opts.range, traveled: 0, team: owner.team, owner, damage: opts.damage,
    color: opts.color, pierce: opts.pierce, hit: new Set(), slow: opts.slow,
    slowDur: opts.slowDur, stun: opts.stun, splash: opts.splash, magic: opts.magic,
    kind: 'skillshot', life: 3
  });
}

/* ============================================================
   GAME UPDATE
   ============================================================ */

function moveHero(hero, dx, dy, dt, speedMult = 1) {
  if (!hero.alive) return;
  if (hero.stunUntil > state.time || hero.rootUntil > state.time) return;
  const len = Math.hypot(dx, dy);
  if (len < .01) return;
  let speed = hero.speed * speedMult;
  if (hero.slowUntil > state.time) speed *= hero.slowFactor || .6;
  if (hero.speedBuffUntil > state.time) speed *= hero.speedBuff || 1;
  hero.x = clamp(hero.x + dx / len * speed * dt, 55, WORLD.w - 55);
  hero.y = clamp(hero.y + dy / len * speed * dt, 55, WORLD.h - 55);
  hero.facing = Math.atan2(dy, dx);
}

function playerUpdate(dt) {
  const p = state.player;
  if (!p || !p.alive) return;
  let dx = 0, dy = 0;
  if (state.keys.w || state.keys.arrowup) dy -= 1;
  if (state.keys.s || state.keys.arrowdown) dy += 1;
  if (state.keys.a || state.keys.arrowleft) dx -= 1;
  if (state.keys.d || state.keys.arrowright) dx += 1;
  if (state.joystick.active) { dx += state.joystick.dx; dy += state.joystick.dy; }
  if (Math.hypot(dx, dy) > .08) {
    moveHero(p, dx, dy, dt);
    if (state.channel > 0) { state.channel = 0; toast('Recall interrupted'); }
  }
  if (p.attackCd <= 0 && p.stunUntil < state.time) {
    const target = findAutoTarget(p, p.range + 55);
    if (target) attackTarget(p, target);
  }
}

function findAutoTarget(hero, range) {
  const candidates = enemiesOf(hero.team).filter(e => {
    if (e.type === 'crystal' && e.invulnerable) return false;
    return Math.hypot(e.x - hero.x, e.y - hero.y) - (e.r || 0) <= range;
  });
  if (!candidates.length) return null;
  candidates.sort((a, b) => {
    const weight = e => e.kind === 'hero' ? 0 : e.kind === 'minion' ? 1 : e.kind === 'tower' ? 2 : 3;
    return weight(a) - weight(b) || Math.hypot(a.x - hero.x, a.y - hero.y) - Math.hypot(b.x - hero.x, b.y - hero.y);
  });
  return candidates[0];
}

function attackTarget(hero, target) {
  if (!hero.alive || !target || !target.alive) return;
  const d = Math.hypot(target.x - hero.x, target.y - hero.y);
  if (d > hero.range + (target.r || 0) + 10) return;
  const asBonus = hero.asBuffUntil > state.time ? hero.asBuff : 1;
  hero.attackCd = 1 / Math.max(.3, hero.as * asBonus);
  hero.facing = angleTo(hero, target);
  const damage = hero.atk * (1 + (hero.atkBuffUntil > state.time ? hero.atkBuff : 0));
  if (hero.range > 260) {
    state.projectiles.push({
      id: uid(), kind: 'auto', x: hero.x, y: hero.y, target, speed: 1200,
      team: hero.team, owner: hero, damage, color: hero.def.color, radius: 7,
      life: 2, hit: new Set()
    });
    addEffect({ kind: 'muzzle', x: hero.x + Math.cos(hero.facing) * 25, y: hero.y + Math.sin(hero.facing) * 25, r: 12, color: hero.def.color, life: .12, angle: hero.facing });
  } else {
    dealDamage(hero, target, damage, { basic: true });
    addEffect({ kind: 'slash', x: hero.x + Math.cos(hero.facing) * 36, y: hero.y + Math.sin(hero.facing) * 36, r: 36, angle: hero.facing, color: hero.def.color, life: .2 });
    Audio.play('attack');
  }
  if (target.kind === 'hero') Audio.play('hit');
}

function basicAttack() {
  const p = state.player;
  if (!p || !p.alive || state.paused) return;
  const target = findAutoTarget(p, p.range + 90);
  if (target) attackTarget(p, target);
  else {
    const t = findNearestEnemy(p, 700, true);
    if (t) { p.facing = angleTo(p, t); addEffect({ kind: 'target', x: t.x, y: t.y, r: 24, color: '#e9bd67', life: .5 }); }
  }
}

function lanePathFor(hero) {
  if (hero.lane === 'jungle' && state.mode === 'classic') {
    return hero.team === 'blue'
      ? [[760, 1990], [900, 1600], [1250, 1500], [1500, 1900], [1900, 2050], [2150, 1700], [1800, 1300], [1450, 1600], [1200, 2000]]
      : [[2240, 1010], [2100, 1400], [1750, 1500], [1500, 1100], [1100, 950], [850, 1300], [1200, 1700], [1550, 1400], [1800, 1000]];
  }
  const path = LANES[hero.lane] || LANES.mid;
  return hero.team === 'blue' ? path : path.slice().reverse();
}

function botUpdate(hero, dt) {
  if (!hero.alive) return;
  hero.aiTimer -= dt;
  if (hero.aiTimer > 0) return;
  hero.aiTimer = rand(.16, .3);
  const step = Math.max(dt, .18);
  const hpRatio = hero.hp / hero.maxHp;
  const base = BASES[hero.team];
  const atBase = Math.hypot(hero.x - base.x, hero.y - base.y) < 300;

  // Retreat when hurt
  if (!atBase && hpRatio < .24 && state.mode === 'classic') {
    const dir = angleTo(hero, base);
    moveHero(hero, Math.cos(dir), Math.sin(dir), step, 1.05);
    if (hero.recallCd <= 0 && Math.random() < .02) hero.recallCd = 12;
    return;
  }
  if (atBase && hpRatio < .92) {
    hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * .1);
    hero.mana = Math.min(hero.maxMana, hero.mana + hero.maxMana * .1);
    if (hpRatio < .5) return;
  }

  // Auto-buy
  if (hero.gold > 900 && hero.items.length < 6 && Math.random() < .08) botBuy(hero);

  const enemyHero = findNearestEnemy(hero, 620, false, e => e.kind === 'hero');
  const enemyMinion = findNearestEnemy(hero, 480, false, e => e.kind === 'minion');
  const enemyTower = findNearestEnemy(hero, 560, false, e => e.kind === 'tower' && !(e.type === 'crystal' && e.invulnerable));
  const target = enemyHero || enemyMinion || enemyTower;

  if (target) {
    const d = Math.hypot(target.x - hero.x, target.y - hero.y);
    const desired = Math.max(hero.range * .78, 90);
    if (d > desired) {
      const dir = angleTo(hero, target);
      moveHero(hero, Math.cos(dir), Math.sin(dir), step, 1);
    }
    if (d <= hero.range + (target.r || 0) + 10 && hero.attackCd <= 0) attackTarget(hero, target);
    // use abilities
    if (target.kind === 'hero' || target.kind === 'minion') {
      const abIdx = chooseBotAbility(hero, target);
      if (abIdx >= 0 && Math.random() < .7) {
        const ab = hero.def.abilities[abIdx];
        castAbility(hero, abIdx, { x: target.x, y: target.y });
      }
    }
  } else {
    // walk lane
    const path = lanePathFor(hero);
    if (hero.pathIndex >= path.length) hero.pathIndex = path.length - 1;
    const wp = path[hero.pathIndex];
    const d = Math.hypot(wp[0] - hero.x, wp[1] - hero.y);
    if (d < 90) hero.pathIndex = (hero.pathIndex + 1) % path.length;
    else {
      const dir = Math.atan2(wp[1] - hero.y, wp[0] - hero.x);
      moveHero(hero, Math.cos(dir), Math.sin(dir), step, 1);
    }
  }
  // Support heal logic
  if (hero.def.role === 'Support') {
    const ally = state.heroes.find(h => h.alive && h.team === hero.team && h !== hero && h.hp / h.maxHp < .55 && Math.hypot(h.x - hero.x, h.y - hero.y) < 500);
    if (ally && hero.cooldowns[0] <= 0 && hero.mana >= hero.def.abilities[0].mana) castAbility(hero, 0, { x: ally.x, y: ally.y });
  }
}

function chooseBotAbility(hero, target) {
  const opts = [];
  hero.def.abilities.forEach((a, i) => {
    if (hero.level < i + 1 || hero.cooldowns[i] > 0 || hero.mana < a.mana) return;
    const d = Math.hypot(target.x - hero.x, target.y - hero.y);
    if (a.kind === 'execute' && target.kind !== 'hero') return;
    if (d <= (a.range || 300) + 80) opts.push(i);
  });
  if (!opts.length) return -1;
  // Prefer ultimates, then random
  const ult = opts.find(i => i === 3);
  if (ult !== undefined && Math.random() < .65) return ult;
  return pick(opts);
}

function botBuy(hero) {
  const pref = {
    Assassin: ['blade', 'berserk', 'hunter', 'boots', 'blood', 'immortal'],
    Marksman: ['berserk', 'hunter', 'blade', 'boots', 'blood', 'immortal'],
    Mage: ['wand', 'tome', 'orb', 'boots', 'wings', 'athena'],
    Tank: ['athena', 'ice', 'immortal', 'boots', 'immortal', 'athena'],
    Fighter: ['blade', 'athena', 'blood', 'boots', 'berserk', 'immortal'],
    Support: ['wand', 'athena', 'orb', 'boots', 'ice', 'immortal']
  }[hero.def.role] || ['blade', 'athena', 'boots'];
  const id = pref.find(x => !hero.items.includes(x) && ITEMS.find(i => i.id === x).cost <= hero.gold);
  if (!id) return;
  const item = ITEMS.find(i => i.id === id);
  hero.gold -= item.cost;
  hero.items.push(id);
  recalcHero(hero);
  addEffect({ kind: 'buff', x: hero.x, y: hero.y, r: 35, color: '#e9bd67', life: .6 });
}

function spawnWave() {
  state.waveCount++;
  const lanes = state.mode === 'classic' ? ['top', 'mid', 'bot'] : ['mid'];
  const scale = 1 + state.waveCount * .075;
  lanes.forEach(lane => {
    ['blue', 'red'].forEach(team => {
      const base = BASES[team];
      const path = team === 'blue' ? LANES[lane] : LANES[lane].slice().reverse();
      for (let i = 0; i < 4; i++) {
        const ranged = i === 3;
        const off = (i - 1.5) * 26;
        const p0 = path[0];
        const p1 = path[1];
        const a = Math.atan2(p1[1] - p0[1], p1[0] - p0[0]);
        const x = p0[0] + Math.cos(a + Math.PI / 2) * off + rand(-8, 8);
        const y = p0[1] + Math.sin(a + Math.PI / 2) * off + rand(-8, 8);
        state.minions.push({
          id: uid(), kind: 'minion', team, lane, ranged, x, y, r: ranged ? 12 : 14,
          hp: (ranged ? 320 : 460) * scale, maxHp: (ranged ? 320 : 460) * scale,
          atk: (ranged ? 34 : 30) * scale, range: ranged ? 300 : 72, speed: ranged ? 95 : 105,
          armor: 6, mr: 2, attackCd: rand(0, .5), path, pathIndex: 1, alive: true,
          facing: a, hitFlash: 0, stunUntil: 0, slowUntil: 0, slowFactor: 1, target: null
        });
      }
    });
  });
  if (state.waveCount === 1) announce('MINIONS HAVE DEPLOYED', '', 1500);
}

function updateMinions(dt) {
  for (const m of state.minions) {
    if (!m.alive) continue;
    m.attackCd -= dt;
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    if (m.stunUntil > state.time) continue;
    let target = m.target;
    if (!target || !target.alive) {
      target = findNearestEnemy(m, 430, false);
      if (!target) {
        const crystal = state.towers.find(t => t.team !== m.team && t.type === 'crystal' && t.alive);
        if (crystal && Math.hypot(crystal.x - m.x, crystal.y - m.y) < 520) target = crystal;
      }
      m.target = target;
    }
    if (target) {
      const d = Math.hypot(target.x - m.x, target.y - m.y);
      if (d <= m.range + (target.r || 0) + 4) {
        if (m.attackCd <= 0) {
          m.attackCd = m.ranged ? 1.2 : .95;
          m.facing = angleTo(m, target);
          if (m.ranged) {
            state.projectiles.push({ id: uid(), kind: 'auto', x: m.x, y: m.y, target, speed: 760, team: m.team, owner: m, damage: m.atk, color: m.team === 'blue' ? '#8ad4ff' : '#ff9aa4', radius: 5, life: 2, hit: new Set() });
          } else {
            dealDamage(m, target, m.atk, { basic: true });
          }
        }
      } else {
        const dir = angleTo(m, target);
        moveMinion(m, dir, dt);
      }
    } else {
      if (m.pathIndex >= m.path.length) { m.pathIndex = m.path.length - 1; }
      const wp = m.path[m.pathIndex];
      const d = Math.hypot(wp[0] - m.x, wp[1] - m.y);
      if (d < 65) m.pathIndex = Math.min(m.path.length - 1, m.pathIndex + 1);
      else {
        const dir = Math.atan2(wp[1] - m.y, wp[0] - m.x);
        m.facing = dir;
        moveMinion(m, dir, dt);
      }
    }
  }
  state.minions = state.minions.filter(m => m.alive);
}

function moveMinion(m, dir, dt) {
  let speed = m.speed;
  if (m.slowUntil > state.time) speed *= m.slowFactor || .6;
  m.x += Math.cos(dir) * speed * dt;
  m.y += Math.sin(dir) * speed * dt;
}

function updateTowers(dt) {
  for (const t of state.towers) {
    if (!t.alive || t.type === 'crystal') continue;
    t.attackCd -= dt;
    t.hitFlash = Math.max(0, t.hitFlash - dt);
    if (t.attackCd > 0) continue;
    const range = t.range;
    let target = null;
    let best = range;
    for (const m of state.minions) {
      if (!m.alive || m.team === t.team) continue;
      const d = Math.hypot(m.x - t.x, m.y - t.y);
      if (d < best) { best = d; target = m; }
    }
    if (!target) {
      for (const h of state.heroes) {
        if (!h.alive || h.team === t.team) continue;
        const d = Math.hypot(h.x - t.x, h.y - t.y);
        if (d < best) { best = d; target = h; }
      }
    }
    if (target) {
      t.attackCd = 1.15;
      t.target = target;
      state.projectiles.push({ id: uid(), kind: 'auto', x: t.x, y: t.y - 10, target, speed: 720, team: t.team, owner: t, damage: t.atk, color: t.team === 'blue' ? '#8ad4ff' : '#ff9aa4', radius: 9, life: 2.5, hit: new Set(), towerShot: true });
      addEffect({ kind: 'muzzle', x: t.x, y: t.y - 20, r: 16, color: t.team === 'blue' ? '#8ad4ff' : '#ff9aa4', life: .15 });
    }
  }
}

function updateMonsters(dt) {
  for (const m of state.monsters) {
    if (!m.alive) {
      m.respawnTimer -= dt;
      if (m.respawnTimer <= 0) {
        m.alive = true; m.hp = m.maxHp; m.x = m.homeX; m.y = m.homeY; m.aggro = null;
        addEffect({ kind: 'spawn', x: m.x, y: m.y, r: 60, color: m.color, life: .8 });
      }
      continue;
    }
    m.attackCd -= dt;
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    if (m.hitFlash > 0 && !m.aggro) {
      m.aggro = state.heroes.filter(h => h.alive && Math.hypot(h.x - m.x, h.y - m.y) < 500).sort((a, b) => Math.hypot(a.x - m.x, a.y - m.y) - Math.hypot(b.x - m.x, b.y - m.y))[0] || null;
    }
    if (!m.aggro) {
      const near = state.heroes.find(h => h.alive && Math.hypot(h.x - m.x, h.y - m.y) < 130);
      if (near) m.aggro = near;
    }
    if (m.aggro) {
      if (!m.aggro.alive || Math.hypot(m.aggro.x - m.homeX, m.aggro.y - m.homeY) > m.leash) { m.aggro = null; }
      else {
        const d = Math.hypot(m.aggro.x - m.x, m.aggro.y - m.y);
        if (d > m.range) {
          const dir = angleTo(m, m.aggro);
          m.x += Math.cos(dir) * m.speed * dt;
          m.y += Math.sin(dir) * m.speed * dt;
        } else if (m.attackCd <= 0) {
          m.attackCd = 1.2;
          dealDamage(m, m.aggro, m.atk, { basic: true });
          addEffect({ kind: 'slash', x: m.aggro.x, y: m.aggro.y, r: 30, color: m.color, life: .2 });
        }
      }
    } else if (Math.hypot(m.x - m.homeX, m.y - m.homeY) > 10) {
      const dir = angleTo(m, { x: m.homeX, y: m.homeY });
      m.x += Math.cos(dir) * m.speed * .5 * dt;
      m.y += Math.sin(dir) * m.speed * .5 * dt;
    }
  }
}

function updateProjectiles(dt) {
  for (const p of state.projectiles) {
    p.life -= dt;
    if (p.kind === 'auto') {
      if (!p.target || !p.target.alive) { p.life = 0; continue; }
      const dx = p.target.x - p.x, dy = p.target.y - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 26 + (p.target.r || 0) * .35) {
        dealDamage(p.owner, p.target, p.damage, { basic: !p.towerShot });
        addEffect({ kind: 'hit', x: p.target.x, y: p.target.y, r: p.towerShot ? 22 : 12, color: p.color, life: .18 });
        if (p.towerShot) Audio.play('hit');
        p.life = 0;
        continue;
      }
      const speed = p.speed;
      p.x += dx / d * speed * dt;
      p.y += dy / d * speed * dt;
    } else {
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.traveled += Math.hypot(p.vx, p.vy) * dt;
      if (p.traveled > p.range) { p.life = 0; continue; }
      for (const e of enemiesOf(p.team, true)) {
        if (p.hit.has(e.id)) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < p.radius + (e.r || 0) * .55) {
          p.hit.add(e.id);
          dealDamage(p.owner, e, p.damage, { magic: p.magic, slow: p.slow, slowDur: p.slowDur, stun: p.stun });
          if (p.splash) {
            areaDamage(p.owner, p.x, p.y, p.splash, p.damage * .5, { magic: true });
            addEffect({ kind: 'burst', x: p.x, y: p.y, r: p.splash, color: p.color, life: .35 });
          }
          addEffect({ kind: 'hit', x: p.x, y: p.y, r: 18, color: p.color, life: .2 });
          if (!p.pierce) { p.life = 0; break; }
        }
      }
    }
  }
  state.projectiles = state.projectiles.filter(p => p.life > 0);
}

function updateEffects(dt) {
  for (const e of state.effects) {
    e.life -= dt;
    if (e.kind === 'meteor' && !e.detonated && e.timer !== undefined) {
      e.timer -= dt;
      if (e.timer <= 0) {
        e.detonated = true;
        areaDamage(e.owner, e.x, e.y, e.r, e.damage, { magic: true });
        addEffect({ kind: 'burst', x: e.x, y: e.y, r: e.r, color: e.color, life: .5 });
        addEffect({ kind: 'ring', x: e.x, y: e.y, r: e.r, color: e.color, life: .6, width: 9 });
        if (e.owner?.isPlayer && state.settings.shake) state.shake = 9;
      }
    }
    if (e.follow) { e.x = e.follow.x; e.y = e.follow.y; }
  }
  state.effects = state.effects.filter(e => e.life > 0);
  for (const t of state.texts) {
    t.life -= dt; t.y += t.vy * dt; t.vy *= .94;
  }
  state.texts = state.texts.filter(t => t.life > 0);
  for (const t of state.traps) {
    t.life -= dt;
    if (!t.armed) continue;
    for (const h of state.heroes) {
      if (!h.alive || h.team === t.team) continue;
      if (Math.hypot(h.x - t.x, h.y - t.y) < t.r) {
        t.armed = false; t.life = 0;
        dealDamage(t.owner, h, t.damage, { root: t.root, magic: true });
        addEffect({ kind: 'ring', x: t.x, y: t.y, r: t.r, color: t.color, life: .5, width: 5 });
        addEffect({ kind: 'burst', x: t.x, y: t.y, r: t.r * .7, color: t.color, life: .4 });
        break;
      }
    }
  }
  state.traps = state.traps.filter(t => t.life > 0);
}

function updateHeroes(dt) {
  for (const h of state.heroes) {
    h.attackCd -= dt;
    h.hitFlash = Math.max(0, h.hitFlash - dt);
    h.shieldTimer -= dt;
    if (h.shieldTimer <= 0) h.shield = 0;
    if (!h.alive) {
      h.respawnTimer -= dt;
      if (h.respawnTimer <= 0) respawnHero(h);
      continue;
    }
    if (h.cooldowns) h.cooldowns = h.cooldowns.map(c => Math.max(0, c - dt));
    h.mana = Math.min(h.maxMana, h.mana + (8 + h.level * 1.4) * dt);
    h.hp = Math.min(h.maxHp, h.hp + .6 * dt);
    h.recallCd = Math.max(0, h.recallCd - dt);
    h.healCd = Math.max(0, h.healCd - dt);
    h.spawnShield = Math.max(0, h.spawnShield - dt);
    const base = BASES[h.team];
    if (Math.hypot(h.x - base.x, h.y - base.y) < 300) {
      h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .055 * dt);
      h.mana = Math.min(h.maxMana, h.mana + h.maxMana * .09 * dt);
    }
    if (h.cycloneUntil > state.time) {
      h.cycloneTick -= dt;
      if (h.cycloneTick <= 0) {
        h.cycloneTick = .45;
        areaDamage(h, h.x, h.y, h.cycloneRadius, h.cycloneDamage * .38, {});
        addEffect({ kind: 'ring', x: h.x, y: h.y, r: h.cycloneRadius, color: h.cycloneColor, life: .3, width: 4 });
      }
    }
    if (h.stunUntil > state.time) continue;
    if (h.isPlayer) playerUpdate(dt);
    else botUpdate(h, dt);
  }
  state.heroes = state.heroes.filter(h => h.alive || h.respawnTimer > 0 || h.isPlayer);
  if (state.player && !state.player.alive && state.player.respawnTimer > 0 && state.player.isPlayer) {
    // keep player in array
  }
}

function respawnHero(h) {
  const base = BASES[h.team];
  h.alive = true;
  h.x = base.x + rand(-30, 30); h.y = base.y + rand(-30, 30);
  h.hp = h.maxHp; h.mana = h.maxMana; h.shield = 0; h.spawnShield = 1.2;
  h.respawnTimer = 0; h.stunUntil = 0; h.slowUntil = 0; h.rootUntil = 0;
  h.pathIndex = 0; h.aiTimer = 0;
  addEffect({ kind: 'spawn', x: h.x, y: h.y, r: 70, color: h.def.color, life: .8 });
  if (h.isPlayer) {
    announce('RESPAWNED', 'blue', 1100);
    state.camera.x = h.x; state.camera.y = h.y;
  }
}

function update(dt) {
  if (!state.running || state.paused || state.ended) return;
  state.time += dt;
  state.waveTimer -= dt;
  if (state.waveTimer <= 0) { spawnWave(); state.waveTimer = state.mode === 'classic' ? 26 : 18; }
  state.shake = Math.max(0, state.shake - dt * 26);
  updateHeroes(dt);
  updateMinions(dt);
  updateTowers(dt);
  updateMonsters(dt);
  updateProjectiles(dt);
  updateEffects(dt);
  if (state.channel > 0) {
    state.channel -= dt;
    if (state.channel <= 0) {
      const p = state.player;
      p.x = BASES[p.team].x; p.y = BASES[p.team].y;
      addEffect({ kind: 'spawn', x: p.x, y: p.y, r: 80, color: p.def.color, life: .8 });
      toast('Recalled to base');
    }
  }
  if (state.player) {
    state.stats.gold = Math.round(state.player.gold);
    state.stats.damage = Math.round(state.player.damageDealt || 0);
  }
}

/* ============================================================
   PLAYER ACTIONS
   ============================================================ */

function doRecall() {
  const p = state.player;
  if (!p || !p.alive || state.paused) return;
  if (state.mode === 'brawl') { toast('Recall is disabled in Brawl'); return; }
  if (p.recallCd > 0) { toast(`Recall ready in ${Math.ceil(p.recallCd)}s`); return; }
  if (state.channel > 0) { state.channel = 0; toast('Recall cancelled'); return; }
  state.channel = 4;
  p.recallCd = 45;
  toast('Recalling… move to cancel');
  addEffect({ kind: 'ring', x: p.x, y: p.y, r: 70, color: '#e9bd67', life: 4, width: 2 });
}

function doHeal() {
  const p = state.player;
  if (!p || !p.alive) return;
  if (p.healCd > 0) { toast(`Heal ready in ${Math.ceil(p.healCd)}s`); return; }
  p.healCd = 70;
  healHero(p, p.maxHp * .32, p);
  addEffect({ kind: 'heal', x: p.x, y: p.y, r: 60, color: '#7dffb2', life: .8 });
  Audio.play('level');
}

$('#recallBtn').addEventListener('click', doRecall);
$('#healBtn').addEventListener('click', doHeal);
$('#basicBtn').addEventListener('click', basicAttack);

/* ============================================================
   HUD
   ============================================================ */

let hudAccum = 0;
function updateHUD(force = false) {
  if (!state.player) return;
  const p = state.player;
  ui.hpFill.style.width = `${clamp(p.hp / p.maxHp * 100, 0, 100)}%`;
  ui.hpText.textContent = p.alive ? `${Math.ceil(p.hp)} / ${p.maxHp}` : `RESPAWN ${Math.ceil(p.respawnTimer)}s`;
  ui.manaFill.style.width = `${clamp(p.mana / p.maxMana * 100, 0, 100)}%`;
  ui.manaText.textContent = `${Math.floor(p.mana)} / ${p.maxMana}`;
  ui.xpFill.style.width = `${clamp(p.xp / p.xpNext * 100, 0, 100)}%`;
  ui.hudHeroName.textContent = p.def.name;
  ui.hudLevel.textContent = `LV.${p.level}`;
  ui.hudKda.textContent = `${p.kills} / ${p.deaths} / ${p.assists}`;
  ui.hudGold.textContent = Math.round(p.gold).toLocaleString();
  ui.playerPortrait.textContent = p.def.name[0];
  ui.playerPortrait.style.background = `radial-gradient(circle at 35% 30%, ${p.def.color}, ${p.def.accent} 60%, #0d2a22)`;
  ui.matchClock.textContent = formatTime(state.time);
  ui.mapTime.textContent = formatTime(state.time);
  ui.blueScore.textContent = state.blueKills;
  ui.redScore.textContent = state.redKills;
  const blueTowersAlive = state.towers.filter(t => t.team === 'blue' && t.alive && t.type === 'tower').length;
  const redTowersAlive = state.towers.filter(t => t.team === 'red' && t.alive && t.type === 'tower').length;
  ui.blueTowers.style.width = `${blueTowersAlive / state.towerTotal * 100}%`;
  ui.redTowers.style.width = `${redTowersAlive / state.towerTotal * 100}%`;
  ui.blueTowers.style.opacity = blueTowersAlive ? .55 : .15;
  ui.redTowers.style.opacity = redTowersAlive ? .55 : .15;

  // items
  $$('#itemSlots .item-slot').forEach((slot, i) => {
    const item = p.items[i] ? ITEMS.find(x => x.id === p.items[i]) : null;
    slot.textContent = item ? item.icon : '·';
    slot.classList.toggle('filled', !!item);
    slot.title = item ? item.name : '';
  });
  // abilities
  $$('#abilityButtons .skill-btn').forEach((btn, i) => {
    const ab = p.def.abilities[i];
    const locked = p.level < i + 1;
    const cd = p.cooldowns[i];
    btn.classList.toggle('cooling', cd > 0 || locked);
    btn.classList.toggle('ready', cd <= 0 && !locked);
    const mask = btn.querySelector('.cd-mask');
    if (mask) mask.textContent = locked ? `LV${i + 1}` : cd > 0 ? (cd < 1 ? cd.toFixed(1) : Math.ceil(cd)) : '';
    btn.style.opacity = locked ? .55 : 1;
    btn.title = `${ab.name} — ${ab.desc} (${ab.mana} mana)`;
  });
  // spells
  const rb = $('#recallBtn'), hb = $('#healBtn');
  rb.classList.toggle('cooling', p.recallCd > 0);
  hb.classList.toggle('cooling', p.healCd > 0);
  rb.querySelector('small').textContent = p.recallCd > 0 ? Math.ceil(p.recallCd) : 'RECALL';
  hb.querySelector('small').textContent = p.healCd > 0 ? Math.ceil(p.healCd) : 'HEAL';
  ui.shopGold.textContent = Math.round(p.gold).toLocaleString();

  // objective chips
  const chips = [];
  if (state.mode === 'classic') {
    const turtle = state.monsters.find(m => m.buff === 'turtle');
    const lord = state.monsters.find(m => m.buff === 'lord');
    if (turtle) chips.push(`<span class="objective-chip">TURTLE <b>${turtle.alive ? 'ALIVE' : Math.ceil(turtle.respawnTimer) + 's'}</b></span>`);
    if (lord) chips.push(`<span class="objective-chip red">LORD <b>${lord.alive ? 'ALIVE' : Math.ceil(lord.respawnTimer) + 's'}</b></span>`);
    const exposed = state.towers.find(t => t.team === 'red' && t.type === 'crystal' && !t.invulnerable);
    if (exposed) chips.push(`<span class="objective-chip"><b>ENEMY CRYSTAL EXPOSED</b></span>`);
  } else {
    chips.push(`<span class="objective-chip">BRAWL <b>FIRST TO CRYSTAL</b></span>`);
  }
  ui.objectiveBar.innerHTML = chips.join('');
  if (ui.scoreModal && !ui.scoreModal.classList.contains('hidden')) buildScoreboard();
  drawMinimap();
}

function buildScoreboard() {
  if (!state.heroes.length) return;
  ui.scoreMatchTime.textContent = formatTime(state.time);
  const makeTeam = team => {
    const rows = state.heroes.filter(h => h.team === team).sort((a, b) => b.kills - a.kills).map(h => `
      <div class="score-row ${h.isPlayer ? 'you' : ''}">
        <div class="hero-cell"><span class="mini-ava" style="background:${h.def.color}">${h.def.name[0]}</span><span>${h.name}<br><small style="color:#758980">${h.def.name} · ${h.def.role}</small></span></div>
        <span>${h.kills}</span><span>${h.deaths}</span><span>${h.assists}</span>
        <span>${Math.round(h.gold).toLocaleString()}</span><span>${h.items.length}</span>
      </div>`).join('');
    return `<div class="score-team ${team}"><h3><i></i>${team.toUpperCase()} TEAM · ${state.heroes.filter(h => h.team === team).reduce((s, h) => s + h.kills, 0)} KILLS</h3>
      <div class="score-row head"><span>HERO</span><span>K</span><span>D</span><span>A</span><span>GOLD</span><span>ITEMS</span></div>${rows}</div>`;
  };
  ui.scoreTeams.innerHTML = makeTeam('blue') + makeTeam('red');
}

function drawMinimap() {
  const c = ui.minimap.getContext('2d');
  const w = ui.minimap.width, h = ui.minimap.height;
  c.clearRect(0, 0, w, h);
  c.drawImage(mapCanvas, 0, 0, w, h);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  state.towers.forEach(t => {
    if (!t.alive) return;
    c.fillStyle = t.team === 'blue' ? '#69c7ff' : '#ff7a86';
    if (t.type === 'crystal') {
      c.save(); c.translate(t.x * sx, t.y * sy); c.rotate(Math.PI / 4);
      c.fillRect(-4, -4, 8, 8); c.restore();
    } else {
      c.fillRect(t.x * sx - 2, t.y * sy - 2, 4, 4);
    }
  });
  state.monsters.forEach(m => {
    if (!m.alive) return;
    c.fillStyle = m.buff ? '#e9bd67' : '#a9ce7d';
    c.beginPath(); c.arc(m.x * sx, m.y * sy, 2.2, 0, 6.3); c.fill();
  });
  state.heroes.forEach(hero => {
    if (!hero.alive) return;
    c.fillStyle = hero.isPlayer ? '#fff6cd' : hero.team === 'blue' ? '#52b7ff' : '#ff5d6c';
    c.beginPath(); c.arc(hero.x * sx, hero.y * sy, hero.isPlayer ? 4.2 : 3, 0, 6.3); c.fill();
    if (hero.isPlayer) { c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.arc(hero.x * sx, hero.y * sy, 6.5, 0, 6.3); c.stroke(); }
  });
  c.strokeStyle = 'rgba(233,189,103,.35)'; c.lineWidth = 1; c.strokeRect(.5, .5, w - 1, h - 1);
}

function announce(text, cls = '', duration = 1600) {
  ui.announce.textContent = text;
  ui.announce.className = 'announce show ' + cls;
  clearTimeout(state.announceTimer);
  state.announceTimer = setTimeout(() => ui.announce.classList.remove('show'), duration);
}

/* ============================================================
   RENDER
   ============================================================ */

function teamColor(team) { return team === 'blue' ? '#52b7ff' : team === 'red' ? '#ff5d6c' : '#b6c78e'; }

function drawHealthBar(x, y, w, h, ratio, color, shield = 0, label = '') {
  ctx.fillStyle = 'rgba(0,0,0,.72)';
  ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
  ctx.fillStyle = 'rgba(255,255,255,.12)';
  ctx.fillRect(x - w / 2, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x - w / 2, y, w * clamp(ratio, 0, 1), h);
  if (shield > 0) {
    ctx.fillStyle = 'rgba(150,225,255,.75)';
    ctx.fillRect(x - w / 2, y, w * clamp(shield, 0, 1), h);
  }
  if (label) {
    ctx.font = '700 9px Arial';
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(255,255,255,.82)';
    ctx.fillText(label, x, y - 5);
  }
}

function drawHero(h) {
  const p = state.player;
  const isP = h === p;
  const team = teamColor(h.team);
  const facing = h.facing;
  const bob = Math.sin(state.time * 3 + h.id) * 1.4;
  ctx.save();
  ctx.translate(h.x, h.y + bob);
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(0, 14, 24, 10, 0, 0, Math.PI * 2); ctx.fill();
  // selection ring
  ctx.strokeStyle = isP ? '#ffe4a0' : team;
  ctx.globalAlpha = isP ? .9 : .42;
  ctx.lineWidth = isP ? 2.2 : 1.4;
  ctx.beginPath(); ctx.ellipse(0, 12, isP ? 34 : 28, isP ? 14 : 11, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.globalAlpha = 1;
  if (isP) {
    ctx.fillStyle = '#ffe4a0';
    ctx.beginPath(); ctx.moveTo(0, -57); ctx.lineTo(-6, -48); ctx.lineTo(6, -48); ctx.closePath(); ctx.fill();
  }
  // cape
  ctx.save(); ctx.rotate(facing + Math.PI);
  ctx.fillStyle = h.def.accent;
  ctx.globalAlpha = .72;
  ctx.beginPath(); ctx.moveTo(-15, -2); ctx.quadraticCurveTo(-32, 20, -20, 35); ctx.lineTo(0, 26); ctx.quadraticCurveTo(20, 35, 20, 35); ctx.quadraticCurveTo(32, 20, 15, -2); ctx.closePath(); ctx.fill();
  ctx.globalAlpha = 1;
  ctx.restore();
  // body
  ctx.save(); ctx.rotate(facing);
  ctx.fillStyle = '#15241f';
  ctx.strokeStyle = h.def.color;
  ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.ellipse(0, 0, 15, 19, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = h.def.accent;
  ctx.beginPath(); ctx.ellipse(-3, -2, 10, 14, 0, 0, Math.PI * 2); ctx.fill();
  // shoulder pads
  ctx.fillStyle = h.def.color;
  ctx.globalAlpha = .7;
  ctx.beginPath(); ctx.ellipse(-10, 8, 6, 4, -.4, 0, 6.3); ctx.fill();
  ctx.beginPath(); ctx.ellipse(10, 8, 6, 4, .4, 0, 6.3); ctx.fill();
  ctx.globalAlpha = 1;
  // head
  ctx.fillStyle = h.def.skin;
  ctx.beginPath(); ctx.arc(7, 0, 7.5, 0, 6.3); ctx.fill();
  ctx.fillStyle = h.def.hair;
  ctx.beginPath(); ctx.arc(6, -2, 7.6, Math.PI, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#09130f';
  ctx.beginPath(); ctx.arc(9, -1.5, 1.2, 0, 6.3); ctx.fill();
  // weapon
  ctx.strokeStyle = h.def.color;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  if (h.def.role === 'Marksman') { ctx.moveTo(12, 4); ctx.lineTo(34, 4); }
  else if (h.def.role === 'Mage' || h.def.role === 'Support') { ctx.moveTo(14, 8); ctx.lineTo(28, 18); ctx.lineTo(33, 8); }
  else if (h.def.role === 'Tank') { ctx.moveTo(10, 10); ctx.lineTo(27, 18); }
  else { ctx.moveTo(12, 8); ctx.lineTo(33, -8); }
  ctx.stroke();
  ctx.fillStyle = h.def.color;
  if (h.def.role === 'Mage' || h.def.role === 'Support') { ctx.beginPath(); ctx.arc(34, 6, 4, 0, 6.3); ctx.fill(); }
  else { ctx.beginPath(); ctx.arc(34, h.def.role === 'Marksman' ? 4 : -8, 2.6, 0, 6.3); ctx.fill(); }
  ctx.restore();
  if (h.hitFlash > 0) {
    ctx.globalAlpha = h.hitFlash * 4;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 23, 0, 6.3); ctx.fill();
    ctx.globalAlpha = 1;
  }
  if (h.shield > 0 || h.spawnShield > 0) {
    ctx.strokeStyle = 'rgba(154,224,255,.75)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 27 + Math.sin(state.time * 4) * 1.5, 0, 6.3); ctx.stroke();
  }
  if (h.speedBuffUntil > state.time) {
    ctx.strokeStyle = 'rgba(83,224,193,.4)';
    ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.ellipse(0, 12, 34, 13, 0, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();

  // labels
  const barY = h.y - 47;
  drawHealthBar(h.x, barY, isP ? 58 : 48, 5, h.hp / h.maxHp, h.team === 'blue' ? '#52c8ff' : '#ff6675', h.shield / h.maxHp, h.name);
  if (isP) {
    ctx.font = '700 8px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = '#ffe8a8';
    ctx.fillText(`LV.${h.level}`, h.x, barY - 14);
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.fillRect(h.x - 22, barY + 7, 44, 2);
    ctx.fillStyle = '#52b7ff'; ctx.fillRect(h.x - 22, barY + 7, 44 * clamp(h.mana / h.maxMana, 0, 1), 2);
  } else {
    ctx.font = '700 7px Arial'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(230,240,235,.65)';
    ctx.fillText(`LV.${h.level}`, h.x, barY - 8);
  }
}

function drawTower(t) {
  const team = teamColor(t.team);
  ctx.save(); ctx.translate(t.x, t.y);
  ctx.fillStyle = 'rgba(0,0,0,.42)';
  ctx.beginPath(); ctx.ellipse(0, 17, t.r * .95, t.r * .42, 0, 0, 6.3); ctx.fill();
  ctx.strokeStyle = team; ctx.globalAlpha = .35; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 13, t.r + 16, (t.r + 16) * .42, 0, 0, 6.3); ctx.stroke();
  ctx.globalAlpha = 1;
  // base
  ctx.fillStyle = '#182b25'; ctx.strokeStyle = team; ctx.lineWidth = 2;
  ctx.beginPath();
  const r = t.r * .62;
  ctx.moveTo(-r, 16); ctx.lineTo(-r * .8, -6); ctx.lineTo(0, -16); ctx.lineTo(r * .8, -6); ctx.lineTo(r, 16); ctx.closePath();
  ctx.fill(); ctx.stroke();
  // column
  const grad = ctx.createLinearGradient(-14, -60, 18, 0);
  grad.addColorStop(0, '#9baaa3'); grad.addColorStop(.5, '#34463f'); grad.addColorStop(1, '#16241f');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(-11, 2); ctx.lineTo(-7, -54); ctx.lineTo(7, -54); ctx.lineTo(11, 2); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = team + '66'; ctx.lineWidth = 1; ctx.stroke();
  // orb
  ctx.fillStyle = team + '33'; ctx.beginPath(); ctx.arc(0, -66, 19, 0, 6.3); ctx.fill();
  ctx.fillStyle = team; ctx.shadowColor = team; ctx.shadowBlur = 18;
  ctx.beginPath(); ctx.arc(0, -66, 10 + Math.sin(state.time * 2 + t.id) * 1.2, 0, 6.3); ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = '#fff'; ctx.globalAlpha = .6; ctx.beginPath(); ctx.arc(-3, -70, 3, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
  if (t.hitFlash > 0) { ctx.globalAlpha = t.hitFlash * 5; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, -30, t.r + 10, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
  if (t.tier === 3) {
    ctx.strokeStyle = 'rgba(233,189,103,.4)'; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.arc(0, 12, t.r + 28, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.restore();
  drawHealthBar(t.x, t.y - (t.tier === 3 ? 98 : 88), t.tier === 3 ? 72 : 58, 5, t.hp / t.maxHp, team, 0, t.tier === 3 ? 'BASE TURRET' : '');
}

function drawCrystal(t) {
  const team = teamColor(t.team);
  ctx.save(); ctx.translate(t.x, t.y);
  const pulse = 1 + Math.sin(state.time * 1.6) * .035;
  ctx.fillStyle = 'rgba(0,0,0,.5)';
  ctx.beginPath(); ctx.ellipse(0, 24, 62, 26, 0, 0, 6.3); ctx.fill();
  ctx.strokeStyle = team; ctx.globalAlpha = .4; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.ellipse(0, 20, 60 + i * 16, 25 + i * 6, 0, 0, 6.3); ctx.stroke(); }
  ctx.globalAlpha = 1;
  ctx.rotate(state.time * .3);
  ctx.scale(pulse, pulse);
  const g = ctx.createLinearGradient(-40, -80, 40, 20);
  g.addColorStop(0, '#f5fff9'); g.addColorStop(.35, team); g.addColorStop(1, '#10201b');
  ctx.fillStyle = g; ctx.strokeStyle = team; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(35, -12); ctx.lineTo(20, 42); ctx.lineTo(0, 24); ctx.lineTo(-20, 42); ctx.lineTo(-35, -12); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(0, -76); ctx.lineTo(0, 24); ctx.moveTo(-35, -12); ctx.lineTo(35, -12); ctx.stroke();
  ctx.restore();
  if (t.invulnerable) {
    ctx.save(); ctx.strokeStyle = 'rgba(233,189,103,.55)'; ctx.lineWidth = 2; ctx.setLineDash([8, 8]);
    ctx.beginPath(); ctx.arc(t.x, t.y - 15, 84, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  drawHealthBar(t.x, t.y - 105, 96, 7, t.hp / t.maxHp, team, 0, t.invulnerable ? 'CRYSTAL · SHIELDED' : 'CRYSTAL');
}

function drawMinion(m) {
  const team = teamColor(m.team);
  ctx.save(); ctx.translate(m.x, m.y);
  ctx.fillStyle = 'rgba(0,0,0,.34)';
  ctx.beginPath(); ctx.ellipse(0, 7, m.r + 3, m.r * .55, 0, 0, 6.3); ctx.fill();
  ctx.rotate(m.facing);
  if (m.ranged) {
    ctx.fillStyle = '#20312b'; ctx.strokeStyle = team; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(-9, 0); ctx.lineTo(0, -9); ctx.lineTo(9, 0); ctx.lineTo(0, 9); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = team; ctx.beginPath(); ctx.arc(2, 0, 3, 0, 6.3); ctx.fill();
    ctx.strokeStyle = team; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(6, 0); ctx.lineTo(17, 0); ctx.stroke();
  } else {
    ctx.fillStyle = '#1d2e28'; ctx.strokeStyle = team; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(0, 0, m.r * .8, 0, 6.3); ctx.fill(); ctx.stroke();
    ctx.fillStyle = team; ctx.globalAlpha = .75; ctx.beginPath(); ctx.arc(-1, 0, m.r * .48, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
    ctx.strokeStyle = '#aebdb6'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(5, 2); ctx.lineTo(16, -7); ctx.stroke();
  }
  if (m.hitFlash > 0) { ctx.globalAlpha = m.hitFlash * 4; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(0, 0, m.r, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  drawHealthBar(m.x, m.y - 24, m.ranged ? 24 : 30, 3, m.hp / m.maxHp, team);
}

function drawMonster(m) {
  if (!m.alive) {
    if (m.respawnTimer > 0) {
      ctx.save(); ctx.globalAlpha = .2; ctx.strokeStyle = m.color; ctx.lineWidth = 1.5; ctx.setLineDash([4, 8]);
      ctx.beginPath(); ctx.arc(m.homeX, m.homeY, m.r + 12, 0, 6.3); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
    }
    return;
  }
  const bob = Math.sin(state.time * 2 + m.id) * 2;
  ctx.save(); ctx.translate(m.x, m.y + bob);
  ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(0, m.r * .55, m.r * 1.1, m.r * .45, 0, 0, 6.3); ctx.fill();
  ctx.fillStyle = m.color + '26'; ctx.strokeStyle = m.color + '66'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(0, 0, m.r + 9, 0, 6.3); ctx.stroke();
  ctx.fillStyle = '#233b2f'; ctx.strokeStyle = m.color; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.ellipse(0, 0, m.r, m.r * .75, 0, 0, 6.3); ctx.fill(); ctx.stroke();
  ctx.fillStyle = m.color; ctx.globalAlpha = .65;
  ctx.beginPath(); ctx.ellipse(-m.r * .25, -m.r * .2, m.r * .4, m.r * .3, -.4, 0, 6.3); ctx.fill(); ctx.globalAlpha = 1;
  ctx.fillStyle = '#0a1310';
  ctx.beginPath(); ctx.arc(-m.r * .38, -m.r * .16, 3, 0, 6.3); ctx.fill();
  ctx.beginPath(); ctx.arc(m.r * .38, -m.r * .16, 3, 0, 6.3); ctx.fill();
  ctx.fillStyle = m.color;
  ctx.beginPath(); ctx.arc(-m.r * .38, -m.r * .16, 1.4, 0, 6.3); ctx.fill();
  ctx.beginPath(); ctx.arc(m.r * .38, -m.r * .16, 1.4, 0, 6.3); ctx.fill();
  if (m.buff) {
    ctx.strokeStyle = m.color + '88'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, m.r + 17, 0, 6.3); ctx.stroke();
  }
  ctx.restore();
  drawHealthBar(m.x, m.y - m.r - 20, m.buff ? 68 : 46, 4, m.hp / m.maxHp, m.color, 0, m.buff ? m.name : '');
}

function drawProjectile(p) {
  ctx.save();
  if (p.kind === 'auto') {
    ctx.strokeStyle = p.color; ctx.globalAlpha = .75; ctx.lineWidth = p.towerShot ? 5 : 3;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - (p.vx || (p.target.x - p.x)) * .02, p.y - (p.vy || (p.target.y - p.y)) * .02); ctx.stroke();
    ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 10;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius || 5, 0, 6.3); ctx.fill();
  } else {
    ctx.strokeStyle = p.color; ctx.globalAlpha = .35; ctx.lineWidth = p.radius * 1.2;
    ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * .035, p.y - p.vy * .035); ctx.stroke();
    ctx.globalAlpha = 1; ctx.fillStyle = p.color; ctx.shadowColor = p.color; ctx.shadowBlur = 18;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.radius, 0, 6.3); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(p.x - p.radius * .25, p.y - p.radius * .25, p.radius * .32, 0, 6.3); ctx.fill();
  }
  ctx.restore();
}

function drawEffects() {
  for (const e of state.effects) {
    const a = clamp(e.life / e.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = a;
    switch (e.kind) {
      case 'ring':
        ctx.strokeStyle = e.color; ctx.lineWidth = e.width || 4;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.05 - a * .15), 0, 6.3); ctx.stroke();
        break;
      case 'burst': {
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r);
        g.addColorStop(0, e.color + '99'); g.addColorStop(.6, e.color + '33'); g.addColorStop(1, e.color + '00');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
        break;
      }
      case 'cone':
        ctx.fillStyle = e.color + '55'; ctx.strokeStyle = e.color; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.arc(e.x, e.y, e.r, e.angle - e.spread / 2, e.angle + e.spread / 2); ctx.closePath(); ctx.fill(); ctx.stroke();
        break;
      case 'beam':
        ctx.strokeStyle = e.color; ctx.lineWidth = e.width || 70; ctx.globalAlpha = a * .35; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke();
        break;
      case 'dash':
        ctx.strokeStyle = e.color; ctx.lineWidth = e.width || 20; ctx.globalAlpha = a * .5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.globalAlpha = a; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke();
        break;
      case 'blink':
        ctx.strokeStyle = e.color; ctx.setLineDash([6, 10]); ctx.lineWidth = 2; ctx.globalAlpha = a * .6;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke(); ctx.setLineDash([]);
        break;
      case 'slash':
        ctx.strokeStyle = e.color; ctx.lineWidth = 4; ctx.beginPath();
        ctx.arc(e.x, e.y, e.r, (e.angle || 0) - .9, (e.angle || 0) + .9); ctx.stroke();
        ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke();
        break;
      case 'hit':
        ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.2 - a * .4), 0, 6.3); ctx.fill();
        break;
      case 'muzzle':
        ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * a, 0, 6.3); ctx.fill();
        break;
      case 'heal':
        ctx.strokeStyle = e.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.1 - a * .2), 0, 6.3); ctx.stroke();
        ctx.fillStyle = e.color + '22'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
        break;
      case 'buff': case 'shield': case 'level': case 'spawn':
        ctx.strokeStyle = e.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.4 - a * .5), 0, 6.3); ctx.stroke();
        ctx.globalAlpha = a * .3; ctx.fillStyle = e.color; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.2 - a * .3), 0, 6.3); ctx.fill();
        break;
      case 'death':
        ctx.strokeStyle = e.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1.6 - a * .6), 0, 6.3); ctx.stroke();
        break;
      case 'tower': case 'target':
        ctx.strokeStyle = e.color; ctx.setLineDash([7, 7]); ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
        break;
      case 'sanctuary': {
        const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, e.r);
        g.addColorStop(0, e.color + '44'); g.addColorStop(1, e.color + '00');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
        ctx.strokeStyle = e.color + 'aa'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.stroke();
        break;
      }
      case 'meteor': {
        if (!e.detonated) {
          const t = clamp(1 - (e.timer || 0) / (e.delay || 1), 0, 1);
          ctx.strokeStyle = e.color; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.stroke();
          ctx.fillStyle = e.color + '22'; ctx.beginPath(); ctx.arc(e.x, e.y, e.r * t, 0, 6.3); ctx.fill();
          ctx.fillStyle = e.color; ctx.globalAlpha = .8;
          ctx.beginPath(); ctx.arc(e.x, e.y - 320 * (1 - t), 12 + t * 20, 0, 6.3); ctx.fill();
          ctx.strokeStyle = e.color; ctx.lineWidth = 6; ctx.globalAlpha = .3;
          ctx.beginPath(); ctx.moveTo(e.x + 20, e.y - 350 * (1 - t) - 30); ctx.lineTo(e.x, e.y); ctx.stroke();
        }
        break;
      }
    }
    ctx.restore();
  }
  // traps
  for (const t of state.traps) {
    if (!t.armed) continue;
    ctx.save(); ctx.globalAlpha = .45 + Math.sin(state.time * 5) * .15;
    ctx.strokeStyle = t.color; ctx.lineWidth = 1.5; ctx.setLineDash([3, 6]);
    ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, 6.3); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  }
  // floating text
  for (const t of state.texts) {
    ctx.save(); ctx.globalAlpha = clamp(t.life / t.maxLife * 1.4, 0, 1);
    ctx.font = `900 ${t.size}px Arial`; ctx.textAlign = 'center'; ctx.fillStyle = t.color;
    ctx.shadowColor = 'rgba(0,0,0,.8)'; ctx.shadowBlur = 4;
    ctx.fillText(t.text, t.x, t.y); ctx.restore();
  }
}

function render() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = innerWidth, h = innerHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#081611'; ctx.fillRect(0, 0, w, h);
  if (!state.player) return;

  // camera follow
  const p = state.player;
  const viewW = w / state.zoom, viewH = h / state.zoom;
  let targetX = p.alive ? p.x : state.camera.x;
  let targetY = p.alive ? p.y : state.camera.y;
  if (p.alive) {
    const lookX = Math.cos(p.facing) * 70;
    const lookY = Math.sin(p.facing) * 45;
    targetX += lookX; targetY += lookY;
  }
  const camLerp = 1 - Math.pow(.0009, Math.min(.05, (performance.now() - state.lastFrame) / 1000 || .016));
  state.camera.x = lerp(state.camera.x, targetX, .12);
  state.camera.y = lerp(state.camera.y, targetY, .12);
  if (viewW < WORLD.w) state.camera.x = clamp(state.camera.x, viewW / 2, WORLD.w - viewW / 2); else state.camera.x = WORLD.w / 2;
  if (viewH < WORLD.h) state.camera.y = clamp(state.camera.y, viewH / 2, WORLD.h - viewH / 2); else state.camera.y = WORLD.h / 2;
  if (state.mouse.active) {
    state.mouse.worldX = state.camera.x + (state.mouse.x - w / 2) / state.zoom;
    state.mouse.worldY = state.camera.y + (state.mouse.y - h / 2) / state.zoom;
  }

  const shakeX = state.shake ? rand(-state.shake, state.shake) : 0;
  const shakeY = state.shake ? rand(-state.shake, state.shake) : 0;
  ctx.save();
  ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-state.camera.x, -state.camera.y);

  ctx.drawImage(mapCanvas, 0, 0);

  // sort drawables by y
  const drawables = [];
  state.towers.forEach(t => { if (t.alive) drawables.push({ y: t.y + (t.type === 'crystal' ? 20 : 10), fn: () => t.type === 'crystal' ? drawCrystal(t) : drawTower(t) }); });
  state.monsters.forEach(m => drawables.push({ y: m.y, fn: () => drawMonster(m) }));
  state.minions.forEach(m => { if (m.alive) drawables.push({ y: m.y, fn: () => drawMinion(m) }); });
  state.heroes.forEach(h => { if (h.alive) drawables.push({ y: h.y, fn: () => drawHero(h) }); });
  drawables.sort((a, b) => a.y - b.y).forEach(d => d.fn());

  drawEffects();
  state.projectiles.forEach(drawProjectile);

  // aim reticle
  if (p.alive && state.mouse.active && innerWidth > 700) {
    ctx.save(); ctx.strokeStyle = 'rgba(233,189,103,.28)'; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(state.mouse.worldX, state.mouse.worldY, 14, 0, 6.3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(state.mouse.worldX - 22, state.mouse.worldY); ctx.lineTo(state.mouse.worldX - 7, state.mouse.worldY); ctx.moveTo(state.mouse.worldX + 7, state.mouse.worldY); ctx.lineTo(state.mouse.worldX + 22, state.mouse.worldY); ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  // screen vignette
  const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.max(w, h) * .72);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.55)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);

  // death tint
  if (!p.alive) {
    ctx.fillStyle = 'rgba(40,6,10,.18)'; ctx.fillRect(0, 0, w, h);
    ctx.save(); ctx.textAlign = 'center';
    ctx.font = '900 13px Arial'; ctx.fillStyle = '#ffb3ba';
    ctx.fillText(`RESPAWNING IN ${Math.ceil(p.respawnTimer)}s`, w / 2, h * .4);
    ctx.restore();
  }
}

/* ============================================================
   MODALS / FLOW
   ============================================================ */

function togglePause() {
  if (!state.running || state.ended) return;
  if (!ui.shopModal.classList.contains('hidden')) { closeShop(); return; }
  if (!ui.scoreModal.classList.contains('hidden')) { toggleScoreboard(); return; }
  state.paused = !state.paused;
  ui.pauseModal.classList.toggle('hidden', !state.paused);
  if (!state.paused) state.lastFrame = performance.now();
}

function toggleShop() {
  if (!state.running || state.ended) return;
  if (ui.shopModal.classList.contains('hidden')) openShop(); else closeShop();
}

function openShop() {
  state.paused = true;
  ui.shopModal.classList.remove('hidden');
  renderShop('all');
  $$('#shopCats button').forEach(b => b.classList.remove('active'));
  $('#shopCats button[data-cat="all"]').classList.add('active');
}

function closeShop() {
  ui.shopModal.classList.add('hidden');
  if (ui.pauseModal.classList.contains('hidden')) state.paused = false;
  state.lastFrame = performance.now();
}

function renderShop(cat) {
  const p = state.player;
  ui.shopGold.textContent = Math.round(p.gold).toLocaleString();
  const list = ITEMS.filter(i => cat === 'all' || i.cat === cat);
  ui.shopGrid.innerHTML = list.map(item => {
    const owned = p.items.includes(item.id);
    const can = p.gold >= item.cost && p.items.length < 6 && !owned;
    return `<button class="item-card ${owned ? 'owned' : ''}" data-item="${item.id}" style="opacity:${can || owned ? 1 : .65}">
      <span class="item-icon">${item.icon}</span>
      <div class="item-copy"><b>${item.name}</b><span>${item.desc}</span></div>
      <div class="item-cost">${owned ? 'OWNED' : '◆ ' + item.cost.toLocaleString()}</div>
    </button>`;
  }).join('');
  $$('.item-card').forEach(card => card.addEventListener('click', () => buyItem(card.dataset.item)));
  ui.buildList.innerHTML = p.items.length
    ? p.items.map(id => { const it = ITEMS.find(i => i.id === id); return `<div class="build-item"><span>${it.icon}</span>${it.name}</div>`; }).join('')
    : `<div class="build-item empty">No items yet</div>`;
}

function buyItem(id) {
  const p = state.player;
  const item = ITEMS.find(i => i.id === id);
  if (!item) return;
  if (p.items.includes(id)) { toast('Already equipped'); return; }
  if (p.items.length >= 6) { toast('All item slots are full'); return; }
  if (p.gold < item.cost) { toast('Not enough gold'); Audio.play('click'); return; }
  p.gold -= item.cost;
  p.items.push(id);
  recalcHero(p);
  state.stats.gold = Math.round(p.gold);
  Audio.play('gold');
  toast(`${item.name} equipped`);
  renderShop($('#shopCats button.active')?.dataset.cat || 'all');
  updateHUD(true);
}

function toggleScoreboard() {
  const open = ui.scoreModal.classList.contains('hidden');
  if (open) { buildScoreboard(); ui.scoreModal.classList.remove('hidden'); }
  else ui.scoreModal.classList.add('hidden');
}

function endGame(victory) {
  if (state.ended) return;
  state.ended = true;
  state.running = false;
  state.paused = false;
  $$('.modal').forEach(m => m.classList.add('hidden'));
  const p = state.player;
  if (p) {
    state.stats.kills = p.kills; state.stats.deaths = p.deaths; state.stats.assists = p.assists;
    state.stats.gold = Math.round(p.gold); state.stats.damage = Math.round(p.damageDealt || 0);
  }
  setTimeout(() => {
    showResult(victory, {
      blueKills: state.blueKills, redKills: state.redKills, duration: state.time,
      kills: state.stats.kills, deaths: state.stats.deaths, assists: state.stats.assists,
      gold: state.stats.gold, damage: state.stats.damage
    });
  }, 1300);
}

$('#pauseBtn').addEventListener('click', togglePause);
$('#resumeBtn').addEventListener('click', togglePause);
$('#surrenderBtn').addEventListener('click', () => { ui.pauseModal.classList.add('hidden'); endGame(false); });
$('#scoreboardBtn').addEventListener('click', toggleScoreboard);
$('#closeScore').addEventListener('click', toggleScoreboard);
$('#shopBtn').addEventListener('click', toggleShop);
$('#closeShop').addEventListener('click', closeShop);
$$('#shopCats button').forEach(b => b.addEventListener('click', () => {
  $$('#shopCats button').forEach(x => x.classList.remove('active'));
  b.classList.add('active');
  renderShop(b.dataset.cat);
  Audio.play('click');
}));
$('#resultLobby').addEventListener('click', () => {
  showScreen(ui.menu);
  ui.game.classList.add('hidden');
  setMenuHero(pick(FEATURED));
  Audio.play('click');
});
$('#playAgainBtn').addEventListener('click', () => {
  ui.game.classList.add('hidden');
  openHeroSelect(state.mode);
});
$('#closeSettings').addEventListener('click', () => ui.settingsModal.classList.add('hidden'));
$('#settingsDone').addEventListener('click', () => ui.settingsModal.classList.add('hidden'));

/* ============================================================
   LOOP + BOOT
   ============================================================ */

function startMatch() {
  setupMatch();
  if (!loopStarted) {
    loopStarted = true;
    requestAnimationFrame(loop);
  }
}

let loopStarted = false;
function loop(ts) {
  const dt = Math.min(.05, Math.max(0, (ts - state.lastFrame) / 1000));
  state.lastFrame = ts;
  if (state.running && !state.paused && !state.ended) {
    update(dt);
    hudAccum += dt;
    if (hudAccum > .08) { updateHUD(); hudAccum = 0; }
  }
  if (state.player) render();
  requestAnimationFrame(loop);
}

// boot
ui.game.classList.add('hidden');
setMenuHero('shade');

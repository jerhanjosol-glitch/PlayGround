export const ROLES = ['Fighter', 'Marksman', 'Assassin', 'Mage', 'Tank', 'Support'];

export const HEROES = [
  {
    id: 'aurelia',
    name: 'AURELIA',
    title: 'THE BLADE OF DAWN',
    role: 'Fighter',
    lane: 'EXP',
    difficulty: 2,
    colors: { primary: '#d6a149', secondary: '#9d2f3b', accent: '#ffe6a3', glow: '#ffbe57', skin: '#d6a078', hair: '#f0d7a8', cape: '#6b1e2e', armor: '#b1833e', dark: '#1c1113' },
    weapon: 'sword',
    quote: '“When the last light falls, I will be the dawn that rises.”',
    lore: 'Last knight of the Sunspire. Aurelia carries a blade forged from the first ray of morning — and a vow that no dawn shall ever be extinguished.',
    stats: { hp: 3320, atk: 170, range: 82, speed: 258, interval: 0.62, armor: 28, growthHp: 190, growthAtk: 10 },
    bars: { damage: 82, survival: 64, difficulty: 42 },
    passive: { name: 'Sunforged', desc: 'Every third attack cleaves for bonus true damage.' },
    abilities: [
      { key: 'Q', name: 'DAWNBREAKER', type: 'dash', icon: 'sword', cd: 7, range: 320, radius: 72, dmg: 140, scale: 0.5, color: '#ffd277', desc: 'Dash forward, cutting every enemy in her path.' },
      { key: 'W', name: 'RADIANT GUARD', type: 'shield', icon: 'shield', cd: 11, range: 0, radius: 160, shield: 230, dmg: 70, color: '#ffe9a8', desc: 'Gain a radiant shield and scorch nearby foes.' },
      { key: 'E', name: 'BLADE CYCLONE', type: 'spin', icon: 'cyclone', cd: 8, range: 0, radius: 168, dmg: 105, scale: 0.65, color: '#ffb35f', desc: 'Spin with the dawn blade, damaging all around.' },
      { key: 'R', name: 'SOLAR JUDGMENT', type: 'aoe', icon: 'sun', cd: 46, range: 430, radius: 225, dmg: 320, scale: 1.0, stun: 1.1, color: '#ffcf6b', desc: 'Leap to a target area, stunning enemies in a sunburst.' }
    ]
  },
  {
    id: 'kael',
    name: 'KAEL',
    title: 'THE STORM ARROW',
    role: 'Marksman',
    lane: 'GOLD',
    difficulty: 2,
    colors: { primary: '#58cbd6', secondary: '#266a8c', accent: '#d7fdff', glow: '#6cecf4', skin: '#c88f6f', hair: '#dce9e8', cape: '#123a50', armor: '#3c8c9c', dark: '#101a22' },
    weapon: 'bow',
    quote: '“The storm does not miss. Neither do I.”',
    lore: 'A windrider from the cliff-city of Aerie, Kael bends thunder into arrows. He fights for the memory of a city the sky took back.',
    stats: { hp: 2840, atk: 188, range: 315, speed: 265, interval: 0.68, armor: 20, growthHp: 155, growthAtk: 13 },
    bars: { damage: 93, survival: 38, difficulty: 55 },
    passive: { name: 'Tailwind', desc: 'Attacks build 4% attack speed, stacking five times.' },
    abilities: [
      { key: 'Q', name: 'PIERCING BOLT', type: 'line', icon: 'arrow', cd: 6, range: 620, radius: 34, dmg: 180, scale: 0.8, color: '#8bf4fa', desc: 'Fire an arrow that pierces every enemy in a line.' },
      { key: 'W', name: 'GALE STEP', type: 'dash', icon: 'wind', cd: 10, range: 260, radius: 50, dmg: 40, color: '#a7fbff', desc: 'Ride the wind a short distance and gain attack speed.' },
      { key: 'E', name: 'SCATTERSHOT', type: 'cone', icon: 'fan', cd: 7, range: 420, radius: 100, angle: 0.75, dmg: 155, scale: 0.8, color: '#7ae9f3', desc: 'Loose a fan of arrows, slowing enemies hit.' },
      { key: 'R', name: 'TEMPEST BARRAGE', type: 'rain', icon: 'storm', cd: 50, range: 560, radius: 250, dmg: 135, scale: 0.55, pulses: 4, color: '#9ff8ff', desc: 'Call down four volleys of storm arrows.' }
    ]
  },
  {
    id: 'nyx',
    name: 'NYX',
    title: 'NIGHT’S WHISPER',
    role: 'Assassin',
    lane: 'JUNGLE',
    difficulty: 3,
    colors: { primary: '#b26be6', secondary: '#5b2679', accent: '#ffb1ee', glow: '#d389ff', skin: '#b88775', hair: '#22182c', cape: '#2c133e', armor: '#6a3d91', dark: '#120b1a' },
    weapon: 'daggers',
    quote: '“Close your eyes. The night is kinder that way.”',
    lore: 'The last of the Veiled Court, Nyx trades secrets for lives. No lock, no ward, and no oath has ever kept her out.',
    stats: { hp: 2920, atk: 198, range: 92, speed: 286, interval: 0.55, armor: 22, growthHp: 160, growthAtk: 14 },
    bars: { damage: 96, survival: 34, difficulty: 82 },
    passive: { name: 'Veiled Edge', desc: 'Deals 18% more damage to enemies below 40% health.' },
    abilities: [
      { key: 'Q', name: 'UMBRAL STRIKE', type: 'dash', icon: 'dagger', cd: 8, range: 360, radius: 70, dmg: 175, scale: 0.7, color: '#e7a7ff', execute: 0.18, desc: 'Slip through shadows, striking foes in the path.' },
      { key: 'W', name: 'SMOKE VEIL', type: 'stealth', icon: 'smoke', cd: 14, range: 0, radius: 100, shield: 120, color: '#c38aff', desc: 'Vanish for 2.5s, gaining movement speed.' },
      { key: 'E', name: 'FAN OF KNIVES', type: 'cone', icon: 'fan', cd: 7, range: 330, radius: 85, angle: 0.62, dmg: 145, scale: 0.8, slow: 0.35, color: '#d79bff', desc: 'Throw a fan of poisoned knives that slow.' },
      { key: 'R', name: 'DEATH MARK', type: 'execute', icon: 'moon', cd: 44, range: 390, radius: 120, dmg: 290, scale: 0.9, color: '#f3b5ff', desc: 'Mark a hero for death, detonating after a heartbeat.' }
    ]
  },
  {
    id: 'seraphine',
    name: 'SERAPHINE',
    title: 'THE STARWEAVER',
    role: 'Mage',
    lane: 'MID',
    difficulty: 2,
    colors: { primary: '#7ea5ff', secondary: '#3943a8', accent: '#fff1c9', glow: '#9cb8ff', skin: '#e0b79e', hair: '#eef4ff', cape: '#252a72', armor: '#5d69cf', dark: '#111128' },
    weapon: 'staff',
    quote: '“Every star is a promise. I have kept them all.”',
    lore: 'Seraphine reads the night sky like a ledger of fate. Where her staff turns, constellations unwind and futures are rewritten.',
    stats: { hp: 2700, atk: 156, range: 290, speed: 252, interval: 0.7, armor: 18, growthHp: 150, growthAtk: 11 },
    bars: { damage: 91, survival: 42, difficulty: 63 },
    passive: { name: 'Starbound', desc: 'Casting an ability grants a small shield.' },
    abilities: [
      { key: 'Q', name: 'STARFALL', type: 'aoe', icon: 'star', cd: 6, range: 480, radius: 155, dmg: 185, scale: 0.75, color: '#b9c8ff', desc: 'Call a star down on a target area.' },
      { key: 'W', name: 'ASTRAL SNARE', type: 'projectile', icon: 'orbit', cd: 10, range: 520, radius: 55, dmg: 130, scale: 0.55, root: 1.3, color: '#aec1ff', desc: 'Bind the first enemy hit in starlight.' },
      { key: 'E', name: 'NOVA WARD', type: 'shield', icon: 'shield', cd: 12, range: 380, radius: 130, shield: 240, color: '#e8efff', desc: 'Shield yourself or a nearby ally and grant haste.' },
      { key: 'R', name: 'COSMIC COLLAPSE', type: 'aoe', icon: 'nova', cd: 55, range: 520, radius: 300, dmg: 380, scale: 1.2, stun: 0.7, color: '#dbe4ff', desc: 'Collapse a constellation over the battlefield.' }
    ]
  },
  {
    id: 'bastion',
    name: 'BASTION',
    title: 'THE IRON WALL',
    role: 'Tank',
    lane: 'ROAM',
    difficulty: 1,
    colors: { primary: '#c0a25f', secondary: '#506144', accent: '#dff0bd', glow: '#d9c56f', skin: '#a77b5e', hair: '#5b4b37', cape: '#233a2e', armor: '#718467', dark: '#141b16' },
    weapon: 'shield',
    quote: '“Stand behind me. That is all I ask.”',
    lore: 'A mountain of a man who once guarded a gate for forty years. Bastion does not know how to retreat — only how to endure.',
    stats: { hp: 4250, atk: 135, range: 88, speed: 238, interval: 0.74, armor: 42, growthHp: 255, growthAtk: 8 },
    bars: { damage: 48, survival: 96, difficulty: 28 },
    passive: { name: 'Bulwark', desc: 'Takes 12% less damage while above half health.' },
    abilities: [
      { key: 'Q', name: 'SHIELD BASH', type: 'dash', icon: 'shieldbash', cd: 8, range: 250, radius: 70, dmg: 120, scale: 0.4, stun: 0.9, color: '#e5d490', desc: 'Charge forward and stun the first enemy struck.' },
      { key: 'W', name: 'IRON WALL', type: 'shield', icon: 'wall', cd: 12, range: 0, radius: 130, shield: 520, color: '#e8dfb5', desc: 'Raise an unbreakable shield for 4 seconds.' },
      { key: 'E', name: 'GROUND SLAM', type: 'spin', icon: 'quake', cd: 9, range: 0, radius: 200, dmg: 145, scale: 0.5, slow: 0.4, color: '#d8c788', desc: 'Slam the earth, slowing all nearby enemies.' },
      { key: 'R', name: 'UNBREAKABLE', type: 'taunt', icon: 'fortress', cd: 48, range: 0, radius: 240, dmg: 110, scale: 0.4, taunt: 1.5, color: '#f1e7bb', desc: 'Taunt nearby enemies and become nearly immovable.' }
    ]
  },
  {
    id: 'mira',
    name: 'MIRA',
    title: 'THE TIDE ORACLE',
    role: 'Support',
    lane: 'ROAM',
    difficulty: 2,
    colors: { primary: '#65dfcf', secondary: '#2b7f8e', accent: '#e9fffb', glow: '#85fff0', skin: '#e2b79b', hair: '#b7f4ee', cape: '#174e57', armor: '#5ac4bd', dark: '#0d2025' },
    weapon: 'orb',
    quote: '“The tide remembers every tear. Let it carry yours away.”',
    lore: 'Mira listens to the ocean between worlds. Her songs mend wounds, calm storms, and occasionally convince fate to look the other way.',
    stats: { hp: 3080, atk: 148, range: 295, speed: 254, interval: 0.67, armor: 24, growthHp: 175, growthAtk: 9 },
    bars: { damage: 68, survival: 58, difficulty: 47 },
    passive: { name: 'Undertow', desc: 'Nearby allies regenerate 1.5% health every second.' },
    abilities: [
      { key: 'Q', name: 'TIDEBOLT', type: 'projectile', icon: 'wave', cd: 6, range: 500, radius: 65, dmg: 140, scale: 0.5, heal: 80, color: '#9bfff4', desc: 'A bolt of tidewater that damages and mends.' },
      { key: 'W', name: 'BLESSING', type: 'heal', icon: 'heal', cd: 10, range: 420, radius: 140, heal: 240, shield: 170, color: '#bafff5', desc: 'Heal and shield the most wounded ally.' },
      { key: 'E', name: 'UNDERTOW', type: 'spin', icon: 'whirl', cd: 8, range: 0, radius: 195, dmg: 95, scale: 0.4, slow: 0.45, color: '#7ff0e8', desc: 'Summon a swirling current that slows enemies.' },
      { key: 'R', name: 'OCEAN’S EMBRACE', type: 'heal', icon: 'ocean', cd: 52, range: 0, radius: 360, heal: 460, shield: 180, cleanse: true, color: '#dcfffb', desc: 'A great wave heals all nearby allies and cleanses them.' }
    ]
  }
];

export const ITEMS = [
  { id: 'dustboots', name: 'Dust Boots', cost: 600, cat: 'Movement', icon: 'boots', stats: { speed: 40 }, desc: 'Light boots for crossing the arena in a hurry.' },
  { id: 'warriorboots', name: 'Warrior Boots', cost: 820, cat: 'Movement', icon: 'boots', stats: { speed: 32, armor: 18 }, desc: 'Reinforced boots that turn glancing blows aside.' },
  { id: 'arcaneboots', name: 'Arcane Boots', cost: 760, cat: 'Movement', icon: 'boots', stats: { speed: 30, cdr: 10 }, desc: 'Woven with ley-thread. Hastens ability cooldowns.' },
  { id: 'bloodlust', name: 'Bloodlust Axe', cost: 2050, cat: 'Attack', icon: 'axe', stats: { atk: 58, lifesteal: 12 }, desc: 'A cruel edge that drinks deep from every wound.' },
  { id: 'despair', name: 'Blade of Despair', cost: 2450, cat: 'Attack', icon: 'sword', stats: { atk: 92, crit: 8 }, desc: 'Massive attack power. A blade said to mourn its wielders.' },
  { id: 'berserker', name: 'Berserker’s Fury', cost: 2320, cat: 'Attack', icon: 'fury', stats: { atk: 46, crit: 24 }, desc: 'Critical strikes deal devastating damage.' },
  { id: 'holycrystal', name: 'Holy Crystal', cost: 2380, cat: 'Magic', icon: 'crystal', stats: { atk: 46, cdr: 8, magic: 1 }, desc: 'Amplifies ability damage by 20%.' },
  { id: 'talisman', name: 'Enchanted Talisman', cost: 1980, cat: 'Magic', icon: 'talisman', stats: { hp: 320, cdr: 20 }, desc: 'Ancient script reduces ability cooldowns.' },
  { id: 'athena', name: 'Athena’s Shield', cost: 2160, cat: 'Defense', icon: 'shield', stats: { hp: 820, armor: 24 }, desc: 'A broad aegis that blunts the heaviest blows.' },
  { id: 'immortality', name: 'Immortality', cost: 2280, cat: 'Defense', icon: 'immortal', stats: { hp: 720, armor: 16 }, desc: 'Once per battle, rise again with 40% health.' },
  { id: 'dominance', name: 'Dominance Ice', cost: 2050, cat: 'Defense', icon: 'ice', stats: { hp: 500, armor: 48 }, desc: 'A freezing aura slows nearby enemies and hastens you.' },
  { id: 'windnature', name: 'Wind of Nature', cost: 2100, cat: 'Defense', icon: 'wind', stats: { atk: 48, speed: 16 }, desc: 'The wind shrugs off physical blows for 2 seconds.' }
];

export const MODES = {
  classic: { name: 'CLASSIC', sub: '5 VS 5 · DAWN MAP', duration: 900, enemyWave: 1, desc: 'A full three-lane battle across the Dawnland.' },
  ranked: { name: 'RANKED', sub: 'MYTHIC · RANKED PLAY', duration: 900, enemyWave: 1.08, desc: 'Every kill matters. Climb the Mythic ladder.' },
  brawl: { name: 'BRAWL', sub: 'ONE LANE · NONSTOP', duration: 600, enemyWave: 1.3, desc: 'A single lane. No jungle. No mercy.' }
};

export const AI_NAMES = [
  ['Kestrel', 'Dawnblade', 'Ironvale', 'Lumen', 'Sable'],
  ['Vex', 'Morrow', 'Scarlet', 'Grave', 'Ash']
];

export const LANES = ['EXP', 'MID', 'GOLD', 'ROAM', 'JUNGLE'];

export const QUICK_CHAT = [
  'Enemy missing — be careful!',
  'Let’s take the Turtle.',
  'Push the tower!',
  'Fall back and regroup.',
  'Well played!',
  'I’ll defend the base.',
  'Group up mid.',
  'Need backup!'
];

import { HEROES, ITEMS, MODES, AI_NAMES } from './data.js';

const WORLD = 3000;
const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const dist2 = (a, b) => (a.x - b.x) ** 2 + (a.y - b.y) ** 2;
const norm = (x, y) => { const l = Math.hypot(x, y) || 1; return { x: x / l, y: y / l }; };
const timeStr = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const seeded = (seed => () => (seed = (seed * 9301 + 49297) % 233280) / 233280)(7319);

const BASE = {
  blue: { x: 390, y: 2610 },
  red: { x: 2610, y: 390 }
};

const LANE_PATHS = {
  top: [
    { x: 560, y: 2480 }, { x: 500, y: 2000 }, { x: 500, y: 1260 }, { x: 600, y: 680 },
    { x: 1120, y: 500 }, { x: 1880, y: 470 }, { x: 2350, y: 590 }, { x: 2540, y: 860 }
  ],
  mid: [
    { x: 720, y: 2310 }, { x: 1010, y: 2030 }, { x: 1500, y: 1500 }, { x: 1990, y: 1050 }, { x: 2290, y: 720 }
  ],
  bot: [
    { x: 690, y: 2550 }, { x: 1180, y: 2580 }, { x: 1710, y: 2580 }, { x: 2260, y: 2490 },
    { x: 2510, y: 2110 }, { x: 2520, y: 1480 }, { x: 2570, y: 930 }
  ]
};

const TOWER_DEFS = [
  { team: 'blue', lane: 'top', x: 500, y: 2080, tier: 2 },
  { team: 'blue', lane: 'top', x: 515, y: 1350, tier: 1 },
  { team: 'blue', lane: 'mid', x: 1000, y: 2030, tier: 2 },
  { team: 'blue', lane: 'mid', x: 1200, y: 1800, tier: 1 },
  { team: 'blue', lane: 'bot', x: 1010, y: 2570, tier: 2 },
  { team: 'blue', lane: 'bot', x: 1590, y: 2585, tier: 1 },
  { team: 'red', lane: 'top', x: 705, y: 555, tier: 2 },
  { team: 'red', lane: 'top', x: 2110, y: 500, tier: 1 },
  { team: 'red', lane: 'mid', x: 1940, y: 1095, tier: 2 },
  { team: 'red', lane: 'mid', x: 1800, y: 1210, tier: 1 },
  { team: 'red', lane: 'bot', x: 2420, y: 2370, tier: 2 },
  { team: 'red', lane: 'bot', x: 2535, y: 1780, tier: 1 }
];

const XP_TABLE = [0, 100, 240, 430, 670, 960, 1300, 1700, 2150, 2650, 3200, 3800, 4450, 5150, 5900];
const ROLE_LANE = { Fighter: 'top', Marksman: 'bot', Mage: 'mid', Assassin: 'mid', Tank: 'mid', Support: 'bot' };
const RECOMMENDED = {
  Fighter: ['warriorboots', 'bloodlust', 'athena', 'despair', 'immortality', 'dominance'],
  Marksman: ['dustboots', 'berserker', 'despair', 'bloodlust', 'windnature', 'immortality'],
  Assassin: ['dustboots', 'despair', 'berserker', 'bloodlust', 'immortality', 'windnature'],
  Mage: ['arcaneboots', 'holycrystal', 'talisman', 'athena', 'immortality', 'dominance'],
  Tank: ['warriorboots', 'athena', 'dominance', 'immortality', 'talisman', 'bloodlust'],
  Support: ['arcaneboots', 'talisman', 'athena', 'immortality', 'dominance', 'holycrystal']
};

const TEAM_COLOR = {
  blue: { main: '#58dcff', dark: '#0d5d7c', light: '#c6f6ff', glow: 'rgba(88,220,255,.65)' },
  red: { main: '#ff6076', dark: '#7a1d2b', light: '#ffd1d6', glow: 'rgba(255,96,118,.6)' }
};

const HERO_MODEL = {
  aurelia: { weapon: 'sword', cape: '#6d1e2d', metal: '#d7ad61' },
  kael: { weapon: 'bow', cape: '#194b60', metal: '#67d6df' },
  nyx: { weapon: 'daggers', cape: '#3b1851', metal: '#b57be6' },
  seraphine: { weapon: 'staff', cape: '#2c327e', metal: '#92a9ff' },
  bastion: { weapon: 'shield', cape: '#263b2c', metal: '#c2ac6d' },
  mira: { weapon: 'orb', cape: '#1b5860', metal: '#75ebdf' }
};

/* ─────────────────────────── terrain painting ─────────────────────────── */
function makeTerrain() {
  const cv = document.createElement('canvas');
  cv.width = WORLD; cv.height = WORLD;
  const g = cv.getContext('2d');
  const bg = g.createLinearGradient(0, 0, WORLD, WORLD);
  bg.addColorStop(0, '#13251e');
  bg.addColorStop(.35, '#10251f');
  bg.addColorStop(.7, '#15291f');
  bg.addColorStop(1, '#0d1d1b');
  g.fillStyle = bg; g.fillRect(0, 0, WORLD, WORLD);

  // broad tonal patches
  for (let i = 0; i < 110; i++) {
    const x = seeded() * WORLD, y = seeded() * WORLD, r = 80 + seeded() * 330;
    const c = ['#1a3325', '#0d211c', '#1d3526', '#162c22', '#213a29'][Math.floor(seeded() * 5)];
    g.globalAlpha = .15 + seeded() * .16;
    g.fillStyle = c;
    g.beginPath(); g.ellipse(x, y, r, r * (.45 + seeded() * .7), seeded() * TAU, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;

  // river — diagonal from north-west to south-east
  const river = new Path2D();
  river.moveTo(-160, 280);
  river.bezierCurveTo(650, 620, 880, 1120, 1430, 1430);
  river.bezierCurveTo(2020, 1770, 2240, 2380, 3180, 2860);
  const strokeRiver = (width, color, alpha = 1) => {
    g.globalAlpha = alpha; g.strokeStyle = color; g.lineWidth = width; g.lineCap = 'round'; g.stroke(river); g.globalAlpha = 1;
  };
  strokeRiver(230, '#081514');
  strokeRiver(205, '#123b3d');
  strokeRiver(170, '#1b5960', .82);
  strokeRiver(130, '#236d72', .46);
  // water highlights
  g.strokeStyle = 'rgba(143,238,235,.2)'; g.lineWidth = 2;
  for (let i = 0; i < 70; i++) {
    const t = seeded();
    const x = lerp(-40, 3000, t), y = lerp(410, 2660, t) + Math.sin(t * 31) * 95;
    g.globalAlpha = .16 + seeded() * .3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 35, y - 8, x + 70 + seeded() * 40, y + 1); g.stroke();
  }
  g.globalAlpha = 1;

  // soft underlay for all lanes
  const drawLane = (points) => {
    g.beginPath(); g.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
      const p = points[i], prev = points[i - 1];
      const mx = (prev.x + p.x) / 2, my = (prev.y + p.y) / 2;
      g.quadraticCurveTo(prev.x, prev.y, mx, my);
    }
    g.lineTo(points.at(-1).x, points.at(-1).y);
  };
  for (const key of Object.keys(LANE_PATHS)) {
    drawLane(LANE_PATHS[key]);
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = 'rgba(4,9,8,.6)'; g.lineWidth = 226; g.stroke();
    g.strokeStyle = '#26312b'; g.lineWidth = 198; g.stroke();
    g.strokeStyle = '#313d33'; g.lineWidth = 166; g.stroke();
    g.strokeStyle = 'rgba(79,101,77,.25)'; g.lineWidth = 130; g.stroke();
    g.setLineDash([2, 18]); g.strokeStyle = 'rgba(226,188,112,.14)'; g.lineWidth = 2; g.stroke(); g.setLineDash([]);
  }

  // lane stones
  for (let i = 0; i < 240; i++) {
    const lane = LANE_PATHS[['top', 'mid', 'bot'][i % 3]];
    const p = lane[Math.floor(seeded() * lane.length)];
    const x = p.x + (seeded() - .5) * 150, y = p.y + (seeded() - .5) * 150;
    g.globalAlpha = .12 + seeded() * .16;
    g.fillStyle = seeded() > .5 ? '#839176' : '#0b1613';
    g.beginPath(); g.ellipse(x, y, 6 + seeded() * 14, 3 + seeded() * 7, seeded() * TAU, 0, TAU); g.fill();
  }
  g.globalAlpha = 1;

  // river bridges at lane crossings
  const bridges = [{ x: 1460, y: 1480, a: -.72 }, { x: 770, y: 710, a: -.72 }, { x: 2300, y: 2310, a: -.72 }];
  for (const b of bridges) {
    g.save(); g.translate(b.x, b.y); g.rotate(b.a);
    g.fillStyle = '#2a2820'; g.fillRect(-135, -105, 270, 210);
    g.strokeStyle = '#655b42'; g.lineWidth = 3; g.strokeRect(-135, -105, 270, 210);
    g.fillStyle = '#3a382c';
    for (let i = -120; i < 130; i += 24) { g.fillRect(i, -100, 19, 200); }
    g.strokeStyle = 'rgba(206,177,107,.18)'; g.lineWidth = 1;
    for (let i = -120; i < 130; i += 24) { g.beginPath(); g.moveTo(i, -100); g.lineTo(i, 100); g.stroke(); }
    g.restore();
  }

  // base plazas
  for (const team of ['blue', 'red']) {
    const b = BASE[team], tc = TEAM_COLOR[team];
    g.save(); g.translate(b.x, b.y);
    g.fillStyle = 'rgba(4,10,10,.55)'; g.beginPath(); g.arc(0, 0, 330, 0, TAU); g.fill();
    g.strokeStyle = tc.main; g.globalAlpha = .16; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 285, 0, TAU); g.stroke();
    g.globalAlpha = .35; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 235, 0, TAU); g.stroke();
    g.setLineDash([5, 13]); g.beginPath(); g.arc(0, 0, 315, 0, TAU); g.stroke(); g.setLineDash([]);
    g.globalAlpha = .2;
    for (let i = 0; i < 12; i++) {
      g.rotate(TAU / 12);
      g.fillStyle = tc.main; g.fillRect(218, -4, 44, 8);
    }
    g.restore(); g.globalAlpha = 1;
  }

  // jungle camps
  const camps = [{ x: 1170, y: 930 }, { x: 1990, y: 2070 }, { x: 780, y: 1700 }, { x: 2240, y: 1260 }];
  for (const c of camps) {
    g.save(); g.translate(c.x, c.y);
    g.fillStyle = 'rgba(5,10,8,.6)'; g.beginPath(); g.arc(0, 0, 86, 0, TAU); g.fill();
    g.strokeStyle = 'rgba(194,162,100,.18)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.stroke();
    g.setLineDash([3, 8]); g.beginPath(); g.arc(0, 0, 58, 0, TAU); g.stroke(); g.setLineDash([]);
    for (let i = 0; i < 5; i++) {
      g.rotate(TAU / 5); g.fillStyle = 'rgba(145,132,88,.25)'; g.fillRect(55, -3, 12, 6);
    }
    g.restore();
  }

  // trees, rocks, bushes
  const nearLane = (x, y, pad = 185) => Object.values(LANE_PATHS).some(lane => {
    for (let i = 0; i < lane.length - 1; i++) {
      const a = lane[i], b = lane[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y;
      const t = clamp(((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy), 0, 1);
      if (Math.hypot(x - (a.x + dx * t), y - (a.y + dy * t)) < pad) return true;
    }
    return false;
  });
  const nearBase = (x, y) => Math.min(Math.hypot(x - BASE.blue.x, y - BASE.blue.y), Math.hypot(x - BASE.red.x, y - BASE.red.y)) < 380;

  const drawTree = (x, y, s) => {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.32)'; g.beginPath(); g.ellipse(8, 10, 32 * s, 15 * s, .5, 0, TAU); g.fill();
    g.fillStyle = '#2a2418'; g.fillRect(-4 * s, -4 * s, 8 * s, 20 * s);
    const tones = ['#183b29', '#1e4a31', '#245538', '#143324'];
    for (let i = 0; i < 4; i++) {
      g.fillStyle = tones[i];
      g.beginPath(); g.arc((i - 1.5) * 14 * s, -20 * s - i * 4, (24 - i * 2) * s, 0, TAU); g.fill();
    }
    g.fillStyle = 'rgba(133,182,112,.15)';
    g.beginPath(); g.arc(-8 * s, -34 * s, 13 * s, 0, TAU); g.fill();
    g.restore();
  };
  const drawBush = (x, y, s) => {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.22)'; g.beginPath(); g.ellipse(0, 7, 30 * s, 12 * s, 0, 0, TAU); g.fill();
    for (let i = 0; i < 5; i++) {
      g.fillStyle = i % 2 ? '#244c30' : '#1b3d28';
      g.beginPath(); g.arc((i - 2) * 11 * s, -4 + Math.sin(i) * 3, 14 * s, 0, TAU); g.fill();
    }
    g.strokeStyle = 'rgba(130,177,105,.2)'; g.lineWidth = 1;
    for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(-22 * s + i * 8 * s, 4); g.lineTo(-26 * s + i * 8 * s, -9 * s); g.stroke(); }
    g.restore();
  };
  const drawRock = (x, y, s) => {
    g.save(); g.translate(x, y);
    g.fillStyle = 'rgba(0,0,0,.28)'; g.beginPath(); g.ellipse(3, 9, 25 * s, 10 * s, 0, 0, TAU); g.fill();
    g.fillStyle = '#394138'; g.beginPath(); g.moveTo(-24 * s, 8 * s); g.lineTo(-14 * s, -18 * s); g.lineTo(9 * s, -25 * s); g.lineTo(25 * s, -3 * s); g.lineTo(17 * s, 12 * s); g.closePath(); g.fill();
    g.fillStyle = '#4b5447'; g.beginPath(); g.moveTo(-14 * s, -18 * s); g.lineTo(9 * s, -25 * s); g.lineTo(7 * s, -8 * s); g.lineTo(-8 * s, -3 * s); g.closePath(); g.fill();
    g.restore();
  };

  for (let i = 0; i < 120; i++) {
    const x = 90 + seeded() * 2820, y = 90 + seeded() * 2820;
    if (nearLane(x, y, 185) || nearBase(x, y)) continue;
    drawTree(x, y, .7 + seeded() * .7);
  }
  for (let i = 0; i < 55; i++) {
    const x = 100 + seeded() * 2800, y = 100 + seeded() * 2800;
    if (nearLane(x, y, 165) || nearBase(x, y)) continue;
    drawBush(x, y, .65 + seeded() * .55);
  }
  for (let i = 0; i < 48; i++) {
    const x = 120 + seeded() * 2760, y = 120 + seeded() * 2760;
    if (nearLane(x, y, 170) || nearBase(x, y)) continue;
    drawRock(x, y, .6 + seeded() * .9);
  }

  // border cliffs
  g.fillStyle = '#08110f';
  g.fillRect(0, 0, WORLD, 70); g.fillRect(0, WORLD - 70, WORLD, 70);
  g.fillRect(0, 0, 70, WORLD); g.fillRect(WORLD - 70, 0, 70, WORLD);
  for (let i = 0; i < 80; i++) {
    const side = Math.floor(seeded() * 4);
    let x, y;
    if (side === 0) { x = seeded() * WORLD; y = 55 + seeded() * 25; }
    else if (side === 1) { x = seeded() * WORLD; y = WORLD - 55 - seeded() * 25; }
    else if (side === 2) { x = 55 + seeded() * 25; y = seeded() * WORLD; }
    else { x = WORLD - 55 - seeded() * 25; y = seeded() * WORLD; }
    drawRock(x, y, .8 + seeded() * .8);
  }

  // soft world vignette
  const vg = g.createRadialGradient(1500, 1500, 850, 1500, 1500, 2200);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,.52)');
  g.fillStyle = vg; g.fillRect(0, 0, WORLD, WORLD);

  return cv;
}

/* ─────────────────────────── arena ─────────────────────────── */
export class Arena {
  constructor(canvas, heroId, modeKey, callbacks = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.heroId = heroId;
    this.modeKey = modeKey || 'classic';
    this.mode = MODES[this.modeKey] || MODES.classic;
    this.cb = callbacks;
    this.terrain = makeTerrain();
    this.entities = [];
    this.heroes = [];
    this.minions = [];
    this.turrets = [];
    this.monsters = [];
    this.projectiles = [];
    this.effects = [];
    this.floats = [];
    this.timers = [];
    this.decals = [];
    this.time = 0;
    this.kills = { blue: 0, red: 0 };
    this.teamGold = { blue: 0, red: 0 };
    this.paused = false;
    this.ended = false;
    this.waveTimer = 6;
    this.miniTimer = 0;
    this.hudTimer = 0;
    this.shake = 0;
    this.zoom = 1;
    this.camera = { x: BASE.blue.x, y: BASE.blue.y };
    this.player = null;
    this.keys = new Set();
    this.joystick = { x: 0, y: 0 };
    this.playerDamage = 0;
    this.buffs = { blue: [], red: [] };
    this.teamBuffs = { blue: {}, red: {} };
    this.lastHud = 0;
    this.firstBlood = false;
    this.tutorialSeen = false;
    this.lastAttacker = null;
    this.onEnd = callbacks.onEnd || (() => {});
    this.spawnWorld();
    this.resize();
    this.bindInput();
  }

  /* ─────────── setup ─────────── */
  spawnWorld() {
    const playerHero = HEROES.find(h => h.id === this.heroId) || HEROES[0];
    const others = HEROES.filter(h => h.id !== playerHero.id);
    const bluePool = [...others].sort(() => Math.random() - .5);
    const redPool = [...others].sort(() => Math.random() - .5);

    const makeHero = (hero, team, name, lane, isPlayer = false, slot = 0) => {
      const spawn = this.spawnPoint(team, slot);
      const h = {
        kind: 'hero', team, hero, name, isPlayer, lane,
        x: spawn.x, y: spawn.y, spawnX: spawn.x, spawnY: spawn.y,
        facing: team === 'blue' ? -Math.PI / 4 : Math.PI * .75,
        radius: 26, alive: true, hp: 1, maxHp: 1, shield: 0,
        level: 1, xp: 0, gold: 500, kills: 0, deaths: 0, assists: 0,
        items: [], cooldowns: [0, 0, 0, 0], attackTimer: 0, attackAnim: 0,
        damageDealt: 0, damageTaken: 0, cs: 0, respawn: 0, recall: 0,
        hitFlash: 0, shieldTimer: 0, stun: 0, root: 0, slow: 0, slowFactor: 1,
        haste: 0, stealth: 0, invuln: 0, taunt: 0, combo: 0, lastCombat: -10,
        aiTimer: Math.random() * .8, buyTimer: 8 + Math.random() * 10, laneIndex: 0,
        target: null, moveTarget: null, patrol: null, dead: false,
        buffs: { atk: 0, speed: 0, aspd: 0, shield: 0 },
        trail: [], dash: null, lastDamagedBy: null, reviveUsed: false,
        recallFx: 0, levelFlash: 0, spawnGuard: 2, mvpScore: 0, bought: 0
      };
      h.laneIndex = team === 'blue' ? 0 : LANE_PATHS[lane].length - 1;
      this.recalcStats(h, true);
      h.hp = h.maxHp;
      this.entities.push(h); this.heroes.push(h);
      return h;
    };

    // player + four allies
    const playerLane = this.modeKey === 'brawl' ? 'mid' : ROLE_LANE[playerHero.role] || 'mid';
    this.player = makeHero(playerHero, 'blue', 'NOVA', playerLane, true, 0);
    const blueNames = AI_NAMES[0];
    const blueLanes = ['top', 'mid', 'bot', 'mid'];
    for (let i = 0; i < 4; i++) {
      const hero = bluePool[i % bluePool.length];
      const lane = this.modeKey === 'brawl' ? 'mid' : (blueLanes[i] || 'mid');
      makeHero(hero, 'blue', blueNames[i], lane, false, i + 1);
    }
    const redLanes = ['top', 'mid', 'bot', 'mid', 'bot'];
    for (let i = 0; i < 5; i++) {
      const hero = redPool[i % redPool.length];
      makeHero(hero, 'red', AI_NAMES[1][i], this.modeKey === 'brawl' ? 'mid' : redLanes[i], false, i);
    }

    // turrets
    for (const d of TOWER_DEFS) {
      if (this.modeKey === 'brawl' && d.lane !== 'mid') continue;
      this.turrets.push({
        kind: 'turret', team: d.team, lane: d.lane, tier: d.tier,
        x: d.x, y: d.y, radius: 37, alive: true, hp: 3000, maxHp: 3000,
        attackRange: 330, attackDamage: 150, attackInterval: 1.15, attackTimer: 0,
        target: null, hitFlash: 0, aim: 0, invuln: 0, dead: false
      });
    }
    // bases
    for (const team of ['blue', 'red']) {
      const b = BASE[team];
      this.turrets.push({
        kind: 'base', team, x: b.x, y: b.y, radius: 92, alive: true,
        hp: 7800, maxHp: 7800, attackRange: 390, attackDamage: 260,
        attackInterval: 1.4, attackTimer: 0, target: null, hitFlash: 0, aim: 0, invuln: true, dead: false
      });
    }

    // brawl mode: trim outer lanes entirely
    if (this.modeKey === 'brawl') {
      for (const h of this.heroes) h.lane = 'mid';
      for (const t of this.turrets) if (t.kind === 'turret') t.attackDamage = 120;
    }

    // camera + initial announcement
    this.camera.x = this.player.x; this.camera.y = this.player.y;
    this.emit('announce', { title: 'WELCOME TO THE DAWNLAND', sub: this.modeKey === 'brawl' ? 'ONE LANE. NO MERCY.' : 'THREE LANES. ONE THRONE.' });
  }

  spawnPoint(team, slot) {
    const b = BASE[team];
    const dir = team === 'blue' ? -1 : 1;
    const angle = (team === 'blue' ? -2.35 : .78) + (slot - 2) * .19;
    return { x: b.x + Math.cos(angle) * (150 + slot * 7), y: b.y + Math.sin(angle) * (150 + slot * 7) };
  }

  /* ─────────── stats / items ─────────── */
  recalcStats(h, full = false) {
    const s = h.hero.stats;
    const lvl = h.level - 1;
    let hp = s.hp + s.growthHp * lvl;
    let atk = s.atk + s.growthAtk * lvl;
    let armor = s.armor + lvl * 2.2;
    let speed = s.speed;
    let cdr = 0, crit = 0, lifesteal = 0, magic = 0;
    for (const item of h.items) {
      const st = item.stats || {};
      hp += st.hp || 0; atk += st.atk || 0; armor += st.armor || 0;
      speed += st.speed || 0; cdr += st.cdr || 0; crit += st.crit || 0;
      lifesteal += st.lifesteal || 0; magic += st.magic || 0;
    }
    // role-specific level scaling for a satisfying power curve
    if (h.hero.role === 'Tank') hp *= 1.12;
    if (h.hero.role === 'Marksman' || h.hero.role === 'Assassin') atk *= 1.08;
    const oldMax = h.maxHp;
    h.maxHp = Math.round(hp);
    h.atk = Math.round(atk);
    h.armor = Math.round(armor);
    h.speed = speed;
    h.range = s.range;
    h.interval = s.interval;
    h.cdr = Math.min(40, cdr);
    h.crit = crit;
    h.lifesteal = lifesteal;
    h.magic = magic ? 1.2 : 1;
    if (full) h.hp = h.maxHp;
    else if (h.hp > h.maxHp) h.hp = h.maxHp;
    else if (oldMax && h.hp > 0) h.hp += Math.max(0, h.maxHp - oldMax) * (h.hp / oldMax);
  }

  itemById(id) { return ITEMS.find(i => i.id === id); }

  buyItem(id) {
    const h = this.player;
    const item = this.itemById(id);
    if (!item) return { ok: false, msg: 'Item not found.' };
    if (!h || !h.alive) return { ok: false, msg: 'You must be alive to purchase.' };
    if (h.items.length >= 6) return { ok: false, msg: 'Your build is full. Sell an item first.' };
    if (h.gold < item.cost) return { ok: false, msg: `Not enough gold — need ${item.cost - Math.floor(h.gold)} more.` };
    h.gold -= item.cost;
    h.items.push({ ...item });
    h.bought++;
    this.recalcStats(h);
    this.spawnEffect('ring', { x: h.x, y: h.y, r: 40, color: '#ffe3a1', life: .6, maxR: 100 });
    this.emit('toast', `${item.name} equipped`);
    return { ok: true };
  }

  sellItem(index) {
    const h = this.player;
    if (!h || !h.items[index]) return { ok: false };
    const item = h.items.splice(index, 1)[0];
    h.gold += Math.floor(item.cost * .7);
    this.recalcStats(h);
    this.emit('toast', `${item.name} sold`);
    return { ok: true };
  }

  /* ─────────── input ─────────── */
  bindInput() {
    this._onKeyDown = e => {
      if (e.repeat) return;
      this.keys.add(e.code);
      const k = e.key.toLowerCase();
      if (['q', 'w', 'e', 'r'].includes(k)) this.castSlot(['q', 'w', 'e', 'r'].indexOf(k));
      if (k === 'b') this.startRecall();
      if (k === 'h') this.useHeal();
      if (k === 'p') this.emit('shop', null);
      if (k === ' ') { e.preventDefault(); this.manualAttack(); }
    };
    this._onKeyUp = e => this.keys.delete(e.code);
    window.addEventListener('keydown', this._onKeyDown);
    window.addEventListener('keyup', this._onKeyUp);
  }

  destroy() {
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('keyup', this._onKeyUp);
    this.ended = true;
  }

  resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.w = window.innerWidth; this.h = window.innerHeight; this.dpr = dpr;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    const base = Math.min(this.w / 1320, this.h / 780);
    this.zoom = clamp(base, .62, 1.18);
    if (this.w < 720) this.zoom = Math.max(.64, Math.min(.92, this.w / 720));
  }

  setJoystick(x, y) {
    this.joystick.x = x; this.joystick.y = y;
    if (Math.hypot(x, y) > .08) this.player.facing = Math.atan2(y, x);
  }

  moveVector() {
    let x = this.joystick.x, y = this.joystick.y;
    if (Math.hypot(x, y) < .08) {
      x = (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0);
      y = (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) - (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0);
    }
    const l = Math.hypot(x, y);
    if (l < .08) return { x: 0, y: 0 };
    return { x: x / Math.max(1, l), y: y / Math.max(1, l), mag: Math.min(1, l) };
  }

  manualAttack() {
    if (!this.player?.alive) return;
    const enemyBase = this.turrets.find(t => t.kind === 'base' && t.team !== this.player.team && !t.invuln && dist(this.player, t) < this.player.range + t.radius + 30);
    const target = this.findTarget(this.player, this.player.range + 30, true) || this.findTarget(this.player, this.player.range + 100, false) || enemyBase;
    if (target) {
      this.player.target = target;
      if (this.player.attackTimer <= 0) this.heroAttack(this.player, target);
    } else {
      this.emit('toast', 'No target in range');
    }
  }

  /* ─────────── targeting / combat helpers ─────────── */
  enemiesOf(team) { return [...this.entities, ...this.monsters, ...this.turrets].filter(e => e.alive && e.team !== team && e.kind !== 'base'); }
  findTarget(source, range, preferHero = false, includeBase = false) {
    let best = null, bestScore = Infinity;
    const all = [...this.entities, ...this.monsters, ...this.turrets];
    for (const e of all) {
      if (!e.alive || e.team === source.team || e.dead) continue;
      if (e.kind === 'base' && (!includeBase || e.invuln)) continue;
      const d = dist(source, e) - (e.radius || 0);
      if (d > range) continue;
      let score = d;
      if (preferHero && e.kind === 'hero') score -= 600;
      if (e.kind === 'minion') score += 70;
      if (e.kind === 'turret') score += 90;
      if (score < bestScore) { bestScore = score; best = e; }
    }
    return best;
  }

  nearestAlly(source, range, wounded = false) {
    let best = null, score = Infinity;
    for (const h of this.heroes) {
      if (!h.alive || h.team !== source.team) continue;
      const d = dist(source, h);
      if (d > range) continue;
      const s = d - (wounded ? (1 - h.hp / h.maxHp) * 500 : 0);
      if (s < score) { score = s; best = h; }
    }
    return best;
  }

  dealDamage(source, target, amount, opts = {}) {
    if (!target?.alive || target.invuln > 0) return 0;
    if (target.kind === 'hero' && target.spawnGuard > 0) return 0;
    let dmg = amount;
    if (source?.kind === 'hero' && this.teamBuffs[source.team]?.dmgUntil > this.time) dmg *= 1.12;
    if (!opts.trueDamage) {
      const armor = target.armor || (target.kind === 'minion' ? 10 : target.kind === 'turret' ? 45 : 0);
      dmg *= 100 / (100 + armor);
    }
    if (source?.kind === 'hero') {
      if (source.crit && opts.basic && Math.random() * 100 < source.crit) { dmg *= 1.65; opts.crit = true; }
      if (source.hero.id === 'nyx' && target.kind === 'hero' && target.hp / target.maxHp < .4) dmg *= 1.18;
      if (source.hero.id === 'bastion' && target.kind === 'hero' && target.hp / target.maxHp > .5) dmg *= .88;
      if (source.buffs?.atk > 0) dmg *= 1 + source.buffs.atk;
      source.damageDealt += Math.round(dmg);
      if (target.kind === 'hero') target.lastDamagedBy = source;
      if (opts.basic && source.lifesteal) this.healHero(source, dmg * source.lifesteal / 100, false);
    }
    dmg = Math.round(dmg);
    if (target.shield > 0) {
      const absorbed = Math.min(target.shield, dmg);
      target.shield -= absorbed; dmg -= absorbed;
      if (absorbed > 0) this.addFloat(target.x, target.y - 34, `-${absorbed}`, '#8ee9ff', 12);
    }
    if (dmg > 0) {
      target.hp -= dmg;
      target.hitFlash = .16;
      target.lastCombat = this.time;
      if (source?.kind === 'hero') target.lastDamagedBy = source;
      if (target.isPlayer) {
        this.emit('damage', Math.min(1, dmg / target.maxHp * 2.2));
        this.shake = Math.min(8, this.shake + dmg / 90);
      }
      const col = opts.crit ? '#ffd45e' : opts.heal ? '#8affc4' : target.isPlayer ? '#ff7b8a' : '#fff1d2';
      this.addFloat(target.x + (Math.random() - .5) * 20, target.y - 36, opts.crit ? `${dmg}!` : `${dmg}`, col, opts.crit ? 19 : 13);
      this.spawnEffect('hit', { x: target.x, y: target.y, color: opts.crit ? '#ffd15f' : '#ffe0a0', life: .22, r: 10 });
      this.emit('sfx', opts.crit ? 'crit' : 'hit');
    }
    if (target.kind === 'hero') target.damageTaken += Math.round(dmg);
    if (target.hp <= 0) this.killEntity(target, source);
    return dmg;
  }

  healHero(hero, amount, show = true) {
    if (!hero?.alive) return;
    const before = hero.hp;
    hero.hp = Math.min(hero.maxHp, hero.hp + amount);
    const healed = Math.round(hero.hp - before);
    if (healed > 0 && show) this.addFloat(hero.x, hero.y - 40, `+${healed}`, '#7bffb0', 14);
    if (healed > 0) this.spawnEffect('heal', { x: hero.x, y: hero.y, r: 20, maxR: 46, color: '#86ffc0', life: .5 });
  }

  addShield(hero, amount) {
    if (!hero?.alive) return;
    hero.shield = Math.max(hero.shield, amount);
    hero.shieldTimer = 4;
    this.spawnEffect('shield', { x: hero.x, y: hero.y, r: 30, color: '#9eeaff', life: .5 });
  }

  applyCC(target, { stun = 0, root = 0, slow = 0, taunt = 0 }) {
    if (!target?.alive) return;
    if (stun) { target.stun = Math.max(target.stun, stun); target.attackTimer = Math.max(target.attackTimer, stun); }
    if (root) target.root = Math.max(target.root, root);
    if (slow) { target.slow = Math.max(target.slow, 2.5); target.slowFactor = Math.min(target.slowFactor || 1, 1 - slow); }
    if (taunt && target.kind === 'hero') { target.taunt = Math.max(target.taunt, taunt); target.target = this.player; }
    this.spawnEffect('ring', { x: target.x, y: target.y, r: 16, maxR: 48, color: '#b6e9ff', life: .4 });
  }

  addFloat(x, y, text, color, size = 12) {
    this.floats.push({ x, y, text, color, size, life: .9, maxLife: .9, vy: -28 - Math.random() * 12 });
  }

  spawnEffect(type, opts = {}) {
    this.effects.push({ type, x: opts.x || 0, y: opts.y || 0, r: opts.r || 0, maxR: opts.maxR || opts.r || 60, color: opts.color || '#ffd887', life: opts.life || .4, maxLife: opts.life || .4, angle: opts.angle || 0, width: opts.width || 2, ...opts });
  }

  schedule(delay, fn) { this.timers.push({ t: delay, fn }); }

  emit(name, data) { try { this.cb[name]?.(data); } catch (err) { console.warn(err); } }

  /* ─────────── abilities ─────────── */
  abilityDamage(h, ab) {
    const lvl = h.level - 1;
    const base = (ab.dmg || 0) + (ab.scale || .5) * h.atk + lvl * 13;
    return base * (h.magic || 1);
  }

  castSlot(slot) {
    const h = this.player;
    if (!h?.alive || this.paused || this.ended) return;
    if (slot >= h.level || slot > 3) { this.emit('toast', 'Ability locked — level up first.'); return; }
    const ab = h.hero.abilities[slot];
    if (!ab || h.cooldowns[slot] > 0) return;
    if (h.stun > 0 || h.root > 0) return;
    let aim;
    const mv = this.moveVector();
    const target = this.findTarget(h, Math.max(ab.range || 0, 300), true);
    if (['heal', 'shield'].includes(ab.type) && ab.type === 'heal') {
      const ally = this.nearestAlly(h, ab.range || 420, true) || h;
      aim = { x: ally.x - h.x, y: ally.y - h.y, angle: Math.atan2(ally.y - h.y, ally.x - h.x), point: ally };
    } else if (target && (ab.type !== 'spin' && ab.type !== 'stealth' && ab.type !== 'taunt')) {
      aim = { x: target.x - h.x, y: target.y - h.y, angle: Math.atan2(target.y - h.y, target.x - h.x), point: target };
    } else if (mv.mag > .1) {
      aim = { x: mv.x, y: mv.y, angle: Math.atan2(mv.y, mv.x), point: { x: h.x + mv.x * (ab.range || 250), y: h.y + mv.y * (ab.range || 250) } };
    } else {
      aim = { x: Math.cos(h.facing), y: Math.sin(h.facing), angle: h.facing, point: { x: h.x + Math.cos(h.facing) * (ab.range || 250), y: h.y + Math.sin(h.facing) * (ab.range || 250) } };
    }
    this.executeAbility(h, slot, ab, aim);
    h.cooldowns[slot] = ab.cd * (1 - h.cdr / 100);
    h.lastCombat = this.time;
    if (h.hero.id === 'seraphine') this.addShield(h, 75 + h.level * 10);
    this.emit('sfx', 'cast');
  }

  executeAbility(h, slot, ab, aim) {
    const color = ab.color;
    const dmg = this.abilityDamage(h, ab);
    const point = aim.point || { x: h.x + Math.cos(aim.angle) * (ab.range || 200), y: h.y + Math.sin(aim.angle) * (ab.range || 200) };
    const team = h.team;
    const hitEnemy = (e, amount = dmg) => this.dealDamage(h, e, amount, { ability: true });
    const angle = aim.angle;

    if (ab.type === 'dash') {
      const len = Math.min(ab.range || 280, 340);
      const nx = clamp(h.x + Math.cos(angle) * len, 90, WORLD - 90);
      const ny = clamp(h.y + Math.sin(angle) * len, 90, WORLD - 90);
      this.spawnEffect('dash', { x: h.x, y: h.y, x2: nx, y2: ny, color, life: .35, width: 22 });
      for (const e of this.enemiesOf(team)) {
        if (this.pointToSegment(e.x, e.y, h.x, h.y, nx, ny) < (ab.radius || 70) + (e.radius || 0)) {
          let d = dmg;
          if (ab.execute && e.kind === 'hero' && e.hp / e.maxHp < .5) d *= 1 + ab.execute;
          hitEnemy(e, d);
          if (ab.stun) this.applyCC(e, { stun: ab.stun });
          if (ab.slow) this.applyCC(e, { slow: ab.slow });
        }
      }
      h.x = nx; h.y = ny;
      this.spawnEffect('ring', { x: nx, y: ny, r: 15, maxR: 75, color, life: .3 });
    } else if (ab.type === 'line') {
      const end = { x: h.x + Math.cos(angle) * (ab.range || 500), y: h.y + Math.sin(angle) * (ab.range || 500) };
      this.spawnEffect('beam', { x: h.x, y: h.y, x2: end.x, y2: end.y, color, life: .28, width: 10 });
      for (const e of this.enemiesOf(team)) {
        if (this.pointToSegment(e.x, e.y, h.x, h.y, end.x, end.y) < (ab.radius || 35) + (e.radius || 0)) {
          hitEnemy(e);
          if (ab.slow) this.applyCC(e, { slow: ab.slow });
          if (ab.root) this.applyCC(e, { root: ab.root });
        }
      }
      this.emit('sfx', 'ability');
    } else if (ab.type === 'cone') {
      this.spawnEffect('cone', { x: h.x, y: h.y, angle, range: ab.range, spread: ab.angle || .65, color, life: .35 });
      for (const e of this.enemiesOf(team)) {
        const d = dist(h, e);
        if (d < (ab.range || 330) + (e.radius || 0)) {
          let da = Math.atan2(e.y - h.y, e.x - h.x) - angle;
          while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
          if (Math.abs(da) < (ab.angle || .65) / 2 + .12) {
            hitEnemy(e);
            if (ab.slow) this.applyCC(e, { slow: ab.slow });
          }
        }
      }
    } else if (ab.type === 'spin') {
      this.spawnEffect('spin', { x: h.x, y: h.y, r: 24, maxR: ab.radius || 170, color, life: .45 });
      for (const e of this.enemiesOf(team)) {
        if (dist(h, e) < (ab.radius || 170) + (e.radius || 0)) {
          hitEnemy(e);
          if (ab.slow) this.applyCC(e, { slow: ab.slow });
          if (ab.stun) this.applyCC(e, { stun: ab.stun });
        }
      }
      this.emit('sfx', 'ability');
    } else if (ab.type === 'aoe') {
      const tx = clamp(point.x, 90, WORLD - 90), ty = clamp(point.y, 90, WORLD - 90);
      this.spawnEffect('aoe', { x: tx, y: ty, r: 18, maxR: ab.radius || 160, color, life: .55, delay: .1 });
      this.schedule(.16, () => {
        for (const e of this.enemiesOf(team)) {
          if (Math.hypot(e.x - tx, e.y - ty) < (ab.radius || 160) + (e.radius || 0)) {
            hitEnemy(e);
            if (ab.stun) this.applyCC(e, { stun: ab.stun });
            if (ab.slow) this.applyCC(e, { slow: ab.slow });
          }
        }
        this.spawnEffect('burst', { x: tx, y: ty, r: 20, maxR: ab.radius || 160, color, life: .5 });
        this.shake = Math.min(6, this.shake + 1.5);
      });
      this.emit('sfx', 'ability');
    } else if (ab.type === 'rain') {
      const tx = clamp(point.x, 90, WORLD - 90), ty = clamp(point.y, 90, WORLD - 90);
      for (let i = 0; i < (ab.pulses || 4); i++) {
        this.schedule(.15 + i * .42, () => {
          this.spawnEffect('rain', { x: tx, y: ty, r: 20, maxR: ab.radius || 250, color, life: .4 });
          for (const e of this.enemiesOf(team)) {
            if (Math.hypot(e.x - tx, e.y - ty) < (ab.radius || 250) + (e.radius || 0)) hitEnemy(e, dmg * .75);
          }
        });
      }
      this.emit('sfx', 'ability');
    } else if (ab.type === 'projectile') {
      this.spawnProjectile(h, {
        x: h.x + Math.cos(angle) * 28, y: h.y + Math.sin(angle) * 28,
        angle, speed: 760, range: ab.range || 500, radius: ab.radius || 55,
        damage: dmg, color, ability: ab, source: h
      });
    } else if (ab.type === 'shield') {
      const ally = ab.range > 0 ? (this.nearestAlly(h, ab.range, true) || h) : h;
      this.addShield(ally, (ab.shield || 200) + h.level * 16);
      ally.haste = 2.5;
      this.spawnEffect('shield', { x: ally.x, y: ally.y, r: 35, maxR: 110, color, life: .7 });
      if (ab.dmg) {
        for (const e of this.enemiesOf(team)) if (dist(ally, e) < 170 + e.radius) hitEnemy(e, ab.dmg + h.level * 8);
      }
      this.emit('sfx', 'shield');
    } else if (ab.type === 'heal') {
      const targets = this.heroes.filter(e => e.team === team && e.alive && dist(h, e) < (ab.radius || 300));
      for (const e of targets) {
        this.healHero(e, (ab.heal || 200) + h.level * 24);
        if (ab.shield) this.addShield(e, ab.shield + h.level * 8);
        if (ab.cleanse) { e.stun = 0; e.root = 0; e.slow = 0; e.slowFactor = 1; }
      }
      this.spawnEffect('healwave', { x: h.x, y: h.y, r: 20, maxR: ab.radius || 300, color, life: .8 });
      this.emit('sfx', 'heal');
    } else if (ab.type === 'stealth') {
      h.stealth = 2.6; h.haste = 2.6; h.invuln = .15;
      this.addShield(h, (ab.shield || 100) + h.level * 10);
      this.spawnEffect('smoke', { x: h.x, y: h.y, r: 20, maxR: 90, color, life: .8 });
      this.emit('sfx', 'dash');
    } else if (ab.type === 'execute') {
      const target = this.findTarget(h, ab.range || 350, true);
      if (target) {
        this.spawnEffect('mark', { x: target.x, y: target.y, r: 20, maxR: 110, color, life: .8 });
        this.schedule(.65, () => {
          if (target.alive) {
            const missing = 1 - target.hp / target.maxHp;
            this.dealDamage(h, target, dmg * (1 + missing * .6), { ability: true, trueDamage: true });
            this.spawnEffect('burst', { x: target.x, y: target.y, r: 20, maxR: 120, color, life: .5 });
            this.emit('sfx', 'crit');
          }
        });
      } else {
        this.emit('toast', 'No target for Death Mark');
      }
    } else if (ab.type === 'taunt') {
      this.spawnEffect('taunt', { x: h.x, y: h.y, r: 30, maxR: ab.radius || 240, color, life: .8 });
      for (const e of this.enemiesOf(team)) {
        if (dist(h, e) < (ab.radius || 240) + e.radius) {
          hitEnemy(e, dmg);
          this.applyCC(e, { taunt: ab.taunt || 1.5, slow: .25 });
        }
      }
      h.buffs.atk = .1; h.shield = Math.max(h.shield, 220 + h.level * 20); h.shieldTimer = 3;
      this.emit('sfx', 'shield');
    }
    this.spawnEffect('cast', { x: h.x, y: h.y, r: 20, maxR: 58, color, life: .3 });
  }

  pointToSegment(px, py, x1, y1, x2, y2) {
    const dx = x2 - x1, dy = y2 - y1;
    const t = clamp(((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy || 1), 0, 1);
    return Math.hypot(px - (x1 + dx * t), py - (y1 + dy * t));
  }

  spawnProjectile(source, opts) {
    const speed = opts.speed || 800;
    this.projectiles.push({
      kind: 'projectile', team: source.team, source, x: opts.x, y: opts.y,
      vx: Math.cos(opts.angle) * speed, vy: Math.sin(opts.angle) * speed,
      angle: opts.angle, range: opts.range || 600, traveled: 0, radius: opts.radius || 40,
      damage: opts.damage || 100, color: opts.color || '#ffe2a0', ability: opts.ability,
      life: (opts.range || 600) / speed, pierce: opts.pierce || false, hit: new Set(),
      type: opts.type || 'hero', trail: []
    });
  }

  heroAttack(h, target) {
    if (!target?.alive || h.stun > 0) return;
    h.attackAnim = .28;
    h.attackTimer = h.interval / (1 + (h.buffs?.aspd || 0));
    h.combo = (h.combo || 0) + 1;
    h.facing = Math.atan2(target.y - h.y, target.x - h.x);
    const ranged = h.range > 150;
    let dmg = h.atk;
    if (h.hero.id === 'aurelia' && h.combo % 3 === 0) {
      dmg *= 1.25;
      this.dealDamage(h, target, dmg, { basic: true, trueDamage: true });
      this.spawnEffect('slash', { x: target.x, y: target.y, angle: h.facing, color: '#ffe7a5', life: .25, r: 45 });
      return;
    }
    if (h.hero.id === 'kael') {
      h.buffs.aspd = Math.min(.35, (h.buffs.aspd || 0) + .04);
      h.buffAspdTimer = 3;
    }
    if (ranged) {
      this.spawnProjectile(h, {
        x: h.x + Math.cos(h.facing) * 20, y: h.y + Math.sin(h.facing) * 20,
        angle: h.facing, speed: h.hero.id === 'kael' ? 1050 : 780, range: h.range + 80,
        radius: 30, damage: dmg, color: h.hero.colors.accent, source: h, type: 'basic'
      });
    } else {
      this.dealDamage(h, target, dmg, { basic: true });
      this.spawnEffect('slash', { x: h.x + Math.cos(h.facing) * 20, y: h.y + Math.sin(h.facing) * 20, angle: h.facing, color: h.hero.colors.accent, life: .2, r: 28 });
    }
    this.emit('sfx', 'attack');
  }

  startRecall() {
    const h = this.player;
    if (!h?.alive) return;
    if (this.time - h.lastCombat < 2.5) { this.emit('toast', 'Cannot recall while in combat.'); return; }
    h.recall = 4;
    h.recallFx = 0;
    this.emit('toast', 'Recalling to base — do not take damage.');
    this.spawnEffect('recall', { x: h.x, y: h.y, r: 20, maxR: 70, color: '#8fe8ff', life: 4 });
  }

  useHeal() {
    const h = this.player;
    if (!h?.alive || h.spellHealCd > 0) return;
    h.spellHealCd = 45;
    this.healHero(h, h.maxHp * .24);
    h.haste = 3;
    this.spawnEffect('healwave', { x: h.x, y: h.y, r: 15, maxR: 95, color: '#8effbd', life: .7 });
    this.emit('toast', 'Battle spell: Healing Light');
    this.emit('sfx', 'heal');
  }

  /* ─────────── waves / AI ─────────── */
  spawnWave() {
    const lanes = this.modeKey === 'brawl' ? ['mid'] : ['top', 'mid', 'bot'];
    for (const lane of lanes) {
      for (const team of ['blue', 'red']) {
        const path = LANE_PATHS[lane];
        const dir = team === 'blue' ? 1 : -1;
        const start = team === 'blue' ? path[0] : path[path.length - 1];
        for (let i = 0; i < 4; i++) {
          const ranged = i === 3;
          const x = start.x + (seeded() - .5) * 60 + (i - 1.5) * 18;
          const y = start.y + (seeded() - .5) * 60 + (i - 1.5) * 18;
          const hp = (ranged ? 470 : 610) + this.time * 2.1;
          const m = {
            kind: 'minion', team, lane, type: ranged ? 'ranged' : 'melee',
            x, y, radius: ranged ? 11 : 13, alive: true, hp, maxHp: hp,
            attackRange: ranged ? 205 : 64, attackDamage: (ranged ? 46 : 38) + this.time * .12,
            attackInterval: ranged ? 1.25 : 1.05, attackTimer: Math.random() * .4,
            speed: 82 + Math.random() * 10, facing: dir > 0 ? -Math.PI / 4 : Math.PI * .75,
            laneIndex: team === 'blue' ? 0 : path.length - 1, dir, target: null,
            hitFlash: 0, armor: 8, shield: 0, stun: 0, root: 0, slow: 0, slowFactor: 1, lastCombat: 0
          };
          this.entities.push(m); this.minions.push(m);
        }
      }
    }
    this.emit('sfx', 'wave');
  }

  spawnMonster(type) {
    const cfg = type === 'turtle'
      ? { x: 1670, y: 1290, hp: 4600, dmg: 150, r: 42, gold: 260 }
      : { x: 1260, y: 1810, hp: 9800, dmg: 260, r: 55, gold: 500 };
    const m = {
      kind: 'monster', team: 'neutral', monsterType: type, x: cfg.x, y: cfg.y, radius: cfg.r,
      alive: true, hp: cfg.hp, maxHp: cfg.hp, attackRange: 105, attackDamage: cfg.dmg,
      attackInterval: 1.5, attackTimer: 0, speed: 55, armor: 25, shield: 0,
      target: null, hitFlash: 0, stun: 0, root: 0, slow: 0, slowFactor: 1, gold: cfg.gold,
      lastCombat: 0, facing: .8
    };
    this.monsters.push(m);
    this.emit('announce', { title: type === 'turtle' ? 'THE TURTLE HAS AWAKENED' : 'THE LORD DESCENDS', sub: type === 'turtle' ? 'Slay it for a team-wide blessing.' : 'Claim the Lord’s might.' });
    this.emit('toast', type === 'turtle' ? 'Turtle spawned in the river.' : 'Lord spawned in the river.');
  }

  updateWave(dt) {
    this.waveTimer -= dt;
    if (this.waveTimer <= 0) {
      this.spawnWave();
      this.waveTimer = this.modeKey === 'brawl' ? 18 : 24;
      if (this.time < 20) this.emit('announce', { title: 'MINIONS HAVE SPAWNED', sub: 'Push your lane. Destroy the enemy base.' });
    }
  }

  updateObjectives() {
    if (this.modeKey === 'brawl') return;
    if (this.time >= 90 && !this.turtleSpawned) { this.turtleSpawned = true; this.spawnMonster('turtle'); }
    if (this.time >= 240 && !this.lordSpawned) { this.lordSpawned = true; this.spawnMonster('lord'); }
  }

  aiBuy(h) {
    if (h.items.length >= 6 || this.time < h.buyTimer) return;
    const rec = RECOMMENDED[h.hero.role] || RECOMMENDED.Fighter;
    for (const id of rec) {
      const item = this.itemById(id);
      if (!item) continue;
      if (h.items.some(i => i.id === id)) continue;
      if (h.gold >= item.cost) {
        h.gold -= item.cost;
        h.items.push({ ...item });
        h.bought++;
        this.recalcStats(h);
        this.spawnEffect('ring', { x: h.x, y: h.y, r: 20, maxR: 60, color: '#e6c98d', life: .4 });
        h.buyTimer = this.time + 9 + Math.random() * 10;
        return;
      }
    }
    h.buyTimer = this.time + 6;
  }

  updateHeroAI(h, dt) {
    if (!h.alive) return;
    const enemyBase = BASE[h.team === 'blue' ? 'red' : 'blue'];
    const home = BASE[h.team];
    h.aiTimer -= dt;
    if (h.hp / h.maxHp < .32 && dist(h, home) > 320) {
      const d = dist(h, home);
      if (d > 110) {
        this.moveToward(h, home.x, home.y, dt, 1.16);
        h.target = null;
        return;
      }
      this.healHero(h, h.maxHp * .04 * dt * 20, false);
      h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .11 * dt);
      return;
    }
    // Back out of tower fire when low and no friendly wave is soaking the shots.
    const threatTurret = this.turrets.find(t => t.alive && t.kind === 'turret' && t.team !== h.team && dist(h, t) < t.attackRange + 60);
    if (threatTurret && threatTurret.target === h && h.hp / h.maxHp < .55) {
      const supported = this.minions.some(m => m.alive && m.team === h.team && dist(m, threatTurret) < threatTurret.attackRange + 30);
      if (!supported) {
        const n = norm(h.x - threatTurret.x, h.y - threatTurret.y);
        this.moveToward(h, h.x + n.x * 260, h.y + n.y * 260, dt, 1.2);
        h.target = null;
        return;
      }
    }
    let target = h.target;
    if (!target?.alive || dist(h, target) > 620) target = this.findTarget(h, 560, true, true);
    h.target = target;
    if (target) {
      const d = dist(h, target);
      const reach = (target.radius || 0);
      const desired = h.range * .82 + reach * .65 + (h.hero.role === 'Marksman' || h.hero.role === 'Mage' ? 25 : 0);
      if (d > desired) this.moveToward(h, target.x, target.y, dt, 1);
      else if (h.hero.role === 'Marksman' && d < h.range * .42) this.moveToward(h, h.x - (target.x - h.x), h.y - (target.y - h.y), dt, .8);
      if (d <= h.range + reach + 10 && h.attackTimer <= 0 && h.stun <= 0) this.heroAttack(h, target);
      if (h.aiTimer <= 0) {
        const options = h.hero.abilities.map((a, i) => i).filter(i => i < h.level && h.cooldowns[i] <= 0);
        if (options.length) {
          const slot = options[Math.floor(Math.random() * options.length)];
          const ab = h.hero.abilities[slot];
          if ((ab.type === 'heal' || ab.type === 'shield') || d < (ab.range || 300) * 1.1) this.castAbilityAI(h, slot, target);
        }
        h.aiTimer = .7 + Math.random() * 1.4;
      }
    } else {
      // march with the lane
      if (h.lane === 'ROAM' || h.lane === 'JUNGLE') h.lane = 'mid';
      const path = LANE_PATHS[h.lane] || LANE_PATHS.mid;
      if (h.team === 'blue') {
        while (h.laneIndex < path.length - 1 && dist(h, path[h.laneIndex]) < 75) h.laneIndex++;
      } else {
        while (h.laneIndex > 0 && dist(h, path[h.laneIndex]) < 75) h.laneIndex--;
      }
      const wp = path[h.laneIndex] || enemyBase;
      const reachedEnd = h.team === 'blue' ? h.laneIndex >= path.length - 1 : h.laneIndex <= 0;
      const dest = reachedEnd ? enemyBase : wp;
      if (dist(h, dest) > 55) this.moveToward(h, dest.x, dest.y, dt, 1);
      const tower = this.findTarget(h, h.range + 45, false);
      const waveSupport = tower ? this.minions.some(m => m.alive && m.team === h.team && dist(m, tower) < 380) : false;
      if (tower && tower.kind !== 'base' && (waveSupport || h.hp / h.maxHp > .62) && h.attackTimer <= 0) this.heroAttack(h, tower);
      if (reachedEnd && !enemyBase.invuln && dist(h, enemyBase) < h.range + 45 && h.attackTimer <= 0) this.heroAttack(h, enemyBase);
    }
    this.aiBuy(h);
  }

  castAbilityAI(h, slot, target) {
    const ab = h.hero.abilities[slot];
    if (!ab) return;
    const angle = target ? Math.atan2(target.y - h.y, target.x - h.x) : h.facing;
    const aim = {
      angle, x: Math.cos(angle), y: Math.sin(angle),
      point: target ? { x: target.x, y: target.y } : { x: h.x + Math.cos(angle) * (ab.range || 200), y: h.y + Math.sin(angle) * (ab.range || 200) }
    };
    this.executeAbility(h, slot, ab, aim);
    h.cooldowns[slot] = ab.cd * (1 - h.cdr / 100);
  }

  moveToward(e, x, y, dt, mult = 1) {
    if (e.stun > 0 || e.root > 0) return;
    const n = norm(x - e.x, y - e.y);
    const sp = e.speed * (e.slowFactor || 1) * (e.stealth > 0 ? 1.35 : 1) * (e.haste > 0 ? 1.18 : 1) * mult;
    e.x = clamp(e.x + n.x * sp * dt, 80, WORLD - 80);
    e.y = clamp(e.y + n.y * sp * dt, 80, WORLD - 80);
    e.facing = Math.atan2(n.y, n.x);
  }

  updateHero(h, dt) {
    // timers
    h.stun = Math.max(0, h.stun - dt);
    h.root = Math.max(0, h.root - dt);
    h.taunt = Math.max(0, h.taunt - dt);
    h.stealth = Math.max(0, h.stealth - dt);
    h.haste = Math.max(0, h.haste - dt);
    h.invuln = Math.max(0, h.invuln - dt);
    h.attackAnim = Math.max(0, h.attackAnim - dt);
    h.hitFlash = Math.max(0, h.hitFlash - dt);
    h.levelFlash = Math.max(0, h.levelFlash - dt);
    h.spawnGuard = Math.max(0, h.spawnGuard - dt);
    if (h.slow > 0) { h.slow -= dt; if (h.slow <= 0) h.slowFactor = 1; }
    if (h.shieldTimer > 0) { h.shieldTimer -= dt; if (h.shieldTimer <= 0) h.shield = 0; }
    if (h.buffAspdTimer > 0) { h.buffAspdTimer -= dt; if (h.buffAspdTimer <= 0) h.buffs.aspd = 0; }
    for (let i = 0; i < 4; i++) h.cooldowns[i] = Math.max(0, h.cooldowns[i] - dt);
    if (h.spellHealCd > 0) h.spellHealCd = Math.max(0, h.spellHealCd - dt);
    if (!h.alive) {
      h.respawn -= dt;
      if (h.respawn <= 0) this.respawnHero(h);
      return;
    }
    h.attackTimer = Math.max(0, h.attackTimer - dt);
    // fountain
    const home = BASE[h.team];
    if (dist(h, home) < 300) {
      h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .075 * dt);
      h.shield = 0;
      if (h.isPlayer && h.recall > 0) h.recall = 0;
    } else if (this.time - h.lastCombat > 5) {
      h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .008 * dt);
    }
    if (h.hero.id === 'mira') {
      for (const ally of this.heroes) {
        if (ally.team === h.team && ally.alive && dist(h, ally) < 380 && this.time - ally.lastCombat > 3) {
          ally.hp = Math.min(ally.maxHp, ally.hp + ally.maxHp * .015 * dt);
        }
      }
    }
    if (h.isPlayer) {
      if (h.recall > 0) {
        if (this.moveVector().mag > .1) { h.recall = 0; this.emit('toast', 'Recall interrupted.'); }
        else {
          h.recall -= dt;
          h.recallFx += dt;
          if (h.recall <= 0) {
            h.x = home.x + (h.team === 'blue' ? 80 : -80); h.y = home.y + (h.team === 'blue' ? -80 : 80);
            h.hp = h.maxHp; h.shield = 0;
            this.spawnEffect('ring', { x: h.x, y: h.y, r: 15, maxR: 100, color: '#9beaff', life: .7 });
            this.emit('toast', 'Returned to base.');
          }
        }
      }
      const mv = this.moveVector();
      if (mv.mag > .08 && h.stun <= 0 && h.root <= 0) {
        const sp = h.speed * (h.slowFactor || 1) * (h.stealth > 0 ? 1.35 : 1) * (h.haste > 0 ? 1.18 : 1);
        h.x = clamp(h.x + mv.x * sp * dt, 80, WORLD - 80);
        h.y = clamp(h.y + mv.y * sp * dt, 80, WORLD - 80);
        h.facing = Math.atan2(mv.y, mv.x);
      }
      // auto attack
      let target = h.target;
      if (!target?.alive || dist(h, target) > h.range + 70) target = this.findTarget(h, h.range + 40, true);
      if (!target) target = this.turrets.find(t => t.kind === 'base' && t.team !== h.team && !t.invuln && dist(h, t) < h.range + t.radius + 35) || null;
      h.target = target;
      if (target && h.attackTimer <= 0 && h.stun <= 0) {
        const d = dist(h, target);
        if (d <= h.range + target.radius) this.heroAttack(h, target);
      }
    } else {
      this.updateHeroAI(h, dt);
    }
    // aura trail while stealthed
    if (h.stealth > 0 && Math.random() < dt * 12) {
      this.spawnEffect('smoke', { x: h.x + (Math.random() - .5) * 30, y: h.y + (Math.random() - .5) * 30, r: 8, maxR: 30, color: '#b98cff', life: .5 });
    }
  }

  respawnHero(h) {
    h.alive = true; h.dead = false;
    h.hp = h.maxHp; h.shield = 0; h.stun = 0; h.root = 0; h.slow = 0; h.slowFactor = 1;
    h.stealth = 0; h.recall = 0; h.spawnGuard = 2;
    const p = this.spawnPoint(h.team, h.hero.role === 'Tank' ? 3 : 1);
    h.x = p.x; h.y = p.y; h.laneIndex = h.team === 'blue' ? 0 : LANE_PATHS[h.lane].length - 1;
    this.spawnEffect('ring', { x: h.x, y: h.y, r: 20, maxR: 100, color: TEAM_COLOR[h.team].main, life: .6 });
    if (h.isPlayer) this.emit('respawn', null);
  }

  /* ─────────── minions, turrets, monsters ─────────── */
  updateMinion(m, dt) {
    if (!m.alive) return;
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    m.stun = Math.max(0, m.stun - dt);
    m.slow = Math.max(0, m.slow - dt); if (m.slow <= 0) m.slowFactor = 1;
    m.attackTimer = Math.max(0, m.attackTimer - dt);
    const path = LANE_PATHS[m.lane];
    let target = m.target;
    if (!target?.alive || dist(m, target) > 270) target = this.findTarget(m, 235, false, true);
    m.target = target;
    if (target) {
      const d = dist(m, target);
      if (d > m.attackRange + (target.radius || 0) * .5) {
        this.moveToward(m, target.x, target.y, dt, .9);
      } else if (m.attackTimer <= 0) {
        m.attackTimer = m.attackInterval;
        m.facing = Math.atan2(target.y - m.y, target.x - m.x);
        if (m.type === 'ranged') {
          this.spawnProjectile(m, { x: m.x, y: m.y, angle: m.facing, speed: 540, range: 250, radius: 14, damage: m.attackDamage, color: TEAM_COLOR[m.team].light, source: m, type: 'minion' });
        } else {
          this.dealDamage(m, target, m.attackDamage, { basic: true });
          this.spawnEffect('slash', { x: m.x + Math.cos(m.facing) * 15, y: m.y + Math.sin(m.facing) * 15, angle: m.facing, color: TEAM_COLOR[m.team].main, life: .14, r: 16 });
        }
      }
    } else {
      if (m.team === 'blue') {
        while (m.laneIndex < path.length - 1 && dist(m, path[m.laneIndex]) < 50) m.laneIndex++;
      } else {
        while (m.laneIndex > 0 && dist(m, path[m.laneIndex]) < 50) m.laneIndex--;
      }
      const end = m.team === 'blue' ? path.length - 1 : 0;
      const wp = path[m.laneIndex];
      const reached = m.laneIndex === end && dist(m, wp) < 60;
      const dest = reached ? BASE[m.team === 'blue' ? 'red' : 'blue'] : wp;
      if (dist(m, dest) > 30) this.moveToward(m, dest.x, dest.y, dt, .9);
      else {
        const base = this.turrets.find(t => t.kind === 'base' && t.team !== m.team);
        if (base && dist(m, base) < 220) {
          m.target = base;
        }
      }
    }
  }

  updateTurret(t, dt) {
    if (!t.alive) return;
    t.hitFlash = Math.max(0, t.hitFlash - dt);
    t.attackTimer = Math.max(0, t.attackTimer - dt);
    if (t.kind === 'base') this.updateBaseState(t);
    if (t.invuln) return;
    let target = t.target;
    if (!target?.alive || dist(t, target) > t.attackRange + 25) {
      const candidates = this.entities.filter(e => e.alive && e.team !== t.team && (e.kind === 'minion' || e.kind === 'hero'));
      candidates.sort((a, b) => {
        const am = a.kind === 'minion' ? -220 : 0, bm = b.kind === 'minion' ? -220 : 0;
        return (dist(t, a) + am) - (dist(t, b) + bm);
      });
      target = candidates.find(e => dist(t, e) < t.attackRange) || null;
    }
    t.target = target;
    if (target) {
      t.aim = Math.atan2(target.y - t.y, target.x - t.x);
      if (t.attackTimer <= 0) {
        t.attackTimer = t.attackInterval;
        this.spawnProjectile(t, {
          x: t.x + Math.cos(t.aim) * 34, y: t.y + Math.sin(t.aim) * 34, angle: t.aim,
          speed: 520, range: t.attackRange + 80, radius: 22, damage: t.attackDamage,
          color: TEAM_COLOR[t.team].main, source: t, type: 'tower'
        });
        this.spawnEffect('towerShot', { x: t.x, y: t.y, angle: t.aim, color: TEAM_COLOR[t.team].main, life: .2 });
      }
    }
  }

  updateBaseState(base) {
    const enemyTurrets = this.turrets.filter(t => t.kind === 'turret' && t.team !== base.team && t.alive);
    const exposed = enemyTurrets.length <= (this.modeKey === 'brawl' ? 0 : 2);
    if (exposed && base.invuln) {
      base.invuln = false;
      this.emit('announce', { title: base.team === 'red' ? 'ENEMY BASE EXPOSED' : 'YOUR BASE IS EXPOSED', sub: 'The final gate has fallen. Push to victory.' });
      this.emit('toast', base.team === 'red' ? 'Enemy base shield down!' : 'Your base shield is down!');
    }
    base.invuln = !exposed;
  }

  updateMonster(m, dt) {
    if (!m.alive) return;
    m.hitFlash = Math.max(0, m.hitFlash - dt);
    m.stun = Math.max(0, m.stun - dt);
    m.attackTimer = Math.max(0, m.attackTimer - dt);
    let target = m.target;
    if (!target?.alive || dist(m, target) > 330) {
      target = this.heroes.filter(h => h.alive && dist(m, h) < 330).sort((a, b) => dist(m, a) - dist(m, b))[0] || null;
    }
    m.target = target;
    if (target) {
      const d = dist(m, target);
      if (d > 105 + target.radius) this.moveToward(m, target.x, target.y, dt, .75);
      else if (m.attackTimer <= 0) {
        m.attackTimer = m.attackInterval;
        this.dealDamage(m, target, m.attackDamage, { basic: true });
        this.spawnEffect('spin', { x: m.x, y: m.y, r: 20, maxR: 100, color: m.monsterType === 'lord' ? '#ff8f6b' : '#7de8d8', life: .3 });
      }
    } else {
      m.x = lerp(m.x, m.monsterType === 'turtle' ? 1670 : 1260, dt * .2);
      m.y = lerp(m.y, m.monsterType === 'turtle' ? 1290 : 1810, dt * .2);
    }
  }

  updateProjectiles(dt) {
    for (const p of this.projectiles) {
      if (p.dead) continue;
      const step = Math.hypot(p.vx, p.vy) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.traveled += step; p.life -= dt;
      p.trail.push({ x: p.x, y: p.y, life: .15 });
      if (p.trail.length > 6) p.trail.shift();
      if (p.life <= 0 || p.traveled > p.range) { p.dead = true; continue; }
      const enemies = p.source?.kind === 'monster' ? [] : [...this.entities, ...this.monsters, ...this.turrets].filter(e => e.alive && e.team !== p.team && !(p.team === 'neutral') && e !== p.source);
      for (const e of enemies) {
        if (p.hit.has(e)) continue;
        if (Math.hypot(e.x - p.x, e.y - p.y) < (e.radius || 10) + p.radius * .45) {
          p.hit.add(e);
          if (p.ability?.type === 'projectile') {
            this.dealDamage(p.source, e, p.damage, { ability: true });
            if (p.ability.root) this.applyCC(e, { root: p.ability.root });
            if (p.ability.heal && p.source?.kind === 'hero') {
              const ally = this.nearestAlly(p.source, 420, true);
              if (ally) this.healHero(ally, p.ability.heal + p.source.level * 10);
            }
          } else if (p.source?.kind === 'minion') {
            this.dealDamage(p.source, e, p.damage, { basic: true });
          } else if (p.source?.kind === 'turret' || p.source?.kind === 'base') {
            this.dealDamage(p.source, e, p.damage, { ability: true });
          } else {
            this.dealDamage(p.source, e, p.damage, { basic: p.type === 'basic', ability: p.type !== 'basic' });
          }
          this.spawnEffect('hit', { x: p.x, y: p.y, color: p.color, life: .18, r: 12 });
          if (!p.pierce) p.dead = true;
          break;
        }
      }
    }
    this.projectiles = this.projectiles.filter(p => !p.dead);
  }

  /* ─────────── kills ─────────── */
  killEntity(target, source) {
    if (!target.alive) return;
    target.alive = false; target.dead = true; target.hp = 0;
    const team = target.team;
    const enemyTeam = team === 'blue' ? 'red' : team === 'red' ? 'blue' : null;
    if (target.kind === 'hero') {
      target.deaths++;
      target.respawn = 5 + target.level * 1.15;
      target.shield = 0; target.stealth = 0; target.recall = 0;
      this.spawnEffect('death', { x: target.x, y: target.y, r: 20, maxR: 110, color: target.hero.colors.glow, life: .9 });
      this.spawnEffect('ring', { x: target.x, y: target.y, r: 10, maxR: 100, color: TEAM_COLOR[team].main, life: .8 });
      let killer = source?.kind === 'hero' ? source : target.lastDamagedBy;
      if (killer?.kind !== 'hero') killer = null;
      if (killer && killer.team !== team) {
        killer.kills++;
        const gold = 160 + target.level * 18;
        killer.gold += gold;
        this.teamGold[killer.team] += gold;
        killer.mvpScore += 4;
        if (killer.isPlayer) this.emit('toast', `You eliminated ${target.name}! +${gold} gold`);
      }
      // assists
      for (const h of this.heroes) {
        if (h.team !== team && h.alive && h !== killer && dist(h, target) < 760) {
          h.assists++; h.gold += 65; this.teamGold[h.team] += 65; h.mvpScore += 1;
        }
      }
      if (enemyTeam) {
        this.kills[enemyTeam]++;
        if (!this.firstBlood) {
          this.firstBlood = true;
          this.emit('announce', { title: 'FIRST BLOOD', sub: `${killer?.name || 'The arena'} draws first blood.` });
        } else if (target.isPlayer) {
          this.emit('announce', { title: 'YOU HAVE FALLEN', sub: `Respawn in ${Math.ceil(target.respawn)} seconds.` });
        } else if (killer?.isPlayer) {
          this.emit('announce', { title: 'ELIMINATED', sub: `${target.hero.name} has fallen.` });
        }
      }
      this.emit('killfeed', {
        killer: killer ? { name: killer.name, team: killer.team } : { name: 'The Arena', team: 'neutral' },
        victim: { name: target.name, team }, hero: target.hero.name
      });
      this.emit('sfx', 'kill');
      if (target.isPlayer) this.emit('playerDeath', null);
    } else if (target.kind === 'minion') {
      const killer = source?.kind === 'hero' ? source : null;
      const gold = target.type === 'ranged' ? 52 : 42;
      if (killer) { killer.gold += gold; killer.cs++; killer.mvpScore += .25; }
      for (const h of this.heroes) {
        if (h.team !== team && h.alive && dist(h, target) < 560) {
          h.gold += killer && h !== killer ? 12 : 0;
          this.gainXp(h, 24);
        }
      }
      this.teamGold[enemyTeam] += gold;
      this.spawnEffect('death', { x: target.x, y: target.y, r: 6, maxR: 28, color: TEAM_COLOR[team].main, life: .4 });
    } else if (target.kind === 'turret') {
      target.dead = true;
      this.emit('announce', { title: target.team === 'red' ? 'ENEMY TOWER DESTROYED' : 'YOUR TOWER HAS FALLEN', sub: target.team === 'red' ? 'The path to their base opens.' : 'Defend the Dawnland.' });
      for (const h of this.heroes) {
        if (h.team !== team) { h.gold += 210; this.teamGold[h.team] += 210; this.gainXp(h, 140); h.mvpScore += 1.5; }
      }
      this.spawnEffect('death', { x: target.x, y: target.y, r: 20, maxR: 130, color: TEAM_COLOR[team].main, life: 1.1 });
      this.updateBaseState(this.turrets.find(t => t.kind === 'base' && t.team === team));
      this.emit('sfx', 'tower');
    } else if (target.kind === 'base') {
      this.spawnEffect('death', { x: target.x, y: target.y, r: 50, maxR: 360, color: TEAM_COLOR[team].main, life: 2 });
      this.endMatch(team === 'red' ? 'blue' : 'red');
    } else if (target.kind === 'monster') {
      const winner = source?.kind === 'hero' ? source.team : null;
      if (winner) {
        for (const h of this.heroes) if (h.team === winner) { h.gold += target.gold; this.teamGold[winner] += target.gold; h.mvpScore += 2; this.gainXp(h, 130); }
        if (target.monsterType === 'turtle') {
          this.teamBuffs = this.teamBuffs || {};
          this.teamBuffs[winner] = { dmgUntil: this.time + 90 };
          this.emit('announce', { title: 'TURTLE SLAYER', sub: `${winner === 'blue' ? 'Your team' : 'Enemy team'} gains 12% damage for 90s.` });
        } else {
          this.teamBuffs = this.teamBuffs || {};
          this.teamBuffs[winner] = { ...(this.teamBuffs[winner] || {}), lordUntil: this.time + 120, dmgUntil: this.time + 120 };
          this.emit('announce', { title: 'LORD SLAYER', sub: `${winner === 'blue' ? 'Your team' : 'Enemy team'} is empowered by the Lord.` });
        }
        this.emit('toast', `${target.monsterType === 'turtle' ? 'Turtle' : 'Lord'} slain — team buff granted!`);
      }
      this.spawnEffect('death', { x: target.x, y: target.y, r: 30, maxR: 150, color: target.monsterType === 'lord' ? '#ff9a6b' : '#83f4e4', life: 1.2 });
      this.emit('sfx', 'kill');
    }
  }

  gainXp(h, amount) {
    if (h.level >= 15) return;
    h.xp += amount;
    while (h.level < 15 && h.xp >= XP_TABLE[h.level]) {
      h.xp -= XP_TABLE[h.level];
      h.level++;
      this.recalcStats(h);
      h.hp = Math.min(h.maxHp, h.hp + h.maxHp * .18);
      h.levelFlash = 1.4;
      this.spawnEffect('levelup', { x: h.x, y: h.y, r: 20, maxR: 95, color: '#ffe8a8', life: .8 });
      if (h.isPlayer) {
        this.emit('levelup', h.level);
        this.emit('toast', `Level ${h.level} — ${h.level <= 4 ? h.hero.abilities[h.level - 1].name + ' unlocked' : 'stats increased'}`);
      }
    }
  }

  endMatch(winner) {
    if (this.ended) return;
    this.ended = true;
    this.winner = winner;
    const mvp = [...this.heroes].sort((a, b) => (b.kills * 4 + b.assists * 1.5 - b.deaths * 1.2 + b.damageDealt / 1000) - (a.kills * 4 + a.assists * 1.5 - a.deaths * 1.2 + a.damageDealt / 1000))[0];
    this.emit('end', {
      winner, playerWon: winner === 'blue', player: this.player,
      mvp, stats: this.getScoreboard(), kills: this.kills, time: this.time,
      playerDamage: this.player.damageDealt
    });
    this.emit('sfx', winner === 'blue' ? 'victory' : 'defeat');
  }
  /* ─────────── main update ─────────── */
  update(dt) {
    if (this.paused || this.ended) { this.render(); return; }
    dt = Math.min(dt, .05);
    this.time += dt;
    if (this.time >= (this.mode.duration || 900)) {
      const score = team => this.kills[team] * 3 + this.turrets.filter(t => t.alive && t.team === team).length;
      this.endMatch(score('blue') >= score('red') ? 'blue' : 'red');
      return;
    }
    this.shake = Math.max(0, this.shake - dt * 18);
    this.updateWave(dt);
    this.updateObjectives();

    // timers
    for (const t of this.timers) t.t -= dt;
    const due = this.timers.filter(t => t.t <= 0);
    this.timers = this.timers.filter(t => t.t > 0);
    for (const t of due) { try { t.fn(); } catch (e) { console.warn(e); } }

    for (const h of this.heroes) {
      this.updateHero(h, dt);
      if (h.alive) {
        h.gold += dt * (h.isPlayer ? 3.4 : 2.8);
        this.teamGold[h.team] += dt * (h.isPlayer ? 3.4 : 2.8);
        if (h.level < 15) this.gainXp(h, dt * (h.isPlayer ? 8 : 7));
      }
    }
    for (const m of this.minions) this.updateMinion(m, dt);
    for (const t of this.turrets) this.updateTurret(t, dt);
    for (const m of this.monsters) this.updateMonster(m, dt);
    this.updateProjectiles(dt);
    this.separateUnits();
    this.updateEffects(dt);

    // clean up the fallen
    if (Math.floor(this.time * 2) !== Math.floor((this.time - dt) * 2)) {
      this.minions = this.minions.filter(m => m.alive);
      this.entities = this.entities.filter(e => e.kind !== 'minion' || e.alive);
    }

    // camera follow
    const lead = this.player.alive ? { x: this.player.x, y: this.player.y } : { x: this.player.x, y: this.player.y };
    const camSpeed = 1 - Math.pow(.0015, dt);
    this.camera.x = lerp(this.camera.x, lead.x, camSpeed);
    this.camera.y = lerp(this.camera.y, lead.y, camSpeed);
    const halfW = this.w / this.zoom / 2, halfH = this.h / this.zoom / 2;
    this.camera.x = clamp(this.camera.x, halfW - 60, WORLD - halfW + 60);
    this.camera.y = clamp(this.camera.y, halfH - 60, WORLD - halfH + 60);
    if (halfW * 2 > WORLD) this.camera.x = WORLD / 2;
    if (halfH * 2 > WORLD) this.camera.y = WORLD / 2;

    this.hudTimer -= dt;
    if (this.hudTimer <= 0) { this.hudTimer = .08; this.emit('hud', this.getHud()); }
    this.render();
  }

  separateUnits() {
    const units = this.entities.filter(e => e.alive && (e.kind === 'hero' || e.kind === 'minion'));
    for (let i = 0; i < units.length; i++) {
      const a = units[i];
      for (let j = i + 1; j < units.length; j++) {
        const b = units[j];
        const min = (a.radius + b.radius) * .78;
        const dx = b.x - a.x, dy = b.y - a.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < min) {
          const push = (min - d) / d * .5;
          const aw = a.kind === 'hero' ? .55 : 1, bw = b.kind === 'hero' ? .55 : 1;
          a.x -= dx * push * aw; a.y -= dy * push * aw;
          b.x += dx * push * bw; b.y += dy * push * bw;
        }
      }
    }
  }

  updateEffects(dt) {
    for (const e of this.effects) e.life -= dt;
    this.effects = this.effects.filter(e => e.life > 0);
    for (const f of this.floats) { f.life -= dt; f.y += f.vy * dt; f.vy *= .95; }
    this.floats = this.floats.filter(f => f.life > 0);
    for (const p of this.projectiles) for (const t of p.trail) t.life -= dt;
  }

  getObjective() {
    if (this.modeKey === 'brawl') return { name: 'ENEMY BASE', time: 'PUSH', state: 'DESTROY THE CORE' };
    const turtle = this.monsters.find(m => m.monsterType === 'turtle');
    const lord = this.monsters.find(m => m.monsterType === 'lord');
    if (turtle?.alive) return { name: 'TURTLE', time: timeStr(this.time), state: 'RIVER · SLAY FOR POWER' };
    if (!this.turtleSpawned) return { name: 'TURTLE', time: timeStr(Math.max(0, 90 - this.time)), state: 'SPAWNS IN THE RIVER' };
    if (lord?.alive) return { name: 'LORD', time: timeStr(this.time), state: 'RIVER · CLAIM THE MIGHT' };
    if (!this.lordSpawned) return { name: 'LORD', time: timeStr(Math.max(0, 240 - this.time)), state: 'SPAWNS AT 04:00' };
    return { name: 'ENEMY BASE', time: 'OPEN', state: 'PUSH TO VICTORY' };
  }

  getHud() {
    const p = this.player;
    const cooldowns = p.hero.abilities.map((a, i) => {
      const rem = p.cooldowns[i];
      const total = a.cd * (1 - p.cdr / 100);
      return { rem, total, pct: rem > 0 ? rem / total : 0, unlocked: p.level > i };
    });
    return {
      time: this.time, kills: { ...this.kills }, teamGold: { ...this.teamGold },
      player: {
        level: p.level, xpPct: p.level >= 15 ? 1 : p.xp / XP_TABLE[p.level],
        hpPct: Math.max(0, p.hp / p.maxHp), hp: Math.round(p.hp), maxHp: p.maxHp,
        gold: Math.floor(p.gold), kills: p.kills, deaths: p.deaths, assists: p.assists,
        cs: p.cs, alive: p.alive, respawn: Math.ceil(p.respawn), recall: p.recall,
        cooldowns, healCd: p.spellHealCd || 0, shield: Math.round(p.shield),
        items: p.items.length, speed: p.speed
      },
      objective: this.getObjective(),
      baseExposed: { blue: !this.turrets.find(t => t.kind === 'base' && t.team === 'blue')?.invuln, red: !this.turrets.find(t => t.kind === 'base' && t.team === 'red')?.invuln }
    };
  }

  getScoreboard() {
    const rows = team => this.heroes.filter(h => h.team === team).map(h => ({
      name: h.name, hero: h.hero, level: h.level, kills: h.kills, deaths: h.deaths,
      assists: h.assists, gold: Math.floor(h.gold), cs: h.cs, items: h.items.length,
      isPlayer: h.isPlayer, alive: h.alive, damage: Math.round(h.damageDealt)
    })).sort((a, b) => (b.kills * 4 + b.assists - b.deaths) - (a.kills * 4 + a.assists - a.deaths));
    return { blue: rows('blue'), red: rows('red') };
  }

  /* ─────────── rendering ─────────── */
  render() {
    const { ctx, dpr, w, h } = this;
    if (!w) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const shakeX = (Math.random() - .5) * this.shake;
    const shakeY = (Math.random() - .5) * this.shake;
    ctx.save();
    ctx.translate(w / 2, h / 2);
    ctx.scale(this.zoom, this.zoom);
    ctx.translate(-this.camera.x + shakeX, -this.camera.y + shakeY);

    ctx.drawImage(this.terrain, 0, 0);
    this.drawObjectivePits(ctx);
    this.drawBasePlatform(ctx, this.turrets.find(t => t.kind === 'base' && t.team === 'blue'));
    this.drawBasePlatform(ctx, this.turrets.find(t => t.kind === 'base' && t.team === 'red'));

    const drawables = [
      ...this.turrets.map(t => ({ y: t.y, kind: 'turret', ref: t })),
      ...this.monsters.map(m => ({ y: m.y, kind: 'monster', ref: m })),
      ...this.heroes.map(x => ({ y: x.y, kind: 'hero', ref: x })),
      ...this.minions.map(x => ({ y: x.y, kind: 'minion', ref: x }))
    ].sort((a, b) => a.y - b.y);

    for (const d of drawables) {
      if (d.kind === 'turret') this.drawTurret(ctx, d.ref);
      else if (d.kind === 'monster') this.drawMonster(ctx, d.ref);
      else if (d.kind === 'hero') this.drawHero(ctx, d.ref);
      else this.drawMinion(ctx, d.ref);
    }
    this.drawProjectiles(ctx);
    this.drawEffects(ctx);
    this.drawFloats(ctx);
    this.drawAmbient(ctx);
    ctx.restore();

    // screen-space vignette and top haze
    const vg = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .22, w / 2, h / 2, Math.max(w, h) * .72);
    vg.addColorStop(0, 'rgba(0,0,0,0)');
    vg.addColorStop(.72, 'rgba(2,7,12,.12)');
    vg.addColorStop(1, 'rgba(2,6,10,.72)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
    const top = ctx.createLinearGradient(0, 0, 0, 150);
    top.addColorStop(0, 'rgba(2,6,11,.45)'); top.addColorStop(1, 'rgba(2,6,11,0)');
    ctx.fillStyle = top; ctx.fillRect(0, 0, w, 150);

    this.miniTimer -= 1 / 60;
    if (this.miniTimer <= 0) { this.miniTimer = .1; this.drawMinimap(); }
  }

  drawObjectivePits(ctx) {
    const t = this.time;
    const pits = [{ x: 1670, y: 1290, color: '#76eadc', active: this.monsters.find(m => m.monsterType === 'turtle')?.alive }, { x: 1260, y: 1810, color: '#ff9b72', active: this.monsters.find(m => m.monsterType === 'lord')?.alive }];
    for (const p of pits) {
      ctx.save(); ctx.translate(p.x, p.y);
      ctx.strokeStyle = p.active ? p.color : 'rgba(135,150,145,.22)'; ctx.globalAlpha = p.active ? .35 + Math.sin(t * 2.4) * .1 : .16;
      ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 86, 0, TAU); ctx.stroke();
      ctx.setLineDash([4, 12]); ctx.beginPath(); ctx.arc(0, 0, 104, t * .2, TAU + t * .2); ctx.stroke(); ctx.setLineDash([]);
      for (let i = 0; i < 6; i++) {
        ctx.rotate(TAU / 6); ctx.fillStyle = p.color; ctx.globalAlpha = .18;
        ctx.fillRect(78, -2, 16, 4);
      }
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  drawBasePlatform(ctx, b) {
    if (!b) return;
    const tc = TEAM_COLOR[b.team];
    ctx.save(); ctx.translate(b.x, b.y);
    ctx.fillStyle = 'rgba(4,8,8,.4)'; ctx.beginPath(); ctx.arc(0, 0, 280, 0, TAU); ctx.fill();
    ctx.strokeStyle = tc.main; ctx.globalAlpha = .17; ctx.lineWidth = 2;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 210 + i * 26, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = .32; ctx.setLineDash([2, 15]);
    ctx.beginPath(); ctx.arc(0, 0, 252, this.time * .1, TAU + this.time * .1); ctx.stroke(); ctx.setLineDash([]);
    ctx.globalAlpha = 1;
    // banners
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU + .4;
      ctx.save(); ctx.rotate(a); ctx.translate(180, 0);
      ctx.fillStyle = '#161b18'; ctx.fillRect(-2, -45, 4, 48);
      ctx.fillStyle = tc.dark; ctx.beginPath(); ctx.moveTo(2, -44); ctx.lineTo(28, -36); ctx.lineTo(3, -26); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = tc.main; ctx.globalAlpha = .4; ctx.stroke(); ctx.globalAlpha = 1;
      ctx.restore();
    }
    ctx.restore();
  }

  drawTurret(ctx, t) {
    if (t.kind === 'base') return this.drawBase(ctx, t);
    if (!t.alive) {
      ctx.save(); ctx.translate(t.x, t.y);
      ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 6, 38, 18, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2d332d';
      for (let i = 0; i < 6; i++) {
        const a = i * 2.1;
        ctx.beginPath(); ctx.ellipse(Math.cos(a) * 23, Math.sin(a) * 15 + 4, 12, 7, a, 0, TAU); ctx.fill();
      }
      ctx.restore(); return;
    }
    const tc = TEAM_COLOR[t.team];
    const near = dist(this.player, t) < 620;
    ctx.save(); ctx.translate(t.x, t.y);
    if (near) {
      ctx.strokeStyle = tc.main; ctx.globalAlpha = .075; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, t.attackRange, 0, TAU); ctx.stroke();
      ctx.setLineDash([4, 10]); ctx.globalAlpha = .13; ctx.beginPath(); ctx.arc(0, 0, t.attackRange, this.time, TAU + this.time); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(4, 17, 45, 22, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#242a25'; ctx.beginPath(); ctx.arc(0, 5, 39, 0, TAU); ctx.fill();
    ctx.fillStyle = '#363d34'; ctx.beginPath(); ctx.arc(0, 0, 31, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#625b45'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, 0, 28, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#191f1b'; ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = i / 8 * TAU - .2, r = i % 2 ? 24 : 19;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r); else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#484d3d'; ctx.stroke();
    const pulse = .7 + Math.sin(this.time * 3 + t.x) * .2;
    ctx.shadowColor = tc.main; ctx.shadowBlur = 22 * pulse;
    ctx.fillStyle = tc.main; ctx.beginPath();
    ctx.moveTo(0, -26); ctx.lineTo(13, -7); ctx.lineTo(0, 15); ctx.lineTo(-13, -7); ctx.closePath(); ctx.fill();
    ctx.fillStyle = tc.light; ctx.globalAlpha = .75; ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(5, -8); ctx.lineTo(0, 2); ctx.lineTo(-5, -8); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    // health
    this.drawBar(ctx, 0, -47, 64, 5, t.hp / t.maxHp, tc.main, t.hitFlash > 0);
    ctx.restore();
  }

  drawBase(ctx, b) {
    const tc = TEAM_COLOR[b.team];
    ctx.save(); ctx.translate(b.x, b.y);
    if (b.invuln) {
      ctx.strokeStyle = tc.main; ctx.globalAlpha = .28; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, 0, 128, 0, TAU); ctx.stroke();
      ctx.globalAlpha = .07; ctx.fillStyle = tc.main; ctx.beginPath(); ctx.arc(0, 0, 128, 0, TAU); ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(4, 28, 110, 50, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#242a24'; ctx.beginPath(); ctx.arc(0, 8, 98, 0, TAU); ctx.fill();
    ctx.fillStyle = '#333a2e'; ctx.beginPath(); ctx.arc(0, 0, 83, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#685e45'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 74, 0, TAU); ctx.stroke();
    ctx.strokeStyle = tc.main; ctx.globalAlpha = .55; ctx.lineWidth = 1.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.arc(0, 0, 40 + i * 10, i * 1.2 + this.time * .15, i * 1.2 + 1.9 + this.time * .15); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.fillStyle = '#1a201b'; ctx.beginPath();
    ctx.moveTo(-48, 30); ctx.lineTo(-30, -48); ctx.lineTo(-8, -64); ctx.lineTo(18, -50); ctx.lineTo(42, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#5a513b'; ctx.lineWidth = 2; ctx.stroke();
    // obelisk
    const pulse = .75 + Math.sin(this.time * 2.1) * .25;
    ctx.shadowColor = tc.main; ctx.shadowBlur = 35 * pulse;
    ctx.fillStyle = tc.main; ctx.globalAlpha = .9;
    ctx.beginPath(); ctx.moveTo(0, -118); ctx.lineTo(25, -68); ctx.lineTo(12, -12); ctx.lineTo(-12, -12); ctx.lineTo(-25, -68); ctx.closePath(); ctx.fill();
    ctx.globalAlpha = .65; ctx.fillStyle = tc.light;
    ctx.beginPath(); ctx.moveTo(0, -115); ctx.lineTo(9, -70); ctx.lineTo(3, -25); ctx.lineTo(-3, -25); ctx.lineTo(-9, -70); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0; ctx.globalAlpha = 1;
    if (b.invuln) {
      ctx.strokeStyle = tc.main; ctx.globalAlpha = .28; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(0, 10, 122, 72, 0, 0, TAU); ctx.stroke();
      ctx.globalAlpha = 1;
    }
    this.drawBar(ctx, 0, -145, 142, 7, b.hp / b.maxHp, tc.main, b.hitFlash > 0);
    ctx.font = '600 12px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = b.invuln ? '#9fb0bd' : tc.light;
    ctx.fillText(b.invuln ? 'SHIELDED' : 'CORE EXPOSED', 0, -154);
    ctx.restore();
  }

  drawBar(ctx, x, y, w, h, pct, color, flash) {
    ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(x - w / 2 - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = flash ? '#fff' : '#17202a'; ctx.fillRect(x - w / 2, y, w, h);
    const grd = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
    grd.addColorStop(0, color); grd.addColorStop(1, '#ffe8b0');
    ctx.fillStyle = grd; ctx.fillRect(x - w / 2, y, w * clamp(pct, 0, 1), h);
  }

  drawMonster(ctx, m) {
    if (!m.alive) return;
    ctx.save(); ctx.translate(m.x, m.y);
    const lord = m.monsterType === 'lord';
    const color = lord ? '#ff976e' : '#74eadb';
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(3, 19, m.radius * 1.5, m.radius * .55, 0, 0, TAU); ctx.fill();
    ctx.shadowColor = color; ctx.shadowBlur = 20 + Math.sin(this.time * 2) * 6;
    if (lord) {
      ctx.fillStyle = '#30251f'; ctx.beginPath(); ctx.ellipse(0, 4, 48, 35, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#563326'; ctx.beginPath(); ctx.ellipse(0, 0, 34, 28, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#1b1514';
      for (let i = 0; i < 6; i++) { ctx.save(); ctx.rotate(i * TAU / 6); ctx.beginPath(); ctx.moveTo(30, -5); ctx.lineTo(56, -20); ctx.lineTo(38, 10); ctx.fill(); ctx.restore(); }
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(-11, -3, 4, 0, TAU); ctx.arc(11, -3, 4, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffcf8a'; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(7, 18); ctx.lineTo(-7, 18); ctx.fill();
    } else {
      ctx.fillStyle = '#173b39'; ctx.beginPath(); ctx.ellipse(0, 4, 47, 36, 0, 0, TAU); ctx.fill();
      ctx.fillStyle = '#2d7069'; ctx.beginPath(); ctx.ellipse(0, 0, 36, 28, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#82e7da'; ctx.lineWidth = 2;
      for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(0, 0, 12 + i * 9, .2, 2.2); ctx.stroke(); }
      ctx.fillStyle = '#0e2827'; ctx.beginPath(); ctx.arc(0, -28, 15, 0, TAU); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.arc(-5, -31, 2.5, 0, TAU); ctx.arc(5, -31, 2.5, 0, TAU); ctx.fill();
    }
    ctx.shadowBlur = 0;
    this.drawBar(ctx, 0, -m.radius - 38, 92, 6, m.hp / m.maxHp, color, m.hitFlash > 0);
    ctx.font = '700 10px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = color;
    ctx.fillText(lord ? 'LORD' : 'TURTLE', 0, -m.radius - 45);
    ctx.restore();
  }

  drawHero(ctx, h) {
    if (!h.alive) return;
    const tc = TEAM_COLOR[h.team];
    const c = h.hero.colors;
    const model = HERO_MODEL[h.hero.id] || HERO_MODEL.aurelia;
    const bob = Math.sin(this.time * 6 + h.x) * 1.3;
    ctx.save(); ctx.translate(h.x, h.y);
    if (h.stealth > 0) ctx.globalAlpha = .38;
    // selection ring
    ctx.strokeStyle = h.isPlayer ? '#ffdf9a' : tc.main;
    ctx.globalAlpha *= h.isPlayer ? .7 : .4;
    ctx.lineWidth = h.isPlayer ? 2 : 1.4;
    ctx.beginPath(); ctx.ellipse(0, 13, 32, 13, 0, 0, TAU); ctx.stroke();
    if (h.isPlayer) {
      ctx.strokeStyle = '#ffdf9a'; ctx.globalAlpha = .25; ctx.setLineDash([3, 6]);
      ctx.beginPath(); ctx.ellipse(0, 13, 39, 16, 0, this.time, TAU + this.time); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.globalAlpha = h.stealth > 0 ? .38 : 1;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,.4)'; ctx.beginPath(); ctx.ellipse(2, 16, 25, 10, 0, 0, TAU); ctx.fill();
    ctx.save();
    ctx.rotate(h.facing + Math.PI / 2);
    ctx.translate(0, bob);
    // cape
    ctx.fillStyle = model.cape;
    ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-25, 20, -11, 28); ctx.lineTo(0, 19); ctx.lineTo(11, 28); ctx.quadraticCurveTo(25, 20, 15, 0); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = c.primary; ctx.globalAlpha *= .35; ctx.lineWidth = 1; ctx.stroke(); ctx.globalAlpha = h.stealth > 0 ? .38 : 1;
    // legs
    const walk = Math.sin(this.time * 11 + h.x * .1) * (Math.hypot(this.joystick.x, this.joystick.y) > .1 || !h.isPlayer ? 3 : 0);
    ctx.fillStyle = c.dark;
    ctx.beginPath(); ctx.ellipse(-6, 13 + walk, 5, 9, .1, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(6, 13 - walk, 5, 9, -.1, 0, TAU); ctx.fill();
    // torso
    const grd = ctx.createLinearGradient(-15, -12, 15, 14);
    grd.addColorStop(0, c.accent); grd.addColorStop(.35, c.primary); grd.addColorStop(1, c.dark);
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.ellipse(0, 2, 15, 18, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,240,200,.3)'; ctx.lineWidth = 1; ctx.stroke();
    // shoulder plates
    ctx.fillStyle = c.armor;
    ctx.beginPath(); ctx.ellipse(-14, -5, 8, 7, -.4, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.ellipse(14, -5, 8, 7, .4, 0, TAU); ctx.fill();
    // head
    ctx.fillStyle = c.skin; ctx.beginPath(); ctx.arc(0, -15, 8.5, 0, TAU); ctx.fill();
    ctx.fillStyle = c.hair; ctx.beginPath(); ctx.arc(0, -18, 8.7, Math.PI, TAU); ctx.fill();
    ctx.fillStyle = c.accent; ctx.globalAlpha *= .9;
    ctx.beginPath(); ctx.arc(-3.2, -15, 1.2, 0, TAU); ctx.arc(3.2, -15, 1.2, 0, TAU); ctx.fill();
    ctx.globalAlpha = h.stealth > 0 ? .38 : 1;
    // weapon
    const swing = h.attackAnim > 0 ? Math.sin((1 - h.attackAnim / .28) * Math.PI) * .55 : 0;
    ctx.save(); ctx.rotate(swing);
    ctx.strokeStyle = model.metal; ctx.fillStyle = model.metal; ctx.lineCap = 'round';
    if (model.weapon === 'sword') {
      ctx.lineWidth = 2; ctx.shadowColor = c.glow; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(17, -2); ctx.lineTo(27, -33); ctx.stroke();
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.moveTo(27, -36); ctx.lineTo(30, -29); ctx.lineTo(25, -31); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = c.dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(13, 2); ctx.lineTo(21, -4); ctx.stroke();
    } else if (model.weapon === 'bow') {
      ctx.strokeStyle = c.primary; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(17, -12, 19, -1.9, 1.3); ctx.stroke();
      ctx.strokeStyle = 'rgba(220,255,255,.7)'; ctx.lineWidth = .8; ctx.beginPath(); ctx.moveTo(11, -27); ctx.lineTo(26, -2); ctx.stroke();
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.moveTo(24, -9); ctx.lineTo(36, -17); ctx.lineTo(26, -2); ctx.closePath(); ctx.fill();
    } else if (model.weapon === 'daggers') {
      ctx.lineWidth = 2; ctx.shadowColor = c.glow; ctx.shadowBlur = 7;
      ctx.beginPath(); ctx.moveTo(15, 2); ctx.lineTo(27, -15); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-15, 2); ctx.lineTo(-25, -12); ctx.stroke();
      ctx.fillStyle = c.accent; ctx.beginPath(); ctx.arc(28, -17, 2, 0, TAU); ctx.fill();
    } else if (model.weapon === 'staff') {
      ctx.strokeStyle = c.dark; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(19, 15); ctx.lineTo(19, -32); ctx.stroke();
      ctx.shadowColor = c.glow; ctx.shadowBlur = 15; ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.arc(19, -38, 6, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(19, -38, 9, 0, TAU); ctx.stroke();
    } else if (model.weapon === 'shield') {
      ctx.fillStyle = c.armor; ctx.strokeStyle = c.accent; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(17, -4, 10, 17, .2, 0, TAU); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(17, -15); ctx.lineTo(17, 7); ctx.moveTo(10, -4); ctx.lineTo(24, -4); ctx.stroke();
    } else if (model.weapon === 'orb') {
      ctx.shadowColor = c.glow; ctx.shadowBlur = 16; ctx.fillStyle = c.accent;
      ctx.beginPath(); ctx.arc(20, -14, 7, 0, TAU); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.arc(20, -14, 11, 0, TAU); ctx.stroke();
    }
    ctx.restore();
    ctx.restore();
    ctx.shadowBlur = 0;
    // shield bubble
    if (h.shield > 0) {
      ctx.strokeStyle = '#99ebff'; ctx.globalAlpha = .45 + Math.sin(this.time * 5) * .12; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, -6, 31, 0, TAU); ctx.stroke();
      ctx.fillStyle = 'rgba(121,225,255,.07)'; ctx.beginPath(); ctx.arc(0, -6, 31, 0, TAU); ctx.fill();
      ctx.globalAlpha = h.stealth > 0 ? .38 : 1;
    }
    // status stun
    if (h.stun > 0) {
      ctx.fillStyle = '#ffe493'; ctx.font = '10px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('✦ ✦', 0, -58);
    }
    ctx.restore();
    // bars and labels (unrotated)
    ctx.save(); ctx.translate(h.x, h.y);
    if (h.team === 'blue') {
      this.drawBar(ctx, 0, -53, 58, 5, h.hp / h.maxHp, '#63e1a0', h.hitFlash > 0);
      if (h.shield > 0) { ctx.fillStyle = '#a7efff'; ctx.fillRect(-29, -53, 58 * clamp(h.shield / h.maxHp, 0, 1), 2); }
    } else {
      this.drawBar(ctx, 0, -53, 58, 5, h.hp / h.maxHp, '#ff6d7e', h.hitFlash > 0);
    }
    ctx.font = '700 8px "Trebuchet MS", sans-serif'; ctx.textAlign = 'center';
    ctx.fillStyle = h.isPlayer ? '#ffe4a6' : h.team === 'blue' ? '#bfefff' : '#ffc0c8';
    ctx.fillText(h.isPlayer ? 'YOU' : h.name.toUpperCase(), 0, -59);
    // level badge
    ctx.fillStyle = 'rgba(5,12,20,.8)'; ctx.strokeStyle = h.isPlayer ? '#e6bb73' : tc.main; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(-32, -46, 7, 0, TAU); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#e9dcc1'; ctx.font = '700 7px "Trebuchet MS", sans-serif';
    ctx.fillText(h.level, -32, -43.5);
    ctx.restore();
  }

  drawMinion(ctx, m) {
    if (!m.alive) return;
    const tc = TEAM_COLOR[m.team];
    ctx.save(); ctx.translate(m.x, m.y);
    ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(1, 7, 11, 4.5, 0, 0, TAU); ctx.fill();
    ctx.save(); ctx.rotate(m.facing + Math.PI / 2);
    ctx.fillStyle = m.type === 'ranged' ? tc.dark : tc.main;
    ctx.beginPath(); ctx.arc(0, 0, m.type === 'ranged' ? 8 : 9, 0, TAU); ctx.fill();
    ctx.fillStyle = tc.light; ctx.beginPath(); ctx.arc(0, -6, 4, 0, TAU); ctx.fill();
    ctx.strokeStyle = m.type === 'ranged' ? '#c7b58a' : '#bfc6c2'; ctx.lineWidth = 1.3;
    if (m.type === 'ranged') {
      ctx.beginPath(); ctx.moveTo(0, -2); ctx.lineTo(12, -14); ctx.stroke();
      ctx.fillStyle = tc.light; ctx.beginPath(); ctx.arc(13, -15, 1.6, 0, TAU); ctx.fill();
    } else {
      ctx.beginPath(); ctx.moveTo(8, 4); ctx.lineTo(15, -13); ctx.stroke();
      ctx.fillStyle = tc.light; ctx.beginPath(); ctx.moveTo(15, -15); ctx.lineTo(18, -10); ctx.lineTo(13, -11); ctx.fill();
    }
    ctx.restore();
    this.drawBar(ctx, 0, -20, 25, 3, m.hp / m.maxHp, tc.main, m.hitFlash > 0);
    ctx.restore();
  }

  drawProjectiles(ctx) {
    for (const p of this.projectiles) {
      ctx.save();
      for (const t of p.trail) {
        ctx.globalAlpha = t.life * 3.2; ctx.fillStyle = p.color;
        ctx.beginPath(); ctx.arc(t.x, t.y, 2.5, 0, TAU); ctx.fill();
      }
      ctx.globalAlpha = 1; ctx.shadowColor = p.color; ctx.shadowBlur = 13;
      if (p.type === 'basic' && p.source?.hero?.id === 'kael') {
        ctx.strokeStyle = p.color; ctx.lineWidth = 2; ctx.beginPath();
        ctx.moveTo(p.x - p.vx * .018, p.y - p.vy * .018); ctx.lineTo(p.x, p.y); ctx.stroke();
      } else {
        ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, p.type === 'tower' ? 7 : 4.2, 0, TAU); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.globalAlpha = .8; ctx.beginPath(); ctx.arc(p.x - 1, p.y - 1, 1.8, 0, TAU); ctx.fill();
      }
      ctx.restore();
    }
  }

  drawEffects(ctx) {
    for (const e of this.effects) {
      const p = 1 - e.life / e.maxLife;
      ctx.save(); ctx.globalAlpha = Math.max(0, 1 - p) * .9;
      ctx.strokeStyle = e.color; ctx.fillStyle = e.color;
      if (['ring', 'aoe', 'burst', 'spin', 'heal', 'healwave', 'shield', 'smoke', 'mark', 'death', 'levelup', 'rain', 'taunt', 'recall'].includes(e.type)) {
        const r = lerp(e.r || 10, e.maxR || 80, e.type === 'recall' ? p * .5 : p);
        ctx.lineWidth = Math.max(1, (1 - p) * 4);
        ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.stroke();
        if (e.type === 'death' || e.type === 'burst' || e.type === 'levelup') {
          ctx.globalAlpha *= .18; ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, TAU); ctx.fill();
        }
      }
      if (e.type === 'beam' || e.type === 'dash') {
        ctx.lineCap = 'round'; ctx.lineWidth = (e.width || 8) * (1 - p * .7);
        ctx.shadowColor = e.color; ctx.shadowBlur = 16;
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.globalAlpha *= .4; ctx.lineWidth *= 2.4; ctx.stroke();
      } else if (e.type === 'slash') {
        ctx.lineWidth = 5; ctx.globalAlpha *= .9;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r || 30, e.angle - .9, e.angle + .9); ctx.stroke();
      } else if (e.type === 'cone') {
        ctx.globalAlpha *= .2; ctx.beginPath(); ctx.moveTo(e.x, e.y);
        ctx.arc(e.x, e.y, e.range, e.angle - e.spread / 2, e.angle + e.spread / 2); ctx.closePath(); ctx.fill();
        ctx.globalAlpha *= 2.2; ctx.lineWidth = 2; ctx.stroke();
      } else if (e.type === 'hit') {
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 5; i++) {
          const a = i * 1.4 + e.x;
          ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a) * 4, e.y + Math.sin(a) * 4); ctx.lineTo(e.x + Math.cos(a) * (8 + p * 14), e.y + Math.sin(a) * (8 + p * 14)); ctx.stroke();
        }
      } else if (e.type === 'towerShot') {
        ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x + Math.cos(e.angle) * 50, e.y + Math.sin(e.angle) * 50); ctx.stroke();
      } else if (e.type === 'cast') {
        ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(e.x, e.y, e.maxR * p, e.angle || 0, (e.angle || 0) + TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }

  drawFloats(ctx) {
    ctx.textAlign = 'center';
    for (const f of this.floats) {
      const a = clamp(f.life / f.maxLife, 0, 1);
      ctx.globalAlpha = a;
      ctx.font = `700 ${f.size}px "Trebuchet MS", sans-serif`;
      ctx.strokeStyle = 'rgba(0,0,0,.8)'; ctx.lineWidth = 3; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
  }

  drawAmbient(ctx) {
    // drifting fireflies in the jungle
    ctx.save();
    for (let i = 0; i < 24; i++) {
      const seed = i * 89.3;
      const x = (seed * 37 + Math.sin(this.time * .25 + i) * 45) % WORLD;
      const y = (seed * 71 + Math.cos(this.time * .2 + i * 2) * 35) % WORLD;
      const a = .18 + Math.sin(this.time * 1.4 + i) * .12;
      ctx.globalAlpha = Math.max(0, a); ctx.fillStyle = i % 3 ? '#c8f6d4' : '#ffe2a1';
      ctx.beginPath(); ctx.arc(x, y, 1.2, 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  drawMinimap() {
    const c = document.getElementById('minimap');
    if (!c) return;
    const g = c.getContext('2d');
    const W = c.width, H = c.height;
    g.clearRect(0, 0, W, H);
    if (!this.miniBg) {
      this.miniBg = document.createElement('canvas');
      this.miniBg.width = W; this.miniBg.height = H;
      const bg = this.miniBg.getContext('2d');
      bg.drawImage(this.terrain, 0, 0, W, H);
      bg.fillStyle = 'rgba(4,12,12,.3)'; bg.fillRect(0, 0, W, H);
    }
    g.drawImage(this.miniBg, 0, 0);
    const sx = W / WORLD, sy = H / WORLD;
    // lanes
    g.strokeStyle = 'rgba(219,186,116,.15)'; g.lineWidth = 4;
    for (const lane of Object.values(LANE_PATHS)) {
      g.beginPath(); lane.forEach((p, i) => i ? g.lineTo(p.x * sx, p.y * sy) : g.moveTo(p.x * sx, p.y * sy)); g.stroke();
    }
    // objectives
    for (const m of this.monsters) {
      if (!m.alive) continue;
      g.fillStyle = m.monsterType === 'lord' ? '#ff8c62' : '#6fe8d9';
      g.beginPath(); g.arc(m.x * sx, m.y * sy, 4, 0, TAU); g.fill();
    }
    // towers / bases
    for (const t of this.turrets) {
      if (t.kind === 'base') {
        g.fillStyle = t.alive ? TEAM_COLOR[t.team].main : '#444'; g.beginPath(); g.arc(t.x * sx, t.y * sy, 7, 0, TAU); g.fill();
        g.strokeStyle = '#f1dcb0'; g.lineWidth = 1.5; g.stroke();
      } else if (t.alive) {
        g.fillStyle = TEAM_COLOR[t.team].main; g.fillRect(t.x * sx - 2, t.y * sy - 2, 4, 4);
      }
    }
    // heroes
    for (const h of this.heroes) {
      if (!h.alive) continue;
      g.fillStyle = h.isPlayer ? '#ffe29c' : TEAM_COLOR[h.team].main;
      g.beginPath(); g.arc(h.x * sx, h.y * sy, h.isPlayer ? 4 : 2.6, 0, TAU); g.fill();
      if (h.isPlayer) { g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.stroke(); }
    }
    // viewport
    const vw = this.w / this.zoom * sx, vh = this.h / this.zoom * sy;
    g.strokeStyle = 'rgba(255,255,255,.28)'; g.lineWidth = 1;
    g.strokeRect(this.camera.x * sx - vw / 2, this.camera.y * sy - vh / 2, vw, vh);
  }
}

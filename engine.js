'use strict';

/* ============================================================
   LEGENDS STRIKE — engine: map, combat, AI, simulation
   ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = arr => arr[(Math.random() * arr.length) | 0];
const formatTime = s => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const angleTo = (a, b) => Math.atan2(b.y - a.y, b.x - a.x);
const DEG = Math.PI / 180;
const uid = (() => { let n = 0; return () => ++n; })();

/* ============================================================
   CANVAS + TACTICAL MAP
   ============================================================ */

const canvas = $('#gameCanvas');
const ctx = canvas.getContext('2d');
const mapCanvas = document.createElement('canvas');
mapCanvas.width = WORLD.w;
mapCanvas.height = WORLD.h;
const mapCtx = mapCanvas.getContext('2d');

function seeded(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function drawBasePad(c, base, color) {
  c.save();
  c.translate(base.x, base.y);
  const g = c.createRadialGradient(0, 0, 20, 0, 0, 360);
  g.addColorStop(0, color + '2e');
  g.addColorStop(.6, color + '10');
  g.addColorStop(1, color + '00');
  c.fillStyle = g;
  c.beginPath(); c.arc(0, 0, 360, 0, Math.PI * 2); c.fill();
  c.strokeStyle = color + '55'; c.lineWidth = 3;
  for (let r = 120; r < 340; r += 44) { c.beginPath(); c.arc(0, 0, r, 0, Math.PI * 2); c.stroke(); }
  c.strokeStyle = color + '28'; c.lineWidth = 2;
  for (let i = 0; i < 16; i++) {
    const a = i / 16 * Math.PI * 2;
    c.beginPath(); c.moveTo(Math.cos(a) * 90, Math.sin(a) * 90); c.lineTo(Math.cos(a) * 310, Math.sin(a) * 310); c.stroke();
  }
  c.fillStyle = color + '22';
  c.beginPath(); c.arc(0, 0, 88, 0, Math.PI * 2); c.fill();
  c.strokeStyle = color + '88'; c.lineWidth = 4;
  c.beginPath(); c.arc(0, 0, 88, 0, Math.PI * 2); c.stroke();
  c.fillStyle = color + 'cc';
  c.font = '900 26px Arial'; c.textAlign = 'center';
  c.fillText(base === BASES.blue ? 'BLUE SPAWN' : 'RED SPAWN', 0, 8);
  c.restore();
}

function drawCoverRect(c, o) {
  const { x, y, w, h, t } = o;
  c.save();
  c.fillStyle = 'rgba(0,0,0,.35)';
  c.fillRect(x + 8, y + 10, w, h);
  if (t === 'container') {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#3f5b52'); g.addColorStop(.5, '#1d3029'); g.addColorStop(1, '#0d1a16');
    c.fillStyle = g; c.strokeStyle = 'rgba(135,180,160,.45)'; c.lineWidth = 2;
    c.fillRect(x, y, w, h); c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.strokeStyle = 'rgba(255,255,255,.07)'; c.lineWidth = 1;
    const horizontal = w > h;
    if (horizontal) for (let i = x + 8; i < x + w - 4; i += 12) { c.beginPath(); c.moveTo(i, y + 5); c.lineTo(i, y + h - 5); c.stroke(); }
    else for (let i = y + 8; i < y + h - 4; i += 12) { c.beginPath(); c.moveTo(x + 5, i); c.lineTo(x + w - 5, i); c.stroke(); }
    c.fillStyle = 'rgba(233,189,103,.5)';
    c.fillRect(x + 8, y + 8, Math.min(42, w - 16), 3);
    c.fillStyle = 'rgba(233,189,103,.12)';
    c.fillRect(x + w * .55, y + 5, w * .2, h - 10);
  } else if (t === 'wall') {
    const g = c.createLinearGradient(x, y, x, y + h);
    g.addColorStop(0, '#65736d'); g.addColorStop(.22, '#3e4c47'); g.addColorStop(1, '#1a2622');
    c.fillStyle = g; c.strokeStyle = 'rgba(180,200,190,.3)'; c.lineWidth = 2;
    c.fillRect(x, y, w, h); c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(x + 3, y + 3, w - 6, 2);
    c.strokeStyle = 'rgba(0,0,0,.26)'; c.lineWidth = 1;
    for (let i = x + 24; i < x + w; i += 48) { c.beginPath(); c.moveTo(i, y + 4); c.lineTo(i, y + h - 4); c.stroke(); }
  } else {
    const g = c.createLinearGradient(x, y, x + w, y + h);
    g.addColorStop(0, '#6b5430'); g.addColorStop(.5, '#3d301d'); g.addColorStop(1, '#1c1710');
    c.fillStyle = g; c.strokeStyle = 'rgba(233,189,103,.4)'; c.lineWidth = 2;
    c.fillRect(x, y, w, h); c.strokeRect(x + 1, y + 1, w - 2, h - 2);
    c.strokeStyle = 'rgba(233,189,103,.18)'; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x + 6, y + 6); c.lineTo(x + w - 6, y + h - 6); c.moveTo(x + w - 6, y + 6); c.lineTo(x + 6, y + h - 6); c.stroke();
    c.strokeStyle = 'rgba(255,255,255,.13)'; c.lineWidth = 1;
    c.strokeRect(x + 7, y + 7, w - 14, h - 14);
  }
  c.restore();
}

function drawBarrel(c, o) {
  c.save(); c.translate(o.x, o.y);
  c.fillStyle = 'rgba(0,0,0,.35)'; c.beginPath(); c.ellipse(5, 9, o.r + 4, o.r * .62, 0, 0, 6.3); c.fill();
  const g = c.createRadialGradient(-7, -8, 2, 0, 0, o.r);
  g.addColorStop(0, '#a35c3a'); g.addColorStop(.55, '#5b2c1d'); g.addColorStop(1, '#24120c');
  c.fillStyle = g; c.strokeStyle = 'rgba(255,150,90,.4)'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, o.r, 0, 6.3); c.fill(); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 2;
  c.beginPath(); c.arc(0, 0, o.r * .65, 0, 6.3); c.stroke();
  c.beginPath(); c.arc(0, 0, o.r * .35, 0, 6.3); c.stroke();
  c.restore();
}

function buildMap() {
  const c = mapCtx;
  const rng = seeded(90210);
  c.clearRect(0, 0, WORLD.w, WORLD.h);
  const bg = c.createLinearGradient(0, 0, WORLD.w, WORLD.h);
  bg.addColorStop(0, '#17211d'); bg.addColorStop(.5, '#101a16'); bg.addColorStop(1, '#0a120f');
  c.fillStyle = bg; c.fillRect(0, 0, WORLD.w, WORLD.h);

  // Ground noise / debris.
  for (let i = 0; i < 900; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h, r = 4 + rng() * 36;
    c.fillStyle = `rgba(${35 + rng() * 24},${52 + rng() * 26},${44 + rng() * 18},${.04 + rng() * .06})`;
    c.beginPath(); c.arc(x, y, r, 0, 6.3); c.fill();
  }
  // Grid / pavement seams.
  c.strokeStyle = 'rgba(150,185,165,.045)'; c.lineWidth = 2;
  for (let x = 150; x < WORLD.w; x += 150) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, WORLD.h); c.stroke(); }
  for (let y = 150; y < WORLD.h; y += 150) { c.beginPath(); c.moveTo(0, y); c.lineTo(WORLD.w, y); c.stroke(); }

  // Main asphalt lanes.
  c.save(); c.lineCap = 'round';
  [
    [[360, 2640], [900, 2200], [1300, 1750], [1500, 1500], [1750, 1250], [2200, 900], [2640, 360]],
    [[300, 1500], [850, 1500], [1500, 1500], [2150, 1500], [2700, 1500]],
    [[1500, 300], [1500, 900], [1500, 1500], [1500, 2100], [1500, 2700]]
  ].forEach((pts, i) => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    for (let j = 1; j < pts.length; j++) c.lineTo(pts[j][0], pts[j][1]);
    c.strokeStyle = 'rgba(5,10,8,.5)'; c.lineWidth = i === 0 ? 240 : 190; c.stroke();
    c.strokeStyle = '#29332c'; c.lineWidth = i === 0 ? 210 : 166; c.stroke();
    c.strokeStyle = 'rgba(130,125,92,.08)'; c.lineWidth = 140; c.stroke();
  });
  c.restore();

  // Road markings and hazard zones.
  c.setLineDash([26, 30]);
  c.strokeStyle = 'rgba(233,189,103,.16)'; c.lineWidth = 4;
  c.beginPath(); c.moveTo(500, 2500); c.lineTo(1350, 1650); c.stroke();
  c.beginPath(); c.moveTo(1650, 1350); c.lineTo(2500, 500); c.stroke();
  c.beginPath(); c.moveTo(500, 1500); c.lineTo(2500, 1500); c.stroke();
  c.beginPath(); c.moveTo(1500, 500); c.lineTo(1500, 2500); c.stroke();
  c.setLineDash([]);

  // Central hazard pad.
  c.save(); c.translate(1500, 1500);
  c.strokeStyle = 'rgba(233,189,103,.14)'; c.lineWidth = 3; c.setLineDash([14, 12]);
  c.beginPath(); c.arc(0, 0, 300, 0, 6.3); c.stroke(); c.setLineDash([]);
  c.fillStyle = 'rgba(233,189,103,.045)';
  c.beginPath(); c.arc(0, 0, 280, 0, 6.3); c.fill();
  c.restore();

  // Cover.
  COVER.forEach(o => drawCoverRect(c, o));
  COVER_CIRCLES.forEach(o => drawBarrel(c, o));

  // Scorch marks / paint.
  for (let i = 0; i < 26; i++) {
    const x = rng() * WORLD.w, y = rng() * WORLD.h;
    if (Math.hypot(x - BASES.blue.x, y - BASES.blue.y) < 340 || Math.hypot(x - BASES.red.x, y - BASES.red.y) < 340) continue;
    c.fillStyle = `rgba(0,0,0,${.1 + rng() * .15})`;
    c.beginPath(); c.ellipse(x, y, 18 + rng() * 46, 10 + rng() * 30, rng() * 3, 0, 6.3); c.fill();
  }

  // Spawn pads.
  drawBasePad(c, BASES.blue, '#52b7ff');
  drawBasePad(c, BASES.red, '#ff5d6c');

  // Large sector labels.
  c.save();
  c.globalAlpha = .1; c.fillStyle = '#d8e9df'; c.font = '900 130px Arial'; c.textAlign = 'center';
  c.fillText('SECTOR 7', WORLD.w / 2, WORLD.h / 2 + 45);
  c.font = '900 44px Arial'; c.fillStyle = '#e9bd67';
  c.fillText('COMBAT ZONE', WORLD.w / 2, WORLD.h / 2 + 104);
  c.restore();

  // Border.
  const border = c.createLinearGradient(0, 0, 0, 240);
  border.addColorStop(0, 'rgba(2,8,7,.9)'); border.addColorStop(1, 'rgba(2,8,7,0)');
  c.fillStyle = border; c.fillRect(0, 0, WORLD.w, 240);
  c.fillStyle = 'rgba(2,8,7,.3)'; c.fillRect(0, WORLD.h - 130, WORLD.w, 130);
  c.strokeStyle = 'rgba(233,189,103,.12)'; c.lineWidth = 2; c.strokeRect(4, 4, WORLD.w - 8, WORLD.h - 8);
}

buildMap();

/* ============================================================
   COLLISION / LINE OF SIGHT
   ============================================================ */

function rectBlocked(x, y, r, o) {
  const cx = clamp(x, o.x, o.x + o.w);
  const cy = clamp(y, o.y, o.y + o.h);
  return (x - cx) ** 2 + (y - cy) ** 2 < r * r;
}

function blockedAt(x, y, r = 16) {
  if (x < r + 30 || y < r + 30 || x > WORLD.w - r - 30 || y > WORLD.h - r - 30) return true;
  for (const o of COVER) if (rectBlocked(x, y, r, o)) return true;
  for (const o of COVER_CIRCLES) if ((x - o.x) ** 2 + (y - o.y) ** 2 < (r + o.r) ** 2) return true;
  return false;
}

function rayRectT(x1, y1, x2, y2, o) {
  const dx = x2 - x1, dy = y2 - y1;
  let tmin = 0, tmax = 1;
  const p = [-dx, dx, -dy, dy];
  const q = [x1 - o.x, o.x + o.w - x1, y1 - o.y, o.y + o.h - y1];
  for (let i = 0; i < 4; i++) {
    if (Math.abs(p[i]) < 1e-8) { if (q[i] < 0) return null; }
    else {
      const t = q[i] / p[i];
      if (p[i] < 0) { if (t > tmax) return null; if (t > tmin) tmin = t; }
      else { if (t < tmin) return null; if (t < tmax) tmax = t; }
    }
  }
  return tmin > 0 && tmin < 1 ? tmin : null;
}

function rayCircleT(x1, y1, x2, y2, ox, oy, or) {
  const dx = x2 - x1, dy = y2 - y1;
  const fx = x1 - ox, fy = y1 - oy;
  const a = dx * dx + dy * dy;
  if (a < 1e-8) return null;
  const b = 2 * (fx * dx + fy * dy);
  const c = fx * fx + fy * fy - or * or;
  const disc = b * b - 4 * a * c;
  if (disc < 0) return null;
  const sq = Math.sqrt(disc);
  const t1 = (-b - sq) / (2 * a), t2 = (-b + sq) / (2 * a);
  if (t1 > 0 && t1 < 1) return t1;
  if (t2 > 0 && t2 < 1) return t2;
  return null;
}

function segmentCoverT(x1, y1, x2, y2) {
  let best = 1;
  for (const o of COVER) {
    const t = rayRectT(x1, y1, x2, y2, o);
    if (t !== null && t < best) best = t;
  }
  for (const o of COVER_CIRCLES) {
    const t = rayCircleT(x1, y1, x2, y2, o.x, o.y, o.r);
    if (t !== null && t < best) best = t;
  }
  return best;
}

function segmentBlocked(x1, y1, x2, y2) {
  return segmentCoverT(x1, y1, x2, y2) < .999;
}

function closestT(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1, dy = y2 - y1;
  const l2 = dx * dx + dy * dy;
  if (l2 < 1e-8) return 0;
  return clamp(((px - x1) * dx + (py - y1) * dy) / l2, 0, 1);
}

function safePoint(x, y, r = 16) {
  if (!blockedAt(x, y, r)) return { x, y };
  for (let i = 1; i <= 12; i++) {
    for (let a = 0; a < Math.PI * 2; a += Math.PI / 4) {
      const nx = clamp(x + Math.cos(a) * i * 18, 40, WORLD.w - 40);
      const ny = clamp(y + Math.sin(a) * i * 18, 40, WORLD.h - 40);
      if (!blockedAt(nx, ny, r)) return { x: nx, y: ny };
    }
  }
  return { x: WORLD.w / 2, y: WORLD.h / 2 };
}

/* Grid navigation: A* around cover so bots do not wedge on props. */
const NAV = (() => {
  const cell = 40;
  const cols = Math.ceil(WORLD.w / cell);
  const rows = Math.ceil(WORLD.h / cell);
  const walk = new Uint8Array(cols * rows);
  for (let gy = 0; gy < rows; gy++) {
    for (let gx = 0; gx < cols; gx++) {
      walk[gy * cols + gx] = blockedAt((gx + .5) * cell, (gy + .5) * cell, 21) ? 0 : 1;
    }
  }
  // Label connected regions so navigation ignores isolated pockets.
  const comp = new Int32Array(cols * rows).fill(-1);
  let compId = 0, mainComp = 0, mainSize = 0;
  for (let i = 0; i < walk.length; i++) {
    if (!walk[i] || comp[i] >= 0) continue;
    compId++;
    let size = 0;
    const stack = [i];
    comp[i] = compId;
    while (stack.length) {
      const c = stack.pop();
      size++;
      const cx = c % cols, cy = (c / cols) | 0;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
        const ni = ny * cols + nx;
        if (walk[ni] && comp[ni] < 0) { comp[ni] = compId; stack.push(ni); }
      }
    }
    if (size > mainSize) { mainSize = size; mainComp = compId; }
  }
  return { cell, cols, rows, walk, comp, mainComp, size: cols * rows };
})();

function navCell(x, y) {
  return {
    gx: clamp(Math.floor(x / NAV.cell), 0, NAV.cols - 1),
    gy: clamp(Math.floor(y / NAV.cell), 0, NAV.rows - 1)
  };
}

function nearestWalkable(gx, gy) {
  const main = i => NAV.walk[i] && NAV.comp[i] === NAV.mainComp;
  if (main(gy * NAV.cols + gx)) return gy * NAV.cols + gx;
  for (let r = 1; r <= 9; r++) {
    for (let dy = -r; dy <= r; dy++) {
      for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        const nx = gx + dx, ny = gy + dy;
        if (nx < 0 || ny < 0 || nx >= NAV.cols || ny >= NAV.rows) continue;
        const i = ny * NAV.cols + nx;
        if (main(i)) return i;
      }
    }
  }
  return -1;
}

function findPath(sx, sy, tx, ty) {
  const { cols, rows, cell, walk, size } = NAV;
  const sc = navCell(sx, sy), tc = navCell(tx, ty);
  const start = nearestWalkable(sc.gx, sc.gy);
  const goal = nearestWalkable(tc.gx, tc.gy);
  if (start < 0 || goal < 0) return null;
  if (start === goal) return [{ x: tx, y: ty }];

  const g = new Float32Array(size).fill(Infinity);
  const came = new Int32Array(size).fill(-1);
  const closed = new Uint8Array(size);
  const heap = [];
  const hx = goal % cols, hy = (goal / cols) | 0;
  const heuristic = i => {
    const x = i % cols, y = (i / cols) | 0;
    const dx = Math.abs(x - hx), dy = Math.abs(y - hy);
    return dx + dy + (Math.SQRT2 - 2) * Math.min(dx, dy);
  };
  const f = i => g[i] + heuristic(i);
  const push = i => {
    heap.push(i);
    let c = heap.length - 1;
    while (c > 0) {
      const p = (c - 1) >> 1;
      if (f(heap[p]) <= f(heap[c])) break;
      [heap[p], heap[c]] = [heap[c], heap[p]];
      c = p;
    }
  };
  const pop = () => {
    const top = heap[0];
    const last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      let p = 0;
      for (;;) {
        const l = p * 2 + 1, r = l + 1;
        let m = p;
        if (l < heap.length && f(heap[l]) < f(heap[m])) m = l;
        if (r < heap.length && f(heap[r]) < f(heap[m])) m = r;
        if (m === p) break;
        [heap[p], heap[m]] = [heap[m], heap[p]];
        p = m;
      }
    }
    return top;
  };

  g[start] = 0;
  push(start);
  let found = false;
  const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];
  while (heap.length) {
    const cur = pop();
    if (cur === goal) { found = true; break; }
    if (closed[cur]) continue;
    closed[cur] = 1;
    const cx = cur % cols, cy = (cur / cols) | 0;
    for (const [dx, dy, cost] of dirs) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows) continue;
      const ni = ny * cols + nx;
      if (!walk[ni] || closed[ni]) continue;
      if (dx && dy && (!walk[cy * cols + nx] || !walk[ny * cols + cx])) continue;
      const ng = g[cur] + cost;
      if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; push(ni); }
    }
  }
  if (!found) return null;

  const cells = [];
  for (let i = goal; i !== -1; i = came[i]) cells.push(i);
  cells.reverse();
  const pts = cells.map(i => ({ x: (i % cols + .5) * cell, y: (((i / cols) | 0) + .5) * cell }));

  // String-pull the cell path into a few straight segments.
  const out = [];
  let anchor = { x: sx, y: sy };
  for (let i = 0; i < pts.length; i++) {
    if (i === pts.length - 1 || segmentBlocked(anchor.x, anchor.y, pts[i + 1].x, pts[i + 1].y)) {
      out.push(pts[i]);
      anchor = pts[i];
    }
  }
  return out;
}

/* Lane waypoints let bots flow toward mid instead of beelining into cover. */
const LANE_PATHS = [
  [[300, 2640], [700, 2280], [1050, 1980], [1350, 1690], [1500, 1500], [1690, 1310], [2000, 1010], [2320, 690], [2700, 360]],
  [[360, 2380], [520, 1980], [820, 1680], [1180, 1520], [1500, 1500], [1820, 1480], [2180, 1320], [2480, 1020], [2640, 620]],
  [[760, 2600], [1120, 2220], [1400, 1900], [1500, 1500], [1600, 1100], [1880, 780], [2240, 400], [2640, 300]]
].map(points => ({
  blue: points,
  red: [...points].reverse()
}));

/* ============================================================
   MATCH STATE
   ============================================================ */

const state = {
  mode: 'classic', running: false, paused: false, ended: false, endScheduled: false, time: 0,
  heroes: [], bullets: [], grenades: [], effects: [], texts: [], traps: [], smokes: [], zones: [], feed: [],
  blueKills: 0, redKills: 0, scoreLimit: 20, timeLimit: 300,
  player: null, camera: { x: 1500, y: 1500 }, zoom: .72, shake: 0, flash: 0, hitMarker: 0,
  mouse: { x: 0, y: 0, worldX: 0, worldY: 0, active: false, down: false },
  keys: {}, joystick: { active: false, dx: 0, dy: 0, id: null }, fireHeld: false,
  lastFrame: 0, announceTimer: null, turretTick: 0,
  quality: 'high', settings: { shake: true, damage: true },
  stats: { kills: 0, deaths: 0, assists: 0, damage: 0, shots: 0, hits: 0 }
};

function resetMatchState(mode) {
  const cfg = MODE_CONFIG[mode];
  Object.assign(state, {
    mode, running: false, paused: false, ended: false, endScheduled: false, time: 0,
    heroes: [], bullets: [], grenades: [], effects: [], texts: [], traps: [], smokes: [], zones: [], feed: [],
    blueKills: 0, redKills: 0, scoreLimit: cfg.scoreLimit, timeLimit: cfg.timeLimit,
    player: null, camera: { x: 1500, y: 1500 }, zoom: .72, shake: 0, flash: 0, hitMarker: 0,
    damageDone: 0,
    stats: { kills: 0, deaths: 0, assists: 0, damage: 0, shots: 0, hits: 0 }
  });
  state.keys = {};
  state.joystick = { active: false, dx: 0, dy: 0, id: null };
  state.mouse.down = false;
  state.fireHeld = false;
  state.lastFrame = performance.now();
  if (ui.killFeed) ui.killFeed.innerHTML = '';
  if (ui.announce) ui.announce.classList.remove('show');
  if (ui.quickChat) ui.quickChat.innerHTML = '';
  $$('.modal').forEach(m => m.classList.add('hidden'));
}

const CALLSIGNS = ['NOVA', 'RAVEN', 'GHOST', 'IRIS', 'TITAN', 'ONYX', 'ECHO', 'SABLE', 'VOLT', 'MICA', 'JADE', 'RIFT'];

function buildTeams() {
  const teamSize = MODE_CONFIG[state.mode].teamSize;
  const pool = HEROES.filter(h => h.id !== selectedHero.id).sort(() => Math.random() - .5);
  const allies = pool.slice(0, teamSize - 1);
  const enemies = pool.slice(teamSize - 1, teamSize - 1 + teamSize);
  const names = CALLSIGNS.slice().sort(() => Math.random() - .5);
  const blue = [{ hero: selectedHero, isPlayer: true, name: 'VANGUARD' }];
  allies.forEach((h, i) => blue.push({ hero: h, isPlayer: false, name: names[i] }));
  const red = enemies.map((h, i) => ({ hero: h, isPlayer: false, name: names[i + teamSize] }));
  return { blue, red };
}

function setupMatch() {
  resetMatchState(selectedMode);
  const teams = buildTeams();
  teams.blue.forEach((slot, i) => state.heroes.push(makeHero(slot, 'blue', i)));
  teams.red.forEach((slot, i) => state.heroes.push(makeHero(slot, 'red', i)));
  state.player = state.heroes.find(h => h.isPlayer);
  state.camera.x = state.player.x;
  state.camera.y = state.player.y;
  state.zoom = computeZoom();
  state.running = true;
  state.paused = false;
  state.lastFrame = performance.now();
  showScreen(ui.game);
  ui.game.classList.remove('hidden');
  $('.score-label').textContent = MODE_CONFIG[state.mode].name;
  buildAbilityButtons();
  buildScoreboard();
  updateHUD(true);
  const cfg = MODE_CONFIG[state.mode];
  announce(state.mode === 'classic' ? `OPERATION LIVE — FIRST TO ${cfg.scoreLimit}` : `SKIRMISH LIVE — FIRST TO ${cfg.scoreLimit}`, 'blue', 2800);
  setTimeout(() => announce('ELIMINATE THE ENEMY SQUAD', '', 1800), 1100);
  if (innerWidth <= 700) setTimeout(() => toast('Drag to move · hold FIRE · tap skills'), 1900);
}

function makeHeroGun(def, isPlayer) {
  if (isPlayer) {
    const gun = GUN_BY_ID[loadout.gun] || GUNS[0];
    return computeGunStats(gun, loadout.attachments, def);
  }
  const gun = GUN_BY_ID[def.preferredGun] || GUNS[0];
  return computeGunStats(gun, defaultAttachmentsFor(gun.id), def);
}

function makeHero(slot, team, index) {
  let def = slot.hero;
  if (slot.isPlayer && selectedSkin > 0 && SKIN_TINTS[selectedSkin]) {
    def = { ...def, color: SKIN_TINTS[selectedSkin].color, accent: SKIN_TINTS[selectedSkin].accent };
  }
  const base = def.base;
  const spawn = BASES[team];
  const a = index * 1.1 + (team === 'blue' ? .4 : 3.5);
  const spawnR = 70 + index * 15;
  const gun = makeHeroGun(def, slot.isPlayer);
  const h = {
    id: uid(), kind: 'hero', def, heroId: def.id, name: slot.name, team, isPlayer: slot.isPlayer,
    x: clamp(spawn.x + Math.cos(a) * spawnR, 60, WORLD.w - 60),
    y: clamp(spawn.y + Math.sin(a) * spawnR, 60, WORLD.h - 60),
    r: 18, alive: true, facing: team === 'blue' ? -.7 : 2.4,
    hp: base.hp, maxHp: base.hp, armor: base.armor, speed: base.speed * (def.shooter.move || 1),
    gun, ammo: gun.mag, reloading: false, reloadTimer: 0, reloadTotal: 0,
    fireCd: 0, recoilHeat: 0, shots: 0, hits: 0,
    grenadeType: def.grenade, grenadeCharges: 2, grenadeCd: 0,
    cooldowns: [0, 0, 0, 0], shield: 0, shieldTimer: 0, spawnShield: 2,
    slowUntil: 0, slowFactor: 1, stunUntil: 0, rootUntil: 0,
    speedBuff: 1, speedBuffUntil: 0, asBuff: 1, asBuffUntil: 0,
    blindUntil: 0, lastDamaged: 0, damageDealt: 0, damageTaken: 0,
    kills: 0, deaths: 0, assists: 0, killsStreak: 0, respawnTimer: 0,
    contributors: new Map(), lastAttacker: null,
    isBot: !slot.isPlayer, aiTimer: 0, roamTarget: null, strafeDir: Math.random() < .5 ? -1 : 1,
    lane: (index + (team === 'red' ? 1 : 0)) % 3, wp: 0,
    path: null, pathGoal: null, pathTimer: 0, retreating: false,
    strafeTimer: rand(.5, 1.6), stuckTimer: 0, lastX: 0, lastY: 0,
    dmgTakenMult: def.shooter.dmgTaken || 1, healMult: def.shooter.heal || 1,
    abilityCdMult: def.shooter.ability || 1, abilityMult: 1,
    moving: false, lastShotAt: -10, reviveUsed: false
  };
  h.lastX = h.x; h.lastY = h.y;
  return h;
}

/* ============================================================
   GUN STATS
   ============================================================ */

function defaultAttachmentsFor(gunId) {
  const map = {
    ar: { optic: 'reflex', barrel: 'standard', mag: 'quick', grip: 'vertical', muzzle: 'comp' },
    smg: { optic: 'reflex', barrel: 'cqb', mag: 'extended', grip: 'laser', muzzle: 'comp' },
    shotgun: { optic: 'iron', barrel: 'long', mag: 'quick', grip: 'angled', muzzle: 'choke' },
    sniper: { optic: 'scope', barrel: 'long', mag: 'quick', grip: 'vertical', muzzle: 'brake' },
    lmg: { optic: 'holo', barrel: 'heavy', mag: 'drum', grip: 'vertical', muzzle: 'brake' },
    pistol: { optic: 'iron', barrel: 'standard', mag: 'quick', grip: 'laser', muzzle: 'suppressor' }
  };
  return { ...(map[gunId] || DEFAULT_LOADOUT.attachments) };
}

function attachmentOption(slot, id) {
  const s = ATTACH_SLOTS.find(x => x.id === slot);
  return s ? s.options.find(o => o.id === id) || s.options[0] : null;
}

function computeGunStats(gun, attachments, def) {
  const mods = { damage: 0, rpm: 0, spread: 0, range: 0, mag: 0, reload: 0, handling: 0, mobility: 0 };
  ATTACH_SLOTS.forEach(slot => {
    const opt = attachmentOption(slot.id, attachments?.[slot.id]);
    if (!opt) return;
    Object.entries(opt.mods).forEach(([k, v]) => { if (mods[k] !== undefined) mods[k] += v; });
  });
  const shooter = def?.shooter || {};
  const damage = gun.damage * (1 + mods.damage) * (shooter.damage || 1);
  const rpm = gun.rpm * (1 + mods.rpm) * (shooter.fireRate || 1);
  const spread = Math.max(.08, gun.spread * (1 + mods.spread) * (shooter.spread || 1));
  const range = gun.range * (1 + mods.range);
  const mag = Math.max(1, Math.round(gun.mag * (1 + mods.mag)));
  const reload = Math.max(.5, gun.reload * (1 + mods.reload) * (shooter.reload || 1));
  const handling = Math.max(1, gun.handling + mods.handling);
  const mobility = Math.max(.7, gun.mobility + mods.mobility + ((shooter.move || 1) - 1) * .5);
  const pellets = gun.pellets;
  const dps = damage * pellets * rpm / 60;
  const accuracy = clamp(100 - spread * 9.2, 12, 99);
  const control = clamp(handling * 10, 15, 99);
  const mobilityScore = clamp(mobility * 82, 40, 99);
  return {
    ...gun, damage, rpm, spread, range, mag, reload, handling, mobility, pellets, dps, accuracy, control, mobilityScore,
    attachments: { ...attachments }
  };
}

/* ============================================================
   DAMAGE / KILL / SCORE
   ============================================================ */

function allEntities() { return state.heroes; }
function aliveOf(team) { return state.heroes.filter(h => h.alive && h.team === team); }
function enemiesOf(team) { return state.heroes.filter(h => h.alive && h.team !== team); }
function findNearestEnemy(source, range, filterFn = null) {
  let best = null, bd = range;
  for (const e of enemiesOf(source.team)) {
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

function dealDamage(source, target, amount, opts = {}) {
  if (!target || !target.alive) return 0;
  if (!Number.isFinite(amount) || amount <= 0) return 0;
  if (!Number.isFinite(target.hp)) target.hp = target.maxHp;
  const owner = source?.kind === 'hero' ? source : source?.owner;
  const resist = opts.trueDamage ? 0 : (target.armor || 0);
  let dmg = amount * (100 / (100 + resist)) * (target.dmgTakenMult || 1);
  if (target.shield > 0) {
    const absorbed = Math.min(target.shield, dmg);
    target.shield -= absorbed;
    dmg -= absorbed;
    if (absorbed > 0) addText(target.x + rand(-8, 8), target.y - 45, `-${Math.round(absorbed)}`, '#b8e4ff', 10);
  }
  const applied = Math.min(dmg, Math.max(0, target.hp));
  target.hp -= dmg;
  target.lastDamaged = state.time;
  target.hitFlash = .14;
  target.damageTaken = (target.damageTaken || 0) + applied;
  if (owner) {
    owner.damageDealt = (owner.damageDealt || 0) + applied;
    if (target.kind === 'hero') target.contributors.set(owner.id, state.time);
  }
  if (state.settings.damage) addText(target.x + rand(-7, 7), target.y - 38, `${Math.round(dmg)}`, opts.magic ? '#c9b1ff' : '#f4f6ee', 11);
  if (opts.slow) { target.slowUntil = Math.max(target.slowUntil || 0, state.time + opts.slowDur); target.slowFactor = 1 - opts.slow; }
  if (opts.stun) target.stunUntil = Math.max(target.stunUntil || 0, state.time + opts.stun);
  if (opts.root) target.rootUntil = Math.max(target.rootUntil || 0, state.time + opts.root);
  if (target.kind === 'hero') target.lastAttacker = owner || source;
  if (target.hp <= 0) killEntity(target, owner || source);
  return dmg;
}

function healHero(hero, amount, source) {
  if (!hero || !hero.alive) return;
  const mult = source?.healMult || 1;
  const before = hero.hp;
  hero.hp = Math.min(hero.maxHp, hero.hp + amount * mult);
  if (hero.hp > before) addText(hero.x, hero.y - 50, `+${Math.round(hero.hp - before)}`, '#7dffb2', 12);
}

function shieldHero(hero, amount) {
  if (!hero || !hero.alive) return;
  hero.shield = Math.max(hero.shield || 0, amount);
  hero.shieldTimer = 4;
  addEffect({ kind: 'shield', x: hero.x, y: hero.y, r: 40, color: '#b9e7ff', life: .7 });
}

function addText(x, y, text, color = '#fff', size = 12) {
  if (!state.settings.damage && /^\d/.test(text)) return;
  state.texts.push({ x, y, text, color, size, life: .9, maxLife: .9, vy: -42 });
}

function addEffect(opts) {
  state.effects.push({ life: opts.life || .5, maxLife: opts.life || .5, ...opts });
}

function addFeed(text, team, icon) {
  state.feed.unshift({ text, team, icon });
  state.feed = state.feed.slice(0, 5);
  if (ui.killFeed) ui.killFeed.innerHTML = state.feed.map(f => `<div class="feed-item ${f.team}"><span class="feed-icon">${f.icon}</span><b>${f.text}</b></div>`).join('');
}

function addKillFeed(killer, victim) {
  addFeed(`${killer.name}  ⌖  ${victim.name}`, killer.team, '✹');
}

function killEntity(target, source) {
  if (!target || !target.alive) return;
  const owner = source?.kind === 'hero' ? source : source?.owner;
  target.alive = false;
  target.hp = 0;
  target.deaths++;
  target.killsStreak = 0;
  target.respawnTimer = MODE_CONFIG[state.mode].respawn;
  target.shield = 0;
  target.reloading = false;
  target.fireCd = 0;
  target.blindUntil = 0;
  target.stunUntil = 0;
  addEffect({ kind: 'death', x: target.x, y: target.y, r: 64, color: target.def.color, life: 1 });
  if (target.isPlayer) {
    state.stats.deaths++;
    announce('OPERATOR DOWN', 'kill', 1700);
    Audio.play('death');
  }
  if (!owner || owner.team === target.team) return;
  owner.kills++;
  owner.killsStreak = (owner.killsStreak || 0) + 1;
  if (target.team === 'blue') state.redKills++; else state.blueKills++;
  target.contributors.forEach((t, id) => {
    if (state.time - t > 8) return;
    const ally = state.heroes.find(h => h.id === id);
    if (ally && ally !== owner && ally.team === owner.team && ally.alive) {
      ally.assists++;
      if (ally.isPlayer) state.stats.assists++;
    }
  });
  addKillFeed(owner, target);
  if (state.blueKills + state.redKills === 1) announce('FIRST BLOOD', 'kill', 1600);
  if (owner.killsStreak === 3) announce(`${owner.name} — KILLING SPREE`, owner.team, 1500);
  if (owner.killsStreak === 5) announce(`${owner.name} — UNSTOPPABLE`, owner.team, 1800);
  if (owner.isPlayer) {
    state.stats.kills++;
    announce(owner.killsStreak >= 3 ? `${owner.killsStreak} KILL STREAK` : `ELIMINATED ${target.name}`, 'blue', 1100);
    Audio.play('kill');
    state.hitMarker = .22;
  }
  checkMatchEnd();
}

function checkMatchEnd() {
  if (state.ended || state.endScheduled) return;
  const cfg = MODE_CONFIG[state.mode];
  const reached = state.blueKills >= cfg.scoreLimit || state.redKills >= cfg.scoreLimit;
  const timedOut = state.time >= cfg.timeLimit;
  if (!reached && !timedOut) return;
  state.endScheduled = true;
  const team = state.player.team;
  const myScore = team === 'blue' ? state.blueKills : state.redKills;
  const theirScore = team === 'blue' ? state.redKills : state.blueKills;
  const victory = myScore >= theirScore;
  setTimeout(() => endGame(victory), 1200);
}

/* ============================================================
   SHOOTING / RELOADING / GRENADES
   ============================================================ */

function getGun(hero) { return hero.gun; }

function reloadWeapon(hero, manual = false) {
  if (!hero || !hero.alive || hero.reloading) return;
  if (hero.ammo >= hero.gun.mag) { if (manual && hero.isPlayer) toast('Magazine full'); return; }
  let time = hero.gun.reload;
  if (hero.heroId === 'kael' && hero.hp / hero.maxHp < .35) time *= .8;
  hero.reloading = true;
  hero.reloadTimer = time;
  hero.reloadTotal = time;
  Audio.play('reload');
}

function finishReload(hero) {
  hero.reloading = false;
  hero.ammo = hero.gun.mag;
  hero.reloadTimer = 0;
  if (hero.isPlayer) Audio.play('reloadDone');
}

function shoot(hero, aim, opts = {}) {
  if (!hero || !hero.alive || state.ended) return;
  if (hero.reloading || hero.stunUntil > state.time) return;
  if (hero.ammo <= 0) { reloadWeapon(hero); return; }
  if (hero.fireCd > 0) return;
  const gun = hero.gun;
  const fireRateBonus = hero.asBuffUntil > state.time ? hero.asBuff : 1;
  hero.fireCd = 60 / Math.max(20, gun.rpm * fireRateBonus);
  hero.ammo--;
  hero.shots += gun.pellets;
  hero.lastShotAt = state.time;
  if (hero.isPlayer) state.stats.shots += gun.pellets;
  const baseAngle = Math.atan2(aim.y - hero.y, aim.x - hero.x);
  hero.facing = baseAngle;
  const movePenalty = hero.moving ? 1.32 : 1;
  const blindPenalty = hero.blindUntil > state.time ? 2.3 : 1;
  const spread = gun.spread * DEG * (1 + hero.recoilHeat * .38) * movePenalty * blindPenalty * (opts.extraSpread || 1);
  hero.recoilHeat = Math.min(1.9, hero.recoilHeat + Math.max(.08, (1 - gun.control / 110) * .26));
  const muzzleX = hero.x + Math.cos(baseAngle) * 30;
  const muzzleY = hero.y + Math.sin(baseAngle) * 30;
  addEffect({ kind: 'muzzle', x: muzzleX, y: muzzleY, r: 14 + gun.pellets, color: gun.color, life: .08, angle: baseAngle });
  addEffect({ kind: 'shell', x: muzzleX, y: muzzleY, vx: Math.cos(baseAngle + 1.8) * rand(30, 70), vy: Math.sin(baseAngle + 1.8) * rand(30, 70), color: '#e9bd67', life: .4 });
  for (let p = 0; p < gun.pellets; p++) {
    const a = baseAngle + rand(-spread / 2, spread / 2);
    const speed = gun.speed * rand(.96, 1.04);
    state.bullets.push({
      id: uid(), kind: 'bullet', x: muzzleX, y: muzzleY,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, speed,
      traveled: 0, range: gun.range * rand(.93, 1.05),
      team: hero.team, owner: hero, damage: gun.damage,
      color: gun.color, radius: gun.pellets > 1 ? 2 : 2.5, life: 2
    });
  }
  Audio.gunshot(gun.class);
  if (hero.isPlayer && state.settings.shake) state.shake = Math.min(3.5, state.shake + (gun.class === 'BOLT-ACTION SNIPER' ? 3 : .7));
  if (hero.isPlayer) state.hitMarker = Math.max(0, state.hitMarker - .02);
  if (hero.ammo <= 0) reloadWeapon(hero);
}

function getAimPoint(hero, ability) {
  if (hero.isPlayer && state.mouse.active && innerWidth > 700) {
    const d = Math.hypot(state.mouse.worldX - hero.x, state.mouse.worldY - hero.y);
    const max = ability.range || 300;
    if (d > max) return { x: hero.x + (state.mouse.worldX - hero.x) / d * max, y: hero.y + (state.mouse.worldY - hero.y) / d * max };
    return { x: state.mouse.worldX, y: state.mouse.worldY };
  }
  const t = findNearestEnemy(hero, (ability.range || 400) + 100);
  if (t) return { x: t.x, y: t.y };
  return { x: hero.x + Math.cos(hero.facing) * (ability.range || 300), y: hero.y + Math.sin(hero.facing) * (ability.range || 300) };
}

function playerGrenade() {
  const p = state.player;
  if (!p || !p.alive || state.paused || state.ended) return;
  const aim = getAimPoint(p, { range: 580 });
  throwGrenade(p, aim);
}

function throwGrenade(hero, aim) {
  if (!hero || !hero.alive || hero.stunUntil > state.time) return;
  if (hero.grenadeCharges <= 0) { if (hero.isPlayer) toast('No grenades left'); return; }
  if (hero.grenadeCd > state.time) return;
  const type = GRENADES[hero.grenadeType] || GRENADES.frag;
  const dx = aim.x - hero.x, dy = aim.y - hero.y;
  const d = Math.hypot(dx, dy) || 1;
  const range = clamp(d, 110, 580);
  const tx = clamp(hero.x + dx / d * range, 60, WORLD.w - 60);
  const ty = clamp(hero.y + dy / d * range, 60, WORLD.h - 60);
  hero.grenadeCharges--;
  hero.grenadeCd = state.time + .8;
  state.grenades.push({
    id: uid(), x: hero.x, y: hero.y, startX: hero.x, startY: hero.y,
    targetX: tx, targetY: ty, t: 0, duration: clamp(range / 620, .45, 1.05),
    type: type.id, owner: hero, team: hero.team
  });
  addEffect({ kind: 'target', x: tx, y: ty, r: type.radius, color: type.color, life: .85 });
  Audio.play('grenade');
}

function detonateGrenade(g) {
  const type = GRENADES[g.type] || GRENADES.frag;
  const owner = g.owner;
  if (type.id === 'frag') {
    areaDamage(owner, g.targetX, g.targetY, type.radius, type.damage, { explosive: true });
    addEffect({ kind: 'burst', x: g.targetX, y: g.targetY, r: type.radius, color: type.color, life: .5 });
    addEffect({ kind: 'ring', x: g.targetX, y: g.targetY, r: type.radius, color: type.color, life: .65, width: 9 });
    if (state.settings.shake && owner?.isPlayer) state.shake = 9;
  } else if (type.id === 'flash') {
    areaDamage(owner, g.targetX, g.targetY, type.radius, type.damage, { trueDamage: true });
    addEffect({ kind: 'flash', x: g.targetX, y: g.targetY, r: type.radius, color: type.color, life: .6 });
    enemiesOf(g.team).forEach(h => {
      if (Math.hypot(h.x - g.targetX, h.y - g.targetY) < type.radius) {
        h.blindUntil = Math.max(h.blindUntil, state.time + type.blind);
        if (h.isPlayer) state.flash = 1;
      }
    });
    if (state.settings.shake && owner?.isPlayer) state.shake = 5;
  } else if (type.id === 'smoke') {
    state.smokes.push({ x: g.targetX, y: g.targetY, r: type.radius, life: type.duration, maxLife: type.duration, color: type.color, id: uid() });
    addEffect({ kind: 'burst', x: g.targetX, y: g.targetY, r: type.radius * .8, color: type.color, life: .7 });
  } else if (type.id === 'fire') {
    state.zones.push({ x: g.targetX, y: g.targetY, r: type.radius, life: type.duration, maxLife: type.duration, owner, team: g.team, tick: 0, damage: type.damage, color: type.color });
    addEffect({ kind: 'burst', x: g.targetX, y: g.targetY, r: type.radius, color: type.color, life: .45 });
  }
  Audio.play('explosion');
}

function updateGrenades(dt) {
  for (const g of state.grenades) {
    g.t += dt / g.duration;
    const t = Math.min(1, g.t);
    g.x = lerp(g.startX, g.targetX, t);
    g.y = lerp(g.startY, g.targetY, t);
  }
  const detonate = state.grenades.filter(g => g.t >= 1);
  state.grenades = state.grenades.filter(g => g.t < 1);
  detonate.forEach(detonateGrenade);
}

function updateHazards(dt) {
  for (const s of state.smokes) s.life -= dt;
  state.smokes = state.smokes.filter(s => s.life > 0);
  for (const z of state.zones) {
    z.life -= dt;
    z.tick -= dt;
    if (z.tick <= 0) {
      z.tick = .45;
      areaDamage(z.owner, z.x, z.y, z.r, z.damage, { magic: true, trueDamage: false });
      addEffect({ kind: 'fire', x: z.x + rand(-z.r * .4, z.r * .4), y: z.y + rand(-z.r * .4, z.r * .4), r: rand(8, 22), color: z.color, life: .35 });
    }
  }
  state.zones = state.zones.filter(z => z.life > 0);
}

function updateBullets(dt) {
  for (const b of state.bullets) {
    b.life -= dt;
    const x1 = b.x, y1 = b.y;
    const x2 = b.x + b.vx * dt, y2 = b.y + b.vy * dt;
    b.x = x2; b.y = y2;
    const speed = Number.isFinite(b.speed) ? b.speed : Math.hypot(b.vx, b.vy);
    b.traveled += speed * dt;
    if (b.traveled > (b.range || 1e9)) { b.life = 0; continue; }
    const wallT = segmentCoverT(x1, y1, x2, y2);
    let hit = null, hitT = 1;
    for (const e of enemiesOf(b.team)) {
      const t = closestT(e.x, e.y, x1, y1, x2, y2);
      if (t <= 0 || t >= hitT) continue;
      const px = lerp(x1, x2, t), py = lerp(y1, y2, t);
      if ((e.x - px) ** 2 + (e.y - py) ** 2 <= (e.r + b.radius) ** 2) { hit = e; hitT = t; }
    }
    if (hit && hitT <= wallT) {
      const falloff = 1 - .32 * clamp(b.traveled / (b.range || 1), 0, 1);
      dealDamage(b.owner, hit, b.damage * falloff, { basic: true });
      addEffect({ kind: 'hit', x: hit.x, y: hit.y, r: 14, color: b.color, life: .18 });
      if (b.owner && !b.skillshot) b.owner.hits = (b.owner.hits || 0) + 1;
      if (b.owner?.isPlayer) {
        if (!b.skillshot) state.stats.hits++;
        state.hitMarker = .14;
        Audio.play('hit');
      }
      b.life = 0;
      continue;
    }
    if (wallT < .999) {
      const px = lerp(x1, x2, wallT), py = lerp(y1, y2, wallT);
      addEffect({ kind: 'spark', x: px, y: py, r: 9, color: b.color, life: .16 });
      b.life = 0;
    }
  }
  state.bullets = state.bullets.filter(b => b.life > 0);
}

/* ============================================================
   ABILITIES
   ============================================================ */

function abilityPower(hero, a) {
  return (a.damage || 0) * (hero.abilityMult || 1);
}

function areaDamage(owner, x, y, radius, amount, opts = {}) {
  let hits = 0;
  enemiesOf(owner.team).forEach(t => {
    const d = Math.hypot(t.x - x, t.y - y) - (t.r || 0) * .5;
    if (d <= radius) { dealDamage(owner, t, amount, opts); hits++; }
  });
  return hits;
}

function castAbility(hero, index, aim) {
  const a = hero.def.abilities[index];
  if (!a || !hero.alive || state.ended) return;
  if (hero.cooldowns[index] > 0 || hero.stunUntil > state.time) return;
  hero.cooldowns[index] = a.cd * (hero.abilityCdMult || 1);
  const dx = aim.x - hero.x, dy = aim.y - hero.y;
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const angle = Math.atan2(dy, dx);
  hero.facing = angle;
  const power = abilityPower(hero, a);
  const color = a.color || hero.def.color;
  Audio.play(index === 3 ? 'ultimate' : 'ability');
  if (index === 3 && state.settings.shake) state.shake = 6;

  switch (a.kind) {
    case 'cone': {
      const range = a.range || 300;
      addEffect({ kind: 'cone', x: hero.x, y: hero.y, r: range, angle, spread: a.angle, color, life: .38 });
      enemiesOf(hero.team).forEach(t => {
        const d = Math.hypot(t.x - hero.x, t.y - hero.y);
        if (d > range + (t.r || 0)) return;
        let da = Math.atan2(t.y - hero.y, t.x - hero.x) - angle;
        da = Math.atan2(Math.sin(da), Math.cos(da));
        if (Math.abs(da) < (a.angle || 1.2) / 2) dealDamage(hero, t, power, {});
      });
      break;
    }
    case 'selfAoe': {
      addEffect({ kind: 'ring', x: hero.x, y: hero.y, r: a.radius, color, life: .55, width: 8 });
      addEffect({ kind: 'burst', x: hero.x, y: hero.y, r: a.radius * .8, color, life: .4 });
      areaDamage(hero, hero.x, hero.y, a.radius, power, { slow: a.slow, slowDur: a.slowDur, stun: a.stun });
      if (state.settings.shake && hero.isPlayer) state.shake = 5;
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
      addEffect({ kind: 'beam', x: hero.x, y: hero.y, x2: hero.x + ux * a.range, y2: hero.y + uy * a.range, width: a.width, color, life: .45 });
      enemiesOf(hero.team).forEach(t => {
        const d = pointSegDist(t.x, t.y, hero.x, hero.y, hero.x + ux * a.range, hero.y + uy * a.range);
        if (d < (a.width || 70) / 2 + (t.r || 0)) dealDamage(hero, t, power, { slow: a.slow, slowDur: a.slowDur });
      });
      break;
    }
    case 'projectile': {
      spawnProjectile(hero, {
        x: hero.x, y: hero.y, vx: ux * a.speed, vy: uy * a.speed,
        range: a.range, radius: a.radius || 16, damage: power, color,
        pierce: !!a.pierce, slow: a.slow, slowDur: a.slowDur, stun: a.stun, splash: a.splash
      });
      break;
    }
    case 'dash': {
      const dashLen = Math.min(len, a.range);
      const startX = hero.x, startY = hero.y;
      let endX = clamp(hero.x + ux * dashLen, 60, WORLD.w - 60);
      let endY = clamp(hero.y + uy * dashLen, 60, WORLD.h - 60);
      const safe = safePoint(endX, endY, hero.r);
      endX = safe.x; endY = safe.y;
      addEffect({ kind: 'dash', x: startX, y: startY, x2: endX, y2: endY, color, life: .3, width: 22 });
      enemiesOf(hero.team).forEach(t => {
        if (pointSegDist(t.x, t.y, startX, startY, endX, endY) < 44 + (t.r || 0)) {
          dealDamage(hero, t, power, { stun: a.stun, slow: a.slow, slowDur: a.slowDur });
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
      let endX = clamp(hero.x + ux * dashLen * dir, 60, WORLD.w - 60);
      let endY = clamp(hero.y + uy * dashLen * dir, 60, WORLD.h - 60);
      const safe = safePoint(endX, endY, hero.r);
      endX = safe.x; endY = safe.y;
      addEffect({ kind: 'blink', x: hero.x, y: hero.y, x2: endX, y2: endY, color, life: .4 });
      hero.x = endX; hero.y = endY;
      if (a.shield) shieldHero(hero, a.shield);
      if (a.damage) areaDamage(hero, endX, endY, 70, power * .7, {});
      if (a.buffAs) { hero.asBuff = a.buffAs; hero.asBuffUntil = state.time + (a.duration || 3); }
      break;
    }
    case 'leap': {
      let x = clamp(hero.x + ux * Math.min(len, a.range), 60, WORLD.w - 60);
      let y = clamp(hero.y + uy * Math.min(len, a.range), 60, WORLD.h - 60);
      const safe = safePoint(x, y, hero.r);
      x = safe.x; y = safe.y;
      addEffect({ kind: 'blink', x: hero.x, y: hero.y, x2: x, y2: y, color, life: .35 });
      hero.x = x; hero.y = y;
      addEffect({ kind: 'ring', x, y, r: a.radius, color, life: .5, width: 7 });
      addEffect({ kind: 'burst', x, y, r: a.radius, color, life: .4 });
      areaDamage(hero, x, y, a.radius, power, { stun: a.stun });
      if (state.settings.shake && hero.isPlayer) state.shake = 6;
      break;
    }
    case 'buff': {
      if (a.shield) shieldHero(hero, a.shield + hero.maxHp * .03);
      if (a.speed) { hero.speedBuff = a.speed; hero.speedBuffUntil = state.time + (a.duration || 3); }
      if (a.buffAs) { hero.asBuff = a.buffAs; hero.asBuffUntil = state.time + (a.duration || 4); }
      addEffect({ kind: 'buff', x: hero.x, y: hero.y, r: 58, color, life: .8 });
      break;
    }
    case 'healBurst': {
      healHero(hero, a.heal, hero);
      const ally = findNearestAlly(hero, a.range, false);
      if (ally) healHero(ally, a.heal * .8, hero);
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
      const targets = enemiesOf(hero.team).filter(e => Math.hypot(e.x - hero.x, e.y - hero.y) <= a.range);
      targets.sort((a1, b1) => a1.hp - b1.hp);
      const target = targets[0];
      if (target) {
        const safe = safePoint(target.x - 34 * Math.sign(target.x - hero.x || 1), target.y, hero.r);
        addEffect({ kind: 'blink', x: hero.x, y: hero.y, x2: safe.x, y2: safe.y, color, life: .25 });
        hero.x = safe.x; hero.y = safe.y;
        hero.facing = angleTo(hero, target);
        const dmg = power + (target.maxHp - target.hp) * (a.executeBonus || 0);
        addEffect({ kind: 'slash', x: target.x, y: target.y, r: 65, angle: hero.facing, color, life: .4 });
        dealDamage(hero, target, dmg, {});
      } else if (hero.isPlayer) toast('No enemy in range');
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

function pointSegDist(px, py, ax, ay, bx, by) {
  const dx = bx - ax, dy = by - ay;
  const t = clamp(((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

function spawnProjectile(owner, opts) {
  state.bullets.push({
    id: uid(), kind: 'skillshot', x: opts.x, y: opts.y, vx: opts.vx, vy: opts.vy,
    speed: opts.speed || Math.hypot(opts.vx, opts.vy),
    radius: opts.radius, range: opts.range, traveled: 0, team: owner.team, owner,
    damage: opts.damage, color: opts.color, pierce: opts.pierce, hit: new Set(),
    slow: opts.slow, slowDur: opts.slowDur, stun: opts.stun, splash: opts.splash,
    magic: opts.magic, life: 3, skillshot: true
  });
}

/* ============================================================
   MOVEMENT / PLAYER / BOTS
   ============================================================ */

function moveHero(hero, dx, dy, dt, speedMult = 1) {
  if (!hero.alive) return 0;
  if (hero.stunUntil > state.time || hero.rootUntil > state.time) { hero.moving = false; return 0; }
  const len = Math.hypot(dx, dy);
  hero.moving = len > .01;
  if (len < .01) return 0;
  let speed = hero.speed * speedMult;
  if (hero.slowUntil > state.time) speed *= hero.slowFactor || .6;
  if (hero.speedBuffUntil > state.time) speed *= hero.speedBuff || 1;
  const nx = dx / len, ny = dy / len;
  const startX = hero.x, startY = hero.y;
  const sx = nx * speed * dt, sy = ny * speed * dt;
  if (!blockedAt(hero.x + sx, hero.y, hero.r)) hero.x = clamp(hero.x + sx, 40, WORLD.w - 40);
  if (!blockedAt(hero.x, hero.y + sy, hero.r)) hero.y = clamp(hero.y + sy, 40, WORLD.h - 40);
  hero.facing = Math.atan2(dy, dx);
  return Math.hypot(hero.x - startX, hero.y - startY);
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
  if (Math.hypot(dx, dy) > .08) moveHero(p, dx, dy, dt);

  const desktop = innerWidth > 700 && state.mouse.active;
  if (desktop) {
    p.facing = Math.atan2(state.mouse.worldY - p.y, state.mouse.worldX - p.x);
  } else if (state.fireHeld) {
    const t = findNearestEnemy(p, p.gun.range * .95, e => !segmentBlocked(p.x, p.y, e.x, e.y));
    if (t) p.facing = Math.atan2(t.y - p.y, t.x - p.x);
  } else if (Math.hypot(dx, dy) > .08) {
    p.facing = Math.atan2(dy, dx);
  }

  const wantsFire = state.mouse.down || state.keys[' '] || state.fireHeld;
  if (wantsFire) {
    let aim = { x: p.x + Math.cos(p.facing) * 400, y: p.y + Math.sin(p.facing) * 400 };
    if (desktop) aim = { x: state.mouse.worldX, y: state.mouse.worldY };
    else {
      const t = findNearestEnemy(p, p.gun.range * .95, e => !segmentBlocked(p.x, p.y, e.x, e.y));
      if (t) aim = { x: t.x, y: t.y };
    }
    shoot(p, aim);
  }
  if (p.reloading) p.recoilHeat = Math.max(0, p.recoilHeat - dt * 1.4);
}

function nearestTargetWithLOS(hero, maxRange = 1050) {
  let best = null, bd = maxRange;
  for (const e of enemiesOf(hero.team)) {
    const d = Math.hypot(e.x - hero.x, e.y - hero.y);
    if (d > bd) continue;
    if (segmentBlocked(hero.x, hero.y, e.x, e.y)) continue;
    bd = d; best = e;
  }
  return best;
}

function randomOpenPoint(minX = 500, maxX = 2500, minY = 500, maxY = 2500) {
  for (let i = 0; i < 30; i++) {
    const x = rand(minX, maxX), y = rand(minY, maxY);
    if (!blockedAt(x, y, 26)) return { x, y };
  }
  return { x: 1500, y: 1500 };
}

/* Move a bot toward a goal using grid pathfinding, with a stable side-slide when wedged. */
function advanceToGoal(hero, goal, dt, speedMult) {
  hero.pathTimer -= dt;
  const goalMoved = !hero.pathGoal || Math.hypot(hero.pathGoal.x - goal.x, hero.pathGoal.y - goal.y) > 90;
  if (!hero.path || !hero.path.length || goalMoved || hero.pathTimer <= 0) {
    hero.path = findPath(hero.x, hero.y, goal.x, goal.y);
    hero.pathGoal = { x: goal.x, y: goal.y };
    hero.pathTimer = 1;
  }
  if (hero.path) {
    while (hero.path.length > 1 && Math.hypot(hero.path[0].x - hero.x, hero.path[0].y - hero.y) < 26) hero.path.shift();
    if (hero.path.length === 1 && Math.hypot(hero.path[0].x - hero.x, hero.path[0].y - hero.y) < 26) hero.path = null;
  }

  const node = hero.path && hero.path.length ? hero.path[0] : goal;
  const ang = angleTo(hero, node);
  const x0 = hero.x, y0 = hero.y;
  moveHero(hero, Math.cos(ang), Math.sin(ang), dt, speedMult);
  const moved = Math.hypot(hero.x - x0, hero.y - y0);

  if (moved < .3) {
    hero.stuckTimer = (hero.stuckTimer || 0) + dt;
    // Commit to one side for a full second rather than flipping every frame.
    if (!hero.nudgeSide) hero.nudgeSide = hero.strafeDir || (Math.random() < .5 ? -1 : 1);
    const alt = ang + hero.nudgeSide * Math.PI / 2;
    moveHero(hero, Math.cos(alt) * .55 + Math.cos(ang) * .45,
      Math.sin(alt) * .55 + Math.sin(ang) * .45, dt, speedMult);
    if (hero.stuckTimer > 1) {
      hero.nudgeSide *= -1;
      hero.stuckTimer = 0;
      hero.path = null;
      hero.pathTimer = 0;
    }
  } else {
    hero.stuckTimer = 0;
  }
  return ang;
}

function chooseBotAbility(hero, target) {
  const opts = [];
  hero.def.abilities.forEach((a, i) => {
    if (hero.cooldowns[i] > 0) return;
    const d = Math.hypot(target.x - hero.x, target.y - hero.y);
    if (a.kind === 'execute' && d > a.range) return;
    if (a.kind === 'healBurst' || a.kind === 'allyShield' || a.kind === 'sanctuary') return;
    if (d <= (a.range || a.radius || 300) + 120) opts.push(i);
  });
  if (!opts.length) return -1;
  const ult = opts.find(i => i === 3);
  if (ult !== undefined && Math.random() < .35) return ult;
  return pick(opts);
}

function botUpdate(hero, dt) {
  if (!hero.alive) return;
  const base = BASES[hero.team];
  const hpRatio = hero.hp / hero.maxHp;

  if (hero.reloading) {
    if (hero.ammo < hero.gun.mag * .5) return;
  }

  // Base healing.
  if (Math.hypot(hero.x - base.x, hero.y - base.y) < 330 && hpRatio < .98) {
    hero.hp = Math.min(hero.maxHp, hero.hp + hero.maxHp * .09 * dt);
  }

  const target = nearestTargetWithLOS(hero, 1150);
  if (!target) {
    if (hero.ammo < hero.gun.mag && !hero.reloading) reloadWeapon(hero);
    const distBase = Math.hypot(hero.x - base.x, hero.y - base.y);
    // Hysteresis: commit to a retreat until healed or back at base, so the bot
    // cannot flip between "retreat" and "advance" on a single threshold.
    if (hero.retreating) {
      if (hpRatio > .8 || distBase < 260) hero.retreating = false;
    } else if (hpRatio < .5) {
      hero.retreating = true;
    }
    if (hero.retreating) {
      hero.facing = advanceToGoal(hero, base, dt, 1.08);
      return;
    }
    // Advance along the assigned lane, or hunt a nearby enemy through cover.
    const chase = findNearestEnemy(hero, 3200);
    const lanePath = LANE_PATHS[hero.lane][hero.team];
    const atLaneEnd = hero.wp >= lanePath.length - 1;
    let goal;
    if (chase && (Math.hypot(chase.x - hero.x, chase.y - hero.y) < 900 || atLaneEnd)) {
      goal = { x: chase.x, y: chase.y };
    } else {
      hero.wp = Math.min(hero.wp, lanePath.length - 1);
      goal = { x: lanePath[hero.wp][0], y: lanePath[hero.wp][1] };
      if (Math.hypot(goal.x - hero.x, goal.y - hero.y) < 90 && hero.wp < lanePath.length - 1) {
        hero.wp++;
        goal = { x: lanePath[hero.wp][0], y: lanePath[hero.wp][1] };
      }
    }
    const ang = advanceToGoal(hero, goal, dt, 1.05);
    hero.facing = chase ? angleTo(hero, chase) : ang;
    return;
  }

  const d = Math.hypot(target.x - hero.x, target.y - hero.y);
  const preferred = hero.gun.class === 'BOLT-ACTION SNIPER' ? 700
    : hero.gun.class === 'LIGHT MACHINE GUN' ? 520
      : hero.gun.class === 'COMBAT SHOTGUN' ? 190
        : hero.gun.class === 'SUBMACHINE GUN' ? 310
          : hero.gun.class === 'TACTICAL PISTOL' ? 360 : 470;

  hero.strafeTimer -= dt;
  if (hero.strafeTimer <= 0) { hero.strafeDir *= -1; hero.strafeTimer = rand(.6, 1.7); }
  let mx = 0, my = 0;
  const toward = Math.atan2(target.y - hero.y, target.x - hero.x);
  if (hpRatio < .28 && d < 760) {
    mx = Math.cos(toward + Math.PI) * 1.1;
    my = Math.sin(toward + Math.PI) * 1.1;
  } else if (d > preferred * 1.12) {
    mx += Math.cos(toward); my += Math.sin(toward);
  } else if (d < preferred * .72) {
    mx -= Math.cos(toward) * .9; my -= Math.sin(toward) * .9;
  }
  mx += Math.cos(toward + Math.PI / 2) * hero.strafeDir * .8;
  my += Math.sin(toward + Math.PI / 2) * hero.strafeDir * .8;
  // Soft separation from allies.
  for (const ally of state.heroes) {
    if (ally === hero || !ally.alive || ally.team !== hero.team) continue;
    const ad = Math.hypot(ally.x - hero.x, ally.y - hero.y);
    if (ad < 70 && ad > 1) { mx -= (ally.x - hero.x) / ad * .5; my -= (ally.y - hero.y) / ad * .5; }
  }
  moveHero(hero, mx, my, dt, 1);
  hero.facing = toward;

  if (!hero.reloading && hero.ammo <= 0) reloadWeapon(hero);
  const los = !segmentBlocked(hero.x, hero.y, target.x, target.y);
  if (los && d <= hero.gun.range * 1.02 && hero.ammo > 0) {
    const err = (8 + d * .012) * (1 + (10 - hero.gun.control / 10) * .08) * (hero.blindUntil > state.time ? 3.2 : 1);
    const aim = { x: target.x + rand(-err, err), y: target.y + rand(-err, err) };
    shoot(hero, aim, { ai: true });
  }

  // Support priorities.
  if (hero.def.role === 'Support') {
    const ally = state.heroes.filter(h => h.alive && h.team === hero.team && h !== hero && h.hp / h.maxHp < .6)
      .sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp)[0];
    if (ally) {
      if (hero.cooldowns[0] <= 0) castAbility(hero, 0, { x: ally.x, y: ally.y });
      else if (hero.cooldowns[2] <= 0) castAbility(hero, 2, { x: ally.x, y: ally.y });
    }
  }

  if (Math.random() < .9 * dt) {
    const idx = chooseBotAbility(hero, target);
    if (idx >= 0) castAbility(hero, idx, { x: target.x, y: target.y });
  }
  if (hero.grenadeCharges > 0 && d > 160 && d < 600 && Math.random() < .4 * dt) {
    throwGrenade(hero, { x: target.x, y: target.y });
  }
}

function respawnHero(h) {
  const base = BASES[h.team];
  const safe = safePoint(base.x + rand(-80, 80), base.y + rand(-80, 80), h.r);
  h.alive = true;
  h.x = safe.x; h.y = safe.y;
  h.hp = h.maxHp;
  h.shield = 0; h.spawnShield = 1.6;
  h.respawnTimer = 0;
  h.stunUntil = 0; h.slowUntil = 0; h.rootUntil = 0; h.blindUntil = 0;
  h.reloading = false; h.ammo = h.gun.mag; h.fireCd = 0; h.recoilHeat = 0;
  h.grenadeCharges = 2; h.grenadeCd = 0;
  h.cooldowns = [0, 0, 0, 0];
  h.contributors.clear();
  h.roamTarget = null; h.aiTimer = 0;
  h.path = null; h.pathGoal = null; h.pathTimer = 0; h.retreating = false;
  addEffect({ kind: 'spawn', x: h.x, y: h.y, r: 70, color: h.def.color, life: .8 });
  if (h.isPlayer) {
    announce('REDEPLOYED', 'blue', 1000);
    state.camera.x = h.x; state.camera.y = h.y;
  }
}

function updateHeroes(dt) {
  for (const h of state.heroes) {
    h.fireCd = Math.max(0, h.fireCd - dt);
    h.hitFlash = Math.max(0, h.hitFlash - dt);
    h.spawnShield = Math.max(0, h.spawnShield - dt);
    h.recoilHeat = Math.max(0, h.recoilHeat - dt * (1.4 + h.gun.control * .05));
    if (h.shieldTimer > 0) { h.shieldTimer -= dt; if (h.shieldTimer <= 0) h.shield = 0; }
    if (!h.alive) {
      h.respawnTimer -= dt;
      if (h.respawnTimer <= 0) respawnHero(h);
      continue;
    }
    h.cooldowns = h.cooldowns.map(c => Math.max(0, c - dt));
    h.grenadeCd = Math.max(0, h.grenadeCd - dt);
    if (h.cycloneUntil > state.time) {
      h.cycloneTick -= dt;
      if (h.cycloneTick <= 0) {
        h.cycloneTick = .45;
        areaDamage(h, h.x, h.y, h.cycloneRadius || 190, h.cycloneDamage || 0, {});
        addEffect({ kind: 'ring', x: h.x, y: h.y, r: (h.cycloneRadius || 190) * .95, color: h.cycloneColor || h.def.color, life: .4, width: 3 });
      }
    }
    if (h.reloading) {
      h.reloadTimer -= dt;
      if (h.reloadTimer <= 0) finishReload(h);
    }
    h.hp = Math.min(h.maxHp, h.hp + .35 * dt);
    if (h.stunUntil > state.time) { h.moving = false; continue; }
    if (h.isPlayer) playerUpdate(dt);
    else botUpdate(h, dt);
  }
}

function updateTraps(dt) {
  for (const t of state.traps) {
    t.life -= dt;
    if (!t.armed) continue;
    for (const h of enemiesOf(t.team)) {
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
        if (e.owner?.isPlayer && state.settings.shake) state.shake = 8;
      }
    }
    if (e.kind === 'shell') {
      e.x += e.vx * dt; e.y += e.vy * dt;
      e.vx *= .96; e.vy *= .96;
    }
    if (e.follow) { e.x = e.follow.x; e.y = e.follow.y; }
  }
  state.effects = state.effects.filter(e => e.life > 0);
  for (const t of state.texts) {
    t.life -= dt; t.y += t.vy * dt; t.vy *= .94;
  }
  state.texts = state.texts.filter(t => t.life > 0);
  updateTraps(dt);
}

function update(dt) {
  if (!state.running || state.paused || state.ended) return;
  state.time += dt;
  state.shake = Math.max(0, state.shake - dt * 26);
  state.flash = Math.max(0, state.flash - dt * 1.7);
  state.hitMarker = Math.max(0, state.hitMarker - dt);
  updateHeroes(dt);
  updateBullets(dt);
  updateGrenades(dt);
  updateHazards(dt);
  updateEffects(dt);
  if (state.player) {
    state.stats.damage = Math.round(state.player.damageDealt || 0);
  }
  checkMatchEnd();
}

function computeZoom() {
  const w = innerWidth, h = innerHeight;
  if (w < 700) return .56;
  return clamp(Math.min(w / 1650, h / 980), .62, .84);
}

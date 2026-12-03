'use strict';

/* ============================================================
   LEGENDS STRIKE — world renderer
   ============================================================ */

let dpr = 1;

function resizeCanvas() {
  dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.max(1, Math.round(innerWidth * dpr));
  canvas.height = Math.max(1, Math.round(innerHeight * dpr));
  canvas.style.width = innerWidth + 'px';
  canvas.style.height = innerHeight + 'px';
  if (state.player) state.zoom = computeZoom();
}

function teamColor(team) {
  return team === 'blue' ? '#52b7ff' : team === 'red' ? '#ff5d6c' : '#b6c78e';
}

function updateCamera(dt) {
  const p = state.player;
  if (!p) return;
  const ease = 1 - Math.pow(.0025, Math.min(.1, dt));
  const targetX = p.x;
  const targetY = p.y;
  state.camera.x += (targetX - state.camera.x) * ease;
  state.camera.y += (targetY - state.camera.y) * ease;
  const viewW = innerWidth / state.zoom;
  const viewH = innerHeight / state.zoom;
  if (viewW < WORLD.w) state.camera.x = clamp(state.camera.x, viewW / 2, WORLD.w - viewW / 2);
  else state.camera.x = WORLD.w / 2;
  if (viewH < WORLD.h) state.camera.y = clamp(state.camera.y, viewH / 2, WORLD.h - viewH / 2);
  else state.camera.y = WORLD.h / 2;
}

/* ============================================================
   HEROES
   ============================================================ */

function drawHeroShadow(h) {
  ctx.save();
  ctx.translate(h.x, h.y);
  ctx.fillStyle = 'rgba(0,0,0,.36)';
  ctx.beginPath();
  ctx.ellipse(3, 7, 23, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawHero(h) {
  if (!h.alive) return;
  const color = teamColor(h.team);
  const p = state.player;
  const isEnemy = p && h.team !== p.team;

  drawHeroShadow(h);

  ctx.save();
  ctx.translate(h.x, h.y);

  // Team ring.
  ctx.strokeStyle = color;
  ctx.globalAlpha = h.isPlayer ? .85 : .4;
  ctx.lineWidth = h.isPlayer ? 3 : 2;
  ctx.beginPath();
  ctx.arc(0, 0, h.isPlayer ? 27 : 24, 0, Math.PI * 2);
  ctx.stroke();
  if (isEnemy) {
    ctx.globalAlpha = .16;
    ctx.fillStyle = color;
    ctx.beginPath(); ctx.arc(0, 0, 24, 0, Math.PI * 2); ctx.fill();
  }
  if (h.spawnShield > 0) {
    ctx.globalAlpha = .32 + Math.sin(state.time * 16) * .12;
    ctx.strokeStyle = '#b9e7ff';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 33, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.globalAlpha = 1;

  ctx.save();
  ctx.rotate(h.facing);
  const skin = h.def.skin || '#d9b79c';
  const accent = h.def.accent || '#166f61';

  // Legs / stance.
  ctx.fillStyle = '#12201c';
  ctx.beginPath(); ctx.ellipse(-7, -7, 9, 5, -.25, 0, 6.3); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-7, 7, 9, 5, .25, 0, 6.3); ctx.fill();

  // Torso.
  ctx.fillStyle = accent;
  ctx.strokeStyle = h.def.color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.ellipse(-1, 0, 15, 11, 0, 0, Math.PI * 2);
  ctx.fill(); ctx.stroke();

  // Vest / plate.
  ctx.fillStyle = 'rgba(6,16,13,.72)';
  ctx.beginPath();
  ctx.ellipse(-3, 0, 10, 7.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = h.def.color;
  ctx.globalAlpha = .55;
  ctx.fillRect(-7, -4, 7, 2.4);
  ctx.globalAlpha = 1;

  // Arms and weapon.
  const cls = h.gun ? h.gun.class : 'ASSAULT RIFLE';
  const gunLen = cls === 'BOLT-ACTION SNIPER' ? 31 : cls === 'LIGHT MACHINE GUN' ? 28 : cls === 'COMBAT SHOTGUN' ? 24 : cls === 'TACTICAL PISTOL' ? 17 : 23;
  ctx.strokeStyle = skin;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(3, -6); ctx.lineTo(11, -4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(3, 6); ctx.lineTo(12, 4); ctx.stroke();
  ctx.strokeStyle = '#16231f';
  ctx.lineWidth = 4.4;
  ctx.beginPath(); ctx.moveTo(9, 4); ctx.lineTo(10 + gunLen, 4); ctx.stroke();
  ctx.strokeStyle = h.gun ? h.gun.color : '#ffcf6e';
  ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.moveTo(10, 2.5); ctx.lineTo(10 + gunLen, 2.5); ctx.stroke();
  ctx.fillStyle = '#0c1512';
  ctx.fillRect(10 + gunLen - 2, 1, 5, 6);

  // Head / helmet.
  ctx.fillStyle = skin;
  ctx.beginPath(); ctx.arc(4, 0, 7.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = h.def.hair || '#201613';
  ctx.beginPath(); ctx.arc(2.6, 0, 7.5, Math.PI * .55, Math.PI * 1.45); ctx.fill();
  ctx.fillStyle = h.def.color;
  ctx.globalAlpha = .85;
  ctx.beginPath(); ctx.arc(5, 0, 2.2, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;

  // Muzzle flash attached to gun.
  if (state.time - h.lastShotAt < .055) {
    ctx.save();
    ctx.translate(10 + gunLen + 2, 4);
    ctx.fillStyle = h.gun ? h.gun.color : '#ffcf6e';
    ctx.globalAlpha = .9;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(13, -5); ctx.lineTo(8, 0); ctx.lineTo(13, 5);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Hit flash overlay.
  if (h.hitFlash > 0) {
    ctx.globalAlpha = clamp(h.hitFlash / .14, 0, 1) * .45;
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Status: stun / slow / blind.
  if (h.stunUntil > state.time) {
    ctx.fillStyle = '#ffe58a';
    for (let i = 0; i < 3; i++) {
      const a = state.time * 4 + i * 2.1;
      ctx.beginPath(); ctx.arc(Math.cos(a) * 18, -28 + Math.sin(a) * 5, 1.8, 0, 6.3); ctx.fill();
    }
  }
  if (h.slowUntil > state.time) {
    ctx.strokeStyle = 'rgba(130,200,255,.55)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 29, 0, Math.PI * 2); ctx.stroke();
  }
  if (h.blindUntil > state.time) {
    ctx.fillStyle = 'rgba(255,240,170,.75)';
    ctx.beginPath(); ctx.arc(0, -30, 3, 0, 6.3); ctx.fill();
  }
  ctx.restore();

  // Name and health bar.
  const barW = 52;
  const by = h.y - 44;
  ctx.font = '700 9px Arial';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(0,0,0,.6)';
  ctx.fillText(h.name, h.x + 1, by - 6);
  ctx.fillStyle = h.isPlayer ? '#fff6cd' : isEnemy ? '#ffc2c7' : '#bde8ff';
  ctx.fillText(h.name, h.x, by - 7);

  ctx.fillStyle = 'rgba(0,0,0,.72)';
  ctx.fillRect(h.x - barW / 2 - 1, by - 1, barW + 2, 6);
  ctx.fillStyle = 'rgba(255,255,255,.12)';
  ctx.fillRect(h.x - barW / 2, by, barW, 4);
  const hpRatio = clamp(h.hp / h.maxHp, 0, 1);
  ctx.fillStyle = isEnemy ? '#ff5d6c' : '#5fe08c';
  ctx.fillRect(h.x - barW / 2, by, barW * hpRatio, 4);
  if (h.shield > 0) {
    ctx.fillStyle = 'rgba(160,225,255,.9)';
    ctx.fillRect(h.x - barW / 2, by, barW * clamp(h.shield / h.maxHp, 0, 1), 4);
  }
  if (h.isPlayer) {
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(h.x, by - 15);
    ctx.lineTo(h.x - 4, by - 21);
    ctx.lineTo(h.x + 4, by - 21);
    ctx.closePath(); ctx.fill();
  }
}

/* ============================================================
   BULLETS / GRENADES / HAZARDS
   ============================================================ */

function drawBullets() {
  for (const b of state.bullets) {
    const trail = b.skillshot ? .05 : .028;
    const tx = b.x - b.vx * trail;
    const ty = b.y - b.vy * trail;
    ctx.strokeStyle = b.color;
    ctx.lineCap = 'round';
    ctx.globalAlpha = b.skillshot ? .95 : .8;
    ctx.lineWidth = b.skillshot ? (b.radius || 8) * 1.2 : 2.1;
    ctx.shadowColor = b.color;
    ctx.shadowBlur = b.skillshot ? 16 : 7;
    ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }
}

function drawGrenades() {
  for (const g of state.grenades) {
    const type = GRENADES[g.type] || GRENADES.frag;
    const t = clamp(g.t, 0, 1);
    const alt = Math.sin(Math.PI * t) * 64;
    ctx.fillStyle = 'rgba(0,0,0,.35)';
    ctx.beginPath(); ctx.ellipse(g.x, g.y, 8, 4, 0, 0, 6.3); ctx.fill();
    ctx.fillStyle = type.color;
    ctx.shadowColor = type.color;
    ctx.shadowBlur = 9;
    ctx.beginPath(); ctx.arc(g.x, g.y - alt, 5, 0, 6.3); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = 'rgba(255,255,255,.65)';
    ctx.beginPath(); ctx.arc(g.x - 1.5, g.y - alt - 1.5, 1.6, 0, 6.3); ctx.fill();
  }
}

function drawZones() {
  for (const z of state.zones) {
    const a = clamp(z.life / z.maxLife, 0, 1);
    const grad = ctx.createRadialGradient(z.x, z.y, z.r * .2, z.x, z.y, z.r);
    grad.addColorStop(0, `rgba(255,120,50,${.16 * a})`);
    grad.addColorStop(1, 'rgba(255,60,20,0)');
    ctx.fillStyle = grad;
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 6.3); ctx.fill();
    ctx.strokeStyle = `rgba(255,140,70,${.4 * a})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([9, 8]);
    ctx.beginPath(); ctx.arc(z.x, z.y, z.r, 0, 6.3); ctx.stroke();
    ctx.setLineDash([]);
  }
  for (const t of state.traps) {
    ctx.strokeStyle = t.color;
    ctx.globalAlpha = .7;
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.arc(t.x, t.y, t.r * .7, 0, 6.3); ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y - 5); ctx.lineTo(t.x + 5, t.y); ctx.lineTo(t.x, t.y + 5); ctx.lineTo(t.x - 5, t.y);
    ctx.closePath(); ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawSmoke() {
  for (const s of state.smokes) {
    const a = clamp(s.life / s.maxLife, 0, 1);
    ctx.save();
    ctx.globalAlpha = .5 * Math.min(1, a * 2.5);
    for (let i = 0; i < 9; i++) {
      const ang = i / 9 * Math.PI * 2 + s.id * .7;
      const rr = s.r * (.36 + (i % 3) * .12);
      const g = ctx.createRadialGradient(
        s.x + Math.cos(ang) * rr, s.y + Math.sin(ang) * rr, 4,
        s.x + Math.cos(ang) * rr, s.y + Math.sin(ang) * rr, s.r * .62
      );
      g.addColorStop(0, 'rgba(196,206,201,.9)');
      g.addColorStop(.6, 'rgba(150,163,157,.5)');
      g.addColorStop(1, 'rgba(120,132,126,0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x + Math.cos(ang) * rr, s.y + Math.sin(ang) * rr, s.r * .62, 0, 6.3);
      ctx.fill();
    }
    ctx.restore();
  }
}

/* ============================================================
   EFFECTS
   ============================================================ */

function drawEffects() {
  for (const e of state.effects) {
    const t = clamp(e.life / e.maxLife, 0, 1);
    const prog = 1 - t;
    ctx.save();
    switch (e.kind) {
      case 'muzzle': {
        ctx.translate(e.x, e.y);
        ctx.rotate(e.angle || 0);
        ctx.globalAlpha = t;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.moveTo(0, 0); ctx.lineTo(e.r * 1.7, -e.r * .55); ctx.lineTo(e.r * 1.1, 0); ctx.lineTo(e.r * 1.7, e.r * .55);
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'shell': {
        ctx.translate(e.x, e.y);
        ctx.rotate(e.x * .1);
        ctx.globalAlpha = t;
        ctx.fillStyle = e.color;
        ctx.fillRect(-2, -1, 4, 2);
        break;
      }
      case 'hit': {
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = i / 6 * Math.PI * 2 + .4;
          ctx.beginPath();
          ctx.moveTo(e.x + Math.cos(a) * 3, e.y + Math.sin(a) * 3);
          ctx.lineTo(e.x + Math.cos(a) * (e.r + prog * 9), e.y + Math.sin(a) * (e.r + prog * 9));
          ctx.stroke();
        }
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(e.x, e.y, 2.4 * t, 0, 6.3); ctx.fill();
        break;
      }
      case 'spark': {
        ctx.globalAlpha = t;
        ctx.fillStyle = e.color;
        for (let i = 0; i < 5; i++) {
          const a = i / 5 * Math.PI * 2;
          ctx.beginPath();
          ctx.arc(e.x + Math.cos(a) * prog * 14, e.y + Math.sin(a) * prog * 14, 1.6, 0, 6.3);
          ctx.fill();
        }
        break;
      }
      case 'death': {
        ctx.strokeStyle = e.color;
        ctx.globalAlpha = t * .8;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(e.x, e.y, 8 + prog * e.r, 0, 6.3); ctx.stroke();
        ctx.fillStyle = e.color;
        for (let i = 0; i < 8; i++) {
          const a = i / 8 * Math.PI * 2 + .3;
          const d = prog * e.r * .8;
          ctx.globalAlpha = t * .6;
          ctx.beginPath(); ctx.arc(e.x + Math.cos(a) * d, e.y + Math.sin(a) * d, 2.4, 0, 6.3); ctx.fill();
        }
        break;
      }
      case 'burst': {
        const r = e.r * (.3 + prog * .8);
        const g = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, r);
        g.addColorStop(0, e.color);
        g.addColorStop(.45, e.color + '88');
        g.addColorStop(1, e.color + '00');
        ctx.globalAlpha = t * .8;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, 6.3); ctx.fill();
        break;
      }
      case 'ring': {
        const r = e.r * (.28 + prog * .82);
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = e.width || 4;
        ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, 6.3); ctx.stroke();
        break;
      }
      case 'flash': {
        const g = ctx.createRadialGradient(e.x, e.y, 2, e.x, e.y, e.r);
        g.addColorStop(0, 'rgba(255,255,235,.95)');
        g.addColorStop(.5, 'rgba(255,246,180,.5)');
        g.addColorStop(1, 'rgba(255,246,180,0)');
        ctx.globalAlpha = t;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
        break;
      }
      case 'cone': {
        ctx.globalAlpha = t * .55;
        ctx.fillStyle = e.color;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.arc(e.x, e.y, e.r, (e.angle || 0) - (e.spread || 1) / 2, (e.angle || 0) + (e.spread || 1) / 2);
        ctx.closePath(); ctx.fill();
        break;
      }
      case 'beam': {
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 14;
        ctx.lineWidth = (e.width || 50) * (.35 + t * .5);
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.shadowBlur = 0;
        break;
      }
      case 'dash': {
        ctx.globalAlpha = t * .6;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = (e.width || 20) * t;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        break;
      }
      case 'blink': {
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.moveTo(e.x, e.y); ctx.lineTo(e.x2, e.y2); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(e.x2, e.y2, 12 + prog * 14, 0, 6.3); ctx.stroke();
        break;
      }
      case 'buff': {
        ctx.globalAlpha = t * .8;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (.6 + prog * .6), 0, 6.3); ctx.stroke();
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * .3, 0, 6.3); ctx.stroke();
        break;
      }
      case 'heal': {
        ctx.globalAlpha = t * .75;
        ctx.strokeStyle = '#7dffb2';
        ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (.3 + prog * .7), 0, 6.3); ctx.stroke();
        ctx.fillStyle = '#7dffb2';
        ctx.fillRect(e.x - 2, e.y - 12 - prog * 26, 4, 12);
        ctx.fillRect(e.x - 6, e.y - 8 - prog * 26, 12, 4);
        break;
      }
      case 'shield': {
        ctx.globalAlpha = t * .8;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1 + prog * .2), 0, 6.3); ctx.stroke();
        break;
      }
      case 'sanctuary': {
        ctx.globalAlpha = .16 * t;
        ctx.fillStyle = e.color;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
        ctx.globalAlpha = .6 * t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([10, 10]);
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.stroke();
        ctx.setLineDash([]);
        break;
      }
      case 'target': {
        const r = e.r * (.9 + Math.sin(state.time * 8) * .03);
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 2;
        ctx.setLineDash([8, 6]);
        ctx.beginPath(); ctx.arc(e.x, e.y, r, 0, 6.3); ctx.stroke();
        ctx.setLineDash([]);
        ctx.beginPath(); ctx.arc(e.x, e.y, r * .55, 0, 6.3); ctx.stroke();
        break;
      }
      case 'fire': {
        const g = ctx.createRadialGradient(e.x, e.y, 1, e.x, e.y, e.r);
        g.addColorStop(0, 'rgba(255,235,150,.95)');
        g.addColorStop(.45, e.color);
        g.addColorStop(1, 'rgba(255,80,20,0)');
        ctx.globalAlpha = t;
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.fill();
        break;
      }
      case 'meteor': {
        const timer = e.timer !== undefined ? e.timer : 0;
        const total = e.delay || 1;
        const fall = clamp(1 - timer / total, 0, 1);
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 1.6;
        ctx.setLineDash([7, 7]);
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r, 0, 6.3); ctx.stroke();
        ctx.setLineDash([]);
        const mx = e.x + (1 - fall) * 280;
        const my = e.y - (1 - fall) * 380 - fall * 40;
        ctx.fillStyle = e.color;
        ctx.shadowColor = e.color;
        ctx.shadowBlur = 18;
        ctx.beginPath(); ctx.arc(mx, my, 9 + fall * 6, 0, 6.3); ctx.fill();
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(mx + 30, my - 42); ctx.lineTo(mx, my); ctx.stroke();
        ctx.shadowBlur = 0;
        break;
      }
      case 'slash': {
        ctx.translate(e.x, e.y);
        ctx.rotate(e.angle || 0);
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 6;
        ctx.beginPath(); ctx.arc(0, 0, e.r, -.9, .9); ctx.stroke();
        break;
      }
      case 'spawn': {
        ctx.globalAlpha = t;
        ctx.strokeStyle = e.color;
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (.2 + prog), 0, 6.3); ctx.stroke();
        break;
      }
    }
    ctx.restore();
  }
}

function drawTexts() {
  for (const t of state.texts) {
    const a = clamp(t.life / t.maxLife, 0, 1);
    ctx.globalAlpha = a;
    ctx.font = `900 ${t.size}px Arial`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 3;
    ctx.strokeStyle = 'rgba(0,0,0,.75)';
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.fillText(t.text, t.x, t.y);
  }
  ctx.globalAlpha = 1;
}

/* ============================================================
   MINIMAP + SCREEN FX
   ============================================================ */

function drawMinimap() {
  if (!ui.minimap) return;
  const c = ui.minimap.getContext('2d');
  const w = ui.minimap.width, h = ui.minimap.height;
  c.clearRect(0, 0, w, h);
  c.drawImage(mapCanvas, 0, 0, w, h);
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const p = state.player;
  if (p) {
    const viewW = innerWidth / state.zoom;
    const viewH = innerHeight / state.zoom;
    c.strokeStyle = 'rgba(233,189,103,.55)';
    c.lineWidth = 1;
    c.strokeRect(
      clamp((state.camera.x - viewW / 2) * sx, 0, w),
      clamp((state.camera.y - viewH / 2) * sy, 0, h),
      Math.min(w, viewW * sx),
      Math.min(h, viewH * sy)
    );
  }
  for (const hero of state.heroes) {
    if (!hero.alive) continue;
    const px = hero.x * sx, py = hero.y * sy;
    if (hero.isPlayer) {
      c.fillStyle = '#fff6cd';
      c.beginPath(); c.arc(px, py, 4, 0, 6.3); c.fill();
      c.strokeStyle = '#fff';
      c.lineWidth = 1.4;
      c.beginPath(); c.arc(px, py, 6.5, 0, 6.3); c.stroke();
    } else {
      c.fillStyle = teamColor(hero.team);
      c.beginPath(); c.arc(px, py, 3, 0, 6.3); c.fill();
      if (hero.team !== p.team) {
        c.strokeStyle = 'rgba(255,93,108,.7)';
        c.lineWidth = 1;
        c.beginPath(); c.arc(px, py, 4.6, 0, 6.3); c.stroke();
      }
    }
  }
  c.fillStyle = '#52b7ff';
  c.fillRect(BASES.blue.x * sx - 3, BASES.blue.y * sy - 3, 6, 6);
  c.fillStyle = '#ff5d6c';
  c.fillRect(BASES.red.x * sx - 3, BASES.red.y * sy - 3, 6, 6);
  c.strokeStyle = 'rgba(233,189,103,.35)';
  c.lineWidth = 1;
  c.strokeRect(.5, .5, w - 1, h - 1);
}

function drawScreenFx() {
  const p = state.player;
  if (!p) return;
  const w = innerWidth, h = innerHeight;
  if (p.alive && p.hp / p.maxHp < .35) {
    const a = (1 - p.hp / p.maxHp / .35) * .3;
    const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * .32, w / 2, h / 2, Math.max(w, h) * .68);
    g.addColorStop(0, 'rgba(180,20,30,0)');
    g.addColorStop(1, `rgba(180,20,30,${a})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }
  if (!p.alive) {
    ctx.fillStyle = 'rgba(4,10,8,.35)';
    ctx.fillRect(0, 0, w, h);
  }
  if (state.flash > 0) {
    ctx.fillStyle = `rgba(255,255,240,${clamp(state.flash, 0, 1) * .85})`;
    ctx.fillRect(0, 0, w, h);
  }
  if (p.blindUntil > state.time) {
    ctx.fillStyle = 'rgba(255,250,220,.32)';
    ctx.fillRect(0, 0, w, h);
  }
}

function drawCrosshair() {
  if (innerWidth <= 700 || !state.player) return;
  const x = state.mouse.x, y = state.mouse.y;
  const p = state.player;
  if (!p.alive) return;
  const spread = 7 + (p.gun.spread || 2) * 1.7 + p.recoilHeat * 11;
  ctx.save();
  ctx.strokeStyle = 'rgba(238,246,240,.9)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 4; i++) {
    const a = i / 4 * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(x + Math.cos(a) * spread, y + Math.sin(a) * spread);
    ctx.lineTo(x + Math.cos(a) * (spread + 7), y + Math.sin(a) * (spread + 7));
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(233,189,103,.95)';
  ctx.beginPath(); ctx.arc(x, y, 1.7, 0, 6.3); ctx.fill();
  if (state.hitMarker > 0) {
    ctx.strokeStyle = '#ff8b8b';
    ctx.lineWidth = 2;
    const r1 = 5, r2 = 12;
    ctx.beginPath(); ctx.moveTo(x - r2, y - r2); ctx.lineTo(x - r1, y - r1); ctx.moveTo(x + r2, y + r2); ctx.lineTo(x + r1, y + r1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(x + r2, y - r2); ctx.lineTo(x + r1, y - r1); ctx.moveTo(x - r2, y + r2); ctx.lineTo(x - r1, y + r1); ctx.stroke();
  }
  ctx.restore();
}

/* ============================================================
   MAIN RENDER
   ============================================================ */

function render() {
  const w = innerWidth, h = innerHeight;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = '#070f0c';
  ctx.fillRect(0, 0, w, h);

  const shakeX = state.settings.shake ? rand(-state.shake, state.shake) : 0;
  const shakeY = state.settings.shake ? rand(-state.shake, state.shake) : 0;

  ctx.save();
  ctx.translate(w / 2 + shakeX, h / 2 + shakeY);
  ctx.scale(state.zoom, state.zoom);
  ctx.translate(-state.camera.x, -state.camera.y);

  ctx.drawImage(mapCanvas, 0, 0);
  drawZones();

  const sorted = state.heroes.filter(x => x.alive).sort((a, b) => a.y - b.y);
  // Faint aim guide for the player.
  if (state.player && state.player.alive) {
    const p = state.player;
    const a = Math.atan2(state.mouse.worldY - p.y, state.mouse.worldX - p.x);
    if (innerWidth > 700) {
      ctx.strokeStyle = 'rgba(233,189,103,.14)';
      ctx.lineWidth = 1;
      ctx.setLineDash([4, 9]);
      ctx.beginPath();
      ctx.moveTo(p.x + Math.cos(a) * 34, p.y + Math.sin(a) * 34);
      ctx.lineTo(p.x + Math.cos(a) * 250, p.y + Math.sin(a) * 250);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  sorted.forEach(drawHero);
  drawBullets();
  drawGrenades();
  drawEffects();
  drawTexts();
  drawSmoke();

  ctx.restore();
  drawScreenFx();
  drawCrosshair();
  drawMinimap();
}

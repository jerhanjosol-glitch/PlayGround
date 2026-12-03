'use strict';

/* ============================================================
   LEGENDS STRIKE — procedural art + audio
   ============================================================ */

function weaponArt(hero) {
  const c = hero.color, a = hero.accent;
  const gunBase = (body, barrel, extra = '') => `
    <g transform="translate(318 372) rotate(7)">
      ${body}
      ${barrel}
      ${extra}
    </g>`;
  switch (hero.weapon) {
    case 'rifle': return gunBase(
      `<path d="M-28 -25 70 -32 92 -10 88 16 36 24 -30 12Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/>
       <path d="M-34 -18 -74 -8 -66 18 -28 10Z" fill="${a}"/>
       <path d="M42 18 54 62 34 66 20 20Z" fill="${a}"/>
       <path d="M6 -18 52 -20 56 -6 10 -2Z" fill="${c}" opacity=".35"/>`,
      `<path d="M78 -18 132 -16 132 -8 78 -6Z" fill="#263630" stroke="${c}" stroke-width="2"/>
       <path d="M130 -16 148 -14 148 -10 130 -8Z" fill="${c}"/>`,
      `<path d="M8 -30 34 -30 38 -24 12 -22Z" fill="${c}" opacity=".8"/>`
    );
    case 'smg': return gunBase(
      `<path d="M-20 -20 54 -26 68 -8 64 12 28 18 -22 8Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/>
       <path d="M-26 -12 -54 -2 -48 16 -20 10Z" fill="${a}"/>
       <path d="M32 14 40 48 24 50 14 18Z" fill="${a}"/>
       <path d="M8 -14 38 -16 40 -4 10 0Z" fill="${c}" opacity=".35"/>`,
      `<path d="M56 -13 104 -12 104 -6 56 -5Z" fill="#263630" stroke="${c}" stroke-width="1.5"/>
       <circle cx="108" cy="-9" r="7" fill="none" stroke="${c}" stroke-width="2"/>`,
      `<path d="M12 -23 26 -23 28 -18 14 -17Z" fill="${c}" opacity=".9"/>`
    );
    case 'shotgun': return gunBase(
      `<path d="M-24 -22 62 -28 78 -8 74 14 30 20 -26 8Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/>
       <path d="M-30 -14 -68 -4 -62 18 -24 10Z" fill="${a}"/>
       <path d="M36 16 48 54 28 58 16 20Z" fill="${a}"/>
       <path d="M74 -16 138 -14 138 -6 74 -5Z" fill="#263630" stroke="${c}" stroke-width="2"/>
       <path d="M72 2 132 4 130 14 72 12Z" fill="${a}" opacity=".75"/>
       <path d="M96 -2 114 -2 114 3 96 3Z" fill="${c}" opacity=".5"/>`,
      `<path d="M136 -15 154 -13 154 -9 136 -8Z" fill="${c}"/>`,
      `<path d="M12 -26 34 -28 38 -21 14 -20Z" fill="${c}" opacity=".85"/>`
    );
    case 'sniper': return gunBase(
      `<path d="M-34 -18 62 -24 84 -6 80 14 34 20 -36 10Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/>
       <path d="M-40 -10 -82 0 -76 18 -34 10Z" fill="${a}"/>
       <path d="M36 14 46 48 28 52 16 18Z" fill="${a}"/>
       <path d="M80 -14 176 -13 176 -6 80 -5Z" fill="#263630" stroke="${c}" stroke-width="2"/>
       <path d="M78 -8 176 -7 176 -2 78 -2Z" fill="${c}" opacity=".25"/>
       <rect x="14" y="-38" width="58" height="9" rx="4" fill="#0d1714" stroke="${c}" stroke-width="2"/>
       <rect x="24" y="-32" width="8" height="7" fill="${c}" opacity=".8"/>
       <path d="M48 20 52 34 44 36 40 20Z" fill="${a}"/>`,
      `<path d="M174 -14 196 -12 196 -8 174 -7Z" fill="${c}"/>`,
      `<path d="M58 -4 72 -4 74 6 60 6Z" fill="${c}" opacity=".55"/>`
    );
    case 'lmg': return gunBase(
      `<path d="M-38 -30 74 -36 98 -12 92 20 38 28 -40 16Z" fill="url(#metal)" stroke="${c}" stroke-width="3"/>
       <path d="M-44 -20 -86 -8 -80 18 -38 10Z" fill="${a}"/>
       <path d="M44 22 58 66 34 70 20 24Z" fill="${a}"/>
       <path d="M92 -18 162 -16 162 -8 92 -6Z" fill="#263630" stroke="${c}" stroke-width="2"/>
       <circle cx="60" cy="18" r="26" fill="none" stroke="${c}" stroke-width="4" opacity=".8"/>
       <circle cx="60" cy="18" r="15" fill="${a}" opacity=".35"/>
       <path d="M8 -32 40 -34 44 -24 12 -22Z" fill="${c}" opacity=".5"/>`,
      `<path d="M160 -18 184 -16 184 -9 160 -7Z" fill="${c}"/>`,
      `<path d="M108 -7 108 20 124 -7Z" fill="${c}" opacity=".55"/>`
    );
    case 'pistol': return gunBase(
      `<path d="M12 -22 74 -25 84 -8 78 10 44 14 12 6Z" fill="url(#metal)" stroke="${c}" stroke-width="2.5"/>
       <path d="M45 10 55 50 36 53 24 14Z" fill="${a}"/>
       <path d="M72 -18 104 -16 104 -9 72 -8Z" fill="#263630" stroke="${c}" stroke-width="1.5"/>
       <path d="M36 -21 54 -22 56 -15 38 -14Z" fill="${c}" opacity=".45"/>`,
      `<path d="M102 -17 118 -15 118 -10 102 -9Z" fill="${c}"/>`,
      `<path d="M28 -25 40 -25 42 -20 30 -19Z" fill="${c}" opacity=".8"/>`
    );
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
    <path d="M154 590 164 370 186 322 210 314 234 322 256 370 266 590Z" fill="url(#body-${id})" stroke="${c}" stroke-width="1.2" opacity=".95"/>`;
  const torso = `
    <path d="M150 600 154 400 Q166 326 210 318 Q254 326 266 400 L270 600Z" fill="url(#armor-${id})" stroke="${c}" stroke-width="1.4"/>
    <path d="M168 386 Q210 366 252 386 L246 424 Q210 408 174 424Z" fill="${c}" opacity=".25"/>
    <path d="M180 446 210 430 240 446 234 540 210 566 186 540Z" fill="${a}" opacity=".55"/>
    <path d="M210 442 210 556M186 482 234 482M188 516 232 516" stroke="${c}" stroke-width="1.5" opacity=".6"/>
    <path d="M158 400 132 452 144 526 162 510 170 430Z" fill="url(#armor-${id})" stroke="${c}" stroke-width="1"/>
    <path d="M262 400 288 452 276 526 258 510 250 430Z" fill="url(#armor-${id})" stroke="${c}" stroke-width="1"/>
    <path d="M130 454 144 526 158 516 150 444Z" fill="${c}" opacity=".2"/>
    <path d="M290 454 276 526 262 516 270 444Z" fill="${c}" opacity=".2"/>`;
  const shoulders = `
    <path d="M140 372 104 398 122 448 166 424Z" fill="url(#metal-${id})" stroke="${c}" stroke-width="2"/>
    <path d="M280 372 316 398 298 448 254 424Z" fill="url(#metal-${id})" stroke="${c}" stroke-width="2"/>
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
  const hornArt = horned ? `<path d="M160 198 Q128 152 136 108 Q166 142 180 174Z" fill="url(#metal-${id})" stroke="${c}" stroke-width="2"/><path d="M260 198 Q292 152 284 108 Q254 142 240 174Z" fill="url(#metal-${id})" stroke="${c}" stroke-width="2"/>` : '';
  const crownArt = crown ? `<path d="M162 190 174 138 192 166 210 126 228 166 246 138 258 190Z" fill="${c}" opacity=".9"/><circle cx="210" cy="150" r="4" fill="#fff"/>` : '';
  const hatArt = hat ? `<path d="M138 194 Q170 168 210 168 Q250 168 282 194 Q258 210 210 208 Q162 210 138 194Z" fill="${a}"/><path d="M168 176 Q172 130 210 126 Q248 130 252 176Z" fill="${a}"/><path d="M160 192 Q210 178 260 192" stroke="${c}" stroke-width="3"/>` : '';
  const helmArt = helm ? `<path d="M158 222 Q156 154 210 148 Q264 154 262 222 L246 250 174 250Z" fill="url(#metal-${id})" stroke="${c}" stroke-width="2"/><path d="M176 222 244 222 236 242 184 242Z" fill="#0b1513"/><path d="M184 228 202 228M218 228 236 228" stroke="${c}" stroke-width="3"/><path d="M210 152 210 198" stroke="${c}" stroke-width="1.5" opacity=".6"/>` : '';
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
  </svg>`;
}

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

function gunPreviewSVG(gun, attach) {
  const c = gun.color;
  const scope = attach.optic === 'scope';
  const holo = attach.optic === 'holo';
  const reflex = attach.optic === 'reflex';
  const longBarrel = attach.barrel === 'long';
  const cqb = attach.barrel === 'cqb';
  const heavy = attach.barrel === 'heavy';
  const extended = attach.mag === 'extended';
  const drum = attach.mag === 'drum';
  const quickMag = attach.mag === 'quick';
  const supp = attach.muzzle === 'suppressor';
  const brake = attach.muzzle === 'brake';
  const choke = attach.muzzle === 'choke';
  const vertical = attach.grip === 'vertical';
  const angled = attach.grip === 'angled';
  const laser = attach.grip === 'laser';
  const cls = gun.class;
  let barrelLen = 120;
  if (cls === 'SUBMACHINE GUN') barrelLen = 86;
  if (cls === 'COMBAT SHOTGUN') barrelLen = 132;
  if (cls === 'BOLT-ACTION SNIPER') barrelLen = 178;
  if (cls === 'LIGHT MACHINE GUN') barrelLen = 152;
  if (cls === 'TACTICAL PISTOL') barrelLen = 60;
  if (longBarrel) barrelLen += 34;
  if (cqb) barrelLen -= 20;
  if (heavy) barrelLen += 8;
  const bodyX = cls === 'TACTICAL PISTOL' ? 190 : 155;
  const bodyW = cls === 'TACTICAL PISTOL' ? 104 : 158;
  const barrelX = bodyX + bodyW;
  const muzzleX = barrelX + barrelLen;
  const stock = cls === 'TACTICAL PISTOL' ? '' : `<path d="M${bodyX - 8} 78 ${bodyX - 58} 72 ${bodyX - 74} 106 ${bodyX - 52} 116 ${bodyX - 4} 112Z" fill="#1b2a25" stroke="${c}" stroke-width="2" opacity=".9"/><path d="M${bodyX - 58} 77 ${bodyX - 68} 84 ${bodyX - 58} 96" fill="none" stroke="${c}" stroke-width="2" opacity=".4"/>`;
  const mag = drum
    ? `<circle cx="${bodyX + 76}" cy="146" r="34" fill="#18251f" stroke="${c}" stroke-width="3"/><circle cx="${bodyX + 76}" cy="146" r="20" fill="${c}" opacity=".18"/><path d="M${bodyX + 76} 112v68M${bodyX + 42} 146h68" stroke="${c}" stroke-width="1.5" opacity=".4"/>`
    : `<path d="M${bodyX + 58} 108 ${bodyX + 90} 106 ${bodyX + 102} ${extended ? 176 : 154} ${bodyX + 70} ${extended ? 176 : 154} ${bodyX + 48} 110Z" fill="#1b2a25" stroke="${c}" stroke-width="2.5"/><path d="M${bodyX + 64} ${extended ? 138 : 128} ${bodyX + 92} ${extended ? 136 : 126}" stroke="${c}" stroke-width="1.4" opacity=".5"/>`;
  const grip = vertical
    ? `<path d="M${barrelX + 30} 104 ${barrelX + 54} 102 ${barrelX + 56} 142 ${barrelX + 34} 144Z" fill="#1b2a25" stroke="${c}" stroke-width="2"/>`
    : angled
      ? `<path d="M${barrelX + 24} 104 ${barrelX + 56} 102 ${barrelX + 44} 138 ${barrelX + 22} 132Z" fill="#1b2a25" stroke="${c}" stroke-width="2"/>`
      : '';
  const laserLine = laser ? `<path d="M${barrelX + 8} 118 ${muzzleX - 6} 116" stroke="#ff6b6b" stroke-width="1.6" stroke-dasharray="7 5" opacity=".8"/><circle cx="${muzzleX - 6}" cy="116" r="3" fill="#ff6b6b"/>` : '';
  const optic = scope
    ? `<rect x="${bodyX + 44}" y="34" width="92" height="18" rx="8" fill="#0d1714" stroke="${c}" stroke-width="2.5"/><circle cx="${bodyX + 44}" cy="43" r="10" fill="#0d1714" stroke="${c}" stroke-width="2"/><circle cx="${bodyX + 136}" cy="43" r="11" fill="#0d1714" stroke="${c}" stroke-width="2"/><path d="M${bodyX + 70} 52v12M${bodyX + 112} 52v12" stroke="${c}" stroke-width="3"/>`
    : holo
      ? `<rect x="${bodyX + 54}" y="46" width="56" height="26" rx="4" fill="#0d1714" stroke="${c}" stroke-width="2"/><rect x="${bodyX + 64}" y="53" width="36" height="12" rx="2" fill="${c}" opacity=".25"/><path d="M${bodyX + 82} 53v12M${bodyX + 64} 59h36" stroke="${c}" stroke-width="1" opacity=".8"/>`
      : reflex
        ? `<rect x="${bodyX + 62}" y="52" width="38" height="22" rx="3" fill="#0d1714" stroke="${c}" stroke-width="2"/><circle cx="${bodyX + 81}" cy="62" r="5" fill="none" stroke="${c}" stroke-width="1.6"/><path d="M${bodyX + 81} 57v10M${bodyX + 76} 62h10" stroke="${c}" stroke-width="1"/>`
        : `<path d="M${bodyX + 62} 66 ${bodyX + 72} 58 ${bodyX + 82} 66" fill="none" stroke="${c}" stroke-width="2"/>`;
  const muzzle = supp
    ? `<rect x="${muzzleX}" y="63" width="50" height="22" rx="9" fill="#16231e" stroke="${c}" stroke-width="2.5"/><path d="M${muzzleX + 10} 67v14M${muzzleX + 22} 67v14M${muzzleX + 34} 67v14" stroke="${c}" stroke-width="1" opacity=".5"/>`
    : brake
      ? `<path d="M${muzzleX} 64h34v20h-34Z" fill="#16231e" stroke="${c}" stroke-width="2"/><path d="M${muzzleX + 6} 64v20M${muzzleX + 14} 64v20M${muzzleX + 22} 64v20M${muzzleX + 30} 64v20" stroke="${c}" stroke-width="1.2" opacity=".6"/>`
      : choke
        ? `<path d="M${muzzleX} 61h28v26h-28Z" fill="#16231e" stroke="${c}" stroke-width="2.5"/><path d="M${muzzleX + 28} 57h14v34h-14Z" fill="#16231e" stroke="${c}" stroke-width="2.5"/>`
        : `<path d="M${muzzleX} 66h18v16h-18Z" fill="${c}" opacity=".85"/>`;
  const shotgunTube = cls === 'COMBAT SHOTGUN'
    ? `<path d="M${barrelX + 6} 92 ${muzzleX - 6} 90 ${muzzleX - 6} 100 ${barrelX + 6} 102Z" fill="#1b2a25" stroke="${c}" stroke-width="2" opacity=".85"/>`
    : '';
  const bolt = cls === 'BOLT-ACTION SNIPER'
    ? `<path d="M${bodyX + 118} 80 ${bodyX + 148} 96 ${bodyX + 142} 108 ${bodyX + 112} 92Z" fill="#1b2a25" stroke="${c}" stroke-width="2"/><circle cx="${bodyX + 150}" cy="102" r="7" fill="${c}" opacity=".8"/>`
    : '';
  const bipod = cls === 'LIGHT MACHINE GUN'
    ? `<path d="M${barrelX + 40} 124 ${barrelX + 20} 168M${barrelX + 40} 124 ${barrelX + 66} 168" stroke="${c}" stroke-width="3" opacity=".55"/>`
    : '';
  return `<svg viewBox="0 0 560 190" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="gp-body" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#53665e"/><stop offset=".45" stop-color="#20312b"/><stop offset="1" stop-color="#0b1411"/></linearGradient>
      <linearGradient id="gp-barrel" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a4b5ad"/><stop offset=".5" stop-color="#3d5049"/><stop offset="1" stop-color="#101b17"/></linearGradient>
      <radialGradient id="gp-glow"><stop offset="0" stop-color="${c}" stop-opacity=".35"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>
    </defs>
    <ellipse cx="300" cy="168" rx="240" ry="18" fill="#000" opacity=".28"/>
    <ellipse cx="350" cy="112" rx="220" ry="60" fill="url(#gp-glow)"/>
    ${stock}
    <path d="M${bodyX} 68 ${bodyX + 18} 58 ${bodyX + bodyW - 12} 60 ${bodyX + bodyW} 78 ${bodyX + bodyW - 4} 110 ${bodyX + 20} 114 ${bodyX} 96Z" fill="url(#gp-body)" stroke="${c}" stroke-width="2.4"/>
    <path d="M${bodyX + 12} 72 ${bodyX + bodyW - 24} 72 ${bodyX + bodyW - 18} 82 ${bodyX + 8} 82Z" fill="${c}" opacity=".22"/>
    <path d="M${barrelX} 76 ${muzzleX} 74 ${muzzleX} 92 ${barrelX} 94Z" fill="url(#gp-barrel)" stroke="${c}" stroke-width="2"/>
    <path d="M${barrelX + 8} 80 ${muzzleX - 4} 78" stroke="#fff" stroke-width="1" opacity=".28"/>
    ${shotgunTube}${muzzle}${mag}${grip}${optic}${bolt}${bipod}${laserLine}
    <path d="M${bodyX + 22} 98 ${bodyX + 52} 96 ${bodyX + 54} 112 ${bodyX + 26} 114Z" fill="#0d1714" stroke="${c}" stroke-width="1.8"/>
    <path d="M${bodyX + 130} 66 ${bodyX + 146} 66 ${bodyX + 146} 74 ${bodyX + 130} 74Z" fill="${c}" opacity=".7"/>
    <text x="34" y="176" fill="#72877d" font-family="Arial" font-size="8" letter-spacing="3">${gun.short} // ${attach.optic.toUpperCase()} · ${attach.barrel.toUpperCase()} · ${attach.mag.toUpperCase()} · ${attach.grip.toUpperCase()} · ${attach.muzzle.toUpperCase()}</text>
  </svg>`;
}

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
  gunshot(kind = 'rifle') {
    if (!this.enabled || !this.ctx) return;
    if (kind === 'sniper') { this.tone(70, .2, 'sawtooth', .16, -35); this.noise(.22, .16, 1800); }
    else if (kind === 'shotgun') { this.tone(92, .16, 'square', .14, -50); this.noise(.18, .17, 1100); }
    else if (kind === 'smg') { this.tone(210, .04, 'square', .06, -70); this.noise(.05, .07, 2200); }
    else if (kind === 'lmg') { this.tone(110, .07, 'square', .08, -45); this.noise(.07, .09, 1400); }
    else if (kind === 'pistol') { this.tone(160, .07, 'square', .08, -60); this.noise(.08, .08, 1700); }
    else { this.tone(140, .05, 'square', .07, -55); this.noise(.06, .08, 1800); }
  },
  play(name) {
    if (!this.enabled || !this.ctx) return;
    switch (name) {
      case 'attack': this.gunshot('rifle'); break;
      case 'hit': this.noise(.07, .1, 600); break;
      case 'ability': this.tone(420, .16, 'sawtooth', .1, 280); break;
      case 'ultimate': this.tone(120, .5, 'sawtooth', .18, 260); this.noise(.4, .12, 1200); break;
      case 'kill': this.tone(520, .12, 'triangle', .16); setTimeout(() => this.tone(780, .22, 'triangle', .13), 90); break;
      case 'death': this.tone(210, .5, 'sawtooth', .14, -140); break;
      case 'reload': this.tone(320, .04, 'square', .04); setTimeout(() => this.tone(240, .05, 'square', .04), 80); break;
      case 'reloadDone': this.tone(520, .05, 'square', .05); setTimeout(() => this.tone(680, .06, 'square', .04), 55); break;
      case 'explosion': this.tone(55, .5, 'sawtooth', .24, -25); this.noise(.5, .22, 420); break;
      case 'grenade': this.tone(460, .08, 'triangle', .08); break;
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

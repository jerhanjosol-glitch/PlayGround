import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// LOVEBOUND — Candy Blossom Garden
const $ = (selector) => document.querySelector(selector);
const canvas = $('#game');
const scene = new THREE.Scene();
scene.background = new THREE.Color('#cceaf0');
scene.fog = new THREE.Fog('#d9ebda', 34, 105);
const camera = new THREE.PerspectiveCamera(54, innerWidth / innerHeight, .1, 150);
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
scene.add(new THREE.HemisphereLight('#fff8f4', '#91b58d', 2.0));
const sun = new THREE.DirectionalLight('#fff1d2', 2.2);
sun.position.set(-12, 24, 11); sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -34; sun.shadow.camera.right = 34; sun.shadow.camera.top = 40; sun.shadow.camera.bottom = -60;
scene.add(sun);

const mat = (color, roughness = .78, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...extra });
const mats = {
  grass: mat('#b4decf'), grass2: mat('#a8d7c3'), path: mat('#efd9c8'), cream: mat('#fff4e8'),
  pink: mat('#f39ab3'), rose: mat('#e981a1'), mint: mat('#82cdb4'), lilac: mat('#b99bdc'),
  gold: mat('#f8cf78', .48, { emissive: '#5d3c15', emissiveIntensity: .12 }), dark: mat('#49394f'),
  white: mat('#fffaf8'), leaf: mat('#76b99a'), wood: mat('#aa795e'),
};
const makeMesh = (geometry, material, parent, x = 0, y = 0, z = 0) => {
  const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
const ground = makeMesh(new THREE.PlaneGeometry(150, 180), mats.grass, scene, 0, -.12, -32);
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true;
// A winding confectioner's path leads from the gate to the blossom clearing.
for (let i = 0; i < 10; i++) {
  const z = 13 - i * 7.2, x = Math.sin(i * .62) * 2.2;
  const tile = makeMesh(new THREE.CircleGeometry(4.5 + (i % 3) * .35, 40), mats.path, scene, x, -.075, z);
  tile.rotation.x = -Math.PI / 2; tile.scale.y = .76;
}
const world = new THREE.Group(); scene.add(world);
const flowers = [], trees = [], pickups = [], enemies = [], projectiles = [], particles = [];
let boss = null, started = false, paused = false, gameOver = false, interactNear = false;
let health = 5, magic = 100, petals = 0, stars = 0, camYaw = 0, camPitch = .02;
let yVelocity = 0, grounded = true, jumps = 0, dashTime = 0, invuln = 0, attackCooldown = 0;
let elapsed = 0, playerIdle = 0, combo = 0, comboTimer = 0, soundOn = false;
const keys = new Set();
const saved = (() => { try { return JSON.parse(localStorage.getItem('lovebound-save') || '{}'); } catch { return {}; } })();
let outfit = saved.outfit || 'Rose hoodie';
let unlocked = !!saved.guardian;
const collectedIds = new Set(saved.collected || []);
petals = Math.min(5, Number(saved.petals) || 0); stars = Number(saved.stars) || 0;

// Hero: a sculpted chibi character with big head, expressive face, hair, hoodie and tiny boots.
const player = new THREE.Group(); player.position.set(0, 0, 12); scene.add(player);
const avatar = new THREE.Group(); player.add(avatar);
const hoodie = makeMesh(new THREE.SphereGeometry(.52, 24, 18), mat('#ee8da9'), avatar, 0, .86, -.04); hoodie.scale.set(.9, 1.05, .72);
makeMesh(new THREE.CylinderGeometry(.34, .46, .46, 18), mat('#ef9ab1'), avatar, 0, .62, -.03);
makeMesh(new THREE.SphereGeometry(.18, 16, 12), mats.cream, avatar, 0, .82, -.48).scale.set(.85, 1.15, .35);
const head = new THREE.Group(); avatar.add(head); head.position.set(0, 1.62, -.02);
makeMesh(new THREE.SphereGeometry(.58, 28, 22), mat('#ffe3cf'), head, 0, 0, 0).scale.set(.94, 1, .9);
// Puffy chocolate-brown hair cap, side locks and bangs.
makeMesh(new THREE.SphereGeometry(.61, 24, 18, 0, Math.PI * 2, 0, Math.PI * .58), mat('#744b55'), head, 0, .16, -.03).scale.set(1.04, .82, 1);
for (const x of [-.38, -.28, -.18, .18, .28, .38]) {
  makeMesh(new THREE.CapsuleGeometry(.085, .18, 6, 10), mat('#744b55'), head, x, -.05 - Math.abs(x) * .12, -.43).rotation.z = x * .15;
}
makeMesh(new THREE.CapsuleGeometry(.09, .18, 6, 10), mat('#744b55'), head, -.52, -.18, -.18).rotation.z = .25;
makeMesh(new THREE.CapsuleGeometry(.09, .18, 6, 10), mat('#744b55'), head, .52, -.18, -.18).rotation.z = -.25;
// Face points toward -Z.
for (const x of [-.19, .19]) {
  makeMesh(new THREE.SphereGeometry(.055, 14, 10), mats.dark, head, x, -.055, -.51).scale.set(.78, 1.12, .55);
  makeMesh(new THREE.SphereGeometry(.014, 8, 8), mats.white, head, x - .018, -.028, -.552);
}
makeMesh(new THREE.SphereGeometry(.028, 10, 8), mat('#e49aa7'), head, -.31, -.19, -.49).scale.set(1.3, .55, .35);
makeMesh(new THREE.SphereGeometry(.028, 10, 8), mat('#e49aa7'), head, .31, -.19, -.49).scale.set(1.3, .55, .35);
const smile = makeMesh(new THREE.TorusGeometry(.075, .012, 8, 16, Math.PI), mat('#bd7180'), head, 0, -.16, -.515); smile.rotation.z = Math.PI;
const feet = [];
for (const x of [-.24, .24]) {
  const leg = makeMesh(new THREE.CapsuleGeometry(.11, .24, 6, 10), mat('#ffe0c9'), avatar, x, .34, -.01); leg.rotation.x = -.05;
  feet.push(makeMesh(new THREE.SphereGeometry(.22, 16, 12), mat('#fff3ef'), avatar, x, .15, -.1));
}
const arms = [];
for (const x of [-.58, .58]) {
  const arm = makeMesh(new THREE.CapsuleGeometry(.15, .34, 8, 12), mat('#ef9bb0'), avatar, x, 1.02, -.04); arm.rotation.z = x > 0 ? -.12 : .12; arms.push(arm);
  makeMesh(new THREE.SphereGeometry(.16, 12, 10), mat('#ffe3cf'), avatar, x * 1.02, .72, -.08);
}
// Heart hair clip.
makeMesh(new THREE.SphereGeometry(.105, 12, 10), mats.rose, head, -.43, .43, -.28).scale.set(1.1, .9, .45);
makeMesh(new THREE.SphereGeometry(.105, 12, 10), mats.rose, head, -.55, .38, -.28).scale.set(.9, 1.1, .45);
const wand = new THREE.Group(); avatar.add(wand); wand.position.set(.56, 1.12, -.18);
makeMesh(new THREE.CylinderGeometry(.035, .05, .72, 10), mat('#d4a875'), wand, 0, .05, 0).rotation.z = -.16;
const wandStar = makeMesh(new THREE.OctahedronGeometry(.16), mats.gold, wand, 0, .43, -.02); wandStar.material.emissive = new THREE.Color('#ffc95e');

// Momo, a tiny floating cloud-bunny companion.
const momo = new THREE.Group(); scene.add(momo);
const momoFur = mat('#fffaf7');
makeMesh(new THREE.SphereGeometry(.47, 20, 16), momoFur, momo, 0, 0, 0);
for (const x of [-.28, .28]) { const ear = makeMesh(new THREE.SphereGeometry(.17, 14, 12), momoFur, momo, x, .42, -.02); ear.scale.set(.72, 1.55, .7); }
for (const x of [-.14, .14]) makeMesh(new THREE.SphereGeometry(.035, 10, 8), mats.dark, momo, x, .05, -.43);
makeMesh(new THREE.SphereGeometry(.035, 10, 8), mats.pink, momo, 0, -.07, -.46);
const momoStar = makeMesh(new THREE.OctahedronGeometry(.14), mats.gold, momo, .48, .37, 0);

// Garden dressing: candy-colored blossom trees, bushes, and star flowers.
function makeTree(x, z, scale = 1, hue = 0) {
  const tree = new THREE.Group(); tree.position.set(x, 0, z); tree.scale.setScalar(scale); world.add(tree);
  makeMesh(new THREE.CylinderGeometry(.22, .38, 2.6, 10), mats.wood, tree, 0, 1.25, 0);
  const crownMat = mat(['#f5b0bd', '#eab9dd', '#ffe1a3', '#f8c5a4'][hue % 4]);
  for (const [px, py, pz, s] of [[0, 3.1, 0, 1.3], [-.72, 2.8, 0, .82], [.72, 2.85, .05, .86], [0, 3.7, .05, .8]]) {
    const crown = makeMesh(new THREE.SphereGeometry(s, 16, 14), crownMat, tree, px, py, pz); crown.scale.y = .82;
  }
  for (let i = 0; i < 5; i++) {
    const angle = i * Math.PI * 2 / 5, petal = makeMesh(new THREE.SphereGeometry(.18, 10, 8), mats.cream, tree, Math.cos(angle) * .65, 3.15 + Math.sin(angle) * .65, -.83);
    petal.scale.set(1, .72, .45);
  }
  trees.push(tree);
}
for (let i = 0; i < 24; i++) {
  const side = i % 2 ? 1 : -1, z = 14 - Math.floor(i / 2) * 5.3;
  makeTree(side * (9 + (i % 3) * 3.2), z, .72 + (i % 4) * .15, i % 4);
}
function makeFlower(x, z, color = '#fff3d4', size = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(size); scene.add(g);
  makeMesh(new THREE.CylinderGeometry(.025, .04, .42, 7), mats.leaf, g, 0, .2, 0);
  for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5; const p = makeMesh(new THREE.SphereGeometry(.11, 9, 8), mat(color), g, Math.cos(a) * .12, .48 + Math.sin(a) * .12, 0); p.scale.set(1.15, .78, .65); }
  makeMesh(new THREE.SphereGeometry(.08, 10, 8), mats.gold, g, 0, .48, -.04);
  flowers.push(g);
}
for (let i = 0; i < 72; i++) {
  const x = ((i * 17) % 49) - 24, z = 15 - ((i * 13) % 67);
  if (Math.abs(x - Math.sin((15 - z) / 7.2 * .62) * 2.2) > 4) makeFlower(x, z, ['#fff3d4', '#fff8f3', '#f8d5e0', '#e8d8ff'][i % 4], .65 + (i % 4) * .1);
}
// Soft hills and a welcoming garden arch.
for (const [x, z, s] of [[-30, -4, 1], [30, -15, 1.15], [-28, -38, 1.2], [28, -47, 1]]) {
  const hill = makeMesh(new THREE.SphereGeometry(12, 20, 14), mats.grass2, scene, x, 1.8, z); hill.scale.set(1.4, .45, 1.2);
}
function makeArch() {
  for (const x of [-3.6, 3.6]) makeMesh(new THREE.CylinderGeometry(.16, .22, 4.8, 10), mats.cream, scene, x, 2.35, 15);
  const beam = makeMesh(new THREE.TorusGeometry(3.6, .18, 10, 32, Math.PI), mats.rose, scene, 0, 4.65, 15); beam.rotation.z = Math.PI;
  for (const x of [-3, -1.5, 0, 1.5, 3]) makeFlower(x, 14.85, '#fff0d9', .75);
}
makeArch();

// Collectible petals and stardust are gently magnetized by proximity.
function makePickup(id, type, x, z) {
  const group = new THREE.Group(); group.position.set(x, type === 'petal' ? .86 : .72, z); group.userData = { id, type, baseY: group.position.y, phase: Math.random() * Math.PI * 2, collected: collectedIds.has(id) };
  if (type === 'petal') {
    const petalMat = mat(['#ff8fae', '#ffd07d', '#b69be5', '#89d8c0', '#f4a2ca'][Number(id.slice(-1)) % 5], .4, { emissive: '#6c2844', emissiveIntensity: .2 });
    const p = makeMesh(new THREE.SphereGeometry(.23, 16, 12), petalMat, group); p.scale.set(.7, 1.15, .32);
    p.rotation.z = -.35; const core = makeMesh(new THREE.OctahedronGeometry(.12), mats.gold, group, 0, .22, 0); core.material.emissiveIntensity = .4;
    const ring = makeMesh(new THREE.TorusGeometry(.44, .025, 8, 24), mats.cream, group, 0, -.2, 0); ring.rotation.x = Math.PI / 2;
  } else {
    const star = makeMesh(new THREE.OctahedronGeometry(.24), mats.gold, group); star.material.emissiveIntensity = .65;
    const halo = makeMesh(new THREE.TorusGeometry(.34, .018, 8, 20), mats.cream, group, 0, 0, 0); halo.rotation.x = Math.PI / 2;
  }
  group.visible = !group.userData.collected; scene.add(group); pickups.push(group); return group;
}
const petalSpots = [[-4, 5], [5, -4], [-5, -14], [4, -24], [-1, -32]];
petalSpots.forEach(([x, z], i) => makePickup(`petal-${i}`, 'petal', x, z));
const starSpots = [[-9, 9], [9, 3], [-11, -5], [10, -11], [-10, -19], [11, -23], [-8, -29], [8, -34], [0, -17], [14, -3], [-15, -12], [15, -29]];
starSpots.forEach(([x, z], i) => makePickup(`star-${i}`, 'star', x, z));

function makePoppy() {
  const group = new THREE.Group(); group.position.set(-5.4, 0, -2.6); scene.add(group);
  const dress = makeMesh(new THREE.SphereGeometry(.42, 16, 14), mat('#94cdb5'), group, 0, .72, 0); dress.scale.set(.85, 1, .7);
  makeMesh(new THREE.SphereGeometry(.36, 16, 14), mat('#ffe1ce'), group, 0, 1.48, 0);
  makeMesh(new THREE.SphereGeometry(.39, 16, 12), mat('#d988a5'), group, 0, 1.64, .02).scale.set(1.05, .6, .9);
  for (const x of [-.12, .12]) makeMesh(new THREE.SphereGeometry(.025, 8, 8), mats.dark, group, x, 1.45, -.33);
  const flower = makeMesh(new THREE.SphereGeometry(.12, 12, 10), mats.rose, group, .22, 1.85, 0);
  flower.scale.set(1.1, .7, .45); return group;
}
const npc = makePoppy();

function makeEnemy(x, z, bossMode = false) {
  const group = new THREE.Group(); group.position.set(x, 0, z); scene.add(group);
  const blobMaterial = mat(bossMode ? '#ed8db1' : '#9bd8c5', .48, { emissive: bossMode ? '#5d1836' : '#1f553d', emissiveIntensity: .09 });
  const blob = makeMesh(new THREE.SphereGeometry(bossMode ? 1.55 : .74, 22, 18), blobMaterial, group, 0, bossMode ? 1.2 : .61, 0);
  blob.scale.set(1.1, .82, .9);
  for (const ex of [-.27, .27]) {
    makeMesh(new THREE.SphereGeometry(bossMode ? .095 : .065, 10, 8), mats.dark, group, ex * (bossMode ? 2 : 1), bossMode ? 1.38 : .68, bossMode ? -.99 : -.58);
    makeMesh(new THREE.SphereGeometry(.025, 8, 8), mats.white, group, ex * (bossMode ? 2 : 1) - .02, bossMode ? 1.42 : .71, bossMode ? -1.08 : -.64);
  }
  const blush = mat('#f5a1b5');
  for (const ex of [-.56, .56]) makeMesh(new THREE.SphereGeometry(bossMode ? .13 : .09, 10, 8), blush, group, ex * (bossMode ? 1.7 : 1), bossMode ? 1.13 : .48, bossMode ? -.86 : -.53);
  if (bossMode) {
    const crown = makeMesh(new THREE.TorusGeometry(.55, .08, 8, 20), mats.gold, group, 0, 2.82, 0); crown.rotation.x = Math.PI / 2;
    for (let i = 0; i < 3; i++) makeMesh(new THREE.OctahedronGeometry(.16), mats.gold, group, (i - 1) * .48, 2.98, 0);
  }
  const e = { group, blob, hp: bossMode ? 16 : 3, maxHp: bossMode ? 16 : 3, alive: true, boss: bossMode, attack: 1.4, phase: Math.random() * 8, home: new THREE.Vector3(x, 0, z), rewarded: false };
  enemies.push(e); if (bossMode) boss = e; return e;
}
makeEnemy(6.7, 1.5); makeEnemy(-8, -10); makeEnemy(7.5, -20);
function startBoss() {
  if (boss || petals < 5) return;
  boss = makeEnemy(0, -40, true);
  $('#bossbar').classList.remove('hidden');
  $('#objective').textContent = 'Help Giggles feel better';
  $('#intro-title').textContent = 'A very big hello!';
  $('#intro-text').textContent = 'Giggles is guarding the blossom gate. A few wand sparkles might cheer them up!';
  $('#intro-card').classList.remove('hidden');
  toast('A giant jelly appeared in the clearing!');
}

function saveGame() {
  try { localStorage.setItem('lovebound-save', JSON.stringify({ petals, stars, outfit, guardian: unlocked, collected: [...collectedIds] })); } catch { /* private browsing can disable storage */ }
}
function updateHud() {
  $('#petal-count').textContent = `${petals}/5`;
  $('#quest-fill').style.width = `${petals * 20}%`;
  $('#star-count').textContent = String(stars);
  $('#health-fill').style.width = `${health * 20}%`;
  $('#health-text').textContent = `${health} / 5`;
  $('#magic-fill').style.width = `${magic}%`;
  if (!boss && petals < 5) $('#objective').textContent = 'Gather 5 flower petals';
  if (petals >= 5 && !boss) { $('#objective').textContent = 'Find the blossom clearing'; startBoss(); }
  document.querySelectorAll('.outfit[data-outfit="Star pajamas"]').forEach((el) => {
    el.classList.toggle('locked', !unlocked && stars < 12);
    el.querySelector('small').textContent = unlocked || stars >= 12 ? 'a little starlight magic' : '✧ find 12 stardust';
  });
}
let toastTimer;
function toast(message) { const el = $('#toast'); el.textContent = message; el.classList.add('show'); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.classList.remove('show'), 2300); }
function burst(position, color = '#fff0d9', count = 8, force = 1.4) {
  for (let i = 0; i < count; i++) {
    const mesh = makeMesh(new THREE.OctahedronGeometry(.07 + Math.random() * .07), mat(color, .5, { transparent: true }), scene, position.x, position.y, position.z);
    mesh.material.opacity = 1;
    particles.push({ mesh, v: new THREE.Vector3((Math.random() - .5) * force * 2, Math.random() * force, (Math.random() - .5) * force * 2), life: .65 + Math.random() * .5 });
  }
}
function collect(item) {
  if (item.userData.collected) return;
  item.userData.collected = true; item.visible = false; collectedIds.add(item.userData.id);
  if (item.userData.type === 'petal') {
    petals = Math.min(5, petals + 1); burst(item.position, '#ffb2ca', 12, 1.7); toast(`A blossom petal! ${petals} of 5 ✿`);
  } else {
    stars++; burst(item.position, '#ffe49a', 8, 1.2); toast('A little stardust! ✧');
  }
  saveGame(); updateHud();
}
function setOutfit(name) {
  outfit = name;
  const colors = { 'Rose hoodie': '#ee8da9', 'Mochi mint': '#80cbb2', 'Star pajamas': '#aaa4dc' };
  hoodie.material.color.set(colors[name] || colors['Rose hoodie']);
  hoodie.material.emissive = new THREE.Color(name === 'Star pajamas' ? '#322b72' : '#000000');
  document.querySelectorAll('.outfit').forEach((button) => button.classList.toggle('selected', button.dataset.outfit === name));
  saveGame();
}

function playPing(frequency = 660, duration = .12) {
  if (!soundOn) return;
  try { const context = new AudioContext(), oscillator = context.createOscillator(), gain = context.createGain(); oscillator.type = 'sine'; oscillator.frequency.value = frequency; gain.gain.setValueAtTime(.035, context.currentTime); gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + duration); oscillator.connect(gain); gain.connect(context.destination); oscillator.start(); oscillator.stop(context.currentTime + duration); oscillator.onended = () => context.close(); } catch { /* audio is optional */ }
}
function nearestEnemy() {
  let target = null, distance = Infinity;
  for (const enemy of enemies) if (enemy.alive) {
    const d = player.position.distanceTo(enemy.group.position);
    if (d < distance) { distance = d; target = enemy; }
  }
  return target;
}
function fireWand(power = 1) {
  if (!started || paused || gameOver || attackCooldown > 0) return;
  const target = nearestEnemy();
  const start = player.position.clone().add(new THREE.Vector3(0, 1.15, 0));
  let direction;
  if (target) direction = target.group.position.clone().add(new THREE.Vector3(0, target.boss ? 1.3 : .65, 0)).sub(start).normalize();
  else direction = new THREE.Vector3(-Math.sin(player.rotation.y), .06, -Math.cos(player.rotation.y)).normalize();
  const material = mat(power > 1 ? '#fff1aa' : '#ffe5ee', .35, { emissive: power > 1 ? '#ffb529' : '#ff6f9c', emissiveIntensity: .85 });
  const orb = makeMesh(new THREE.SphereGeometry(power > 1 ? .23 : .14, 14, 12), material, scene, start.x, start.y, start.z);
  projectiles.push({ mesh: orb, vel: direction.multiplyScalar(power > 1 ? 25 : 21), life: 1.8, damage: power });
  attackCooldown = power > 1 ? .65 : .28; playPing(power > 1 ? 880 : 620, .1);
}
function hitEnemy(enemy, damage) {
  if (!enemy.alive) return;
  enemy.hp -= damage; enemy.group.userData.hit = .18; burst(enemy.group.position.clone().add(new THREE.Vector3(0, enemy.boss ? 1.3 : .7, 0)), enemy.boss ? '#ffa9c8' : '#c9ffe3', 5, 1.2);
  combo++; comboTimer = 2.2;
  if (enemy.hp <= 0) {
    enemy.alive = false; enemy.group.visible = false; burst(enemy.group.position.clone().add(new THREE.Vector3(0, .8, 0)), enemy.boss ? '#ffe49a' : '#d8fff1', enemy.boss ? 32 : 14, enemy.boss ? 3 : 1.7);
    if (enemy.boss) {
      unlocked = true; gameOver = true; $('#bossbar').classList.add('hidden'); $('#ending-panel').classList.remove('hidden');
      $('#objective').textContent = 'Garden guardian'; saveGame(); updateHud(); playPing(1040, .3);
    } else { stars++; toast('A grumpy jelly turned into stardust!'); saveGame(); updateHud(); }
  }
}
function damagePlayer(amount) {
  if (invuln > 0 || !started || paused || gameOver) return;
  health = Math.max(0, health - amount); invuln = 1.05; updateHud(); playPing(220, .16);
  if (health <= 0) {
    health = 3; player.position.set(0, 0, 12); yVelocity = 0; toast('Momo whisked you back to the garden gate! ♡');
  }
}
function heal() {
  if (!started || paused || gameOver) return;
  if (health >= 5) { toast('Your heart is already full!'); return; }
  if (magic < 30) { toast('You need a little more magic.'); return; }
  magic -= 30; health = Math.min(5, health + 2); updateHud(); burst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), '#ffc2d7', 14, 1.7); playPing(780, .2); toast('A little love mends everything. ♡');
}
function loveBurst() {
  if (!started || paused || gameOver) return;
  if (magic < 40) { toast('Not quite enough magic yet!'); return; }
  magic -= 40; updateHud(); burst(player.position.clone().add(new THREE.Vector3(0, 1, 0)), '#fff0a5', 25, 3);
  for (const enemy of enemies) if (enemy.alive && enemy.group.position.distanceTo(player.position) < 8) hitEnemy(enemy, 3);
  playPing(920, .24); toast('Love spark! ✧');
}
function interact() {
  if (!started || paused) return;
  if (interactNear) {
    $('#intro-title').textContent = petals < 5 ? 'Poppy has a little wish' : 'Poppy is cheering you on!';
    $('#intro-text').textContent = petals < 5 ? 'Five petals will brighten the blossom gate. The shiny ones around the garden are stardust!' : 'You found every petal! Head to the blossom clearing and help Giggles.';
    $('#intro-card').classList.remove('hidden'); playPing(700, .12);
  }
}
function beginAdventure() {
  started = true; paused = false; $('#title-screen').classList.add('hidden'); $('#hud').classList.remove('hidden'); $('#controls').classList.remove('hidden');
  if (matchMedia('(pointer:coarse)').matches) $('#mobile-controls').classList.remove('hidden');
  $('#intro-card').classList.remove('hidden'); updateHud();
}
function togglePause(force) {
  if (!started || gameOver) return;
  paused = typeof force === 'boolean' ? force : !paused;
  $('#pause-panel').classList.toggle('hidden', !paused);
  if (paused) $('#wardrobe-panel').classList.add('hidden');
}
function restartAdventure() {
  petals = 0; stars = 0; health = 5; magic = 100; unlocked = false; gameOver = false; paused = false;
  collectedIds.clear(); localStorage.removeItem('lovebound-save'); location.reload();
}
function openWardrobe() {
  if (started && !paused) paused = true;
  $('#pause-panel').classList.add('hidden'); $('#wardrobe-panel').classList.remove('hidden');
}
function closeWardrobe() {
  $('#wardrobe-panel').classList.add('hidden');
  if (started) { paused = false; $('#pause-panel').classList.add('hidden'); }
}

// Keyboard and pointer controls.
window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if ([' ', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) event.preventDefault();
  keys.add(key);
  if (key === 'enter' && !started) beginAdventure();
  if (key === 'escape' || key === 'p') togglePause();
  if (key === ' ' && started && !paused && jumps < 2) { yVelocity = jumps === 0 ? 8.3 : 7.3; jumps++; grounded = false; playPing(520, .08); }
  if ((key === 'shift' || key === 'control') && started && !paused) { dashTime = .2; invuln = Math.max(invuln, .32); }
  if (key === 'q') heal(); if (key === 'f') loveBurst(); if (key === 'e') interact();
  if (key === 'j') { fireWand(); const target = nearestEnemy(); if (target) { const d = target.group.position.clone().sub(player.position); d.y = 0; if (d.lengthSq() > .01) player.rotation.y = Math.atan2(-d.x, -d.z); } }
});
window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
window.addEventListener('blur', () => keys.clear());
let pointerStart = null;
canvas.addEventListener('pointerdown', (event) => {
  pointerStart = { x: event.clientX, y: event.clientY, id: event.pointerId, moved: false };
  canvas.setPointerCapture(event.pointerId);
});
canvas.addEventListener('pointermove', (event) => {
  if (!pointerStart || pointerStart.id !== event.pointerId) return;
  const dx = event.clientX - pointerStart.x, dy = event.clientY - pointerStart.y;
  if (Math.abs(dx) + Math.abs(dy) > 3) pointerStart.moved = true;
  camYaw -= dx * .006;
  camPitch = THREE.MathUtils.clamp(camPitch + dy * .0035, -.28, .42);
  pointerStart.x = event.clientX; pointerStart.y = event.clientY;
});
canvas.addEventListener('pointerup', (event) => {
  if (pointerStart && !pointerStart.moved && event.pointerType === 'mouse' && event.button === 0) fireWand();
  pointerStart = null;
});
canvas.addEventListener('pointercancel', () => { pointerStart = null; });
canvas.addEventListener('contextmenu', (event) => event.preventDefault());
$('#start-btn').addEventListener('click', beginAdventure);
$('#pause-btn').addEventListener('click', () => togglePause());
$('#resume-btn').addEventListener('click', () => togglePause(false));
$('#restart-btn').addEventListener('click', restartAdventure);
$('#wardrobe-btn').addEventListener('click', openWardrobe);
$('#wardrobe-pause').addEventListener('click', openWardrobe);
$('#wardrobe-done').addEventListener('click', closeWardrobe);
$('#ending-btn').addEventListener('click', () => { $('#ending-panel').classList.add('hidden'); gameOver = false; beginAdventure(); });
$('#intro-close').addEventListener('click', () => $('#intro-card').classList.add('hidden'));
document.querySelectorAll('[data-close]').forEach((button) => button.addEventListener('click', () => { $('#wardrobe-panel').classList.add('hidden'); togglePause(false); }));
document.querySelectorAll('.outfit').forEach((button) => button.addEventListener('click', () => {
  const name = button.dataset.outfit;
  if (name === 'Star pajamas' && !unlocked && stars < 12) { toast('Find 12 stardust to unlock these!'); return; }
  if (name === 'Star pajamas') unlocked = true;
  setOutfit(name); updateHud();
}));
$('#sound-btn').addEventListener('click', () => { soundOn = !soundOn; $('#sound-btn').textContent = soundOn ? '♫' : '♪'; toast(soundOn ? 'A little music, please! ♫' : 'Quiet garden sounds.'); if (soundOn) playPing(); });
const joystick = $('#joystick'), joystickKnob = $('#joystick-knob');
const joystickInput = { x: 0, y: 0, id: null };
function updateJoystick(event) {
  const rect = joystick.getBoundingClientRect();
  const cx = rect.left + rect.width / 2, cy = rect.top + rect.height / 2;
  let dx = event.clientX - cx, dy = event.clientY - cy;
  const max = rect.width * .34, length = Math.hypot(dx, dy);
  if (length > max) { dx = dx / length * max; dy = dy / length * max; }
  joystickKnob.style.transform = `translate(${dx}px, ${dy}px)`;
  joystickInput.x = dx / max; joystickInput.y = dy / max;
}
joystick.addEventListener('pointerdown', (event) => { event.preventDefault(); joystickInput.id = event.pointerId; joystick.setPointerCapture(event.pointerId); updateJoystick(event); });
joystick.addEventListener('pointermove', (event) => { if (event.pointerId === joystickInput.id) updateJoystick(event); });
function releaseJoystick(event) {
  if (event.pointerId !== joystickInput.id) return;
  joystickInput.id = null; joystickInput.x = 0; joystickInput.y = 0; joystickKnob.style.transform = 'translate(0, 0)';
}
joystick.addEventListener('pointerup', releaseJoystick); joystick.addEventListener('pointercancel', releaseJoystick);
document.querySelectorAll('[data-action]').forEach((button) => button.addEventListener('pointerdown', (event) => {
  event.preventDefault(); event.stopPropagation(); const action = button.dataset.action;
  if (action === 'jump' && jumps < 2) { yVelocity = jumps === 0 ? 8.3 : 7.3; jumps++; }
  if (action === 'attack') fireWand();
  if (action === 'aim') { fireWand(); const target = nearestEnemy(); if (target) { const d = target.group.position.clone().sub(player.position); d.y = 0; if (d.lengthSq() > .01) player.rotation.y = Math.atan2(-d.x, -d.z); } }
  if (action === 'dash') { dashTime = .2; invuln = .32; }
}));

window.addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.7));
});

setOutfit(outfit);
updateHud();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), .033);
  elapsed += dt;

  if (!paused && !gameOver) {
    if (attackCooldown > 0) attackCooldown -= dt;
    if (dashTime > 0) dashTime -= dt;
    if (invuln > 0) invuln -= dt;
    if (comboTimer > 0) comboTimer -= dt; else combo = 0;
    magic = Math.min(100, magic + dt * (started ? 3.2 : 0));

    if (started) {
      let forward = 0, right = 0;
      if (keys.has('w') || keys.has('arrowup')) forward += 1;
      if (keys.has('s') || keys.has('arrowdown')) forward -= 1;
      if (keys.has('a') || keys.has('arrowleft')) right -= 1;
      if (keys.has('d') || keys.has('arrowright')) right += 1;
      forward -= joystickInput.y;
      right += joystickInput.x;
      const length = Math.hypot(forward, right);
      if (length > 0) {
        forward /= length; right /= length;
        const sin = Math.sin(camYaw), cos = Math.cos(camYaw);
        const moveX = (right * cos - forward * sin) * (dashTime > 0 ? 11.5 : 6.2) * dt;
        const moveZ = (right * sin - forward * cos) * (dashTime > 0 ? 11.5 : 6.2) * dt;
        player.position.x = THREE.MathUtils.clamp(player.position.x + moveX, -24, 24);
        player.position.z = THREE.MathUtils.clamp(player.position.z + moveZ, -54, 16);
        player.rotation.y = Math.atan2(-moveX, -moveZ);
        playerIdle += dt * 7;
        feet.forEach((foot, i) => foot.position.y = .18 + Math.abs(Math.sin(playerIdle + i * Math.PI)) * .07);
      }

      yVelocity -= 20 * dt;
      player.position.y += yVelocity * dt;
      if (player.position.y <= 0) {
        player.position.y = 0; yVelocity = 0; grounded = true; jumps = 0;
      }

      momo.position.set(player.position.x + Math.sin(elapsed * 1.8) * 1.15, 2.05 + Math.sin(elapsed * 2.2) * .16, player.position.z - 1.05);
      momo.rotation.y = Math.sin(elapsed) * .25;

      for (const item of pickups) {
        if (item.visible) {
          item.position.y = item.userData.baseY + Math.sin(elapsed * 2.2 + item.userData.phase) * .12;
          item.rotation.y += dt * 1.6;
          if (item.position.distanceTo(player.position) < 1.1) collect(item);
        }
      }

      interactNear = player.position.distanceTo(npc.position) < 2.6;
      $('#interact-hint').classList.toggle('hidden', !interactNear);

      for (const enemy of enemies) {
        if (!enemy.alive) continue;
        enemy.phase += dt;
        const bob = Math.sin(enemy.phase * (enemy.boss ? 1.4 : 2.4)) * (enemy.boss ? .12 : .06);
        enemy.group.position.y = bob;
        const distance = player.position.distanceTo(enemy.group.position);
        if (distance < (enemy.boss ? 16 : 10)) {
          const direction = player.position.clone().sub(enemy.group.position); direction.y = 0;
          if (direction.length() > .1) {
            direction.normalize();
            const speed = enemy.boss ? 1.35 : 1.05;
            if (distance > (enemy.boss ? 2.4 : 1.15)) enemy.group.position.addScaledVector(direction, speed * dt);
            enemy.group.rotation.y = Math.atan2(direction.x, direction.z);
          }
          enemy.attack -= dt;
          if (enemy.attack <= 0 && distance < (enemy.boss ? 2.8 : 1.2)) {
            damagePlayer(enemy.boss ? 2 : 1); enemy.attack = enemy.boss ? 1.25 : 1.6;
          }
        }
      }

      for (let i = projectiles.length - 1; i >= 0; i--) {
        const projectile = projectiles[i]; projectile.life -= dt;
        projectile.mesh.position.addScaledVector(projectile.vel, dt);
        let hit = false;
        for (const enemy of enemies) if (enemy.alive) {
          const target = enemy.group.position.clone(); target.y += enemy.boss ? 1.2 : .55;
          if (projectile.mesh.position.distanceTo(target) < (enemy.boss ? 1.8 : 1.05)) {
            hitEnemy(enemy, projectile.damage); hit = true; break;
          }
        }
        if (hit || projectile.life <= 0) {
          burst(projectile.mesh.position, '#fff0c9', hit ? 7 : 3, .8);
          scene.remove(projectile.mesh); projectiles.splice(i, 1);
        }
      }
    }

    for (let i = particles.length - 1; i >= 0; i--) {
      const particle = particles[i]; particle.life -= dt;
      particle.mesh.position.addScaledVector(particle.v, dt); particle.v.y -= 3.5 * dt;
      particle.mesh.material.opacity = Math.max(0, particle.life);
      particle.mesh.rotation.x += dt * 4; particle.mesh.rotation.y += dt * 5;
      if (particle.life <= 0) { scene.remove(particle.mesh); particles.splice(i, 1); }
    }

    wandStar.rotation.y += dt * 2;
    wandStar.rotation.x += dt;
  }

  updateHud();

  const cameraDistance = started ? 8.2 : 13;
  const target = started ? player.position.clone().add(new THREE.Vector3(0, 1.25, 0)) : new THREE.Vector3(0, 2.2, 5);
  const offset = started
    ? new THREE.Vector3(Math.sin(camYaw) * cameraDistance, 4.6 + camPitch * 8, Math.cos(camYaw) * cameraDistance)
    : new THREE.Vector3(8.5, 5.2, 13);
  camera.position.lerp(target.clone().add(offset), 1 - Math.pow(.001, dt));
  camera.lookAt(target);

  renderer.render(scene, camera);
}

// Give the title view a finished, live scene immediately.
$('#loading').classList.add('hidden');
animate();

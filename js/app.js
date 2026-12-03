import { HEROES, ITEMS, MODES, QUICK_CHAT } from './data.js';
import { heroArt, icon } from './art.js';
import { Arena } from './game.js';

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

const STORE_KEY = 'legends-bang-bang-profile-v1';
const defaultProfile = {
  name: 'NOVA', level: 42, rank: 'MYTHIC GLORY', stars: 32, wins: 28, matches: 47,
  coins: 86300, diamonds: 12480, selectedHero: 'aurelia', mode: 'classic',
  settings: { sound: true, autoAttack: true, showFps: false, quality: 'High' }
};
let profile = loadProfile();
let selectedHero = HEROES.find(h => h.id === profile.selectedHero) || HEROES[0];
let currentMode = MODES[profile.mode] ? profile.mode : 'classic';
let currentScreen = 'lobby';
let selectAllies = [];
let selectEnemies = [];
let selectTimer = 20;
let selectInterval = null;
let game = null;
let gameLoop = null;
let lastFrame = 0;
let activeShopCategory = 'all';
let selectedShopItem = null;
let shopOpen = false;
let pauseOpen = false;
let scoreOpen = false;
let countdownActive = false;
let resultShown = false;
let currentMatchStats = null;
let toastTimer = null;
let announceTimer = null;
let hintTimer = null;
let audioCtx = null;
let ambientRaf = 0;

function loadProfile() {
  try {
    const p = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
    return p ? { ...defaultProfile, ...p, settings: { ...defaultProfile.settings, ...(p.settings || {}) } } : { ...defaultProfile };
  } catch { return { ...defaultProfile }; }
}
function saveProfile() { try { localStorage.setItem(STORE_KEY, JSON.stringify(profile)); } catch {} }
function fmt(n) { return Number(n).toLocaleString('en-US'); }
function timeStr(s) { return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(Math.floor(s % 60)).padStart(2, '0')}`; }

/* ═══════════════════════════ AUDIO ═══════════════════════════ */
function ensureAudio() {
  if (audioCtx) return;
  try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch {}
}
function tone(freq, dur = .08, type = 'sine', vol = .035, slide = 0) {
  if (!profile.settings.sound || !audioCtx) return;
  try {
    const o = audioCtx.createOscillator(), g = audioCtx.createGain();
    o.type = type; o.frequency.value = freq;
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq + slide), audioCtx.currentTime + dur);
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination); o.start(); o.stop(audioCtx.currentTime + dur);
  } catch {}
}
function sfx(name) {
  if (!profile.settings.sound) return;
  ensureAudio();
  if (name === 'click') tone(420, .045, 'sine', .025);
  else if (name === 'attack') tone(180, .055, 'triangle', .018, -40);
  else if (name === 'hit') tone(120, .05, 'square', .012, -30);
  else if (name === 'crit') tone(260, .12, 'sawtooth', .022, 120);
  else if (name === 'cast') tone(480, .14, 'sine', .025, 160);
  else if (name === 'ability') tone(300, .18, 'triangle', .025, 100);
  else if (name === 'shield') tone(600, .22, 'sine', .025, 150);
  else if (name === 'heal') tone(660, .28, 'sine', .03, 220);
  else if (name === 'dash') tone(700, .1, 'sine', .018, -300);
  else if (name === 'kill') { tone(320, .1, 'triangle', .03, 100); setTimeout(() => tone(480, .16, 'sine', .03, 120), 80); }
  else if (name === 'tower') { tone(80, .4, 'sawtooth', .035, -30); }
  else if (name === 'wave') tone(220, .18, 'sine', .012, 40);
  else if (name === 'victory') [0, 140, 280, 430].forEach((d, i) => setTimeout(() => tone([392, 523, 659, 784][i], .45, 'sine', .04, 30), d));
  else if (name === 'defeat') [0, 160, 340].forEach((d, i) => setTimeout(() => tone([220, 185, 147][i], .5, 'triangle', .035, -20), d));
}

/* ═══════════════════════════ BACKGROUND PARTICLES ═══════════════════════════ */
function initAmbient() {
  const canvas = $('#ambient');
  const ctx = canvas.getContext('2d');
  let w = 0, h = 0, dpr = 1;
  const particles = Array.from({ length: 54 }, () => ({
    x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .4,
    vx: (Math.random() - .5) * .00012, vy: -.00005 - Math.random() * .00014,
    a: Math.random() * .5 + .12, p: Math.random() * 6
  }));
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    canvas.width = w * dpr; canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  addEventListener('resize', resize); resize();
  const draw = t => {
    ctx.clearRect(0, 0, w, h);
    for (const p of particles) {
      p.x += p.vx; p.y += p.vy;
      if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
      if (p.x < -.02) p.x = 1.02; if (p.x > 1.02) p.x = -.02;
      const tw = .55 + Math.sin(t * .001 + p.p) * .45;
      ctx.globalAlpha = p.a * tw;
      ctx.fillStyle = p.p % 3 < 1 ? '#ffe3a1' : '#a9efff';
      ctx.beginPath(); ctx.arc(p.x * w, p.y * h, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
    ambientRaf = requestAnimationFrame(draw);
  };
  ambientRaf = requestAnimationFrame(draw);
}

/* ═══════════════════════════ LOBBY ═══════════════════════════ */
function setShowcase(hero, animate = true) {
  const doSet = () => {
    $('#showcaseName').textContent = hero.name;
    $('#showcaseTitle').textContent = hero.title;
    $('#showcaseRole').textContent = `${hero.role.toUpperCase()} · ${hero.lane === 'JUNGLE' ? 'JUNGLER' : hero.lane === 'ROAM' ? 'ROAMER' : hero.lane + ' LANE'}`;
    $('#showcaseDiff').textContent = '◆'.repeat(hero.difficulty) + '◇'.repeat(3 - hero.difficulty);
    $('#showcaseLore').textContent = hero.quote;
    $('#showcaseStats').innerHTML = `
      <div><span>DAMAGE</span><i style="--v:${hero.bars.damage}%"></i></div>
      <div><span>SURVIVAL</span><i style="--v:${hero.bars.survival}%"></i></div>
      <div><span>DIFFICULTY</span><i style="--v:${hero.bars.difficulty}%"></i></div>`;
    $('#showcaseArt').innerHTML = heroArt(hero);
    const glow = $('#lobby .stage-halo');
    if (glow) glow.style.background = `radial-gradient(circle, ${hexA(hero.colors.glow, .3)} 0%, ${hexA(hero.colors.primary, .12)} 35%, transparent 68%)`;
    $('#lobby').style.setProperty('--showcase', hero.colors.primary);
  };
  if (!animate) { doSet(); return; }
  const art = $('#showcaseArt');
  art.classList.add('swap');
  setTimeout(() => { doSet(); art.classList.remove('swap'); }, 150);
}

function hexA(hex, a) {
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

function renderDock(filter = 'all') {
  const list = filter === 'all' ? HEROES : HEROES.filter(h => h.role === filter);
  $('#heroDock').innerHTML = list.map(h => `
    <button class="hero-card ${h.id === selectedHero.id ? 'active' : ''}" data-hero="${h.id}" style="--hc:${h.colors.primary}">
      <div class="hc-art">${heroArt(h)}</div><div class="hc-shade"></div>
      <span class="hc-level">LV 1</span>
      <div class="hc-copy"><small>${h.role.toUpperCase()}</small><b>${h.name}</b><div class="hc-role"><i></i><span>${h.lane}</span></div></div>
    </button>`).join('');
  $('#rosterCount').textContent = String(list.length).padStart(2, '0');
  $$('.hero-card', $('#heroDock')).forEach(el => el.addEventListener('click', () => {
    selectedHero = HEROES.find(h => h.id === el.dataset.hero);
    profile.selectedHero = selectedHero.id; saveProfile();
    renderDock(filter); setShowcase(selectedHero); sfx('click');
  }));
}

function renderStageParticles() {
  const box = $('#stageParticles');
  if (!box) return;
  box.innerHTML = Array.from({ length: 16 }, (_, i) => {
    const x = 18 + Math.random() * 64, y = 30 + Math.random() * 65;
    return `<i style="--x:${x}%;--y:${y}%;--dur:${5 + Math.random() * 7}s;animation-delay:${-Math.random() * 9}s"></i>`;
  }).join('');
}

function setMode(mode) {
  currentMode = mode;
  profile.mode = mode; saveProfile();
  $$('.mode-card').forEach(b => b.classList.toggle('selected', b.dataset.mode === mode));
  const m = MODES[mode];
  $('.play-copy b').textContent = mode === 'ranked' ? 'RANKED BATTLE' : mode === 'brawl' ? 'BRAWL ARENA' : 'ENTER BATTLE';
  $('.play-copy small').textContent = `${m.name} · ${mode === 'brawl' ? '1 LANE' : '5 VS 5'}`;
}

function initLobby() {
  setShowcase(selectedHero, false);
  renderDock();
  renderStageParticles();
  setMode(currentMode);
  updateProfileUI();
  $$('.mode-card').forEach(b => b.addEventListener('click', () => { setMode(b.dataset.mode); sfx('click'); }));
  $('#btnPlay').addEventListener('click', () => { ensureAudio(); sfx('click'); openHeroSelect(); });
  $$('.dock-filters button').forEach(b => b.addEventListener('click', () => {
    $$('.dock-filters button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); renderDock(b.dataset.filter); sfx('click');
  }));
  $$('.rail-btn').forEach(b => b.addEventListener('click', () => {
    const nav = b.dataset.nav; sfx('click');
    if (nav === 'play') return;
    if (nav === 'heroes') openHeroesModal();
    else if (nav === 'skins') openSkinsModal();
    else if (nav === 'store') openStoreModal();
    else if (nav === 'events') openEventsModal();
    else if (nav === 'help') openHelpModal();
  }));
  $('#btnSettings').addEventListener('click', openSettingsModal);
  $('#btnProfile').addEventListener('click', openProfileModal);
  $('#btnViewHero').addEventListener('click', () => openHeroDetailModal(selectedHero));
  $('#btnViewSkins').addEventListener('click', () => openSkinsModal(selectedHero));
  $('#btnRankInfo').addEventListener('click', () => showModal('RANKED SEASON', 'MYTHIC GLORY', `<div class="help-card"><b>MYTHIC GLORY · 32 ★</b><p>Win ranked matches to earn stars. At 50 stars you enter Legend tier. The season ends in 42 days. Your current placement: <b style="color:#e4b96d">Top 8%</b>.</p></div>`));
  $('#btnMail').addEventListener('click', () => showModal('MAIL', 'SYSTEM MESSAGES', `<div class="help-card"><b>Season 36 has begun</b><p>Claim your season rewards from the Events panel. Welcome back, Nova.</p></div>`));
  $('#btnDiamonds').addEventListener('click', () => openStoreModal());
  $('#btnCoins').addEventListener('click', () => openStoreModal());
  $('#btnResultLobby').addEventListener('click', returnToLobby);
  $('#btnResultAgain').addEventListener('click', () => { hideResult(); startMatch(); });
  bindGlobal();
  setInterval(() => { if (currentScreen === 'lobby') updateClock(); }, 30000);
  updateClock();
}

function updateProfileUI() {
  const [diamondBtn, coinBtn] = $$('.currency');
  if (diamondBtn) $('span', diamondBtn).textContent = fmt(profile.diamonds);
  if (coinBtn) $('span', coinBtn).textContent = fmt(profile.coins);
  $('.profile-copy b').textContent = profile.name;
  $('.profile-copy small').textContent = `${profile.rank.split(' ')[0]} · ${profile.stars} ★`;
  $('#profileAvatar').textContent = profile.name[0];
}

function updateClock() {
  const chip = $('.season-days');
  if (chip) chip.textContent = '42d left';
}

/* ═══════════════════════════ HERO SELECT ═══════════════════════════ */
function pickTeams() {
  const pool = [...HEROES].filter(h => h.id !== selectedHero.id).sort(() => Math.random() - .5);
  selectAllies = pool.slice(0, 4);
  selectEnemies = [...pool].sort(() => Math.random() - .5);
}

function openHeroSelect() {
  currentScreen = 'heroSelect';
  switchScreen('heroSelect');
  pickTeams();
  selectTimer = 20;
  renderSelectTeam();
  renderPool();
  updateSelectHero(selectedHero);
  clearInterval(selectInterval);
  selectInterval = setInterval(() => {
    selectTimer--;
    $('#selectTimer').textContent = selectTimer;
    if (selectTimer <= 0) { clearInterval(selectInterval); startMatch(); }
  }, 1000);
  $('#selectTimer').textContent = selectTimer;
}

function laneFor(h) {
  return h.role === 'Fighter' ? 'EXP' : h.role === 'Marksman' ? 'GOLD' : h.role === 'Mage' ? 'MID' : h.role === 'Assassin' ? 'JUNGLE' : h.role === 'Tank' ? 'ROAM' : 'ROAM';
}

function teamSlotHTML(h, lane, isYou = false) {
  return `<div class="team-slot ${isYou ? 'you' : ''}">
    <div class="ts-art">${heroArt(h)}</div>
    <div class="ts-copy"><b>${isYou ? 'NOVA' : h.name}</b><span>${h.role.toUpperCase()}</span></div>
    <span class="ts-lane">${lane}</span>
  </div>`;
}

function renderSelectTeam() {
  const allies = [selectedHero, ...selectAllies];
  $('#allySlots').innerHTML = allies.map((h, i) => teamSlotHTML(h, laneFor(h), i === 0)).join('') + `
    <div class="team-slot empty"><div class="ts-art">+</div><div class="ts-copy"><b>OPEN SLOT</b><span>INVITE ALLY</span></div></div>`;
  $('#enemySlots').innerHTML = selectEnemies.map(h => teamSlotHTML(h, laneFor(h))).join('');
}

function renderPool(role = 'all') {
  const list = role === 'all' ? HEROES : HEROES.filter(h => h.role === role);
  $('#selectPool').innerHTML = list.map(h => `
    <button class="pool-card ${h.id === selectedHero.id ? 'selected' : ''}" data-hero="${h.id}" style="--hc:${h.colors.primary}">
      <div class="pc-art">${heroArt(h)}</div>
      <div class="pc-copy"><small>${h.role.toUpperCase()}</small><b>${h.name}</b></div>
    </button>`).join('');
  $$('.pool-card').forEach(el => el.addEventListener('click', () => {
    const h = HEROES.find(x => x.id === el.dataset.hero);
    if (!h) return;
    selectedHero = h;
    profile.selectedHero = h.id; saveProfile();
    updateSelectHero(h);
    renderPool(role);
    renderSelectTeam();
    sfx('click');
  }));
}

function updateSelectHero(hero) {
  const art = $('#selectArt');
  art.classList.add('swap');
  setTimeout(() => {
    art.innerHTML = heroArt(hero);
    art.classList.remove('swap');
  }, 100);
  $('#selectName').textContent = hero.name;
  $('#selectTitle').textContent = hero.title;
  $('#selectRole').textContent = `${hero.role.toUpperCase()} · ${laneFor(hero)} LANE`;
  $('#selectQuote').textContent = hero.quote;
  $('#lockName').textContent = hero.name;
  $('#selectStats').innerHTML = `
    <div><span>DAMAGE</span><b>${hero.bars.damage}</b></div>
    <div><span>SURVIVAL</span><b>${hero.bars.survival}</b></div>
    <div><span>DIFFICULTY</span><b>${hero.difficulty}/3</b></div>
    <div><span>LANE</span><b>${laneFor(hero)}</b></div>`;
  $('#selectSkills').innerHTML = hero.abilities.map(a => `
    <div class="skill-chip" title="${a.name}: ${a.desc}">
      <div class="sc-icon" style="--accent:${a.color}">${icon(a.icon)}</div>
      <span>${a.name.split(' ')[0]}</span>
    </div>`).join('');
  const bg = $('#selectBg');
  bg.style.background = `radial-gradient(circle at 50% 38%, ${hexA(hero.colors.primary, .2)}, transparent 34%), radial-gradient(ellipse at 50% 90%, ${hexA(hero.colors.secondary, .18)}, transparent 55%), linear-gradient(135deg,#071018,#0b1b22 45%,#061016)`;
  $('#selectGlow').style.background = `radial-gradient(circle, ${hexA(hero.colors.glow, .25)}, transparent 65%)`;
}

function lockIn() {
  clearInterval(selectInterval);
  sfx('click');
  startMatch();
}

/* ═══════════════════════════ SCREEN MANAGEMENT ═══════════════════════════ */
function switchScreen(name) {
  currentScreen = name;
  $$('.screen').forEach(s => s.classList.remove('active'));
  const map = { lobby: 'lobby', heroSelect: 'heroSelect', match: 'matchScreen' };
  $('#' + map[name]).classList.add('active');
  if (name !== 'match') {
    if (game) { game.destroy(); game = null; }
    if (gameLoop) { cancelAnimationFrame(gameLoop); gameLoop = null; }
  }
}

function bindGlobal() {
  $('#btnSelectBack').addEventListener('click', () => { clearInterval(selectInterval); switchScreen('lobby'); currentScreen = 'lobby'; });
  $('#btnLock').addEventListener('click', lockIn);
  $$('#poolFilters button').forEach(b => b.addEventListener('click', () => {
    $$('#poolFilters button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); renderPool(b.dataset.role); sfx('click');
  }));
  $('#modalClose').addEventListener('click', closeModal);
  $('#modalLayer').addEventListener('click', e => { if (e.target.id === 'modalLayer') closeModal(); });
  $('#btnAttack').addEventListener('click', () => { game?.manualAttack(); });
  $('#btnRecall').addEventListener('click', () => game?.startRecall());
  $('#btnHeal').addEventListener('click', () => game?.useHeal());
  $('#btnShop').addEventListener('click', () => openShop());
  $('#btnCloseShop').addEventListener('click', closeShop);
  $('#btnScoreboard').addEventListener('click', toggleScoreboard);
  $('#btnCloseScore').addEventListener('click', () => toggleScoreboard(false));
  $('#btnPause').addEventListener('click', openPauseMenu);
  $('#btnQuickChat').addEventListener('click', openQuickChat);
  $('#btnMiniExpand').addEventListener('click', () => showToast('Minimap: click a lane to ping it (coming in the next patch)'));
  $$('#shopTabs button').forEach(b => b.addEventListener('click', () => {
    $$('#shopTabs button').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); activeShopCategory = b.dataset.cat; renderShopGrid();
  }));
  $('#btnSell').addEventListener('click', () => {
    if (!game || !game.player.items.length) return;
    game.sellItem(game.player.items.length - 1); renderShop();
  });
  addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if ($('#modalLayer').classList.contains('show')) { closeModal(); return; }
      if (shopOpen) { closeShop(); return; }
      if (scoreOpen) { toggleScoreboard(false); return; }
      if (currentScreen === 'match' && game && !game.ended) openPauseMenu();
    }
    if (e.key === 'Tab' && currentScreen === 'match') { e.preventDefault(); toggleScoreboard(); }
  });
  document.addEventListener('pointerdown', () => { if (!audioCtx) ensureAudio(); }, { once: true });
  addEventListener('resize', () => { game?.resize(); });
}

/* ═══════════════════════════ MATCH FLOW ═══════════════════════════ */
function startMatch() {
  clearInterval(selectInterval);
  if (game) { game.destroy(); game = null; }
  if (gameLoop) { cancelAnimationFrame(gameLoop); gameLoop = null; }
  switchScreen('match');
  currentScreen = 'match';
  resultShown = false; shopOpen = false; pauseOpen = false; scoreOpen = false; countdownActive = true;
  selectedShopItem = null;
  $('#resultScreen').classList.remove('show', 'defeat');
  $('#scoreboard').classList.remove('show');
  $('#shop').classList.remove('show');
  $('#statusToast').classList.remove('show');
  $('#killFeed').innerHTML = '';
  $('#announce').classList.remove('show');
  closeModal(true);

  game = new Arena($('#gameCanvas'), selectedHero.id, currentMode, {
    hud: updateHud,
    announce: showAnnounce,
    toast: showStatus,
    killfeed: addKillFeed,
    damage: flashDamage,
    playerDeath: () => { showStatus('You have fallen — respawning at base.'); },
    respawn: () => { $('#respawnScreen').classList.remove('show'); },
    levelup: level => showStatus(`Level ${level} reached!`),
    shop: () => openShop(),
    sfx,
    end: showResult
  });
  if (new URLSearchParams(location.search).has('debug')) window.__arena = game;
  buildAbilities();
  $('#ppAvatar').textContent = selectedHero.name[0];
  $('#ppName').textContent = selectedHero.name;
  $('#ppRole').textContent = selectedHero.role.toUpperCase();
  $('#ppAvatar').style.background = `radial-gradient(circle at 35% 25%, ${hexA(selectedHero.colors.primary, .9)}, ${selectedHero.colors.dark})`;
  game.paused = true;
  updateHud(game.getHud());
  runCountdown();
  startLoop();
  clearTimeout(hintTimer);
  $('#matchHint').style.opacity = '1';
  hintTimer = setTimeout(() => { $('#matchHint').style.opacity = '0'; }, 17000);
}

function startLoop() {
  if (gameLoop) cancelAnimationFrame(gameLoop);
  lastFrame = performance.now();
  const step = ts => {
    if (!game) return;
    const dt = Math.min((ts - lastFrame) / 1000, .05);
    lastFrame = ts;
    game.update(dt || 0);
    gameLoop = requestAnimationFrame(step);
  };
  gameLoop = requestAnimationFrame(step);
}

let countdownTimers = [];
function runCountdown() {
  countdownTimers.forEach(clearTimeout); countdownTimers = [];
  const overlay = $('#countdownOverlay');
  const num = $('#countdownNumber');
  overlay.classList.add('show');
  num.textContent = '3';
  countdownActive = true;
  const mark = (ms, value) => countdownTimers.push(setTimeout(() => {
    num.textContent = value;
    if (value === 'FIGHT') num.style.fontSize = '24px';
    else num.style.fontSize = '';
    sfx(value === 'FIGHT' ? 'kill' : 'click');
  }, ms));
  mark(850, '2'); mark(1700, '1'); mark(2550, 'FIGHT');
  countdownTimers.push(setTimeout(() => {
    overlay.classList.remove('show');
    countdownActive = false;
    if (game) { game.paused = false; game.lastCombat = game.time - 10; }
    syncPause();
    showAnnounce({ title: 'BATTLE START', sub: currentMode === 'brawl' ? 'ONE LANE. ONE CHANCE.' : 'DESTROY THE ENEMY CORE' });
    sfx('wave');
  }, 3300));
}

function syncPause() {
  if (!game) return;
  game.paused = countdownActive || shopOpen || pauseOpen || resultShown || modalOpen || game.ended;
}

/* ═══════════════════════════ HUD ═══════════════════════════ */
function buildAbilities() {
  const hero = game.player.hero;
  const cluster = $('#abilityCluster');
  cluster.innerHTML = hero.abilities.map((a, i) => `
    <button class="ability-btn ab-${i}" data-slot="${i}" style="--accent:${a.color}" title="${a.name} · ${a.desc}">
      ${icon(a.icon)}
      <span class="ab-key">${a.key}</span>
      <span class="ab-cd">0</span>
      <span class="ab-name">${a.name}</span>
    </button>`).join('');
  $$('.ability-btn', cluster).forEach(btn => btn.addEventListener('click', () => {
    ensureAudio(); game?.castSlot(Number(btn.dataset.slot));
  }));
}

function updateHud(h) {
  if (!h || !game) return;
  const p = h.player;
  $('#blueScore').textContent = h.kills.blue;
  $('#redScore').textContent = h.kills.red;
  $('#matchTimer').textContent = timeStr(h.time);
  $('#minimapTime').textContent = timeStr(h.time);
  $('#ppLevel').textContent = p.level;
  $('#ppHp').style.width = `${p.hpPct * 100}%`;
  $('#ppHp').style.background = p.hpPct < .3 ? 'linear-gradient(90deg,#c53d4c,#ff7d7d)' : '';
  $('#ppXp').style.width = `${clamp(p.xpPct, 0, 1) * 100}%`;
  $('#ppGold').textContent = fmt(p.gold);
  $('#statK').textContent = p.kills; $('#statD').textContent = p.deaths; $('#statA').textContent = p.assists; $('#statCS').textContent = p.cs;
  $('#objectiveName').textContent = h.objective.name;
  $('#objectiveTimer').textContent = h.objective.time;
  $('#objectiveState').textContent = h.objective.state;
  if (h.objective.name === 'TURTLE' || h.objective.name === 'LORD') $('#objectiveState').textContent = h.objective.state;
  $('#objectiveState').textContent = h.objective.state;
  const respawn = $('#respawnScreen');
  if (!p.alive && !resultShown) {
    respawn.classList.add('show');
    $('#respawnTimer').textContent = Math.max(0, p.respawn);
  } else respawn.classList.remove('show');
  const rec = $('#recallCd');
  if (rec) rec.style.transform = `scaleX(${p.recall > 0 ? clamp(p.recall / 4, 0, 1) : 0})`;
  const heal = $('#healCd');
  if (heal) heal.style.transform = `scaleX(${clamp(p.healCd / 45, 0, 1)})`;
  $$('.ability-btn', $('#abilityCluster')).forEach((btn, i) => {
    const c = p.cooldowns[i];
    if (!c) return;
    btn.classList.toggle('locked', !c.unlocked);
    btn.classList.toggle('cooling', c.rem > 0);
    const cd = $('.ab-cd', btn);
    if (cd) {
      cd.textContent = c.rem > 0 ? (c.rem >= 1 ? Math.ceil(c.rem) : c.rem.toFixed(1)) : '';
      cd.style.setProperty('--p', `${c.pct * 360}deg`);
    }
  });
  if (scoreOpen) renderScoreboard();
}

function showAnnounce({ title, sub }) {
  const el = $('#announce');
  el.innerHTML = `${title}${sub ? `<small>${sub}</small>` : ''}`;
  el.classList.add('show');
  clearTimeout(announceTimer);
  announceTimer = setTimeout(() => el.classList.remove('show'), 3200);
}

function showStatus(text) {
  const el = $('#statusToast');
  if (!el) return;
  el.textContent = text;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2300);
}

function addKillFeed(data) {
  const feed = $('#killFeed');
  if (!feed) return;
  const kTeam = data.killer.team === 'blue' ? 'k-blue' : data.killer.team === 'red' ? 'k-red' : '';
  const vTeam = data.victim.team === 'blue' ? 'k-blue' : 'k-red';
  const row = document.createElement('div');
  row.className = 'kill-item';
  row.innerHTML = `<span class="${kTeam}">${data.killer.name}</span><b>⚔</b><span class="${vTeam}">${data.victim.name}</span>`;
  feed.prepend(row);
  while (feed.children.length > 4) feed.lastChild.remove();
  setTimeout(() => row.remove(), 6500);
}

function flashDamage(amount) {
  const el = $('#damageVignette');
  if (!el) return;
  el.style.opacity = clamp(.15 + amount * .45, .12, .7);
  setTimeout(() => { el.style.opacity = 0; }, 190);
}

/* ═══════════════════════════ SCOREBOARD ═══════════════════════════ */
function toggleScoreboard(force) {
  if (!game || resultShown) return;
  scoreOpen = force === undefined ? !scoreOpen : force;
  $('#scoreboard').classList.toggle('show', scoreOpen);
  if (scoreOpen) renderScoreboard();
  sfx('click');
}

function renderScoreboard() {
  if (!game) return;
  const s = game.getScoreboard();
  const row = (h) => `<div class="sb-row ${h.isPlayer ? 'you' : ''}">
    <div class="sb-hero"><i>${h.name[0]}</i><span>${h.name}</span></div>
    <em>${h.hero.name.slice(0, 7)}</em>
    <b>${h.kills}</b><b>${h.deaths}</b><b>${h.assists}</b>
    <span class="sb-items">${Array.from({ length: h.items }, () => '<i></i>').join('')}</span>
  </div>`;
  const labels = `<div class="sb-row sb-labels"><div class="sb-hero">PLAYER</div><em>HERO</em><b>K</b><b>D</b><b>A</b><span class="sb-items">IT</span></div>`;
  $('#sbBlue').innerHTML = labels + s.blue.map(row).join('');
  $('#sbRed').innerHTML = labels + s.red.map(row).join('');
  $('#sbBlueKills').textContent = `${game.kills.blue} KILLS`;
  $('#sbRedKills').textContent = `${game.kills.red} KILLS`;
  $('#sbGold').textContent = `TEAM GOLD ${fmt(Math.floor(game.teamGold.blue))} — ${fmt(Math.floor(game.teamGold.red))}`;
}

/* ═══════════════════════════ SHOP ═══════════════════════════ */
function openShop() {
  if (!game || game.ended || resultShown) return;
  shopOpen = true;
  selectedShopItem = selectedShopItem || ITEMS[0];
  $('#shop').classList.add('show');
  syncPause();
  renderShop();
  sfx('click');
}
function closeShop() {
  shopOpen = false;
  $('#shop').classList.remove('show');
  syncPause();
}
function statLine(key, val) {
  const label = { atk: 'Attack', hp: 'Health', armor: 'Armor', cdr: 'Cooldown Reduction', crit: 'Crit Chance', lifesteal: 'Lifesteal', speed: 'Move Speed', magic: 'Magic Amplification' }[key] || key;
  const percent = ['cdr', 'crit', 'lifesteal'].includes(key);
  return `<div><span>${label}</span><b>+${val}${percent ? '%' : ''}</b></div>`;
}
function renderShop() {
  if (!game) return;
  const h = game.player;
  const recommended = (game && h.hero.role) || 'Fighter';
  $('#shopGold').textContent = fmt(Math.floor(h.gold));
  $('#buildCount').textContent = `${h.items.length} / 6`;
  $('#buildTip').textContent = `Recommended for ${h.hero.role}: ${['warriorboots', 'bloodlust', 'despair'].map(id => ITEMS.find(i => i.id === id)?.name).filter(Boolean).join(', ')}. Buy items to power up your legend.`;
  $('#buildSlots').innerHTML = Array.from({ length: 6 }, (_, i) => {
    const item = h.items[i];
    return item
      ? `<div class="build-slot filled" data-sell="${i}" title="Sell ${item.name}">${icon(item.icon)}<small>${item.name}</small></div>`
      : `<div class="build-slot">+</div>`;
  }).join('');
  $$('#buildSlots .filled').forEach(el => el.addEventListener('click', () => {
    selectedSellIndex = Number(el.dataset.sell);
    $('#btnSell').disabled = false;
    sfx('click');
    showStatus(`${h.items[selectedSellIndex].name} selected — press SELL to recover 70%.`);
  }));
  $('#btnSell').disabled = !h.items.length;
  renderShopGrid();
  renderShopDetail();
}
let selectedSellIndex = -1;
function renderShopGrid() {
  if (!game) return;
  const h = game.player;
  const list = activeShopCategory === 'all' ? ITEMS : ITEMS.filter(i => i.cat === activeShopCategory);
  $('#shopGrid').innerHTML = list.map(item => {
    const can = h.gold >= item.cost && h.items.length < 6;
    return `<button class="item-card ${can ? '' : 'cant-afford'} ${selectedShopItem?.id === item.id ? 'selected' : ''}" data-item="${item.id}">
      ${h.items.some(i => i.id === item.id) ? '<em>OWNED</em>' : ''}
      <div class="item-icon">${icon(item.icon)}</div>
      <b>${item.name}</b><span><i class="coin"></i>${fmt(item.cost)}</span>
    </button>`;
  }).join('');
  $$('#shopGrid .item-card').forEach(el => el.addEventListener('click', () => {
    selectedShopItem = ITEMS.find(i => i.id === el.dataset.item);
    renderShopGrid(); renderShopDetail(); sfx('click');
  }));
}
function renderShopDetail() {
  const h = game?.player;
  if (!h || !selectedShopItem) {
    $('#shopDetail').innerHTML = `<div class="empty-detail"><span>◈</span><p>Select an item to inspect its power.</p></div>`;
    return;
  }
  const item = selectedShopItem;
  const canBuy = h.gold >= item.cost && h.items.length < 6;
  $('#shopDetail').innerHTML = `
    <div class="detail-title"><div class="item-icon">${icon(item.icon)}</div><div><b>${item.name}</b><small>${item.cat.toUpperCase()} EQUIPMENT</small></div></div>
    <p class="detail-desc">${item.desc}</p>
    <div class="detail-stats">${Object.entries(item.stats || {}).map(([k, v]) => statLine(k, v)).join('')}</div>
    <button class="buy-btn" id="btnBuyItem" ${canBuy ? '' : 'disabled'}>${h.items.length >= 6 ? 'BUILD FULL' : `PURCHASE · ${fmt(item.cost)}`}</button>`;
  $('#btnBuyItem')?.addEventListener('click', () => {
    const res = game.buyItem(item.id);
    if (!res.ok) { showStatus(res.msg); sfx('hit'); }
    else { sfx('cast'); renderShop(); }
  });
}

/* ═══════════════════════════ QUICK CHAT / PAUSE ═══════════════════════════ */
function openQuickChat() {
  if (!game || game.ended) return;
  showModal('TEAM COMMS', 'QUICK CHAT', `<div class="quick-chat-grid">${QUICK_CHAT.map((q, i) => `<button class="quick-chat-btn" data-chat="${i}">${q}</button>`).join('')}</div>`);
  $$('.quick-chat-btn').forEach(b => b.addEventListener('click', () => {
    const q = QUICK_CHAT[Number(b.dataset.chat)];
    closeModal();
    showStatus(`NOVA: ${q}`);
    const feed = $('#killFeed');
    const row = document.createElement('div');
    row.className = 'kill-item';
    row.innerHTML = `<span class="k-blue">NOVA</span><span style="color:#d8c8aa">${q}</span>`;
    feed.prepend(row);
    setTimeout(() => row.remove(), 6000);
    sfx('click');
  }));
}

function openPauseMenu() {
  if (!game || game.ended) return;
  pauseOpen = true;
  game.paused = true;
  showModal('MATCH PAUSED', 'BATTLE MENU', `
    <div class="pause-summary">
      <div><small>TIME</small><b>${timeStr(game.time)}</b></div>
      <div><small>SCORE</small><b>${game.kills.blue} — ${game.kills.red}</b></div>
      <div><small>LEVEL</small><b>${game.player.level}</b></div>
      <div><small>GOLD</small><b>${fmt(Math.floor(game.player.gold))}</b></div>
    </div>
    <div class="pause-actions">
      <button class="menu-action primary" data-action="resume"><span>▶</span><div><b>RESUME BATTLE</b><small>Return to the arena</small></div></button>
      <button class="menu-action" data-action="settings"><span>⚙</span><div><b>SETTINGS</b><small>Audio, controls, graphics</small></div></button>
      <button class="menu-action" data-action="surrender"><span>⚑</span><div><b>SURRENDER</b><small>Concede this match</small></div></button>
      <button class="menu-action danger" data-action="quit"><span>✕</span><div><b>LEAVE MATCH</b><small>Return to the lobby</small></div></button>
    </div>`);
  $$('.menu-action').forEach(btn => btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    if (action === 'resume') closeModal();
    else if (action === 'settings') openSettingsModal();
    else if (action === 'surrender') { closeModal(); if (game) game.endMatch('red'); }
    else if (action === 'quit') { closeModal(); returnToLobby(); }
  }));
}

function openSettingsModal() {
  const s = profile.settings;
  showModal('SYSTEM', 'SETTINGS', `
    <div class="settings-row"><label><b>Sound effects</b><small>Abilities, hits, and battle feedback</small></label><button class="toggle ${s.sound ? 'on' : ''}" data-setting="sound"></button></div>
    <div class="settings-row"><label><b>Auto attack</b><small>Attack nearby enemies automatically</small></label><button class="toggle ${s.autoAttack ? 'on' : ''}" data-setting="autoAttack"></button></div>
    <div class="settings-row"><label><b>Battle hints</b><small>Show control reminders during battle</small></label><button class="toggle on" data-setting="hints"></button></div>
    <div class="settings-row"><label><b>Graphics quality</b><small>Visual effects density</small></label><select class="settings-select" id="qualitySelect"><option ${s.quality === 'High' ? 'selected' : ''}>High</option><option ${s.quality === 'Balanced' ? 'selected' : ''}>Balanced</option><option ${s.quality === 'Battery Saver' ? 'selected' : ''}>Battery Saver</option></select></div>
    <div class="settings-row"><label><b>Control scheme</b><small>Tap joystick or WASD / arrow keys</small></label><span class="settings-value">HYBRID</span></div>
    <p class="settings-note">This is a fan-made tribute. All heroes, maps, and artwork are original creations inspired by the mobile MOBA genre.</p>`);
  $$('.toggle[data-setting]').forEach(btn => btn.addEventListener('click', () => {
    const key = btn.dataset.setting;
    if (key === 'hints') { btn.classList.toggle('on'); return; }
    profile.settings[key] = !profile.settings[key];
    btn.classList.toggle('on', profile.settings[key]);
    saveProfile(); sfx('click');
  }));
  $('#qualitySelect')?.addEventListener('change', e => { profile.settings.quality = e.target.value; saveProfile(); });
}

/* ═══════════════════════════ RESULT ═══════════════════════════ */
function showResult(data) {
  if (resultShown) return;
  resultShown = true;
  currentMatchStats = data;
  game.paused = true;
  const win = data.playerWon;
  const rs = $('#resultScreen');
  rs.classList.add('show');
  rs.classList.toggle('defeat', !win);
  $('#resultKicker').textContent = win ? 'VICTORY' : 'DEFEAT';
  $('#resultTitle').textContent = win ? 'GLORIOUS' : 'FALLEN';
  $('#resultSub').textContent = win ? 'The Dawn Guard conquers the arena.' : 'The Nightfall claims this battle. Rise again.';
  $('#resultHero').innerHTML = heroArt(data.player.hero);
  $('#resKills').textContent = data.player.kills;
  $('#resDeaths').textContent = data.player.deaths;
  $('#resAssists').textContent = data.player.assists;
  $('#resDamage').textContent = fmt(data.playerDamage);
  const bp = win ? 120 : 40;
  const xp = win ? 80 : 30;
  $('#resBp').textContent = bp;
  $('#resXp').textContent = xp;
  $('#resRank').textContent = win ? '+1 ★' : '−1 ★';
  const mvp = data.mvp;
  const badge = $('.mvp-badge');
  if (badge) {
    badge.innerHTML = `<span>${mvp?.isPlayer ? 'MVP' : 'ACE'}</span><small>${mvp?.isPlayer ? 'MATCH' : (mvp?.name || 'BATTLE').toUpperCase()}</small>`;
  }
  profile.matches++;
  if (win) profile.wins++;
  profile.stars = clamp(profile.stars + (win ? 1 : -1), 0, 50);
  profile.coins += bp;
  saveProfile(); updateProfileUI();
  sfx(win ? 'victory' : 'defeat');
}

function hideResult() {
  $('#resultScreen').classList.remove('show', 'defeat');
  resultShown = false;
  syncPause();
}

function returnToLobby() {
  hideResult();
  clearInterval(selectInterval);
  countdownTimers.forEach(clearTimeout);
  countdownActive = false;
  shopOpen = false; pauseOpen = false; scoreOpen = false;
  closeModal(true);
  if (game) { game.destroy(); game = null; }
  if (gameLoop) { cancelAnimationFrame(gameLoop); gameLoop = null; }
  currentScreen = 'lobby';
  switchScreen('lobby');
  updateProfileUI();
  setShowcase(selectedHero, false);
}

/* ═══════════════════════════ MODALS / NAV ═══════════════════════════ */
let modalOpen = false;
function showModal(kicker, title, body) {
  $('#modalKicker').textContent = kicker;
  $('#modalTitle').textContent = title;
  $('#modalBody').innerHTML = body;
  $('#modalLayer').classList.add('show');
  modalOpen = true;
  syncPause();
}
function closeModal(force = false) {
  if (!modalOpen && !force) return;
  $('#modalLayer').classList.remove('show');
  modalOpen = false;
  if (pauseOpen) pauseOpen = false;
  syncPause();
}

function openHeroesModal() {
  showModal('THE ROSTER', 'CHOOSE YOUR LEGEND', `
    <div class="hero-modal-grid">${HEROES.map(h => `
      <button class="modal-hero-card" data-hero="${h.id}" style="--hc:${h.colors.primary}">
        <div class="mhc-art">${heroArt(h)}</div>
        <div class="mhc-copy"><small>${h.role.toUpperCase()}</small><b>${h.name}</b><span>${h.title}</span></div>
        <i class="mhc-diff">${'◆'.repeat(h.difficulty)}${'◇'.repeat(3 - h.difficulty)}</i>
      </button>`).join('')}</div>`);
  $$('.modal-hero-card').forEach(el => el.addEventListener('click', () => {
    const h = HEROES.find(x => x.id === el.dataset.hero);
    openHeroDetailModal(h);
  }));
}

function openHeroDetailModal(hero) {
  showModal(`${hero.role.toUpperCase()} · ${laneFor(hero)} LANE`, hero.name, `
    <div class="hero-detail-modal">
      <div class="hd-art" style="background:radial-gradient(circle at 50% 35%,${hexA(hero.colors.primary, .25)},transparent 65%)">${heroArt(hero)}</div>
      <div class="hd-info">
        <div class="hd-title"><small>${hero.title}</small><span class="diff">${'◆'.repeat(hero.difficulty)}${'◇'.repeat(3 - hero.difficulty)}</span></div>
        <p class="hd-lore">${hero.lore}</p>
        <div class="hd-bars">
          <div><span>DAMAGE</span><i style="--v:${hero.bars.damage}%"></i></div>
          <div><span>SURVIVAL</span><i style="--v:${hero.bars.survival}%"></i></div>
          <div><span>DIFFICULTY</span><i style="--v:${hero.bars.difficulty}%"></i></div>
        </div>
        <div class="hd-passive"><span>PASSIVE</span><b>${hero.passive.name}</b><p>${hero.passive.desc}</p></div>
      </div>
    </div>
    <div class="hd-skills">${hero.abilities.map(a => `<div class="hd-skill"><div class="sc-icon" style="--accent:${a.color}">${icon(a.icon)}</div><div><b>${a.key} · ${a.name}</b><p>${a.desc}</p></div></div>`).join('')}</div>
    <button class="modal-cta" id="btnChooseHero">SELECT THIS LEGEND</button>`);
  $('#btnChooseHero')?.addEventListener('click', () => {
    selectedHero = hero; profile.selectedHero = hero.id; saveProfile();
    closeModal(); setShowcase(hero); renderDock($('.dock-filters .active')?.dataset.filter || 'all');
    showToast(`${hero.name} selected`);
  });
}

function openSkinsModal(hero = selectedHero) {
  const skins = ['Dawnforged', 'Obsidian Oath', 'Astral Sovereign'];
  showModal('COSMETICS', `${hero.name} · SKINS`, `
    <div class="skin-grid">${skins.map((name, i) => `
      <div class="skin-card ${i === 0 ? 'owned' : ''}">
        <div class="skin-art" style="--a:${hero.colors.primary};--b:${hero.colors.secondary};--c:${hero.colors.accent}">
          <div class="skin-glow"></div><div class="skin-silhouette">${heroArt(hero)}</div>
        </div>
        <b>${name}</b><small>${i === 0 ? 'OWNED · DEFAULT' : 'EPIC SKIN'}</small>
        <button data-skin="${i}">${i === 0 ? 'EQUIPPED' : 'PREVIEW'}</button>
      </div>`).join('')}</div>
    <p class="settings-note">Skins are cosmetic only. This tribute ships with original palettes for every legend.</p>`);
  $$('.skin-card button').forEach(b => b.addEventListener('click', () => {
    if (b.textContent === 'EQUIPPED') return;
    showToast('Skin preview — cosmetic system is a tribute feature.');
    sfx('click');
  }));
}

function openStoreModal() {
  showModal('MARKETPLACE', 'DAWN MARKET', `
    <div class="store-grid">
      <div class="store-card"><div class="sc-orb"></div><b>Dawn Chest</b><small>Guaranteed hero trial + fragments</small><button data-buy="chest">120 ◆</button></div>
      <div class="store-card"><div class="sc-orb" style="background:radial-gradient(circle at 35% 30%,#ffd2a8,#b8512e 55%,#4b1b18);border-color:#ffd2a8"></div><b>Ember Skin</b><small>Limited Aurelia palette</small><button data-buy="skin">799 ◆</button></div>
      <div class="store-card"><div class="sc-orb" style="background:radial-gradient(circle at 35% 30%,#c6ffd9,#2f8e66 55%,#0f3e2d);border-color:#c6ffd9"></div><b>Battle Pass</b><small>Season 36 · 42 days left</small><button data-buy="pass">299 ◆</button></div>
    </div>
    <div class="store-banner"><span>DAILY SUPPLY</span><b>Claim 500 battle points</b><button id="btnClaimDaily">CLAIM</button></div>`);
  $$('.store-card button').forEach(b => b.addEventListener('click', () => {
    const cost = b.textContent.includes('120') ? 120 : b.textContent.includes('799') ? 799 : 299;
    if (profile.diamonds >= cost) { profile.diamonds -= cost; saveProfile(); updateProfileUI(); showToast('Purchase complete — thank you, Legend.'); sfx('cast'); }
    else { showToast('Not enough diamonds. The arena rewards patience.'); sfx('hit'); }
  }));
  $('#btnClaimDaily')?.addEventListener('click', () => {
    profile.coins += 500; saveProfile(); updateProfileUI(); showToast('+500 battle points claimed.'); sfx('heal');
    $('#btnClaimDaily').textContent = 'CLAIMED'; $('#btnClaimDaily').disabled = true;
  });
}

function openEventsModal() {
  showModal('SEASON 36', 'DAWN OF HEROES', `
    <div class="event-hero"><div class="event-sigil">◈</div><div><small>SEASON PASS</small><b>DAWN OF HEROES</b><p>42 days remaining · Reach level 60 for the Obsidian Sovereign skin.</p></div></div>
    <div class="event-progress"><div><span>SEASON LEVEL 18</span><b>1,240 / 2,000 XP</b></div><i><span style="width:62%"></span></i></div>
    <div class="event-missions">
      <div class="event-mission"><span>DAILY</span><b>Win 1 match</b><em>+50 BP</em><i>1 / 1</i></div>
      <div class="event-mission"><span>DAILY</span><b>Destroy 3 towers</b><em>+80 BP</em><i>2 / 3</i></div>
      <div class="event-mission"><span>WEEKLY</span><b>Play 5 matches as Support</b><em>+300 BP</em><i>1 / 5</i></div>
    </div>
    <button class="modal-cta" id="btnEventClaim">CLAIM SEASON REWARDS</button>`);
  $('#btnEventClaim')?.addEventListener('click', () => {
    profile.coins += 800; saveProfile(); updateProfileUI(); showToast('Season rewards claimed: +800 battle points.');
    sfx('heal'); $('#btnEventClaim').textContent = 'CLAIMED'; $('#btnEventClaim').disabled = true;
  });
}

function openHelpModal() {
  showModal('FIELD MANUAL', 'HOW TO PLAY', `
    <div class="help-grid">
      <div class="help-card"><b>MOVE</b><p>Drag the left joystick or use <kbd>WASD</kbd> / arrow keys. The camera follows your legend.</p></div>
      <div class="help-card"><b>FIGHT</b><p>Attacks fire automatically at nearby enemies. Tap <kbd>SPACE</kbd> or the attack seal to focus a target.</p></div>
      <div class="help-card"><b>ABILITIES</b><p>Press <kbd>Q</kbd> <kbd>W</kbd> <kbd>E</kbd> <kbd>R</kbd> or tap the skill seals. Abilities unlock at levels 1–4.</p></div>
      <div class="help-card"><b>SHOP</b><p>Press <kbd>P</kbd> to open the Armory. Gold is earned from minions, towers, kills, and time.</p></div>
      <div class="help-card"><b>RECALL</b><p>Press <kbd>B</kbd> out of combat to channel a recall. Taking damage interrupts it.</p></div>
      <div class="help-card"><b>WIN</b><p>Destroy enemy towers to lower the base shield, then shatter the core. Slay the Turtle and Lord for team buffs.</p></div>
    </div>
    <p class="settings-note">Objective: push all three lanes, claim the river, and destroy the enemy core before they destroy yours.</p>`);
}

function openProfileModal() {
  const winrate = profile.matches ? Math.round(profile.wins / profile.matches * 100) : 0;
  showModal('SUMMONER', profile.name, `
    <div class="profile-modal-head"><div class="pm-avatar">${profile.name[0]}</div><div><b>${profile.name}</b><small>${profile.rank} · ${profile.stars} ★</small><p>Level ${profile.level} · Dawnland veteran</p></div><div class="pm-winrate"><b>${winrate}%</b><small>WIN RATE</small></div></div>
    <div class="pause-summary"><div><small>MATCHES</small><b>${profile.matches}</b></div><div><small>WINS</small><b>${profile.wins}</b></div><div><small>STARS</small><b>${profile.stars}</b></div><div><small>BATTLE POINTS</small><b>${fmt(profile.coins)}</b></div></div>
    <p class="settings-note">Progress and settings are saved locally in this browser.</p>`);
}

/* ═══════════════════════════ TOASTS / JOYSTICK / INIT ═══════════════════════════ */
function showToast(text) {
  const stack = $('#toastStack');
  const el = document.createElement('div');
  el.className = 'toast'; el.textContent = text;
  stack.appendChild(el);
  setTimeout(() => { el.style.opacity = '0'; el.style.transition = '.25s'; setTimeout(() => el.remove(), 260); }, 2400);
}

function initJoystick() {
  const zone = $('#joystickZone');
  const knob = $('#joystickKnob');
  if (!zone) return;
  let active = false, id = null;
  const reset = () => {
    active = false; id = null;
    knob.style.transform = '';
    zone.classList.remove('active');
    game?.setJoystick(0, 0);
  };
  const move = e => {
    if (!active || (id !== null && e.pointerId !== id)) return;
    const r = zone.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    let dx = e.clientX - cx, dy = e.clientY - cy;
    const max = r.width * .28;
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = dx / len * max; dy = dy / len * max; }
    knob.style.transform = `translate(${dx}px,${dy}px)`;
    game?.setJoystick(dx / max, dy / max);
  };
  zone.addEventListener('pointerdown', e => {
    e.preventDefault(); active = true; id = e.pointerId;
    zone.setPointerCapture?.(e.pointerId); move(e); ensureAudio();
  });
  zone.addEventListener('pointermove', move);
  zone.addEventListener('pointerup', reset);
  zone.addEventListener('pointercancel', reset);
  zone.addEventListener('pointerleave', e => { if (active && e.buttons === 0) reset(); });
}

function init() {
  initLobby();
  initAmbient();
  initJoystick();
  window.addEventListener('contextmenu', e => { if (e.target.tagName === 'CANVAS') e.preventDefault(); });
  // Ensure the lobby is active even on deep reload.
  switchScreen('lobby');
  currentScreen = 'lobby';
  // A small welcome message establishes the tone without blocking play.
  setTimeout(() => showToast('Season 36 · Dawn of Heroes — welcome back, Nova.'), 700);
}

init();


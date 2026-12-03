'use strict';

/* ============================================================
   LEGENDS STRIKE — interface, lobby, gunsmith, HUD
   ============================================================ */

const ui = {
  menu: $('#menuScreen'), select: $('#heroSelectScreen'), loading: $('#loadingScreen'),
  game: $('#gameUI'), result: $('#resultScreen'),
  menuArt: $('#menuHeroArt'), featuredRole: $('#featuredRole'), featuredName: $('#featuredName'),
  featuredLore: $('#featuredLore'), featuredStats: $('#featuredStats'), heroDots: $('#heroDots'),
  heroGrid: $('#heroGrid'), detailArt: $('#detailArt'), detailRole: $('#detailRole'),
  detailName: $('#detailName'), detailTitle: $('#detailTitle'), detailLore: $('#detailLore'),
  detailStats: $('#detailStats'), detailPassive: $('#detailPassive'),
  abilityPreview: $('#abilityPreview'), selectModePill: $('#selectModePill'),
  selectTimer: $('#selectTimer'), lockBtn: $('#lockHeroBtn'), selectGunsmithBtn: $('#selectGunsmithBtn'),
  backToMenu: $('#backToMenu'), roleFilters: $('#roleFilters'), detailClose: $('#detailClose'),
  loadingFill: $('#loadingFill'), loadingTip: $('#loadingTip'),
  loadingTeams: $('#loadingTeams'), loadingStatus: $('#loadingStatus'),
  toast: $('#toast'), killFeed: $('#killFeed'), announce: $('#announce'), objectiveBar: $('#objectiveBar'),
  gunsmithModal: $('#gunsmithModal'), gunCredits: $('#gunCredits'), gunList: $('#gunList'),
  gunPreview: $('#gunPreview'), gunName: $('#gunName'), gunClass: $('#gunClass'), gunDps: $('#gunDps'),
  gunStats: $('#gunStats'), attachPanel: $('#attachPanel'),
  scoreModal: $('#scoreModal'), scoreTeams: $('#scoreTeams'), scoreMatchTime: $('#scoreMatchTime'),
  pauseModal: $('#pauseModal'), settingsModal: $('#settingsModal'),
  hpFill: $('#hpFill'), hpText: $('#hpText'), hudHeroName: $('#hudHeroName'), hudLevel: $('#hudLevel'),
  hudKda: $('#hudKda'), hudWeapon: $('#hudWeapon'), hudAmmo: $('#hudAmmo'),
  playerPortrait: $('#playerPortrait'), abilityButtons: $('#abilityButtons'),
  grenadeBtn: $('#grenadeBtn'), grenadeCount: $('#grenadeCount'), reloadBtn: $('#reloadBtn'),
  basicBtn: $('#basicBtn'), matchClock: $('#matchClock'), mapTime: $('#mapTime'),
  blueScore: $('#blueScore'), redScore: $('#redScore'), blueTowers: $('#blueTowers'), redTowers: $('#redTowers'),
  minimap: $('#minimap'), quickChat: $('#quickChat'), desktopHint: $('#desktopHint'),
  menuGold: $('#menuGold'), menuDiamonds: $('#menuDiamonds'),
  resultBg: $('#resultBg'), resultKicker: $('#resultKicker'), resultTitle: $('#resultTitle'),
  resultSub: $('#resultSub'), resultBlue: $('#resultBlue'), resultRed: $('#resultRed'),
  resultDuration: $('#resultDuration'), resultKda: $('#resultKda'), resultGold: $('#resultGold'),
  resultDamage: $('#resultDamage'), resultLobby: $('#resultLobby'), playAgainBtn: $('#playAgainBtn')
};

let selectedMode = 'classic';
let selectedHero = HERO_BY_ID.shade;
let featuredIndex = 0;
let selectedSkin = 0;
let selectTimerHandle = null;
let selectTimeLeft = 30;
let gunsmithContext = 'lobby';
let gunsmithDraft = null;

const SKIN_TINTS = [
  null,
  { color: '#ffd277', accent: '#9e6b22' },
  { color: '#ff9bc8', accent: '#9c3d6f' }
];

const LOADOUT_KEY = 'legends-strike-loadout-v1';

function sanitizeLoadout(raw) {
  const gun = raw && GUN_BY_ID[raw.gun] ? raw.gun : DEFAULT_LOADOUT.gun;
  const attachments = { ...(defaultAttachmentsFor(gun) || DEFAULT_LOADOUT.attachments) };
  if (raw && raw.attachments) {
    Object.keys(attachments).forEach(slot => {
      if (attachmentOption(slot, raw.attachments[slot])) attachments[slot] = raw.attachments[slot];
    });
  }
  return { gun, attachments };
}

function loadSavedLoadout() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOADOUT_KEY) || 'null');
    return sanitizeLoadout(raw);
  } catch (e) {
    return sanitizeLoadout(null);
  }
}

let loadout = loadSavedLoadout();

function saveLoadout() {
  try { localStorage.setItem(LOADOUT_KEY, JSON.stringify(loadout)); } catch (e) { /* storage unavailable */ }
}

/* ============================================================
   SMALL UI HELPERS
   ============================================================ */

function toast(message) {
  ui.toast.textContent = message;
  ui.toast.classList.add('show');
  clearTimeout(toast._t);
  toast._t = setTimeout(() => ui.toast.classList.remove('show'), 1900);
}

function showScreen(screen) {
  $$('.screen').forEach(s => s.classList.remove('active'));
  if (screen) screen.classList.add('active');
}

function announce(text, cls = '', duration = 1600) {
  ui.announce.textContent = text;
  ui.announce.className = 'announce show ' + cls;
  clearTimeout(state.announceTimer);
  state.announceTimer = setTimeout(() => ui.announce.classList.remove('show'), duration);
}

function roleTag(hero) {
  switch (hero.role) {
    case 'Assassin': return 'ASSASSIN · FLANK';
    case 'Marksman': return 'RECON · DAMAGE';
    case 'Mage': return 'TECH · CONTROL';
    case 'Tank': return 'JUGGERNAUT · FRONTLINE';
    case 'Support': return 'SUPPORT · UTILITY';
    default: return 'VANGUARD · BRUISER';
  }
}

function statBlock(label, value, max = 10, extra = '') {
  return `<div class="stat"><span>${label}${extra}</span><b>${value}</b><i><em style="width:${clamp(value / max * 100, 4, 100)}%"></em></i></div>`;
}

/* ============================================================
   LOBBY SHOWCASE
   ============================================================ */

function setMenuHero(id) {
  const hero = HERO_BY_ID[id] || HEROES[0];
  ui.menuArt.innerHTML = heroArt(hero);
  ui.featuredRole.textContent = roleTag(hero);
  ui.featuredName.textContent = hero.name;
  ui.featuredLore.textContent = hero.lore;
  ui.featuredStats.innerHTML = `
    ${statBlock('DAMAGE', hero.stats.damage)}
    ${statBlock('DEFENSE', hero.stats.defense)}
    ${statBlock('MOBILITY', hero.stats.mobility)}
    ${statBlock('HANDLING', hero.stats.handling)}`;
  ui.heroDots.innerHTML = FEATURED.map((h, i) => {
    const d = HERO_BY_ID[h];
    return `<button data-idx="${i}" class="${d.id === hero.id ? 'active' : ''}" aria-label="${d.name}"></button>`;
  }).join('');
  featuredIndex = Math.max(0, FEATURED.indexOf(hero.id));
}

function setMode(mode) {
  selectedMode = MODE_CONFIG[mode] ? mode : 'classic';
  $$('.mode-card').forEach(c => c.classList.toggle('selected', c.dataset.mode === selectedMode));
  $$('.mobile-mode').forEach(c => c.classList.toggle('active', c.dataset.mode === selectedMode));
  const cfg = MODE_CONFIG[selectedMode];
  const play = $('#quickPlayBtn');
  if (play) play.querySelector('small').textContent = cfg.name;
  ui.selectModePill.textContent = cfg.name;
  $('.score-label').textContent = cfg.name;
}

/* ============================================================
   OPERATOR SELECT
   ============================================================ */

function openHeroSelect(mode = selectedMode) {
  setMode(mode);
  showScreen(ui.select);
  if (ui.game) ui.game.classList.add('hidden');
  const detail = $('.hero-detail');
  if (detail) detail.classList.remove('open');
  populateRoster('all');
  selectHero(selectedHero.id);
  selectTimeLeft = 30;
  updateSelectTimer();
  startSelectTimer();
  Audio.play('click');
}

function startSelectTimer() {
  clearInterval(selectTimerHandle);
  selectTimerHandle = setInterval(() => {
    selectTimeLeft--;
    updateSelectTimer();
    if (selectTimeLeft <= 0) {
      clearInterval(selectTimerHandle);
      selectTimerHandle = null;
      if (ui.select.classList.contains('active')) lockHero();
    }
  }, 1000);
}

function updateSelectTimer() {
  ui.selectTimer.textContent = `0:${String(Math.max(0, selectTimeLeft)).padStart(2, '0')}`;
}

function populateRoster(role = 'all') {
  const list = role === 'all' ? HEROES : HEROES.filter(h => h.role === role);
  ui.heroGrid.innerHTML = list.map(hero => `
    <button class="hero-card ${hero.id === selectedHero.id ? 'selected' : ''}" data-hero="${hero.id}">
      <div class="card-art">${heroArt(hero)}</div>
      <span class="card-role">${hero.role.toUpperCase()}</span>
      <span class="card-lock">${hero.id === selectedHero.id ? '✓' : ''}</span>
      <span class="card-name">${hero.name}</span>
      <span class="card-tier">${'★'.repeat(4 - Math.min(3, hero.difficulty))}${'☆'.repeat(Math.min(3, hero.difficulty))}</span>
    </button>`).join('');
}

function selectHero(id, openDetail = false) {
  selectedHero = HERO_BY_ID[id] || HEROES[0];
  ui.detailArt.innerHTML = heroArt(selectedHero, { skin: selectedSkin });
  ui.detailRole.textContent = selectedHero.role.toUpperCase();
  ui.detailName.textContent = selectedHero.name;
  ui.detailTitle.textContent = selectedHero.title;
  ui.detailLore.textContent = selectedHero.lore;
  ui.detailStats.innerHTML = [
    ['DAMAGE', selectedHero.stats.damage],
    ['DEFENSE', selectedHero.stats.defense],
    ['MOBILITY', selectedHero.stats.mobility],
    ['HANDLING', selectedHero.stats.handling]
  ].map(([label, val]) => `<div class="stat"><span>${label} <b>${val}</b></span><i><em style="width:${val * 10}%"></em></i></div>`).join('');
  ui.detailPassive.innerHTML = `<b>${selectedHero.passive.name}</b> — ${selectedHero.passive.desc}`;
  ui.abilityPreview.innerHTML = selectedHero.abilities.map(a => `
    <div class="ab" title="${a.desc}">
      <b style="--ab-color:${a.color}">${abilityIcon(a)}</b>
      <span>${a.name}</span>
    </div>`).join('');
  $$('#heroGrid .hero-card').forEach(c => {
    const on = c.dataset.hero === selectedHero.id;
    c.classList.toggle('selected', on);
    const lock = c.querySelector('.card-lock');
    if (lock) lock.textContent = on ? '✓' : '';
  });
  $$('.skin-row .skin').forEach(b => b.classList.toggle('active', +b.dataset.skin === selectedSkin));
  if (openDetail) {
    const detail = $('.hero-detail');
    if (detail) detail.classList.add('open');
  }
}

function lockHero() {
  clearInterval(selectTimerHandle);
  selectTimerHandle = null;
  Audio.play('ability');
  showScreen(ui.loading);
  beginLoadingSequence();
}

function beginLoadingSequence() {
  ui.loadingTip.textContent = pick(LOADING_TIPS);
  ui.loadingFill.style.width = '0%';
  ui.loadingStatus.textContent = 'MATCHING OPERATORS…';
  const teamSize = MODE_CONFIG[selectedMode].teamSize;
  const pool = HEROES.filter(h => h.id !== selectedHero.id).sort(() => Math.random() - .5);
  const allies = pool.slice(0, teamSize - 1);
  const enemies = pool.slice(teamSize - 1, teamSize - 1 + teamSize);
  const chip = (hero, team) => `<div class="loading-hero ${team}"><div class="mini-ava">${hero.name[0]}</div><b>${hero.name}</b></div>`;
  ui.loadingTeams.innerHTML = [
    chip(selectedHero, 'blue'),
    ...allies.map(h => chip(h, 'blue')),
    ...enemies.map(h => chip(h, 'red'))
  ].join('');
  let progress = 0;
  const timer = setInterval(() => {
    progress += rand(8, 17);
    ui.loadingFill.style.width = `${Math.min(100, progress)}%`;
    if (progress > 32) ui.loadingStatus.textContent = 'SYNCING SECTOR 7…';
    if (progress > 70) ui.loadingStatus.textContent = 'DEPLOYING OPERATORS…';
    if (progress >= 100) {
      clearInterval(timer);
      ui.loadingFill.style.width = '100%';
      setTimeout(() => startMatch(), 320);
    }
  }, 180);
}

/* ============================================================
   IN-GAME HUD
   ============================================================ */

function buildAbilityButtons() {
  const hero = state.player;
  if (!hero) return;
  ui.abilityButtons.innerHTML = hero.def.abilities.map((a, i) => `
    <button class="skill-btn ${i === 3 ? 'ultimate' : ''}" data-ability="${i}" aria-label="${a.name}" style="--ab-color:${a.color}">
      <span class="skill-key">${a.key}</span>
      <span class="skill-glyph">${abilityIcon(a)}</span>
      <small>${a.name.split(' ')[0].toUpperCase()}</small>
      <span class="cd-mask"></span>
    </button>`).join('');
}

function playerCast(index) {
  const p = state.player;
  if (!p || !p.alive || state.paused || state.ended) return;
  const a = p.def.abilities[index];
  if (!a) return;
  if (p.cooldowns[index] > 0) {
    toast(`${a.name} recharging — ${Math.ceil(p.cooldowns[index])}s`);
    return;
  }
  if (p.stunUntil > state.time) return;
  const aim = getAimPoint(p, a);
  castAbility(p, index, aim);
}

let hudAccum = 0;

function updateHUD(force = false) {
  if (!state.player) return;
  const p = state.player;
  const cfg = MODE_CONFIG[state.mode];
  ui.hpFill.style.width = `${clamp(p.hp / p.maxHp * 100, 0, 100)}%`;
  ui.hpText.textContent = p.alive
    ? `${Math.ceil(p.hp)} / ${p.maxHp}${p.shield > 0 ? `  +${Math.ceil(p.shield)}` : ''}`
    : `RESPAWN ${Math.max(0, Math.ceil(p.respawnTimer))}s`;
  ui.hudHeroName.textContent = p.name;
  ui.hudLevel.textContent = p.def.name;
  ui.hudKda.textContent = `${p.kills} / ${p.deaths} / ${p.assists}`;
  ui.playerPortrait.textContent = p.def.name[0];
  ui.playerPortrait.style.background = `radial-gradient(circle at 35% 30%, ${p.def.color}, ${p.def.accent} 55%, #0d2a22)`;

  const gun = p.gun;
  ui.hudWeapon.textContent = gun.name;
  if (p.reloading) {
    ui.hudAmmo.textContent = `RELOADING ${Math.max(0, p.reloadTimer).toFixed(1)}s`;
    ui.hudAmmo.className = 'reloading';
  } else {
    ui.hudAmmo.textContent = `${p.ammo} / ${gun.mag}`;
    ui.hudAmmo.className = p.ammo <= Math.max(1, gun.mag * .25) ? 'low' : '';
  }

  ui.grenadeCount.textContent = p.grenadeCharges;
  ui.grenadeBtn.classList.toggle('cooling', p.grenadeCharges <= 0);

  ui.matchClock.textContent = formatTime(state.time);
  ui.matchClock.classList.toggle('urgent', cfg.timeLimit - state.time < 30);
  ui.mapTime.textContent = formatTime(state.time);
  ui.blueScore.textContent = state.blueKills;
  ui.redScore.textContent = state.redKills;
  ui.blueTowers.style.width = `${clamp(state.blueKills / cfg.scoreLimit * 100, 0, 100)}%`;
  ui.redTowers.style.width = `${clamp(state.redKills / cfg.scoreLimit * 100, 0, 100)}%`;

  const redAlive = state.heroes.filter(h => h.team !== p.team && h.alive).length;
  const blueAlive = state.heroes.filter(h => h.team === p.team && h.alive).length;
  ui.objectiveBar.innerHTML = `
    <div class="objective-chip">FIRST TO <b>${cfg.scoreLimit}</b></div>
    <div class="objective-chip">${p.alive ? 'SQUAD <b>' + blueAlive + '</b> ACTIVE' : 'RESPAWN <b>' + Math.max(0, Math.ceil(p.respawnTimer)) + 's</b>'}</div>
    <div class="objective-chip red">ENEMIES <b>${redAlive}</b></div>`;

  const btns = $$('#abilityButtons .skill-btn');
  btns.forEach((btn, i) => {
    const cd = p.cooldowns[i] || 0;
    btn.classList.toggle('cooling', cd > .05);
    btn.classList.toggle('ready', cd <= .05 && p.alive);
    const mask = btn.querySelector('.cd-mask');
    if (mask) mask.textContent = cd > .05 ? Math.ceil(cd) : '';
  });

  if (force || !ui.scoreModal.classList.contains('hidden')) buildScoreboard();
}

function buildScoreboard() {
  if (!state.heroes.length) return;
  ui.scoreMatchTime.textContent = formatTime(state.time);
  const makeTeam = team => {
    const rows = state.heroes.filter(h => h.team === team).sort((a, b) => b.kills - a.kills || a.deaths - b.deaths).map(h => {
      const acc = h.shots ? Math.round(h.hits / h.shots * 100) : 0;
      return `
      <div class="score-row ${h.isPlayer ? 'you' : ''}">
        <div class="hero-cell"><span class="mini-ava" style="background:${h.def.color}">${h.def.name[0]}</span><span>${h.name}<br><small style="color:#758980">${h.def.name} · ${h.def.role}</small></span></div>
        <span>${h.kills}</span><span>${h.deaths}</span><span>${h.assists}</span>
        <span>${Math.round(h.damageDealt || 0).toLocaleString()}</span><span>${acc}%</span>
      </div>`;
    }).join('');
    const total = state.heroes.filter(h => h.team === team).reduce((s, h) => s + h.kills, 0);
    return `<div class="score-team ${team}">
      <h3><i></i>${team.toUpperCase()} SQUAD · ${total} ELIMINATIONS</h3>
      <div class="score-row head"><span>OPERATOR</span><span>K</span><span>D</span><span>A</span><span>DAMAGE</span><span>ACC</span></div>
      ${rows}</div>`;
  };
  ui.scoreTeams.innerHTML = makeTeam(state.player.team) + makeTeam(state.player.team === 'blue' ? 'red' : 'blue');
}

/* ============================================================
   GUNSMITH
   ============================================================ */

function openGunsmith(context = 'lobby') {
  gunsmithContext = context;
  gunsmithDraft = { gun: loadout.gun, attachments: { ...loadout.attachments } };
  clearInterval(selectTimerHandle);
  selectTimerHandle = null;
  if (state.running && !state.ended) state.paused = true;
  ui.gunsmithModal.classList.remove('hidden');
  if (!ui.pauseModal.classList.contains('hidden')) ui.pauseModal.classList.add('hidden');
  renderGunsmith();
  Audio.play('click');
}

function closeGunsmith() {
  ui.gunsmithModal.classList.add('hidden');
  if (state.running && !state.ended && ui.settingsModal.classList.contains('hidden')) state.paused = false;
  if (ui.select.classList.contains('active') && !selectTimerHandle) startSelectTimer();
  Audio.play('click');
}

function modSummary(mods) {
  const parts = [];
  const label = {
    damage: 'DMG', rpm: 'RATE', spread: 'SPREAD', range: 'RANGE', mag: 'MAG',
    reload: 'RELOAD', handling: 'HANDLING', mobility: 'MOVE'
  };
  Object.entries(mods || {}).forEach(([key, val]) => {
    if (!val) return;
    const good = (key === 'spread' || key === 'reload') ? val < 0 : val > 0;
    const sign = val > 0 ? '+' : '−';
    const shown = Math.abs(val) < 2 && key !== 'mag' ? `${Math.round(Math.abs(val) * 100)}%` : `${Math.abs(val)}`;
    parts.push(`${sign}${shown} ${label[key] || key.toUpperCase()}`);
  });
  return parts.join(' · ') || 'NO MODIFIER';
}

function renderGunsmith() {
  if (!gunsmithDraft) gunsmithDraft = { gun: loadout.gun, attachments: { ...loadout.attachments } };
  const gun = GUN_BY_ID[gunsmithDraft.gun] || GUNS[0];
  const attachments = gunsmithDraft.attachments;
  const def = (state.player && state.running) ? state.player.def : selectedHero;
  const stats = computeGunStats(gun, attachments, def);

  ui.gunCredits.textContent = ui.menuGold.textContent;
  ui.gunList.innerHTML = GUNS.map(g => {
    const s = computeGunStats(g, g.id === gunsmithDraft.gun ? attachments : defaultAttachmentsFor(g.id), def);
    return `<button class="gun-item ${g.id === gun.id ? 'active' : ''}" data-gun="${g.id}">
      <span class="gun-glyph">${g.glyph}</span>
      <span><b>${g.name}</b><span>${g.class}</span></span>
      <span class="gun-dps-mini">${Math.round(s.dps)}<br>DPS</span>
    </button>`;
  }).join('');

  ui.gunPreview.innerHTML = gunPreviewSVG(gun, attachments);
  ui.gunName.textContent = gun.name;
  ui.gunClass.textContent = gun.class;
  ui.gunDps.textContent = Math.round(stats.dps);
  const rows = [
    ['DAMAGE', stats.pellets > 1 ? `${Math.round(stats.damage)}×${stats.pellets}` : Math.round(stats.damage), stats.pellets > 1 ? stats.dps / 7 : stats.damage / 1.65],
    ['FIRE RATE', `${Math.round(stats.rpm)} RPM`, stats.rpm / 9.5],
    ['ACCURACY', `${Math.round(stats.accuracy)}%`, stats.accuracy],
    ['RANGE', `${Math.round(stats.range / 10)} m`, stats.range / 17],
    ['MAGAZINE', `${stats.mag} RDS`, stats.mag * 1.15],
    ['RELOAD', `${stats.reload.toFixed(2)} s`, 118 - stats.reload * 21],
    ['CONTROL', `${Math.round(stats.control)}`, stats.control],
    ['MOBILITY', `${Math.round(stats.mobilityScore)}`, stats.mobilityScore]
  ];
  ui.gunStats.innerHTML = rows.map(([label, val, pct]) => `
    <div class="gun-stat ${pct > 60 ? 'good' : ''}">
      <div class="stat-top"><span>${label}</span><b>${val}</b></div>
      <div class="stat-bar"><em style="width:${clamp(pct, 3, 100)}%"></em></div>
    </div>`).join('');

  ui.attachPanel.innerHTML = ATTACH_SLOTS.map(slot => `
    <div class="attach-row">
      <span>${slot.name}</span>
      <div class="attach-opts">
        ${slot.options.map(opt => `
          <button class="attach-opt ${attachments[slot.id] === opt.id ? 'active' : ''}" data-slot="${slot.id}" data-opt="${opt.id}">
            ${opt.name}
            <small>${modSummary(opt.mods)}</small>
          </button>`).join('')}
      </div>
    </div>`).join('');
}

function equipGunsmith() {
  if (!gunsmithDraft) return;
  loadout = { gun: gunsmithDraft.gun, attachments: { ...gunsmithDraft.attachments } };
  saveLoadout();
  if (state.running && !state.ended && state.player) {
    const p = state.player;
    p.gun = computeGunStats(GUN_BY_ID[loadout.gun], loadout.attachments, p.def);
    p.ammo = p.gun.mag;
    p.reloading = false;
    p.reloadTimer = 0;
    p.fireCd = 0;
    p.recoilHeat = 0;
    updateHUD(true);
  }
  toast(`${GUN_BY_ID[loadout.gun].name} equipped`);
  closeGunsmith();
}

/* ============================================================
   RESULTS
   ============================================================ */

function endGame(victory) {
  if (state.ended) return;
  state.ended = true;
  state.running = false;
  state.paused = false;
  $$('.modal').forEach(m => m.classList.add('hidden'));
  const p = state.player;
  if (p) {
    state.stats.kills = p.kills;
    state.stats.deaths = p.deaths;
    state.stats.assists = p.assists;
    state.stats.damage = Math.round(p.damageDealt || 0);
  }
  setTimeout(() => {
    showResult(victory, {
      blueKills: state.blueKills,
      redKills: state.redKills,
      duration: state.time,
      kills: state.stats.kills,
      deaths: state.stats.deaths,
      assists: state.stats.assists,
      damage: state.stats.damage,
      accuracy: state.stats.shots ? Math.round(state.stats.hits / state.stats.shots * 100) : 0
    });
  }, 900);
}

function showResult(victory, data) {
  ui.game.classList.add('hidden');
  document.body.classList.remove('in-match');
  ui.resultKicker.textContent = victory ? 'VICTORY' : 'DEFEAT';
  ui.resultKicker.className = `result-kicker ${victory ? 'win' : 'lose'}`;
  ui.resultTitle.textContent = victory ? 'SECTOR SECURED' : 'OPERATION FAILED';
  ui.resultSub.textContent = victory
    ? 'Enemy squad eliminated. Sector 7 is under your control.'
    : 'The squad was overrun. Regroup and redeploy when ready.';
  ui.resultBlue.textContent = data.blueKills;
  ui.resultRed.textContent = data.redKills;
  ui.resultDuration.textContent = formatTime(data.duration);
  ui.resultKda.textContent = `${data.kills} / ${data.deaths} / ${data.assists}`;
  ui.resultGold.textContent = `${data.accuracy || 0}%`;
  ui.resultDamage.textContent = Math.round(data.damage || 0).toLocaleString();
  if (victory) Audio.play('victory'); else Audio.play('defeat');
  showScreen(ui.result);
}

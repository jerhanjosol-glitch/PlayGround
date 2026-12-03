'use strict';

/* ============================================================
   LEGENDS STRIKE — input, match flow, boot
   ============================================================ */

let loopStarted = false;
let audioStarted = false;
let scoreboardHeld = false;

function ensureAudio() {
  if (!audioStarted) {
    audioStarted = true;
    Audio.init();
  }
}

function startMatch() {
  setupMatch();
  document.body.classList.add('in-match');
  resizeCanvas();
  state.lastFrame = performance.now();
  if (!loopStarted) {
    loopStarted = true;
    requestAnimationFrame(loop);
  }
}

function loop(ts) {
  const dt = Math.min(.05, Math.max(0, (ts - state.lastFrame) / 1000));
  state.lastFrame = ts;
  if (state.running && !state.paused && !state.ended && !state.endScheduled) {
    update(dt);
    updateCamera(dt);
    hudAccum += dt;
    if (hudAccum > .08) { updateHUD(); hudAccum = 0; }
  }
  if (state.player && !ui.game.classList.contains('hidden')) render();
  requestAnimationFrame(loop);
}

/* ============================================================
   PAUSE / SCOREBOARD / SETTINGS
   ============================================================ */

function anyBlockingModal() {
  return !ui.pauseModal.classList.contains('hidden')
    || !ui.gunsmithModal.classList.contains('hidden')
    || !ui.scoreModal.classList.contains('hidden')
    || !ui.settingsModal.classList.contains('hidden');
}

function togglePause() {
  if (!state.running || state.ended) return;
  if (anyBlockingModal()) {
    if (!ui.pauseModal.classList.contains('hidden')) {
      ui.pauseModal.classList.add('hidden');
    }
    if (!ui.settingsModal.classList.contains('hidden')) ui.settingsModal.classList.add('hidden');
    state.paused = anyBlockingModal();
  } else {
    state.paused = true;
    ui.pauseModal.classList.remove('hidden');
    Audio.play('click');
  }
  state.lastFrame = performance.now();
}

function toggleScoreboard(force) {
  if (!state.running || state.ended) return;
  const open = force === undefined ? ui.scoreModal.classList.contains('hidden') : !!force;
  if (open) {
    buildScoreboard();
    ui.scoreModal.classList.remove('hidden');
    state.paused = true;
  } else {
    ui.scoreModal.classList.add('hidden');
    state.paused = anyBlockingModal();
  }
  state.lastFrame = performance.now();
}

function openSettings() {
  ensureAudio();
  ui.settingsModal.classList.remove('hidden');
  if (state.running && !state.ended) state.paused = true;
  Audio.play('click');
}

function closeSettings() {
  ui.settingsModal.classList.add('hidden');
  if (state.running && !state.ended) {
    state.paused = anyBlockingModal();
    state.lastFrame = performance.now();
  }
  Audio.play('click');
}

function toggleGunsmith() {
  if (state.ended) return;
  ensureAudio();
  if (ui.gunsmithModal.classList.contains('hidden')) openGunsmith(state.running ? 'match' : 'lobby');
  else closeGunsmith();
}

/* ============================================================
   MOUSE / TOUCH INPUT
   ============================================================ */

function updateMouse(e) {
  state.mouse.x = e.clientX;
  state.mouse.y = e.clientY;
  state.mouse.worldX = state.camera.x + (e.clientX - innerWidth / 2) / state.zoom;
  state.mouse.worldY = state.camera.y + (e.clientY - innerHeight / 2) / state.zoom;
  state.mouse.active = true;
}

canvas.addEventListener('pointermove', updateMouse);
canvas.addEventListener('pointerdown', e => {
  if (e.button !== 0) return;
  ensureAudio();
  updateMouse(e);
  state.mouse.down = true;
  state.fireHeld = true;
  if (innerWidth <= 700) {
    const p = state.player;
    if (p && p.alive) {
      const t = findNearestEnemy(p, p.gun.range, h => !segmentBlocked(p.x, p.y, h.x, h.y));
      if (t) p.facing = angleTo(p, t);
    }
  }
  e.preventDefault();
});
window.addEventListener('pointerup', () => {
  state.mouse.down = false;
  state.fireHeld = false;
});
window.addEventListener('pointercancel', () => {
  state.mouse.down = false;
  state.fireHeld = false;
});
window.addEventListener('blur', () => {
  state.mouse.down = false;
  state.fireHeld = false;
  state.keys = {};
});

/* ============================================================
   JOYSTICK
   ============================================================ */

const joyZone = $('#joystickZone');
const joyKnob = $('#joystickKnob');

function joySet(e) {
  if (!joyZone) return;
  const rect = joyZone.getBoundingClientRect();
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  let dx = (e.clientX - cx) / (rect.width * .34);
  let dy = (e.clientY - cy) / (rect.height * .34);
  const len = Math.hypot(dx, dy);
  if (len > 1) { dx /= len; dy /= len; }
  state.joystick.dx = dx;
  state.joystick.dy = dy;
  if (joyKnob) joyKnob.style.transform = `translate(${dx * 34}px, ${dy * 34}px)`;
}

function joyStart(e) {
  ensureAudio();
  state.joystick.active = true;
  state.joystick.id = e.pointerId;
  joySet(e);
  if (joyZone.setPointerCapture) {
    try { joyZone.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  }
  e.preventDefault();
}

function joyMove(e) {
  if (!state.joystick.active || e.pointerId !== state.joystick.id) return;
  joySet(e);
}

function joyEnd(e) {
  if (e && state.joystick.id !== null && e.pointerId !== state.joystick.id) return;
  state.joystick.active = false;
  state.joystick.dx = 0;
  state.joystick.dy = 0;
  state.joystick.id = null;
  if (joyKnob) joyKnob.style.transform = 'translate(0, 0)';
}

if (joyZone) {
  joyZone.addEventListener('pointerdown', joyStart);
  joyZone.addEventListener('pointermove', joyMove);
  joyZone.addEventListener('pointerup', joyEnd);
  joyZone.addEventListener('pointercancel', joyEnd);
  joyZone.addEventListener('lostpointercapture', joyEnd);
}

function holdButton(el, onDown, onUp) {
  if (!el) return;
  el.addEventListener('pointerdown', e => {
    ensureAudio();
    onDown();
    if (el.setPointerCapture) {
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
    e.preventDefault();
  });
  const up = e => { onUp(); if (e) e.preventDefault(); };
  el.addEventListener('pointerup', up);
  el.addEventListener('pointercancel', up);
  el.addEventListener('lostpointercapture', () => onUp());
}

holdButton(ui.basicBtn, () => { state.fireHeld = true; }, () => { state.fireHeld = false; });

/* ============================================================
   KEYBOARD
   ============================================================ */

const ABILITY_KEYS = { q: 0, e: 1, f: 2, x: 3 };
const MOVE_KEYS = ['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'];

function isTypingTarget(target) {
  return target && /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName);
}

document.addEventListener('keydown', e => {
  if (isTypingTarget(e.target)) return;
  const k = e.key.toLowerCase();
  ensureAudio();
  if (k === 'tab') {
    e.preventDefault();
    if (!scoreboardHeld && state.running && !state.ended) {
      scoreboardHeld = true;
      toggleScoreboard(true);
    }
    return;
  }
  if (k === 'escape') {
    e.preventDefault();
    if (!ui.gunsmithModal.classList.contains('hidden')) { closeGunsmith(); return; }
    if (!ui.settingsModal.classList.contains('hidden')) { closeSettings(); return; }
    if (!ui.scoreModal.classList.contains('hidden')) { toggleScoreboard(false); return; }
    if (state.running && !state.ended) togglePause();
    return;
  }
  if (!state.running || state.ended) return;
  if (MOVE_KEYS.includes(k) || k === ' ') e.preventDefault();
  state.keys[k] = true;
  if (ui.gunsmithModal.classList.contains('hidden') && state.paused) return;
  if (k === 'r') { reloadWeapon(state.player, true); return; }
  if (k === 'g') { playerGrenade(); return; }
  if (k === 'b') { toggleGunsmith(); return; }
  if (k in ABILITY_KEYS && !e.repeat) playerCast(ABILITY_KEYS[k]);
});

document.addEventListener('keyup', e => {
  const k = e.key.toLowerCase();
  if (k === 'tab') {
    scoreboardHeld = false;
    if (!ui.scoreModal.classList.contains('hidden')) toggleScoreboard(false);
    return;
  }
  state.keys[k] = false;
});

/* ============================================================
   UI EVENT WIRING
   ============================================================ */

$('#quickPlayBtn').addEventListener('click', () => openHeroSelect(selectedMode));
$('#heroRosterBtn').addEventListener('click', () => openHeroSelect(selectedMode));
$('#backToMenu').addEventListener('click', () => {
  clearInterval(selectTimerHandle);
  selectTimerHandle = null;
  showScreen(ui.menu);
  ui.game.classList.add('hidden');
  Audio.play('click');
});

$$('.mode-card, .mobile-mode').forEach(card => card.addEventListener('click', () => {
  ensureAudio();
  setMode(card.dataset.mode);
  Audio.play('click');
}));

$$('.rail-btn').forEach(btn => btn.addEventListener('click', () => {
  ensureAudio();
  const rail = btn.dataset.rail;
  if (rail === 'heroes') { openHeroSelect(selectedMode); return; }
  if (rail === 'gunsmith') { openGunsmith('lobby'); return; }
  $$('.rail-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  toast(rail === 'home' ? 'Welcome back, Vanguard.' : 'Ranked queue opens after the next season.');
  Audio.play('click');
}));

ui.heroDots.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  featuredIndex = +b.dataset.idx;
  setMenuHero(FEATURED[featuredIndex]);
  Audio.play('click');
});

ui.roleFilters.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  $$('#roleFilters button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  populateRoster(btn.dataset.role);
  Audio.play('click');
});

ui.heroGrid.addEventListener('click', e => {
  const card = e.target.closest('.hero-card');
  if (!card) return;
  selectHero(card.dataset.hero, innerWidth <= 860);
  Audio.play('click');
});

ui.detailClose.addEventListener('click', () => {
  const detail = $('.hero-detail');
  if (detail) detail.classList.remove('open');
});

$$('.skin-row .skin').forEach(btn => btn.addEventListener('click', () => {
  selectedSkin = +btn.dataset.skin;
  selectHero(selectedHero.id);
  toast(selectedSkin === 0 ? 'Default skin equipped' : 'Skin prototype equipped');
  Audio.play('click');
}));

ui.lockBtn.addEventListener('click', () => { ensureAudio(); lockHero(); });
ui.selectGunsmithBtn.addEventListener('click', () => openGunsmith('lobby'));
$('#gunsmithBtn').addEventListener('click', () => openGunsmith('lobby'));

/* Gunsmith interactions. */
$('#closeGunsmith').addEventListener('click', closeGunsmith);
$('#gunsmithReset').addEventListener('click', () => {
  gunsmithDraft = sanitizeLoadout({ gun: 'ar' });
  renderGunsmith();
  Audio.play('click');
});
$('#gunsmithEquip').addEventListener('click', equipGunsmith);

ui.gunList.addEventListener('click', e => {
  const item = e.target.closest('[data-gun]');
  if (!item || !gunsmithDraft) return;
  const id = item.dataset.gun;
  if (id === gunsmithDraft.gun) return;
  gunsmithDraft.gun = id;
  gunsmithDraft.attachments = defaultAttachmentsFor(id);
  renderGunsmith();
  Audio.play('click');
});

ui.attachPanel.addEventListener('click', e => {
  const opt = e.target.closest('.attach-opt');
  if (!opt || !gunsmithDraft) return;
  const scroll = ui.attachPanel.scrollTop;
  gunsmithDraft.attachments[opt.dataset.slot] = opt.dataset.opt;
  renderGunsmith();
  ui.attachPanel.scrollTop = scroll;
  Audio.play('click');
});

/* HUD buttons. */
ui.reloadBtn.addEventListener('click', () => { ensureAudio(); reloadWeapon(state.player, true); });
ui.grenadeBtn.addEventListener('click', () => { ensureAudio(); playerGrenade(); });
ui.abilityButtons.addEventListener('click', e => {
  const btn = e.target.closest('[data-ability]');
  if (!btn) return;
  ensureAudio();
  playerCast(+btn.dataset.ability);
});

$('#scoreboardBtn').addEventListener('click', () => toggleScoreboard());
$('#closeScore').addEventListener('click', () => toggleScoreboard(false));
$('#pauseBtn').addEventListener('click', togglePause);
$('#resumeBtn').addEventListener('click', togglePause);
$('#pauseLoadoutBtn').addEventListener('click', () => openGunsmith('match'));
$('#pauseSettingsBtn').addEventListener('click', openSettings);
$('#surrenderBtn').addEventListener('click', () => {
  $$('.modal').forEach(m => m.classList.add('hidden'));
  endGame(false);
});
$('#loadoutBtn').addEventListener('click', toggleGunsmith);

/* Settings. */
$('#settingsBtn').addEventListener('click', openSettings);
$('#closeSettings').addEventListener('click', closeSettings);
$('#settingsDone').addEventListener('click', closeSettings);
$$('.toggle[data-setting]').forEach(btn => btn.addEventListener('click', () => {
  ensureAudio();
  const on = btn.classList.toggle('on');
  switch (btn.dataset.setting) {
    case 'sfx': Audio.enabled = on; break;
    case 'music': Audio.music = on; break;
    case 'shake': state.settings.shake = on; break;
    case 'damage': state.settings.damage = on; break;
  }
  Audio.play('click');
}));
$('#qualitySelect').addEventListener('change', e => {
  state.quality = e.target.value;
  toast(`Graphics quality: ${e.target.value.toUpperCase()}`);
});

$('#soundBtn').addEventListener('click', () => {
  ensureAudio();
  Audio.enabled = !Audio.enabled;
  $('#soundBtn').classList.toggle('muted', !Audio.enabled);
  toast(Audio.enabled ? 'Audio online' : 'Audio muted');
});

$('#profileBtn').addEventListener('click', () => toast('Vanguard · Diamond III · 42 operator level'));
$('#menuScreen').addEventListener('pointerdown', ensureAudio, { once: true });

/* Results. */
ui.resultLobby.addEventListener('click', () => {
  ui.game.classList.add('hidden');
  document.body.classList.remove('in-match');
  state.player = null;
  showScreen(ui.menu);
  setMenuHero(pick(FEATURED));
  Audio.play('click');
});
ui.playAgainBtn.addEventListener('click', () => {
  ui.game.classList.add('hidden');
  document.body.classList.remove('in-match');
  openHeroSelect(state.mode);
});

window.addEventListener('resize', () => {
  resizeCanvas();
  if (state.running && !state.paused) state.zoom = computeZoom();
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && state.running && !state.ended && !state.paused) togglePause();
});

window.addEventListener('contextmenu', e => {
  if (state.running && !state.ended) e.preventDefault();
});

/* ============================================================
   BOOT
   ============================================================ */

resizeCanvas();
setMode('classic');
setMenuHero('shade');
ui.game.classList.add('hidden');
document.body.classList.remove('in-match');
state.lastFrame = performance.now();
requestAnimationFrame(loop);

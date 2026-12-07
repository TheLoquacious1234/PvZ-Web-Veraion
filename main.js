(() => {
  const { PLANT_DATA, PLANT_ORDER, Plant, Zombie, Projectile, SunToken, LawnMower, Grave } = window.PVZ;
  const { LEVELS, getLevel } = window.Levels;
  const Storage = window.Storage;

  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const overlay = document.getElementById('overlay');
  const hud = document.getElementById('hud');
  const hugeWaveText = document.getElementById('hugeWaveText');

  const els = {
    activeProfileName: document.getElementById('activeProfileName'),
    sunCount: document.getElementById('sunCount'),
    levelLabel: document.getElementById('levelLabel'),
    seedBank: document.getElementById('seedBank'),
    shovelBtn: document.getElementById('shovelBtn'),
    waveNumber: document.getElementById('waveNumber'),
    waveTotal: document.getElementById('waveTotal'),
    profileScreen: document.getElementById('profileScreen'),
    profileList: document.getElementById('profileList'),
    profileNameInput: document.getElementById('profileNameInput'),
    createProfileBtn: document.getElementById('createProfileBtn'),
    backFromProfileBtn: document.getElementById('backFromProfileBtn'),
    adventureBtn: document.getElementById('adventureBtn'),
    miniGamesBtn: document.getElementById('miniGamesBtn'),
    optionsBtn: document.getElementById('optionsBtn'),
    changeProfileBtn: document.getElementById('changeProfileBtn'),
    startScreen: document.getElementById('startScreen'),
    levelScreen: document.getElementById('levelScreen'),
    levelGrid: document.getElementById('levelGrid'),
    backFromLevelBtn: document.getElementById('backFromLevelBtn'),
    seedScreen: document.getElementById('seedScreen'),
    seedChooser: document.getElementById('seedChooser'),
    seedSlotLimitText: document.getElementById('seedSlotLimitText'),
    startLevelBtn: document.getElementById('startLevelBtn'),
    cancelSeedBtn: document.getElementById('cancelSeedBtn'),
    messageScreen: document.getElementById('messageScreen'),
    messageTitle: document.getElementById('messageTitle'),
    messageBody: document.getElementById('messageBody'),
    messageOkBtn: document.getElementById('messageOkBtn'),
  };

  const state = {
    mode: 'LOADING',
    profile: null,
    currentLevelNumber: 1,
    level: null,
    selectedSeeds: [],
    selectedSeedType: null,
    shovelMode: false,
    sun: 150,
    totalSunEarned: 0,
    plants: [],
    zombies: [],
    projectiles: [],
    suns: [],
    mowers: [],
    graves: [],
    sleepingPlants: [],
    rowCount: 5,
    rowH: 86,
    colW: 96,
    boardLeft: 220,
    boardTop: 98,
    boardRight: 220 + 9 * 96,
    boardBottom: 98 + 5 * 86,
    sunLineY: 70,
    levelTime: 0,
    nextWaveIndex: 0,
    spawnQueue: [],
    waveSpawnTextTimer: 0,
    lastTime: 0,
    lastSpawnedSun: 0,
    selectedLevel: 1,
    levelClearedAt: 0,
  };

  function setMode(mode) {
    state.mode = mode;
    const showHUD = mode === 'PLAYING' || mode === 'PAUSED' || mode === 'GAME_OVER' || mode === 'LEVEL_CLEARED';
    hud.classList.toggle('hidden', !showHUD);
    if (showHUD) {
      overlay.classList.add('hidden');
      overlay.classList.remove('visible');
    } else {
      overlay.classList.remove('hidden');
      overlay.classList.add('visible');
    }
    if (mode === 'START_SCREEN') {
      showScreen('startScreen');
    }
  }

  function showScreen(name) {
    [els.startScreen, els.profileScreen, els.levelScreen, els.seedScreen, els.messageScreen].forEach(el => el.classList.add('hidden'));
    els[name].classList.remove('hidden');
    overlay.classList.remove('hidden');
    overlay.classList.add('visible');
  }

  function openMessage(title, body) {
    els.messageTitle.textContent = title;
    els.messageBody.textContent = body;
    showScreen('messageScreen');
  }

  function syncProfile() {
    if (!state.profile) return;
    els.activeProfileName.textContent = state.profile.name;
    els.seedSlotLimitText.textContent = state.profile.slotLimit || 8;
    Storage.saveProfile(state.profile);
  }

  function renderProfiles() {
    const profiles = Storage.getProfiles();
    els.profileList.innerHTML = '';
    profiles.forEach(profile => {
      const card = document.createElement('div');
      card.className = 'profileBtn';
      card.innerHTML = `
        <div><strong>${escapeHtml(profile.name)}</strong></div>
        <div>Level ${profile.highestLevel || 1}</div>
        <div class="row" style="margin-top:8px;">
          <button data-act="select">Select</button>
          <button data-act="rename">Rename</button>
          <button data-act="delete">Delete</button>
        </div>`;
      card.querySelector('[data-act="select"]').onclick = () => {
        Storage.setActiveProfile(profile.id);
        state.profile = Storage.getActiveProfile();
        syncProfile();
        showScreen('startScreen');
      };
      card.querySelector('[data-act="rename"]').onclick = () => {
        const name = prompt('Rename profile:', profile.name);
        if (name) {
          Storage.renameProfile(profile.id, name);
          renderProfiles();
          if (state.profile?.id === profile.id) {
            state.profile = Storage.getActiveProfile();
            syncProfile();
          }
        }
      };
      card.querySelector('[data-act="delete"]').onclick = () => {
        if (confirm(`Delete profile "${profile.name}"?`)) {
          Storage.deleteProfile(profile.id);
          renderProfiles();
          state.profile = Storage.getActiveProfile();
          if (state.profile) syncProfile();
        }
      };
      els.profileList.appendChild(card);
    });
  }

  function renderLevels() {
    els.levelGrid.innerHTML = '';
    const highest = state.profile?.highestLevel || 1;
    LEVELS.forEach(level => {
      const btn = document.createElement('button');
      btn.className = `levelBtn ${level.id <= highest ? 'unlocked' : 'locked'}`;
      btn.textContent = `${level.key}`;
      btn.disabled = level.id > highest;
      btn.title = `${level.label} — ${level.environment}`;
      btn.onclick = () => selectLevel(level.id);
      els.levelGrid.appendChild(btn);
    });
  }

  function renderSeedChooser() {
    if (!state.profile) return;
    const unlocked = state.profile.unlockedPlants || [];
    const limit = Math.min(state.level?.slotLimit || 8, state.profile.slotLimit || 8);
    els.seedChooser.innerHTML = '';
    const current = new Set(state.selectedSeeds);
    unlocked.forEach(name => {
      const data = PLANT_DATA[name];
      if (!data) return;
      const btn = document.createElement('button');
      btn.className = `seedBtn ${current.has(name) ? 'selected' : ''}`;
      btn.innerHTML = `<strong>${name}</strong><br><small>${data.cost} sun</small>`;
      btn.onclick = () => {
        if (current.has(name)) {
          current.delete(name);
        } else {
          if (current.size >= limit) return;
          current.add(name);
        }
        state.selectedSeeds = [...current];
        renderSeedChooser();
      };
      els.seedChooser.appendChild(btn);
    });
    if (!state.selectedSeeds.length) state.selectedSeeds = unlocked.slice(0, limit);
  }

  function selectLevel(id) {
    state.selectedLevel = id;
    const level = getLevel(id);
    state.level = level;
    const unlocked = (state.profile.unlockedPlants || []).filter(name => PLANT_DATA[name]);
    const saved = (state.profile.selectedSeeds || []).filter(name => unlocked.includes(name));
    state.selectedSeeds = (saved.length ? saved : unlocked).slice(0, Math.min(level.slotLimit, state.profile.slotLimit || 8));
    els.seedSlotLimitText.textContent = Math.min(level.slotLimit, state.profile.slotLimit || 8);
    renderSeedChooser();
    showScreen('seedScreen');
  }

  function startSelectedLevel() {
    const level = getLevel(state.selectedLevel);
    if (!level) return;
    state.profile.selectedSeeds = [...state.selectedSeeds];
    Storage.saveProfile(state.profile);
    startLevel(level);
  }

  function startLevel(level) {
    state.level = level;
    state.mode = 'PLAYING';
    overlay.classList.add('hidden');
    overlay.classList.remove('visible');
    hud.classList.remove('hidden');
    state.rowCount = level.rows;
    state.rowH = level.environment === 'pool' || level.environment === 'fog' ? 70 : 86;
    state.boardTop = 98;
    state.boardLeft = 220;
    state.colW = 96;
    state.boardRight = state.boardLeft + 9 * state.colW;
    state.boardBottom = state.boardTop + state.rowCount * state.rowH;
    state.sunLineY = state.boardTop - 22;
    state.sun = 150;
    state.totalSunEarned = 0;
    state.plants = [];
    state.zombies = [];
    state.projectiles = [];
    state.suns = [];
    state.graves = [];
    state.mowers = [];
    state.sleepingPlants = [];
    state.levelTime = 0;
    state.nextWaveIndex = 0;
    state.spawnQueue = [];
    state.waveSpawnTextTimer = 0;
    state.selectedSeedType = null;
    state.shovelMode = false;
    state.levelClearedAt = 0;
    state.lastSpawnedSun = 0;
    Object.keys(seedCooldowns).forEach(type => { seedCooldowns[type] = 0; });
    for (let r = 0; r < state.rowCount; r++) {
      const y = rowCenter(r);
      const mower = new LawnMower(r, state.boardLeft - 42);
      mower.y = y;
      state.mowers.push(mower);
    }
    if (level.environment === 'night') {
      for (let i = 0; i < 4; i++) {
        const row = Math.floor(Math.random() * 5);
        const col = 4 + Math.floor(Math.random() * 4);
        state.graves.push(new Grave(row, col, cellCenterX(col), rowCenter(row)));
      }
    }
    if (level.environment === 'fog' || level.environment === 'night') {
      // Slight fog/night pressure by default.
      state.lastSpawnedSun = 1000;
    }
    updateHUD();
  }

  function rowCenter(row) { return state.boardTop + row * state.rowH + state.rowH / 2; }
  function cellCenterX(col) { return state.boardLeft + col * state.colW + state.colW / 2; }
  function cellAtPoint(x, y) {
    const col = Math.floor((x - state.boardLeft) / state.colW);
    const row = Math.floor((y - state.boardTop) / state.rowH);
    if (col < 0 || col > 8 || row < 0 || row >= state.rowCount) return null;
    return { row, col, x: cellCenterX(col), y: rowCenter(row) };
  }
  function getPlantsAtCell(row, col) {
    return state.plants.filter(p => !p.dead && p.row === row && p.col === col);
  }
  function getPlantAt(row, col) {
    return getPlantsAtCell(row, col)[0] || null;
  }
  function getPlantByPos(row, x) {
    return state.plants.find(p => !p.dead && p.row === row && Math.abs(p.x - x) < 35) || null;
  }
  function getBlockingPlantAhead(row, zombieX) {
    let best = null;
    for (const p of state.plants) {
      if (p.dead || p.row !== row) continue;
      if (p.x < zombieX + 36 && p.x > zombieX - 100) {
        if (!best) best = p;
        else if (best.type === 'LilyPad' || best.type === 'FlowerPot' || best.type === 'Pumpkin') best = p;
        else if (!(p.type === 'LilyPad' || p.type === 'FlowerPot' || p.type === 'Pumpkin') && p.x > best.x) best = p;
      }
    }
    return best;
  }

  function canPlacePlant(type, row, col) {
    const level = state.level;
    if (!level) return false;
    const plants = getPlantsAtCell(row, col);
    const supports = ['LilyPad', 'Pumpkin', 'FlowerPot'];
    const existingSupport = plants.find(p => supports.includes(p.type));
    const existingNonSupport = plants.find(p => !supports.includes(p.type));
    if (type === 'LilyPad' || type === 'Pumpkin' || type === 'FlowerPot') {
      return !existingSupport && !existingNonSupport;
    }
    if (existingNonSupport) return false;
    if ((level.environment === 'pool' || level.environment === 'fog') && [2, 3].includes(row)) {
      return !!existingSupport || type === 'SeaShroom' || type === 'TangleKelp' || type === 'Cattail';
    }
    return true;
  }

  function placePlant(type, row, col) {
    const data = PLANT_DATA[type];
    if (!data) return;
    if (state.sun < data.cost) return;
    if ((state.seedCooldowns?.[type] || 0) > 0) return;
    if (!canPlacePlant(type, row, col)) return;
    const x = cellCenterX(col);
    const y = rowCenter(row);
    state.sun -= data.cost;
    state.plants.push(new Plant(type, row, col, x, y));
    state.seedCooldowns[type] = data.recharge;
    if (type === 'PuffShroom' || type === 'SunShroom' || type === 'FumeShroom' || type === 'HypnoShroom') {
      state.sleepingPlants.push(state.plants[state.plants.length - 1]);
    }
    updateHUD();
  }

  function spawnZombie(type, row, waveFlag = false) {
    const z = new Zombie(type, row, state.boardRight + 50);
    z.y = rowCenter(row) + 4;
    if (waveFlag) z.flag = true;
    state.zombies.push(z);
    return z;
  }

  function spawnSun(x, y, value = 25, auto = true) {
    const s = new SunToken(x, y, value, auto);
    if (!auto) s.y = 0;
    state.suns.push(s);
  }

  function spawnProjectile(x, y, row, speed, damage, opts) {
    state.projectiles.push(new Projectile(x, y, row, speed, damage, opts));
  }

  function spawnStar(x, y, row, speed, damage) {
    state.projectiles.push(new Projectile(x, y, row, speed, damage, { kind: 'pea' }));
  }

  function updateHUD() {
    els.sunCount.textContent = Math.floor(state.sun);
    els.levelLabel.textContent = state.level ? state.level.key : '—';
    els.waveNumber.textContent = Math.min(state.nextWaveIndex + 1, state.level?.waves.length || 1);
    els.waveTotal.textContent = state.level?.waves.length || 1;
    els.activeProfileName.textContent = state.profile?.name || '—';
    els.shovelBtn.classList.toggle('selected', state.shovelMode);
    renderSeedBank();
  }

  const seedCooldowns = {};
  state.seedCooldowns = seedCooldowns;

  function renderSeedBank() {
    if (!state.profile) return;
    const selected = (state.selectedSeeds.length ? state.selectedSeeds : (state.profile.selectedSeeds?.length ? state.profile.selectedSeeds : state.profile.unlockedPlants)).filter(type => PLANT_DATA[type]).slice(0, Math.min(state.level?.slotLimit || 8, state.profile.slotLimit || 8));
    els.seedBank.innerHTML = '';
    selected.forEach(type => {
      const data = PLANT_DATA[type];
      if (!data) return;
      const btn = document.createElement('button');
      btn.className = 'seedPacket';
      btn.innerHTML = `<div class="seedName">${type}</div><div class="sunCost">${data.cost}</div><div class="cooldownMask"></div>`;
      const mask = btn.querySelector('.cooldownMask');
      const available = (seedCooldowns[type] || 0) <= 0 && state.sun >= data.cost;
      btn.classList.toggle('disabled', !available);
      const cooldown = Math.max(0, seedCooldowns[type] || 0);
      if (cooldown > 0) {
        mask.style.transform = `scaleY(${Math.min(1, cooldown / data.recharge)})`;
      } else {
        mask.style.transform = 'scaleY(0)';
      }
      btn.onclick = () => {
        if (cooldown > 0) return;
        state.selectedSeedType = type;
        state.shovelMode = false;
        renderSeedBank();
      };
      btn.classList.toggle('selected', state.selectedSeedType === type);
      els.seedBank.appendChild(btn);
    });
  }

  function handleBoardClick(x, y) {
    const cell = cellAtPoint(x, y);
    if (!cell) return;
    const plantsHere = getPlantsAtCell(cell.row, cell.col);
    const supports = ['LilyPad', 'Pumpkin', 'FlowerPot'];
    const removable = plantsHere.find(p => !supports.includes(p.type)) || plantsHere[0];
    if (state.shovelMode && removable) {
      removable.dead = true;
      state.shovelMode = false;
      updateHUD();
      return;
    }
    if (!state.selectedSeedType) return;
    placePlant(state.selectedSeedType, cell.row, cell.col);
  }

  function handleSunClick(x, y) {
    for (const sun of state.suns) {
      if (!sun.dead && sun.contains(x, y)) {
        sun.dead = true;
        state.sun += sun.value;
        state.totalSunEarned += sun.value;
        updateHUD();
        return true;
      }
    }
    return false;
  }

  function handleZombieReachedLeft(zombie) {
    const mower = state.mowers[zombie.row];
    if (mower && !mower.used && !mower.active) {
      mower.active = true;
      zombie.dead = true;
      return;
    }
    if (mower && mower.active) return;
    setMode('GAME_OVER');
    showScreen('messageScreen');
    els.messageTitle.textContent = 'Game Over';
    els.messageBody.textContent = 'The zombies ate your brains.';
  }

  function checkLevelClear() {
    if (!state.level || state.mode !== 'PLAYING') return;
    const wavesDone = state.nextWaveIndex >= state.level.waves.length;
    const zombiesGone = state.zombies.every(z => z.dead);
    if (wavesDone && zombiesGone && state.levelClearedAt === 0) {
      state.levelClearedAt = performance.now();
      setMode('LEVEL_CLEARED');
      openMessage('Level Cleared', `${state.level.key} complete!`);
      if (state.profile) {
        const next = Math.min(50, Math.max(state.profile.highestLevel || 1, state.level.id + 1));
        Storage.saveProgress(state.profile, {
          highestLevel: next,
          totalSun: state.totalSunEarned,
          unlockedPlants: state.level.unlocks,
          selectedSeeds: state.selectedSeeds,
          slotLimit: Math.max(state.profile.slotLimit || 8, state.level.slotLimit),
        });
        syncProfile();
      }
    }
  }

  function updateSeedCooldowns(dt) {
    for (const key of Object.keys(seedCooldowns)) {
      seedCooldowns[key] = Math.max(0, seedCooldowns[key] - dt);
    }
  }

  function updateGame(dt) {
    if (state.mode !== 'PLAYING') return;
    state.levelTime += dt;
    updateSeedCooldowns(dt);

    const waves = state.level.waves;
    while (state.nextWaveIndex < waves.length && state.levelTime >= waves[state.nextWaveIndex].time) {
      const wave = waves[state.nextWaveIndex];
      state.waveSpawnTextTimer = wave.huge ? 4 : 0;
      if (wave.huge) hugeWaveText.classList.remove('hidden');
      wave.zombies.forEach((entry, idx) => {
        for (let i = 0; i < entry.count; i++) {
          state.spawnQueue.push({
            type: entry.type,
            row: Math.floor(Math.random() * state.rowCount),
            at: state.levelTime + i * entry.spacing + idx * 0.15,
          });
        }
      });
      state.nextWaveIndex += 1;
    }
    if (state.waveSpawnTextTimer > 0) {
      state.waveSpawnTextTimer -= dt;
      if (state.waveSpawnTextTimer <= 0) hugeWaveText.classList.add('hidden');
    }

    state.spawnQueue.sort((a, b) => a.at - b.at);
    while (state.spawnQueue.length && state.spawnQueue[0].at <= state.levelTime) {
      const entry = state.spawnQueue.shift();
      spawnZombie(entry.type, entry.row, entry.type === 'FlagZombie');
    }

    if (state.level.environment !== 'night' && state.levelTime - state.lastSpawnedSun > 10) {
      state.lastSpawnedSun = state.levelTime;
      spawnSun(state.boardLeft + 50 + Math.random() * 700, 0, 25, false);
    }

    for (const mower of state.mowers) {
      mower.update(state, dt);
    }
    for (const grave of state.graves) {
      if (grave.dead) continue;
    }
    for (const plant of state.plants) plant.update(state, dt);
    for (const zombie of state.zombies) zombie.update(state, dt);
    for (const proj of state.projectiles) proj.update(state, dt);
    for (const sun of state.suns) sun.update(state, dt);

    state.plants = state.plants.filter(p => !p.dead);
    state.zombies = state.zombies.filter(z => !z.dead);
    state.projectiles = state.projectiles.filter(p => !p.dead);
    state.suns = state.suns.filter(s => !s.dead);
    state.graves = state.graves.filter(g => !g.dead);
    checkLevelClear();
    updateHUD();
  }

  function drawMenuBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#2a5930';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#5a3f25';
    for (let i = 0; i < 5; i++) {
      const x = 80 + i * 170;
      ctx.fillRect(x, 500 + (i % 2) * 18, 74, 88);
      ctx.fillStyle = '#71502f';
      ctx.fillRect(x - 16, 488, 104, 16);
      ctx.fillStyle = '#5a3f25';
    }
    ctx.fillStyle = 'rgba(255,255,255,.12)';
    ctx.fillText('', 0, 0);
  }

  function drawGame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawBackground();
    drawGrid();
    for (const grave of state.graves) grave.draw(ctx);
    for (const mower of state.mowers) mower.draw(ctx);
    for (const plant of state.plants) plant.draw(ctx, state);
    for (const proj of state.projectiles) proj.draw(ctx);
    for (const zombie of state.zombies) zombie.draw(ctx);
    for (const sun of state.suns) sun.draw(ctx);
    drawSelection();
  }

  function drawBackground() {
    ctx.fillStyle = state.level?.environment === 'night' ? '#23311f' : '#6aab57';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#4f8e46';
    ctx.fillRect(0, state.boardTop - 18, canvas.width, state.boardBottom - state.boardTop + 36);
    if (state.level?.environment === 'pool' || state.level?.environment === 'fog') {
      ctx.fillStyle = 'rgba(56,109,180,.72)';
      [2, 3].forEach(r => {
        ctx.fillRect(state.boardLeft, state.boardTop + r * state.rowH, 864, state.rowH);
      });
    }
    if (state.level?.environment === 'roof') {
      const grad = ctx.createLinearGradient(state.boardLeft, state.boardTop, state.boardRight, state.boardBottom);
      grad.addColorStop(0, '#9d6c39');
      grad.addColorStop(1, '#c28b53');
      ctx.fillStyle = grad;
      ctx.fillRect(state.boardLeft, state.boardTop, 864, state.rowCount * state.rowH);
      ctx.strokeStyle = 'rgba(0,0,0,.15)';
      for (let i = 0; i < 6; i++) {
        ctx.beginPath();
        ctx.moveTo(state.boardLeft, state.boardTop + i * 86 - 26);
        ctx.lineTo(state.boardRight, state.boardTop + i * 86 + 10);
        ctx.stroke();
      }
    }
    if (state.level?.environment === 'fog') {
      ctx.fillStyle = 'rgba(220,235,255,.2)';
      ctx.fillRect(state.boardLeft + 460, state.boardTop, 400, state.boardBottom - state.boardTop);
    }
  }

  function drawGrid() {
    ctx.strokeStyle = 'rgba(0,0,0,.18)';
    ctx.lineWidth = 1;
    for (let r = 0; r <= state.rowCount; r++) {
      const y = state.boardTop + r * state.rowH;
      ctx.beginPath(); ctx.moveTo(state.boardLeft, y); ctx.lineTo(state.boardRight, y); ctx.stroke();
    }
    for (let c = 0; c <= 9; c++) {
      const x = state.boardLeft + c * state.colW;
      ctx.beginPath(); ctx.moveTo(x, state.boardTop); ctx.lineTo(x, state.boardBottom); ctx.stroke();
    }
  }

  function drawSelection() {
    if (!state.selectedSeedType) return;
    ctx.save();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(8, 8, 100, 34);
    ctx.restore();
  }

  function tick(t) {
    const dt = Math.min(0.033, (t - state.lastTime) / 1000 || 0);
    state.lastTime = t;
    if (state.mode === 'PLAYING') updateGame(dt);
    if (state.mode === 'PLAYING' || state.mode === 'PAUSED') drawGame(); else drawMenuBackground();
    requestAnimationFrame(tick);
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"]+/g, s => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[s] || s));
  }

  function init() {
    state.profile = Storage.initIfEmpty();
    syncProfile();
    renderProfiles();
    renderLevels();
    renderSeedChooser();
    updateHUD();
    setMode('START_SCREEN');
    drawMenuBackground();
    requestAnimationFrame(tick);
  }

  // UI bindings
  els.changeProfileBtn.onclick = () => { renderProfiles(); showScreen('profileScreen'); };
  els.backFromProfileBtn.onclick = () => showScreen('startScreen');
  els.createProfileBtn.onclick = () => {
    const name = els.profileNameInput.value.trim();
    const profile = Storage.createProfile(name || `Player ${Storage.getProfiles().length + 1}`);
    state.profile = profile;
    els.profileNameInput.value = '';
    renderProfiles();
    renderLevels();
    syncProfile();
    showScreen('startScreen');
  };
  els.adventureBtn.onclick = () => { renderLevels(); showScreen('levelScreen'); };
  els.backFromLevelBtn.onclick = () => showScreen('startScreen');
  els.startLevelBtn.onclick = () => startSelectedLevel();
  els.cancelSeedBtn.onclick = () => showScreen('levelScreen');
  els.messageOkBtn.onclick = () => {
    if (state.mode === 'GAME_OVER') {
      setMode('START_SCREEN');
      showScreen('startScreen');
    } else if (state.mode === 'LEVEL_CLEARED') {
      setMode('START_SCREEN');
      renderLevels();
      showScreen('levelScreen');
    } else if (state.mode === 'PAUSED') {
      setMode('PLAYING');
      overlay.classList.add('hidden');
      overlay.classList.remove('visible');
    } else {
      showScreen('startScreen');
    }
  };
  els.shovelBtn.onclick = () => { state.shovelMode = !state.shovelMode; state.selectedSeedType = null; renderSeedBank(); };
  els.miniGamesBtn.onclick = () => openMessage('Mini-games', 'Mini-games are a placeholder in this web build.');
  els.optionsBtn.onclick = () => openMessage('Options', 'Options are a placeholder in this web build.');

  canvas.addEventListener('click', (ev) => {
    const rect = canvas.getBoundingClientRect();
    const x = (ev.clientX - rect.left) * (canvas.width / rect.width);
    const y = (ev.clientY - rect.top) * (canvas.height / rect.height);
    if (state.mode !== 'PLAYING') return;
    if (handleSunClick(x, y)) return;
    handleBoardClick(x, y);
  });

  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      if (state.mode === 'PLAYING') {
        setMode('PAUSED');
        openMessage('Paused', 'Press OK to return to the game screen.');
      }
    }
    if (ev.key.toLowerCase() === 's') {
      state.shovelMode = !state.shovelMode;
      state.selectedSeedType = null;
      renderSeedBank();
    }
  });

  window.Game = {
    state,
    startLevel,
    spawnSun,
    spawnProjectile,
    spawnZombie,
    getPlantAt,
    getBlockingPlantAhead,
  };

  init();
})();

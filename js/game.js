/* =========================================================
   ZOMBIE SHOOTER — Bucle Principal, Oleadas, Boss y Récords
   ========================================================= */

(function () {
  const STORAGE_KEY = 'zombieShooter_records_v1';
  const NORMAL_MAX_WAVES = 10;
  const CH2_SPACE_MAPS = new Set(['space_moon_far', 'space_mars_near', 'dark_void', 'space_zplanet_near']);

  const canvas = document.getElementById('game-canvas');
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = canvas.width;
  const H = canvas.height;

  const viewport = document.getElementById('viewport');
  const logoCanvas = document.getElementById('logo-canvas');

  // Elementos UI
  const ui = {
    hud: document.getElementById('hud'),
    hpFill: document.getElementById('hp-fill'),
    hpText: document.getElementById('hp-text'),
    waveLabel: document.getElementById('wave-label'),
    waveSub: document.getElementById('wave-sub'),
    scoreText: document.getElementById('score-text'),
    bossHud: document.getElementById('boss-hud'),
    bossTitle: document.getElementById('boss-title'),
    bossPhaseLines: document.getElementById('boss-phase-lines'),
    bossHpFill: document.getElementById('boss-hp-fill'),
    bossHpText: document.getElementById('boss-hp-text'),
    cutsceneUi: document.getElementById('cutscene-ui'),
    cutsceneSubtitle: document.getElementById('cutscene-subtitle'),
    reloadBanner: document.getElementById('reload-banner'),
    headshotBanner: document.getElementById('headshot-banner'),
    headshotDmg: document.getElementById('headshot-dmg'),
    upgradesPanel: document.getElementById('upgrades-panel'),
    weaponNameHud: document.getElementById('weapon-name-hud'),
    ammoText: document.getElementById('ammo-text'),
    reloadBarWrap: document.getElementById('reload-bar-wrap'),
    reloadBarFill: document.getElementById('reload-bar-fill'),
    weaponSlots: document.querySelectorAll('.weapon-slot'),
    btnMute: document.getElementById('btn-mute'),
    btnPause: document.getElementById('btn-pause'),
    recScore: document.getElementById('rec-score'),
    recWave: document.getElementById('rec-wave'),
    screenMenu: document.getElementById('screen-menu'),
    screenChapters: document.getElementById('screen-chapters'),
    chaptersTitle: document.getElementById('chapters-title'),
    screenStorySelect: document.getElementById('screen-story-select'),
    storyLevelsGrid: document.getElementById('story-levels-grid'),
    screenCh2Select: document.getElementById('screen-ch2-select'),
    ch2LevelsGrid: document.getElementById('ch2-levels-grid'),
    eezControls: document.getElementById('eez-controls'),
    eezSideLabel: document.getElementById('eez-side-label'),
    weaponSlotsContainer: document.getElementById('weapon-slots'),
    screenMapChapters: document.getElementById('screen-map-chapters'),
    mapChaptersTitle: document.getElementById('map-chapters-title'),
    screenMapSelect: document.getElementById('screen-map-select'),
    mapSelectTitle: document.getElementById('map-select-title'),
    mapSelectGrid: document.getElementById('map-select-grid'),
    screenRules: document.getElementById('screen-rules'),
    screenUpgrade: document.getElementById('screen-upgrade'),
    upgradeTitle: document.getElementById('upgrade-title'),
    upgradeOptions: document.getElementById('upgrade-options'),
    screenPause: document.getElementById('screen-pause'),
    screenGameover: document.getElementById('screen-gameover'),
    gameoverStats: document.getElementById('gameover-stats'),
    screenVictory: document.getElementById('screen-victory'),
    victoryStats: document.getElementById('victory-stats')
  };

  // Estado global del juego
  let state = {
    screen: 'menu', // 'menu' | 'rules' | 'cutscene' | 'playing' | 'upgrade' | 'paused' | 'gameover' | 'victory'
    mode: 'normal', // 'normal' | 'infinite' | 'story'
    currentMapId: 'highway',
    currentMapName: '',
    selectedMapId: 'highway',
    mapPack: 'ch1', // 'ch1' | 'ch2'
    pendingMode: 'normal',
    chapterTarget: 'play', // 'play' | 'levels'
    brokenLamps: {},
    time: 0,
    hp: 100,
    maxHp: 100,
    score: 0,
    kills: 0,
    headshots: 0,
    wave: 1,
    isBossWave: false,
    zombiesToSpawn: 0,
    spawnTimer: 0,
    spawnInterval: 1.4,
    zombies: [],
    boss: null,
    orbs: [],
    medkits: [],
    particles: [],
    floatingTexts: [],
    arsenal: window.WeaponSystem.createArsenal(),
    mouseX: W / 2,
    mouseY: H / 2,
    mouseDown: false,
    hitMarkerTimer: 0,
    hitMarkerHeadshot: false,
    headshotBannerTimer: 0,
    damageFlash: 0,
    screenShake: 0,
    bannerText: '',
    bannerSub: '',
    bannerTimer: 0,
    sniper: {
      active: false,
      timer: 60,
      ammo: 25,
      maxAmmo: 25,
      boltCooldown: 0,
      boltDuration: 2.0,
      scoped: false,
      recoil: 0,
      muzzleFlash: 0
    }
  };

  // Cargar y guardar récords en localStorage
  function loadRecords() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          bestScore: Number(parsed.bestScore) || 0,
          bestWave: Number(parsed.bestWave) || 0
        };
      }
    } catch (_) {}
    return { bestScore: 0, bestWave: 0 };
  }

  function saveRecords(score, wave) {
    const rec = loadRecords();
    let updated = false;
    if (score > rec.bestScore) {
      rec.bestScore = score;
      updated = true;
    }
    if (wave > rec.bestWave) {
      rec.bestWave = wave;
      updated = true;
    }
    if (updated) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(rec));
      } catch (_) {}
    }
    refreshRecordsUI();
    return rec;
  }

  function refreshRecordsUI() {
    const rec = loadRecords();
    ui.recScore.textContent = rec.bestScore;
    ui.recWave.textContent = rec.bestWave;
  }

  function getZombieLevelForWave(wave) {
    return Math.floor((wave - 1) / 2) + 1;
  }

  function setScreen(name) {
    state.screen = name;
    ui.screenMenu.classList.toggle('hidden', name !== 'menu');
    ui.screenChapters.classList.toggle('hidden', name !== 'chapters');
    ui.screenStorySelect.classList.toggle('hidden', name !== 'story-select');
    ui.screenCh2Select.classList.toggle('hidden', name !== 'ch2-select');
    ui.screenMapChapters.classList.toggle('hidden', name !== 'map-chapters');
    ui.screenMapSelect.classList.toggle('hidden', name !== 'map-select');
    ui.screenRules.classList.toggle('hidden', name !== 'rules');
    ui.screenUpgrade.classList.toggle('hidden', name !== 'upgrade');
    ui.screenPause.classList.toggle('hidden', name !== 'paused');
    ui.screenGameover.classList.toggle('hidden', name !== 'gameover');
    ui.screenVictory.classList.toggle('hidden', name !== 'victory');
    ui.cutsceneUi.classList.toggle('hidden', name !== 'cutscene');

    if (name !== 'cutscene') {
      if (window.Cutscenes && window.Cutscenes.cancel) window.Cutscenes.cancel();
      ui.cutsceneSubtitle.textContent = '';
      ui.cutsceneSubtitle.classList.add('hidden');
    }

    const inGame = name === 'playing' || name === 'upgrade' || name === 'paused';
    ui.hud.classList.toggle('hidden', !inGame);
    ui.btnPause.classList.toggle('hidden', name !== 'playing' && name !== 'paused');
    viewport.classList.toggle('playing-cursor', name === 'playing');

    if (name !== 'playing') {
      state.mouseDown = false;
      state.headshotBannerTimer = 0;
      ui.headshotBanner.classList.add('hidden');
    }
    if (name === 'menu') {
      state.zombies = [];
      state.boss = null;
      state.orbs = [];
      state.medkits = [];
      state.particles = [];
      state.floatingTexts = [];
      state.sniper.active = false;
      state.sniper.scoped = false;
      state.brokenLamps = {};
      state.damageFlash = 0;
      state.bannerTimer = 0;
      if (window.Chapter2) window.Chapter2.stop();
      ui.eezControls.classList.add('hidden');
      ui.upgradesPanel.classList.add('hidden');
      ui.weaponSlotsContainer.classList.remove('hidden');
    }
    if (name === 'menu' || name === 'gameover' || name === 'victory' || name === 'cutscene') {
      window.RetroAudio.setMusic('off');
    }
  }

  function playCutscene(cutsceneId, onDone) {
    setScreen('cutscene');
    window.Cutscenes.start(cutsceneId, () => {
      ui.cutsceneSubtitle.classList.add('hidden');
      if (onDone) onDone();
    });
  }

  function showHeadshotBanner(dmg) {
    state.headshotBannerTimer = 1.0;
    ui.headshotDmg.textContent = `-${dmg}`;
    ui.headshotBanner.classList.remove('hidden');
    ui.headshotBanner.style.animation = 'none';
    void ui.headshotBanner.offsetWidth;
    ui.headshotBanner.style.animation = '';
  }

  function showBanner(title, sub, duration) {
    state.bannerText = title;
    state.bannerSub = sub || '';
    state.bannerTimer = duration || 2.2;
  }

  function startGame(mode, chosenMapId) {
    window.RetroAudio.ensureContext();
    state.mode = mode;
    state.hp = 100;
    state.maxHp = 100;
    state.score = 0;
    state.kills = 0;
    state.headshots = 0;
    state.wave = 1;
    state.isBossWave = false;
    state.zombies = [];
    state.boss = null;
    state.orbs = [];
    state.medkits = [];
    state.particles = [];
    state.floatingTexts = [];
    state.arsenal = window.WeaponSystem.createArsenal();
    if (chosenMapId) state.selectedMapId = chosenMapId;
    state.currentMapId = mode === 'story' ? 'house' : (state.selectedMapId || 'highway');
    state.currentMapName = '';
    state.brokenLamps = {};
    state.sniper.active = false;
    state.sniper.scoped = false;
    state.damageFlash = 0;
    state.screenShake = 0;
    state.hitMarkerTimer = 0;

    if (mode === 'story') {
      startStoryFromWave(1);
    } else {
      setScreen('playing');
      startWave(1);
      updateHUD();
    }
  }

  function openMapChapterPicker(mode) {
    state.pendingMode = mode;
    ui.mapChaptersTitle.textContent = mode === 'infinite'
      ? '🗺 MAPAS — MODO INFINITO'
      : '🗺 MAPAS — MODO NORMAL';
    setScreen('map-chapters');
  }

  function openMapSelector(pack) {
    state.mapPack = pack;
    buildMapSelector(pack);
    const modeLabel = state.pendingMode === 'infinite' ? 'MODO INFINITO' : 'MODO NORMAL';
    const packLabel = pack === 'ch2' ? 'CAPÍTULO 2' : 'CAPÍTULO 1';
    ui.mapSelectTitle.textContent = `🗺 ${packLabel} — ${modeLabel}`;
    setScreen('map-select');
  }

  function buildMapSelector(pack) {
    const ch1Maps = [
      { id: 'highway', title: '🛣 CARRETERA NOCTURNA', desc: 'Mapa clásico nocturno', cls: 'sniper-level' },
      { id: 'house', title: '🏠 TU CASA', desc: 'Salón nocturno con puerta abierta' },
      { id: 'ruined_street', title: '🧱 CALLE EN RUINAS', desc: 'Edificios destruidos y pared rota' },
      { id: 'night_park', title: '🌲 PARQUE NOCTURNO', desc: 'Sendero oscuro entre árboles' },
      { id: 'city_avenue', title: '🏙 AVENIDA DE LA CIUDAD', desc: 'Rascacielos y semáforos' },
      { id: 'river_bridge', title: '🌉 PUENTE SOBRE EL RÍO', desc: 'Puente metálico bajo la luna' },
      { id: 'gas_station', title: '🔥 GASOLINERA EN LLAMAS', desc: 'Surtidores y bidones ardiendo' },
      { id: 'foggy_forest', title: '🌫 BOSQUE CON NIEBLA', desc: 'Pinos altos y niebla espesa' },
      { id: 'lab_entrance', title: '🚨 ENTRADA DEL LABORATORIO', desc: 'Complejo científico con alarma' },
      { id: 'laboratory', title: '🧪 LABORATORIO SECRETO', desc: 'Interior del laboratorio', cls: 'boss-level' }
    ];
    const ch2Maps = [
      { id: 'space_moon_far', title: '🌙 ESPACIO (LUNA)', desc: 'OVNIs zombi que disparan cada 3s', cls: 'sniper-level' },
      { id: 'moon_surface', title: '🌑 SUPERFICIE LUNAR', desc: 'La Luna con Marte al fondo' },
      { id: 'moon_central', title: '🏭 CENTRAL LUNAR', desc: 'Base zombi en la Luna' },
      { id: 'space_mars_near', title: '🔴 ÓRBITA DE MARTE', desc: 'Espacio rojo cerca de Marte' },
      { id: 'mars_central', title: '🌋 SUPERFICIE DE MARTE', desc: 'Desierto rojo marciano' },
      { id: 'dark_void', title: '🌌 VACÍO OSCURO', desc: 'Espacio profundo con pocas estrellas' },
      { id: 'eez_interior_1', title: '🛸 INTERIOR EEZ I', desc: 'Pasillos de la estación espacial' },
      { id: 'eez_core', title: '⚡ SALA DEL NÚCLEO', desc: 'Núcleo de energía de la EEZ' },
      { id: 'space_zplanet_near', title: '🪐 ÓRBITA PLANETA ZOMBI', desc: 'Planeta alienígena verde al fondo' },
      { id: 'zombie_planet', title: '☣️ PLANETA ZOMBI', desc: 'Superficie del origen zombi', cls: 'boss-level' }
    ];
    const list = pack === 'ch2' ? ch2Maps : ch1Maps;
    ui.mapSelectGrid.innerHTML = '';
    list.forEach((m) => {
      const btn = document.createElement('button');
      btn.className = 'level-btn' + (m.cls ? ' ' + m.cls : '');
      btn.innerHTML = `
        <span class="level-num">${m.title}</span>
        <span class="level-desc">${m.desc}</span>
      `;
      btn.addEventListener('click', () => {
        state.mapPack = pack;
        startGame(state.pendingMode, m.id);
      });
      ui.mapSelectGrid.appendChild(btn);
    });
  }

  // Inicia el Modo Historia directamente desde cualquier oleada (1..10) con sus armas y mejoras acumuladas
  function startStoryFromWave(targetWave) {
    window.RetroAudio.ensureContext();
    state.mode = 'story';
    state.hp = 100;
    state.maxHp = 100;
    state.score = 0;
    state.kills = 0;
    state.headshots = 0;
    state.wave = targetWave;
    state.isBossWave = false;
    state.zombies = [];
    state.boss = null;
    state.orbs = [];
    state.medkits = [];
    state.particles = [];
    state.floatingTexts = [];
    state.arsenal = window.WeaponSystem.createArsenal();
    state.sniper.active = false;
    state.sniper.scoped = false;
    state.damageFlash = 0;
    state.screenShake = 0;
    state.hitMarkerTimer = 0;

    // Aplicar mejoras acumuladas de oleadas anteriores
    for (let w = 1; w < targetWave; w++) {
      applyStoryWaveUpgrade(w);
    }
    // Desbloquear armas que ya tendrías en esa oleada
    if (targetWave >= 3) window.WeaponSystem.unlockStoryWeapon(state.arsenal, 'shotgun');
    if (targetWave >= 5) window.WeaponSystem.unlockStoryWeapon(state.arsenal, 'smg');
    if (targetWave >= 7) window.WeaponSystem.unlockStoryWeapon(state.arsenal, 'flamethrower');

    for (const w of Object.values(state.arsenal.weapons)) {
      if (w.unlocked) w.ammo = window.WeaponSystem.getEffectiveMag(state.arsenal, w);
    }

    if (targetWave === 1) {
      playCutscene('intro', () => {
        setScreen('playing');
        startWave(1);
      });
    } else if (targetWave === 3) {
      playCutscene('shotgun_find', () => {
        setScreen('playing');
        startWave(3);
      });
    } else if (targetWave === 5) {
      playCutscene('smg_find', () => {
        setScreen('playing');
        startWave(5);
      });
    } else if (targetWave === 7) {
      playCutscene('flamethrower_find', () => {
        setScreen('playing');
        startWave(7);
      });
    } else if (targetWave === 9) {
      playCutscene('sniper_find', () => {
        setScreen('playing');
        startSniperWave9();
      });
    } else if (targetWave === 10) {
      playCutscene('boss_intro', () => {
        setScreen('playing');
        startBossWave();
      });
    } else {
      setScreen('playing');
      startWave(targetWave);
    }
  }

  function buildCh2LevelSelector() {
    if (!window.Chapter2) return;
    ui.ch2LevelsGrid.innerHTML = '';
    window.Chapter2.getWaveList().forEach((lvl) => {
      const btn = document.createElement('button');
      btn.className = 'level-btn' + (lvl.cls ? ' ' + lvl.cls : '');
      btn.innerHTML = `
        <span class="level-num">${lvl.title}</span>
        <span class="level-desc">${lvl.desc}</span>
      `;
      btn.addEventListener('click', () => startChapter2(lvl.wave));
      ui.ch2LevelsGrid.appendChild(btn);
    });
  }

  function startChapter2(targetWave) {
    window.RetroAudio.ensureContext();
    state.mode = 'chapter2';
    state.wave = targetWave || 1;
    ui.weaponSlotsContainer.classList.add('hidden');
    setScreen('playing');
    window.Chapter2.startFromWave(targetWave || 1);
  }

  function renderUpgradesPanel(damageMult, magMult, reloadMult) {
    const tags = [];
    const dmgPct = Math.round((damageMult - 1) * 100);
    const magPct = Math.round((magMult - 1) * 100);
    const relPct = Math.round((1 - reloadMult) * 100);
    if (dmgPct > 0) tags.push(`<div class="upgrade-tag dmg">🎯 +${dmgPct}% DAÑO</div>`);
    if (magPct > 0) tags.push(`<div class="upgrade-tag mag">🔋 +${magPct}% BALAS</div>`);
    if (relPct > 0) tags.push(`<div class="upgrade-tag rel">⚡ +${relPct}% RECARGA</div>`);
    if (tags.length === 0) {
      ui.upgradesPanel.classList.add('hidden');
      ui.upgradesPanel.innerHTML = '';
    } else {
      ui.upgradesPanel.innerHTML = tags.join('');
      ui.upgradesPanel.classList.remove('hidden');
    }
  }

  function updateCh2HUD() {
    const s = window.Chapter2.getState();
    renderUpgradesPanel(s.damageMult, s.magMult, s.reloadMult);
    const hpPct = Math.max(0, Math.min(100, (s.hp / s.maxHp) * 100));
    ui.hpFill.style.width = `${hpPct}%`;
    ui.hpFill.classList.toggle('low', s.hp <= 30);
    ui.hpText.textContent = `${s.hp} / ${s.maxHp}`;
    ui.scoreText.textContent = s.score;

    const wObj = window.Chapter2.CH2_WEAPONS[s.weaponId];
    ui.weaponNameHud.textContent = wObj ? wObj.name : 'ARMA';

    // Controles EEZ solo en oleada 13
    ui.eezControls.classList.toggle('hidden', !s.eez);
    if (s.eez) {
      ui.eezSideLabel.textContent = s.eez.sideNames[s.eez.side];
    }

    // Boss Planetta Zombi en oleada 20 (3 corazones)
    if (s.boss20) {
      ui.bossHud.classList.remove('hidden');
      ui.bossPhaseLines.classList.add('hidden');
      const heartsStr = '❤️'.repeat(s.boss20.hearts) + '🖤'.repeat(Math.max(0, s.boss20.maxHearts - s.boss20.hearts));
      ui.bossTitle.textContent = `🪐 PLANETTA ZOMBI · ${heartsStr}`;
      ui.bossHpFill.style.width = `${(s.boss20.hearts / s.boss20.maxHearts) * 100}%`;
      ui.bossHpText.textContent = `${s.boss20.hearts} / ${s.boss20.maxHearts} CORAZONES`;
    } else {
      ui.bossHud.classList.add('hidden');
    }

    // Etiqueta de oleada
    if (s.w16 && s.w16.phase === 'sniper') {
      const secs = Math.max(0, Math.ceil(s.w16.timer));
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      ui.waveLabel.textContent = `🎯 OL. 16 · ⏱ ${mm}:${ss}`;
      ui.waveSub.textContent = `ZOMBIS RESTANTES: ${s.enemies.length} / 20`;
    } else if (s.w16 && s.w16.phase === 'core') {
      ui.waveLabel.textContent = '🔥 OL. 16 · NÚCLEO EEZ';
      ui.waveSub.textContent = `NÚCLEO: ${s.w16.coreHp}/${s.w16.coreMaxHp} · CALOR -1 VIDA/s`;
    } else if (s.bhPhase) {
      ui.waveLabel.textContent = '🌀 OL. 7 · AGUJEROS NEGROS';
      ui.waveSub.textContent = `CERRADOS: ${s.bhActiveIdx} / 4 · PULSA LAS TECLAS`;
    } else if (s.marsCentral) {
      ui.waveLabel.textContent = 'CAP. 2 · OLEADA 8 / 20';
      ui.waveSub.textContent = `CENTRAL MARTE: ${s.marsCentral.hitsLeft}/${s.marsCentral.maxHits} TIROS`;
    } else if (s.boss20) {
      ui.waveLabel.textContent = 'CAP. 2 · OLEADA 20 / 20';
      if (s.boss20.phase === 1) ui.waveSub.textContent = 'FASE 1 · DISPARA 20 VECES A CADA OJO ROJO';
      else if (s.boss20.phase === 2) ui.waveSub.textContent = s.boss20.p2Sub === 'ufos' ? `FASE 2 · ESPEJO · OVNIS: ${s.boss20.p2UfosRemaining}/15` : `FASE 2 · REFLEJA BALAS BOSS: ${s.boss20.p2BossHitsLeft}`;
      else ui.waveSub.textContent = s.boss20.p3Sub === 'ufos' ? 'FASE 3 · MATA OVNIS EN LA CABEZA' : `FASE 3 · CEREBRO: ${s.boss20.brainHp}/50`;
    } else {
      ui.waveLabel.textContent = `CAP. 2 · OLEADA ${s.wave} / 20`;
      ui.waveSub.textContent = `ENEMIGOS RESTANTES: ${s.toSpawn + s.enemies.length}`;
    }

    // Munición
    if (s.weaponId === 'mirror') {
      ui.ammoText.textContent = 'ESPEJO';
      ui.reloadBanner.classList.add('hidden');
      ui.reloadBarWrap.classList.add('hidden');
    } else if (s.w16 && s.w16.phase === 'sniper') {
      ui.ammoText.textContent = s.w16.boltCooldown > 0 ? `LÁSER ${s.w16.boltCooldown.toFixed(1)}s` : `${s.ammo} / ${s.maxAmmo}`;
      ui.reloadBanner.classList.add('hidden');
      ui.reloadBarWrap.classList.toggle('hidden', s.w16.boltCooldown <= 0);
      if (s.w16.boltCooldown > 0) {
        ui.reloadBarFill.style.width = `${((s.w16.boltDuration - s.w16.boltCooldown) / s.w16.boltDuration) * 100}%`;
      }
    } else {
      ui.ammoText.textContent = s.reloading ? 'RECARGANDO...' : `${s.ammo} / ${s.maxAmmo}`;
      ui.ammoText.classList.toggle('empty', s.ammo === 0 && !s.reloading);
      ui.reloadBanner.textContent = '¡SIN BALAS! PULSA [R] O CLIC DERECHO PARA RECARGAR';
      ui.reloadBanner.classList.toggle('hidden', !(s.ammo === 0 && !s.reloading && state.screen === 'playing'));
      ui.reloadBarWrap.classList.toggle('hidden', !s.reloading);
      if (s.reloading) {
        ui.reloadBarFill.style.width = `${((s.reloadDuration - s.reloadTimer) / s.reloadDuration) * 100}%`;
      }
    }
  }

  function buildStoryLevelSelector() {
    const levels = [
      { wave: 1, title: 'OLEADA 1 · TU CASA', desc: 'Cinemática inicial · Pistola' },
      { wave: 2, title: 'OLEADA 2 · TU CASA', desc: 'Zombis Nv.1-2 · +25% Daño' },
      { wave: 3, title: 'OLEADA 3 · CALLE EN RUINAS', desc: 'Cinemática Escopeta · +Escopeta' },
      { wave: 4, title: 'OLEADA 4 · PARQUE NOCTURNO', desc: 'Pistola + Escopeta' },
      { wave: 5, title: 'OLEADA 5 · AVENIDA CIUDAD', desc: 'Cinemática Metralleta · +Metralleta' },
      { wave: 6, title: 'OLEADA 6 · PUENTE DEL RÍO', desc: 'Pistola + Escopeta + Metralleta' },
      { wave: 7, title: 'OLEADA 7 · GASOLINERA', desc: 'Cinemática Lanzallamas · +Lanzallamas' },
      { wave: 8, title: 'OLEADA 8 · BOSQUE NIEBLA', desc: 'Todas las armas · +Daño' },
      { wave: 9, title: 'OLEADA 9 · 🎯 FRANCOTIRADOR', desc: 'Torre Lab · 15 zombis · 25 balas · 1 min', cls: 'sniper-level' },
      { wave: 10, title: 'OLEADA 10 · 🧪 BOSS FINAL', desc: 'Laboratorio · 3 Fases · Roca y Cuerda', cls: 'boss-level' }
    ];
    ui.storyLevelsGrid.innerHTML = '';
    levels.forEach((lvl) => {
      const btn = document.createElement('button');
      btn.className = 'level-btn' + (lvl.cls ? ' ' + lvl.cls : '');
      btn.innerHTML = `
        <span class="level-num">${lvl.title}</span>
        <span class="level-desc">${lvl.desc}</span>
      `;
      btn.addEventListener('click', () => startStoryFromWave(lvl.wave));
      ui.storyLevelsGrid.appendChild(btn);
    });
  }

  function applyStoryWaveUpgrade(completedWave) {
    if (completedWave === 1 || completedWave === 2 || completedWave === 7 || completedWave === 8) {
      state.arsenal.damageMult = +(state.arsenal.damageMult + 0.25).toFixed(2);
      return '⭐ +25% DAÑO';
    }
    if (completedWave === 3 || completedWave === 4 || completedWave === 9) {
      state.arsenal.magMult = +(state.arsenal.magMult + 0.30).toFixed(2);
      return '🔋 +30% BALAS';
    }
    if (completedWave === 5 || completedWave === 6) {
      state.arsenal.reloadMult = +(state.arsenal.reloadMult * 0.78).toFixed(2);
      return '⚡ RECARGA RÁPIDA';
    }
    return '';
  }

  function startWave(waveNum, storyUpgradeNote) {
    state.wave = waveNum;
    state.isBossWave = false;
    state.boss = null;
    state.orbs = [];
    const level = getZombieLevelForWave(waveNum);

    ui.bossHud.classList.add('hidden');
    ui.bossPhaseLines.classList.add('hidden');
    window.RetroAudio.setMusic('normal');

    if (state.mode === 'story') {
      const map = window.StoryMaps.getMapForWave(waveNum);
      state.currentMapId = map.id;
      state.currentMapName = map.name;
      // Oleadas más largas que el modo normal
      state.zombiesToSpawn = 9 + waveNum * 3;
      state.spawnInterval = Math.max(0.48, 1.32 - waveNum * 0.07);
      state.spawnTimer = 0.6;
      const subText = storyUpgradeNote ? `📍 ${map.name} · ${storyUpgradeNote}` : `📍 ${map.name}`;
      showBanner(`HISTORIA · OLEADA ${waveNum}/10`, subText, 2.8);
    } else {
      state.currentMapId = state.selectedMapId || 'highway';
      state.currentMapName = '';
      state.zombiesToSpawn = 5 + waveNum * 2;
      state.spawnInterval = Math.max(0.55, 1.55 - waveNum * 0.08);
      state.spawnTimer = 0.6;
      const hasFlame = waveNum === 9 || waveNum === 10;
      window.WeaponSystem.setWave9Flamethrower(state.arsenal, hasFlame);
      if (waveNum === 9) {
        showBanner('OLEADA 9 · 🔥 LANZALLAMAS', 'DISPONIBLE EN OLEADA 9, 10 Y BOSS · ¡DAÑO EN ÁREA!', 2.9);
      } else if (waveNum === 10) {
        showBanner('OLEADA 10 · 🔥 LANZALLAMAS', `ZOMBIES NIVEL ${level} · ¡ÚLTIMA OLEADA ANTES DEL BOSS!`, 2.6);
      } else {
        showBanner(`OLEADA ${waveNum}`, `ZOMBIES NIVEL ${level}`, 2.1);
      }
    }
    updateHUD();
  }

  function startSniperWave9(storyUpgradeNote) {
    state.wave = 9;
    state.isBossWave = false;
    state.boss = null;
    state.orbs = [];
    state.medkits = [];
    state.zombiesToSpawn = 0;
    state.currentMapId = 'lab_entrance';
    state.currentMapName = 'TORRE DEL LABORATORIO';

    state.sniper.active = true;
    state.sniper.timer = 60.0;
    state.sniper.ammo = 25;
    state.sniper.maxAmmo = 25;
    state.sniper.boltCooldown = 0;
    state.sniper.boltDuration = 2.0;
    state.sniper.scoped = true;
    state.sniper.recoil = 0;
    state.sniper.muzzleFlash = 0;

    // Crear 15 zombies exactos moviéndose constantemente por la entrada del laboratorio
    state.zombies = [];
    for (let i = 0; i < 15; i++) {
      const z = window.Entities.createZombie(4 + (i % 2));
      z.z = 0.24 + Math.random() * 0.62;
      z.laneX = (Math.random() - 0.5) * 1.56;
      z.vx = (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.34);
      z.vz = (Math.random() - 0.5) * 0.14;
      z.turnTimer = 1.2 + Math.random() * 2.2;
      const proj = window.Sprites.projectRoad(z.z, z.laneX, W, H);
      z.x = proj.x;
      z.y = proj.y;
      z.scale = proj.scale * 0.85;
      state.zombies.push(z);
    }

    ui.bossHud.classList.add('hidden');
    ui.bossPhaseLines.classList.add('hidden');
    window.RetroAudio.setMusic('normal');
    const sub = storyUpgradeNote
      ? `15 ZOMBIS · 25 BALAS · 1 MIN · ${storyUpgradeNote}`
      : '15 ZOMBIS · 25 BALAS · 1 MIN';
    showBanner('🎯 OLEADA 9 · FRANCOTIRADOR', sub, 3.4);
    updateHUD();
  }

  function startBossWave() {
    state.sniper.active = false;
    state.sniper.scoped = false;
    state.isBossWave = true;
    state.zombiesToSpawn = 0;
    state.zombies = [];
    state.orbs = [];

    const isStory = state.mode === 'story';
    if (isStory) {
      state.wave = 10;
      state.currentMapId = 'laboratory';
      state.currentMapName = 'LABORATORIO SECRETO';
      state.boss = window.Entities.createBoss(W, H, true);
      ui.bossTitle.textContent = '🧪 JEFE DEL LABORATORIO (3 FASES) · ¡DISPARA A LA CUERDA! 🧪';
      ui.bossPhaseLines.classList.remove('hidden');
      showBanner('¡BOSS DEL LABORATORIO!', 'DISPARA 10 VECES A LA CUERDA PARA TIRAR LA ROCA', 3.2);
    } else {
      window.WeaponSystem.setWave9Flamethrower(state.arsenal, true);
      state.boss = window.Entities.createBoss(W, H, false);
      if (state.mapPack === 'ch2') {
        state.boss.isPlanettaBoss = true;
        ui.bossTitle.textContent = '🪐 JEFE FINAL: PLANETTA ZOMBI 🪐';
        ui.bossPhaseLines.classList.add('hidden');
        showBanner('🪐 ¡PLANETTA ZOMBI!', '¡DISPARA A SUS OJOS ROJOS PARA DOBLE DAÑO!', 2.9);
      } else {
        ui.bossTitle.textContent = '☠️ JEFE FINAL: SEÑOR DE LA CARRETERA ☠️';
        ui.bossPhaseLines.classList.add('hidden');
        showBanner('¡JEFE FINAL!', 'INVOCA ZOMBIES NIVEL 5 · ¡APUNTA A LA CABEZA!', 2.8);
      }
    }

    ui.bossHud.classList.remove('hidden');
    window.RetroAudio.playBossRoar();
    window.RetroAudio.setMusic('boss');
    updateHUD();
  }

  function onWaveCleared() {
    window.RetroAudio.playWaveClear();

    // Modo Historia: mejora automática fija por oleada (sin elegir), curación y cinemáticas
    if (state.mode === 'story') {
      const upgradeNote = applyStoryWaveUpgrade(state.wave);
      state.hp = Math.min(state.maxHp, state.hp + 35);
      for (const w of Object.values(state.arsenal.weapons)) {
        if (w.unlocked) w.ammo = window.WeaponSystem.getEffectiveMag(state.arsenal, w);
      }
      const nextWave = state.wave + 1;
      if (state.wave === 2) {
        playCutscene('shotgun_find', () => {
          window.WeaponSystem.unlockStoryWeapon(state.arsenal, 'shotgun');
          setScreen('playing');
          startWave(3, upgradeNote);
        });
      } else if (state.wave === 4) {
        playCutscene('smg_find', () => {
          window.WeaponSystem.unlockStoryWeapon(state.arsenal, 'smg');
          setScreen('playing');
          startWave(5, upgradeNote);
        });
      } else if (state.wave === 6) {
        playCutscene('flamethrower_find', () => {
          window.WeaponSystem.unlockStoryWeapon(state.arsenal, 'flamethrower');
          setScreen('playing');
          startWave(7, upgradeNote);
        });
      } else if (state.wave === 8) {
        playCutscene('sniper_find', () => {
          setScreen('playing');
          startSniperWave9(upgradeNote);
        });
      } else if (state.wave === 9) {
        state.sniper.active = false;
        state.sniper.scoped = false;
        playCutscene('boss_intro', () => {
          setScreen('playing');
          startBossWave();
        });
      } else {
        startWave(nextWave, upgradeNote);
      }
      return;
    }

    const keepFlameNext = state.wave === 9 || (state.mode === 'normal' && state.wave === NORMAL_MAX_WAVES);
    if (!keepFlameNext) {
      window.WeaponSystem.setWave9Flamethrower(state.arsenal, false);
    }

    if (state.mode === 'infinite') {
      saveRecords(state.score, state.wave);
    }

    // Mostrar pantalla de mejoras antes de la siguiente oleada (o antes del Boss tras la oleada 10)
    const nextIsBoss = state.mode === 'normal' && state.wave === NORMAL_MAX_WAVES;
    ui.upgradeTitle.textContent = nextIsBoss
      ? '¡OLEADA 10 SUPERADA! PREPÁRATE PARA EL BOSS'
      : `¡OLEADA ${state.wave} COMPLETADA!`;

    const isCh2Pack = (state.mode === 'normal' || state.mode === 'infinite') && state.mapPack === 'ch2';
    const choices = window.WeaponSystem.getUpgradeChoices(
      state.arsenal,
      state.hp,
      state.maxHp,
      state.wave,
      isCh2Pack
    );

    ui.upgradeOptions.innerHTML = '';
    choices.forEach((opt) => {
      const btn = document.createElement('button');
      btn.className = 'upgrade-btn' + (opt.isWeapon ? ' weapon-unlock' : '');
      btn.innerHTML = `
        <div class="upgrade-icon">${opt.icon}</div>
        <div class="upgrade-name">${opt.name}</div>
        <div class="upgrade-desc">${opt.desc}</div>
      `;
      btn.addEventListener('click', () => {
        opt.apply(state);
        window.RetroAudio.playMedkit();
        setScreen('playing');
        if (nextIsBoss) {
          startBossWave();
        } else {
          startWave(state.wave + 1);
        }
      });
      ui.upgradeOptions.appendChild(btn);
    });

    setScreen('upgrade');
  }

  function damagePlayer(amount) {
    if (state.screen !== 'playing') return;
    state.hp = Math.max(0, state.hp - amount);
    state.damageFlash = 0.42;
    state.screenShake = 6;
    window.RetroAudio.playPlayerHurt();
    updateHUD();

    if (state.hp <= 0) {
      triggerGameOver();
    }
  }

  function triggerGameOver(customReason) {
    state.sniper.active = false;
    state.sniper.scoped = false;
    window.RetroAudio.playGameOver();
    if (state.mode === 'infinite') {
      saveRecords(state.score, state.wave);
    }
    const modeLabel = state.mode === 'infinite'
      ? 'MODO INFINITO'
      : (state.mode === 'story' ? 'MODO HISTORIA' : 'MODO NORMAL');
    const waveText = state.isBossWave ? 'JEFE FINAL' : `OLEADA ${state.wave}`;
    const reasonHtml = customReason ? `<div style="color:#ff5b69;margin-bottom:6px"><strong>${customReason}</strong></div>` : '';
    ui.gameoverStats.innerHTML = `
      ${reasonHtml}
      <div>MODO: <strong>${modeLabel}</strong></div>
      <div>LLEGASTE A: <strong>${waveText}</strong></div>
      <div>PUNTUACIÓN: <strong>${state.score}</strong></div>
      <div>ZOMBIES ELIMINADOS: <strong>${state.kills}</strong></div>
      <div>HEADSHOTS: <strong>${state.headshots}</strong></div>
    `;
    setScreen('gameover');
  }

  function triggerVictory() {
    window.RetroAudio.playVictory();
    ui.victoryStats.innerHTML = `
      <div>PUNTUACIÓN FINAL: <strong>${state.score}</strong></div>
      <div>ZOMBIES ELIMINADOS: <strong>${state.kills}</strong></div>
      <div>HEADSHOTS: <strong>${state.headshots}</strong></div>
      <div>VIDA RESTANTE: <strong>${state.hp} / ${state.maxHp}</strong></div>
    `;
    setScreen('victory');
  }

  /* ---------- DISPARO Y DETECCIÓN DE IMPACTOS ---------- */
  function tryFireSniper() {
    const sn = state.sniper;
    if (sn.boltCooldown > 0) return;
    if (sn.ammo <= 0) {
      window.RetroAudio.playEmpty();
      return;
    }

    sn.ammo--;
    sn.boltCooldown = sn.boltDuration; // 3 segundos de recarga de cerrojo
    sn.recoil = 1;
    sn.muzzleFlash = 0.08;
    state.screenShake = 5.5;
    window.RetroAudio.playShoot('shotgun');
    setTimeout(() => {
      if (state.screen === 'playing' && state.sniper.active) window.RetroAudio.playReload();
    }, 350);

    // Comprobar impacto en los 15 zombies del patio (1 tiro = muerte segura)
    const px = state.mouseX;
    const py = state.mouseY;
    const sorted = [...state.zombies].sort((a, b) => b.z - a.z);
    let hit = false;
    let isHead = false;

    for (let i = 0; i < sorted.length; i++) {
      const z = sorted[i];
      if (z.dead) continue;
      const head = window.Entities.pointInRect(px, py, z.headRect);
      const body = !head && window.Entities.pointInRect(px, py, z.bodyRect);
      if (head || body) {
        hit = true;
        isHead = head;
        z.dead = true;
        state.kills++;
        state.score += head ? 300 : 180;
        window.Entities.spawnParticles(state.particles, px, py, head ? '#ffdf3b' : '#4ee865', 14, 1.2);
        if (head) {
          state.headshots++;
          showHeadshotBanner(z.maxHp);
          window.RetroAudio.playHeadshot();
        } else {
          window.RetroAudio.playZombieDie();
        }
        break;
      }
    }

    if (hit) {
      state.hitMarkerTimer = 0.2;
      state.hitMarkerHeadshot = isHead;
    } else {
      window.Entities.spawnParticles(state.particles, px, py, '#b0bed6', 4, 0.6);
    }

    state.zombies = state.zombies.filter((z) => !z.dead);
    updateHUD();

    if (state.zombies.length === 0) {
      onWaveCleared();
    } else if (sn.ammo <= 0) {
      triggerGameOver('¡TE QUEDASTE SIN BALAS EN EL FRANCOTIRADOR!');
    }
  }

  function getEffectiveWeaponProfile(w) {
    const isCh2Pack = (state.mode === 'normal' || state.mode === 'infinite') && state.mapPack === 'ch2';
    if (isCh2Pack) {
      if (w.id === 'pistol') {
        if (CH2_SPACE_MAPS.has(state.currentMapId)) {
          // Pistola Nave: mantener pulsado, disparo rápido continuo como en Cap. 2
          return { auto: true, fireRate: 0.16, pellets: 1, spread: 3, damageScale: 0.85, sfx: 'smg' };
        }
        // Rayo Alien: semiautomático como una pistola
        return { auto: false, fireRate: 0.18, pellets: 1, spread: 0, damageScale: 1, sfx: 'pistol' };
      }
      if (w.id === 'shotgun') {
        // Lanzabalas: mantener pulsado, 1 disparo potente y rápido como en Cap. 2
        return { auto: true, fireRate: 0.16, pellets: 1, spread: 5, damageScale: 1.9, sfx: 'shotgun' };
      }
      if (w.id === 'smg') {
        return { auto: true, fireRate: 0.09, pellets: 1, spread: 6, damageScale: 1, sfx: 'smg' };
      }
    }
    return { auto: w.auto, fireRate: w.fireRate, pellets: w.pellets, spread: w.spread, damageScale: 1, sfx: w.id };
  }

  function tryFire() {
    if (state.screen !== 'playing') return;
    if (state.sniper.active) {
      tryFireSniper();
      return;
    }
    const arsenal = state.arsenal;
    const w = window.WeaponSystem.getCurrent(arsenal);
    const prof = getEffectiveWeaponProfile(w);

    if (arsenal.reloading || arsenal.fireCooldown > 0) return;

    // Sin balas: clic seco + aviso de recarga en la esquina superior izquierda
    if (w.ammo <= 0) {
      arsenal.fireCooldown = 0.25;
      window.RetroAudio.playEmpty();
      updateHUD();
      return;
    }

    w.ammo--;
    arsenal.fireCooldown = prof.fireRate;
    arsenal.recoil = 1;
    arsenal.muzzleFlash = 0.065;
    state.screenShake = Math.max(state.screenShake, w.id === 'shotgun' ? 3.2 : 1.8);
    window.RetroAudio.playShoot(prof.sfx);

    const baseDamage = Math.round(window.WeaponSystem.getEffectiveDamage(arsenal, w) * prof.damageScale);

    // Daño continuo en área del Lanzallamas (exclusivo oleada 9)
    if (w.isFlamethrower) {
      const hitAny = resolveFlamethrowerArea(state.mouseX, state.mouseY, w.areaRadius, baseDamage);
      if (hitAny) {
        state.hitMarkerTimer = 0.12;
        state.hitMarkerHeadshot = false;
      }
      updateHUD();
      return;
    }

    let anyHit = false;
    let anyHeadshot = false;

    for (let p = 0; p < prof.pellets; p++) {
      let sx = state.mouseX;
      let sy = state.mouseY;
      if (prof.spread > 0) {
        const angle = Math.random() * Math.PI * 2;
        const rad = Math.random() * prof.spread;
        sx += Math.cos(angle) * rad;
        sy += Math.sin(angle) * rad;
      }

      const res = resolvePelletHit(sx, sy, baseDamage);
      if (res.hit) anyHit = true;
      if (res.headshot) anyHeadshot = true;
    }

    if (anyHit) {
      state.hitMarkerTimer = 0.16;
      state.hitMarkerHeadshot = anyHeadshot;
      if (anyHeadshot) {
        window.RetroAudio.playHeadshot();
      } else {
        window.RetroAudio.playZombieHit();
      }
    }

    updateHUD();
  }

  function checkStoryBossSteelPhase(boss) {
    if (!boss || !boss.isStoryBoss || boss.steelPhase || boss.dead) return;
    const lastPhaseThreshold = Math.round(boss.maxHp / 3);
    if (boss.hp <= lastPhaseThreshold) {
      boss.steelPhase = true;
      boss.stunned = false;
      boss.stunTimer = 0;
      // Tu lanzallamas se rompe!
      window.WeaponSystem.setWave9Flamethrower(state.arsenal, false);
      window.RetroAudio.playBossRoar();
      state.screenShake = 10;
      ui.bossTitle.textContent = '⚙️ ¡BOSS DE ACERO! DISPARA 20 VECES A CADA TORRETA 🔥';
      showBanner('⚙️ ¡FASE FINAL DE ACERO!', '¡TU LANZALLAMAS SE ROMPIÓ! ACTIVA LAS 2 TORRETAS (20 TIROS)', 3.6);
      updateHUD();
    }
  }

  function resolvePelletHit(px, py, baseDamage) {
    // 1. Botiquines en la carretera
    for (let i = 0; i < state.medkits.length; i++) {
      const m = state.medkits[i];
      if (!m.collected && window.Entities.pointInRect(px, py, m.hitRect)) {
        m.collected = true;
        const healed = Math.min(state.maxHp - state.hp, m.heal);
        state.hp = Math.min(state.maxHp, state.hp + m.heal);
        window.RetroAudio.playMedkit();
        window.Entities.spawnParticles(state.particles, m.x, m.y - 6, '#39ff74', 12, 1);
        window.Entities.addFloatingText(state.floatingTexts, m.x, m.y - 14, `+${healed || m.heal} VIDA`, '#48f078', 1.1);
        return { hit: true, headshot: false };
      }
    }

    // 2. Bolas tóxicas del Boss (se destruyen disparándoles)
    for (let i = 0; i < state.orbs.length; i++) {
      const orb = state.orbs[i];
      if (orb.dead) continue;
      const dx = px - orb.x;
      const dy = py - orb.y;
      const hitR = orb.radius + 7;
      if (dx * dx + dy * dy <= hitR * hitR) {
        orb.dead = true;
        state.score += 50;
        window.RetroAudio.playOrbPop();
        window.Entities.spawnParticles(state.particles, orb.x, orb.y, '#7dff5e', 14, 1.2);
        window.Entities.addFloatingText(state.floatingTexts, orb.x, orb.y - 8, '+50', '#a8ff61', 1);
        return { hit: true, headshot: false };
      }
    }

    // 3. Zombies (ordenados del más cercano al más lejano)
    const sorted = [...state.zombies].sort((a, b) => b.z - a.z);
    for (let i = 0; i < sorted.length; i++) {
      const z = sorted[i];
      if (z.dead) continue;

      const isHead = window.Entities.pointInRect(px, py, z.headRect);
      const isBody = !isHead && window.Entities.pointInRect(px, py, z.bodyRect);

      if (isHead || isBody) {
        const dmg = isHead ? baseDamage * 2 : baseDamage;
        z.hp -= dmg;
        z.hitFlashTimer = 0.08;

        window.Entities.spawnParticles(
          state.particles,
          px,
          py,
          isHead ? '#ffdf3b' : '#4ee865',
          isHead ? 10 : 5,
          isHead ? 1.15 : 0.8
        );

        if (isHead) {
          state.headshots++;
          showHeadshotBanner(dmg);
        } else {
          window.Entities.addFloatingText(state.floatingTexts, px, py - 6, `-${dmg}`, '#ffffff', 0.95);
        }

        if (z.hp <= 0) {
          z.dead = true;
          state.kills++;
          state.score += 100 * z.level + (isHead ? 50 : 0);
          window.RetroAudio.playZombieDie();
          window.Entities.spawnParticles(state.particles, z.x, z.y - 16 * z.scale, '#3fd158', 14, 1.1);

          // Probabilidad de soltar botiquín (mayor si tienes poca vida)
          const dropChance = state.hp < 55 ? 0.28 : 0.15;
          if (Math.random() < dropChance && state.medkits.length < 2) {
            state.medkits.push(window.Entities.createMedkit(z.z, z.laneX, W, H));
          }
        }
        return { hit: true, headshot: isHead };
      }
    }

    // 4. Boss final (cuerda en Fase 1, torretas en Fase 3 de acero)
    if (state.boss && !state.boss.dead) {
      const boss = state.boss;

      // Comprobar impacto en las 2 torretas lanzallamas (Fase 3 de acero: 20 disparos cada una)
      if (boss.isStoryBoss && boss.steelPhase && boss.turrets) {
        for (let i = 0; i < boss.turrets.length; i++) {
          const t = boss.turrets[i];
          if (!t.active && window.Entities.pointInRect(px, py, t.rect)) {
            t.hits = Math.min(t.maxHits, t.hits + 1);
            t.hitFlash = 0.08;
            window.Entities.spawnParticles(state.particles, px, py, '#ffd93b', 6, 0.85);
            if (t.hits >= t.maxHits) {
              t.active = true;
              window.RetroAudio.playMedkit();
              window.Entities.spawnParticles(state.particles, t.x, t.y, '#ff6a1a', 18, 1.3);
              window.Entities.addFloatingText(state.floatingTexts, t.x, t.y - 24, '🔥 ¡TORRETA ACTIVA!', '#ff9d1c', 1.1);
            }
            return { hit: true, headshot: false };
          }
        }
      }

      // Comprobar impacto en la cuerda de la roca (10 disparos para romperla, solo Fase 1)
      if (boss.isStoryBoss && boss.rockState === 'hanging' && window.Entities.pointInRect(px, py, boss.ropeRect)) {
        boss.ropeHp = Math.max(0, boss.ropeHp - 1);
        boss.ropeHitFlash = 0.1;
        window.Entities.spawnParticles(state.particles, px, py, '#ffd93b', 7, 0.9);
        window.Entities.addFloatingText(state.floatingTexts, px, py - 8, `CUERDA ${boss.ropeHp}/${boss.ropeMaxHp}`, '#ffd93b', 0.95);
        if (boss.ropeHp <= 0) {
          boss.rockState = 'falling';
          window.RetroAudio.playBossRoar();
          window.Entities.spawnParticles(state.particles, boss.x, boss.rockY, '#d6a45a', 14, 1.2);
        }
        return { hit: true, headshot: false };
      }

      const isHead = window.Entities.pointInRect(px, py, boss.headRect);
      const isBody = !isHead && window.Entities.pointInRect(px, py, boss.bodyRect);

      if (isHead || isBody) {
        // Fase 1: protegido hasta que caiga la roca
        if (boss.isStoryBoss && boss.protectedPhase1) {
          window.RetroAudio.playEmpty();
          window.Entities.spawnParticles(state.particles, px, py, '#75dcff', 6, 0.8);
          window.Entities.addFloatingText(state.floatingTexts, px, py - 8, '¡DISPARA A LA CUERDA!', '#75dcff', 0.95);
          return { hit: true, headshot: false };
        }
        // Fase 3: BOSS DE ACERO, inmune a disparos (solo las torretas lo queman)
        if (boss.isStoryBoss && boss.steelPhase) {
          window.RetroAudio.playEmpty();
          window.Entities.spawnParticles(state.particles, px, py, '#d2deed', 6, 0.9);
          window.Entities.addFloatingText(state.floatingTexts, px, py - 8, '¡ACERO! ¡ACTIVA TORRETAS!', '#ffd93b', 0.95);
          return { hit: true, headshot: false };
        }

        const dmg = isHead ? baseDamage * 2 : baseDamage;
        boss.hp = Math.max(0, boss.hp - dmg);
        boss.hitFlashTimer = 0.07;

        window.Entities.spawnParticles(
          state.particles,
          px,
          py,
          isHead ? '#ffdf3b' : '#c95cff',
          isHead ? 12 : 6,
          1.1
        );

        if (isHead) {
          state.headshots++;
          showHeadshotBanner(dmg);
        } else {
          window.Entities.addFloatingText(state.floatingTexts, px, py - 6, `-${dmg}`, '#e7b5ff', 0.95);
        }

        checkStoryBossSteelPhase(boss);

        if (boss.hp <= 0) {
          boss.dead = true;
          state.score += 2500;
          state.zombies = [];
          state.orbs = [];
          window.Entities.spawnParticles(state.particles, boss.x, boss.y - 50, '#d05cff', 36, 1.8);
          window.Entities.spawnParticles(state.particles, boss.x, boss.y - 50, '#39ff74', 28, 1.6);
          triggerVictory();
        }
        return { hit: true, headshot: isHead };
      }
    }

    // 5. En Modo Normal e Infinito (en la Carretera Nocturna): disparar a la luz de las farolas para romperlas!
    if ((state.mode === 'normal' || state.mode === 'infinite') && state.currentMapId === 'highway') {
      const lamps = window.Sprites.getLampHitboxes(W, H);
      for (let i = 0; i < lamps.length; i++) {
        const lamp = lamps[i];
        if (!state.brokenLamps[lamp.id] && window.Entities.pointInRect(px, py, lamp.rect)) {
          state.brokenLamps[lamp.id] = true;
          window.RetroAudio.playOrbPop();
          window.Entities.spawnParticles(state.particles, lamp.x, lamp.y, '#fff59d', 14, 1.15);
          window.Entities.spawnParticles(state.particles, lamp.x, lamp.y, '#ffffff', 8, 1.0);
          window.Entities.addFloatingText(state.floatingTexts, lamp.x, lamp.y - 6, '💥 ¡CRACK!', '#ffd93b', 0.95);
          return { hit: true, headshot: false };
        }
      }
    }

    // Chispa en el asfalto si falla el disparo
    window.Entities.spawnParticles(state.particles, px, py, '#b0bed6', 3, 0.5);
    return { hit: false, headshot: false };
  }

  function circleIntersectsRect(cx, cy, r, rect) {
    const closestX = Math.max(rect.x, Math.min(cx, rect.x + rect.w));
    const closestY = Math.max(rect.y, Math.min(cy, rect.y + rect.h));
    const dx = cx - closestX;
    const dy = cy - closestY;
    return dx * dx + dy * dy <= r * r;
  }

  function resolveFlamethrowerArea(cx, cy, radius, dmg) {
    let anyHit = false;

    // Partículas de fuego en la zona quemada
    window.Entities.spawnParticles(state.particles, cx + (Math.random() - 0.5) * 32, cy + (Math.random() - 0.5) * 24, '#ff7b1c', 5, 0.75);
    window.Entities.spawnParticles(state.particles, cx + (Math.random() - 0.5) * 24, cy + (Math.random() - 0.5) * 18, '#ffd93b', 3, 0.65);

    // Recoger botiquines dentro del área
    for (let i = 0; i < state.medkits.length; i++) {
      const m = state.medkits[i];
      if (!m.collected && circleIntersectsRect(cx, cy, radius * 0.7, m.hitRect)) {
        m.collected = true;
        const healed = Math.min(state.maxHp - state.hp, m.heal);
        state.hp = Math.min(state.maxHp, state.hp + m.heal);
        window.RetroAudio.playMedkit();
        window.Entities.spawnParticles(state.particles, m.x, m.y - 6, '#39ff74', 12, 1);
        window.Entities.addFloatingText(state.floatingTexts, m.x, m.y - 14, `+${healed || m.heal} VIDA`, '#48f078', 1.1);
      }
    }

    // Destruir bolas tóxicas del Boss dentro del área de fuego
    for (let i = 0; i < state.orbs.length; i++) {
      const orb = state.orbs[i];
      if (orb.dead) continue;
      const dx = cx - orb.x;
      const dy = cy - orb.y;
      const hitR = radius + orb.radius;
      if (dx * dx + dy * dy <= hitR * hitR) {
        orb.dead = true;
        anyHit = true;
        state.score += 50;
        window.RetroAudio.playOrbPop();
        window.Entities.spawnParticles(state.particles, orb.x, orb.y, '#ff9d1c', 12, 1.1);
        window.Entities.addFloatingText(state.floatingTexts, orb.x, orb.y - 8, '+50', '#a8ff61', 1);
      }
    }

    // Dañar a TODOS los zombies dentro del área del lanzallamas
    for (let i = 0; i < state.zombies.length; i++) {
      const z = state.zombies[i];
      if (z.dead) continue;

      if (circleIntersectsRect(cx, cy, radius, z.bodyRect) || circleIntersectsRect(cx, cy, radius, z.headRect)) {
        anyHit = true;
        z.hp -= dmg;
        z.hitFlashTimer = 0.06;

        if (Math.random() < 0.45) {
          window.Entities.spawnParticles(state.particles, z.x, z.y - 14 * z.scale, '#ff6a1a', 3, 0.7);
        }
        if (Math.random() < 0.35) {
          window.Entities.addFloatingText(state.floatingTexts, z.x + (Math.random() - 0.5) * 14, z.y - 22 * z.scale, `-${dmg}`, '#ffb82e', 0.85);
        }

        if (z.hp <= 0) {
          z.dead = true;
          state.kills++;
          state.score += 100 * z.level;
          window.RetroAudio.playZombieDie();
          window.Entities.spawnParticles(state.particles, z.x, z.y - 16 * z.scale, '#ff5917', 14, 1.15);
          window.Entities.spawnParticles(state.particles, z.x, z.y - 16 * z.scale, '#ffd93b', 8, 1.0);

          const dropChance = state.hp < 55 ? 0.28 : 0.15;
          if (Math.random() < dropChance && state.medkits.length < 2) {
            state.medkits.push(window.Entities.createMedkit(z.z, z.laneX, W, H));
          }
        }
      }
    }

    // Dañar al Boss final (y quemar la cuerda en Modo Historia)
    if (state.boss && !state.boss.dead) {
      const boss = state.boss;
      if (boss.isStoryBoss && boss.rockState === 'hanging' && circleIntersectsRect(cx, cy, radius * 0.75, boss.ropeRect)) {
        anyHit = true;
        boss.ropeHp = Math.max(0, boss.ropeHp - 1);
        boss.ropeHitFlash = 0.08;
        window.Entities.spawnParticles(state.particles, boss.x, boss.rockY - 8, '#ffd93b', 6, 0.9);
        if (boss.ropeHp <= 0) {
          boss.rockState = 'falling';
          window.RetroAudio.playBossRoar();
        }
      } else if (circleIntersectsRect(cx, cy, radius, boss.bodyRect) || circleIntersectsRect(cx, cy, radius, boss.headRect)) {
        anyHit = true;
        if (boss.isStoryBoss && boss.protectedPhase1) {
          if (Math.random() < 0.25) {
            window.Entities.addFloatingText(state.floatingTexts, boss.x, boss.y - 75, '¡QUEMA LA CUERDA!', '#75dcff', 0.9);
          }
          return anyHit;
        }
        if (boss.isStoryBoss && boss.steelPhase) {
          return anyHit;
        }
        boss.hp = Math.max(0, boss.hp - dmg);
        boss.hitFlashTimer = 0.06;

        if (Math.random() < 0.5) {
          window.Entities.spawnParticles(state.particles, boss.x + (Math.random() - 0.5) * 40, boss.y - 45, '#ff7b1c', 4, 0.9);
        }
        if (Math.random() < 0.35) {
          window.Entities.addFloatingText(state.floatingTexts, boss.x + (Math.random() - 0.5) * 26, boss.y - 75, `-${dmg}`, '#ffb82e', 0.9);
        }

        checkStoryBossSteelPhase(boss);

        if (boss.hp <= 0) {
          boss.dead = true;
          state.score += 2500;
          state.zombies = [];
          state.orbs = [];
          window.Entities.spawnParticles(state.particles, boss.x, boss.y - 50, '#d05cff', 36, 1.8);
          window.Entities.spawnParticles(state.particles, boss.x, boss.y - 50, '#ff7b1c', 32, 1.7);
          triggerVictory();
        }
      }
    }

    return anyHit;
  }

  /* ---------- ACTUALIZACIÓN DEL HUD ---------- */
  function updateHUD() {
    const hpPct = Math.max(0, Math.min(100, (state.hp / state.maxHp) * 100));
    renderUpgradesPanel(state.arsenal.damageMult, state.arsenal.magMult, state.arsenal.reloadMult);
    ui.hpFill.style.width = `${hpPct}%`;
    ui.hpFill.classList.toggle('low', state.hp <= 30);
    ui.hpText.textContent = `${state.hp} / ${state.maxHp}`;

    ui.scoreText.textContent = state.score;

    if (state.sniper.active) {
      const secs = Math.max(0, Math.ceil(state.sniper.timer));
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      ui.waveLabel.textContent = `🎯 FRANCOTIRADOR · ⏱ ${mm}:${ss}`;
      ui.waveSub.textContent = `ZOMBIES RESTANTES: ${state.zombies.length} / 15`;

      ui.weaponNameHud.textContent = '🎯 FRANCOTIRADOR';
      ui.ammoText.textContent = state.sniper.boltCooldown > 0
        ? `RECARGA ${state.sniper.boltCooldown.toFixed(1)}s`
        : `${state.sniper.ammo} / ${state.sniper.maxAmmo}`;
      ui.ammoText.classList.toggle('empty', state.sniper.ammo <= 3 && state.sniper.boltCooldown <= 0);
      ui.reloadBanner.classList.add('hidden');

      if (state.sniper.boltCooldown > 0) {
        ui.reloadBarWrap.classList.remove('hidden');
        const pct = Math.min(100, ((state.sniper.boltDuration - state.sniper.boltCooldown) / state.sniper.boltDuration) * 100);
        ui.reloadBarFill.style.width = `${pct}%`;
      } else {
        ui.reloadBarWrap.classList.add('hidden');
      }
      return;
    }

    if (state.isBossWave && state.boss) {
      ui.waveLabel.textContent = state.mode === 'story' ? 'HISTORIA · OLEADA 10/10' : 'BATALLA FINAL';
      if (state.mode === 'story') {
        const b = state.boss;
        let phaseStatus = `ZOMBIES: ${state.zombies.length}`;
        if (b.protectedPhase1) phaseStatus = `CUERDA: ${b.ropeHp}/${b.ropeMaxHp}`;
        else if (b.stunned) phaseStatus = `💫 MAREADO ${b.stunTimer.toFixed(1)}s`;
        else if (b.steelPhase) {
          const t1 = b.turrets[0].active ? '🔥' : `${b.turrets[0].hits}/20`;
          const t2 = b.turrets[1].active ? '🔥' : `${b.turrets[1].hits}/20`;
          phaseStatus = `⚙️ ACERO · TORRETAS [${t1}] [${t2}]`;
        }
        ui.waveSub.textContent = `📍 LABORATORIO · ${phaseStatus}`;
      } else {
        ui.waveSub.textContent = `ZOMBIES NIVEL 5 ACTIVOS: ${state.zombies.length}`;
      }
      const bossPct = Math.max(0, (state.boss.hp / state.boss.maxHp) * 100);
      ui.bossHpFill.style.width = `${bossPct}%`;
      ui.bossHpText.textContent = `${Math.ceil(state.boss.hp)} / ${state.boss.maxHp}`;
    } else {
      const level = getZombieLevelForWave(state.wave);
      const remaining = state.zombiesToSpawn + state.zombies.length;
      ui.waveLabel.textContent = state.mode === 'infinite'
        ? `OLEADA ${state.wave} (INFINITO)`
        : (state.mode === 'story' ? `HISTORIA · OLEADA ${state.wave} / 10` : `OLEADA ${state.wave} / ${NORMAL_MAX_WAVES}`);
      ui.waveSub.textContent = state.mode === 'story'
        ? `📍 ${state.currentMapName} · RESTANTES: ${remaining}`
        : `ZOMBIES NIVEL ${level} · RESTANTES: ${remaining}`;
    }

    // Armas y munición (nombres espaciales si juegas en mapas del Capítulo 2)
    const w = window.WeaponSystem.getCurrent(state.arsenal);
    const maxMag = window.WeaponSystem.getEffectiveMag(state.arsenal, w);
    const useCh2Weapons = (state.mode === 'normal' || state.mode === 'infinite') && state.mapPack === 'ch2';
    const ch2Names = {
      pistol: CH2_SPACE_MAPS.has(state.currentMapId) ? '🛸 PISTOLA NAVE' : '⚡ RAYO ALIEN',
      shotgun: '💥 LANZABALAS',
      smg: '⚡ METRALLETA ESP.',
      flamethrower: '🔥 LANZALLAMAS'
    };
    const ch1Names = {
      pistol: 'PISTOLA',
      shotgun: 'ESCOPETA',
      smg: 'METRALLETA',
      flamethrower: '🔥 LANZALLAMAS'
    };
    ui.weaponNameHud.textContent = useCh2Weapons ? ch2Names[w.id] : w.name;
    ui.ammoText.textContent = state.arsenal.reloading ? 'RECARGANDO...' : `${w.ammo} / ${maxMag}`;
    ui.ammoText.classList.toggle('empty', w.ammo === 0 && !state.arsenal.reloading);

    ui.reloadBanner.textContent = w.isFlamethrower
      ? '🔥 SIN COMBUSTIBLE — SE RECARGA AL TERMINAR LA OLEADA'
      : '¡SIN BALAS! PULSA [R] O CLIC DERECHO PARA RECARGAR';
    ui.reloadBanner.classList.toggle('hidden', !(w.ammo === 0 && !state.arsenal.reloading && state.screen === 'playing'));

    if (state.arsenal.reloading) {
      ui.reloadBarWrap.classList.remove('hidden');
      const pct = Math.min(100, ((state.arsenal.reloadDuration - state.arsenal.reloadTimer) / state.arsenal.reloadDuration) * 100);
      ui.reloadBarFill.style.width = `${pct}%`;
    } else {
      ui.reloadBarWrap.classList.add('hidden');
    }

    ui.weaponSlots.forEach((slot) => {
      const id = slot.dataset.weapon;
      const weaponObj = state.arsenal.weapons[id];
      const nameEl = slot.querySelector('.slot-name');
      if (nameEl) nameEl.textContent = useCh2Weapons ? ch2Names[id] : ch1Names[id];
      if (id === 'flamethrower') {
        slot.classList.toggle('hidden', !weaponObj.unlocked);
      } else {
        slot.classList.toggle('locked', !weaponObj.unlocked);
      }
      slot.classList.toggle('active', state.arsenal.currentId === id);
    });
  }

  /* ---------- UPDATE FRAME ---------- */
  function update(dt) {
    state.time += dt;

    if (state.screen === 'cutscene') {
      window.Cutscenes.update(dt);
      const txt = window.Cutscenes.getCurrentText();
      ui.cutsceneSubtitle.textContent = txt;
      ui.cutsceneSubtitle.classList.toggle('hidden', !txt);
      return;
    }

    if (state.screen !== 'playing') return;

    if (state.mode === 'chapter2' && window.Chapter2 && window.Chapter2.isActive()) {
      window.Chapter2.update(dt, state.mouseDown, state.mouseX, state.mouseY);
      return;
    }

    // Lógica exclusiva de la Oleada 9 de Francotirador (Modo Historia)
    if (state.sniper.active) {
      const sn = state.sniper;
      sn.timer -= dt;
      if (sn.boltCooldown > 0) sn.boltCooldown = Math.max(0, sn.boltCooldown - dt);
      if (sn.recoil > 0) sn.recoil = Math.max(0, sn.recoil - dt * 5);
      if (sn.muzzleFlash > 0) sn.muzzleFlash = Math.max(0, sn.muzzleFlash - dt);
      if (state.hitMarkerTimer > 0) state.hitMarkerTimer = Math.max(0, state.hitMarkerTimer - dt);
      if (state.headshotBannerTimer > 0) {
        state.headshotBannerTimer = Math.max(0, state.headshotBannerTimer - dt);
        if (state.headshotBannerTimer === 0) ui.headshotBanner.classList.add('hidden');
      }
      if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 22);
      if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);

      // Mover los 15 zombies constantemente por la entrada del laboratorio
      for (let i = 0; i < state.zombies.length; i++) {
        const z = state.zombies[i];
        z.turnTimer -= dt;
        if (z.turnTimer <= 0) {
          z.turnTimer = 1.0 + Math.random() * 2.0;
          z.vx = (Math.random() < 0.5 ? -1 : 1) * (0.26 + Math.random() * 0.36);
          z.vz = (Math.random() - 0.5) * 0.16;
        }
        z.laneX += z.vx * dt;
        z.z += z.vz * dt;
        if (z.laneX < -0.82) { z.laneX = -0.82; z.vx = Math.abs(z.vx); }
        if (z.laneX > 0.82) { z.laneX = 0.82; z.vx = -Math.abs(z.vx); }
        if (z.z < 0.22) { z.z = 0.22; z.vz = Math.abs(z.vz); }
        if (z.z > 0.86) { z.z = 0.86; z.vz = -Math.abs(z.vz); }
        const proj = window.Sprites.projectRoad(z.z, z.laneX, W, H);
        z.x = proj.x;
        z.y = proj.y;
        z.scale = proj.scale * 0.85;
      }

      // Partículas y textos flotantes
      for (let i = 0; i < state.particles.length; i++) {
        const p = state.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 170 * dt;
        p.life -= dt;
      }
      state.particles = state.particles.filter((p) => p.life > 0);

      if (sn.timer <= 0 && state.zombies.length > 0) {
        triggerGameOver('¡SE ACABÓ EL TIEMPO DE 1 MINUTO!');
        return;
      }
      updateHUD();
      return;
    }

    window.WeaponSystem.update(state.arsenal, dt);

    // Disparo automático si mantienes pulsado con armas automáticas (incluye Pistola Nave y Lanzabalas en mapas Cap. 2)
    const currentWeapon = window.WeaponSystem.getCurrent(state.arsenal);
    if (state.mouseDown && getEffectiveWeaponProfile(currentWeapon).auto) {
      tryFire();
    }

    if (state.hitMarkerTimer > 0) state.hitMarkerTimer = Math.max(0, state.hitMarkerTimer - dt);
    if (state.headshotBannerTimer > 0) {
      state.headshotBannerTimer = Math.max(0, state.headshotBannerTimer - dt);
      if (state.headshotBannerTimer === 0) {
        ui.headshotBanner.classList.add('hidden');
      }
    }
    if (state.damageFlash > 0) state.damageFlash = Math.max(0, state.damageFlash - dt);
    if (state.screenShake > 0) state.screenShake = Math.max(0, state.screenShake - dt * 22);
    if (state.bannerTimer > 0) state.bannerTimer = Math.max(0, state.bannerTimer - dt);

    // Aparición de zombies en oleadas normales, historia e infinito
    if (!state.isBossWave && state.zombiesToSpawn > 0) {
      state.spawnTimer -= dt;
      if (state.spawnTimer <= 0) {
        let level = getZombieLevelForWave(state.wave);
        let laneX = undefined;
        // En Modo Historia oleadas 1 y 2 (Tu Casa): entran por la puerta zombis nivel 1 y 2
        if (state.mode === 'story' && state.wave <= 2) {
          level = state.wave === 1 ? (Math.random() < 0.35 ? 2 : 1) : (Math.random() < 0.75 ? 2 : 1);
          laneX = (Math.random() - 0.5) * 0.58;
        }
        const z = window.Entities.createZombie(level, laneX);
        // En Modo Normal se hacen progresivamente más fuertes cada oleada
        if (state.mode === 'normal' && state.wave > 1) {
          const waveScale = 1 + (state.wave - 1) * 0.12;
          z.maxHp = Math.round(z.maxHp * waveScale);
          z.hp = z.maxHp;
          z.biteDamage += Math.floor(state.wave / 2);
          z.speed += Math.min(0.035, (state.wave - 1) * 0.004);
        }
        if ((state.mode === 'normal' || state.mode === 'infinite') && state.mapPack === 'ch2' && CH2_SPACE_MAPS.has(state.currentMapId)) {
          z.isUfo = true;
          z.shootTimer = 1.6 + Math.random() * 1.8;
        }
        state.zombies.push(z);
        state.zombiesToSpawn--;
        state.spawnTimer = state.spawnInterval * (0.75 + Math.random() * 0.5);
      }
    }

    // Actualizar Boss
    if (state.isBossWave && state.boss && !state.boss.dead) {
      window.Entities.updateBoss(
        state.boss,
        dt,
        state.zombies.length,
        () => {
          // Invocar zombie desde los lados del Boss (máximo nivel 5)
          const lane = (Math.random() < 0.5 ? -1 : 1) * (0.28 + Math.random() * 0.45);
          const lvl = state.boss.isStoryBoss ? (3 + Math.floor(Math.random() * 3)) : 5;
          const z = window.Entities.createZombie(Math.min(5, lvl), lane);
          z.z = 0.24;
          if (state.boss.isPlanettaBoss && CH2_SPACE_MAPS.has(state.currentMapId)) {
            z.isUfo = true;
            z.shootTimer = 1.8 + Math.random() * 1.4;
          }
          state.zombies.push(z);
          window.Entities.spawnParticles(state.particles, state.boss.x + lane * 45, state.boss.y - 20, '#b85cff', 10, 0.9);
        },
        () => {
          // Lanzar bola tóxica lenta hacia el jugador
          const targetX = W * (0.25 + Math.random() * 0.5);
          const targetY = H - 24;
          state.orbs.push(window.Entities.createToxicOrb(state.boss.x, state.boss.y - 68, targetX, targetY));
        },
        (phaseDmg) => {
          // ¡La roca cae sobre el Boss del Laboratorio!
          state.screenShake = 12;
          window.RetroAudio.playBossRoar();
          window.Entities.spawnParticles(state.particles, state.boss.x, state.boss.y - 80, '#8d96ad', 28, 1.5);
          window.Entities.spawnParticles(state.particles, state.boss.x, state.boss.y - 80, '#ffd93b', 18, 1.4);
          window.Entities.addFloatingText(state.floatingTexts, state.boss.x, state.boss.y - 105, `¡ROCA! -${phaseDmg}`, '#ffd93b', 1.3);
          if (state.boss.hp <= 0) {
            state.boss.dead = true;
            state.score += 2500;
            state.zombies = [];
            state.orbs = [];
            triggerVictory();
            return;
          }
          ui.bossTitle.textContent = '💫 ¡MAREADO 2s! ¡DISPARA CON TODO! 💫';
          showBanner('¡BOSS MAREADO 2s!', '¡YA NO TIENE PROTECCIÓN! ¡ATACA!', 2.0);
        },
        () => {
          // Tras 2 segundos de mareo vuelve a ser normal sin roca ni protección
          ui.bossTitle.textContent = '🧪 JEFE DEL LABORATORIO · ¡FASE 2: ATACA CON TODO! 🧪';
        },
        (activeTurrets) => {
          // Quemadura continua de las torretas al Boss de acero
          window.RetroAudio.playShoot('flamethrower');
          window.Entities.spawnParticles(state.particles, state.boss.x + (Math.random() - 0.5) * 44, state.boss.y - 45, '#ff6a1a', 6 * activeTurrets, 1.0);
          if (state.boss.hp <= 0) {
            state.boss.dead = true;
            state.score += 2500;
            state.zombies = [];
            state.orbs = [];
            window.Entities.spawnParticles(state.particles, state.boss.x, state.boss.y - 50, '#ff7b1c', 40, 1.9);
            window.Entities.spawnParticles(state.particles, state.boss.x, state.boss.y - 50, '#ffd93b', 30, 1.7);
            triggerVictory();
          }
        }
      );
    }

    // Actualizar Zombies (y disparos cada 3s si van en naves OVNI de mapas Cap. 2)
    for (let i = 0; i < state.zombies.length; i++) {
      const z = state.zombies[i];
      window.Entities.updateZombie(z, dt, W, H, (dmg) => damagePlayer(dmg));
      if (z.isUfo && !z.dead) {
        z.shootTimer -= dt;
        if (z.shootTimer <= 0) {
          z.shootTimer = 3.0;
          const targetX = W * (0.22 + Math.random() * 0.56);
          const orb = window.Entities.createToxicOrb(z.x, z.y - 16 * z.scale, targetX, H - 20);
          orb.damage = 7 + Math.min(6, z.level);
          orb.duration = 2.5;
          state.orbs.push(orb);
        }
      }
    }
    state.zombies = state.zombies.filter((z) => !z.dead);

    // Actualizar Bolas Tóxicas
    for (let i = 0; i < state.orbs.length; i++) {
      window.Entities.updateToxicOrb(state.orbs[i], dt, (dmg) => damagePlayer(dmg));
    }
    state.orbs = state.orbs.filter((o) => !o.dead);

    // Actualizar Botiquines
    for (let i = 0; i < state.medkits.length; i++) {
      state.medkits[i].life -= dt;
    }
    state.medkits = state.medkits.filter((m) => !m.collected && m.life > 0);

    // Partículas
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 170 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);

    // Textos flotantes
    for (let i = 0; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      ft.y -= 26 * dt;
      ft.life -= dt;
    }
    state.floatingTexts = state.floatingTexts.filter((ft) => ft.life > 0);

    // Comprobar fin de oleada
    if (!state.isBossWave && state.zombiesToSpawn === 0 && state.zombies.length === 0) {
      onWaveCleared();
      return;
    }

    updateHUD();
  }

  /* ---------- RENDER FRAME ---------- */
  function render() {
    if (state.screen === 'cutscene') {
      window.Cutscenes.render(ctx, W, H);
      return;
    }

    ctx.save();
    if (state.screenShake > 0.2 && state.screen === 'playing') {
      const sx = (Math.random() - 0.5) * state.screenShake;
      const sy = (Math.random() - 0.5) * state.screenShake;
      ctx.translate(sx, sy);
    }

    // 1. Escenario (si estamos con la mirilla del francotirador, aplicamos zoom 2.2x)
    const isScoped = state.screen === 'playing' && state.sniper.active && state.sniper.scoped;
    if (isScoped) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(2.2, 2.2);
      ctx.translate(-state.mouseX, -state.mouseY);
    }

    if (state.screen === 'menu' || state.screen === 'chapters' || state.screen === 'rules' || state.screen === 'story-select' || state.screen === 'ch2-select' || state.screen === 'map-chapters' || state.screen === 'map-select') {
      window.Sprites.drawNightHighway(ctx, W, H, state.time);
      ctx.restore();
      return;
    }

    if (state.mode === 'chapter2' && window.Chapter2 && window.Chapter2.isActive()) {
      window.Chapter2.render(ctx, state.mouseX, state.mouseY);
      ctx.restore();
      return;
    }

    if (state.currentMapId === 'highway') {
      const lampsState = (state.mode === 'normal' || state.mode === 'infinite') ? state.brokenLamps : null;
      window.Sprites.drawNightHighway(ctx, W, H, state.time, lampsState);
    } else if (state.mapPack === 'ch2' && (state.mode === 'normal' || state.mode === 'infinite')) {
      window.Ch2Maps.drawMap(ctx, state.currentMapId, W, H, state.time);
    } else {
      window.StoryMaps.drawMap(ctx, state.currentMapId, W, H, state.time);
    }

    // 2. Boss al fondo (si está activo)
    if (state.boss && !state.boss.dead) {
      if (state.boss.isPlanettaBoss) {
        window.Sprites.drawPlanettaBoss(ctx, state.boss, state.time);
      } else {
        window.Sprites.drawBoss(ctx, state.boss, state.time);
      }
    }

    // 3. Botiquines en la carretera
    for (let i = 0; i < state.medkits.length; i++) {
      window.Sprites.drawMedkit(ctx, state.medkits[i], state.time);
    }

    // 4. Zombies ordenados de fondo (z pequeño) a frente (z grande)
    const backToFront = [...state.zombies].sort((a, b) => a.z - b.z);
    for (let i = 0; i < backToFront.length; i++) {
      if (backToFront[i].isUfo) {
        window.Sprites.drawUfoZombie(ctx, backToFront[i], state.time);
      } else {
        window.Sprites.drawZombie(ctx, backToFront[i], state.time);
      }
    }

    // 5. Bolas tóxicas del Boss
    for (let i = 0; i < state.orbs.length; i++) {
      window.Sprites.drawToxicOrb(ctx, state.orbs[i], state.time);
    }

    // 6. Partículas pixel art
    for (let i = 0; i < state.particles.length; i++) {
      const p = state.particles[i];
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }

    // 7. Textos flotantes (HEADSHOT!, daño, +VIDA)
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (let i = 0; i < state.floatingTexts.length; i++) {
      const ft = state.floatingTexts[i];
      const alpha = Math.min(1, ft.life / 0.35);
      ctx.globalAlpha = alpha;
      const fontSize = Math.round(7 * ft.scale);
      ctx.font = `bold ${fontSize}px "Press Start 2P", monospace`;
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, Math.floor(ft.x) + 1, Math.floor(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    }
    ctx.globalAlpha = 1;

    if (isScoped) {
      ctx.restore();
    }

    // 7.5 Chorro de fuego continuo si estás disparando el Lanzallamas
    const activeW = window.WeaponSystem.getCurrent(state.arsenal);
    if (
      state.screen === 'playing' &&
      !state.sniper.active &&
      activeW.isFlamethrower &&
      state.mouseDown &&
      !state.arsenal.reloading &&
      activeW.ammo > 0
    ) {
      window.Sprites.drawFlameStream(ctx, W, H, state.mouseX, state.mouseY, activeW.areaRadius, state.time);
    }

    // 8. Arma en la parte central inferior (o mirilla telescópica si está apuntando con el francotirador)
    if (state.screen === 'playing' || state.screen === 'paused' || state.screen === 'upgrade') {
      if (state.sniper.active) {
        if (isScoped) {
          window.Sprites.drawSniperScope(ctx, W, H, state.sniper.boltCooldown, state.sniper.boltDuration);
        } else {
          const boltProg = state.sniper.boltCooldown > 0
            ? 1 - state.sniper.boltCooldown / state.sniper.boltDuration
            : 0;
          window.Sprites.drawFirstPersonWeapon(
            ctx,
            W,
            H,
            'sniper',
            state.sniper.recoil,
            boltProg,
            state.sniper.muzzleFlash,
            state.mouseX,
            state.time
          );
        }
      } else {
        const reloadProg = state.arsenal.reloading
          ? 1 - state.arsenal.reloadTimer / state.arsenal.reloadDuration
          : 0;
        let visualWeaponId = state.arsenal.currentId;
        if ((state.mode === 'normal' || state.mode === 'infinite') && state.mapPack === 'ch2') {
          if (visualWeaponId === 'pistol') visualWeaponId = CH2_SPACE_MAPS.has(state.currentMapId) ? 'ship_gun' : 'alien_ray';
          else if (visualWeaponId === 'shotgun') visualWeaponId = 'ship_cannon';
          else if (visualWeaponId === 'smg') visualWeaponId = 'space_smg';
        }
        window.Sprites.drawFirstPersonWeapon(
          ctx,
          W,
          H,
          visualWeaponId,
          state.arsenal.recoil,
          reloadProg,
          state.arsenal.muzzleFlash,
          state.mouseX,
          state.time
        );
      }
    }

    // 9. Viñeta roja cuando te muerden o te da una bola tóxica
    if (state.damageFlash > 0) {
      ctx.fillStyle = `rgba(220, 20, 35, ${(state.damageFlash * 0.72).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // 10. Banner central de inicio de oleada / Boss
    if (state.bannerTimer > 0 && state.screen === 'playing') {
      const alpha = Math.min(1, state.bannerTimer * 1.4);
      ctx.globalAlpha = alpha;
      ctx.fillStyle = 'rgba(8, 12, 22, 0.78)';
      ctx.fillRect(W / 2 - 170, 56, 340, 44);
      ctx.strokeStyle = state.isBossWave ? '#c946ff' : '#f5b935';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 170, 56, 340, 44);

      ctx.textAlign = 'center';
      ctx.font = 'bold 13px "Press Start 2P", monospace';
      ctx.fillStyle = state.isBossWave ? '#f09dff' : '#f5b935';
      ctx.fillText(state.bannerText, W / 2, 72);
      if (state.bannerSub) {
        ctx.font = 'bold 7px "Press Start 2P", monospace';
        ctx.fillStyle = '#eef3ff';
        ctx.fillText(state.bannerSub, W / 2, 90);
      }
      ctx.globalAlpha = 1;
    }

    // 11. Mira de apuntado pixel art (oculta si ya está abierta la mirilla telescópica)
    if (state.screen === 'playing' && !isScoped) {
      window.Sprites.drawCrosshair(
        ctx,
        state.mouseX,
        state.mouseY,
        state.hitMarkerTimer,
        state.hitMarkerHeadshot,
        state.sniper.active ? state.sniper.boltCooldown > 0 : state.arsenal.reloading
      );
    }

    ctx.restore();
  }

  /* ---------- CONTROLES DE RATÓN Y TECLADO ---------- */
  function updateMouseCoords(e) {
    const rect = canvas.getBoundingClientRect();
    state.mouseX = Math.max(0, Math.min(W, ((e.clientX - rect.left) / rect.width) * W));
    state.mouseY = Math.max(0, Math.min(H, ((e.clientY - rect.top) / rect.height) * H));
  }

  canvas.addEventListener('mousemove', updateMouseCoords);

  canvas.addEventListener('mousedown', (e) => {
    if (state.screen !== 'playing') return;
    window.RetroAudio.ensureContext();
    updateMouseCoords(e);
    if (state.mode === 'chapter2' && window.Chapter2 && window.Chapter2.isActive()) {
      if (e.button === 0) {
        state.mouseDown = true;
        window.Chapter2.tryFire(state.mouseX, state.mouseY);
      } else if (e.button === 2) {
        window.Chapter2.startReload();
      }
      return;
    }
    if (e.button === 0) {
      state.mouseDown = true;
      tryFire();
    } else if (e.button === 2) {
      // En la Oleada 9 del Modo Historia la mirilla siempre está activa
      if (state.sniper.active) return;
      // En el resto de oleadas, Clic Derecho = Recarga manual
      window.WeaponSystem.startReload(state.arsenal);
      updateHUD();
    }
  });

  window.addEventListener('mouseup', (e) => {
    if (e.button === 0) state.mouseDown = false;
  });

  viewport.addEventListener('contextmenu', (e) => e.preventDefault());

  viewport.addEventListener('wheel', (e) => {
    if (state.screen !== 'playing' || state.sniper.active) return;
    e.preventDefault();
    const dir = e.deltaY > 0 ? 1 : -1;
    if (window.WeaponSystem.cycleWeapon(state.arsenal, dir)) {
      updateHUD();
    }
  }, { passive: false });

  const SECRET_OPEN_CODE = 'bhndawy';
  const SECRET_CLOSE_CODE = 'close';
  let secretBuffer = '';

  window.addEventListener('keydown', (e) => {
    const key = e.key.toLowerCase();
    if (state.screen === 'menu' && key.length === 1 && key >= 'a' && key <= 'z') {
      secretBuffer = (secretBuffer + key).slice(-12);
      const btn = document.getElementById('btn-story-levels');
      if (secretBuffer.endsWith(SECRET_OPEN_CODE)) {
        secretBuffer = '';
        if (btn && btn.classList.contains('hidden')) {
          btn.classList.remove('hidden');
          window.RetroAudio.ensureContext();
          window.RetroAudio.playWaveClear();
        }
      } else if (secretBuffer.endsWith(SECRET_CLOSE_CODE)) {
        secretBuffer = '';
        if (btn && !btn.classList.contains('hidden')) {
          btn.classList.add('hidden');
          window.RetroAudio.ensureContext();
          window.RetroAudio.playEmpty();
        }
      }
      return;
    }
    if (state.screen === 'playing') {
      if (key === 'escape' || key === 'p') {
        setScreen('paused');
        return;
      }
      if (state.mode === 'chapter2' && window.Chapter2 && window.Chapter2.isActive()) {
        window.Chapter2.handleKeyDown(key);
        return;
      }
      // En la Oleada 9 de Francotirador no se recarga ni se cambia de arma
      if (state.sniper.active) return;
      if (key === 'r') {
        window.WeaponSystem.startReload(state.arsenal);
        updateHUD();
      } else if (key === '1') {
        window.WeaponSystem.switchWeapon(state.arsenal, 'pistol');
        updateHUD();
      } else if (key === '2') {
        window.WeaponSystem.switchWeapon(state.arsenal, 'shotgun');
        updateHUD();
      } else if (key === '3') {
        window.WeaponSystem.switchWeapon(state.arsenal, 'smg');
        updateHUD();
      } else if (key === '4') {
        window.WeaponSystem.switchWeapon(state.arsenal, 'flamethrower');
        updateHUD();
      }
    } else if (state.screen === 'cutscene') {
      if (key === ' ' || key === 'enter') {
        e.preventDefault();
        window.Cutscenes.skip();
      } else if (key === 'escape') {
        setScreen('menu');
      }
    } else if (state.screen === 'paused') {
      if (key === 'escape' || key === 'p') {
        setScreen('playing');
      }
    }
  });

  /* ---------- BOTONES DE MENÚS ---------- */
  document.getElementById('btn-story').addEventListener('click', () => {
    state.chapterTarget = 'play';
    ui.chaptersTitle.textContent = 'MODO HISTORIA';
    setScreen('chapters');
  });
  document.getElementById('btn-story-levels').addEventListener('click', () => {
    state.chapterTarget = 'levels';
    ui.chaptersTitle.textContent = '🗺 ELEGIR NIVEL — HISTORIA';
    setScreen('chapters');
  });
  document.getElementById('btn-chapter-1').addEventListener('click', () => {
    if (state.chapterTarget === 'levels') setScreen('story-select');
    else startGame('story');
  });
  document.getElementById('btn-chapter-2').addEventListener('click', () => {
    window.RetroAudio.ensureContext();
    if (state.chapterTarget === 'levels') setScreen('ch2-select');
    else startChapter2(1);
  });
  document.getElementById('btn-ch2-levels-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-eez-left').addEventListener('click', () => window.Chapter2.rotateEEZ(-1));
  document.getElementById('btn-eez-right').addEventListener('click', () => window.Chapter2.rotateEEZ(1));
  document.getElementById('btn-chapters-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-levels-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-maps-back').addEventListener('click', () => setScreen('map-chapters'));
  document.getElementById('btn-map-chapters-back').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-maps-ch1').addEventListener('click', () => openMapSelector('ch1'));
  document.getElementById('btn-maps-ch2').addEventListener('click', () => openMapSelector('ch2'));
  document.getElementById('btn-skip-cutscene').addEventListener('click', (e) => {
    e.stopPropagation();
    window.Cutscenes.skip();
  });
  document.getElementById('btn-play').addEventListener('click', () => openMapChapterPicker('normal'));
  document.getElementById('btn-infinite').addEventListener('click', () => openMapChapterPicker('infinite'));
  document.getElementById('btn-rules').addEventListener('click', () => setScreen('rules'));
  document.getElementById('btn-rules-back').addEventListener('click', () => setScreen('menu'));

  ui.btnPause.addEventListener('click', () => {
    if (state.screen === 'playing') setScreen('paused');
    else if (state.screen === 'paused') setScreen('playing');
  });

  document.getElementById('btn-resume').addEventListener('click', () => setScreen('playing'));
  document.getElementById('btn-pause-menu').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-retry').addEventListener('click', () => {
    if (state.mode === 'chapter2') startChapter2(window.Chapter2.getState().wave || 1);
    else if (state.mode === 'story') startStoryFromWave(state.wave);
    else startGame(state.mode);
  });
  document.getElementById('btn-gameover-menu').addEventListener('click', () => setScreen('menu'));
  document.getElementById('btn-victory-infinite').addEventListener('click', () => openMapChapterPicker('infinite'));
  document.getElementById('btn-victory-menu').addEventListener('click', () => setScreen('menu'));

  ui.btnMute.addEventListener('click', () => {
    const isMuted = window.RetroAudio.toggleMute();
    ui.btnMute.textContent = isMuted ? '🔇 SILENCIO' : '🔊 SONIDO';
  });

  /* ---------- INICIALIZACIÓN Y LOOP ---------- */
  if (window.Chapter2) {
    window.Chapter2.init({
      playCutscene: (id, cb) => {
        playCutscene(id, () => {
          setScreen('playing');
          if (cb) cb();
        });
      },
      onGameOver: (reason, score, kills, headshots) => {
        window.RetroAudio.playGameOver();
        ui.eezControls.classList.add('hidden');
        ui.gameoverStats.innerHTML = `
          <div style="color:#ff5b69;margin-bottom:6px"><strong>${reason}</strong></div>
          <div>PUNTUACIÓN: <strong>${score}</strong></div>
          <div>ELIMINADOS: <strong>${kills}</strong></div>
          <div>HEADSHOTS: <strong>${headshots}</strong></div>
        `;
        setScreen('gameover');
      },
      onVictory: (score, kills, headshots, hp, maxHp) => {
        window.RetroAudio.playVictory();
        ui.eezControls.classList.add('hidden');
        ui.victoryStats.innerHTML = `
          <div><strong>¡CAPÍTULO 2 COMPLETADO!</strong></div>
          <div>PUNTUACIÓN FINAL: <strong>${score}</strong></div>
          <div>ELIMINADOS: <strong>${kills}</strong></div>
          <div>HEADSHOTS: <strong>${headshots}</strong></div>
          <div>VIDA RESTANTE: <strong>${hp} / ${maxHp}</strong></div>
        `;
        setScreen('victory');
      },
      onUpdateHUD: updateCh2HUD
    });
  }
  refreshRecordsUI();
  buildStoryLevelSelector();
  buildCh2LevelSelector();
  buildMapSelector('ch1');
  window.Sprites.drawMenuLogo(logoCanvas);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => window.Sprites.drawMenuLogo(logoCanvas));
  }

  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();

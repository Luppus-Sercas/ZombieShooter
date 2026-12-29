/* =========================================================
   ZOMBIE SHOOTER — Capítulo 2: Motor de las 20 Oleadas Espaciales
   ========================================================= */

window.Chapter2 = (function () {
  const W = 480;
  const H = 270;

  const CH2_WEAPONS = {
    ship_gun: { id: 'ship_gun', name: '🛸 PISTOLA NAVE', damage: 2, magSize: 22, fireRate: 0.16, reloadTime: 0.65, auto: true, color: '#39ff74' },
    alien_ray: { id: 'alien_ray', name: '⚡ RAYO ALIEN', damage: 6, magSize: 20, fireRate: 0.17, reloadTime: 0.70, auto: false, color: '#4ad8ff' },
    ship_cannon: { id: 'ship_cannon', name: '💥 LANZABALAS', damage: 8, magSize: 26, fireRate: 0.16, reloadTime: 0.75, auto: true, color: '#ffd93b' },
    space_smg: { id: 'space_smg', name: '⚡ METRALLETA ESPACIAL', damage: 6, magSize: 90, fireRate: 0.085, reloadTime: 0.72, auto: true, color: '#4ad8ff' },
    laser_sniper: { id: 'laser_sniper', name: '🎯 FRANCO LÁSER', damage: 999, magSize: 30, fireRate: 1.5, reloadTime: 0, auto: false, color: '#ff3b6b' },
    mirror: { id: 'mirror', name: '🪞 ESPEJO REFLECTOR', damage: 0, magSize: 0, fireRate: 0.2, reloadTime: 0, auto: false, color: '#a8f4ff' }
  };

  const WAVE_INFO = [
    { wave: 1, title: 'OL. 1 · ESPACIO (LUNA)', desc: 'Pistola Nave (2 dmg) · OVNIs 4/8 HP' },
    { wave: 2, title: 'OL. 2 · LUNA CERCA', desc: 'OVNIs 4/8 HP · Luego Pistola Rayos' },
    { wave: 3, title: 'OL. 3 · LA LUNA', desc: 'Pistola Rayos (6 dmg) · Marte al fondo' },
    { wave: 4, title: 'OL. 4 · CENTRAL LUNAR', desc: 'Zombis saliendo de la Central' },
    { wave: 5, title: 'OL. 5 · ESPACIO LANZABALAS', desc: 'Lanzabalas (8 dmg) · OVNIs 16 HP' },
    { wave: 6, title: 'OL. 6 · CERCA DE MARTE', desc: 'Aproximación a Marte' },
    { wave: 7, title: 'OL. 7 · AGUJEROS NEGROS', desc: 'Naves enemigas + 4 Agujeros Negros (teclas)' },
    { wave: 8, title: 'OL. 8 · CENTRAL MARTE', desc: '300 tiros a la Central · 6 Torretas (4s)' },
    { wave: 9, title: 'OL. 9 · VACÍO OSCURO I', desc: 'Espacio oscuro · Poca visibilidad' },
    { wave: 10, title: 'OL. 10 · VACÍO OSCURO II', desc: 'Espacio oscuro · OVNIs ocultos' },
    { wave: 11, title: 'OL. 11 · VACÍO OSCURO III', desc: 'Espacio oscuro · Mayor peligro' },
    { wave: 12, title: 'OL. 12 · VACÍO OSCURO IV', desc: 'Último tramo del vacío oscuro' },
    { wave: 13, title: 'OL. 13 · ESTACIÓN EEZ', desc: '4 caras girables (A/D): cañones y puertas', cls: 'sniper-level' },
    { wave: 14, title: 'OL. 14 · INTERIOR EEZ I', desc: 'Pasillos de la estación zombi' },
    { wave: 15, title: 'OL. 15 · INTERIOR EEZ II', desc: 'Sala de máquinas de la EEZ' },
    { wave: 16, title: 'OL. 16 · FRANCO Y NÚCLEO', desc: '20 zombis (30 balas, 1:50) + Núcleo caliente', cls: 'sniper-level' },
    { wave: 17, title: 'OL. 17 · RUMBO PLANETA', desc: 'Espacio negro · Planeta Zombi al fondo' },
    { wave: 18, title: 'OL. 18 · ÓRBITA ZOMBI', desc: 'Planeta Zombi cada vez más cerca' },
    { wave: 19, title: 'OL. 19 · PLANETA ZOMBI', desc: 'Aterrizaje en el origen de los zombis' },
    { wave: 20, title: 'OL. 20 · PLANETTA ZOMBI', desc: 'BOSS 3 ❤️ · Ojos, Espejo Reflector y Cerebro', cls: 'boss-level' }
  ];

  let callbacks = null; // { playCutscene, onGameOver, onVictory, onUpdateHUD }

  const st = {
    active: false,
    wave: 1,
    time: 0,
    hp: 100,
    maxHp: 100,
    score: 0,
    kills: 0,
    headshots: 0,
    mapId: 'space_moon_far',
    weaponId: 'ship_gun',
    damageMult: 1,
    magMult: 1,
    reloadMult: 1,
    ammo: 22,
    maxAmmo: 22,
    fireCooldown: 0,
    reloading: false,
    reloadTimer: 0,
    reloadDuration: 0.7,
    recoil: 0,
    muzzleFlash: 0,
    damageFlash: 0,
    screenShake: 0,
    hitMarkerTimer: 0,
    hitMarkerHeadshot: false,
    bannerText: '',
    bannerSub: '',
    bannerTimer: 0,

    // Entidades generales
    enemies: [],
    projectiles: [],
    particles: [],
    floatingTexts: [],
    toSpawn: 0,
    spawnTimer: 0,
    spawnInterval: 1.2,

    // Oleada 7: 4 agujeros negros con combinación de teclas
    bhPhase: false,
    blackHoles: [],
    bhActiveIdx: 0,

    // Oleada 8: Central Zombi Marte (100 tiros) + 4 torretas (3s)
    marsCentral: null,

    // Oleada 13: EEZ 4 caras girables (0: Frente, 1: Derecha, 2: Atrás, 3: Izquierda)
    eez: null,

    // Oleada 16: Francotirador Láser (20 zombis, 30 balas, 110s) -> Núcleo caliente
    w16: null,

    // Oleada 20: Boss Planetta Zombi (3 corazones)
    boss20: null
  };

  function init(cbs) {
    callbacks = cbs;
  }

  function isActive() {
    return st.active;
  }

  function getState() {
    return st;
  }

  function getWaveList() {
    return WAVE_INFO;
  }

  function setBanner(title, sub, dur) {
    st.bannerText = title;
    st.bannerSub = sub || '';
    st.bannerTimer = dur || 2.5;
  }

  function applyCh2WaveUpgrade(completedWave) {
    if ([1, 2, 7, 8, 13, 14, 19].includes(completedWave)) {
      st.damageMult = +(st.damageMult + 0.25).toFixed(2);
      return '⭐ +25% DAÑO';
    }
    if ([3, 4, 9, 10, 15, 16].includes(completedWave)) {
      st.magMult = +(st.magMult + 0.25).toFixed(2);
      return '🔋 +25% BALAS';
    }
    if ([5, 6, 11, 12, 17, 18].includes(completedWave)) {
      st.reloadMult = +(st.reloadMult * 0.88).toFixed(2);
      return '⚡ RECARGA RÁPIDA';
    }
    return '';
  }

  function getEffectiveDamage(w) {
    const waveBonus = Math.floor((st.wave - 1) / 3);
    return Math.max(1, Math.round((w.damage + waveBonus) * st.damageMult));
  }

  function getEffectiveMag(w) {
    if (w.id === 'laser_sniper' || w.id === 'mirror') return w.magSize;
    return Math.max(w.magSize, Math.round(w.magSize * st.magMult));
  }

  function getEffectiveReload(w) {
    return Math.max(0.32, w.reloadTime * st.reloadMult);
  }

  function equipWeapon(id) {
    const w = CH2_WEAPONS[id] || CH2_WEAPONS.ship_gun;
    st.weaponId = w.id;
    st.maxAmmo = getEffectiveMag(w);
    st.ammo = st.maxAmmo;
    st.reloading = false;
    st.reloadTimer = 0;
    st.fireCooldown = 0;
  }

  function startFromWave(targetWave) {
    st.active = true;
    st.hp = 100;
    st.maxHp = 100;
    st.score = 0;
    st.kills = 0;
    st.headshots = 0;
    st.damageMult = 1;
    st.magMult = 1;
    st.reloadMult = 1;
    for (let w = 1; w < targetWave; w++) {
      applyCh2WaveUpgrade(w);
    }
    st.damageFlash = 0;
    st.screenShake = 0;
    st.hitMarkerTimer = 0;
    st.particles = [];
    st.floatingTexts = [];
    st.projectiles = [];
    st.enemies = [];

    const introCutscenes = {
      1: 'chapter2_intro',
      3: 'ch2_moon_raygun',
      5: 'ch2_moon_dynamite',
      8: 'ch2_mars_smg',
      14: 'ch2_enter_eez',
      16: 'ch2_find_energy',
      19: 'ch2_land_zombie_planet',
      20: 'ch2_boss_intro'
    };

    const cs = introCutscenes[targetWave];
    if (cs && callbacks && callbacks.playCutscene) {
      callbacks.playCutscene(cs, () => beginWave(targetWave));
    } else {
      beginWave(targetWave);
    }
  }

  function stop() {
    st.active = false;
    st.enemies = [];
    st.projectiles = [];
    st.particles = [];
    st.floatingTexts = [];
    st.eez = null;
    st.w16 = null;
    st.boss20 = null;
    st.marsCentral = null;
    st.bhPhase = false;
  }

  function beginWave(waveNum, upgradeNote) {
    st.wave = waveNum;
    st.enemies = [];
    st.projectiles = [];
    st.particles = [];
    st.floatingTexts = [];
    st.bhPhase = false;
    st.blackHoles = [];
    st.marsCentral = null;
    st.eez = null;
    st.w16 = null;
    st.boss20 = null;
    st.hp = Math.min(st.maxHp, st.hp + 35);

    window.RetroAudio.setMusic(waveNum === 20 ? 'boss' : 'normal');

    if (waveNum === 1) {
      st.mapId = 'space_moon_far';
      equipWeapon('ship_gun');
      st.toSpawn = 12;
      st.spawnInterval = 1.25;
      setBanner('CAP. 2 · OLEADA 1/20', 'ESPACIO · PISTOLA NAVE (2 DAÑO) · OVNIS 4/8 HP', 2.6);
    } else if (waveNum === 2) {
      st.mapId = 'space_moon_near';
      equipWeapon('ship_gun');
      st.toSpawn = 15;
      st.spawnInterval = 1.1;
      setBanner('CAP. 2 · OLEADA 2/20', 'ACERCÁNDOTE A LA LUNA · OVNIS 4/8 HP', 2.5);
    } else if (waveNum === 3) {
      st.mapId = 'moon_surface';
      equipWeapon('alien_ray');
      st.toSpawn = 14;
      st.spawnInterval = 1.15;
      setBanner('CAP. 2 · OLEADA 3/20', 'LA LUNA · PISTOLA RAYOS ALIENÍGENA (6 DAÑO)', 2.6);
    } else if (waveNum === 4) {
      st.mapId = 'moon_central';
      equipWeapon('alien_ray');
      st.toSpawn = 17;
      st.spawnInterval = 1.0;
      setBanner('CAP. 2 · OLEADA 4/20', 'CENTRAL ZOMBI LUNAR', 2.5);
    } else if (waveNum === 5) {
      st.mapId = 'space_deep';
      equipWeapon('ship_cannon');
      st.toSpawn = 14;
      st.spawnInterval = 1.15;
      setBanner('CAP. 2 · OLEADA 5/20', 'LANZABALAS (8 DAÑO) · OVNIS 16 HP', 2.6);
    } else if (waveNum === 6) {
      st.mapId = 'space_mars_near';
      equipWeapon('ship_cannon');
      st.toSpawn = 16;
      st.spawnInterval = 1.05;
      setBanner('CAP. 2 · OLEADA 6/20', 'CERCA DE MARTE · LANZABALAS', 2.5);
    } else if (waveNum === 7) {
      st.mapId = 'mars_entry';
      equipWeapon('ship_cannon');
      st.toSpawn = 12;
      st.spawnInterval = 1.2;
      setBanner('CAP. 2 · OLEADA 7/20', 'ENTRANDO A MARTE · ¡CUIDADO CON SUS DISPAROS!', 2.8);
    } else if (waveNum === 8) {
      st.mapId = 'mars_central';
      equipWeapon('space_smg');
      st.toSpawn = 0;
      st.marsCentral = {
        hitsLeft: 300,
        maxHits: 300,
        hitFlash: 0,
        rect: { x: W / 2 - 58, y: 62, w: 116, h: 72 },
        turrets: [
          { x: 40, y: 146, timer: 1.2 },
          { x: 96, y: 128, timer: 1.8 },
          { x: 152, y: 114, timer: 2.4 },
          { x: W - 152, y: 114, timer: 2.8 },
          { x: W - 96, y: 128, timer: 3.3 },
          { x: W - 40, y: 146, timer: 3.8 }
        ]
      };
      setBanner('CAP. 2 · OLEADA 8/20', 'DISPARA 300 VECES A LA CENTRAL · 6 TORRETAS (4s)', 3.0);
    } else if (waveNum >= 9 && waveNum <= 12) {
      st.mapId = 'dark_void';
      equipWeapon('ship_cannon');
      st.toSpawn = 12 + (waveNum - 8) * 3;
      st.spawnInterval = Math.max(0.85, 1.2 - (waveNum - 9) * 0.08);
      setBanner(`CAP. 2 · OLEADA ${waveNum}/20`, 'VACÍO OSCURO · ¡APENAS SE VEN LOS ZOMBIS!', 2.6);
    } else if (waveNum === 13) {
      st.mapId = 'eez_exterior';
      equipWeapon('ship_cannon');
      st.toSpawn = 0;
      // 4 caras: 0 Frente (4 cañones), 1 Derecha (puertas OVNI), 2 Atrás (2 cañones grandes + puerta deco), 3 Izquierda (3 cañones)
      st.eez = {
        side: 0,
        sideNames: ['FRENTE (4 CAÑONES)', 'DERECHA (PUERTAS OVNI)', 'ATRÁS (2 CAÑONES GRANDES)', 'IZQUIERDA (3 CAÑONES)'],
        targets: [
          // Frente (side 0): 4 cañones (10 tiros c/u, disparan cada 2s)
          { side: 0, type: 'cannon', x: 110, y: 105, hp: 10, maxHp: 10, cd: 1.4, maxCd: 2.0, hitFlash: 0, rect: { x: 86, y: 84, w: 48, h: 42 } },
          { side: 0, type: 'cannon', x: 195, y: 105, hp: 10, maxHp: 10, cd: 2.0, maxCd: 2.0, hitFlash: 0, rect: { x: 171, y: 84, w: 48, h: 42 } },
          { side: 0, type: 'cannon', x: 285, y: 105, hp: 10, maxHp: 10, cd: 1.7, maxCd: 2.0, hitFlash: 0, rect: { x: 261, y: 84, w: 48, h: 42 } },
          { side: 0, type: 'cannon', x: 370, y: 105, hp: 10, maxHp: 10, cd: 2.3, maxCd: 2.0, hitFlash: 0, rect: { x: 346, y: 84, w: 48, h: 42 } },
          // Derecha (side 1): 3 puertas de OVNIs Zombi (12 tiros c/u)
          { side: 1, type: 'door', x: 120, y: 132, hp: 12, maxHp: 12, cd: 2.2, maxCd: 3.4, hitFlash: 0, rect: { x: 92, y: 100, w: 56, h: 64 } },
          { side: 1, type: 'door', x: 240, y: 132, hp: 12, maxHp: 12, cd: 3.1, maxCd: 3.4, hitFlash: 0, rect: { x: 212, y: 100, w: 56, h: 64 } },
          { side: 1, type: 'door', x: 360, y: 132, hp: 12, maxHp: 12, cd: 2.6, maxCd: 3.4, hitFlash: 0, rect: { x: 332, y: 100, w: 56, h: 64 } },
          // Atrás (side 2): 2 cañones grandes (14 tiros c/u, disparan cada 2s balas grandes)
          { side: 2, type: 'big_cannon', x: 112, y: 126, hp: 14, maxHp: 14, cd: 1.8, maxCd: 2.0, hitFlash: 0, rect: { x: 80, y: 98, w: 64, h: 56 } },
          { side: 2, type: 'big_cannon', x: 368, y: 126, hp: 14, maxHp: 14, cd: 2.4, maxCd: 2.0, hitFlash: 0, rect: { x: 336, y: 98, w: 64, h: 56 } },
          // Izquierda (side 3): 3 cañones (10 tiros c/u, disparan cada 2s)
          { side: 3, type: 'cannon', x: 130, y: 116, hp: 10, maxHp: 10, cd: 1.6, maxCd: 2.0, hitFlash: 0, rect: { x: 106, y: 95, w: 48, h: 42 } },
          { side: 3, type: 'cannon', x: 240, y: 116, hp: 10, maxHp: 10, cd: 2.1, maxCd: 2.0, hitFlash: 0, rect: { x: 216, y: 95, w: 48, h: 42 } },
          { side: 3, type: 'cannon', x: 350, y: 116, hp: 10, maxHp: 10, cd: 1.9, maxCd: 2.0, hitFlash: 0, rect: { x: 326, y: 95, w: 48, h: 42 } }
        ]
      };
      setBanner('CAP. 2 · OLEADA 13/20 · EEZ', 'GIRA CON [A]/[D] O FLECHAS · DESTRUYE CAÑONES Y PUERTAS', 3.4);
    } else if (waveNum === 14) {
      st.mapId = 'eez_interior_1';
      equipWeapon('alien_ray');
      st.toSpawn = 16;
      st.spawnInterval = 1.05;
      setBanner('CAP. 2 · OLEADA 14/20', 'INTERIOR DE LA EEZ — PASILLO PRINCIPAL', 2.5);
    } else if (waveNum === 15) {
      st.mapId = 'eez_interior_2';
      equipWeapon('alien_ray');
      st.toSpawn = 19;
      st.spawnInterval = 0.95;
      setBanner('CAP. 2 · OLEADA 15/20', 'INTERIOR DE LA EEZ — SALA DE MOTORES', 2.5);
    } else if (waveNum === 16) {
      st.mapId = 'eez_core';
      equipWeapon('laser_sniper');
      st.toSpawn = 0;
      st.w16 = {
        phase: 'sniper', // 'sniper' | 'core'
        timer: 110.0, // 1 min 50 seg
        boltCooldown: 0,
        boltDuration: 1.5,
        heatTimer: 1.0,
        coreHp: 55,
        coreMaxHp: 55,
        coreFlash: 0,
        coreRect: { x: W / 2 - 34, y: 56, w: 68, h: 68 },
        invincibleZombies: [
          { x: 96, y: 186, shootTimer: 1.8 },
          { x: W - 96, y: 186, shootTimer: 2.7 }
        ]
      };
      // 20 zombis moviéndose en la sala
      for (let i = 0; i < 20; i++) {
        const z = createGroundEnemy(18);
        z.z = 0.24 + Math.random() * 0.62;
        z.laneX = (Math.random() - 0.5) * 1.54;
        z.vx = (Math.random() < 0.5 ? -1 : 1) * (0.26 + Math.random() * 0.34);
        z.vz = (Math.random() - 0.5) * 0.14;
        z.turnTimer = 1 + Math.random() * 2;
        z.roaming = true;
        st.enemies.push(z);
      }
      setBanner('🎯 OLEADA 16 · FRANCO LÁSER', '20 ZOMBIS · 30 BALAS · 1 MIN 50 SEG', 3.2);
    } else if (waveNum === 17) {
      st.mapId = 'space_zplanet_far';
      equipWeapon('ship_cannon');
      st.toSpawn = 16;
      st.spawnInterval = 1.0;
      setBanner('CAP. 2 · OLEADA 17/20', 'CAMINO AL PLANETA ZOMBI', 2.4);
    } else if (waveNum === 18) {
      st.mapId = 'space_zplanet_near';
      equipWeapon('ship_cannon');
      st.toSpawn = 18;
      st.spawnInterval = 0.92;
      setBanner('CAP. 2 · OLEADA 18/20', '¡EL PLANETA ZOMBI ESTÁ MUY CERCA!', 2.5);
    } else if (waveNum === 19) {
      st.mapId = 'zombie_planet';
      equipWeapon('alien_ray');
      st.toSpawn = 20;
      st.spawnInterval = 0.9;
      setBanner('CAP. 2 · OLEADA 19/20', 'SUPERFICIE DEL PLANETA ZOMBI', 2.6);
    } else if (waveNum === 20) {
      st.mapId = 'boss_space';
      equipWeapon('alien_ray');
      st.toSpawn = 0;
      st.boss20 = {
        hearts: 3,
        maxHearts: 3,
        phase: 1, // 1: 2 ojos rojos (5 tiros c/u) | 2: Espejo reflector | 3a: OVNIs cabeza | 3b: Cerebro (50 tiros)
        eyes: [
          { x: W / 2 - 28, y: 106, hp: 20, maxHp: 20, hitFlash: 0, rect: { x: W / 2 - 44, y: 90, w: 32, h: 28 } },
          { x: W / 2 + 28, y: 106, hp: 20, maxHp: 20, hitFlash: 0, rect: { x: W / 2 + 12, y: 90, w: 32, h: 28 } }
        ],
        bossShootTimer: 2.2,
        // Fase 2 (Espejo reflector): 15 OVNIs en 5 tandas de 3 -> luego 3 balas del Boss (4s cd)
        p2Sub: 'ufos', // 'ufos' | 'boss_shots'
        p2UfosRemaining: 15,
        p2UfosWave: [],
        p2BossHitsLeft: 3,
        p2BossShotTimer: 2.0,
        mirrorShots: [], // { x, y, targetX, targetY, progress, duration, circleR, sourceUfo, fromBoss, reflected }
        // Fase 3: OVNIs cabeza -> Cerebro 50 tiros
        p3Sub: 'ufos', // 'ufos' | 'brain'
        p3UfosToSpawn: 10,
        brainHp: 50,
        brainMaxHp: 50,
        brainFlash: 0,
        brainRect: { x: W / 2 - 52, y: 58, w: 104, h: 68 },
        brainTurrets: [
          { x: 34, y: 88, side: -1, timer: 1.4 },
          { x: 34, y: 148, side: -1, timer: 2.2 },
          { x: W - 34, y: 88, side: 1, timer: 1.8 },
          { x: W - 34, y: 148, side: 1, timer: 2.6 }
        ]
      };
      setBanner('☠️ PLANETTA ZOMBI (3 ❤️)', 'FASE 1: DISPARA 20 VECES A CADA OJO ROJO', 3.2);
    }

    if (upgradeNote && st.bannerSub) {
      st.bannerSub = `${st.bannerSub} · ${upgradeNote}`;
    }

    if (callbacks && callbacks.onUpdateHUD) callbacks.onUpdateHUD();
  }

  function createUfoEnemy(hp, isElite, shoots, shootInterval, bulletDmg, eezSide, ufoLevel) {
    // Si no sale de las puertas de la EEZ, entra desde TODOS los lados (izquierda, derecha o arriba)
    let startSide = 0; // 0: arriba, -1: izquierda, 1: derecha
    let startLane = (Math.random() - 0.5) * 1.65;
    let startZ = 0.08;
    if (eezSide === undefined || eezSide === null) {
      const r = Math.random();
      if (r < 0.34) {
        startSide = -1;
        startLane = -1.55 - Math.random() * 0.35;
        startZ = 0.22 + Math.random() * 0.35;
      } else if (r < 0.68) {
        startSide = 1;
        startLane = 1.55 + Math.random() * 0.35;
        startZ = 0.22 + Math.random() * 0.35;
      }
    }
    return {
      kind: 'ufo',
      level: ufoLevel || Math.max(1, st.wave),
      isElite: !!isElite,
      hp,
      maxHp: hp,
      x: 60 + Math.random() * (W - 120),
      y: 44 + Math.random() * 58,
      z: startZ,
      laneX: startLane,
      targetLaneX: (Math.random() - 0.5) * 1.15,
      entrySide: startSide,
      speed: isElite ? 0.085 : 0.105,
      shoots: !!shoots,
      shootTimer: 1.2 + Math.random() * (shootInterval || 2.5),
      shootInterval: shootInterval || 2.6,
      bulletDmg: bulletDmg || 8,
      eezSide: eezSide !== undefined ? eezSide : null,
      animSeed: Math.random() * 100,
      hitFlash: 0,
      biteTimer: 0.4,
      rect: { x: 0, y: 0, w: 0, h: 0 },
      dead: false
    };
  }

  function createGroundEnemy(hp) {
    // Vienen de todos los lados (izquierda, derecha y frente)
    const r = Math.random();
    let laneX = (Math.random() - 0.5) * 1.4;
    let z = 0.06;
    if (r < 0.33) {
      laneX = -1.15 - Math.random() * 0.3;
      z = 0.20 + Math.random() * 0.32;
    } else if (r < 0.66) {
      laneX = 1.15 + Math.random() * 0.3;
      z = 0.20 + Math.random() * 0.32;
    }
    return {
      kind: 'ground',
      hp,
      maxHp: hp,
      z,
      laneX,
      targetLaneX: (Math.random() - 0.5) * 1.1,
      speed: 0.088 + Math.random() * 0.03,
      animSeed: Math.random() * 100,
      hitFlash: 0,
      biteTimer: 0.35,
      x: W / 2,
      y: 112,
      scale: 0.2,
      headRect: { x: 0, y: 0, w: 0, h: 0 },
      bodyRect: { x: 0, y: 0, w: 0, h: 0 },
      roaming: false,
      dead: false
    };
  }

  function spawnWaveEnemy() {
    const w = st.wave;
    const ufoDmg = Math.min(13, 5 + Math.floor(w / 3));
    if (w === 1) {
      const elite = Math.random() < 0.28;
      st.enemies.push(createUfoEnemy(elite ? 8 : 4, elite, true, 3.0, ufoDmg, null, 1));
    } else if (w === 2) {
      const elite = Math.random() < 0.42;
      st.enemies.push(createUfoEnemy(elite ? 10 : 6, elite, true, 3.0, ufoDmg, null, 2));
    } else if (w === 3 || w === 4) {
      const e = createGroundEnemy(w === 3 ? 14 : 22);
      if (w === 4) e.laneX = (Math.random() - 0.5) * 0.42; // salen de la central lunar
      st.enemies.push(e);
    } else if (w === 5 || w === 6 || w === 7 || (w >= 9 && w <= 12) || w === 17 || w === 18) {
      const elite = Math.random() < Math.min(0.6, 0.32 + w * 0.015);
      const baseHp = 6 + w * 2; // Ol.5: 16, Ol.6: 18, Ol.7: 20, Ol.9: 24, Ol.12: 30, Ol.17: 40, Ol.18: 42
      const hp = elite ? Math.round(baseHp * 1.45) : baseHp;
      st.enemies.push(createUfoEnemy(hp, elite, true, 3.0, ufoDmg, null, w));
    } else if (w === 14 || w === 15) {
      st.enemies.push(createGroundEnemy(w === 14 ? 28 : 36));
    } else if (w === 19) {
      st.enemies.push(createGroundEnemy(46));
    }
  }

  function spawnProjectile(x, y, targetX, targetY, damage, radius, color, duration) {
    st.projectiles.push({
      startX: x,
      startY: y,
      targetX: targetX !== undefined ? targetX : (W * (0.25 + Math.random() * 0.5)),
      targetY: targetY !== undefined ? targetY : (H - 20),
      x,
      y,
      progress: 0,
      duration: duration || 2.4,
      radius: radius || 6,
      damage: damage || 8,
      color: color || '#ff5151',
      dead: false
    });
  }

  function damagePlayer(amount) {
    st.hp = Math.max(0, st.hp - amount);
    st.damageFlash = 0.38;
    st.screenShake = Math.max(st.screenShake, 5);
    window.RetroAudio.playPlayerHurt();
    if (st.hp <= 0 && callbacks && callbacks.onGameOver) {
      st.active = false;
      callbacks.onGameOver(`CAPÍTULO 2 · OLEADA ${st.wave}/20`, st.score, st.kills, st.headshots);
    }
  }

  function spawnBlackHolesWave7() {
    st.bhPhase = true;
    const keySets = [
      ['W', 'A', 'S', 'D'],
      ['Q', 'E', 'R', 'F'],
      ['A', 'S', 'D', 'W'],
      ['Z', 'X', 'C', 'V']
    ];
    const pos = [
      [110, 96], [370, 96], [135, 188], [345, 188]
    ];
    st.blackHoles = pos.map((pt, idx) => ({
      x: pt[0],
      y: pt[1],
      keys: keySets[idx],
      step: 0,
      closed: false
    }));
    st.bhActiveIdx = 0;
    setBanner('🌀 ¡4 AGUJEROS NEGROS!', 'PULSA LAS TECLAS QUE SALEN EN PANTALLA PARA CERRARLOS', 3.4);
  }

  function spawnBoss20Phase2Trio() {
    const b = st.boss20;
    const count = Math.min(3, b.p2UfosRemaining);
    b.p2UfosWave = [];
    for (let i = 0; i < count; i++) {
      const ux = 115 + i * 125;
      b.p2UfosWave.push({
        x: ux,
        y: 86 + (i % 2) * 18,
        // Orden completamente aleatorio para que disparen desordenadamente
        shootTimer: 0.55 + Math.random() * 2.1,
        dead: false
      });
    }
  }

  function finishWave() {
    window.RetroAudio.playWaveClear();
    const w = st.wave;
    const note = w < 20 ? applyCh2WaveUpgrade(w) : '';
    if (w === 2) {
      callbacks.playCutscene('ch2_moon_raygun', () => beginWave(3, note));
    } else if (w === 4) {
      callbacks.playCutscene('ch2_moon_dynamite', () => beginWave(5, note));
    } else if (w === 7) {
      callbacks.playCutscene('ch2_mars_smg', () => beginWave(8, note));
    } else if (w === 8) {
      callbacks.playCutscene('ch2_mars_explode', () => beginWave(9, note));
    } else if (w === 13) {
      callbacks.playCutscene('ch2_enter_eez', () => beginWave(14, note));
    } else if (w === 15) {
      callbacks.playCutscene('ch2_find_energy', () => beginWave(16, note));
    } else if (w === 16) {
      callbacks.playCutscene('ch2_eez_explode', () => beginWave(17, note));
    } else if (w === 18) {
      callbacks.playCutscene('ch2_land_zombie_planet', () => beginWave(19, note));
    } else if (w === 19) {
      callbacks.playCutscene('ch2_boss_intro', () => beginWave(20, note));
    } else if (w === 20) {
      st.active = false;
      callbacks.playCutscene('ch2_ending', () => {
        if (callbacks.onVictory) callbacks.onVictory(st.score, st.kills, st.headshots, st.hp, st.maxHp);
      });
    } else {
      beginWave(w + 1, note);
    }
  }

  /* ---------- CONTROLES DE CAPÍTULO 2 ---------- */
  function startReload() {
    if (!st.active) return;
    if (st.weaponId === 'laser_sniper' || st.weaponId === 'mirror') return;
    if (st.reloading || st.ammo >= st.maxAmmo) return;
    const w = CH2_WEAPONS[st.weaponId];
    const dur = getEffectiveReload(w);
    st.reloading = true;
    st.reloadDuration = dur;
    st.reloadTimer = dur;
    window.RetroAudio.playReload();
  }

  function rotateEEZ(dir) {
    if (!st.active || !st.eez) return;
    st.eez.side = (st.eez.side + dir + 4) % 4;
    window.RetroAudio.playReload();
  }

  function handleKeyDown(key) {
    if (!st.active) return false;
    const k = key.toLowerCase();

    // Oleada 7: Agujeros Negros (combinación de teclas)
    if (st.bhPhase && st.blackHoles.length > 0) {
      const bh = st.blackHoles[st.bhActiveIdx];
      if (bh && !bh.closed) {
        const expected = bh.keys[bh.step].toLowerCase();
        if (k === expected) {
          bh.step++;
          window.RetroAudio.playHeadshot();
          window.Entities.spawnParticles(st.particles, bh.x, bh.y, '#c95cff', 10, 1.1);
          if (bh.step >= bh.keys.length) {
            bh.closed = true;
            st.score += 300;
            window.RetroAudio.playWaveClear();
            st.bhActiveIdx++;
            if (st.bhActiveIdx >= st.blackHoles.length) {
              st.bhPhase = false;
              finishWave();
            }
          }
          return true;
        }
      }
      return true;
    }

    // Oleada 13: Girar caras de la EEZ con A/D o Flechas
    if (st.eez) {
      if (k === 'a' || k === 'arrowleft') { rotateEEZ(-1); return true; }
      if (k === 'd' || k === 'arrowright') { rotateEEZ(1); return true; }
    }

    if (k === 'r') {
      startReload();
      return true;
    }
    return false;
  }

  function tryFire(mx, my) {
    if (!st.active) return;

    // Oleada 20 Fase 2: ESPEJO REFLECTOR (armas bloqueadas, clic cuando bala está en el círculo!)
    if (st.boss20 && st.boss20.phase === 2) {
      const b = st.boss20;
      let reflectedAny = false;
      for (let i = 0; i < b.mirrorShots.length; i++) {
        const ms = b.mirrorShots[i];
        if (ms.reflected || ms.dead || ms.locked) continue;
        const bulletInCircle = Math.hypot(ms.x - ms.targetX, ms.y - ms.targetY) <= ms.circleR;
        const cursorInCircle = Math.hypot(mx - ms.targetX, my - ms.targetY) <= ms.circleR;
        if (bulletInCircle && cursorInCircle) {
          ms.reflected = true;
          reflectedAny = true;
          window.RetroAudio.playHeadshot();
          window.Entities.spawnParticles(st.particles, ms.x, ms.y, '#a8f4ff', 14, 1.3);
          window.Entities.addFloatingText(st.floatingTexts, ms.x, ms.y - 12, '🪞 ¡REFLEJADO!', '#a8f4ff', 1.15);

          if (ms.fromBoss) {
            b.p2BossHitsLeft--;
            st.screenShake = 7;
            if (b.p2BossHitsLeft <= 0) {
              // ¡Quita el 2º corazón y pasa a la Fase 3!
              b.hearts = 1;
              b.phase = 3;
              b.mirrorShots = [];
              b.p3Sub = 'ufos';
              b.p3UfosToSpawn = 10;
              callbacks.playCutscene('ch2_boss_phase3', () => {
                equipWeapon('ship_cannon');
                setBanner('❤️ FASE FINAL · CABEZA DEL BOSS', 'MATA A LOS OVNIS PARA ENTRAR A SU CEREBRO', 3.0);
              });
            }
          } else if (ms.sourceUfo && !ms.sourceUfo.dead) {
            ms.sourceUfo.dead = true;
            b.p2UfosRemaining--;
            st.kills++;
            st.score += 180;
            window.Entities.spawnParticles(st.particles, ms.sourceUfo.x, ms.sourceUfo.y, '#ff9d1c', 16, 1.2);
          }
          break;
        }
      }
      if (!reflectedAny) {
        // Fallo fuera del círculo: la bala más cercana queda bloqueada (no se puede reflejar y hará mucho daño)
        let targetShot = null;
        let bestProg = -1;
        for (let i = 0; i < b.mirrorShots.length; i++) {
          const ms = b.mirrorShots[i];
          if (!ms.reflected && !ms.dead && !ms.locked && ms.progress > bestProg) {
            bestProg = ms.progress;
            targetShot = ms;
          }
        }
        if (targetShot) {
          targetShot.locked = true;
          window.Entities.addFloatingText(st.floatingTexts, targetShot.targetX, targetShot.targetY - 14, '✗ ¡FALLO!', '#ff3b4a', 1.05);
        }
        window.RetroAudio.playEmpty();
      }
      return;
    }

    // Oleada 16 Fase A: FRANCOTIRADOR LÁSER (30 balas limitadas, 1 tiro mata)
    if (st.w16 && st.w16.phase === 'sniper') {
      if (st.w16.boltCooldown > 0) return;
      if (st.ammo <= 0) { window.RetroAudio.playEmpty(); return; }
      st.ammo--;
      st.w16.boltCooldown = st.w16.boltDuration;
      st.recoil = 1;
      st.muzzleFlash = 0.08;
      st.screenShake = 4.5;
      window.RetroAudio.playShoot('shotgun');

      const sorted = [...st.enemies].sort((a, b) => b.z - a.z);
      for (let i = 0; i < sorted.length; i++) {
        const z = sorted[i];
        if (z.dead) continue;
        const head = window.Entities.pointInRect(mx, my, z.headRect);
        const body = !head && window.Entities.pointInRect(mx, my, z.bodyRect);
        if (head || body) {
          z.dead = true;
          st.kills++;
          st.score += head ? 300 : 180;
          if (head) st.headshots++;
          st.hitMarkerTimer = 0.18;
          st.hitMarkerHeadshot = head;
          window.Entities.spawnParticles(st.particles, mx, my, '#ff3b6b', 14, 1.2);
          window.RetroAudio.playZombieDie();
          break;
        }
      }
      st.enemies = st.enemies.filter((e) => !e.dead);
      if (st.enemies.length === 0) {
        // Pasa a la fase del Núcleo sobrecalentado!
        st.w16.phase = 'core';
        equipWeapon('alien_ray');
        setBanner('🔥 ¡SALA SOBRECALENTADA!', 'DISPARA AL NÚCLEO · CANCELA ATAQUES DE LOS 2 ZOMBIS', 3.4);
      } else if (st.ammo <= 0) {
        st.active = false;
        callbacks.onGameOver('¡TE QUEDASTE SIN BALAS EN EL FRANCOTIRADOR LÁSER!', st.score, st.kills, st.headshots);
      }
      return;
    }

    // Disparo normal de armas espaciales
    const w = CH2_WEAPONS[st.weaponId];
    if (!w || st.reloading || st.fireCooldown > 0) return;
    if (st.ammo <= 0) {
      st.fireCooldown = 0.25;
      window.RetroAudio.playEmpty();
      return;
    }

    st.ammo--;
    st.fireCooldown = w.fireRate;
    st.recoil = 1;
    st.muzzleFlash = 0.07;
    st.screenShake = Math.max(st.screenShake, 1.6);
    window.RetroAudio.playShoot(w.id === 'ship_cannon' ? 'shotgun' : (w.id === 'alien_ray' ? 'pistol' : 'smg'));

    // 1. Proyectiles enemigos (se pueden destruir disparándoles)
    for (let i = 0; i < st.projectiles.length; i++) {
      const pr = st.projectiles[i];
      if (pr.dead) continue;
      const dx = mx - pr.x;
      const dy = my - pr.y;
      const hr = pr.radius + 9;
      if (dx * dx + dy * dy <= hr * hr) {
        pr.dead = true;
        st.hitMarkerTimer = 0.14;
        st.hitMarkerHeadshot = false;
        window.RetroAudio.playOrbPop();
        window.Entities.spawnParticles(st.particles, pr.x, pr.y, pr.color, 10, 1.0);
        return;
      }
    }

    // 2. Oleada 8: Central Zombi de Marte (100 tiros)
    if (st.marsCentral && window.Entities.pointInRect(mx, my, st.marsCentral.rect)) {
      st.marsCentral.hitsLeft = Math.max(0, st.marsCentral.hitsLeft - 1);
      st.marsCentral.hitFlash = 0.07;
      st.hitMarkerTimer = 0.12;
      window.RetroAudio.playZombieHit();
      window.Entities.spawnParticles(st.particles, mx, my, '#4ad8ff', 6, 0.9);
      if (st.marsCentral.hitsLeft <= 0) {
        st.score += 1000;
        finishWave();
      }
      return;
    }

    // 3. Oleada 13: Cañones y puertas de la cara actual de la EEZ
    if (st.eez) {
      for (let i = 0; i < st.eez.targets.length; i++) {
        const t = st.eez.targets[i];
        if (t.side !== st.eez.side || t.hp <= 0) continue;
        if (window.Entities.pointInRect(mx, my, t.rect)) {
          t.hp--;
          t.hitFlash = 0.08;
          st.hitMarkerTimer = 0.12;
          window.RetroAudio.playZombieHit();
          window.Entities.spawnParticles(st.particles, mx, my, '#ffd93b', 7, 1.0);
          if (t.hp <= 0) {
            st.score += 250;
            window.RetroAudio.playZombieDie();
            window.Entities.spawnParticles(st.particles, t.x, t.y, '#ff6a1a', 20, 1.4);
          }
          return;
        }
      }
    }

    // 4. Oleada 16 Fase B: Núcleo de la EEZ
    if (st.w16 && st.w16.phase === 'core' && window.Entities.pointInRect(mx, my, st.w16.coreRect)) {
      st.w16.coreHp = Math.max(0, st.w16.coreHp - 1);
      st.w16.coreFlash = 0.07;
      st.hitMarkerTimer = 0.12;
      window.RetroAudio.playZombieHit();
      window.Entities.spawnParticles(st.particles, mx, my, '#39ff74', 7, 1.0);
      if (st.w16.coreHp <= 0) {
        st.score += 1200;
        finishWave();
      }
      return;
    }

    // 5. Oleada 20 Boss: Ojos rojos (Fase 1) o Cerebro (Fase 3B)
    if (st.boss20) {
      const b = st.boss20;
      if (b.phase === 1) {
        for (let i = 0; i < b.eyes.length; i++) {
          const eye = b.eyes[i];
          if (eye.hp > 0 && window.Entities.pointInRect(mx, my, eye.rect)) {
            eye.hp--;
            eye.hitFlash = 0.1;
            st.hitMarkerTimer = 0.16;
            st.hitMarkerHeadshot = true;
            window.RetroAudio.playHeadshot();
            window.Entities.spawnParticles(st.particles, mx, my, '#ff3b4a', 12, 1.2);
            if (b.eyes.every((e) => e.hp <= 0)) {
              // Quita el 1er corazón -> Fase 2 (Espejo Reflector)
              b.hearts = 2;
              b.phase = 2;
              st.projectiles = [];
              callbacks.playCutscene('ch2_boss_phase2', () => {
                equipWeapon('mirror');
                b.p2Sub = 'ufos';
                b.p2UfosRemaining = 15;
                b.mirrorShots = [];
                spawnBoss20Phase2Trio();
                setBanner('🪞 FASE 2 · ESPEJO REFLECTOR', 'CLIC CUANDO LA BALA ENTRE EN EL CÍRCULO (15 OVNIS)', 3.4);
              });
            }
            return;
          }
        }
      } else if (b.phase === 3 && b.p3Sub === 'brain') {
        if (window.Entities.pointInRect(mx, my, b.brainRect)) {
          b.brainHp = Math.max(0, b.brainHp - 1);
          b.brainFlash = 0.07;
          st.hitMarkerTimer = 0.14;
          st.hitMarkerHeadshot = true;
          window.RetroAudio.playHeadshot();
          window.Entities.spawnParticles(st.particles, mx, my, '#ff6ec7', 8, 1.0);
          if (b.brainHp <= 0) {
            b.hearts = 0;
            st.score += 5000;
            finishWave();
          }
          return;
        }
      }
    }

    // 6. Enemigos (OVNIs o zombis terrestres)
    const sorted = [...st.enemies].sort((a, b) => b.z - a.z);
    for (let i = 0; i < sorted.length; i++) {
      const e = sorted[i];
      if (e.dead) continue;
      if (st.eez && e.eezSide !== null && e.eezSide !== st.eez.side) continue;

      let hit = false;
      let isHead = false;
      if (e.kind === 'ufo') {
        hit = window.Entities.pointInRect(mx, my, e.rect);
      } else {
        isHead = window.Entities.pointInRect(mx, my, e.headRect);
        hit = isHead || window.Entities.pointInRect(mx, my, e.bodyRect);
      }

      if (hit) {
        const baseDmg = getEffectiveDamage(w);
        const dmg = isHead ? baseDmg * 2 : baseDmg;
        e.hp -= dmg;
        e.hitFlash = 0.08;
        st.hitMarkerTimer = 0.14;
        st.hitMarkerHeadshot = isHead;
        window.Entities.spawnParticles(st.particles, mx, my, isHead ? '#ffd93b' : w.color, 8, 1.0);
        if (isHead) {
          st.headshots++;
          window.RetroAudio.playHeadshot();
        } else {
          window.RetroAudio.playZombieHit();
        }
        if (e.hp <= 0) {
          e.dead = true;
          st.kills++;
          st.score += e.isElite ? 220 : 120;
          window.RetroAudio.playZombieDie();
          window.Entities.spawnParticles(st.particles, e.x, e.y, '#ff9d1c', 14, 1.2);
        }
        return;
      }
    }
  }

  /* ---------- UPDATE FRAME ---------- */
  function update(dt, mouseDown, mx, my) {
    if (!st.active) return;
    st.time += dt;

    if (st.fireCooldown > 0) st.fireCooldown = Math.max(0, st.fireCooldown - dt);
    if (st.recoil > 0) st.recoil = Math.max(0, st.recoil - dt * 6.5);
    if (st.muzzleFlash > 0) st.muzzleFlash = Math.max(0, st.muzzleFlash - dt);
    if (st.hitMarkerTimer > 0) st.hitMarkerTimer = Math.max(0, st.hitMarkerTimer - dt);
    if (st.damageFlash > 0) st.damageFlash = Math.max(0, st.damageFlash - dt);
    if (st.screenShake > 0) st.screenShake = Math.max(0, st.screenShake - dt * 22);
    if (st.bannerTimer > 0) st.bannerTimer = Math.max(0, st.bannerTimer - dt);

    if (st.reloading) {
      st.reloadTimer -= dt;
      if (st.reloadTimer <= 0) {
        st.ammo = st.maxAmmo;
        st.reloading = false;
        st.reloadTimer = 0;
      }
    }

    const curW = CH2_WEAPONS[st.weaponId];
    if (mouseDown && curW && curW.auto && !st.bhPhase) {
      tryFire(mx, my);
    }

    // Spawning de oleadas estándar del Capítulo 2
    if (st.toSpawn > 0 && !st.bhPhase) {
      st.spawnTimer -= dt;
      if (st.spawnTimer <= 0) {
        spawnWaveEnemy();
        st.toSpawn--;
        st.spawnTimer = st.spawnInterval * (0.75 + Math.random() * 0.5);
      }
    }

    // Oleada 8: 4 torretas disparando cada 3s
    if (st.marsCentral) {
      if (st.marsCentral.hitFlash > 0) st.marsCentral.hitFlash -= dt;
      for (const t of st.marsCentral.turrets) {
        t.timer -= dt;
        if (t.timer <= 0) {
          t.timer = 4.0;
          spawnProjectile(t.x, t.y, undefined, undefined, 9, 7, '#ff4d4d', 1.35);
        }
      }
    }

    // Oleada 13: EEZ cañones y puertas en las 4 caras
    if (st.eez) {
      let aliveTargets = 0;
      for (const t of st.eez.targets) {
        if (t.hitFlash > 0) t.hitFlash -= dt;
        if (t.hp <= 0) continue;
        aliveTargets++;
        // Solo disparan los objetivos de la cara que estás mirando actualmente (para que sea justo y puedas girar!)
        if (t.side === st.eez.side) {
          t.cd -= dt;
          if (t.cd <= 0) {
            t.cd = t.maxCd;
            if (t.type === 'cannon') {
              spawnProjectile(t.x, t.y, undefined, undefined, 8, 6, '#ff6a1a', 2.2);
            } else if (t.type === 'big_cannon') {
              spawnProjectile(t.x, t.y, undefined, undefined, 16, 11, '#ff2640', 2.3);
            } else if (t.type === 'door') {
              const sideUfos = st.enemies.filter((e) => e.eezSide === 1 && !e.dead).length;
              if (sideUfos < 4) {
                const u = createUfoEnemy(8, false, true, 3.0, 5, 1);
                u.x = t.x;
                u.y = t.y + 10;
                st.enemies.push(u);
              }
            }
          }
        }
      }
      if (aliveTargets === 0 && st.enemies.length === 0) {
        finishWave();
        return;
      }
    }

    // Oleada 16: Francotirador Láser (1m50s) -> Núcleo sobrecalentado (-1 vida/s + 2 zombis invencibles)
    if (st.w16) {
      if (st.w16.phase === 'sniper') {
        st.w16.timer -= dt;
        if (st.w16.boltCooldown > 0) st.w16.boltCooldown = Math.max(0, st.w16.boltCooldown - dt);
        if (st.w16.timer <= 0 && st.enemies.length > 0) {
          st.active = false;
          callbacks.onGameOver('¡SE ACABÓ EL TIEMPO (1:50) EN LA OLEADA 16!', st.score, st.kills, st.headshots);
          return;
        }
      } else {
        if (st.w16.coreFlash > 0) st.w16.coreFlash -= dt;
        st.w16.heatTimer -= dt;
        if (st.w16.heatTimer <= 0) {
          st.w16.heatTimer = 1.0;
          damagePlayer(1); // 1 de vida cada segundo por el calor
          if (!st.active) return;
        }
        for (const iz of st.w16.invincibleZombies) {
          iz.shootTimer -= dt;
          if (iz.shootTimer <= 0) {
            iz.shootTimer = 2.5;
            spawnProjectile(iz.x, iz.y - 24, undefined, undefined, 10, 8, '#39ff74', 2.4);
          }
        }
      }
    }

    // Oleada 20: Boss Planetta Zombi (3 corazones)
    if (st.boss20) {
      const b = st.boss20;
      if (b.phase === 1) {
        for (const eye of b.eyes) if (eye.hitFlash > 0) eye.hitFlash -= dt;
        b.bossShootTimer -= dt;
        if (b.bossShootTimer <= 0) {
          b.bossShootTimer = 2.0;
          spawnProjectile(W / 2 - 14, 134, W * (0.2 + Math.random() * 0.35), H - 20, 9, 7, '#ff3b4a', 2.3);
          spawnProjectile(W / 2 + 14, 134, W * (0.45 + Math.random() * 0.35), H - 20, 9, 7, '#ff3b4a', 2.5);
        }
      } else if (b.phase === 2) {
        if (b.p2Sub === 'ufos') {
          for (const u of b.p2UfosWave) {
            if (u.dead) continue;
            u.shootTimer -= dt;
            if (u.shootTimer <= 0) {
              u.shootTimer = 1.65 + Math.random() * 1.95;
              b.mirrorShots.push({
                startX: u.x, startY: u.y + 8,
                targetX: W / 2 + (u.x - W / 2) * 0.45, targetY: 196,
                x: u.x, y: u.y + 8,
                progress: 0, duration: 1.85,
                circleR: 11,
                sourceUfo: u, fromBoss: false, reflected: false, locked: false, dead: false
              });
            }
          }
          if (b.p2UfosWave.every((u) => u.dead)) {
            if (b.p2UfosRemaining > 0) {
              spawnBoss20Phase2Trio();
            } else {
              b.p2Sub = 'boss_shots';
              b.p2BossShotTimer = 1.6;
              setBanner('🪞 ¡TURNO DEL BOSS!', 'REFLEJA LAS 3 BALAS DEL PLANETTA ZOMBI (4s)', 2.8);
            }
          }
        } else {
          b.p2BossShotTimer -= dt;
          if (b.p2BossShotTimer <= 0 && b.p2BossHitsLeft > 0) {
            b.p2BossShotTimer = 4.0; // 4 segundos de cooldown exactos
            b.mirrorShots.push({
              startX: W / 2, startY: 120,
              targetX: W / 2, targetY: 196,
              x: W / 2, y: 120,
              progress: 0, duration: 1.9,
              circleR: 8,
              sourceUfo: null, fromBoss: true, reflected: false, locked: false, dead: false
            });
          }
        }

        // Actualizar disparos del círculo reflector
        for (const ms of b.mirrorShots) {
          if (ms.dead) continue;
          if (ms.reflected) {
            ms.progress -= dt * 2.2;
            ms.x = ms.startX + (ms.targetX - ms.startX) * Math.max(0, ms.progress);
            ms.y = ms.startY + (ms.targetY - ms.startY) * Math.max(0, ms.progress);
            if (ms.progress <= 0) ms.dead = true;
          } else {
            ms.progress += dt / ms.duration;
            ms.x = ms.startX + (ms.targetX - ms.startX) * ms.progress;
            ms.y = ms.startY + (ms.targetY - ms.startY) * ms.progress;
            // La bala atraviesa todo el círculo completo (entrada, centro y salida) antes de impactar
            if (ms.progress >= 1.12) {
              ms.dead = true;
              const dmg = ms.locked
                ? (ms.fromBoss ? 32 : 22)
                : (ms.fromBoss ? 14 : 9);
              damagePlayer(dmg);
              if (!st.active) return;
            }
          }
        }
        b.mirrorShots = b.mirrorShots.filter((m) => !m.dead);
      } else if (b.phase === 3) {
        if (b.p3Sub === 'ufos') {
          if (b.p3UfosToSpawn > 0) {
            st.spawnTimer -= dt;
            if (st.spawnTimer <= 0) {
              st.enemies.push(createUfoEnemy(16, true, true, 3.0, 8));
              b.p3UfosToSpawn--;
              st.spawnTimer = 1.05;
            }
          } else if (st.enemies.length === 0) {
            // ¡Cinemática entrando al cerebro y encontrando la Metralleta Espacial!
            b.p3Sub = 'brain';
            st.projectiles = [];
            st.mapId = 'boss_brain';
            callbacks.playCutscene('ch2_enter_brain', () => {
              equipWeapon('space_smg');
              st.spawnTimer = 1.0;
              setBanner('🧠 DENTRO DEL CEREBRO', '¡METRALLETA ESPACIAL! PEGA 50 TIROS AL CEREBRO', 3.4);
            });
            return;
          }
        } else {
          if (b.brainFlash > 0) b.brainFlash -= dt;
          // Zombis más rápidos saliendo desde los lados dentro de su cabeza
          st.spawnTimer -= dt;
          if (st.spawnTimer <= 0 && st.enemies.length < 8) {
            const z = createGroundEnemy(18);
            z.z = 0.24;
            z.laneX = (Math.random() < 0.5 ? -1 : 1) * (0.72 + Math.random() * 0.24);
            z.speed = 0.165 + Math.random() * 0.05;
            st.enemies.push(z);
            st.spawnTimer = 1.45;
          }
          // 4 torretas (2 a cada lado) disparando cada 2 segundos
          for (const bt of b.brainTurrets) {
            bt.timer -= dt;
            if (bt.timer <= 0) {
              bt.timer = 3.0;
              spawnProjectile(bt.x, bt.y, undefined, undefined, 8, 6, '#ff4d94', 1.45);
            }
          }
        }
      }
    }

    // Actualizar enemigos (OVNIs y terrestres)
    for (let i = 0; i < st.enemies.length; i++) {
      const e = st.enemies[i];
      if (e.dead) continue;
      if (e.hitFlash > 0) e.hitFlash -= dt;

      if (e.kind === 'ufo') {
        if (e.eezSide !== null) {
          // OVNIs de la cara derecha de la EEZ revolotean y disparan cada 3s
          e.x += Math.sin(st.time * 2.4 + e.animSeed) * 35 * dt;
          e.x = Math.max(55, Math.min(W - 55, e.x));
          if (st.eez && st.eez.side === e.eezSide) {
            e.shootTimer -= dt;
            if (e.shootTimer <= 0) {
              e.shootTimer = e.shootInterval;
              spawnProjectile(e.x, e.y + 8, undefined, undefined, e.bulletDmg, 5, '#39ff74', 2.4);
            }
          }
          e.rect = { x: e.x - 24, y: e.y - 14, w: 48, h: 28 };
        } else {
          if (e.z < 0.88) {
            e.z = Math.min(0.88, e.z + e.speed * dt);
          } else {
            e.biteTimer -= dt;
            if (e.biteTimer <= 0) {
              e.biteTimer = 1.1;
              damagePlayer(e.isElite ? 12 : 8);
              if (!st.active) return;
            }
          }
          // Converge suavemente desde los lados hacia el área visible de combate
          if (e.targetLaneX !== undefined) {
            e.laneX += (e.targetLaneX - e.laneX) * Math.min(1, dt * 1.15);
          }
          if (e.shoots) {
            e.shootTimer -= dt;
            if (e.shootTimer <= 0) {
              e.shootTimer = e.shootInterval;
              spawnProjectile(e.x, e.y + 6, undefined, undefined, e.bulletDmg, 6, '#ff6a1a', 2.3);
            }
          }
          const proj = window.Sprites.projectRoad(e.z, e.laneX, W, H);
          e.x = proj.x + Math.sin(st.time * 2.5 + e.animSeed) * 14 * proj.scale;
          e.y = 58 + e.z * 118 + Math.cos(st.time * 3 + e.animSeed) * 6;
          e.scale = 0.45 + e.z * 0.9;
          const rw = 42 * e.scale;
          const rh = 22 * e.scale;
          e.rect = { x: e.x - rw / 2, y: e.y - rh / 2, w: rw, h: rh };
        }
      } else {
        if (e.roaming) {
          e.turnTimer -= dt;
          if (e.turnTimer <= 0) {
            e.turnTimer = 1 + Math.random() * 2;
            e.vx = (Math.random() < 0.5 ? -1 : 1) * (0.26 + Math.random() * 0.34);
            e.vz = (Math.random() - 0.5) * 0.14;
          }
          e.laneX += e.vx * dt;
          e.z += e.vz * dt;
          if (e.laneX < -0.82) { e.laneX = -0.82; e.vx = Math.abs(e.vx); }
          if (e.laneX > 0.82) { e.laneX = 0.82; e.vx = -Math.abs(e.vx); }
          if (e.z < 0.22) { e.z = 0.22; e.vz = Math.abs(e.vz); }
          if (e.z > 0.86) { e.z = 0.86; e.vz = -Math.abs(e.vz); }
          const proj = window.Sprites.projectRoad(e.z, e.laneX, W, H);
          e.x = proj.x; e.y = proj.y; e.scale = proj.scale * 0.85;
        } else {
          if (e.z < 0.96) {
            e.z = Math.min(0.96, e.z + e.speed * dt);
          } else {
            e.biteTimer -= dt;
            if (e.biteTimer <= 0) {
              e.biteTimer = 1.0;
              damagePlayer(10);
              if (!st.active) return;
            }
          }
          if (e.targetLaneX !== undefined) {
            e.laneX += (e.targetLaneX - e.laneX) * Math.min(1, dt * 1.1);
          }
          const proj = window.Sprites.projectRoad(e.z, e.laneX, W, H);
          e.x = proj.x; e.y = proj.y; e.scale = proj.scale;
        }
      }
    }
    st.enemies = st.enemies.filter((e) => !e.dead);

    // Proyectiles enemigos
    for (const pr of st.projectiles) {
      if (pr.dead) continue;
      pr.progress += dt / pr.duration;
      pr.x = pr.startX + (pr.targetX - pr.startX) * pr.progress;
      pr.y = pr.startY + (pr.targetY - pr.startY) * pr.progress;
      if (pr.progress >= 1) {
        pr.dead = true;
        damagePlayer(pr.damage);
        if (!st.active) return;
      }
    }
    st.projectiles = st.projectiles.filter((p) => !p.dead);

    // Partículas y textos flotantes
    for (const p of st.particles) {
      p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; p.life -= dt;
    }
    st.particles = st.particles.filter((p) => p.life > 0);
    for (const ft of st.floatingTexts) {
      ft.y -= 24 * dt; ft.life -= dt;
    }
    st.floatingTexts = st.floatingTexts.filter((ft) => ft.life > 0);

    // Comprobar fin de oleada estándar (y transición a 4 Agujeros Negros en oleada 7)
    const isSpecialWave = st.wave === 8 || st.wave === 13 || st.wave === 16 || st.wave === 20;
    if (!isSpecialWave && !st.bhPhase && st.toSpawn === 0 && st.enemies.length === 0) {
      if (st.wave === 7) {
        spawnBlackHolesWave7();
      } else {
        finishWave();
        return;
      }
    }

    if (callbacks && callbacks.onUpdateHUD) callbacks.onUpdateHUD();
  }

  /* ---------- RENDER PIXEL ART DEL CAPÍTULO 2 ---------- */
  function drawUfoEnemy(ctx, e) {
    const s = e.scale || 0.85;
    const x = Math.floor(e.x);
    const y = Math.floor(e.y);
    const flash = e.hitFlash > 0;
    const w = Math.floor(38 * s);
    const h = Math.floor(10 * s);

    // Cúpula con zombi verde dentro
    ctx.fillStyle = flash ? '#ffffff' : (e.isElite ? '#ff5ef7' : '#5ee6ff');
    ctx.fillRect(x - Math.floor(w * 0.28), y - Math.floor(12 * s), Math.floor(w * 0.56), Math.floor(10 * s));
    if (!flash) {
      ctx.fillStyle = '#4ee865';
      ctx.fillRect(x - Math.floor(w * 0.14), y - Math.floor(10 * s), Math.floor(w * 0.28), Math.floor(7 * s));
    }
    // Platillo
    ctx.fillStyle = flash ? '#ffffff' : (e.isElite ? '#8a2be2' : '#707e99');
    ctx.fillRect(x - Math.floor(w / 2), y - Math.floor(h / 2), w, h);
    ctx.fillStyle = e.isElite ? '#ffd93b' : '#39ff74';
    ctx.fillRect(x - Math.floor(w * 0.35), y, Math.max(2, Math.floor(4 * s)), Math.max(2, Math.floor(3 * s)));
    ctx.fillRect(x + Math.floor(w * 0.25), y, Math.max(2, Math.floor(4 * s)), Math.max(2, Math.floor(3 * s)));

    // Barra de vida y nivel de la nave zombi
    const bw = Math.max(18, Math.floor(32 * s));
    ctx.fillStyle = '#090d16';
    ctx.fillRect(x - bw / 2 - 1, y - Math.floor(17 * s) - 1, bw + 2, 5);
    ctx.fillStyle = e.isElite ? '#d05cff' : '#39e56a';
    ctx.fillRect(x - bw / 2, y - Math.floor(17 * s), Math.ceil(bw * Math.max(0, e.hp / e.maxHp)), 3);
    if (e.level) {
      ctx.textAlign = 'center';
      ctx.font = 'bold 5px "Press Start 2P", monospace';
      ctx.fillStyle = e.isElite ? '#f09dff' : '#cfe0ff';
      ctx.fillText(`NV.${e.level}`, x, y - Math.floor(19 * s));
    }
  }

  function render(ctx, mx, my) {
    if (!st.active) return;

    ctx.save();
    if (st.screenShake > 0.2) {
      ctx.translate((Math.random() - 0.5) * st.screenShake, (Math.random() - 0.5) * st.screenShake);
    }

    const isLaserScoped = st.w16 && st.w16.phase === 'sniper';
    if (isLaserScoped) {
      ctx.save();
      ctx.translate(W / 2, H / 2);
      ctx.scale(2.1, 2.1);
      ctx.translate(-mx, -my);
    }

    // 1. Fondo del mapa
    window.Ch2Maps.drawMap(ctx, st.mapId, W, H, st.time, {
      eezSide: st.eez ? st.eez.side : 0,
      overheated: st.w16 && st.w16.phase === 'core'
    });

    // 2. Oleada 8: Central Zombi de Marte + 4 torretas
    if (st.marsCentral) {
      const mc = st.marsCentral;
      ctx.fillStyle = mc.hitFlash > 0 ? '#ffffff' : '#333d52';
      ctx.fillRect(mc.rect.x, mc.rect.y, mc.rect.w, mc.rect.h);
      ctx.fillStyle = '#181e2b';
      ctx.fillRect(mc.rect.x + 14, mc.rect.y + 18, mc.rect.w - 28, mc.rect.h - 24);
      ctx.fillStyle = '#39ff74';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`CENTRAL: ${mc.hitsLeft}/${mc.maxHits}`, W / 2, mc.rect.y - 6);
      // 4 torretas
      for (const t of mc.turrets) {
        ctx.fillStyle = '#5c2626';
        ctx.fillRect(t.x - 12, t.y - 12, 24, 24);
        ctx.fillStyle = '#ff4242';
        ctx.fillRect(t.x - 4, t.y - 4, 8, 8);
      }
    }

    // 3. Oleada 13: Cañones y puertas de la cara actual de la EEZ
    if (st.eez) {
      for (const t of st.eez.targets) {
        if (t.side !== st.eez.side) continue;
        if (t.hp <= 0) {
          ctx.fillStyle = '#14171f';
          ctx.fillRect(t.rect.x, t.rect.y, t.rect.w, t.rect.h);
          continue;
        }
        ctx.fillStyle = t.hitFlash > 0 ? '#ffffff' : (t.type === 'big_cannon' ? '#8f2433' : (t.type === 'door' ? '#1e6e36' : '#4e5d7a'));
        ctx.fillRect(t.rect.x, t.rect.y, t.rect.w, t.rect.h);
        ctx.fillStyle = '#111622';
        ctx.fillRect(t.x - 8, t.y - 8, 16, 16);
        ctx.fillStyle = '#ffd93b';
        ctx.font = 'bold 6px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${t.hp}/${t.maxHp}`, t.x, t.rect.y - 5);
      }
    }

    // 4. Oleada 16 Fase B: Núcleo y 2 zombies invencibles
    if (st.w16 && st.w16.phase === 'core') {
      const c = st.w16;
      ctx.fillStyle = c.coreFlash > 0 ? '#ffffff' : 'rgba(57, 255, 116, 0.32)';
      ctx.beginPath(); ctx.arc(W / 2, 90, 38, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = c.coreFlash > 0 ? '#ffffff' : '#39ff74';
      ctx.beginPath(); ctx.arc(W / 2, 90, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffd93b';
      ctx.font = 'bold 7px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`NÚCLEO: ${c.coreHp}/${c.coreMaxHp}`, W / 2, 46);

      for (const iz of c.invincibleZombies) {
        // Zombies invencibles con escudo azul
        ctx.fillStyle = '#3f7d3a';
        ctx.fillRect(iz.x - 10, iz.y - 36, 20, 36);
        ctx.fillStyle = '#ff3b4a';
        ctx.fillRect(iz.x - 6, iz.y - 30, 4, 4);
        ctx.fillRect(iz.x + 2, iz.y - 30, 4, 4);
        ctx.strokeStyle = '#4ad8ff';
        ctx.lineWidth = 2;
        ctx.strokeRect(iz.x - 14, iz.y - 40, 28, 42);
      }
    }

    // 5. Oleada 20: Boss Planetta Zombi (Fase 1 Ojos, Fase 2 Espejo, Fase 3 Cabeza/Cerebro)
    if (st.boss20) {
      const b = st.boss20;
      if (b.phase === 1 || b.phase === 2 || (b.phase === 3 && b.p3Sub === 'ufos')) {
        const cx = W / 2;
        const cy = 114;
        ctx.fillStyle = 'rgba(72, 255, 110, 0.18)';
        ctx.beginPath(); ctx.arc(cx, cy, 80, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#29a840';
        ctx.beginPath(); ctx.arc(cx, cy, 66, 0, Math.PI * 2); ctx.fill();
        // Ojos rojos
        for (const eye of b.eyes) {
          const deadEye = b.phase > 1 || eye.hp <= 0;
          ctx.fillStyle = eye.hitFlash > 0 ? '#ffffff' : (deadEye ? '#1b241d' : '#ff293b');
          ctx.fillRect(eye.x - 12, eye.y - 9, 24, 18);
          if (!deadEye && b.phase === 1) {
            ctx.fillStyle = '#ffd93b';
            ctx.font = 'bold 6px "Press Start 2P", monospace';
            ctx.textAlign = 'center';
            ctx.fillText(`${eye.hp}/${eye.maxHp}`, eye.x, eye.y - 13);
          }
        }
        // Boca
        ctx.fillStyle = '#14080e';
        ctx.fillRect(cx - 28, cy + 20, 56, 16);

        // Fase 2: OVNIs de la tanda + Círculo reflector
        if (b.phase === 2) {
          for (const u of b.p2UfosWave) {
            if (!u.dead) drawUfoEnemy(ctx, { x: u.x, y: u.y, scale: 0.78, hp: 1, maxHp: 1, isElite: true, hitFlash: 0 });
          }
          for (const ms of b.mirrorShots) {
            const r = ms.circleR || 14;
            const inCircle = Math.hypot(ms.x - ms.targetX, ms.y - ms.targetY) <= r;
            // Círculo objetivo de timing (rojo si ya fallaste y quedó bloqueada)
            ctx.strokeStyle = ms.locked ? '#ff293b' : (inCircle ? '#39ff74' : '#ffd93b');
            ctx.lineWidth = ms.fromBoss ? 2 : 3;
            ctx.beginPath(); ctx.arc(ms.targetX, ms.targetY, r, 0, Math.PI * 2); ctx.stroke();
            // Bala viajando hacia el círculo
            ctx.fillStyle = ms.reflected ? '#a8f4ff' : (ms.locked ? '#ff1c2e' : (ms.fromBoss ? '#ff293b' : '#ff9d1c'));
            ctx.beginPath(); ctx.arc(ms.x, ms.y, ms.fromBoss ? 7 : 5, 0, Math.PI * 2); ctx.fill();
          }
        }
      } else if (b.phase === 3 && b.p3Sub === 'brain') {
        // CEREBRO gigante dentro de su cabeza (50 tiros)
        ctx.fillStyle = b.brainFlash > 0 ? '#ffffff' : '#e85da4';
        ctx.beginPath(); ctx.arc(W / 2 - 20, 92, 28, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(W / 2 + 20, 92, 28, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b83779';
        ctx.fillRect(W / 2 - 34, 86, 68, 5);
        ctx.fillRect(W / 2 - 26, 98, 52, 5);
        ctx.fillStyle = '#ffd93b';
        ctx.font = 'bold 8px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`🧠 CEREBRO: ${b.brainHp}/${b.brainMaxHp}`, W / 2, 50);

        // Dibujar las 4 torretas (2 a cada lado)
        for (const bt of b.brainTurrets) {
          const charging = bt.timer < 0.45;
          ctx.fillStyle = '#471836';
          ctx.fillRect(bt.x - 14, bt.y - 12, 28, 24);
          ctx.fillStyle = charging ? '#ff85c0' : '#8c2d65';
          ctx.fillRect(bt.x - 10, bt.y - 8, 20, 16);
          // Cañón apuntando hacia el centro
          const bx = bt.side < 0 ? bt.x + 8 : bt.x - 20;
          ctx.fillStyle = '#240b1b';
          ctx.fillRect(bx, bt.y - 4, 12, 8);
          ctx.fillStyle = charging ? '#ffffff' : '#ff3b8d';
          ctx.fillRect(bt.side < 0 ? bx + 8 : bx, bt.y - 2, 4, 4);
        }
      }
    }

    // 6. Enemigos (OVNIs y zombis)
    const backToFront = [...st.enemies].sort((a, b) => a.z - b.z);
    for (const e of backToFront) {
      if (st.eez && e.eezSide !== null && e.eezSide !== st.eez.side) continue;
      if (e.kind === 'ufo') {
        drawUfoEnemy(ctx, e);
      } else {
        e.level = 3;
        e.hitFlashTimer = e.hitFlash;
        window.Sprites.drawZombie(ctx, e, st.time);
      }
    }

    // 7. Proyectiles enemigos
    for (const pr of st.projectiles) {
      const r = Math.max(4, Math.floor(pr.radius * (0.6 + pr.progress * 0.9)));
      ctx.fillStyle = pr.color;
      ctx.beginPath(); ctx.arc(pr.x, pr.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(Math.floor(pr.x - 2), Math.floor(pr.y - 2), 4, 4);
    }

    // 8. Oleadas 9-12: Oscuridad del vacío negro (foco de linterna muy pequeño cerca de la mira)
    if (st.wave >= 9 && st.wave <= 12) {
      ctx.save();
      ctx.fillStyle = 'rgba(0, 0, 4, 0.93)';
      ctx.beginPath();
      ctx.rect(0, 0, W, H);
      ctx.arc(mx, my, 24, 0, Math.PI * 2, true);
      ctx.fill('evenodd');
      ctx.restore();
    }

    // 9. Oleada 7B: 4 Agujeros Negros con combinaciones de teclas en pantalla
    if (st.bhPhase) {
      for (let i = 0; i < st.blackHoles.length; i++) {
        const bh = st.blackHoles[i];
        if (bh.closed) continue;
        const isCurrent = i === st.bhActiveIdx;
        ctx.fillStyle = isCurrent ? 'rgba(180, 60, 255, 0.35)' : 'rgba(90, 40, 140, 0.22)';
        ctx.beginPath(); ctx.arc(bh.x, bh.y, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#05020a';
        ctx.beginPath(); ctx.arc(bh.x, bh.y, 20, 0, Math.PI * 2); ctx.fill();
        if (isCurrent) {
          const seq = bh.keys.map((k, idx) => (idx < bh.step ? '✓' : k)).join(' ');
          ctx.fillStyle = 'rgba(8, 12, 22, 0.9)';
          ctx.fillRect(bh.x - 54, bh.y - 46, 108, 18);
          ctx.strokeStyle = '#ffd93b';
          ctx.strokeRect(bh.x - 54, bh.y - 46, 108, 18);
          ctx.fillStyle = '#ffd93b';
          ctx.font = 'bold 8px "Press Start 2P", monospace';
          ctx.textAlign = 'center';
          ctx.fillText(seq, bh.x, bh.y - 34);
        }
      }
    }

    // Partículas y textos flotantes
    for (const p of st.particles) {
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.floor(p.x), Math.floor(p.y), p.size, p.size);
    }
    ctx.textAlign = 'center';
    for (const ft of st.floatingTexts) {
      ctx.font = `bold ${Math.round(7 * ft.scale)}px "Press Start 2P", monospace`;
      ctx.fillStyle = '#000';
      ctx.fillText(ft.text, Math.floor(ft.x) + 1, Math.floor(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.floor(ft.x), Math.floor(ft.y));
    }

    if (isLaserScoped) {
      ctx.restore();
      window.Sprites.drawSniperScope(ctx, W, H, st.w16.boltCooldown, st.w16.boltDuration);
    } else {
      // Arma o Espejo Reflector en parte central inferior
      const curW = CH2_WEAPONS[st.weaponId];
      if (st.weaponId === 'mirror') {
        const cx = W / 2 + Math.floor(((mx / W) - 0.5) * 30);
        ctx.fillStyle = '#b3f3ff';
        ctx.fillRect(cx - 24, H - 48, 48, 44);
        ctx.strokeStyle = '#ffd93b';
        ctx.lineWidth = 4;
        ctx.strokeRect(cx - 24, H - 48, 48, 44);
      } else {
        const mapped = st.weaponId === 'space_smg'
          ? 'space_smg'
          : (st.weaponId === 'ship_cannon' ? 'ship_cannon' : (st.weaponId === 'alien_ray' ? 'alien_ray' : 'ship_gun'));
        const rp = st.reloading ? 1 - st.reloadTimer / st.reloadDuration : 0;
        window.Sprites.drawFirstPersonWeapon(ctx, W, H, mapped, st.recoil, rp, st.muzzleFlash, mx, st.time);
      }
      window.Sprites.drawCrosshair(ctx, mx, my, st.hitMarkerTimer, st.hitMarkerHeadshot, st.reloading);
    }

    if (st.damageFlash > 0) {
      ctx.fillStyle = `rgba(220, 20, 35, ${(st.damageFlash * 0.7).toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }

    // Banner central
    if (st.bannerTimer > 0) {
      ctx.globalAlpha = Math.min(1, st.bannerTimer * 1.4);
      ctx.fillStyle = 'rgba(8, 12, 22, 0.85)';
      ctx.fillRect(W / 2 - 190, 56, 380, 44);
      ctx.strokeStyle = '#39ff9c';
      ctx.lineWidth = 2;
      ctx.strokeRect(W / 2 - 190, 56, 380, 44);
      ctx.textAlign = 'center';
      ctx.font = 'bold 11px "Press Start 2P", monospace';
      ctx.fillStyle = '#39ff9c';
      ctx.fillText(st.bannerText, W / 2, 72);
      ctx.font = 'bold 6.5px "Press Start 2P", monospace';
      ctx.fillStyle = '#eef3ff';
      ctx.fillText(st.bannerSub, W / 2, 90);
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  return {
    init,
    isActive,
    getState,
    getWaveList,
    startFromWave,
    stop,
    tryFire,
    startReload,
    rotateEEZ,
    handleKeyDown,
    update,
    render,
    CH2_WEAPONS
  };
})();

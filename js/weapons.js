/* =========================================================
   ZOMBIE SHOOTER — Sistema de Armas y Mejoras
   ========================================================= */

window.WeaponSystem = (function () {
  const BASE_WEAPONS = {
    pistol: {
      id: 'pistol',
      name: 'PISTOLA',
      damage: 28,
      magSize: 12,
      fireRate: 0.21,
      reloadTime: 0.75,
      auto: false,
      pellets: 1,
      spread: 0
    },
    shotgun: {
      id: 'shotgun',
      name: 'ESCOPETA',
      damage: 22,
      magSize: 6,
      fireRate: 0.62,
      reloadTime: 1.05,
      auto: false,
      pellets: 5,
      spread: 26
    },
    smg: {
      id: 'smg',
      name: 'METRALLETA',
      damage: 16,
      magSize: 28,
      fireRate: 0.095,
      reloadTime: 0.90,
      auto: true,
      pellets: 1,
      spread: 9
    },
    flamethrower: {
      id: 'flamethrower',
      name: '🔥 LANZALLAMAS',
      damage: 6,
      magSize: 100,
      fireRate: 0.08,
      reloadTime: 0.95,
      auto: true,
      pellets: 1,
      spread: 0,
      isFlamethrower: true,
      areaRadius: 48
    }
  };

  function createArsenal() {
    const weapons = {};
    for (const key of Object.keys(BASE_WEAPONS)) {
      const b = BASE_WEAPONS[key];
      weapons[key] = {
        ...b,
        unlocked: key === 'pistol',
        ammo: b.magSize
      };
    }
    return {
      weapons,
      currentId: 'pistol',
      damageMult: 1,
      magMult: 1,
      reloadMult: 1,
      fireCooldown: 0,
      reloading: false,
      reloadTimer: 0,
      reloadDuration: 1,
      recoil: 0,
      muzzleFlash: 0
    };
  }

  function getCurrent(arsenal) {
    return arsenal.weapons[arsenal.currentId];
  }

  function getEffectiveDamage(arsenal, weapon) {
    return Math.round(weapon.damage * arsenal.damageMult);
  }

  function getEffectiveMag(arsenal, weapon) {
    return Math.max(weapon.magSize, Math.round(weapon.magSize * arsenal.magMult));
  }

  function getEffectiveReload(arsenal, weapon) {
    return Math.max(0.32, weapon.reloadTime * arsenal.reloadMult);
  }

  function switchWeapon(arsenal, id) {
    const w = arsenal.weapons[id];
    if (!w || !w.unlocked || arsenal.currentId === id) return false;
    arsenal.currentId = id;
    arsenal.reloading = false;
    arsenal.reloadTimer = 0;
    arsenal.fireCooldown = 0.12;
    return true;
  }

  function cycleWeapon(arsenal, dir) {
    const order = ['pistol', 'shotgun', 'smg', 'flamethrower'].filter((id) => arsenal.weapons[id].unlocked);
    if (order.length <= 1) return false;
    const idx = order.indexOf(arsenal.currentId);
    const nextIdx = (idx + dir + order.length) % order.length;
    return switchWeapon(arsenal, order[nextIdx]);
  }

  function unlockStoryWeapon(arsenal, id) {
    const w = arsenal.weapons[id];
    if (!w) return;
    w.unlocked = true;
    w.ammo = getEffectiveMag(arsenal, w);
    arsenal.currentId = id;
    arsenal.reloading = false;
    arsenal.reloadTimer = 0;
  }

  function setWave9Flamethrower(arsenal, enabled) {
    const f = arsenal.weapons.flamethrower;
    if (enabled) {
      f.unlocked = true;
      f.ammo = getEffectiveMag(arsenal, f);
      arsenal.currentId = 'flamethrower';
      arsenal.reloading = false;
      arsenal.reloadTimer = 0;
    } else {
      f.unlocked = false;
      if (arsenal.currentId === 'flamethrower') {
        const fallback = arsenal.weapons.smg.unlocked
          ? 'smg'
          : (arsenal.weapons.shotgun.unlocked ? 'shotgun' : 'pistol');
        arsenal.currentId = fallback;
        arsenal.reloading = false;
        arsenal.reloadTimer = 0;
      }
    }
  }

  function startReload(arsenal) {
    const w = getCurrent(arsenal);
    // El lanzallamas no se puede recargar durante la oleada (se recarga al terminar cada oleada)
    if (w.isFlamethrower) return false;
    const maxMag = getEffectiveMag(arsenal, w);
    if (arsenal.reloading || w.ammo >= maxMag) return false;
    arsenal.reloading = true;
    arsenal.reloadDuration = getEffectiveReload(arsenal, w);
    arsenal.reloadTimer = arsenal.reloadDuration;
    window.RetroAudio.playReload();
    return true;
  }

  function update(arsenal, dt) {
    if (arsenal.fireCooldown > 0) arsenal.fireCooldown = Math.max(0, arsenal.fireCooldown - dt);
    if (arsenal.recoil > 0) arsenal.recoil = Math.max(0, arsenal.recoil - dt * 6.5);
    if (arsenal.muzzleFlash > 0) arsenal.muzzleFlash = Math.max(0, arsenal.muzzleFlash - dt);

    if (arsenal.reloading) {
      arsenal.reloadTimer -= dt;
      if (arsenal.reloadTimer <= 0) {
        const w = getCurrent(arsenal);
        w.ammo = getEffectiveMag(arsenal, w);
        arsenal.reloading = false;
        arsenal.reloadTimer = 0;
      }
    }
  }

  // Genera 3 mejoras variadas al completar una oleada
  function getUpgradeChoices(arsenal, playerHp, maxHp, completedWave, isCh2Pack) {
    const pool = [];

    if (!arsenal.weapons.shotgun.unlocked && completedWave >= 2) {
      pool.push({
        id: 'unlock_shotgun',
        icon: '💥',
        name: isCh2Pack ? 'DESBLOQUEAR LANZABALAS' : 'DESBLOQUEAR ESCOPETA',
        desc: isCh2Pack
          ? 'Doble cañón espacial pesado de gran potencia. (Tecla 2)'
          : 'Dispara 5 perdigones a la vez. ¡Brutal de cerca! (Tecla 2)',
        isWeapon: true,
        apply: () => {
          arsenal.weapons.shotgun.unlocked = true;
          arsenal.weapons.shotgun.ammo = getEffectiveMag(arsenal, arsenal.weapons.shotgun);
          switchWeapon(arsenal, 'shotgun');
        }
      });
    }

    if (!arsenal.weapons.smg.unlocked && completedWave >= 4) {
      pool.push({
        id: 'unlock_smg',
        icon: isCh2Pack ? '⚡' : '🔥',
        name: isCh2Pack ? 'DESBLOQUEAR METRALLETA ESPACIAL' : 'DESBLOQUEAR METRALLETA',
        desc: isCh2Pack
          ? 'Ráfaga automática de plasma cian/magenta. (Tecla 3)'
          : 'Disparo automático rápido con 28 balas. (Tecla 3)',
        isWeapon: true,
        apply: () => {
          arsenal.weapons.smg.unlocked = true;
          arsenal.weapons.smg.ammo = getEffectiveMag(arsenal, arsenal.weapons.smg);
          switchWeapon(arsenal, 'smg');
        }
      });
    }

    pool.push({
      id: 'dmg_up',
      icon: '🎯',
      name: '+25% DAÑO DE BALAS',
      desc: 'Todas tus armas hacen un 25% más de daño (y headshots aún más letales).',
      apply: () => {
        arsenal.damageMult = +(arsenal.damageMult + 0.25).toFixed(2);
      }
    });

    pool.push({
      id: 'mag_up',
      icon: '🔋',
      name: '+30% CARGADOR',
      desc: 'Aumenta las balas de todos tus cargadores y recarga todas tus armas.',
      apply: () => {
        arsenal.magMult = +(arsenal.magMult + 0.30).toFixed(2);
        for (const w of Object.values(arsenal.weapons)) {
          w.ammo = getEffectiveMag(arsenal, w);
        }
      }
    });

    pool.push({
      id: 'reload_up',
      icon: '⚡',
      name: 'RECARGA RÁPIDA',
      desc: 'Recargas un 22% más rápido todas las armas.',
      apply: () => {
        arsenal.reloadMult = +(arsenal.reloadMult * 0.78).toFixed(2);
      }
    });

    if (playerHp < maxHp) {
      pool.push({
        id: 'heal_big',
        icon: '🩹',
        name: 'BOTIQUÍN DE CAMPAÑA',
        desc: 'Recupera +45 puntos de vida inmediatamente.',
        apply: (gameState) => {
          gameState.hp = Math.min(gameState.maxHp, gameState.hp + 45);
        }
      });
    }

    // Priorizar desbloqueo de arma si está disponible, y mezclar el resto
    const weapons = pool.filter((u) => u.isWeapon);
    const others = pool.filter((u) => !u.isWeapon).sort(() => Math.random() - 0.5);
    const selected = [];
    if (weapons.length > 0) selected.push(weapons[0]);
    for (const item of others) {
      if (selected.length < 3) selected.push(item);
    }
    return selected;
  }

  return {
    createArsenal,
    getCurrent,
    getEffectiveDamage,
    getEffectiveMag,
    getEffectiveReload,
    switchWeapon,
    cycleWeapon,
    unlockStoryWeapon,
    setWave9Flamethrower,
    startReload,
    update,
    getUpgradeChoices
  };
})();

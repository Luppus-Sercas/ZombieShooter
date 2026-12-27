/* =========================================================
   ZOMBIE SHOOTER — Entidades (Zombies, Boss, Bolas, Botiquines)
   ========================================================= */

window.Entities = (function () {
  function getZombieMaxHp(level) {
    const table = [50, 85, 130, 185, 250];
    if (level <= table.length) return table[level - 1];
    return 250 + (level - 5) * 75;
  }

  function createZombie(level, laneX) {
    const maxHp = getZombieMaxHp(level);
    const baseSpeed = 0.082 + Math.min(0.06, (level - 1) * 0.011);
    const speed = baseSpeed * (0.88 + Math.random() * 0.24);
    return {
      level,
      hp: maxHp,
      maxHp,
      z: 0.04,
      laneX: laneX !== undefined ? laneX : (Math.random() * 1.48 - 0.74),
      speed,
      animSeed: Math.random() * 100,
      hitFlashTimer: 0,
      biteTimer: 0.25, // primer mordisco rápido al llegar
      biteDamage: 8 + Math.min(12, level * 2),
      x: 240,
      y: 112,
      scale: 0.16,
      headRect: { x: 0, y: 0, w: 0, h: 0 },
      bodyRect: { x: 0, y: 0, w: 0, h: 0 },
      dead: false
    };
  }

  function updateZombie(z, dt, W, H, onPlayerBite) {
    if (z.hitFlashTimer > 0) z.hitFlashTimer = Math.max(0, z.hitFlashTimer - dt);

    if (z.z < 0.96) {
      z.z = Math.min(0.96, z.z + z.speed * dt);
    } else {
      // Ha llegado hasta el jugador: muerde cada segundo hasta morir
      z.biteTimer -= dt;
      if (z.biteTimer <= 0) {
        z.biteTimer = 1.0;
        onPlayerBite(z.biteDamage);
      }
    }

    const proj = window.Sprites.projectRoad(z.z, z.laneX, W, H);
    z.x = proj.x;
    z.y = proj.y;
    z.scale = proj.scale;
  }

  function createBoss(W, H, isStoryBoss) {
    const proj = window.Sprites.projectRoad(0.28, 0, W, H);
    const maxHp = isStoryBoss ? 3600 : 6500;
    return {
      hp: maxHp,
      maxHp,
      isStoryBoss: !!isStoryBoss,
      stunned: false,
      stunTimer: 0,
      rockHits: 0,
      rockState: isStoryBoss ? 'hanging' : 'fallen', // 'hanging' | 'falling' | 'fallen'
      ropeHp: 10,
      ropeMaxHp: 10,
      ropeHitFlash: 0,
      rockY: 36,
      ropeRect: { x: W / 2 - 16, y: 8, w: 32, h: 36 },
      x: W / 2,
      y: proj.y + 38,
      hitFlashTimer: 0,
      castAnimTimer: 0,
      summonTimer: 1.6,
      orbTimer: 3.1,
      headRect: { x: 0, y: 0, w: 0, h: 0 },
      bodyRect: { x: 0, y: 0, w: 0, h: 0 },
      dead: false
    };
  }

  function updateBoss(boss, dt, activeZombiesCount, onSummonZombie, onLaunchOrb, onRockImpact, onRecover) {
    if (boss.hitFlashTimer > 0) boss.hitFlashTimer = Math.max(0, boss.hitFlashTimer - dt);
    if (boss.castAnimTimer > 0) boss.castAnimTimer = Math.max(0, boss.castAnimTimer - dt);
    if (boss.ropeHitFlash > 0) boss.ropeHitFlash = Math.max(0, boss.ropeHitFlash - dt);

    // Caída de la roca sobre el Boss del Modo Historia
    if (boss.isStoryBoss && boss.rockState === 'falling') {
      boss.rockY += 300 * dt;
      if (boss.rockY >= boss.y - 94) {
        boss.rockState = 'fallen';
        boss.stunned = true;
        boss.stunTimer = 5.0; // Solo se marea 5 segundos
        boss.rockHits++;
        boss.hitFlashTimer = 0.25;
        // La 1ª roca quita 1 fase entera (1/3); las siguientes hacen gran impacto
        const impactDmg = boss.rockHits === 1 ? Math.round(boss.maxHp / 3) : 500;
        boss.hp = Math.max(0, boss.hp - impactDmg);
        if (onRockImpact) onRockImpact(impactDmg);
      }
    }

    // Temporizador de 5 segundos de mareo del Boss del Modo Historia
    if (boss.isStoryBoss && boss.stunned && !boss.dead) {
      boss.stunTimer -= dt;
      if (boss.stunTimer <= 0) {
        boss.stunned = false;
        boss.stunTimer = 0;
        boss.rockState = 'hanging';
        boss.ropeHp = boss.ropeMaxHp;
        boss.rockY = 36;
        if (onRecover) onRecover();
      }
    }

    // Invocar más zombies (más rápido y hasta 8 activos a la vez)
    boss.summonTimer -= dt;
    if (boss.summonTimer <= 0) {
      boss.summonTimer = 2.6;
      if (activeZombiesCount < 8) {
        boss.castAnimTimer = 0.65;
        onSummonZombie();
      }
    }

    // Lanzar bolas tóxicas lentas destructibles
    boss.orbTimer -= dt;
    if (boss.orbTimer <= 0) {
      boss.orbTimer = 3.5;
      boss.castAnimTimer = 0.55;
      onLaunchOrb();
    }
  }

  function createToxicOrb(startX, startY, targetX, targetY) {
    return {
      startX,
      startY,
      targetX,
      targetY,
      x: startX,
      y: startY,
      progress: 0,
      duration: 3.1,
      radius: 6,
      seed: Math.random() * 50,
      damage: 16,
      dead: false
    };
  }

  function updateToxicOrb(orb, dt, onHitPlayer) {
    orb.progress += dt / orb.duration;
    const t = Math.min(1, orb.progress);
    // Trayectoria ligeramente arqueada hacia el jugador
    orb.x = orb.startX + (orb.targetX - orb.startX) * t;
    orb.y = orb.startY + (orb.targetY - orb.startY) * t - Math.sin(t * Math.PI) * 26;
    orb.radius = 5 + Math.pow(t, 1.4) * 16;

    if (orb.progress >= 1) {
      orb.dead = true;
      onHitPlayer(orb.damage);
    }
  }

  function createMedkit(zDepth, laneX, W, H) {
    const proj = window.Sprites.projectRoad(Math.max(0.25, zDepth), laneX, W, H);
    return {
      x: proj.x,
      y: proj.y,
      scale: Math.max(0.55, proj.scale),
      heal: 25,
      life: 10.0,
      seed: Math.random() * 20,
      hitRect: { x: 0, y: 0, w: 0, h: 0 },
      collected: false
    };
  }

  function spawnParticles(list, x, y, color, count, speedScale) {
    const spd = speedScale || 1;
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const vel = (25 + Math.random() * 85) * spd;
      list.push({
        x,
        y,
        vx: Math.cos(ang) * vel,
        vy: Math.sin(ang) * vel - 20,
        size: Math.random() < 0.5 ? 2 : 3,
        color,
        life: 0.25 + Math.random() * 0.35,
        maxLife: 0.6
      });
    }
  }

  function addFloatingText(list, x, y, text, color, scale) {
    list.push({
      x,
      y,
      text,
      color: color || '#ffffff',
      scale: scale || 1,
      life: 0.85,
      maxLife: 0.85
    });
  }

  function pointInRect(px, py, rect) {
    return px >= rect.x && px <= rect.x + rect.w && py >= rect.y && py <= rect.y + rect.h;
  }

  return {
    getZombieMaxHp,
    createZombie,
    updateZombie,
    createBoss,
    updateBoss,
    createToxicOrb,
    updateToxicOrb,
    createMedkit,
    spawnParticles,
    addFloatingText,
    pointInRect
  };
})();

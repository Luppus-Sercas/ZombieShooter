/* =========================================================
   ZOMBIE SHOOTER — Motor de Cinemáticas Pixel Art (Modo Historia)
   ========================================================= */

window.Cutscenes = (function () {
  let active = null; // { id, elapsed, onDone, lastStepIdx }

  // Definición de escenas y líneas de diálogo (100% automáticas)
  const SCRIPTS = {
    intro: [
      { dur: 2.8, scene: 'lab_escape', text: 'Zombis: (Gruñen)', sfx: 'boss' },
      { dur: 2.0, scene: 'house_listen', text: 'Tú: ¿Mmm?' },
      { dur: 2.3, scene: 'house_listen', text: 'Tú: ¿Qué es ese sonido?' },
      { dur: 2.4, scene: 'window_zombies', text: 'Tú: ¿Zombis?' },
      { dur: 2.0, scene: 'window_zombies', text: 'Tú: Bueno...' },
      { dur: 2.7, scene: 'grab_pistol', text: 'Tú: Es hora de matar verdes.', sfx: 'reload' }
    ],
    shotgun_find: [
      { dur: 2.8, scene: 'pistol_pierce', text: 'Tú: ¡Toma esa!', sfx: 'pistol' },
      { dur: 2.6, scene: 'run_to_wall', text: 'Sales corriendo de tu casa y te escondes detrás de una pared rota...' },
      { dur: 2.8, scene: 'find_shotgun', text: '¡Encuentras una ESCOPETA detrás de la pared!', sfx: 'medkit' }
    ],
    smg_find: [
      { dur: 2.6, scene: 'horde_chase', text: '¡Una horda enorme de zombis te persigue!', sfx: 'boss' },
      { dur: 2.4, scene: 'grab_smg', text: 'Mientras corres... ¡te encuentras una METRALLETA!', sfx: 'medkit' },
      { dur: 3.0, scene: 'smg_spray', text: '¡Disparas sin parar y acabas con todos los zombis alrededor!', sfx: 'smg' }
    ],
    flamethrower_find: [
      { dur: 2.5, scene: 'gas_outside', text: 'Llegas a una gasolinera llena de bidones de gasolina...' },
      { dur: 2.5, scene: 'gas_inside_find', text: 'Entras a la gasolinera y encuentras un ¡LANZALLAMAS!', sfx: 'medkit' },
      { dur: 3.0, scene: 'gas_burn_all', text: '¡Lo usas para QUEMARLO TODO! Ahora el Lanzallamas es tuyo.', sfx: 'flame' }
    ],
    sniper_find: [
      { dur: 2.5, scene: 'sniper_run_lab', text: 'Corres a toda velocidad hacia la entrada del laboratorio...' },
      { dur: 2.6, scene: 'sniper_pickup', text: '¡Te encuentras un FRANCOTIRADOR con 25 balas!', sfx: 'medkit' },
      { dur: 3.0, scene: 'sniper_tower', text: 'Subes a la torre del laboratorio y apuntas con la mirilla. ¡Tienes 1 minuto!', sfx: 'reload' }
    ],
    boss_intro: [
      { dur: 3.2, scene: 'lab_aftermath_walk', text: 'Tú: Ha llegado la hora...' },
      { dur: 3.1, scene: 'lab_boss_reveal', text: 'Jefe zombi: ¡Jajajaja! Me sorprende que hayas llegado hasta aquí.', sfx: 'boss' },
      { dur: 3.1, scene: 'lab_boss_reveal', text: 'Jefe zombi: Pero tus días de cazazombi han llegado a su fin chaval.' },
      { dur: 3.2, scene: 'lab_boss_rage', text: 'Jefe zombi: ¡Prepárate para sufrir la gran ira del jefe zombi!', sfx: 'boss' }
    ]
  };

  function start(id, onDone) {
    const steps = SCRIPTS[id];
    if (!steps) {
      if (onDone) onDone();
      return;
    }
    active = {
      id,
      steps,
      stepIdx: 0,
      stepTime: 0,
      totalTime: 0,
      onDone
    };
    triggerStepSfx(steps[0].sfx);
  }

  function triggerStepSfx(sfx) {
    if (!sfx || !window.RetroAudio) return;
    if (sfx === 'boss') window.RetroAudio.playBossRoar();
    else if (sfx === 'reload') window.RetroAudio.playReload();
    else if (sfx === 'pistol') window.RetroAudio.playShoot('pistol');
    else if (sfx === 'smg') {
      window.RetroAudio.playShoot('smg');
      setTimeout(() => window.RetroAudio.playShoot('smg'), 140);
      setTimeout(() => window.RetroAudio.playShoot('smg'), 280);
      setTimeout(() => window.RetroAudio.playShoot('smg'), 420);
    } else if (sfx === 'flame') {
      window.RetroAudio.playShoot('flamethrower');
      setTimeout(() => window.RetroAudio.playShoot('flamethrower'), 220);
      setTimeout(() => window.RetroAudio.playShoot('flamethrower'), 440);
    } else if (sfx === 'medkit') window.RetroAudio.playMedkit();
  }

  function skip() {
    if (!active) return;
    const cb = active.onDone;
    active = null;
    if (cb) cb();
  }

  function isActive() {
    return active !== null;
  }

  function getCurrentText() {
    if (!active) return '';
    return active.steps[active.stepIdx]?.text || '';
  }

  function update(dt) {
    if (!active) return;
    active.totalTime += dt;
    active.stepTime += dt;
    const cur = active.steps[active.stepIdx];
    if (active.stepTime >= cur.dur) {
      active.stepIdx++;
      active.stepTime = 0;
      if (active.stepIdx >= active.steps.length) {
        const cb = active.onDone;
        active = null;
        if (cb) cb();
        return;
      }
      triggerStepSfx(active.steps[active.stepIdx].sfx);
    }
  }

  /* ---------- HELPERS DE DIBUJO PIXEL ART PARA CINEMÁTICAS ---------- */
  function drawHero(ctx, x, y, facing, running, time) {
    const bob = running ? Math.floor(Math.abs(Math.sin(time * 14)) * 4) : 0;
    const px = Math.floor(x);
    const py = Math.floor(y - bob);
    // Piernas
    ctx.fillStyle = '#2b3f66';
    const legOff = running ? Math.floor(Math.sin(time * 14) * 4) : 0;
    ctx.fillRect(px - 6 + legOff, py - 14, 5, 14);
    ctx.fillRect(px + 1 - legOff, py - 14, 5, 14);
    // Chaqueta
    ctx.fillStyle = '#3b6db8';
    ctx.fillRect(px - 8, py - 30, 16, 17);
    // Cabeza
    ctx.fillStyle = '#f0ba94';
    ctx.fillRect(px - 6, py - 42, 12, 12);
    // Pelo
    ctx.fillStyle = '#3d2416';
    ctx.fillRect(px - 7, py - 44, 14, 5);
    // Ojo mirando hacia facing (+1 derecha, -1 izquierda)
    ctx.fillStyle = '#111';
    ctx.fillRect(facing >= 0 ? px + 2 : px - 4, py - 37, 2, 2);
  }

  function drawMiniZombie(ctx, x, y, time, seed, dead) {
    const px = Math.floor(x);
    const py = Math.floor(y);
    if (dead) {
      ctx.fillStyle = '#3f7d3a';
      ctx.fillRect(px - 14, py - 6, 26, 6);
      ctx.fillStyle = '#4d5d7a';
      ctx.fillRect(px - 6, py - 7, 12, 6);
      return;
    }
    const bob = Math.floor(Math.abs(Math.sin(time * 7 + seed)) * 3);
    ctx.fillStyle = '#2d3547';
    ctx.fillRect(px - 5, py - 13, 4, 13);
    ctx.fillRect(px + 1, py - 13, 4, 13);
    ctx.fillStyle = '#4d5d7a';
    ctx.fillRect(px - 7, py - 27 - bob, 14, 15);
    ctx.fillStyle = '#67b85c';
    ctx.fillRect(px - 6, py - 39 - bob, 12, 12);
    ctx.fillStyle = '#ff3b47';
    ctx.fillRect(px - 3, py - 35 - bob, 2, 2);
    ctx.fillRect(px + 2, py - 35 - bob, 2, 2);
  }

  function render(ctx, W, H) {
    if (!active) return;
    const step = active.steps[active.stepIdx];
    const t = active.stepTime;
    const p = Math.min(1, t / step.dur);
    const time = active.totalTime;

    ctx.fillStyle = '#090d16';
    ctx.fillRect(0, 0, W, H);

    switch (step.scene) {
      /* ===== CINEMÁTICA 1: INTRO ===== */
      case 'lab_escape': {
        window.StoryMaps.drawMap(ctx, 'laboratory', W, H, time);
        // Alarma roja intensa + zombies saliendo corriendo
        for (let i = 0; i < 6; i++) {
          const zx = 90 + i * 52 + p * 75 * (i % 2 === 0 ? 1 : -0.6);
          const zy = 148 + (i % 3) * 26 + p * 22;
          drawMiniZombie(ctx, zx, zy, time, i * 2.1, false);
        }
        break;
      }

      case 'house_listen': {
        window.StoryMaps.drawMap(ctx, 'house', W, H, time);
        drawHero(ctx, 210, 200, -1, false, time);
        // Mesa con pistola a la derecha
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(285, 178, 72, 22);
        ctx.fillStyle = '#4e5970';
        ctx.fillRect(310, 172, 16, 6);
        ctx.fillRect(310, 176, 5, 5);
        // Signo de interrogación sobre el protagonista
        ctx.fillStyle = '#ffd93b';
        ctx.font = 'bold 14px "Press Start 2P", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('?', 210, 146 - Math.floor(Math.sin(time * 6) * 3));
        break;
      }

      case 'window_zombies': {
        // Vista desde tu casa mirando afuera hacia la entrada llena de zombies
        window.Sprites.drawNightHighway(ctx, W, H, time);
        // Marco de ventana en los bordes
        ctx.strokeStyle = '#4f2f1b';
        ctx.lineWidth = 18;
        ctx.strokeRect(0, 0, W, H);
        ctx.fillStyle = '#4f2f1b';
        ctx.fillRect(W / 2 - 4, 0, 8, H);
        // Montón de zombies rondando por la entrada
        for (let i = 0; i < 9; i++) {
          const zx = 75 + i * 42 + Math.sin(time * 2 + i) * 10;
          const zy = 145 + (i % 3) * 24;
          drawMiniZombie(ctx, zx, zy, time, i, false);
        }
        break;
      }

      case 'grab_pistol': {
        // Primer plano de la mesa y la mano cogiendo la pistola
        ctx.fillStyle = '#2d2438';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#6b4226';
        ctx.fillRect(60, 140, 360, 130);
        // Pistola subiendo al cogerla
        const lift = Math.floor(p * 34);
        ctx.fillStyle = 'rgba(57, 255, 116, 0.25)';
        ctx.fillRect(202, 108 - lift, 76, 48);
        ctx.fillStyle = '#4e5970';
        ctx.fillRect(212, 118 - lift, 52, 16);
        ctx.fillStyle = '#7c8aa6';
        ctx.fillRect(216, 120 - lift, 44, 6);
        ctx.fillStyle = '#2b3242';
        ctx.fillRect(214, 134 - lift, 16, 20);
        // Mano agarrándola
        ctx.fillStyle = '#f0ba94';
        ctx.fillRect(210, 136 - lift, 22, 18);
        break;
      }

      /* ===== CINEMÁTICA 2: ESCOPETA ===== */
      case 'pistol_pierce': {
        window.StoryMaps.drawMap(ctx, 'house', W, H, time);
        drawHero(ctx, 130, 196, 1, false, time);
        // Pistola en mano
        ctx.fillStyle = '#6d7b96';
        ctx.fillRect(140, 168, 16, 6);
        // Zombie a la derecha
        drawMiniZombie(ctx, 300, 196, time, 1, p > 0.65);
        // Bala atravesando al zombie con estela brillante
        const bx = 158 + p * 270;
        ctx.fillStyle = '#fff59d';
        ctx.fillRect(Math.floor(bx) - 24, 169, 32, 4);
        ctx.fillStyle = '#ff9d1c';
        ctx.fillRect(Math.floor(bx) + 6, 168, 8, 6);
        if (p > 0.48 && p < 0.75) {
          // Chispas de salida por la espalda del zombie
          ctx.fillStyle = '#4ee865';
          ctx.fillRect(312, 164, 14, 14);
        }
        break;
      }

      case 'run_to_wall': {
        window.StoryMaps.drawMap(ctx, 'ruined_street', W, H, time);
        // Protagonista corriendo hacia la pared rota
        const hx = 90 + Math.min(1, p * 1.25) * 195;
        drawHero(ctx, hx, 205, 1, p < 0.8, time);
        // Pared rota en primer plano
        ctx.fillStyle = '#6b3a2e';
        ctx.fillRect(295, 130, 74, 82);
        ctx.fillStyle = '#874b3c';
        ctx.fillRect(302, 142, 26, 10);
        ctx.fillRect(334, 158, 28, 10);
        ctx.fillRect(306, 174, 30, 10);
        break;
      }

      case 'find_shotgun': {
        window.StoryMaps.drawMap(ctx, 'ruined_street', W, H, time);
        drawHero(ctx, 210, 204, 1, false, time);
        // Escopeta brillando en el suelo detrás de la pared rota
        const glow = 0.25 + 0.2 * Math.sin(time * 10);
        ctx.fillStyle = `rgba(255, 217, 59, ${glow.toFixed(2)})`;
        ctx.fillRect(250, 150, 110, 44);
        ctx.fillStyle = '#7d4a2a';
        ctx.fillRect(262, 168, 26, 12);
        ctx.fillStyle = '#5c6982';
        ctx.fillRect(288, 164, 58, 10);
        ctx.fillStyle = '#8c9bb8';
        ctx.fillRect(290, 164, 54, 4);
        break;
      }

      /* ===== CINEMÁTICA 3: METRALLETA ===== */
      case 'horde_chase': {
        window.StoryMaps.drawMap(ctx, 'city_avenue', W, H, time);
        const hx = 180 + p * 140;
        drawHero(ctx, hx, 204, 1, true, time);
        for (let i = 0; i < 6; i++) {
          drawMiniZombie(ctx, hx - 55 - i * 28, 198 + (i % 2) * 12, time, i, false);
        }
        break;
      }

      case 'grab_smg': {
        window.StoryMaps.drawMap(ctx, 'city_avenue', W, H, time);
        drawHero(ctx, 215, 204, 1, false, time);
        // Metralleta brillante
        ctx.fillStyle = 'rgba(57, 255, 116, 0.28)';
        ctx.fillRect(248, 146, 104, 46);
        ctx.fillStyle = '#333e54';
        ctx.fillRect(264, 162, 54, 16);
        ctx.fillStyle = '#1b212e';
        ctx.fillRect(284, 178, 10, 14);
        ctx.fillStyle = '#5f7091';
        ctx.fillRect(318, 166, 22, 7);
        break;
      }

      case 'smg_spray': {
        window.StoryMaps.drawMap(ctx, 'city_avenue', W, H, time);
        drawHero(ctx, 240, 202, Math.sin(time * 12) > 0 ? 1 : -1, false, time);
        // Ráfagas de balas en ambas direcciones
        ctx.fillStyle = '#ffe561';
        for (let i = 0; i < 6; i++) {
          const dir = i % 2 === 0 ? 1 : -1;
          const dist = ((time * 320 + i * 45) % 180);
          ctx.fillRect(Math.floor(240 + dir * dist), 174 + (i % 3) * 4, 14, 3);
        }
        // Zombies cayendo alrededor
        const positions = [80, 125, 165, 315, 355, 400];
        for (let i = 0; i < positions.length; i++) {
          drawMiniZombie(ctx, positions[i], 202, time, i, p > 0.25 + i * 0.1);
        }
        break;
      }

      /* ===== CINEMÁTICA 4: LANZALLAMAS ===== */
      case 'gas_outside': {
        window.StoryMaps.drawMap(ctx, 'gas_station', W, H, time);
        // Montón de bidones rojos de gasolina
        for (let i = 0; i < 5; i++) {
          const bx = 95 + i * 72;
          ctx.fillStyle = '#d12626';
          ctx.fillRect(bx, 168, 22, 28);
          ctx.fillStyle = '#ffd93b';
          ctx.fillRect(bx + 6, 176, 10, 6);
        }
        drawHero(ctx, 60 + p * 160, 206, 1, true, time);
        break;
      }

      case 'gas_inside_find': {
        ctx.fillStyle = '#1b1d26';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#2d3242';
        ctx.fillRect(40, 40, W - 80, 160);
        // Bidones dentro
        ctx.fillStyle = '#c42323';
        ctx.fillRect(72, 146, 26, 36);
        ctx.fillRect(106, 146, 26, 36);
        drawHero(ctx, 180, 198, 1, false, time);
        // Lanzallamas brillando
        ctx.fillStyle = 'rgba(255, 125, 28, 0.34)';
        ctx.fillRect(245, 134, 120, 52);
        ctx.fillStyle = '#e05b16';
        ctx.fillRect(262, 152, 28, 18);
        ctx.fillStyle = '#475269';
        ctx.fillRect(290, 154, 58, 12);
        ctx.fillStyle = '#4ad8ff';
        ctx.fillRect(348, 150, 8, 8);
        break;
      }

      case 'gas_burn_all': {
        window.StoryMaps.drawMap(ctx, 'gas_station', W, H, time);
        drawHero(ctx, 110, 204, 1, false, time);
        // Gran llamarada quemándolo todo
        const reach = 120 + p * 280;
        for (let i = 0; i < 18; i++) {
          const fx = 125 + (i / 18) * reach;
          const fy = 160 + Math.sin(time * 22 + i) * 24;
          const sz = 16 + (i % 4) * 10;
          ctx.fillStyle = i % 3 === 0 ? '#fff49c' : (i % 2 === 0 ? '#ff841c' : '#e02819');
          ctx.fillRect(Math.floor(fx), Math.floor(fy), sz, sz);
        }
        break;
      }

      /* ===== CINEMÁTICA 5: FRANCOTIRADOR Y TORRE (OLEADA 9) ===== */
      case 'sniper_run_lab': {
        window.StoryMaps.drawMap(ctx, 'lab_entrance', W, H, time);
        drawHero(ctx, 60 + p * 230, 204, 1, true, time);
        // Torre de vigilancia a la derecha
        ctx.fillStyle = '#384257';
        ctx.fillRect(365, 52, 54, 152);
        ctx.fillStyle = '#222836';
        ctx.fillRect(373, 62, 38, 22);
        ctx.fillStyle = '#52607a';
        ctx.fillRect(358, 46, 68, 8);
        break;
      }

      case 'sniper_pickup': {
        window.StoryMaps.drawMap(ctx, 'lab_entrance', W, H, time);
        drawHero(ctx, 195, 204, 1, false, time);
        // Rifle francotirador brillando
        ctx.fillStyle = 'rgba(74, 216, 255, 0.28)';
        ctx.fillRect(236, 144, 132, 46);
        // Culata, cuerpo, mirilla telescópica y cañón largo
        ctx.fillStyle = '#334034';
        ctx.fillRect(246, 166, 26, 12);
        ctx.fillStyle = '#242c38';
        ctx.fillRect(272, 164, 40, 10);
        ctx.fillStyle = '#5c6b82';
        ctx.fillRect(312, 166, 46, 5);
        // Mira telescópica arriba
        ctx.fillStyle = '#141924';
        ctx.fillRect(280, 154, 26, 7);
        ctx.fillStyle = '#4ad8ff';
        ctx.fillRect(304, 155, 4, 5);
        break;
      }

      case 'sniper_tower': {
        window.StoryMaps.drawMap(ctx, 'lab_entrance', W, H, time);
        // Torre alta a la izquierda con el protagonista subiendo y apuntando desde arriba
        ctx.fillStyle = '#384257';
        ctx.fillRect(58, 56, 64, 186);
        ctx.fillStyle = '#52607a';
        ctx.fillRect(50, 50, 80, 10);
        // Protagonista en lo alto de la torre
        const climbY = Math.max(92, 180 - p * 100);
        drawHero(ctx, 90, climbY, 1, p < 0.75, time);
        // Zombies rondando por la entrada abajo
        for (let i = 0; i < 7; i++) {
          const zx = 175 + i * 38 + Math.sin(time * 2.5 + i) * 14;
          const zy = 165 + (i % 3) * 20;
          drawMiniZombie(ctx, zx, zy, time, i * 1.7, false);
        }
        break;
      }

      /* ===== CINEMÁTICA 6: ENTRADA AL LABORATORIO Y JEFE ZOMBI (OLEADA 10) ===== */
      case 'lab_aftermath_walk': {
        window.StoryMaps.drawMap(ctx, 'lab_entrance', W, H, time);
        // Los 15 zombies que mataste en la oleada 9 tirados en el suelo
        const fallen = [
          [74, 152], [116, 178], [148, 146], [178, 198], [210, 162],
          [242, 186], [276, 150], [308, 194], [340, 166], [374, 182],
          [408, 154], [102, 212], [194, 216], [292, 214], [388, 210]
        ];
        for (let i = 0; i < fallen.length; i++) {
          drawMiniZombie(ctx, fallen[i][0], fallen[i][1], time, i, true);
        }
        // Protagonista caminando decidido hacia la puerta del laboratorio
        const walkY = 224 - p * 82;
        drawHero(ctx, W / 2, walkY, 1, true, time);
        break;
      }

      case 'lab_boss_reveal':
      case 'lab_boss_rage': {
        window.StoryMaps.drawMap(ctx, 'laboratory', W, H, time);
        const rage = step.scene === 'lab_boss_rage';
        const previewBoss = {
          x: W / 2 + 52,
          y: 176,
          hitFlashTimer: 0,
          castAnimTimer: rage ? 1 : 0,
          isStoryBoss: true,
          protectedPhase1: true,
          stunned: false,
          steelPhase: false,
          rockState: 'hanging',
          ropeHp: 10,
          ropeMaxHp: 10,
          ropeHitFlash: 0,
          rockY: 36,
          headRect: { x: 0, y: 0, w: 0, h: 0 },
          bodyRect: { x: 0, y: 0, w: 0, h: 0 }
        };
        window.Sprites.drawBoss(ctx, previewBoss, time);
        // Protagonista entrando por la izquierda mirando al Boss
        drawHero(ctx, 118, 206, 1, false, time);
        break;
      }
    }

    // Barras negras de cine (letterbox) arriba y abajo
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, W, 22);
    ctx.fillRect(0, H - 22, W, 22);
  }

  return {
    start,
    skip,
    isActive,
    getCurrentText,
    update,
    render
  };
})();

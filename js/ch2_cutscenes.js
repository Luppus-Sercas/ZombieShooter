/* =========================================================
   ZOMBIE SHOOTER — Capítulo 2: Cinemáticas Espaciales
   ========================================================= */

(function () {
  const CH2_SCRIPTS = {
    ch2_moon_raygun: [
      { dur: 2.8, scene: 'c2_land_moon', text: 'Aterrizas y dejas tu OVNI en la superficie de la Luna...' },
      { dur: 2.9, scene: 'c2_grab_raygun', text: '¡Encuentras una PISTOLA ALIENÍGENA DE RAYOS (6 de daño)!', sfx: 'medkit' }
    ],
    ch2_moon_dynamite: [
      { dur: 2.6, scene: 'c2_moon_tnt_plant', text: 'Coges un barril gigante de dinamita y lo metes en la central zombi...' },
      { dur: 2.9, scene: 'c2_moon_tnt_boom', text: '¡BOOM! Sales de la Luna con tu OVNI mientras todo explota detrás.', sfx: 'boss' },
      { dur: 3.0, scene: 'c2_space_cannon', text: 'En medio del espacio encuentras un LANZABALAS (8 de daño) para tu nave.', sfx: 'medkit' }
    ],
    ch2_mars_smg: [
      { dur: 2.5, scene: 'c2_mars_walk_central', text: 'Avanzas por Marte hacia la Central Zombi...' },
      { dur: 2.8, scene: 'c2_mars_find_smg', text: '¡En el camino encuentras una AMETRALLADORA ESPACIAL!', sfx: 'medkit' }
    ],
    ch2_mars_explode: [
      { dur: 3.2, scene: 'c2_mars_boom', text: '¡Todo Marte explota en mil pedazos mientras escapas con tu OVNI!', sfx: 'boss' }
    ],
    ch2_enter_eez: [
      { dur: 2.8, scene: 'c2_eez_enter', text: '¡Defensas destruidas! Entras dentro de la Estación Espacial Zombi (EEZ).', sfx: 'reload' }
    ],
    ch2_find_energy: [
      { dur: 2.6, scene: 'c2_eez_fight_corridor', text: 'Acabas con un montón de zombis buscando la fuente de energía de la nave...', sfx: 'smg' },
      { dur: 2.8, scene: 'c2_eez_find_core', text: '¡Encuentras la sala de energía y un FRANCOTIRADOR LÁSER (30 balas)!', sfx: 'medkit' }
    ],
    ch2_eez_explode: [
      { dur: 3.4, scene: 'c2_eez_boom_fall', text: '¡La EEZ explota y cae al vacío mientras sales volando con tu OVNI!', sfx: 'boss' }
    ],
    ch2_land_zombie_planet: [
      { dur: 2.6, scene: 'c2_land_zplanet', text: 'Aterrizas en el Planeta Zombi...' },
      { dur: 2.8, scene: 'c2_hero_zplanet', text: 'Tú: Origen de los zombis, este es tu fin...', sfx: 'reload' }
    ],
    ch2_boss_intro: [
      { dur: 2.8, scene: 'c2_boss_face', text: 'Planetta zombi: ADIOZ HUMANO', sfx: 'boss' },
      { dur: 3.0, scene: 'c2_boss_face_angry', text: 'Planetta zombi: PROTOCOLO EZTERMINAR HUMANO', sfx: 'boss' }
    ],
    ch2_boss_phase2: [
      { dur: 2.6, scene: 'c2_boss_shake', text: '¡El Planetta Zombi se enfada y lo hace temblar todo!', sfx: 'boss' },
      { dur: 3.0, scene: 'c2_find_mirror', text: '¡Encuentras un ESPEJO REFLECTOR! Haz clic cuando la bala entre en el círculo.', sfx: 'medkit' }
    ],
    ch2_boss_phase3: [
      { dur: 3.0, scene: 'c2_ufo_to_head', text: '¡Sales con tu OVNI directo hacia la cabeza del Planetta Zombi!', sfx: 'reload' }
    ],
    ch2_enter_brain: [
      { dur: 2.6, scene: 'c2_enter_brain_walk', text: 'Entras dentro de la cabeza del Planetta Zombi...' },
      { dur: 2.8, scene: 'c2_find_space_smg', text: '¡Encuentras una METRALLETA ESPACIAL! ¡Destruye el Cerebro!', sfx: 'medkit' }
    ],
    ch2_ending: [
      { dur: 3.2, scene: 'c2_earth_restored', text: '¡El Planeta Zombi ha caído! La Tierra vuelve a ser como era...', sfx: 'medkit' },
      { dur: 3.4, scene: 'c2_ufo_home', text: 'Tú: Otra vez vencidos.', sfx: 'medkit' }
    ]
  };

  function drawBossFacePreview(ctx, W, H, time, angry) {
    window.Ch2Maps.drawMap(ctx, 'boss_space', W, H, time);
    const cx = W / 2;
    const cy = H / 2 - 4;
    const shakeX = angry ? Math.floor((Math.random() - 0.5) * 8) : 0;
    const shakeY = angry ? Math.floor((Math.random() - 0.5) * 6) : 0;
    const px = cx + shakeX;
    const py = cy + shakeY;

    ctx.fillStyle = angry ? 'rgba(255, 60, 60, 0.25)' : 'rgba(72, 255, 110, 0.22)';
    ctx.beginPath(); ctx.arc(px, py, 82, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#29a840';
    ctx.beginPath(); ctx.arc(px, py, 68, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1b7a2c';
    ctx.fillRect(px - 44, py - 38, 22, 16);
    ctx.fillRect(px + 22, py + 12, 20, 14);
    // 2 ojos rojos enormes
    ctx.fillStyle = '#ff293b';
    ctx.fillRect(px - 34, py - 18, 20, 16);
    ctx.fillRect(px + 14, py - 18, 20, 16);
    ctx.fillStyle = '#fff099';
    ctx.fillRect(px - 26, py - 12, 6, 6);
    ctx.fillRect(px + 22, py - 12, 6, 6);
    // Boca zombi
    ctx.fillStyle = '#14080e';
    ctx.fillRect(px - 30, py + 18, 60, 18);
    ctx.fillStyle = '#e8f5e9';
    for (let tx = -24; tx <= 18; tx += 14) {
      ctx.fillRect(px + tx, py + 18, 8, 7);
    }
  }

  function renderCh2Scene(ctx, W, H, scene, p, time, helpers) {
    const { drawHero, drawMiniZombie, drawSpaceBg, drawUfo } = helpers;

    switch (scene) {
      case 'c2_land_moon':
        window.Ch2Maps.drawMap(ctx, 'moon_surface', W, H, time);
        drawUfo(ctx, 130, 150 + Math.min(1, p * 1.4) * 32, time, p < 0.6);
        if (p > 0.55) drawHero(ctx, 175 + (p - 0.55) * 140, 198, 1, true, time);
        return true;

      case 'c2_grab_raygun':
        window.Ch2Maps.drawMap(ctx, 'moon_surface', W, H, time);
        drawHero(ctx, 190, 200, 1, false, time);
        ctx.fillStyle = 'rgba(74, 216, 255, 0.32)';
        ctx.fillRect(245, 144, 96, 46);
        ctx.fillStyle = '#4ad8ff';
        ctx.fillRect(262, 160, 48, 12);
        ctx.fillStyle = '#d4faff';
        ctx.fillRect(306, 162, 16, 8);
        ctx.fillStyle = '#2a3752';
        ctx.fillRect(266, 172, 12, 14);
        return true;

      case 'c2_moon_tnt_plant':
        window.Ch2Maps.drawMap(ctx, 'moon_central', W, H, time);
        drawHero(ctx, 150 + p * 75, 198, 1, true, time);
        // Barril gigante de dinamita rojo
        ctx.fillStyle = '#d92626';
        ctx.fillRect(Math.floor(172 + p * 75), 166, 22, 26);
        ctx.fillStyle = '#ffd93b';
        ctx.fillRect(Math.floor(176 + p * 75), 174, 14, 7);
        return true;

      case 'c2_moon_tnt_boom':
        window.Ch2Maps.drawMap(ctx, 'moon_central', W, H, time);
        // Explosión gigante detrás
        ctx.fillStyle = '#ff6a1a';
        ctx.beginPath(); ctx.arc(W / 2, 105, 34 + p * 78, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd93b';
        ctx.beginPath(); ctx.arc(W / 2, 105, 18 + p * 46, 0, Math.PI * 2); ctx.fill();
        // OVNI escapando hacia arriba
        drawUfo(ctx, 120 + p * 230, 185 - p * 125, time, true);
        return true;

      case 'c2_space_cannon':
        drawSpaceBg(ctx, W, H, time);
        drawUfo(ctx, 140 + p * 90, 142, time, true);
        // Lanzabalas flotando en el espacio
        ctx.fillStyle = 'rgba(255, 196, 46, 0.3)';
        ctx.fillRect(272, 114, 92, 48);
        ctx.fillStyle = '#5c6982';
        ctx.fillRect(284, 130, 52, 16);
        ctx.fillStyle = '#ffd93b';
        ctx.fillRect(336, 132, 16, 12);
        return true;

      case 'c2_mars_walk_central':
        window.Ch2Maps.drawMap(ctx, 'mars_central', W, H, time);
        // Central Zombi al fondo
        ctx.fillStyle = '#333d52';
        ctx.fillRect(W / 2 - 54, 64, 108, 56);
        ctx.fillStyle = '#39ff74';
        ctx.fillRect(W / 2 - 18, 86, 36, 34);
        drawHero(ctx, 70 + p * 140, 204, 1, true, time);
        return true;

      case 'c2_mars_find_smg':
        window.Ch2Maps.drawMap(ctx, 'mars_central', W, H, time);
        drawHero(ctx, 185, 204, 1, false, time);
        // Ametralladora espacial brillando en el suelo marciano
        ctx.fillStyle = 'rgba(74, 216, 255, 0.34)';
        ctx.fillRect(242, 146, 120, 48);
        ctx.fillStyle = '#252e42';
        ctx.fillRect(258, 162, 64, 16);
        ctx.fillStyle = '#4ad8ff';
        ctx.fillRect(266, 166, 46, 5);
        ctx.fillStyle = '#ff4de1';
        ctx.fillRect(286, 178, 12, 14);
        ctx.fillStyle = '#a8f4ff';
        ctx.fillRect(322, 166, 24, 7);
        return true;

      case 'c2_mars_boom':
        drawSpaceBg(ctx, W, H, time);
        // Marte explotando
        ctx.fillStyle = '#c7462c';
        ctx.beginPath(); ctx.arc(W / 2, 138, 62, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ff7b1c';
        ctx.beginPath(); ctx.arc(W / 2, 138, 25 + p * 95, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff49c';
        ctx.beginPath(); ctx.arc(W / 2, 138, 12 + p * 52, 0, Math.PI * 2); ctx.fill();
        drawUfo(ctx, 110 + p * 260, 175 - p * 110, time, true);
        return true;

      case 'c2_eez_enter':
        window.Ch2Maps.drawMap(ctx, 'eez_exterior', W, H, time, { eezSide: 2 });
        drawUfo(ctx, W / 2, 218 - p * 78, time, true);
        return true;

      case 'c2_eez_fight_corridor':
        window.Ch2Maps.drawMap(ctx, 'eez_interior_1', W, H, time);
        drawHero(ctx, 120 + p * 60, 198, 1, true, time);
        ctx.fillStyle = '#4ad8ff';
        ctx.fillRect(Math.floor(145 + p * 230), 172, 26, 4);
        for (let i = 0; i < 6; i++) {
          drawMiniZombie(ctx, 210 + i * 36, 196, time, i, p > 0.2 + i * 0.12);
        }
        return true;

      case 'c2_eez_find_core':
        window.Ch2Maps.drawMap(ctx, 'eez_core', W, H, time, { overheated: false });
        // Núcleo brillante al fondo
        ctx.fillStyle = 'rgba(57, 255, 116, 0.35)';
        ctx.beginPath(); ctx.arc(W / 2, 92, 34, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#39ff74';
        ctx.beginPath(); ctx.arc(W / 2, 92, 20, 0, Math.PI * 2); ctx.fill();
        drawHero(ctx, 155, 202, 1, false, time);
        // Francotirador láser brillando
        ctx.fillStyle = 'rgba(255, 65, 115, 0.32)';
        ctx.fillRect(230, 156, 118, 36);
        ctx.fillStyle = '#364154';
        ctx.fillRect(242, 170, 88, 9);
        ctx.fillStyle = '#ff3b6b';
        ctx.fillRect(272, 162, 26, 7);
        return true;

      case 'c2_eez_boom_fall':
        drawSpaceBg(ctx, W, H, time);
        // Estación explotando y cayendo al vacío
        const fallY = 78 + p * 150;
        ctx.fillStyle = '#333d52';
        ctx.fillRect(150, Math.floor(fallY), 180, 74);
        ctx.fillStyle = '#ff6a1a';
        ctx.beginPath(); ctx.arc(240, fallY + 34, 24 + p * 54, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffd93b';
        ctx.beginPath(); ctx.arc(210, fallY + 24, 14 + p * 26, 0, Math.PI * 2); ctx.fill();
        drawUfo(ctx, 80 + p * 290, 145 - p * 85, time, true);
        return true;

      case 'c2_land_zplanet':
        window.Ch2Maps.drawMap(ctx, 'zombie_planet', W, H, time);
        drawUfo(ctx, W / 2, 70 + p * 105, time, p < 0.85);
        return true;

      case 'c2_hero_zplanet':
        window.Ch2Maps.drawMap(ctx, 'zombie_planet', W, H, time);
        drawUfo(ctx, 130, 180, time, false);
        drawHero(ctx, 240, 198, 1, false, time);
        return true;

      case 'c2_boss_face':
        drawBossFacePreview(ctx, W, H, time, false);
        return true;

      case 'c2_boss_face_angry':
      case 'c2_boss_shake':
        drawBossFacePreview(ctx, W, H, time, true);
        return true;

      case 'c2_find_mirror':
        window.Ch2Maps.drawMap(ctx, 'zombie_planet', W, H, time);
        drawHero(ctx, 190, 200, 1, false, time);
        // Espejo reflector brillante
        ctx.fillStyle = 'rgba(130, 240, 255, 0.35)';
        ctx.fillRect(256, 136, 72, 68);
        ctx.fillStyle = '#b3f3ff';
        ctx.fillRect(272, 146, 40, 48);
        ctx.strokeStyle = '#ffd93b';
        ctx.lineWidth = 4;
        ctx.strokeRect(272, 146, 40, 48);
        return true;

      case 'c2_ufo_to_head':
        drawBossFacePreview(ctx, W, H, time, true);
        drawUfo(ctx, 70 + p * 165, 212 - p * 108, time, true);
        return true;

      case 'c2_enter_brain_walk':
        window.Ch2Maps.drawMap(ctx, 'boss_brain', W, H, time);
        // Cerebro gigante palpitando al fondo
        ctx.fillStyle = '#e85da4';
        ctx.beginPath(); ctx.arc(W / 2 - 18, 92, 26, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(W / 2 + 18, 92, 26, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b83779';
        ctx.fillRect(W / 2 - 30, 88, 60, 5);
        // Protagonista entrando
        drawHero(ctx, 90 + p * 120, 206, 1, true, time);
        return true;

      case 'c2_find_space_smg':
        window.Ch2Maps.drawMap(ctx, 'boss_brain', W, H, time);
        drawHero(ctx, 180, 206, 1, false, time);
        // Metralleta espacial brillando en neón cian/magenta
        ctx.fillStyle = 'rgba(74, 216, 255, 0.34)';
        ctx.fillRect(240, 144, 118, 48);
        ctx.fillStyle = '#252e42';
        ctx.fillRect(256, 160, 62, 16);
        ctx.fillStyle = '#4ad8ff';
        ctx.fillRect(264, 164, 44, 5);
        ctx.fillStyle = '#ff4de1';
        ctx.fillRect(284, 176, 12, 14);
        ctx.fillStyle = '#a8f4ff';
        ctx.fillRect(318, 164, 24, 7);
        return true;

      case 'c2_earth_restored':
        drawSpaceBg(ctx, W, H, time);
        // La Tierra vuelve a ser azul y verde normal!
        ctx.fillStyle = 'rgba(80, 180, 255, 0.24)';
        ctx.beginPath(); ctx.arc(W / 2, H / 2 - 6, 72, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#2478d6';
        ctx.beginPath(); ctx.arc(W / 2, H / 2 - 6, 58, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#39b856';
        ctx.fillRect(W / 2 - 36, H / 2 - 32, 24, 20);
        ctx.fillRect(W / 2 - 24, H / 2 - 12, 14, 24);
        ctx.fillRect(W / 2 + 8, H / 2 - 30, 28, 18);
        ctx.fillRect(W / 2 + 12, H / 2 - 10, 22, 24);
        return true;

      case 'c2_ufo_home':
        drawSpaceBg(ctx, W, H, time);
        // Tierra azul a la derecha
        ctx.fillStyle = '#2478d6';
        ctx.beginPath(); ctx.arc(364, 112, 42, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#39b856';
        ctx.fillRect(344, 96, 18, 16);
        ctx.fillRect(368, 108, 18, 16);
        // OVNI volviendo a casa
        drawUfo(ctx, 84 + p * 195, 174 - p * 54, time, true);
        return true;
    }
    return false;
  }

  if (window.Cutscenes && window.Cutscenes.register) {
    window.Cutscenes.register(CH2_SCRIPTS, renderCh2Scene);
  }
})();

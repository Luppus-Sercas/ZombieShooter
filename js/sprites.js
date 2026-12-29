/* =========================================================
   ZOMBIE SHOOTER — Motor de Sprites y Escenario Pixel Art
   ========================================================= */

window.Sprites = (function () {
  const HORIZON_Y = 108;

  // Estrellas fijas para el cielo nocturno
  const STARS = [];
  for (let i = 0; i < 42; i++) {
    STARS.push({
      x: (i * 73 + 19) % 476 + 2,
      y: (i * 37 + 11) % 86 + 4,
      twinkleOffset: i * 0.7,
      size: i % 5 === 0 ? 2 : 1
    });
  }

  // Farolas a ambos lados de la carretera (de lejos a cerca)
  const LAMP_DEPTHS = [0.16, 0.36, 0.62, 0.90];

  // Paletas por nivel de zombie (cada 2 oleadas sube de nivel)
  const ZOMBIE_TIERS = [
    // Nivel 1: Zombie clásico verde
    { skin: '#67b85c', skinDark: '#3f7d3a', shirt: '#4d5d7a', pants: '#2d3547', eye: '#ff3b47', glow: null },
    // Nivel 2: Zombie nocturno azulado más duro
    { skin: '#64a3a8', skinDark: '#3b6a70', shirt: '#6b4545', pants: '#2c2533', eye: '#ffd93b', glow: null },
    // Nivel 3: Mutante tóxico (traje amarillo)
    { skin: '#8fd14f', skinDark: '#4f8524', shirt: '#c7a228', pants: '#3e3b24', eye: '#ff5100', glow: '#9dff3b' },
    // Nivel 4: Zombie blindado carmesí
    { skin: '#a87d8a', skinDark: '#694350', shirt: '#8f2433', pants: '#242733', eye: '#ff2442', glow: '#ff425e' },
    // Nivel 5+: Ápice radiactivo morado/ácido
    { skin: '#9d66d6', skinDark: '#572d85', shirt: '#232838', pants: '#171a26', eye: '#39ff74', glow: '#b85cff' }
  ];

  function getTier(level) {
    const idx = Math.min(ZOMBIE_TIERS.length - 1, Math.max(0, level - 1));
    return ZOMBIE_TIERS[idx];
  }

  // Helper de perspectiva de la carretera
  function projectRoad(z, laneX, W, H) {
    // z en [0.02 .. 1.05]
    const clampedZ = Math.max(0.02, z);
    const persp = Math.pow(clampedZ, 1.48);
    const y = HORIZON_Y + persp * (H - HORIZON_Y - 8);
    const halfRoad = 28 + persp * (W * 0.48 - 28);
    const x = W / 2 + laneX * halfRoad;
    const scale = 0.16 + persp * 1.18;
    return { x, y, scale, halfRoad };
  }

  // Calcula el brillo parpadeante de cada farola
  function getLampBrightness(index, side, time) {
    const seed = index * 13.7 + (side < 0 ? 3.1 : 9.4);
    const baseWave = Math.sin(time * (2.6 + index * 0.5) + seed);
    const fastBuzz = Math.sin(time * (27 + index * 7) + seed * 2.3);
    const stutter = Math.sin(time * (6.3 + index * 1.9) + seed * 4.1);

    // Algunas farolas parpadean más dramáticamente que otras
    if ((index + (side > 0 ? 1 : 0)) % 2 === 0) {
      if (stutter > 0.72 && fastBuzz > 0.1) return 0.12;
      if (stutter > 0.55) return 0.45 + 0.3 * Math.max(0, fastBuzz);
      return 0.88 + 0.12 * baseWave;
    } else {
      if (stutter < -0.78 && fastBuzz < 0) return 0.08;
      if (stutter < -0.62) return 0.52;
      return 0.92 + 0.08 * baseWave;
    }
  }

  /* ---------- ESCENARIO: CARRETERA NOCTURNA CON FAROLAS ---------- */
  function drawNightHighway(ctx, W, H, time, brokenLamps) {
    // 1. Cielo nocturno en bandas pixel art
    const skyBands = ['#070a17', '#0a1024', '#0e1733', '#141f40', '#1a264a'];
    const bandH = Math.ceil(HORIZON_Y / skyBands.length);
    for (let i = 0; i < skyBands.length; i++) {
      ctx.fillStyle = skyBands[i];
      ctx.fillRect(0, i * bandH, W, bandH + 1);
    }

    // 2. Estrellas parpadeando
    for (let i = 0; i < STARS.length; i++) {
      const s = STARS[i];
      const alpha = 0.45 + 0.55 * Math.sin(time * 2.1 + s.twinkleOffset);
      ctx.fillStyle = `rgba(220, 232, 255, ${alpha.toFixed(2)})`;
      ctx.fillRect(s.x, s.y, s.size, s.size);
    }

    // 3. Luna pixel art
    const moonX = 376;
    const moonY = 34;
    ctx.fillStyle = 'rgba(220, 235, 190, 0.12)';
    ctx.fillRect(moonX - 18, moonY - 18, 36, 36);
    ctx.fillStyle = '#e8ecc8';
    ctx.fillRect(moonX - 10, moonY - 12, 20, 24);
    ctx.fillRect(moonX - 12, moonY - 10, 24, 20);
    // Cráteres
    ctx.fillStyle = '#c4c9a3';
    ctx.fillRect(moonX - 6, moonY - 5, 4, 4);
    ctx.fillRect(moonX + 3, moonY + 1, 5, 4);
    ctx.fillRect(moonX - 2, moonY + 6, 3, 3);

    // 4. Silueta de bosque/colinas al horizonte
    ctx.fillStyle = '#090e1c';
    for (let x = 0; x < W; x += 8) {
      const ridge = Math.floor(6 + Math.sin(x * 0.04) * 5 + Math.cos(x * 0.11) * 4);
      ctx.fillRect(x, HORIZON_Y - ridge, 8, ridge + 2);
    }

    // Resplandor tenue en el centro del horizonte
    ctx.fillStyle = 'rgba(42, 68, 92, 0.35)';
    ctx.fillRect(W / 2 - 48, HORIZON_Y - 8, 96, 10);

    // 5. Terreno a los lados de la carretera
    ctx.fillStyle = '#0c1218';
    ctx.fillRect(0, HORIZON_Y, W, H - HORIZON_Y);

    // Franjas de tierra/hierba oscura
    for (let y = HORIZON_Y; y < H; y += 6) {
      ctx.fillStyle = ((y - HORIZON_Y) / 6) % 2 === 0 ? '#0e161d' : '#0a1016';
      ctx.fillRect(0, y, W, 6);
    }

    // 6. Carretera de asfalto en perspectiva
    const topHalf = 28;
    const botHalf = W * 0.48;

    // Arcén / grava
    ctx.fillStyle = '#232834';
    ctx.beginPath();
    ctx.moveTo(W / 2 - topHalf - 4, HORIZON_Y);
    ctx.lineTo(W / 2 + topHalf + 4, HORIZON_Y);
    ctx.lineTo(W / 2 + botHalf + 24, H);
    ctx.lineTo(W / 2 - botHalf - 24, H);
    ctx.closePath();
    ctx.fill();

    // Asfalto principal
    ctx.fillStyle = '#181c26';
    ctx.beginPath();
    ctx.moveTo(W / 2 - topHalf, HORIZON_Y);
    ctx.lineTo(W / 2 + topHalf, HORIZON_Y);
    ctx.lineTo(W / 2 + botHalf, H);
    ctx.lineTo(W / 2 - botHalf, H);
    ctx.closePath();
    ctx.fill();

    // Textura pixelada sutil de asfalto en bandas
    for (let i = 0; i < 16; i++) {
      const z1 = i / 16;
      const z2 = (i + 1) / 16;
      const p1 = projectRoad(z1, 0, W, H);
      const p2 = projectRoad(z2, 0, W, H);
      if (i % 2 === 0) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.025)';
        ctx.fillRect(W / 2 - p2.halfRoad, Math.floor(p1.y), p2.halfRoad * 2, Math.max(1, Math.ceil(p2.y - p1.y)));
      }
    }

    // Líneas blancas laterales de la carretera
    ctx.strokeStyle = '#7b879e';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(W / 2 - topHalf + 2, HORIZON_Y);
    ctx.lineTo(W / 2 - botHalf + 12, H);
    ctx.moveTo(W / 2 + topHalf - 2, HORIZON_Y);
    ctx.lineTo(W / 2 + botHalf - 12, H);
    ctx.stroke();

    // Línea central discontinua amarilla
    for (let i = 0; i < 8; i++) {
      const zStart = 0.06 + i * 0.125;
      const zEnd = zStart + 0.062;
      const p1 = projectRoad(zStart, 0, W, H);
      const p2 = projectRoad(zEnd, 0, W, H);
      const w1 = Math.max(1, Math.floor(p1.scale * 2.5));
      const w2 = Math.max(2, Math.floor(p2.scale * 3.5));
      ctx.fillStyle = '#c49b2d';
      ctx.beginPath();
      ctx.moveTo(W / 2 - w1, p1.y);
      ctx.lineTo(W / 2 + w1, p1.y);
      ctx.lineTo(W / 2 + w2, p2.y);
      ctx.lineTo(W / 2 - w2, p2.y);
      ctx.closePath();
      ctx.fill();
    }

    // 7. Farolas a ambos lados (de lejos a cerca) con parpadeo y conos de luz
    for (let i = 0; i < LAMP_DEPTHS.length; i++) {
      const z = LAMP_DEPTHS[i];
      for (const side of [-1, 1]) {
        const lampId = `${i}_${side}`;
        const isBroken = !!(brokenLamps && brokenLamps[lampId]);
        const brightness = isBroken ? 0 : getLampBrightness(i, side, time);
        drawStreetLamp(ctx, W, H, z, side, brightness, isBroken);
      }
    }
  }

  function getLampHitboxes(W, H) {
    const list = [];
    for (let i = 0; i < LAMP_DEPTHS.length; i++) {
      const z = LAMP_DEPTHS[i];
      for (const side of [-1, 1]) {
        const base = projectRoad(z, side * 1.14, W, H);
        const poleH = Math.max(14, Math.floor(94 * base.scale));
        const armLen = Math.max(6, Math.floor(24 * base.scale));
        const px = Math.floor(base.x);
        const py = Math.floor(base.y);
        const topY = py - poleH;
        const headX = px - side * armLen;
        const pad = Math.max(7, Math.floor(11 * base.scale));
        list.push({
          id: `${i}_${side}`,
          x: headX,
          y: topY + 2,
          rect: { x: headX - pad, y: topY - pad * 0.6, w: pad * 2, h: pad * 1.6 }
        });
      }
    }
    return list;
  }

  function drawStreetLamp(ctx, W, H, z, side, brightness, isBroken) {
    const base = projectRoad(z, side * 1.14, W, H);
    const poleH = Math.max(14, Math.floor(94 * base.scale));
    const poleW = Math.max(2, Math.floor(4 * base.scale));
    const armLen = Math.max(6, Math.floor(24 * base.scale));
    const px = Math.floor(base.x);
    const py = Math.floor(base.y);
    const topY = py - poleH;
    const headX = px - side * armLen;

    // Cono de luz sobre el asfalto (si la farola está encendida)
    if (brightness > 0.14) {
      const poolW = Math.floor(46 * base.scale);
      const poolH = Math.floor(14 * base.scale);
      const poolX = Math.floor(headX);

      // Haz de luz triangular suave
      ctx.fillStyle = `rgba(255, 224, 130, ${(0.10 * brightness).toFixed(3)})`;
      ctx.beginPath();
      ctx.moveTo(headX - 2, topY + 3);
      ctx.lineTo(headX + 2, topY + 3);
      ctx.lineTo(poolX + poolW, py + 2);
      ctx.lineTo(poolX - poolW, py + 2);
      ctx.closePath();
      ctx.fill();

      // Charco de luz en la carretera
      ctx.fillStyle = `rgba(255, 232, 150, ${(0.18 * brightness).toFixed(3)})`;
      ctx.fillRect(poolX - poolW, py - Math.floor(poolH / 2), poolW * 2, poolH);
    }

    // Poste metálico
    ctx.fillStyle = '#2b3345';
    ctx.fillRect(px - Math.floor(poleW / 2), topY, poleW, poleH);
    ctx.fillStyle = '#404c66';
    ctx.fillRect(px - Math.floor(poleW / 2), topY, Math.max(1, Math.floor(poleW / 2)), poleH);

    // Brazo superior hacia la carretera
    const armStart = Math.min(px, headX);
    ctx.fillStyle = '#333d52';
    ctx.fillRect(armStart, topY, Math.abs(headX - px) + 1, Math.max(2, Math.floor(3 * base.scale)));

    // Carcasa de la lámpara
    const lampW = Math.max(4, Math.floor(9 * base.scale));
    const lampH = Math.max(2, Math.floor(4 * base.scale));
    ctx.fillStyle = '#1d2433';
    ctx.fillRect(headX - Math.floor(lampW / 2), topY, lampW, lampH);

    // Bombilla brillante + halo (si está rota, queda apagada y oscura)
    if (isBroken) {
      ctx.fillStyle = '#0e1118';
      ctx.fillRect(headX - Math.floor(lampW * 0.35), topY + lampH - 1, Math.max(2, Math.floor(lampW * 0.7)), Math.max(1, Math.floor(2 * base.scale)));
    } else if (brightness > 0.14) {
      const halo = Math.max(4, Math.floor(14 * base.scale));
      ctx.fillStyle = `rgba(255, 215, 100, ${(0.28 * brightness).toFixed(3)})`;
      ctx.fillRect(headX - halo, topY - Math.floor(halo * 0.4), halo * 2, Math.floor(halo * 1.4));

      ctx.fillStyle = `rgba(255, 248, 196, ${Math.min(1, brightness + 0.1).toFixed(2)})`;
      ctx.fillRect(headX - Math.floor(lampW * 0.4), topY + lampH - 1, Math.max(2, Math.floor(lampW * 0.8)), Math.max(2, Math.floor(3 * base.scale)));
    } else {
      ctx.fillStyle = '#3d392e';
      ctx.fillRect(headX - Math.floor(lampW * 0.35), topY + lampH - 1, Math.max(2, Math.floor(lampW * 0.7)), Math.max(1, Math.floor(2 * base.scale)));
    }
  }

  /* ---------- ZOMBIE PIXEL ART ---------- */
  function drawZombie(ctx, z, time) {
    const tier = getTier(z.level);
    const s = z.scale;
    const cx = z.x;
    const footY = z.y;
    const step = Math.sin(time * (5.5 + z.speed * 10) + z.animSeed);
    const bob = Math.abs(step) * 3 * s;
    const sway = step * 2.5 * s;

    // Unidad continua (sin saltos bruscos) que se redondea solo al pintar cada bloque
    const u = 2.4 * s;
    const hitFlash = z.hitFlashTimer > 0;
    const rect = (x, y, w, h) => {
      ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h)));
    };

    // Sombra bajo los pies
    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    rect(cx - u * 5, footY - u, u * 10, u * 2);

    // Piernas (animación de caminar)
    const leftLegOff = step > 0 ? -u : 0;
    const rightLegOff = step <= 0 ? -u : 0;
    ctx.fillStyle = hitFlash ? '#ffffff' : tier.pants;
    rect(cx - u * 3 + sway, footY - u * 7 + leftLegOff, u * 2, u * 7);
    rect(cx + u * 1 + sway, footY - u * 7 + rightLegOff, u * 2, u * 7);

    // Torso
    const torsoW = u * 8;
    const torsoH = u * 8;
    const torsoX = cx - torsoW / 2 + sway;
    const torsoY = footY - u * 15 - bob;
    ctx.fillStyle = hitFlash ? '#ffffff' : tier.shirt;
    rect(torsoX, torsoY, torsoW, torsoH);

    // Detalle de costillas / rasgadura en la camisa
    if (!hitFlash) {
      ctx.fillStyle = tier.skinDark;
      rect(torsoX + u * 2, torsoY + u * 2, u * 4, u * 2);
      // Si es nivel 4+, hombreras de armadura
      if (z.level >= 4) {
        ctx.fillStyle = '#c2cadb';
        rect(torsoX - u, torsoY, u * 2, u * 2);
        rect(torsoX + torsoW - u, torsoY, u * 2, u * 2);
      }
    }

    // Brazos extendidos hacia adelante
    const armWave = Math.cos(time * 5 + z.animSeed) * u * 0.7;
    ctx.fillStyle = hitFlash ? '#ffffff' : tier.skin;
    rect(torsoX - u * 2, torsoY + u + armWave, u * 2, u * 5);
    rect(torsoX + torsoW, torsoY + u - armWave, u * 2, u * 5);
    // Manos oscuras
    if (!hitFlash) {
      ctx.fillStyle = tier.skinDark;
      rect(torsoX - u * 2, torsoY + u * 5 + armWave, u * 2, u * 2);
      rect(torsoX + torsoW, torsoY + u * 5 - armWave, u * 2, u * 2);
    }

    // Cabeza (zona de HEADSHOT bien diferenciada)
    const headW = u * 6;
    const headH = u * 6;
    const headX = cx - headW / 2 + sway;
    const headY = torsoY - headH - u * 0.4;

    // Aura sutil para zombies nivel 3+
    if (tier.glow && !hitFlash) {
      ctx.fillStyle = tier.glow + '33';
      rect(headX - u, headY - u, headW + u * 2, headH + u * 2);
    }

    ctx.fillStyle = hitFlash ? '#ffffff' : tier.skin;
    rect(headX, headY, headW, headH);

    if (!hitFlash) {
      // Sombra lateral de la cabeza
      ctx.fillStyle = tier.skinDark;
      rect(headX, headY, u, headH);
      // Ojos brillantes
      ctx.fillStyle = tier.eye;
      rect(headX + u * 1, headY + u * 2, u, u);
      rect(headX + u * 4, headY + u * 2, u, u);
      // Boca abierta
      ctx.fillStyle = '#240b10';
      rect(headX + u * 2, headY + u * 4, u * 2, u);
    }

    // Guardar hitboxes exactos en coordenadas de canvas (ligeramente generosos para que se sienta genial apuntar)
    const pad = Math.max(2, u * 0.7);
    z.headRect = {
      x: headX - pad,
      y: headY - pad,
      w: headW + pad * 2,
      h: headH + pad * 1.5
    };
    z.bodyRect = {
      x: torsoX - u * 2 - pad * 0.5,
      y: torsoY,
      w: torsoW + u * 4 + pad,
      h: footY - torsoY
    };

    // Barra de vida y etiqueta de nivel encima de la cabeza
    if (z.hp < z.maxHp || z.level >= 2) {
      const barW = Math.max(18, Math.round(u * 8));
      const barH = Math.max(3, Math.round(u * 1.1));
      const barX = Math.round(cx - barW / 2 + sway);
      const barY = Math.round(headY - barH - 4);
      ctx.fillStyle = '#090d16';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
      const ratio = Math.max(0, z.hp / z.maxHp);
      ctx.fillStyle = ratio > 0.45 ? '#39e56a' : '#ff3b4a';
      ctx.fillRect(barX, barY, Math.ceil(barW * ratio), barH);
    }
  }

  /* ---------- ZOMBIE EN NAVE OVNI (MAPAS CAPÍTULO 2 EN NORMAL/INFINITO) ---------- */
  function drawUfoZombie(ctx, z, time) {
    const tier = getTier(z.level);
    const s = Math.max(0.42, z.scale * 0.92);
    const cx = Math.floor(z.x + Math.sin(time * 2.6 + z.animSeed) * 10 * s);
    const cy = Math.floor(z.y - 22 * s + Math.cos(time * 3.1 + z.animSeed) * 4);
    const hitFlash = z.hitFlashTimer > 0;

    const w = Math.max(16, Math.round(44 * s));
    const h = Math.max(6, Math.round(12 * s));
    const domeW = Math.max(10, Math.round(24 * s));
    const domeH = Math.max(8, Math.round(14 * s));

    // Cúpula de cristal con cabeza de zombi dentro (zona de HEADSHOT)
    ctx.fillStyle = hitFlash ? '#ffffff' : '#5ee6ff';
    ctx.fillRect(cx - Math.floor(domeW / 2), cy - domeH, domeW, domeH);
    if (!hitFlash) {
      ctx.fillStyle = tier.skin;
      ctx.fillRect(cx - Math.floor(domeW * 0.32), cy - Math.floor(domeH * 0.8), Math.max(4, Math.floor(domeW * 0.64)), Math.max(4, Math.floor(domeH * 0.72)));
      ctx.fillStyle = tier.eye;
      const es = Math.max(1, Math.floor(2 * s));
      ctx.fillRect(cx - Math.floor(domeW * 0.18), cy - Math.floor(domeH * 0.52), es, es);
      ctx.fillRect(cx + Math.floor(domeW * 0.08), cy - Math.floor(domeH * 0.52), es, es);
    }

    // Platillo metálico del OVNI
    ctx.fillStyle = hitFlash ? '#ffffff' : (z.level >= 4 ? '#8a2be2' : '#6f7e9c');
    ctx.fillRect(cx - Math.floor(w / 2), cy - Math.floor(h / 2), w, h);
    if (!hitFlash) {
      ctx.fillStyle = z.level >= 4 ? '#ffd93b' : '#39ff74';
      const ls = Math.max(2, Math.floor(4 * s));
      ctx.fillRect(cx - Math.floor(w * 0.36), cy, ls, Math.max(2, Math.floor(3 * s)));
      ctx.fillRect(cx - Math.floor(ls / 2), cy, ls, Math.max(2, Math.floor(3 * s)));
      ctx.fillRect(cx + Math.floor(w * 0.28), cy, ls, Math.max(2, Math.floor(3 * s)));
    }

    // Hitboxes (cúpula/cabeza = headshot 2x, platillo = cuerpo)
    const pad = Math.max(3, Math.round(4 * s));
    z.headRect = { x: cx - Math.floor(domeW / 2) - pad, y: cy - domeH - pad, w: domeW + pad * 2, h: domeH + pad };
    z.bodyRect = { x: cx - Math.floor(w / 2) - pad, y: cy - Math.floor(h / 2), w: w + pad * 2, h: h + pad * 2 };

    // Barra de vida
    if (z.hp < z.maxHp || z.level >= 2) {
      const barW = Math.max(18, Math.round(32 * s));
      const barX = cx - Math.floor(barW / 2);
      const barY = cy - domeH - 7;
      ctx.fillStyle = '#090d16';
      ctx.fillRect(barX - 1, barY - 1, barW + 2, 5);
      const ratio = Math.max(0, z.hp / z.maxHp);
      ctx.fillStyle = ratio > 0.45 ? '#39e56a' : '#ff3b4a';
      ctx.fillRect(barX, barY, Math.ceil(barW * ratio), 3);
    }
  }

  /* ---------- BOSS PLANETTA ZOMBI (MAPAS CAPÍTULO 2 EN MODO NORMAL) ---------- */
  function drawPlanettaBoss(ctx, boss, time) {
    const cx = Math.floor(boss.x);
    const cy = Math.floor(boss.y - 46 + Math.sin(time * 2.6) * 4);
    const hitFlash = boss.hitFlashTimer > 0;
    const isCasting = boss.castAnimTimer > 0;

    // Aura verde-roja pulsante
    ctx.fillStyle = isCasting ? 'rgba(255, 55, 70, 0.28)' : 'rgba(72, 255, 110, 0.20)';
    ctx.beginPath(); ctx.arc(cx, cy, 76, 0, Math.PI * 2); ctx.fill();

    // Esfera del Planetta Zombi
    ctx.fillStyle = hitFlash ? '#ffffff' : '#29a840';
    ctx.beginPath(); ctx.arc(cx, cy, 62, 0, Math.PI * 2); ctx.fill();

    if (!hitFlash) {
      ctx.fillStyle = '#1b7a2c';
      ctx.fillRect(cx - 42, cy - 34, 20, 14);
      ctx.fillRect(cx + 20, cy + 12, 18, 12);
      // 2 Ojos rojos brillantes (zona de DOBLE DAÑO)
      ctx.fillStyle = '#ff293b';
      ctx.fillRect(cx - 32, cy - 16, 20, 15);
      ctx.fillRect(cx + 12, cy - 16, 20, 15);
      ctx.fillStyle = '#fff099';
      ctx.fillRect(cx - 24, cy - 10, 6, 5);
      ctx.fillRect(cx + 20, cy - 10, 6, 5);
      // Boca zombi con dientes
      ctx.fillStyle = '#14080e';
      ctx.fillRect(cx - 28, cy + 16, 56, 16);
      ctx.fillStyle = '#e8f5e9';
      for (let tx = -22; tx <= 18; tx += 14) {
        ctx.fillRect(cx + tx, cy + 16, 8, 6);
      }
    }

    // Ojos rojos = headRect (2x daño), resto del planeta = bodyRect
    boss.headRect = { x: cx - 36, y: cy - 20, w: 72, h: 24 };
    boss.bodyRect = { x: cx - 60, y: cy - 60, w: 120, h: 120 };
  }

  /* ---------- BOSS FINAL PIXEL ART ---------- */
  function drawBoss(ctx, boss, time) {
    const cx = Math.floor(boss.x);
    const baseY = Math.floor(boss.y);
    const breathe = Math.floor(Math.sin(time * 3.2) * 3);
    const hitFlash = boss.hitFlashTimer > 0;
    const isCasting = boss.castAnimTimer > 0;
    const isSteel = boss.isStoryBoss && boss.steelPhase;
    const isBurningSteel = isSteel && boss.turrets && boss.turrets.some((t) => t.active);

    // Aura oscura pulsante detrás del Boss
    const auraR = 48 + Math.floor(Math.sin(time * 5) * 5);
    ctx.fillStyle = isBurningSteel
      ? 'rgba(255, 95, 25, 0.34)'
      : (isSteel ? 'rgba(180, 210, 240, 0.24)' : (isCasting ? 'rgba(195, 65, 255, 0.28)' : 'rgba(110, 28, 165, 0.18)'));
    ctx.fillRect(cx - auraR, baseY - 102 + breathe, auraR * 2, 96);

    // Sombra gigante en la carretera
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.fillRect(cx - 42, baseY - 4, 84, 10);

    // Piernas robustas
    ctx.fillStyle = hitFlash ? '#fff' : (isSteel ? '#626d7d' : '#261838');
    ctx.fillRect(cx - 26, baseY - 30, 18, 30);
    ctx.fillRect(cx + 8, baseY - 30, 18, 30);

    // Torso colosal blindado
    const torsoX = cx - 34;
    const torsoY = baseY - 76 + breathe;
    ctx.fillStyle = hitFlash ? '#fff' : (isBurningSteel ? '#c96238' : (isSteel ? '#8e9bad' : '#3a2257'));
    ctx.fillRect(torsoX, torsoY, 68, 48);

    if (!hitFlash) {
      // Reflejo metálico si está en fase de acero
      if (isSteel) {
        ctx.fillStyle = isBurningSteel ? '#ff9d42' : '#d2deed';
        ctx.fillRect(torsoX + 4, torsoY + 4, 10, 40);
      }
      // Costillas / núcleo tóxico en el pecho
      ctx.fillStyle = '#1b0f29';
      ctx.fillRect(cx - 16, torsoY + 10, 32, 26);
      ctx.fillStyle = isBurningSteel ? '#ff511c' : (isCasting ? '#ff5ef7' : '#39ff74');
      ctx.fillRect(cx - 10, torsoY + 14, 20, 16);
      ctx.fillStyle = '#d4ffde';
      ctx.fillRect(cx - 4, torsoY + 18, 8, 8);
      // Hombreras con pinchos
      ctx.fillStyle = isSteel ? '#b3c0d1' : '#5c3c82';
      ctx.fillRect(torsoX - 10, torsoY - 4, 18, 16);
      ctx.fillRect(torsoX + 60, torsoY - 4, 18, 16);
    }

    // Brazos (se levantan cuando invoca zombies o lanza bola tóxica)
    ctx.fillStyle = hitFlash ? '#fff' : (isSteel ? '#7f8c9e' : '#6c439e');
    if (isCasting) {
      ctx.fillRect(torsoX - 18, torsoY - 26, 14, 38);
      ctx.fillRect(torsoX + 72, torsoY - 26, 14, 38);
      // Energía en las manos
      ctx.fillStyle = '#5eff7e';
      ctx.fillRect(torsoX - 20, torsoY - 34, 18, 10);
      ctx.fillRect(torsoX + 70, torsoY - 34, 18, 10);
    } else {
      ctx.fillRect(torsoX - 16, torsoY + 10, 14, 36);
      ctx.fillRect(torsoX + 70, torsoY + 10, 14, 36);
    }

    // Cabeza con cuernos (punto débil: DOBLE DAÑO)
    const headX = cx - 18;
    const headY = torsoY - 30;
    const headW = 36;
    const headH = 30;

    ctx.fillStyle = hitFlash ? '#fff' : (isBurningSteel ? '#d96e3b' : (isSteel ? '#a6b3c4' : '#7b4fb0'));
    ctx.fillRect(headX, headY, headW, headH);

    if (!hitFlash) {
      // Cuernos pixel art
      ctx.fillStyle = '#d4c8e8';
      ctx.fillRect(headX - 6, headY - 8, 8, 12);
      ctx.fillRect(headX + headW - 2, headY - 8, 8, 12);
      // Ojos brillantes verdes/rojos
      ctx.fillStyle = isCasting ? '#ff3b5c' : '#39ff74';
      ctx.fillRect(headX + 6, headY + 9, 8, 6);
      ctx.fillRect(headX + 22, headY + 9, 8, 6);
      // Mandíbula
      ctx.fillStyle = '#180b24';
      ctx.fillRect(headX + 8, headY + 20, 20, 7);
      ctx.fillStyle = '#e8e2f0';
      ctx.fillRect(headX + 10, headY + 20, 3, 4);
      ctx.fillRect(headX + 16, headY + 20, 3, 4);
      ctx.fillRect(headX + 22, headY + 20, 3, 4);
    }

    boss.headRect = { x: headX - 4, y: headY - 6, w: headW + 8, h: headH + 6 };
    boss.bodyRect = { x: torsoX - 14, y: torsoY, w: 96, h: baseY - torsoY };

    // Elementos exclusivos del Boss del Modo Historia (escudo fase 1, estrellas de mareo, cuerda+roca, torretas fase 3)
    if (boss.isStoryBoss) {
      if (boss.protectedPhase1) {
        // Escudo brillante indicando que tus balas no le hacen daño en Fase 1
        ctx.strokeStyle = 'rgba(90, 215, 255, 0.55)';
        ctx.lineWidth = 2;
        ctx.strokeRect(torsoX - 16, headY - 10, 100, baseY - headY + 12);
      }
      if (boss.stunned) {
        // Estrellas amarillas girando sobre su cabeza (MAREADO 2s)
        for (let i = 0; i < 3; i++) {
          const ang = time * 5.2 + (i * Math.PI * 2) / 3;
          const sx = Math.floor(cx + Math.cos(ang) * 24);
          const sy = Math.floor(headY - 10 + Math.sin(ang) * 6);
          ctx.fillStyle = '#ffd93b';
          ctx.fillRect(sx - 2, sy - 2, 5, 5);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx - 1, sy - 1, 2, 2);
        }
      }

      // Fase 3 (Acero): dibujar las 2 torretas lanzallamas en los bordes izquierdo y derecho
      if (boss.steelPhase && boss.turrets) {
        for (let i = 0; i < boss.turrets.length; i++) {
          drawBossTurret(ctx, boss.turrets[i], cx, torsoY + 22, time);
        }
      }

      // Cuerda y roca colgando encima del Boss
      if (boss.rockState === 'hanging') {
        const ropeTop = 10;
        const rockTop = Math.floor(boss.rockY);
        const sway = Math.floor(Math.sin(time * 3.5) * 2);
        const rx = cx + sway;

        // Cuerda vertical (se vuelve roja/parpadea al recibir impactos)
        ctx.fillStyle = boss.ropeHitFlash > 0 ? '#ffffff' : (boss.ropeHp <= 3 ? '#ff5b69' : '#d6a45a');
        ctx.fillRect(rx - 3, ropeTop, 6, rockTop - ropeTop);
        ctx.fillStyle = '#8c5e28';
        ctx.fillRect(rx - 1, ropeTop, 2, rockTop - ropeTop);

        // Indicador claro de la cuerda para disparar 10 veces
        ctx.textAlign = 'left';
        ctx.font = 'bold 7px "Press Start 2P", monospace';
        ctx.fillStyle = '#000000';
        ctx.fillText(`CUERDA ${boss.ropeHp}/${boss.ropeMaxHp}`, rx + 13, ropeTop + 17);
        ctx.fillStyle = '#ffd93b';
        ctx.fillText(`CUERDA ${boss.ropeHp}/${boss.ropeMaxHp}`, rx + 12, ropeTop + 16);

        // Hitbox generoso de la cuerda
        boss.ropeRect = {
          x: rx - 16,
          y: ropeTop,
          w: 32,
          h: Math.max(24, rockTop - ropeTop + 6)
        };

        // Roca gigante atada a la cuerda
        drawHangingRock(ctx, rx, rockTop);
      } else if (boss.rockState === 'falling') {
        drawHangingRock(ctx, cx, Math.floor(boss.rockY));
      }
    }
  }

  function drawBossTurret(ctx, t, targetX, targetY, time) {
    const tx = Math.floor(t.x);
    const ty = Math.floor(t.y);
    const dir = -t.side; // apunta hacia el centro (Boss)
    const flash = t.hitFlash > 0;

    // Base metálica en el borde
    ctx.fillStyle = flash ? '#ffffff' : '#2c3547';
    ctx.fillRect(tx - 16, ty - 14, 32, 34);
    ctx.fillStyle = flash ? '#ffffff' : (t.active ? '#ff6a1a' : '#586785');
    ctx.fillRect(tx - 12, ty - 10, 24, 18);

    // Cañón lanzallamas apuntando al Boss
    const barrelX = dir > 0 ? tx + 8 : tx - 26;
    ctx.fillStyle = flash ? '#ffffff' : '#1b202e';
    ctx.fillRect(barrelX, ty - 6, 18, 10);
    ctx.fillStyle = t.active ? '#ff9d1c' : '#4ad8ff';
    ctx.fillRect(dir > 0 ? barrelX + 14 : barrelX, ty - 4, 4, 6);

    // Chorro continuo de fuego directo al Boss cuando la torreta está activa
    if (t.active) {
      const startX = dir > 0 ? barrelX + 18 : barrelX;
      const startY = ty - 1;
      const colors = ['#fff59d', '#ffb82e', '#ff621a', '#e02819'];
      for (let i = 1; i <= 14; i++) {
        const p = i / 14;
        const jx = Math.sin(time * 28 + i * 2.1 + t.side) * 6;
        const jy = Math.cos(time * 24 + i * 2.6) * 8;
        const fx = Math.floor(startX + (targetX - startX) * p + jx);
        const fy = Math.floor(startY + (targetY - startY) * p + jy);
        const sz = Math.floor(7 + p * 16);
        ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor(p * colors.length))];
        ctx.fillRect(fx - Math.floor(sz / 2), fy - Math.floor(sz / 2), sz, sz);
      }
      ctx.textAlign = 'center';
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.fillStyle = '#ff9d1c';
      ctx.fillText('🔥 ACTIVA', tx, ty - 20);
    } else {
      // Contador de disparos necesarios (0/20 -> 20/20)
      ctx.textAlign = 'center';
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.fillStyle = '#000000';
      ctx.fillText(`${t.hits}/${t.maxHits}`, tx + 1, ty - 19);
      ctx.fillStyle = '#ffd93b';
      ctx.fillText(`${t.hits}/${t.maxHits}`, tx, ty - 20);
    }
  }

  function drawHangingRock(ctx, cx, topY) {
    ctx.fillStyle = '#4c5261';
    ctx.fillRect(cx - 22, topY + 4, 44, 22);
    ctx.fillRect(cx - 16, topY, 32, 30);
    ctx.fillStyle = '#6c7487';
    ctx.fillRect(cx - 14, topY + 3, 18, 10);
    ctx.fillStyle = '#2d313d';
    ctx.fillRect(cx + 2, topY + 14, 16, 10);
    // Nudo de cuerda alrededor de la roca
    ctx.fillStyle = '#c49247';
    ctx.fillRect(cx - 6, topY - 2, 12, 4);
  }

  /* ---------- BOLA TÓXICA DEL BOSS ---------- */
  function drawToxicOrb(ctx, orb, time) {
    const r = Math.max(4, Math.floor(orb.radius));
    const x = Math.floor(orb.x);
    const y = Math.floor(orb.y);
    const pulse = Math.floor(Math.sin(time * 16 + orb.seed) * 2);

    ctx.fillStyle = 'rgba(85, 255, 95, 0.28)';
    ctx.fillRect(x - r - 4 - pulse, y - r - 4 - pulse, (r + 4 + pulse) * 2, (r + 4 + pulse) * 2);
    ctx.fillStyle = '#29cc4a';
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
    ctx.fillStyle = '#a8ff61';
    ctx.fillRect(x - Math.floor(r * 0.6), y - Math.floor(r * 0.6), Math.max(2, Math.floor(r * 1.2)), Math.max(2, Math.floor(r * 1.2)));
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(x - 2, y - 2, 3, 3);
  }

  /* ---------- BOTIQUÍN PIXEL ART ---------- */
  function drawMedkit(ctx, m, time) {
    const s = m.scale;
    const w = Math.max(12, Math.floor(20 * s));
    const h = Math.max(10, Math.floor(16 * s));
    const bob = Math.floor(Math.sin(time * 6 + m.seed) * 2);
    const x = Math.floor(m.x - w / 2);
    const y = Math.floor(m.y - h + bob);

    // Resplandor verde/blanco para que destaque en la carretera
    ctx.fillStyle = 'rgba(72, 240, 120, 0.25)';
    ctx.fillRect(x - 3, y - 3, w + 6, h + 6);

    // Caja blanca con borde
    ctx.fillStyle = '#1b2233';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.fillStyle = '#f2f6ff';
    ctx.fillRect(x, y, w, h);

    // Asa superior
    ctx.fillStyle = '#9aa7bd';
    ctx.fillRect(x + Math.floor(w * 0.3), y - 3, Math.floor(w * 0.4), 3);

    // Cruz roja
    ctx.fillStyle = '#e82e3d';
    const cw = Math.max(3, Math.floor(w * 0.24));
    const ch = Math.max(3, Math.floor(h * 0.66));
    ctx.fillRect(x + Math.floor((w - cw) / 2), y + Math.floor((h - ch) / 2), cw, ch);
    ctx.fillRect(x + Math.floor((w - ch) / 2), y + Math.floor((h - cw) / 2), ch, cw);

    m.hitRect = { x: x - 6, y: y - 6, w: w + 12, h: h + 12 };
  }

  /* ---------- ARMA EN PRIMERA PERSONA (PARTE CENTRAL INFERIOR) ---------- */
  function drawFirstPersonWeapon(ctx, W, H, weaponId, recoil, reloadProgress, muzzleFlash, aimX, time) {
    // Leve desplazamiento horizontal siguiendo el ratón + respiración
    const swayX = Math.floor(((aimX / W) - 0.5) * 26);
    const breatheY = Math.floor(Math.sin(time * 3.2) * 1.5);
    const kickY = Math.floor(recoil * 16);
    // Animación de recarga (el arma baja y vuelve a subir)
    const reloadOffset = reloadProgress > 0 ? Math.floor(Math.sin(reloadProgress * Math.PI) * 44) : 0;

    const cx = Math.floor(W / 2) + swayX;
    const baseY = H + breatheY + kickY + reloadOffset;

    // Fogonazo de disparo (el lanzallamas y las armas espaciales dibujan su propio efecto)
    if (muzzleFlash > 0 && reloadProgress === 0 && weaponId !== 'flamethrower' && weaponId !== 'alien_ray' && weaponId !== 'ship_gun' && weaponId !== 'ship_cannon' && weaponId !== 'space_smg') {
      const fy = weaponId === 'shotgun' ? baseY - 76 : (weaponId === 'smg' ? baseY - 74 : baseY - 70);
      const fw = weaponId === 'shotgun' ? 38 : 26;
      ctx.fillStyle = 'rgba(255, 190, 40, 0.35)';
      ctx.fillRect(cx - fw, fy - fw, fw * 2, fw * 2);
      ctx.fillStyle = '#ff9d1c';
      ctx.fillRect(cx - Math.floor(fw * 0.7), fy - Math.floor(fw * 0.6), Math.floor(fw * 1.4), Math.floor(fw * 1.2));
      ctx.fillStyle = '#fff6b0';
      ctx.fillRect(cx - Math.floor(fw * 0.35), fy - Math.floor(fw * 0.35), Math.floor(fw * 0.7), Math.floor(fw * 0.7));
    }

    if (weaponId === 'pistol') {
      // Mano y guante
      ctx.fillStyle = '#2a3040';
      ctx.fillRect(cx - 18, baseY - 26, 36, 30);
      ctx.fillStyle = '#d49c79';
      ctx.fillRect(cx - 12, baseY - 32, 24, 10);

      // Corredera / cañón de la pistola pixel art
      ctx.fillStyle = '#1d222e';
      ctx.fillRect(cx - 12, baseY - 66, 24, 42);
      ctx.fillStyle = '#4e5970';
      ctx.fillRect(cx - 10, baseY - 64, 20, 34);
      ctx.fillStyle = '#7c8aa6';
      ctx.fillRect(cx - 8, baseY - 64, 6, 32);
      // Mira trasera y delantera
      ctx.fillStyle = '#11151f';
      ctx.fillRect(cx - 6, baseY - 68, 3, 4);
      ctx.fillRect(cx + 3, baseY - 68, 3, 4);
      ctx.fillStyle = '#39ff74';
      ctx.fillRect(cx - 1, baseY - 66, 2, 2);
      // Boca del cañón
      ctx.fillStyle = '#090b10';
      ctx.fillRect(cx - 4, baseY - 62, 8, 6);
    } else if (weaponId === 'shotgun') {
      // Doble cañón / escopeta pesada
      ctx.fillStyle = '#5c361e'; // culata de madera
      ctx.fillRect(cx - 22, baseY - 26, 44, 30);
      ctx.fillStyle = '#7d4a2a';
      ctx.fillRect(cx - 18, baseY - 24, 16, 26);

      // Guardamanos
      ctx.fillStyle = '#242a38';
      ctx.fillRect(cx - 18, baseY - 50, 36, 26);
      // Doble cañón metálico
      ctx.fillStyle = '#3c4559';
      ctx.fillRect(cx - 16, baseY - 76, 14, 34);
      ctx.fillRect(cx + 2, baseY - 76, 14, 34);
      ctx.fillStyle = '#7988a6';
      ctx.fillRect(cx - 14, baseY - 74, 4, 30);
      ctx.fillRect(cx + 4, baseY - 74, 4, 30);
      // Bocas
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(cx - 13, baseY - 74, 8, 5);
      ctx.fillRect(cx + 5, baseY - 74, 8, 5);
      // Mira
      ctx.fillStyle = '#ff5151';
      ctx.fillRect(cx - 1, baseY - 78, 2, 4);
    } else if (weaponId === 'smg') {
      // Metralleta (SMG) táctica
      ctx.fillStyle = '#1f2636';
      ctx.fillRect(cx - 20, baseY - 28, 40, 32);
      // Cuerpo cuadrado táctico
      ctx.fillStyle = '#2c364a';
      ctx.fillRect(cx - 15, baseY - 62, 30, 38);
      ctx.fillStyle = '#536280';
      ctx.fillRect(cx - 13, baseY - 60, 8, 34);
      // Cargador lateral
      ctx.fillStyle = '#1a202e';
      ctx.fillRect(cx + 15, baseY - 46, 18, 10);
      // Cañón largo con silenciador/freno
      ctx.fillStyle = '#384359';
      ctx.fillRect(cx - 6, baseY - 78, 12, 20);
      ctx.fillStyle = '#11151f';
      ctx.fillRect(cx - 3, baseY - 78, 6, 4);
      // Punto de mira holográfico verde
      ctx.fillStyle = '#121824';
      ctx.fillRect(cx - 7, baseY - 64, 14, 8);
      ctx.fillStyle = '#39ff74';
      ctx.fillRect(cx - 1, baseY - 61, 2, 2);
    }

    if (weaponId === 'flamethrower') {
      // Cuerpo industrial del Lanzallamas (naranja/negro con depósito presurizado)
      ctx.fillStyle = '#1e222e';
      ctx.fillRect(cx - 24, baseY - 30, 48, 34);
      // Depósito lateral de combustible naranja
      ctx.fillStyle = '#d95716';
      ctx.fillRect(cx - 26, baseY - 56, 14, 34);
      ctx.fillStyle = '#ff922e';
      ctx.fillRect(cx - 24, baseY - 54, 5, 28);
      // Cuerpo principal y boquilla ancha
      ctx.fillStyle = '#363f52';
      ctx.fillRect(cx - 12, baseY - 66, 28, 42);
      ctx.fillStyle = '#5a6680';
      ctx.fillRect(cx - 10, baseY - 64, 8, 36);
      // Cañón térmico con ventilación
      ctx.fillStyle = '#222836';
      ctx.fillRect(cx - 8, baseY - 82, 18, 20);
      ctx.fillStyle = '#ff6b1a';
      ctx.fillRect(cx - 5, baseY - 78, 12, 3);
      ctx.fillRect(cx - 5, baseY - 72, 12, 3);
      // Llama piloto azul parpadeante en la punta
      const pilotFlicker = Math.sin(time * 28) > 0 ? 4 : 6;
      ctx.fillStyle = '#4ad8ff';
      ctx.fillRect(cx + 10, baseY - 82 - pilotFlicker, 4, pilotFlicker + 2);
      ctx.fillStyle = '#e0faff';
      ctx.fillRect(cx + 11, baseY - 80, 2, 3);
    }

    if (weaponId === 'sniper') {
      // Francotirador táctico con mirilla telescópica
      ctx.fillStyle = '#243026';
      ctx.fillRect(cx - 18, baseY - 28, 36, 32);
      // Cuerpo del rifle
      ctx.fillStyle = '#252d3b';
      ctx.fillRect(cx - 10, baseY - 64, 20, 40);
      ctx.fillStyle = '#4c5970';
      ctx.fillRect(cx - 8, baseY - 62, 6, 34);
      // Cañón largo y fino
      ctx.fillStyle = '#364154';
      ctx.fillRect(cx - 4, baseY - 92, 8, 32);
      ctx.fillStyle = '#121620';
      ctx.fillRect(cx - 2, baseY - 94, 4, 4);
      // Mira telescópica encima
      ctx.fillStyle = '#141924';
      ctx.fillRect(cx - 7, baseY - 76, 14, 24);
      ctx.fillStyle = '#4ad8ff';
      ctx.fillRect(cx - 5, baseY - 74, 10, 4);
      // Cerrojo lateral
      ctx.fillStyle = '#aeb9cf';
      ctx.fillRect(cx + 10, baseY - 46, 10, 4);
    }

    if (weaponId === 'alien_ray' || weaponId === 'ship_gun') {
      const isAlien = weaponId === 'alien_ray';
      const glowColor = isAlien ? '#4ad8ff' : '#39ff74';
      const glowBright = isAlien ? '#d6fbff' : '#d6ffe2';
      const bodyMain = isAlien ? '#5b6b8a' : '#4a5468';
      const bodyDark = isAlien ? '#2a344a' : '#252c3b';
      const ringMetal = isAlien ? '#b8c8e8' : '#a8bdad';
      const pulse = Math.sin(time * 12) > 0 ? 1 : 0;

      // Fogonazo de rayo de energía en la punta
      if (muzzleFlash > 0 && reloadProgress === 0) {
        const tipY = baseY - 88;
        ctx.fillStyle = isAlien ? 'rgba(74, 216, 255, 0.38)' : 'rgba(57, 255, 116, 0.38)';
        ctx.beginPath(); ctx.arc(cx, tipY, 24, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = glowColor;
        ctx.beginPath(); ctx.arc(cx, tipY, 13, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = glowBright;
        ctx.beginPath(); ctx.arc(cx, tipY, 6, 0, Math.PI * 2); ctx.fill();
      }

      // Base / empuñadura o montura de la nave
      ctx.fillStyle = bodyDark;
      ctx.fillRect(cx - 18, baseY - 28, 36, 32);
      ctx.fillStyle = bodyMain;
      ctx.fillRect(cx - 14, baseY - 42, 28, 22);
      // Núcleo de energía trasero con aleta retro
      ctx.fillStyle = glowColor;
      ctx.fillRect(cx - 8, baseY - 38, 16, 10);
      ctx.fillStyle = glowBright;
      ctx.fillRect(cx - 4, baseY - 36, 8, 5);

      // Cañón central estrecho sci-fi
      ctx.fillStyle = bodyDark;
      ctx.fillRect(cx - 6, baseY - 82, 12, 42);
      ctx.fillStyle = bodyMain;
      ctx.fillRect(cx - 4, baseY - 80, 8, 38);

      // 3 ANILLOS CARACTERÍSTICOS DE PISTOLA DE RAYOS (de abajo a arriba, más finos hacia la punta)
      const rings = [
        { y: baseY - 50, w: 30, h: 6 },
        { y: baseY - 62, w: 24, h: 5 },
        { y: baseY - 73, w: 18, h: 4 }
      ];
      for (let i = 0; i < rings.length; i++) {
        const rg = rings[i];
        // Halo brillante entre los anillos
        ctx.fillStyle = glowColor;
        ctx.fillRect(cx - Math.floor(rg.w / 2) - 1, rg.y - 1, rg.w + 2, rg.h + 2);
        // Aro metálico pixel art
        ctx.fillStyle = ringMetal;
        ctx.fillRect(cx - Math.floor(rg.w / 2), rg.y, rg.w, rg.h);
        // Brillo superior del anillo
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(cx - Math.floor(rg.w / 2) + 2, rg.y, Math.floor(rg.w * 0.4), 2);
      }

      // Antena / esfera emisora luminosa en la punta del cañón
      ctx.fillStyle = glowColor;
      ctx.fillRect(cx - 5 - pulse, baseY - 88 - pulse, 10 + pulse * 2, 8 + pulse * 2);
      ctx.fillStyle = glowBright;
      ctx.fillRect(cx - 3, baseY - 86, 6, 4);
    }

    if (weaponId === 'ship_cannon') {
      // LANZABALAS DE LA NAVE: cañón espacial doble pesado con energía dorada
      if (muzzleFlash > 0 && reloadProgress === 0) {
        const fy = baseY - 84;
        ctx.fillStyle = 'rgba(255, 195, 40, 0.4)';
        ctx.fillRect(cx - 32, fy - 24, 64, 34);
        ctx.fillStyle = '#ff8c1a';
        ctx.fillRect(cx - 22, fy - 16, 16, 20);
        ctx.fillRect(cx + 6, fy - 16, 16, 20);
        ctx.fillStyle = '#fff5a8';
        ctx.fillRect(cx - 18, fy - 12, 8, 10);
        ctx.fillRect(cx + 10, fy - 12, 8, 10);
      }

      // Base blindada de la nave
      ctx.fillStyle = '#202636';
      ctx.fillRect(cx - 28, baseY - 30, 56, 34);
      ctx.fillStyle = '#3c4761';
      ctx.fillRect(cx - 24, baseY - 50, 48, 26);

      // Bandas de peligro amarillo-negro y núcleo dorado central
      ctx.fillStyle = '#f5b935';
      ctx.fillRect(cx - 22, baseY - 46, 8, 16);
      ctx.fillRect(cx + 14, baseY - 46, 8, 16);
      ctx.fillStyle = '#181c26';
      ctx.fillRect(cx - 10, baseY - 46, 20, 16);
      ctx.fillStyle = Math.sin(time * 14) > 0 ? '#ffe066' : '#f5a623';
      ctx.fillRect(cx - 6, baseY - 42, 12, 8);

      // Doble cañón espacial pesado con anillos reforzados
      ctx.fillStyle = '#2c3447';
      ctx.fillRect(cx - 20, baseY - 82, 14, 38);
      ctx.fillRect(cx + 6, baseY - 82, 14, 38);
      ctx.fillStyle = '#6c7c9e';
      ctx.fillRect(cx - 18, baseY - 80, 5, 34);
      ctx.fillRect(cx + 8, baseY - 80, 5, 34);

      // Anillos dorados de refuerzo en ambos cañones
      ctx.fillStyle = '#ffd93b';
      ctx.fillRect(cx - 22, baseY - 64, 18, 4);
      ctx.fillRect(cx + 4, baseY - 64, 18, 4);
      ctx.fillRect(cx - 22, baseY - 76, 18, 4);
      ctx.fillRect(cx + 4, baseY - 76, 18, 4);

      // Bocas oscuras de disparo
      ctx.fillStyle = '#0a0d14';
      ctx.fillRect(cx - 17, baseY - 82, 8, 5);
      ctx.fillRect(cx + 9, baseY - 82, 8, 5);
    }

    if (weaponId === 'space_smg') {
      // METRALLETA ESPACIAL: cuerpo táctico futurista con bobinas cian/magenta
      if (muzzleFlash > 0 && reloadProgress === 0) {
        const fy = baseY - 86;
        ctx.fillStyle = 'rgba(74, 216, 255, 0.42)';
        ctx.fillRect(cx - 22, fy - 20, 44, 28);
        ctx.fillStyle = '#ff4de1';
        ctx.fillRect(cx - 12, fy - 12, 24, 16);
        ctx.fillStyle = '#e0fbff';
        ctx.fillRect(cx - 6, fy - 8, 12, 8);
      }

      // Empuñadura y cuerpo principal espacial
      ctx.fillStyle = '#1b2233';
      ctx.fillRect(cx - 20, baseY - 28, 40, 32);
      ctx.fillStyle = '#2d3952';
      ctx.fillRect(cx - 16, baseY - 64, 32, 40);
      ctx.fillStyle = '#566a8f';
      ctx.fillRect(cx - 14, baseY - 62, 8, 36);

      // Cargador lateral de energía magenta
      ctx.fillStyle = '#1a1426';
      ctx.fillRect(cx + 16, baseY - 48, 20, 12);
      ctx.fillStyle = Math.sin(time * 16) > 0 ? '#ff4de1' : '#b832a8';
      ctx.fillRect(cx + 18, baseY - 45, 16, 6);

      // Raíles de plasma cian en el cañón
      ctx.fillStyle = '#232c40';
      ctx.fillRect(cx - 7, baseY - 84, 14, 24);
      ctx.fillStyle = '#4ad8ff';
      ctx.fillRect(cx - 9, baseY - 76, 3, 14);
      ctx.fillRect(cx + 6, baseY - 76, 3, 14);
      ctx.fillStyle = '#d4faff';
      ctx.fillRect(cx - 3, baseY - 84, 6, 4);

      // Mira holográfica neón
      ctx.fillStyle = '#101521';
      ctx.fillRect(cx - 9, baseY - 68, 18, 9);
      ctx.fillStyle = '#4ad8ff';
      ctx.fillRect(cx - 5, baseY - 65, 10, 3);
      ctx.fillStyle = '#ff4de1';
      ctx.fillRect(cx - 1, baseY - 65, 2, 3);
    }
  }

  /* ---------- MIRILLA TELESCÓPICA DEL FRANCOTIRADOR ---------- */
  function drawSniperScope(ctx, W, H, boltCooldown, boltDuration) {
    const cx = W / 2;
    const cy = H / 2;
    const r = 104;

    // Oscurecer todo lo que queda fuera de la lente circular
    ctx.save();
    ctx.fillStyle = 'rgba(3, 6, 12, 0.94)';
    ctx.beginPath();
    ctx.rect(0, 0, W, H);
    ctx.arc(cx, cy, r, 0, Math.PI * 2, true);
    ctx.fill('evenodd');

    // Tinte verdoso/azulado sutil de lente óptica
    ctx.fillStyle = 'rgba(40, 120, 90, 0.08)';
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Borde metálico de la mirilla
    ctx.strokeStyle = '#1e2838';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Retícula fina de francotirador (mil-dot)
    ctx.fillStyle = 'rgba(20, 20, 20, 0.85)';
    ctx.fillRect(cx - r, cy, r * 2, 1);
    ctx.fillRect(cx, cy - r, 1, r * 2);

    // Marcas mil-dot
    for (let d = 18; d < r - 10; d += 18) {
      ctx.fillRect(cx - d, cy - 3, 1, 7);
      ctx.fillRect(cx + d, cy - 3, 1, 7);
      ctx.fillRect(cx - 3, cy - d, 7, 1);
      ctx.fillRect(cx - 3, cy + d, 7, 1);
    }

    // Punto central rojo (o amarillo si está recargando cerrojo)
    ctx.fillStyle = boltCooldown > 0 ? '#f5b935' : '#ff3344';
    ctx.fillRect(cx - 1, cy - 1, 3, 3);

    // Barra de cerrojo (3s) dentro de la mirilla si acaba de disparar
    if (boltCooldown > 0) {
      const pct = 1 - boltCooldown / boltDuration;
      ctx.fillStyle = 'rgba(0,0,0,0.75)';
      ctx.fillRect(cx - 46, cy + 56, 92, 10);
      ctx.fillStyle = '#f5b935';
      ctx.fillRect(cx - 44, cy + 58, Math.floor(88 * pct), 6);
      ctx.textAlign = 'center';
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.fillStyle = '#ffd93b';
      ctx.fillText(`RECARGANDO ${boltCooldown.toFixed(1)}s`, cx, cy + 52);
    }
    ctx.restore();
  }

  /* ---------- CHORRO Y ÁREA DE FUEGO DEL LANZALLAMAS ---------- */
  function drawFlameStream(ctx, W, H, aimX, aimY, radius, time) {
    const swayX = Math.floor(((aimX / W) - 0.5) * 26);
    const startX = Math.floor(W / 2) + swayX;
    const startY = H - 78;

    // Halo de fuego en el área de efecto alrededor de la mira
    const pulse = Math.sin(time * 24) * 4;
    const rOuter = Math.floor(radius + pulse);
    const rMid = Math.floor(radius * 0.65 + pulse * 0.6);
    const rInner = Math.floor(radius * 0.35);

    ctx.fillStyle = 'rgba(255, 70, 15, 0.22)';
    ctx.beginPath();
    ctx.arc(aimX, aimY, rOuter, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 155, 30, 0.28)';
    ctx.beginPath();
    ctx.arc(aimX, aimY, rMid, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(255, 240, 120, 0.30)';
    ctx.beginPath();
    ctx.arc(aimX, aimY, rInner, 0, Math.PI * 2);
    ctx.fill();

    // Bloques pixelados de llamas viajando desde la boquilla hasta el objetivo
    const colors = ['#fff49c', '#ffb82e', '#ff621a', '#d9261c'];
    const steps = 14;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const jitter = (1 - Math.abs(t - 0.6)) * 18;
      const jx = Math.sin(time * 31 + i * 2.7) * jitter * t;
      const jy = Math.cos(time * 27 + i * 3.1) * jitter * t;
      const fx = Math.floor(startX + (aimX - startX) * t + jx);
      const fy = Math.floor(startY + (aimY - startY) * t + jy);
      const sz = Math.max(4, Math.floor(6 + t * 24));
      ctx.fillStyle = colors[Math.min(colors.length - 1, Math.floor(t * colors.length))];
      ctx.fillRect(fx - Math.floor(sz / 2), fy - Math.floor(sz / 2), sz, sz);
    }
  }

  /* ---------- MIRA RETRO PIXEL ART ---------- */
  function drawCrosshair(ctx, x, y, hitMarkerTimer, isHeadshotMarker, isReloading) {
    const cx = Math.floor(x);
    const cy = Math.floor(y);
    const color = isReloading ? '#f5b935' : '#39ff74';

    ctx.fillStyle = '#000000';
    ctx.fillRect(cx - 9, cy - 1, 6, 3);
    ctx.fillRect(cx + 4, cy - 1, 6, 3);
    ctx.fillRect(cx - 1, cy - 9, 3, 6);
    ctx.fillRect(cx - 1, cy + 4, 3, 6);

    ctx.fillStyle = color;
    ctx.fillRect(cx - 8, cy, 4, 1);
    ctx.fillRect(cx + 5, cy, 4, 1);
    ctx.fillRect(cx, cy - 8, 1, 4);
    ctx.fillRect(cx, cy + 5, 1, 4);
    ctx.fillRect(cx, cy, 1, 1);

    // X de impacto / headshot
    if (hitMarkerTimer > 0) {
      ctx.fillStyle = isHeadshotMarker ? '#ffdf3b' : '#ff3b4a';
      const d = 5;
      for (let i = 2; i <= d; i++) {
        ctx.fillRect(cx - i, cy - i, 2, 2);
        ctx.fillRect(cx + i - 1, cy - i, 2, 2);
        ctx.fillRect(cx - i, cy + i - 1, 2, 2);
        ctx.fillRect(cx + i - 1, cy + i - 1, 2, 2);
      }
    }
  }

  /* ---------- LOGO PIXEL ART DEL MENÚ PRINCIPAL ---------- */
  function drawMenuLogo(canvas) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, W, H);

    // Marco oscuro pixelado
    ctx.fillStyle = '#090d18';
    ctx.fillRect(4, 4, W - 8, H - 8);
    ctx.strokeStyle = '#39e56a';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // Líneas de carretera decorativas de fondo
    ctx.fillStyle = '#121a2e';
    ctx.fillRect(10, 10, W - 20, H - 20);
    ctx.fillStyle = '#1b2640';
    for (let x = 16; x < W - 20; x += 28) {
      ctx.fillRect(x, H / 2 - 2, 14, 4);
    }

    // Calavera pixel art a la izquierda y derecha
    drawMiniSkull(ctx, 22, 34);
    drawMiniSkull(ctx, W - 46, 34);

    // Texto ZOMBIE en verde radiactivo con sombra dura
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 30px "Press Start 2P", monospace';
    ctx.fillStyle = '#0a2912';
    ctx.fillText('ZOMBIE', W / 2 + 3, 39 + 3);
    ctx.fillStyle = '#39e56a';
    ctx.fillText('ZOMBIE', W / 2, 39);

    // Gotas de baba verde cayendo de "ZOMBIE"
    ctx.fillStyle = '#39e56a';
    const drips = [108, 146, 198, 254, 272];
    for (let i = 0; i < drips.length; i++) {
      const h = 6 + (i % 3) * 4;
      ctx.fillRect(drips[i], 52, 4, h);
      ctx.fillRect(drips[i] + 1, 52 + h, 2, 3);
    }

    // Texto SHOOTER en amarillo/rojo arcade
    ctx.font = 'bold 24px "Press Start 2P", monospace';
    ctx.fillStyle = '#3b090e';
    ctx.fillText('SHOOTER', W / 2 + 3, 76 + 3);
    ctx.fillStyle = '#ff4252';
    ctx.fillText('SHOOTER', W / 2, 76);

    // Destellos / agujeros de bala
    ctx.fillStyle = '#ffd93b';
    ctx.fillRect(68, 20, 4, 4);
    ctx.fillRect(306, 78, 4, 4);
  }

  function drawMiniSkull(ctx, x, y) {
    ctx.fillStyle = '#d8e3f8';
    ctx.fillRect(x + 4, y, 16, 14);
    ctx.fillRect(x + 2, y + 4, 20, 10);
    ctx.fillRect(x + 6, y + 14, 12, 6);
    // Ojos rojos
    ctx.fillStyle = '#e82e3d';
    ctx.fillRect(x + 5, y + 6, 4, 4);
    ctx.fillRect(x + 15, y + 6, 4, 4);
    // Dientes
    ctx.fillStyle = '#090d18';
    ctx.fillRect(x + 8, y + 16, 2, 4);
    ctx.fillRect(x + 12, y + 16, 2, 4);
    ctx.fillRect(x + 16, y + 16, 2, 4);
  }

  return {
    HORIZON_Y,
    projectRoad,
    drawNightHighway,
    getLampHitboxes,
    drawZombie,
    drawUfoZombie,
    drawBoss,
    drawPlanettaBoss,
    drawToxicOrb,
    drawMedkit,
    drawFirstPersonWeapon,
    drawFlameStream,
    drawSniperScope,
    drawCrosshair,
    drawMenuLogo
  };
})();

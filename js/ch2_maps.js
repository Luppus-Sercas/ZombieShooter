/* =========================================================
   ZOMBIE SHOOTER — Capítulo 2: Mapas Espaciales Pixel Art
   ========================================================= */

window.Ch2Maps = (function () {
  function drawStars(ctx, W, H, time, count, seedMul) {
    const sm = seedMul || 1;
    for (let i = 0; i < count; i++) {
      const x = ((i * 97 * sm + 19) % (W - 4)) + 2;
      const y = ((i * 53 * sm + 11) % (H - 4)) + 2;
      const a = 0.35 + 0.6 * Math.sin(time * 2.2 + i * 0.9);
      ctx.fillStyle = `rgba(225, 238, 255, ${a.toFixed(2)})`;
      const sz = i % 7 === 0 ? 2 : 1;
      ctx.fillRect(x, y, sz, sz);
    }
  }

  function drawPlanet(ctx, cx, cy, r, baseColor, shadeColor, spotColor) {
    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Sombra lateral
    ctx.fillStyle = shadeColor;
    ctx.beginPath();
    ctx.arc(cx + r * 0.28, cy + r * 0.12, r * 0.88, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = baseColor;
    ctx.beginPath();
    ctx.arc(cx - r * 0.08, cy - r * 0.05, r * 0.82, 0, Math.PI * 2);
    ctx.fill();

    if (spotColor) {
      ctx.fillStyle = spotColor;
      ctx.fillRect(Math.floor(cx - r * 0.45), Math.floor(cy - r * 0.3), Math.max(4, Math.floor(r * 0.28)), Math.max(4, Math.floor(r * 0.22)));
      ctx.fillRect(Math.floor(cx + r * 0.12), Math.floor(cy + r * 0.08), Math.max(4, Math.floor(r * 0.26)), Math.max(4, Math.floor(r * 0.22)));
      ctx.fillRect(Math.floor(cx - r * 0.15), Math.floor(cy + r * 0.32), Math.max(3, Math.floor(r * 0.2)), Math.max(3, Math.floor(r * 0.16)));
    }
  }

  function drawMarsPlanet(ctx, cx, cy, r) {
    // Atmósfera rojiza polvorienta
    ctx.fillStyle = 'rgba(235, 100, 55, 0.16)';
    ctx.beginPath();
    ctx.arc(cx, cy, r + Math.max(4, r * 0.14), 0, Math.PI * 2);
    ctx.fill();

    // Esfera principal roja terracota
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#cc4a2b';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Bandas de polvo desértico horizontales
    ctx.fillStyle = '#e0683c';
    ctx.fillRect(cx - r, cy - r * 0.45, r * 2, r * 0.24);
    ctx.fillRect(cx - r, cy + r * 0.22, r * 2, r * 0.2);

    // Zonas volcánicas oscuras y gran cañón ecuatorial (Valles Marineris)
    ctx.fillStyle = '#8a2614';
    ctx.fillRect(cx - r * 0.65, cy - r * 0.08, r * 1.15, Math.max(3, r * 0.13));
    ctx.fillRect(cx - r * 0.25, cy + r * 0.05, r * 0.65, Math.max(2, r * 0.09));
    ctx.fillRect(cx + r * 0.22, cy - r * 0.55, r * 0.42, r * 0.24);

    // Casquetes polares helados (arriba y abajo)
    ctx.fillStyle = '#f2e8df';
    ctx.fillRect(cx - r * 0.42, cy - r, r * 0.84, Math.max(3, r * 0.18));
    ctx.fillRect(cx - r * 0.34, cy + r * 0.84, r * 0.68, Math.max(2, r * 0.18));

    // Sombra creciente a la derecha
    ctx.fillStyle = 'rgba(35, 8, 6, 0.36)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.45, cy + r * 0.08, r * 0.95, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawZombiePlanetGlow(ctx, cx, cy, r, time) {
    const pulse = Math.sin(time * 3.2) * 3;

    // Aura radiactiva verde-ácida
    ctx.fillStyle = 'rgba(72, 255, 110, 0.15)';
    ctx.beginPath();
    ctx.arc(cx, cy, r + 14 + pulse, 0, Math.PI * 2);
    ctx.fill();

    // Parte trasera del anillo alienígena de gas tóxico y asteroides
    ctx.save();
    ctx.strokeStyle = 'rgba(130, 255, 95, 0.48)';
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.75, r * 0.36, -0.24, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Esfera del Planeta Zombi con grietas de ácido neón y manchas moradas orgánicas
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#1f8a34';
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);

    // Continentes / placas orgánicas moradas oscuras
    ctx.fillStyle = '#3a1b4d';
    ctx.fillRect(cx - r * 0.68, cy - r * 0.46, r * 0.56, r * 0.36);
    ctx.fillRect(cx + r * 0.12, cy - r * 0.24, r * 0.58, r * 0.42);
    ctx.fillRect(cx - r * 0.36, cy + r * 0.24, r * 0.62, r * 0.34);

    // Grietas luminosas de energía zombi verde neón cruzando la superficie
    ctx.fillStyle = '#8cff66';
    ctx.fillRect(cx - r * 0.55, cy - r * 0.12, r * 0.9, Math.max(2, r * 0.08));
    ctx.fillRect(cx - r * 0.1, cy - r * 0.62, Math.max(2, r * 0.08), r * 1.15);
    ctx.fillRect(cx + r * 0.2, cy + r * 0.16, r * 0.45, Math.max(2, r * 0.07));

    // Pequeños cráteres ácidos brillantes
    ctx.fillStyle = '#d4ff9e';
    ctx.fillRect(cx - r * 0.4, cy + r * 0.32, Math.max(3, r * 0.12), Math.max(3, r * 0.12));
    ctx.fillRect(cx + r * 0.28, cy - r * 0.44, Math.max(3, r * 0.12), Math.max(3, r * 0.12));

    // Sombra lateral
    ctx.fillStyle = 'rgba(8, 22, 12, 0.38)';
    ctx.beginPath();
    ctx.arc(cx + r * 0.48, cy + r * 0.15, r * 0.92, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Parte delantera del anillo tóxico pasando por delante del planeta
    ctx.save();
    ctx.strokeStyle = 'rgba(150, 255, 115, 0.65)';
    ctx.lineWidth = Math.max(3, r * 0.14);
    ctx.beginPath();
    ctx.ellipse(cx, cy, r * 1.75, r * 0.36, -0.24, 0, Math.PI);
    ctx.stroke();
    ctx.restore();
  }

  function drawMoonSurface(ctx, W, H, time, showCentral) {
    ctx.fillStyle = '#040712';
    ctx.fillRect(0, 0, W, 112);
    drawStars(ctx, W, 110, time, 46, 1);

    // Marte rojo al fondo en el cielo lunar
    drawMarsPlanet(ctx, 372, 42, 20);

    // Suelo gris lunar con cráteres
    ctx.fillStyle = '#5e6473';
    ctx.fillRect(0, 110, W, H - 110);
    ctx.fillStyle = '#4c5261';
    for (let y = 116; y < H; y += 16) {
      ctx.fillRect(0, y, W, 6);
    }
    // Cráteres en el suelo
    const craters = [[78, 152, 34, 12], [358, 178, 42, 14], [148, 224, 38, 12], [312, 134, 24, 8]];
    for (const [cx, cy, cw, ch] of craters) {
      ctx.fillStyle = '#383d4a';
      ctx.fillRect(cx, cy, cw, ch);
      ctx.fillStyle = '#757d8f';
      ctx.fillRect(cx + 2, cy + ch - 2, cw - 4, 2);
    }

    // Central Zombi en la oleada 4
    if (showCentral) {
      ctx.fillStyle = '#252c3b';
      ctx.fillRect(W / 2 - 74, 48, 148, 66);
      ctx.fillStyle = '#384359';
      ctx.fillRect(W / 2 - 66, 54, 132, 54);
      // Puerta central verde brillante por donde salen los zombis
      ctx.fillStyle = '#111622';
      ctx.fillRect(W / 2 - 24, 72, 48, 42);
      ctx.fillStyle = Math.sin(time * 8) > 0 ? '#39ff74' : '#1ea846';
      ctx.fillRect(W / 2 - 54, 62, 18, 8);
      ctx.fillRect(W / 2 + 36, 62, 18, 8);
      ctx.fillStyle = '#161b26';
      ctx.fillRect(W / 2 - 42, 36, 84, 14);
      ctx.fillStyle = '#39ff74';
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('CENTRAL ZOMBI', W / 2, 46);
    }
  }

  function drawMarsSurface(ctx, W, H, time) {
    // Cielo rojizo marciano
    const bands = ['#1c0909', '#33110e', '#4d1a13', '#692417'];
    const bh = Math.ceil(112 / bands.length);
    for (let i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      ctx.fillRect(0, i * bh, W, bh + 1);
    }
    drawStars(ctx, W, 62, time, 20, 3);
    // Montañas rojas al horizonte
    ctx.fillStyle = '#521c12';
    for (let x = 0; x < W; x += 22) {
      const mh = 10 + ((x * 7) % 18);
      ctx.fillRect(x, 112 - mh, 24, mh);
    }
    // Suelo de arena roja marciana
    ctx.fillStyle = '#8c3723';
    ctx.fillRect(0, 112, W, H - 112);
    ctx.fillStyle = '#732b1a';
    for (let y = 122; y < H; y += 18) {
      ctx.fillRect(0, y, W, 7);
    }
    // Rocas marcianas
    ctx.fillStyle = '#591e12';
    ctx.fillRect(40, 170, 26, 14);
    ctx.fillRect(410, 154, 30, 16);
  }

  function drawEEZExterior(ctx, W, H, time, side) {
    ctx.fillStyle = '#04060f';
    ctx.fillRect(0, 0, W, H);
    drawStars(ctx, W, H, time, 44, 2 + side);

    // Casco metálico gigante de la Estación Espacial Zombi (EEZ)
    ctx.fillStyle = '#252c3b';
    ctx.fillRect(28, 30, W - 56, H - 56);
    ctx.fillStyle = '#333d52';
    ctx.fillRect(36, 38, W - 72, H - 72);

    // Paneles y remaches industriales
    ctx.strokeStyle = '#1b202e';
    ctx.lineWidth = 2;
    for (let x = 80; x < W - 40; x += 64) {
      ctx.beginPath(); ctx.moveTo(x, 38); ctx.lineTo(x, H - 34); ctx.stroke();
    }
    for (let y = 84; y < H - 40; y += 54) {
      ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(W - 36, y); ctx.stroke();
    }

    // Luces verdes tóxicas de la estación
    const blink = Math.sin(time * 6) > 0;
    ctx.fillStyle = blink ? '#39ff74' : '#1d6e35';
    ctx.fillRect(46, 44, 14, 5);
    ctx.fillRect(W - 60, 44, 14, 5);

    // En la cara de ATRÁS (side === 2): puerta grande de entrada decorativa en el centro
    if (side === 2) {
      ctx.fillStyle = '#181e2b';
      ctx.fillRect(W / 2 - 42, 82, 84, 118);
      ctx.strokeStyle = '#687796';
      ctx.lineWidth = 4;
      ctx.strokeRect(W / 2 - 42, 82, 84, 118);
      ctx.fillStyle = '#263042';
      ctx.fillRect(W / 2 - 36, 88, 34, 106);
      ctx.fillRect(W / 2 + 2, 88, 34, 106);
      ctx.fillStyle = '#39ff74';
      ctx.font = 'bold 6px "Press Start 2P", monospace';
      ctx.textAlign = 'center';
      ctx.fillText('ENTRADA EEZ', W / 2, 74);
    }
  }

  function drawEEZInterior(ctx, W, H, time, variant, overheated) {
    // Pasillo / sala de máquinas / sala del núcleo dentro de la EEZ
    ctx.fillStyle = overheated ? '#381212' : (variant === 1 ? '#171e2e' : '#1b2430');
    ctx.fillRect(0, 0, W, 112);

    // Columnas metálicas y ventanas al espacio
    for (let x = 22; x < W; x += 88) {
      ctx.fillStyle = '#2d374d';
      ctx.fillRect(x, 12, 22, 100);
      ctx.fillStyle = overheated ? '#ff4242' : '#39ff74';
      ctx.fillRect(x + 6, 22, 10, 4);
    }

    // Ventana al espacio central
    ctx.fillStyle = '#050814';
    ctx.fillRect(140, 24, 200, 56);
    drawStars(ctx, 196, 52, time, 14, 4);
    ctx.strokeStyle = '#4e5d7a';
    ctx.lineWidth = 3;
    ctx.strokeRect(140, 24, 200, 56);

    // Suelo metálico en perspectiva
    ctx.fillStyle = overheated ? '#471a18' : '#222b3b';
    ctx.fillRect(0, 112, W, H - 112);
    for (let y = 124; y < H; y += 16) {
      ctx.fillStyle = overheated ? '#5e221e' : '#2c374c';
      ctx.fillRect(0, y, W, 3);
    }

    // Efecto de calor rojo pulsante cuando se calienta la habitación en la oleada 16
    if (overheated) {
      const heatAlpha = 0.16 + 0.12 * Math.sin(time * 9);
      ctx.fillStyle = `rgba(255, 55, 25, ${heatAlpha.toFixed(2)})`;
      ctx.fillRect(0, 0, W, H);
    }
  }

  function drawZombiePlanetSurface(ctx, W, H, time) {
    const bands = ['#071f0e', '#0c3318', '#144d24', '#1d6930'];
    const bh = Math.ceil(112 / bands.length);
    for (let i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      ctx.fillRect(0, i * bh, W, bh + 1);
    }
    // Luna/estrellas verdes en el cielo
    drawPlanet(ctx, 96, 36, 16, '#8cff66', '#3ca832', '#d4ffba');
    // Siluetas de torres orgánicas alienígenas
    ctx.fillStyle = '#0a2912';
    for (let x = 0; x < W; x += 32) {
      const th = 16 + ((x * 13) % 28);
      ctx.fillRect(x, 112 - th, 20, th);
    }
    // Suelo verde tóxico del Planeta Zombi
    ctx.fillStyle = '#1e5e2b';
    ctx.fillRect(0, 112, W, H - 112);
    ctx.fillStyle = '#287a38';
    for (let y = 122; y < H; y += 16) {
      ctx.fillRect(0, y, W, 5);
    }
    // Charcos burbujeantes
    ctx.fillStyle = '#4eff72';
    ctx.fillRect(68, 162, 42, 8);
    ctx.fillRect(356, 194, 48, 10);
  }

  function drawBossBrainInterior(ctx, W, H, time) {
    // Interior orgánico dentro de la cabeza del Planetta Zombi
    ctx.fillStyle = '#290d1f';
    ctx.fillRect(0, 0, W, H);
    // Pulsaciones orgánicas en las paredes
    const pulse = Math.floor(Math.sin(time * 5) * 4);
    ctx.fillStyle = '#421633';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(0, i * 48 + pulse, 44, 24);
      ctx.fillRect(W - 44, i * 48 - pulse, 44, 24);
    }
    // Suelo orgánico
    ctx.fillStyle = '#38132a';
    ctx.fillRect(0, 152, W, H - 152);
    ctx.fillStyle = '#571d41';
    for (let y = 162; y < H; y += 18) {
      ctx.fillRect(0, y, W, 5);
    }
  }

  function drawMap(ctx, mapId, W, H, time, opts) {
    const o = opts || {};
    switch (mapId) {
      case 'space_moon_far':
        ctx.fillStyle = '#040611';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 65, 1);
        drawPlanet(ctx, W / 2, 76, 30, '#cfd5e0', '#8d95a6', '#adb4c2');
        break;
      case 'space_moon_near':
        ctx.fillStyle = '#040611';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 60, 2);
        drawPlanet(ctx, W / 2, 92, 62, '#cfd5e0', '#8d95a6', '#adb4c2');
        break;
      case 'moon_surface':
        drawMoonSurface(ctx, W, H, time, false);
        break;
      case 'moon_central':
        drawMoonSurface(ctx, W, H, time, true);
        break;
      case 'space_deep':
        ctx.fillStyle = '#030510';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 70, 3);
        break;
      case 'space_mars_near':
        ctx.fillStyle = '#07040d';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 55, 4);
        drawMarsPlanet(ctx, W / 2, 88, 56);
        break;
      case 'mars_entry':
        ctx.fillStyle = '#170709';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 35, 5);
        drawMarsPlanet(ctx, W / 2, 165, 118);
        break;
      case 'mars_central':
        drawMarsSurface(ctx, W, H, time);
        break;
      case 'dark_void':
        // Vacío negro con muy pocas estrellas (oleadas 9-12)
        ctx.fillStyle = '#010205';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 11, 7);
        break;
      case 'eez_exterior':
        drawEEZExterior(ctx, W, H, time, o.eezSide || 0);
        break;
      case 'eez_interior_1':
        drawEEZInterior(ctx, W, H, time, 1, false);
        break;
      case 'eez_interior_2':
        drawEEZInterior(ctx, W, H, time, 2, false);
        break;
      case 'eez_core':
        drawEEZInterior(ctx, W, H, time, 2, !!o.overheated);
        break;
      case 'space_zplanet_far':
        // Todo negro sin estrellas, planeta zombi al fondo
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);
        drawZombiePlanetGlow(ctx, W / 2, 82, 34, time);
        break;
      case 'space_zplanet_near':
        ctx.fillStyle = '#000000';
        ctx.fillRect(0, 0, W, H);
        drawZombiePlanetGlow(ctx, W / 2, 92, 64, time);
        break;
      case 'zombie_planet':
        drawZombiePlanetSurface(ctx, W, H, time);
        break;
      case 'boss_space':
        ctx.fillStyle = '#020805';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 32, 9);
        break;
      case 'boss_brain':
        drawBossBrainInterior(ctx, W, H, time);
        break;
      default:
        ctx.fillStyle = '#040611';
        ctx.fillRect(0, 0, W, H);
        drawStars(ctx, W, H, time, 40, 1);
        break;
    }
  }

  return {
    drawMap,
    drawStars,
    drawPlanet,
    drawMarsPlanet,
    drawZombiePlanetGlow
  };
})();

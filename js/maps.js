/* =========================================================
   ZOMBIE SHOOTER — Mapas Pixel Art del Modo Historia
   ========================================================= */

window.StoryMaps = (function () {
  const HORIZON_Y = 108;

  const WAVE_MAPS = {
    1: { id: 'house', name: 'TU CASA' },
    2: { id: 'house', name: 'TU CASA' },
    3: { id: 'ruined_street', name: 'CALLE EN RUINAS' },
    4: { id: 'night_park', name: 'PARQUE NOCTURNO' },
    5: { id: 'city_avenue', name: 'AVENIDA DE LA CIUDAD' },
    6: { id: 'river_bridge', name: 'PUENTE SOBRE EL RÍO' },
    7: { id: 'gas_station', name: 'GASOLINERA EN LLAMAS' },
    8: { id: 'foggy_forest', name: 'BOSQUE CON NIEBLA' },
    9: { id: 'lab_entrance', name: 'ENTRADA DEL LABORATORIO' },
    10: { id: 'laboratory', name: 'LABORATORIO SECRETO' }
  };

  function getMapForWave(wave) {
    return WAVE_MAPS[wave] || { id: 'laboratory', name: 'LABORATORIO SECRETO' };
  }

  function drawSkyAndMoon(ctx, W, skyColors, moonX, moonY, time) {
    const bh = Math.ceil(HORIZON_Y / skyColors.length);
    for (let i = 0; i < skyColors.length; i++) {
      ctx.fillStyle = skyColors[i];
      ctx.fillRect(0, i * bh, W, bh + 1);
    }
    // Estrellas sutiles
    for (let i = 0; i < 24; i++) {
      const sx = (i * 89 + 13) % 472 + 4;
      const sy = (i * 31 + 7) % 80 + 4;
      const a = 0.35 + 0.5 * Math.sin(time * 2 + i);
      ctx.fillStyle = `rgba(225,235,255,${a.toFixed(2)})`;
      ctx.fillRect(sx, sy, 1, 1);
    }
    if (moonX > 0) {
      ctx.fillStyle = 'rgba(230,240,200,0.14)';
      ctx.fillRect(moonX - 15, moonY - 15, 30, 30);
      ctx.fillStyle = '#eaefc9';
      ctx.fillRect(moonX - 9, moonY - 9, 18, 18);
      ctx.fillStyle = '#c5cba2';
      ctx.fillRect(moonX - 4, moonY - 3, 4, 4);
      ctx.fillRect(moonX + 2, moonY + 2, 4, 3);
    }
  }

  function drawRoadBase(ctx, W, H, groundColor, roadColor, lineColor, stripeColor) {
    ctx.fillStyle = groundColor;
    ctx.fillRect(0, HORIZON_Y, W, H - HORIZON_Y);
    ctx.fillStyle = roadColor;
    ctx.beginPath();
    ctx.moveTo(W / 2 - 30, HORIZON_Y);
    ctx.lineTo(W / 2 + 30, HORIZON_Y);
    ctx.lineTo(W / 2 + W * 0.48, H);
    ctx.lineTo(W / 2 - W * 0.48, H);
    ctx.closePath();
    ctx.fill();

    if (lineColor) {
      ctx.strokeStyle = lineColor;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W / 2 - 28, HORIZON_Y);
      ctx.lineTo(W / 2 - W * 0.46, H);
      ctx.moveTo(W / 2 + 28, HORIZON_Y);
      ctx.lineTo(W / 2 + W * 0.46, H);
      ctx.stroke();
    }

    if (stripeColor) {
      for (let i = 0; i < 7; i++) {
        const z1 = 0.08 + i * 0.13;
        const z2 = z1 + 0.06;
        const p1 = window.Sprites.projectRoad(z1, 0, W, H);
        const p2 = window.Sprites.projectRoad(z2, 0, W, H);
        ctx.fillStyle = stripeColor;
        ctx.fillRect(W / 2 - 2, Math.floor(p1.y), 4, Math.max(2, Math.floor(p2.y - p1.y)));
      }
    }
  }

  /* ---------- 1. TU CASA (Oleadas 1-2) ---------- */
  function drawHouse(ctx, W, H, time) {
    // Pared del fondo (salón nocturno)
    ctx.fillStyle = '#2d2438';
    ctx.fillRect(0, 0, W, HORIZON_Y);
    // Papel pintado con rayas verticales
    ctx.fillStyle = '#362c42';
    for (let x = 0; x < W; x += 16) {
      ctx.fillRect(x, 0, 6, HORIZON_Y);
    }
    // Zócalo de madera
    ctx.fillStyle = '#4a3020';
    ctx.fillRect(0, HORIZON_Y - 10, W, 10);

    // Paredes laterales en perspectiva
    ctx.fillStyle = '#231b2c';
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.lineTo(80, 0); ctx.lineTo(80, HORIZON_Y); ctx.lineTo(0, H);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W, 0); ctx.lineTo(W - 80, 0); ctx.lineTo(W - 80, HORIZON_Y); ctx.lineTo(W, H);
    ctx.closePath(); ctx.fill();

    // Suelo de parqué en perspectiva
    ctx.fillStyle = '#5c3b24';
    ctx.fillRect(0, HORIZON_Y, W, H - HORIZON_Y);
    for (let i = 0; i < 12; i++) {
      const y = HORIZON_Y + Math.floor(Math.pow(i / 12, 1.4) * (H - HORIZON_Y));
      ctx.fillStyle = i % 2 === 0 ? '#4d301d' : '#69442a';
      ctx.fillRect(0, y, W, 3);
    }
    // Alfombra central hacia la puerta
    ctx.fillStyle = '#6e2230';
    ctx.beginPath();
    ctx.moveTo(W / 2 - 28, HORIZON_Y + 4);
    ctx.lineTo(W / 2 + 28, HORIZON_Y + 4);
    ctx.lineTo(W / 2 + 125, H);
    ctx.lineTo(W / 2 - 125, H);
    ctx.closePath();
    ctx.fill();

    // Ventana a la izquierda mostrando la noche
    ctx.fillStyle = '#0c152e';
    ctx.fillRect(98, 22, 62, 50);
    ctx.strokeStyle = '#69462d';
    ctx.lineWidth = 4;
    ctx.strokeRect(98, 22, 62, 50);
    ctx.fillStyle = '#69462d';
    ctx.fillRect(128, 22, 3, 50);
    ctx.fillRect(98, 46, 62, 3);
    // Luna por la ventana
    ctx.fillStyle = '#e8ecc8';
    ctx.fillRect(110, 30, 8, 8);

    // Cuadro decorativo a la derecha
    ctx.fillStyle = '#543520';
    ctx.fillRect(326, 26, 56, 38);
    ctx.fillStyle = '#1f364d';
    ctx.fillRect(330, 30, 48, 30);
    ctx.fillStyle = '#397a49';
    ctx.fillRect(330, 48, 48, 12);

    // PUERTA DE ENTRADA ABIERTA EN EL CENTRO (por donde entran los zombies)
    const doorW = 68;
    const doorH = 84;
    const doorX = W / 2 - doorW / 2;
    const doorY = HORIZON_Y - doorH;
    // Marco de la puerta
    ctx.fillStyle = '#6e4529';
    ctx.fillRect(doorX - 6, doorY - 6, doorW + 12, doorH + 6);
    // Exterior nocturno a través de la puerta abierta
    ctx.fillStyle = '#091022';
    ctx.fillRect(doorX, doorY, doorW, doorH);
    // Luz de farola exterior entrando por la puerta
    const flicker = Math.sin(time * 14) > 0.7 ? 0.12 : 0.25;
    ctx.fillStyle = `rgba(170, 210, 255, ${flicker})`;
    ctx.beginPath();
    ctx.moveTo(doorX, HORIZON_Y);
    ctx.lineTo(doorX + doorW, HORIZON_Y);
    ctx.lineTo(doorX + doorW + 55, HORIZON_Y + 60);
    ctx.lineTo(doorX - 55, HORIZON_Y + 60);
    ctx.closePath();
    ctx.fill();
    // Hoja de la puerta abierta hacia la izquierda
    ctx.fillStyle = '#4f2f1b';
    ctx.fillRect(doorX - 18, doorY, 16, doorH);
  }

  /* ---------- 2. CALLE EN RUINAS (Oleada 3) ---------- */
  function drawRuinedStreet(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#090a14', '#141526', '#211c2e', '#2e2233'], 390, 30, time);
    // Edificios destruidos al fondo
    ctx.fillStyle = '#141621';
    const bld = [
      [0, 36, 65], [65, 52, 55], [120, 40, 48], [310, 44, 58], [368, 30, 56], [424, 48, 56]
    ];
    for (const [bx, by, bw] of bld) {
      ctx.fillRect(bx, by, bw, HORIZON_Y - by);
      // Huecos rotos arriba
      ctx.fillStyle = '#262b3d';
      ctx.fillRect(bx + 8, by + 12, 10, 12);
      ctx.fillRect(bx + 26, by + 18, 10, 12);
      ctx.fillStyle = '#141621';
    }
    drawRoadBase(ctx, W, H, '#1b1a1f', '#24252e', '#5d606e', '#99823d');

    // Pared rota de ladrillo en los laterales
    ctx.fillStyle = '#5c3329';
    ctx.fillRect(0, HORIZON_Y + 26, 72, 95);
    ctx.fillRect(72, HORIZON_Y + 52, 24, 69);
    ctx.fillStyle = '#7a4538';
    for (let y = HORIZON_Y + 30; y < HORIZON_Y + 115; y += 10) {
      ctx.fillRect(6, y, 22, 6);
      ctx.fillRect(34, y + 4, 24, 6);
    }
    // Escombros a la derecha
    ctx.fillStyle = '#3d404d';
    ctx.fillRect(W - 64, HORIZON_Y + 48, 64, 52);
    ctx.fillStyle = '#575b6b';
    ctx.fillRect(W - 48, HORIZON_Y + 38, 28, 14);
  }

  /* ---------- 3. PARQUE NOCTURNO (Oleada 4) ---------- */
  function drawNightPark(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#050d14', '#091a24', '#0f2933', '#15363d'], 110, 28, time);
    // Árboles en el horizonte
    ctx.fillStyle = '#0a1f18';
    for (let x = 0; x < W; x += 26) {
      if (x > 195 && x < 275) continue;
      ctx.fillRect(x, 58 + (x % 15), 24, 52);
      ctx.fillRect(x - 6, 68 + (x % 12), 36, 28);
    }
    drawRoadBase(ctx, W, H, '#0f2618', '#332d26', '#4a4236', null);

    // Árboles grandes y bancos en perspectiva
    for (const side of [-1, 1]) {
      for (const z of [0.25, 0.55, 0.85]) {
        const p = window.Sprites.projectRoad(z, side * 1.18, W, H);
        const h = Math.floor(86 * p.scale);
        const w = Math.floor(10 * p.scale);
        ctx.fillStyle = '#362316';
        ctx.fillRect(Math.floor(p.x - w / 2), Math.floor(p.y - h), w, h);
        ctx.fillStyle = '#143822';
        ctx.fillRect(Math.floor(p.x - w * 2.5), Math.floor(p.y - h - w * 2), w * 5, Math.floor(h * 0.55));
      }
    }
  }

  /* ---------- 4. AVENIDA DE LA CIUDAD (Oleada 5) ---------- */
  function drawCityAvenue(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#08091a', '#101433', '#1b204a', '#262b5c'], 340, 26, time);
    // Rascacielos
    for (let i = 0; i < 12; i++) {
      const bx = i * 42;
      if (bx > 180 && bx < 270) continue;
      const bh = 42 + ((i * 29) % 52);
      ctx.fillStyle = '#121629';
      ctx.fillRect(bx, HORIZON_Y - bh, 38, bh);
      // Ventanas encendidas
      ctx.fillStyle = '#f2c94c';
      for (let wy = HORIZON_Y - bh + 6; wy < HORIZON_Y - 10; wy += 10) {
        if ((i + wy) % 3 === 0) ctx.fillRect(bx + 6, wy, 6, 5);
        if ((i + wy) % 5 === 0) ctx.fillRect(bx + 22, wy, 6, 5);
      }
    }
    drawRoadBase(ctx, W, H, '#1b1f2b', '#171a24', '#8d96ad', '#d4a72c');

    // Semáforos parpadeando a los lados
    const redOn = Math.sin(time * 4) > 0;
    for (const side of [-1, 1]) {
      const p = window.Sprites.projectRoad(0.62, side * 1.15, W, H);
      const px = Math.floor(p.x);
      const py = Math.floor(p.y);
      ctx.fillStyle = '#2d3447';
      ctx.fillRect(px - 2, py - 68, 5, 68);
      ctx.fillStyle = '#141824';
      ctx.fillRect(px - 6, py - 74, 13, 22);
      ctx.fillStyle = redOn ? '#ff2e42' : '#4a1218';
      ctx.fillRect(px - 2, py - 70, 5, 5);
      ctx.fillStyle = !redOn ? '#ffbe2e' : '#4a3a12';
      ctx.fillRect(px - 2, py - 62, 5, 5);
    }
  }

  /* ---------- 5. PUENTE SOBRE EL RÍO (Oleada 6) ---------- */
  function drawRiverBridge(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#060c1c', '#0b1833', '#12264d', '#193563'], 240, 32, time);
    // Agua nocturna a ambos lados del puente
    ctx.fillStyle = '#0c1f3d';
    ctx.fillRect(0, HORIZON_Y, W, H - HORIZON_Y);
    // Reflejos de agua
    ctx.fillStyle = 'rgba(180, 215, 255, 0.22)';
    for (let i = 0; i < 14; i++) {
      const rx = ((i * 53 + Math.floor(time * 12)) % W);
      const ry = HORIZON_Y + 12 + (i * 11) % 130;
      ctx.fillRect(rx, ry, 18, 2);
    }
    // Calzada del puente
    ctx.fillStyle = '#202633';
    ctx.beginPath();
    ctx.moveTo(W / 2 - 34, HORIZON_Y);
    ctx.lineTo(W / 2 + 34, HORIZON_Y);
    ctx.lineTo(W / 2 + W * 0.44, H);
    ctx.lineTo(W / 2 - W * 0.44, H);
    ctx.closePath();
    ctx.fill();

    // Vigas metálicas rojas/grises del puente
    ctx.strokeStyle = '#6c7a96';
    ctx.lineWidth = 3;
    for (const side of [-1, 1]) {
      for (const z of [0.18, 0.42, 0.7, 0.95]) {
        const p = window.Sprites.projectRoad(z, side * 1.0, W, H);
        const h = Math.floor(72 * p.scale);
        ctx.fillStyle = '#47536b';
        ctx.fillRect(Math.floor(p.x - 3), Math.floor(p.y - h), 6, h);
      }
      ctx.beginPath();
      ctx.moveTo(W / 2 + side * 34, HORIZON_Y - 12);
      ctx.lineTo(W / 2 + side * W * 0.44, H - 72);
      ctx.stroke();
    }
  }

  /* ---------- 6. GASOLINERA EN LLAMAS (Oleada 7) ---------- */
  function drawGasStation(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#1a0808', '#2e0e0b', '#47180f', '#5c2412'], -1, -1, time);
    drawRoadBase(ctx, W, H, '#1c181a', '#242228', '#8a828c', null);

    // Marquesina de la gasolinera al fondo
    ctx.fillStyle = '#c42b2b';
    ctx.fillRect(72, 24, W - 144, 18);
    ctx.fillStyle = '#f5f0dc';
    ctx.fillRect(78, 29, W - 156, 8);
    // Pilares
    ctx.fillStyle = '#525b6e';
    ctx.fillRect(92, 42, 12, HORIZON_Y - 42);
    ctx.fillRect(W - 104, 42, 12, HORIZON_Y - 42);

    // Surtidores y bidones rojos en llamas a los lados
    for (const side of [-1, 1]) {
      const p = window.Sprites.projectRoad(0.65, side * 1.15, W, H);
      const px = Math.floor(p.x);
      const py = Math.floor(p.y);
      ctx.fillStyle = '#c42929';
      ctx.fillRect(px - 14, py - 34, 28, 34);
      ctx.fillStyle = '#e8edf7';
      ctx.fillRect(px - 10, py - 28, 20, 10);
      // Llamas animadas encima
      const fl = Math.floor(Math.sin(time * 16 + side) * 6);
      ctx.fillStyle = '#ff6a1a';
      ctx.fillRect(px - 12, py - 50 - fl, 24, 18 + fl);
      ctx.fillStyle = '#ffd93b';
      ctx.fillRect(px - 6, py - 44 - fl, 12, 12 + fl);
    }
  }

  /* ---------- 7. BOSQUE CON NIEBLA (Oleada 8) ---------- */
  function drawFoggyForest(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#071214', '#0d2024', '#143033', '#1c4042'], 380, 30, time);
    drawRoadBase(ctx, W, H, '#0c1c16', '#212620', null, null);

    // Pinos oscuros a los lados
    for (const side of [-1, 1]) {
      for (const z of [0.15, 0.35, 0.58, 0.85]) {
        const p = window.Sprites.projectRoad(z, side * 1.16, W, H);
        const h = Math.floor(105 * p.scale);
        const w = Math.floor(38 * p.scale);
        const px = Math.floor(p.x);
        const py = Math.floor(p.y);
        ctx.fillStyle = '#291c12';
        ctx.fillRect(px - 3, py - Math.floor(h * 0.25), 6, Math.floor(h * 0.25));
        ctx.fillStyle = '#0e2920';
        ctx.beginPath();
        ctx.moveTo(px, py - h);
        ctx.lineTo(px + w, py - Math.floor(h * 0.2));
        ctx.lineTo(px - w, py - Math.floor(h * 0.2));
        ctx.closePath();
        ctx.fill();
      }
    }

    // Capas de niebla moviéndose suavemente
    const fogShift = Math.sin(time * 0.8) * 24;
    ctx.fillStyle = 'rgba(155, 220, 210, 0.14)';
    ctx.fillRect(0, HORIZON_Y - 10, W, 38);
    ctx.fillStyle = 'rgba(140, 205, 195, 0.12)';
    ctx.fillRect(Math.floor(fogShift) - 30, HORIZON_Y + 34, W + 60, 26);
  }

  /* ---------- 8. ENTRADA DEL LABORATORIO (Oleada 9) ---------- */
  function drawLabEntrance(ctx, W, H, time) {
    drawSkyAndMoon(ctx, W, ['#0c0814', '#191024', '#29152e', '#331830'], 100, 28, time);
    // Muro de hormigón del complejo científico
    ctx.fillStyle = '#2c3240';
    ctx.fillRect(0, 32, W, HORIZON_Y - 32);
    ctx.fillStyle = '#181c26';
    ctx.fillRect(W / 2 - 42, 46, 84, HORIZON_Y - 46);
    // Cartel "LAB"
    ctx.fillStyle = '#121620';
    ctx.fillRect(W / 2 - 36, 22, 72, 18);
    ctx.fillStyle = '#39ff74';
    ctx.font = 'bold 9px "Press Start 2P", monospace';
    ctx.textAlign = 'center';
    ctx.fillText('BIO-LAB', W / 2, 35);

    drawRoadBase(ctx, W, H, '#1c2029', '#252a36', '#d9a429', null);

    // Focos rojos de alarma parpadeando
    const alarmOn = Math.sin(time * 9) > 0;
    for (const fx of [W / 2 - 64, W / 2 + 64]) {
      ctx.fillStyle = alarmOn ? 'rgba(255, 40, 55, 0.35)' : 'rgba(120, 15, 25, 0.12)';
      ctx.fillRect(fx - 18, 36, 36, 36);
      ctx.fillStyle = alarmOn ? '#ff3b4a' : '#5e141c';
      ctx.fillRect(fx - 5, 48, 10, 10);
    }
  }

  /* ---------- 9. LABORATORIO SECRETO (Oleada 10 — BOSS FINAL) ---------- */
  function drawLaboratory(ctx, W, H, time) {
    // Techo metálico industrial
    ctx.fillStyle = '#181f2b';
    ctx.fillRect(0, 0, W, 24);
    ctx.fillStyle = '#263042';
    ctx.fillRect(0, 22, W, 6);

    // Pared de fondo del laboratorio
    ctx.fillStyle = '#2a3342';
    ctx.fillRect(0, 28, W, HORIZON_Y - 28);
    // Paneles verticales
    ctx.fillStyle = '#344054';
    for (let x = 10; x < W; x += 48) {
      ctx.fillRect(x, 32, 40, HORIZON_Y - 36);
    }

    // Cápsulas / tubos de contención rotos con líquido verde (de donde escaparon los zombies)
    const tanks = [32, 92, 344, 404];
    for (let i = 0; i < tanks.length; i++) {
      const tx = tanks[i];
      ctx.fillStyle = '#141a24';
      ctx.fillRect(tx, 34, 34, 68);
      ctx.fillStyle = i % 2 === 0 ? '#27a84f' : '#1f7a3d';
      ctx.fillRect(tx + 4, 54, 26, 44);
      // Grietas en el cristal
      ctx.fillStyle = '#090d14';
      ctx.fillRect(tx + 10, 42, 12, 18);
      ctx.fillStyle = '#82ff9e';
      ctx.fillRect(tx + 8, 66 + Math.floor(Math.sin(time * 4 + i) * 3), 4, 4);
    }

    // Pantallas verdes parpadeando
    ctx.fillStyle = '#0a2115';
    ctx.fillRect(156, 42, 46, 26);
    ctx.fillRect(278, 42, 46, 26);
    ctx.fillStyle = Math.sin(time * 7) > 0 ? '#39ff74' : '#1b7a3a';
    ctx.fillRect(162, 48, 30, 3);
    ctx.fillRect(162, 55, 22, 3);
    ctx.fillRect(284, 48, 34, 3);
    ctx.fillRect(284, 55, 18, 3);

    // Luz roja de emergencia parpadeando en el techo
    const siren = Math.sin(time * 8) > 0;
    ctx.fillStyle = siren ? 'rgba(255, 45, 65, 0.25)' : 'rgba(255, 45, 65, 0.05)';
    ctx.fillRect(0, 0, W, 50);

    // Suelo de baldosas de laboratorio en perspectiva
    ctx.fillStyle = '#1c2430';
    ctx.fillRect(0, HORIZON_Y, W, H - HORIZON_Y);
    for (let i = 0; i < 10; i++) {
      const z = i / 10;
      const p = window.Sprites.projectRoad(z, 0, W, H);
      ctx.fillStyle = '#273242';
      ctx.fillRect(0, Math.floor(p.y), W, 2);
    }
    // Charco de líquido verde radiactivo en el suelo
    ctx.fillStyle = 'rgba(57, 255, 116, 0.22)';
    ctx.fillRect(70, HORIZON_Y + 26, 68, 12);
    ctx.fillRect(340, HORIZON_Y + 44, 74, 14);
  }

  function drawMap(ctx, mapId, W, H, time) {
    switch (mapId) {
      case 'house': drawHouse(ctx, W, H, time); break;
      case 'ruined_street': drawRuinedStreet(ctx, W, H, time); break;
      case 'night_park': drawNightPark(ctx, W, H, time); break;
      case 'city_avenue': drawCityAvenue(ctx, W, H, time); break;
      case 'river_bridge': drawRiverBridge(ctx, W, H, time); break;
      case 'gas_station': drawGasStation(ctx, W, H, time); break;
      case 'foggy_forest': drawFoggyForest(ctx, W, H, time); break;
      case 'lab_entrance': drawLabEntrance(ctx, W, H, time); break;
      case 'laboratory': drawLaboratory(ctx, W, H, time); break;
      default: window.Sprites.drawNightHighway(ctx, W, H, time); break;
    }
  }

  return {
    getMapForWave,
    drawMap
  };
})();

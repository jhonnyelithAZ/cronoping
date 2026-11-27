function drawTitleScreen() {
  const cx = canvas.width / 2;
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  for (let i = 0; i < 3; i++) {
    const r = ((frameCount * 1.6 + i * 110) % 330) + 20;
    const alpha = Math.max(0, 1 - r / 350) * 0.35;
    ctx.beginPath();
    ctx.arc(cx, 230, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0, 245, 212, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 62px monospace';
  ctx.fillText('CRONOPING', cx, 150);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '16px monospace';
  ctx.fillText('Rastrea la señal. Sobrevive a la historia.', cx, 185);

  const walkStep = Math.floor(frameCount / 16) % 2;
  drawPixelSprite(ctx, walkStep === 0 ? HERO_DOWN_1 : HERO_DOWN_2, HERO_PALETTE, cx - 24, 225, 4);

  if (Math.floor(frameCount / 28) % 2 === 0) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('PRESIONA [ENTER] O [ESPACIO] PARA JUGAR', cx, 345);
  }

  const boxW = 560, boxX = cx - boxW / 2;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(boxX, 385, boxW, 145);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(boxX, 385, boxW, 145);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('CONTROLES', cx, 410);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '13px monospace';
  ctx.fillText('[WASD / Flechas] Moverse     |   [F / J] Atacar / Disparar', cx, 438);
  ctx.fillText('[ESPACIO / E] Pulso Wi-Fi    |   [1 / 2 / 3] Cambiar arma', cx, 464);
  ctx.fillText('[Q] Picar roca (con Pico)    |   [M / TAB] Celular / Diario', cx, 490);
  ctx.textAlign = 'left';
}

function drawAbilityUnlockModal() {
  if (gameState !== 'ability_unlock' || !unlockedAbilityData) return;

  const cx = canvas.width / 2;
  const themeColor = unlockedAbilityData.color || '#00f5d4';

  // Viñeta oscura en bordes dejando visible el zoom sobre el jugador en el centro
  ctx.fillStyle = 'rgba(9, 13, 22, 0.62)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Anillos de energía expandiéndose alrededor del jugador centrado
  for (let i = 0; i < 2; i++) {
    const r = ((frameCount * 2 + i * 55) % 110) + 35;
    const alpha = Math.max(0, 1 - r / 145) * 0.55;
    ctx.beginPath();
    ctx.arc(cx, canvas.height / 2, r, 0, Math.PI * 2);
    ctx.strokeStyle = themeColor;
    ctx.globalAlpha = alpha;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // Panel superior con el título de la habilidad
  const topW = 580, topH = 128;
  const topX = cx - topW / 2, topY = 44;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(topX, topY, topW, topH);
  ctx.strokeStyle = themeColor;
  ctx.lineWidth = 3;
  ctx.strokeRect(topX, topY, topW, topH);

  // Borde interior decorativo
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.strokeRect(topX + 6, topY + 6, topW - 12, topH - 12);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#c084fc';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`✦ ${unlockedAbilityData.badge} ✦`, cx, topY + 30);

  // Sombra + Título grande con letras bonitas
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.font = 'bold 30px monospace';
  ctx.fillText(unlockedAbilityData.title, cx + 2, topY + 68);
  ctx.fillStyle = themeColor;
  ctx.fillText(unlockedAbilityData.title, cx, topY + 66);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '13px monospace';
  ctx.fillText(unlockedAbilityData.description, cx, topY + 100);

  // Panel inferior con instrucciones de ejecución
  const botW = 580, botH = 112;
  const botX = cx - botW / 2, botY = canvas.height - 156;

  ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
  ctx.fillRect(botX, botY, botW, botH);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 2;
  ctx.strokeRect(botX, botY, botW, botH);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 14px monospace';
  ctx.fillText(unlockedAbilityData.howToUse, cx, botY + 32);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px monospace';
  ctx.fillText(unlockedAbilityData.subHint, cx, botY + 56);

  if (unlockedAbilityData.lockTimer <= 0 && Math.floor(frameCount / 22) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 13px monospace';
    ctx.fillText('Presiona [ENTER] o [ESPACIO] para continuar', cx, botY + 90);
  }

  ctx.textAlign = 'left';
}

function drawPhoneMenu() {
  ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const pw = 420, ph = 520;
  const px = (canvas.width - pw) / 2;
  const py = (canvas.height - ph) / 2;

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#00f5d4';
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 3, pw - 6, 32);
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CRONOPING OS v1.3', px + 14, py + 23);
  ctx.fillStyle = player.battery <= 20 ? '#ff4d6d' : '#e2e8f0';
  ctx.fillText(`BAT ${player.battery}%`, px + pw - 85, py + 23);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('ARSENAL DESBLOQUEADO', px + 18, py + 58);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 18, py + 64, pw - 36, 1);

  unlockedWeapons.forEach((wKey, i) => {
    const w = WEAPONS[wKey];
    const isEq = equippedWeapon === wKey;
    const extra = wKey === 'sling' ? ` (${slingAmmo} piedras)` : '';
    ctx.fillStyle = isEq ? '#fbbf24' : '#cbd5e1';
    ctx.font = '12px monospace';
    ctx.fillText(`[${w.key}] ${w.name}${extra} ${isEq ? '◀' : ''}`, px + 22, py + 84 + i * 20);
  });

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('HERRAMIENTAS', px + 18, py + 158);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 18, py + 164, pw - 36, 1);
  ctx.fillStyle = hasPickaxe ? '#4ade80' : '#64748b';
  ctx.font = '12px monospace';
  ctx.fillText(hasPickaxe ? '⛏ Pico de piedra ✔ (Pulsa [Q] junto a rocas)' : 'Ninguna herramienta encontrada aún.', px + 22, py + 184);

  ctx.fillStyle = '#c084fc';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('ANOMALÍAS TEMPORALES ABSORBIDAS', px + 18, py + 216);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 18, py + 222, pw - 36, 1);

  let anomY = py + 242;
  if (!hasRaptorDash && !hasColossusOrbit) {
    ctx.fillStyle = '#64748b';
    ctx.font = '12px monospace';
    ctx.fillText('Derrota jefes mutados para absorber sus poderes.', px + 22, anomY);
  } else {
    if (hasRaptorDash) {
      ctx.fillStyle = '#00f5d4';
      ctx.font = '12px monospace';
      ctx.fillText('⚡ Arremetida Raptor (Pulsa 2x dirección)', px + 22, anomY);
      anomY += 20;
    }
    if (hasColossusOrbit) {
      ctx.fillStyle = '#fbbf24';
      ctx.font = '12px monospace';
      ctx.fillText('🪨 Órbita Telúrica (3 piedras protectoras)', px + 22, anomY);
    }
  }

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('DIARIO DE PISTAS (CRONOS LABS)', px + 18, py + 302);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 18, py + 308, pw - 36, 1);

  if (collectedClues.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = '12px monospace';
    ctx.fillText('Aún no has escaneado ninguna pista.', px + 22, py + 332);
    ctx.fillText('Sigue la señal amarilla en tu radar.', px + 22, py + 352);
  } else {
    collectedClues.forEach((c, idx) => {
      const cy = py + 330 + idx * 62;
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`• ${c.era} — ${c.label}`, px + 20, cy);
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px monospace';
      ctx.fillText(c.text.slice(0, 50), px + 26, cy + 18);
      if (c.text.length > 50) ctx.fillText(c.text.slice(50, 100), px + 26, cy + 34);
    });
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px monospace';
  ctx.fillText('Presiona [M] o [TAB] para volver al juego', canvas.width / 2, py + ph - 18);
  ctx.textAlign = 'left';
}

function drawHUD() {
  const boxWidth = 18 + player.maxHp * 30;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(10, 10, boxWidth, 34);

  for (let i = 0; i < player.maxHp; i++) {
    const hx = 20 + i * 30;
    const hy = 34;
    const hasMetalCoat = i < player.armor && i < player.hp;

    if (hasMetalCoat) {
      ctx.font = 'bold 21px monospace';
      ctx.fillStyle = '#475569';
      ctx.fillText('♥', hx + 1, hy + 1);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillText('♥', hx, hy);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(hx + 3, hy - 12, 3, 3);
    } else {
      ctx.font = '20px monospace';
      ctx.fillStyle = i < player.hp ? '#e63946' : '#334155';
      ctx.fillText('♥', hx, hy);
    }
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(10, 50, 220, 40);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(currentEra.name.toUpperCase(), 18, 65);
  ctx.fillStyle = clue.collected ? '#fbbf24' : '#94a3b8';
  ctx.font = '11px monospace';
  ctx.fillText(clue.collected ? `PISTA: ${clue.label} ✔` : 'PISTA: Sin hallar (0/1)', 18, 82);

  const phoneX = canvas.width - 185;
  const bars = getWifiBars();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(phoneX, 10, 175, 58);
  ctx.strokeStyle = clue.collected ? '#00f5d4' : '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(phoneX, 10, 175, 58);

  ctx.fillStyle = player.battery <= 20 ? '#ff4d6d' : '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText(`BAT: ${player.battery}%`, phoneX + 10, 28);

  const signalColor = clue.collected ? '#00f5d4' : '#fbbf24';
  for (let i = 0; i < 4; i++) {
    const barHeight = 5 + i * 4;
    ctx.fillStyle = i < bars ? signalColor : '#334155';
    ctx.fillRect(phoneX + 125 + i * 10, 30 - barHeight, 6, barHeight);
  }

  ctx.fillStyle = bars >= 3 ? signalColor : '#94a3b8';
  ctx.font = '11px monospace';
  let ssid = 'Buscando señal...';
  if (bars >= 3) ssid = clue.collected ? `RED: ${rift.ssid}` : 'RED: ANOMALÍA_DATOS';
  ctx.fillText(ssid, phoneX + 10, 48);

  if (messageTimer > 0) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(10, canvas.height - 74, canvas.width - 20, 30);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(10, canvas.height - 74, canvas.width - 20, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.fillText(messageText, 20, canvas.height - 55);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(10, canvas.height - 36, canvas.width - 20, 26);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px monospace';
  const weaponLabel = equippedWeapon === 'sling' ? `Resortera (${slingAmmo})` : WEAPONS[equippedWeapon].name;
  const swapHint = unlockedWeapons.length > 1 ? ' | [1/2/3]: Arma' : '';
  const pickHint = hasPickaxe ? ' | [Q]: Picar' : '';
  const dashHint = hasRaptorDash ? (dash.cooldown > 0 ? ' | [Dash]: Recargando...' : ' | [2x Dir]: Arremetida') : '';
  ctx.fillText(`[ESPACIO]: Escanear | [F]: ${weaponLabel}${swapHint}${pickHint}${dashHint} | [M]: Celular`, 18, canvas.height - 19);
}

function drawOverlays() {
  if (gameState !== 'gameover' && gameState !== 'victory') return;
  const cx = canvas.width / 2, cy = canvas.height / 2;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';

  if (gameState === 'gameover') {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 28px monospace';
    ctx.fillText(`HAS CAÍDO EN ${currentEra.name.toUpperCase()}`, cx, cy - 20);
    ctx.fillStyle = '#ffffff';
    ctx.font = '15px monospace';
    ctx.fillText('Presiona [R] para reintentar  |  [ENTER] Menú', cx, cy + 25);
  } else {
    ctx.fillStyle = '#00f5d4';
    ctx.font = 'bold 28px monospace';
    ctx.fillText('¡MISIÓN CUMPLIDA EN CRONOPING!', cx, cy - 42);
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('Has cerrado las anomalías de las 3 Eras Históricas', cx, cy - 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13px monospace';
    ctx.fillText(`Pistas recuperadas: ${collectedClues.length}/3  |  Vitalidad máxima: ${player.maxHp} ♥`, cx, cy + 22);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('Presiona [R] para jugar de nuevo  |  [ENTER] Menú principal', cx, cy + 62);
  }
  ctx.textAlign = 'left';
}
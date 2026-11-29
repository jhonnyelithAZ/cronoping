function drawTitleScreen() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = 'rgba(0, 245, 212, 0.1)';
  ctx.lineWidth = 1;
  const offset = (frameCount * 0.4) % 32;
  for (let x = -32 + offset; x < canvas.width; x += 32) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = -32 + offset; y < canvas.height; y += 32) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 44px monospace';
  ctx.fillText('CRONOPING', cx, cy - 115);

  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 14px monospace';
  ctx.fillText('ECOS EN LA RED TEMPORAL', cx, cy - 85);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.fillRect(cx - 250, cy - 55, 500, 145);
  ctx.strokeStyle = '#38bdf8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(cx - 250, cy - 55, 500, 145);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '13px monospace';
  ctx.fillText('[WASD / Flechas]: Moverse   |   [2x Dir]: Arremetida Raptor', cx, cy - 28);
  ctx.fillText('[ESPACIO]: Pulso Wi-Fi / Escanear patrones de jefes', cx, cy - 2);
  ctx.fillText('[J]: Atacar   |   [1/2/3]: Cambiar arma   |   [Q]: Picar roca', cx, cy + 24);
  ctx.fillText('[I]: Habilidad Especial   |   [Z]: Cambiar Especial', cx, cy + 50);
  ctx.fillText('[M / TAB]: Abrir Celular Cronos (Registro de pistas)', cx, cy + 74);

  if (Math.floor(frameCount / 22) % 2 === 0) {
    ctx.fillStyle = '#00f5d4';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('PRESIONA [ENTER] O [ESPACIO] PARA COMENZAR', cx, cy + 135);
  }
  ctx.textAlign = 'left';
}

function drawAbilityUnlockModal() {
  if (!unlockedAbilityData) return;
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const accent = unlockedAbilityData.color || '#00f5d4';

  ctx.fillStyle = 'rgba(9, 13, 22, 0.72)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const boxW = 540;
  const boxH = 210;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.96)';
  ctx.fillRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(cx - boxW / 2, cy - boxH / 2, boxW, boxH);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(unlockedAbilityData.badge || 'EVENTO TEMPORAL', cx, cy - 72);

  ctx.fillStyle = accent;
  ctx.font = 'bold 22px monospace';
  ctx.fillText(unlockedAbilityData.title || '', cx, cy - 40);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '13px monospace';
  ctx.fillText(unlockedAbilityData.description || '', cx, cy - 8);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(unlockedAbilityData.howToUse || '', cx, cy + 24);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px monospace';
  ctx.fillText(unlockedAbilityData.subHint || '', cx, cy + 50);

  if (unlockedAbilityData.lockTimer <= 0 && Math.floor(frameCount / 16) % 2 === 0) {
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 12px monospace';
    ctx.fillText('Presiona [ENTER] o [ESPACIO] para continuar', cx, cy + 84);
  }
  ctx.textAlign = 'left';
}

function drawPhoneMenu() {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;
  const phoneW = 360;
  const phoneH = 420;
  const left = cx - phoneW / 2;
  const top = cy - phoneH / 2;

  ctx.fillStyle = 'rgba(9, 13, 22, 0.8)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(left, top, phoneW, phoneH);
  ctx.strokeStyle = '#00f5d4';
  ctx.lineWidth = 3;
  ctx.strokeRect(left, top, phoneW, phoneH);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(left + 10, top + 10, phoneW - 20, 36);
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CRONOS OS v4.2', left + 20, top + 32);

  ctx.fillStyle = player.battery <= 20 ? '#ff4d6d' : '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText(`BAT: ${player.battery}%`, left + phoneW - 85, top + 32);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 12px monospace';
  ctx.fillText(`UBICACIÓN: ${currentEra.name}`, left + 20, top + 68);

  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`PISTAS RECUPERADAS (${collectedClues.length}/4):`, left + 20, top + 96);

  if (collectedClues.length === 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '12px monospace';
    ctx.fillText('Sin archivos aún. Usa [ESPACIO] para', left + 20, top + 130);
    ctx.fillText('rastrear anomalías en cada era.', left + 20, top + 148);
  } else {
    collectedClues.forEach((item, idx) => {
      const itemY = top + 114 + idx * 62;
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(left + 16, itemY, phoneW - 32, 52);
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 1;
      ctx.strokeRect(left + 16, itemY, phoneW - 32, 52);

      ctx.fillStyle = '#00f5d4';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`✔ ${item.label} (${item.era})`, left + 24, itemY + 18);

      ctx.fillStyle = '#e2e8f0';
      ctx.font = '10px monospace';
      const shortTxt = item.text.length > 46 ? item.text.slice(0, 46) + '...' : item.text;
      ctx.fillText(shortTxt, left + 24, itemY + 37);
    });
  }

  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px monospace';
  ctx.fillText('Pulsa [M] o [TAB] para volver al juego', cx, top + phoneH - 18);
  ctx.textAlign = 'left';
}

function drawHUD() {
  const boxWidth = 18 + player.maxHp * 30;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(10, 10, boxWidth, 34);

  for (let i = 0; i < player.maxHp; i++) {
    const hx = 20 + i * 30;
    const hy = 31;
    const hasMetalCoat = i < player.armor && i < player.hp;

    if (hasMetalCoat) {
      const isScarabShield = unlockedSpecials.includes('scarab') && currentEraIndex === 1;
      ctx.font = '20px monospace';
      ctx.fillStyle = isScarabShield ? '#78350f' : '#475569';
      ctx.fillText('♥', hx + 1, hy + 1);
      ctx.fillStyle = isScarabShield ? '#facc15' : '#cbd5e1';
      ctx.fillText('♥', hx, hy);
      ctx.fillStyle = isScarabShield ? '#14b8a6' : '#f8fafc';
      ctx.fillRect(hx + 5, hy - 12, 5, 3);
    } else {
      ctx.font = '20px monospace';
      ctx.fillStyle = i < player.hp ? (hasLivingEnergy ? '#00f5d4' : '#ef4444') : '#334155';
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

  // Barra de recarga de Habilidad Especial [I]
  if (unlockedSpecials.length > 0 && equippedSpecial) {
    const sp = SPECIAL_ABILITIES[equippedSpecial];
    const isReady = specialEnergy >= specialMaxEnergy;
    const isActive = raptorFrenzyTimer > 0 || kamehameha.active;
    const activeTimer = raptorFrenzyTimer > 0 ? raptorFrenzyTimer : kamehameha.timer;
    const ratio = isActive ? (activeTimer / 180) : (specialEnergy / specialMaxEnergy);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(10, 96, 220, 34);
    ctx.strokeStyle = isReady || isActive ? sp.color : '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(10, 96, 220, 34);

    ctx.fillStyle = isReady || isActive ? sp.color : '#cbd5e1';
    ctx.font = 'bold 10px monospace';
    const switchTxt = unlockedSpecials.length > 1 ? ' [Z]' : '';
    ctx.fillText(`ESP [I]${switchTxt}: ${sp.name}`, 18, 109);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(18, 115, 204, 8);
    ctx.fillStyle = isActive ? '#facc15' : (isReady ? sp.color : '#64748b');
    ctx.fillRect(18, 115, 204 * Math.max(0, Math.min(1, ratio)), 8);
  }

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
  const specHint = unlockedSpecials.length > 0 ? ' | [I]: Especial' : '';
  ctx.fillText(`[ESPACIO]: Escanear | [J]: ${weaponLabel}${swapHint}${pickHint}${specHint} | [M]: Celular`, 18, canvas.height - 19);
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
    ctx.fillText('Has cerrado las anomalías de las 4 Eras Históricas', cx, cy - 8);
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '13px monospace';
    ctx.fillText(`Pistas recuperadas: ${collectedClues.length}/4  |  Vitalidad máxima: ${player.maxHp} ♥`, cx, cy + 22);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('Presiona [R] para jugar de nuevo  |  [ENTER] Menú principal', cx, cy + 62);
  }
  ctx.textAlign = 'left';
}
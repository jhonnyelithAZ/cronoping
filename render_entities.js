function drawProjectiles() {
  projectiles.forEach((p) => {
    if (p.kind === 'colossus_rock') {
      ctx.beginPath();
      ctx.arc(p.x + p.size / 2, p.y + p.size / 2, 10, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(245, 158, 11, 0.35)';
      ctx.fill();
      ctx.fillStyle = '#78350f';
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(p.x + 2, p.y + 2, p.size - 4, p.size - 4);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(p.x + 3, p.y + 3, 4, 4);
    } else if (p.kind === 'air_wave') {
      const cx = p.x + p.size / 2;
      const cy = p.y + p.size / 2;
      const ang = Math.atan2(p.vy, p.vx);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.arc(0, 0, 12, -1.0, 1.0);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(-3, 0, 10, -0.9, 0.9);
      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
      ctx.fillRect(p.x + 1, p.y + p.size, p.size - 2, 3);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(p.x, p.y, p.size, p.size);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(p.x + 1, p.y + 1, 3, 3);
    }
  });
}

function drawEnemyProjectiles() {
  const colossusScanned = enemies.some(e => e.alive && e.type === 'colossus' && e.patternScanned);
  const archerScanned = enemies.some(e => e.alive && e.type === 'valkyrie_archer' && e.patternScanned);
  const trexScanned = enemies.some(e => e.alive && e.type === 'trex_boss' && e.patternScanned);

  enemyProjectiles.forEach((b) => {
    const cx = b.x + b.size / 2;
    const cy = b.y + b.size / 2;

    if ((b.kind === 'arrow' && archerScanned) ||
        (b.kind === 'blue_fire' && trexScanned) ||
        (b.kind === 'rock' && colossusScanned)) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + b.vx * b.life, cy + b.vy * b.life);
      ctx.strokeStyle = b.kind === 'blue_fire' ? 'rgba(250, 204, 21, 0.75)' : 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    if (b.kind === 'sand_tornado') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(frameCount * 0.35 + (b.wobbleOffset || 0));
      ctx.fillStyle = '#d97706';
      ctx.beginPath();
      ctx.ellipse(0, 0, 14, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.ellipse(0, -2, 10, 6, 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = Math.floor(frameCount / 3) % 2 === 0 ? '#a855f7' : '#00f5d4';
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (b.kind === 'thrown_sword') {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(b.spinAngle || 0);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-4, -10, 4, 20);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(0, -4, 24, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(0, -1, 22, 2);
      ctx.restore();
    } else if (b.kind === 'blue_fire') {
      const ang = Math.atan2(b.vy, b.vx);
      const r = Math.max(22, b.size * 0.46);
      const step = 4;

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ang);

      for (let i = 0; i < 12; i++) {
        const a = (Math.PI * 2 / 12) * i;
        const isTail = Math.cos(a) < -0.2;
        const flick = Math.sin(frameCount * 0.65 + i * 2.2 + b.x) * 7;
        const dist = isTail ? r * 1.65 + flick : r * 0.72 + (i % 2) * 6;
        const px = Math.round((Math.cos(a) * dist) / step) * step;
        const py = Math.round((Math.sin(a) * dist * (isTail ? 0.68 : 0.92)) / step) * step;
        const box = isTail ? 14 : 16;

        ctx.fillStyle = '#450a0a';
        ctx.fillRect(px - box / 2 - 2, py - box / 2 - 2, box + 4, box + 4);
        ctx.fillStyle = i % 2 === 0 ? '#7f1d1d' : '#b91c1c';
        ctx.fillRect(px - box / 2, py - box / 2, box, box);
      }

      const midR = Math.round(r * 0.88 / step) * step;
      ctx.fillStyle = '#9a3412';
      ctx.fillRect(-midR - 2, -midR - 2, midR * 2 + 4, midR * 2 + 4);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(-midR, -midR, midR * 2, midR * 2);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(-midR + 4, -midR + 4, midR * 2 - 8, midR * 2 - 8);

      const coreR = Math.round(r * 0.52 / step) * step;
      ctx.fillStyle = '#facc15';
      ctx.fillRect(-coreR + 2, -coreR, coreR * 2, coreR * 2);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(-coreR + 6, -coreR + 4, coreR * 2 - 8, coreR * 2 - 8);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(2, -4, 6, 8);

      for (let s = 0; s < 5; s++) {
        const sx = -r * 1.15 - ((frameCount * 3.5 + s * 9) % 28);
        const sy = Math.sin(frameCount * 0.4 + s * 2.1) * (r * 0.8);
        ctx.fillStyle = s % 2 === 0 ? '#f97316' : '#facc15';
        ctx.fillRect(Math.round(sx / step) * step, Math.round(sy / step) * step, 4, 4);
      }

      ctx.restore();
    } else if (b.kind === 'arrow') {
      const angle = Math.atan2(b.vy, b.vx);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(-10, -1, 16, 2);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(6, -3, 5, 6);
      ctx.fillStyle = '#ef4444';
      ctx.fillRect(-12, -3, 4, 6);
      ctx.restore();
    } else if (b.kind === 'void_orb') {
      const pulseOrb = Math.sin(frameCount * 0.35 + b.x) * 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 10 + pulseOrb, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(168, 85, 247, 0.38)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#ec4899';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(cx, cy, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#00f5d4';
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
      ctx.fillRect(b.x + 2, b.y + b.size, b.size - 4, 4);

      ctx.fillStyle = '#57534e';
      ctx.fillRect(b.x, b.y + 2, b.size, b.size - 4);
      ctx.fillRect(b.x + 2, b.y, b.size - 4, b.size);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(b.x + 3, b.y + 3, b.size - 7, b.size - 7);
      ctx.fillStyle = '#e7e5e4';
      ctx.fillRect(b.x + 4, b.y + 4, 4, 3);
    }
  });
}

function drawEnemies() {
  const animFrame = Math.floor(frameCount / 10) % 2;
  const renderers = window.ENEMY_RENDERERS || {};

  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    const cx = enemy.x + enemy.size / 2;
    const cy = enemy.y + enemy.size / 2;
    const jumpZ = enemy.jumpZ || 0;
    const drawY = enemy.y - jumpZ;
    const flipX = !enemy.facingRight;

    if (renderers[enemy.type]) {
      const res = renderers[enemy.type](ctx, enemy, { cx, cy, drawY, flipX, jumpZ, animFrame });
      const skipHud = (typeof res === 'object' && res !== null) ? res.skipHud : !!enemy.dormant;
      if (res) {
        drawEnemyEffectsAndHud(enemy, cx, cy, drawY, jumpZ, skipHud);
        return;
      }
    }

    if (enemy.isOffscreen) return;

    if (enemy.type === 'raptor' && enemy.aiState === 'windup' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = Math.floor(frameCount / 3) % 2 === 0 ? '#ef4444' : '#facc15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      if (enemy.attackType === 'zigzag') {
        ctx.lineTo(enemy.zTurn1X, enemy.zTurn1Y);
        ctx.lineTo(enemy.zTurn2X, enemy.zTurn2Y);
        ctx.lineTo(enemy.zTurn2X + enemy.zDir3X * 140, enemy.zTurn2Y + enemy.zDir3Y * 140);
      } else {
        ctx.lineTo(cx + enemy.chargeDirX * 190, cy + enemy.chargeDirY * 190);
      }
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = jumpZ > 0 ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);

    let sprite, palette, pxSize = 2;
    if (enemy.type === 'void_golem') {
      sprite = animFrame === 0 ? VOID_GOLEM_1 : VOID_GOLEM_2;
      palette = VOID_GOLEM_PALETTE;
      pxSize = 2.1;
    } else if (enemy.type === 'chrono_wraith') {
      sprite = animFrame === 0 ? WRAITH_1 : WRAITH_2;
      palette = WRAITH_PALETTE;
    } else if (enemy.type === 'raptor') {
      sprite = jumpZ > 0 ? RAPTOR_2 : (animFrame === 0 ? RAPTOR_1 : RAPTOR_2);
      palette = RAPTOR_PALETTE;
      pxSize = 2.1;
    } else if (enemy.type === 'gladiator') {
      sprite = animFrame === 0 ? KNIGHT_1 : KNIGHT_2;
      palette = enemy.faction === 'blue' ? KNIGHT_BLUE_PALETTE : KNIGHT_RED_PALETTE;
    } else if (enemy.subType === 'stalker') {
      sprite = animFrame === 0 ? STALKER_1 : STALKER_2;
      palette = STALKER_PALETTE;
    } else if (enemy.subType === 'hopper') {
      sprite = jumpZ > 0 ? HOPPER_2 : (animFrame === 0 ? HOPPER_1 : HOPPER_2);
      palette = HOPPER_PALETTE;
    } else if (enemy.subType === 'scarab') {
      sprite = animFrame === 0 ? SCARAB_1 : SCARAB_2;
      palette = SCARAB_PALETTE;
    } else if (enemy.subType === 'custodian') {
      sprite = animFrame === 0 ? CUSTODIAN_1 : CUSTODIAN_2;
      palette = CUSTODIAN_PALETTE;
    } else if (enemy.type === 'guardian') {
      sprite = animFrame === 0 ? GUARDIAN_1 : GUARDIAN_2;
      palette = GUARDIAN_PALETTE;
    } else {
      sprite = animFrame === 0 ? BEAST_1 : BEAST_2;
      palette = BEAST_PALETTE;
    }

    if (enemy.subType === 'custodian' || enemy.type === 'chrono_wraith') ctx.globalAlpha = 0.85;

    if (enemy.hitFlash > 0) {
      const whitePal = {};
      Object.keys(palette).forEach(k => whitePal[k] = k === 'O' ? '#0f172a' : '#ffffff');
      drawCenteredSprite(ctx, sprite, whitePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else if (enemy.aiState === 'windup' && Math.floor(frameCount / 4) % 2 === 0) {
      const ragePal = { ...palette, G: '#ef4444', B: '#ef4444', D: '#991b1b', S: '#fca5a5', R: '#ef4444' };
      drawCenteredSprite(ctx, sprite, ragePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else {
      drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    }

    ctx.globalAlpha = 1;

    if (enemy.type === 'gladiator') {
      const isSwinging = enemy.swordTimer > 0;
      const sx = isSwinging ? cx + enemy.swordDirX * 16 : (enemy.facingRight ? enemy.x + enemy.size - 2 : enemy.x - 4);
      const sy = isSwinging ? cy + enemy.swordDirY * 16 : enemy.y + 8;

      ctx.fillStyle = isSwinging ? '#fef08a' : '#cbd5e1';
      if (isSwinging) {
        ctx.fillRect(sx - 6, sy - 6, 12, 12);
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(sx + enemy.swordDirX * 10, sy + enemy.swordDirY * 10);
        ctx.stroke();
      } else {
        ctx.fillRect(sx, sy - 6, 3, 12);
        ctx.fillStyle = '#d97706';
        ctx.fillRect(sx - 2, sy + 2, 7, 2);
      }
    }

    if (enemy.type === 'raptor' && (enemy.aiState === 'charge' || enemy.aiState === 'zCharge1' || enemy.aiState === 'zCharge2' || enemy.aiState === 'zCharge3')) {
      let dX = enemy.chargeDirX, dY = enemy.chargeDirY;
      if (enemy.aiState === 'zCharge1') { dX = enemy.zDir1X; dY = enemy.zDir1Y; }
      if (enemy.aiState === 'zCharge2') { dX = enemy.zDir2X; dY = enemy.zDir2Y; }
      if (enemy.aiState === 'zCharge3') { dX = enemy.zDir3X; dY = enemy.zDir3Y; }

      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        const offset = i * 6;
        ctx.beginPath();
        ctx.moveTo(cx + dX * 10 - dY * offset, (cy - jumpZ) + dY * 10 + dX * offset);
        ctx.lineTo(cx + dX * 26 - dY * offset, (cy - jumpZ) + dY * 26 + dX * offset);
        ctx.stroke();
      }
    }

    drawEnemyEffectsAndHud(enemy, cx, cy, drawY, jumpZ, !!enemy.dormant);
  });
}

function drawEnemyEffectsAndHud(enemy, cx, cy, drawY, jumpZ, skipHud) {
  ctx.globalAlpha = 1;

  if (enemy.interferenceTimer > 0) {
    ctx.strokeStyle = Math.floor(frameCount / 3) % 2 === 0 ? '#00f5d4' : '#38bdf8';
    ctx.lineWidth = 1.5;
    for (let s = 0; s < 3; s++) {
      const sx = enemy.x + ((frameCount * 7 + s * 13) % enemy.size);
      const sy = drawY + ((frameCount * 5 + s * 17) % enemy.size);
      ctx.beginPath();
      ctx.moveTo(sx - 3, sy);
      ctx.lineTo(sx + 1, sy - 3);
      ctx.lineTo(sx + 4, sy + 2);
      ctx.stroke();
    }
  }

  if (skipHud) return;

  const spriteH = enemy.type === 'trex_boss' ? 196 : (enemy.type === 'sandworm_boss' ? 216 : enemy.size);
  const spriteTop = drawY + enemy.size - spriteH;
  const barW = enemy.isBoss ? 72 : 28, barH = enemy.isBoss ? 6 : 4;
  const barX = cx - barW / 2;
  const barY = spriteTop < 38 ? drawY + enemy.size + 8 : spriteTop - 10;
  const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
  ctx.fillStyle = (enemy.type === 'trex_boss' || enemy.type === 'anomaly_architect') ? '#00f5d4' : (enemy.type === 'sandworm_boss' ? '#a855f7' : (enemy.isBoss ? '#f97316' : '#ef4444'));
  ctx.fillRect(barX, barY, barW * hpRatio, barH);

  if (enemy.scanned && enemy.name) {
    ctx.font = enemy.isBoss ? 'bold 10px monospace' : '9px monospace';
    ctx.textAlign = 'center';
    const textW = ctx.measureText(enemy.name).width;
    const nameY = spriteTop < 38 ? barY + 18 : barY - 5;
    ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
    ctx.fillRect(cx - textW / 2 - 3, nameY - 9, textW + 6, 12);
    ctx.fillStyle = enemy.isBoss ? '#facc15' : '#00f5d4';
    ctx.fillText(enemy.name, cx, nameY);
    ctx.textAlign = 'left';
  }
}

function drawBusterSwordShape() {
  // Pomo metálico ancho y empuñadura larga a dos manos envuelta en cuero rojo
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(2, -3.5, 4, 7);
  ctx.fillStyle = '#991b1b';
  ctx.fillRect(6, -3, 12, 6);
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(8, -2, 8, 2);

  // Guarda metálica gruesa y robusta
  ctx.fillStyle = '#475569';
  ctx.fillRect(18, -12, 5, 24);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(19, -11, 3, 22);

  // Cuerpo ancho y largo de la hoja (lomo acero oscuro + filo plateado brillante)
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(23, -8, 34, 11);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(23, 3, 34, 5);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(23, 6, 34, 2.5);

  // Dos ranuras circulares de materia cerca de la guarda
  ctx.fillStyle = '#00f5d4';
  ctx.fillRect(27, -4.5, 4, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(34, -4.5, 4, 4);

  // Punta biselada gigante
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(57, -6, 6, 9);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(57, 3, 7, 4);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(63, -2, 5, 6);
}

function drawWeapon() {
  // Habilidad Especial: Torbellino giratorio continuo de 3s estilo Link clásico
  if (greatswordSpinTimer > 0) {
    const pivotX = player.x + player.size / 2;
    const pivotY = player.y + player.size / 2;

    ctx.save();
    ctx.translate(pivotX, pivotY);

    // Aura defensiva (50% reducción de daño)
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(249, 115, 22, 0.16)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.75)';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Estela circular cortante completa de 360°
    ctx.beginPath();
    ctx.arc(0, 0, 56, greatswordSpinAngle - 2.3, greatswordSpinAngle);
    ctx.strokeStyle = 'rgba(0, 245, 212, 0.42)';
    ctx.lineWidth = 24;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(0, 0, 64, greatswordSpinAngle - 1.6, greatswordSpinAngle);
    ctx.strokeStyle = 'rgba(249, 115, 22, 0.72)';
    ctx.lineWidth = 6;
    ctx.stroke();

    // Buster Sword girando a toda velocidad
    ctx.rotate(greatswordSpinAngle);
    drawBusterSwordShape();

    ctx.restore();
    return;
  }

  // Animación de látigo de la Honda de cuero al disparar
  if (equippedWeapon === 'sling' && attack.cooldown > 8) {
    const pivotX = player.x + player.size / 2;
    const pivotY = player.y + player.size / 2;
    const spin = (18 - attack.cooldown) * 0.7;
    ctx.save();
    ctx.translate(pivotX, pivotY);
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(Math.cos(spin) * 14, Math.sin(spin) * 14, Math.cos(spin + 0.6) * 24, Math.sin(spin + 0.6) * 24);
    ctx.stroke();
    ctx.restore();
    return;
  }

  if (!attack.active) return;

  if (equippedWeapon === 'sword' || equippedWeapon === 'greatsword') {
    const isGreat = equippedWeapon === 'greatsword';
    const totalFrames = 14;
    const progress = 1 - (attack.timer / totalFrames);

    const baseAngles = {
      right: 0,
      down: Math.PI / 2,
      left: Math.PI,
      up: -Math.PI / 2
    };
    const baseAngle = baseAngles[player.facing];
    const startAngle = baseAngle - 1.1;
    const endAngle = baseAngle + 1.1;
    const currentAngle = startAngle + (endAngle - startAngle) * progress;

    const pivotX = player.x + player.size / 2;
    const pivotY = player.y + player.size / 2;

    ctx.save();
    ctx.translate(pivotX, pivotY);

    ctx.beginPath();
    ctx.arc(0, 0, isGreat ? 52 : 26, startAngle, currentAngle);
    ctx.strokeStyle = isGreat ? 'rgba(0, 245, 212, 0.38)' : 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = isGreat ? 22 : 10;
    ctx.stroke();

    ctx.rotate(currentAngle);

    if (isGreat) {
      drawBusterSwordShape();
    } else {
      // Espada de bronce clásica
      ctx.fillStyle = '#fbbf24';
      ctx.fillRect(4, -2, 3, 4);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(7, -1.5, 5, 3);

      ctx.fillStyle = '#d97706';
      ctx.fillRect(12, -6, 3, 12);

      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(15, -3, 14, 6);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(15, -1, 13, 2);
      ctx.fillStyle = '#f59e0b';
      ctx.fillRect(29, -2, 3, 4);
      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(32, -1, 2, 2);
    }

    ctx.restore();
  } else if (equippedWeapon === 'spear') {
    const box = getWeaponHitbox();
    const cx = box.x + box.w / 2;
    const cy = box.y + box.h / 2;

    if (player.facing === 'up') {
      ctx.fillStyle = '#6b4226'; ctx.fillRect(cx - 2, box.y + 12, 4, box.h - 12);
      ctx.fillStyle = '#92400e'; ctx.fillRect(cx - 1, box.y + 12, 1, box.h - 12);
      ctx.fillStyle = '#d97706'; ctx.fillRect(cx - 3, box.y + 10, 6, 3);
      ctx.fillStyle = '#64748b'; ctx.fillRect(cx - 4, box.y + 6, 8, 4);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - 3, box.y + 3, 6, 3);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(cx - 1.5, box.y, 3, 3);
    } else if (player.facing === 'down') {
      ctx.fillStyle = '#6b4226'; ctx.fillRect(cx - 2, box.y, 4, box.h - 12);
      ctx.fillStyle = '#92400e'; ctx.fillRect(cx - 1, box.y, 1, box.h - 12);
      ctx.fillStyle = '#d97706'; ctx.fillRect(cx - 3, box.y + box.h - 13, 6, 3);
      ctx.fillStyle = '#64748b'; ctx.fillRect(cx - 4, box.y + box.h - 10, 8, 4);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - 3, box.y + box.h - 6, 6, 3);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(cx - 1.5, box.y + box.h - 3, 3, 3);
    } else if (player.facing === 'left') {
      ctx.fillStyle = '#6b4226'; ctx.fillRect(box.x + 12, cy - 2, box.w - 12, 4);
      ctx.fillStyle = '#92400e'; ctx.fillRect(box.x + 12, cy - 1, box.w - 12, 1);
      ctx.fillStyle = '#d97706'; ctx.fillRect(box.x + 10, cy - 3, 3, 6);
      ctx.fillStyle = '#64748b'; ctx.fillRect(box.x + 6, cy - 4, 4, 8);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(box.x + 3, cy - 3, 3, 6);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(box.x, cy - 1.5, 3, 3);
    } else {
      ctx.fillStyle = '#6b4226'; ctx.fillRect(box.x, cy - 2, box.w - 12, 4);
      ctx.fillStyle = '#92400e'; ctx.fillRect(box.x, cy - 1, box.w - 12, 1);
      ctx.fillStyle = '#d97706'; ctx.fillRect(box.x + box.w - 13, cy - 3, 3, 6);
      ctx.fillStyle = '#64748b'; ctx.fillRect(box.x + box.w - 10, cy - 4, 4, 8);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(box.x + box.w - 6, cy - 3, 3, 6);
      ctx.fillStyle = '#e2e8f0'; ctx.fillRect(box.x + box.w - 3, cy - 1.5, 3, 3);
    }
  }
}

function drawKamehameha() {
  if (!kamehameha.active) return;

  const startX = player.x + player.size / 2 + kamehameha.dirX * 16;
  const startY = player.y + player.size / 2 + kamehameha.dirY * 16;
  const pulseW = Math.sin(frameCount * 0.65) * 5;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(kamehameha.endX, kamehameha.endY);
  ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)';
  ctx.lineWidth = 48 + pulseW;
  ctx.lineCap = 'round';
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(kamehameha.endX, kamehameha.endY);
  ctx.strokeStyle = '#00f5d4';
  ctx.lineWidth = 30 + pulseW * 0.6;
  ctx.stroke();

  ctx.beginPath();
  ctx.moveTo(startX, startY);
  ctx.lineTo(kamehameha.endX, kamehameha.endY);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 14;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(startX, startY, 20 + pulseW * 0.5, 0, Math.PI * 2);
  ctx.fillStyle = '#00f5d4';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(startX, startY, 11, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.beginPath();
  ctx.arc(kamehameha.endX, kamehameha.endY, 26 + pulseW, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 245, 212, 0.55)';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(kamehameha.endX, kamehameha.endY, 14, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();

  ctx.restore();
}

function drawOrbitingStones() {
  if (!hasColossusOrbit) return;
  const stones = getOrbitingStones();
  stones.forEach((s) => {
    if (!s.active) return;

    ctx.beginPath();
    ctx.arc(s.x, s.y, 8, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
    ctx.fill();

    ctx.fillStyle = '#78350f';
    ctx.fillRect(s.x - 5, s.y - 5, 10, 10);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(s.x - 4, s.y - 4, 8, 8);
    ctx.fillStyle = '#fde68a';
    ctx.fillRect(s.x - 2, s.y - 3, 3, 3);
  });
}

function drawPlayer() {
  if (raptorFrenzyTimer > 0) {
    raptorTrail.forEach((t) => {
      const alpha = (t.life / 16) * 0.42;
      ctx.fillStyle = `rgba(0, 245, 212, ${alpha})`;
      ctx.fillRect(t.x, t.y, player.size, player.size);
    });

    const cx = player.x + player.size / 2;
    const cy = player.y + player.size / 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.strokeStyle = '#00f5d4';
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }

  if (dash.timer > 0) {
    ctx.fillStyle = 'rgba(0, 245, 212, 0.35)';
    ctx.fillRect(player.x - dash.dirX * 10, player.y - dash.dirY * 10, player.size, player.size);
    ctx.fillStyle = 'rgba(0, 245, 212, 0.18)';
    ctx.fillRect(player.x - dash.dirX * 20, player.y - dash.dirY * 20, player.size, player.size);
  }

  if (player.invincibleTimer > 0 && dash.timer === 0 && raptorFrenzyTimer === 0 && Math.floor(frameCount / 4) % 2 === 0) return;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(player.x + 2, player.y + player.size - 3, player.size - 4, 5);

  const walkStep = player.isMoving ? Math.floor(frameCount / 8) % 2 : 0;
  let sprite = HERO_DOWN_1, flipX = false;
  if (greatswordSpinTimer > 0) {
    const spinDirs = [HERO_DOWN_1, HERO_SIDE_1, HERO_UP_1, HERO_SIDE_1];
    const dirIdx = Math.floor(frameCount / 3) % 4;
    sprite = spinDirs[dirIdx];
    flipX = dirIdx === 3;
  } else if (player.facing === 'down') sprite = walkStep === 0 ? HERO_DOWN_1 : HERO_DOWN_2;
  else if (player.facing === 'up') sprite = walkStep === 0 ? HERO_UP_1 : HERO_UP_2;
  else if (player.facing === 'right') sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2;
  else if (player.facing === 'left') { sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2; flipX = true; }

  drawCenteredSprite(ctx, sprite, HERO_PALETTE, player.x, player.y, player.size, 2, flipX, 0);

  if ((player.scarabShield || 0) > 0) {
    ctx.fillStyle = 'rgba(250, 204, 21, 0.92)';
    ctx.fillRect(player.x + 7, player.y + 8, 10, 6);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(player.x + 10, player.y + 9, 4, 4);
  } else if (player.armor > 0) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.fillRect(player.x + 7, player.y + 8, 10, 6);
  }
}
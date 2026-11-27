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
      ctx.strokeStyle = b.kind === 'blue_fire' ? 'rgba(0, 245, 212, 0.7)' : 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    if (b.kind === 'thrown_sword') {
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
      const flick = Math.sin(frameCount * 0.4 + b.x) * 3;
      ctx.beginPath();
      ctx.arc(cx, cy, 18 + flick, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.36)';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#0284c7';
      ctx.fill();

      ctx.beginPath();
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
      ctx.fillStyle = '#e0f2fe';
      ctx.fill();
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

function drawTrexFlameCone(enemy, cx, cy) {
  // Origen adelantado exactamente dentro de las fauces abiertas del T-Rex
  const mouthX = cx + (enemy.facingRight ? 102 : -102);
  const mouthY = cy - 98;
  const ang = Math.atan2(enemy.flameDirY || 0, enemy.flameDirX || (enemy.facingRight ? 1 : -1));

  // Si está cargando el aliento (flameWindup), muestra brasas acumulándose dentro de la boca
  if (enemy.aiState === 'flameWindup') {
    const pulse = 12 + Math.sin(frameCount * 0.6) * 4;
    ctx.save();
    ctx.beginPath();
    ctx.arc(mouthX, mouthY, pulse, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(56, 189, 248, 0.6)';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(mouthX, mouthY, pulse * 0.55, 0, Math.PI * 2);
    ctx.fillStyle = '#fef08a';
    ctx.fill();
    ctx.restore();
    return;
  }

  // Escala final amplia (310px de largo y apertura ancha)
  const scale = Math.max(0.18, enemy.flameScale || 1);
  const length = 310 * scale;
  const outerHalf = 115 * Math.max(0.45, scale);
  const innerHalf = 82 * Math.max(0.45, scale);

  ctx.save();
  ctx.translate(mouthX, mouthY);
  ctx.rotate(ang);

  // Cono exterior azul eléctrico amplio
  ctx.beginPath();
  ctx.moveTo(0, -12);
  ctx.lineTo(length, -outerHalf);
  ctx.lineTo(length + 18 * scale, 0);
  ctx.lineTo(length, outerHalf);
  ctx.lineTo(0, 12);
  ctx.closePath();
  const blueGrad = ctx.createLinearGradient(0, 0, length, 0);
  blueGrad.addColorStop(0, 'rgba(56, 189, 248, 0.85)');
  blueGrad.addColorStop(0.6, 'rgba(14, 165, 233, 0.55)');
  blueGrad.addColorStop(1, 'rgba(56, 189, 248, 0.05)');
  ctx.fillStyle = blueGrad;
  ctx.fill();

  // Cono medio de fuego normal (amarillo / naranja / rojo)
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(length * 0.88, -innerHalf);
  ctx.lineTo(length * 0.95, 0);
  ctx.lineTo(length * 0.88, innerHalf);
  ctx.lineTo(0, 8);
  ctx.closePath();
  const fireGrad = ctx.createLinearGradient(0, 0, length * 0.9, 0);
  fireGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
  fireGrad.addColorStop(0.35, 'rgba(249, 115, 22, 0.88)');
  fireGrad.addColorStop(0.8, 'rgba(220, 38, 38, 0.65)');
  fireGrad.addColorStop(1, 'rgba(220, 38, 38, 0.05)');
  ctx.fillStyle = fireGrad;
  ctx.fill();

  // Llamaradas turbulentas mezclando azul cian y fuego naranja/amarillo
  const count = Math.max(10, Math.round(28 * scale));
  for (let i = 0; i < count; i++) {
    const t = ((frameCount * 8 + i * 29) % Math.max(24, length)) / Math.max(24, length);
    const fx = t * length;
    const maxSpread = 12 + t * innerHalf;
    const wave = Math.sin(frameCount * 0.35 + i * 1.9) * maxSpread * 0.78;
    const radius = (8 + t * 20) * Math.max(0.5, scale);

    ctx.beginPath();
    ctx.arc(fx, wave, radius, 0, Math.PI * 2);
    if (i % 3 === 0) {
      ctx.fillStyle = 'rgba(0, 245, 212, 0.55)';
    } else if (i % 3 === 1) {
      ctx.fillStyle = 'rgba(251, 146, 60, 0.65)';
    } else {
      ctx.fillStyle = 'rgba(254, 240, 138, 0.72)';
    }
    ctx.fill();
  }

  ctx.restore();
}

function drawEnemies() {
  const animFrame = Math.floor(frameCount / 10) % 2;
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    const cx = enemy.x + enemy.size / 2, cy = enemy.y + enemy.size / 2;
    const jumpZ = enemy.jumpZ || 0;

    if (enemy.type === 'greatsword_boss' && enemy.phase === 2 && enemy.aiState === 'p2_warn') {
      const blink = Math.floor(frameCount / 3) % 2 === 0;
      ctx.fillStyle = blink ? 'rgba(239, 68, 68, 0.42)' : 'rgba(250, 204, 21, 0.25)';
      if (enemy.chariotAxis === 'h') {
        ctx.fillRect(TILE_SIZE, enemy.chariotLaneY - 6, MAP_WIDTH - TILE_SIZE * 2, enemy.size + 12);
      } else {
        ctx.fillRect(enemy.chariotLaneX - 6, TILE_SIZE, enemy.size + 12, MAP_HEIGHT - TILE_SIZE * 2);
      }
      return;
    }

    if (enemy.isOffscreen) return;

    if ((enemy.type === 'colossus' || (enemy.type === 'greatsword_boss' && enemy.phase === 1)) && enemy.isAirborne) {
      const pulseR = enemy.type === 'colossus' ? 124 : 48;
      ctx.beginPath();
      ctx.arc(cx, cy, pulseR, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 4) % 2 === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(220, 38, 38, 0.14)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      const maxT = enemy.type === 'colossus' ? 72 : 58;
      const shadowScale = Math.max(0.45, 1 - (enemy.stateTimer / maxT) * 0.55);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 32 * shadowScale, 16 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fill();
      return;
    }

    if (enemy.type === 'anomaly_architect' && enemy.aiState === 'blinkWarn') {
      ctx.beginPath();
      ctx.arc(enemy.blinkTargetX + enemy.size / 2, enemy.blinkTargetY + enemy.size / 2, 68, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 3) % 2 === 0 ? 'rgba(244, 63, 94, 0.32)' : 'rgba(0, 245, 212, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (enemy.type === 'anomaly_architect' && enemy.aiState === 'crossWarn') {
      ctx.save();
      ctx.strokeStyle = 'rgba(244, 63, 94, 0.65)';
      ctx.lineWidth = 12;
      [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4].forEach((ang) => {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * 520, cy + Math.sin(ang) * 520);
        ctx.stroke();
      });
      ctx.restore();
    }

    if (enemy.type === 'greatsword_boss' && enemy.phase === 1 && enemy.aiState === 'asteriskWarn') {
      ctx.save();
      ctx.strokeStyle = Math.floor(frameCount / 3) % 2 === 0 ? 'rgba(239, 68, 68, 0.65)' : 'rgba(250, 204, 21, 0.45)';
      ctx.lineWidth = 14;
      for (let a = 0; a < 8; a++) {
        const ang = (Math.PI / 4) * a;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + Math.cos(ang) * 750, cy + Math.sin(ang) * 750);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (enemy.type === 'greatsword_boss' && enemy.phase === 1 && enemy.patternScanned) {
      if (enemy.aiState === 'meleeWindup' || enemy.aiState === 'slashWindup') {
        const len = enemy.aiState === 'slashWindup' ? 165 : 75;
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + enemy.slashDirX * len, cy + enemy.slashDirY * len);
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
      } else if (enemy.aiState === 'throwWindup') {
        ctx.save();
        ctx.setLineDash([6, 6]);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + enemy.throwDirX * 260, cy + enemy.throwDirY * 260);
        ctx.strokeStyle = '#facc15';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }
    }

    if (enemy.type === 'trex_boss' && enemy.aiState === 'chargeWindup' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.chargeDirX * 420, cy + enemy.chargeDirY * 420);
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    if (enemy.type === 'trex_boss' && (enemy.aiState === 'tailWindup' || enemy.aiState === 'tailWhip')) {
      ctx.beginPath();
      ctx.arc(cx, cy, 135, 0, Math.PI * 2);
      ctx.fillStyle = enemy.aiState === 'tailWhip' ? 'rgba(0, 245, 212, 0.32)' : 'rgba(239, 68, 68, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    if (enemy.type === 'mace_boss' && (enemy.aiState === 'windup' || enemy.aiState === 'spin') && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.spinDirX * 180, cy + enemy.spinDirY * 180);
      ctx.strokeStyle = '#facc15';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    if ((enemy.type === 'valkyrie_archer' && enemy.aiState === 'aim' && enemy.patternScanned) ||
        (enemy.type === 'valkyrie_lancer' && enemy.aiState === 'windup' && enemy.patternScanned)) {
      const dX = enemy.type === 'valkyrie_archer' ? enemy.aimDirX : enemy.lungeDirX;
      const dY = enemy.type === 'valkyrie_archer' ? enemy.aimDirY : enemy.lungeDirY;
      const len = enemy.type === 'valkyrie_archer' ? 320 : 140;
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + dX * len, cy + dY * len);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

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

    if (enemy.type === 'colossus' && enemy.aiState === 'rockWindup' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.rockDirX * 360, cy + enemy.rockDirY * 360);
      ctx.strokeStyle = Math.floor(frameCount / 3) % 2 === 0 ? '#ef4444' : '#facc15';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }

    if (enemy.type === 'colossus' && enemy.aiState === 'windup') {
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 4) % 2 === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(250, 204, 21, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (enemy.type === 'colossus' && enemy.aiState === 'slam' && enemy.spikes) {
      enemy.spikes.forEach((s) => {
        ctx.fillStyle = '#475569';
        ctx.fillRect(s.x - 7, s.y - 6, 14, 14);
        ctx.fillStyle = '#94a3b8';
        ctx.fillRect(s.x - 5, s.y - 14, 10, 12);
        ctx.fillStyle = '#e2e8f0';
        ctx.fillRect(s.x - 2, s.y - 20, 4, 8);
      });
    }

    ctx.fillStyle = jumpZ > 0 ? 'rgba(0, 0, 0, 0.5)' : 'rgba(0, 0, 0, 0.38)';
    if (enemy.type === 'trex_boss') {
      ctx.fillRect(enemy.x - 58, enemy.y + enemy.size - 6, enemy.size + 116, 12);
    } else if (enemy.type === 'colossus') {
      ctx.fillRect(enemy.x - 24, enemy.y + enemy.size - 6, enemy.size + 48, 10);
    } else {
      ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);
    }

    const drawY = enemy.y - jumpZ;
    const flipX = !enemy.facingRight;

    // Renderizado de cuerpo completo (196px consistentes) para las 5 poses del T-Rex
    if (enemy.type === 'trex_boss' && TREX_POSES.idle.ready) {
      let poseKey = 'idle';
      if (enemy.aiState === 'stunned') {
        poseKey = 'stunned';
      } else if (enemy.aiState === 'chargeWindup' || enemy.aiState === 'charge') {
        poseKey = 'charge';
      } else if (enemy.aiState === 'flameWindup' || enemy.aiState === 'flameBreath' || enemy.aiState === 'rapidFireballs') {
        poseKey = 'fire';
      } else if (enemy.aiState === 'tailWindup' || enemy.aiState === 'tailWhip') {
        poseKey = 'tail';
      }

      const pose = (TREX_POSES[poseKey] && TREX_POSES[poseKey].ready)
        ? TREX_POSES[poseKey]
        : TREX_POSES.idle;

      const targetH = 196;
      const targetW = Math.round(targetH * (pose.w / pose.h));
      const bobY = (poseKey === 'idle' && animFrame === 1) ? -3 : 0;
      const offsetX = poseKey === 'fire' ? targetW * 0.16 : 0;

      ctx.save();
      ctx.translate(cx, drawY + enemy.size + bobY);
      if (flipX) ctx.scale(-1, 1);

      ctx.globalCompositeOperation = 'source-over';
      if (enemy.hitFlash > 0) {
        ctx.filter = 'brightness(2.4)';
      }

      ctx.drawImage(pose.img, -targetW / 2 + offsetX, -targetH, targetW, targetH);
      ctx.restore();

      if (enemy.aiState === 'flameWindup' || enemy.aiState === 'flameBreath') {
        drawTrexFlameCone(enemy, cx, cy);
      }
    } else {
      let sprite, palette, pxSize = 2;
      if (enemy.type === 'colossus') {
        sprite = enemy.dormant ? COLOSSUS_1 : (animFrame === 0 ? COLOSSUS_1 : COLOSSUS_2);
        palette = enemy.dormant
          ? { O: '#0f172a', G: '#64748b', B: '#475569', D: '#334155', S: '#94a3b8', E: '#1e293b', C: '#0f172a', T: '#475569', R: '#334155', F: '#475569', Y: '#64748b' }
          : COLOSSUS_PALETTE;
        pxSize = 4.2;
      } else if (enemy.type === 'anomaly_architect') {
        sprite = animFrame === 0 ? ARCHITECT_1 : ARCHITECT_2;
        palette = ARCHITECT_PALETTE;
        pxSize = 3.2;
      } else if (enemy.type === 'void_golem') {
        sprite = animFrame === 0 ? VOID_GOLEM_1 : VOID_GOLEM_2;
        palette = VOID_GOLEM_PALETTE;
        pxSize = 2.1;
      } else if (enemy.type === 'chrono_wraith') {
        sprite = animFrame === 0 ? WRAITH_1 : WRAITH_2;
        palette = WRAITH_PALETTE;
        pxSize = 2;
      } else if (enemy.type === 'mace_boss') {
        sprite = animFrame === 0 ? MACE_BOSS_1 : MACE_BOSS_2;
        palette = MACE_BOSS_PALETTE;
        pxSize = 2.1;
      } else if (enemy.type === 'valkyrie_archer') {
        sprite = animFrame === 0 ? ARCHER_1 : ARCHER_2;
        palette = ARCHER_PALETTE;
        pxSize = 2;
      } else if (enemy.type === 'valkyrie_lancer') {
        sprite = animFrame === 0 ? LANCER_1 : LANCER_2;
        palette = LANCER_PALETTE;
        pxSize = 2;
      } else if (enemy.type === 'greatsword_boss') {
        if (enemy.phase === 1) {
          sprite = animFrame === 0 ? GREATSWORD_1 : GREATSWORD_2;
          palette = GREATSWORD_PALETTE;
          pxSize = 2.3;
        } else {
          sprite = animFrame === 0 ? CHAMPION_BARE_1 : CHAMPION_BARE_2;
          palette = CHAMPION_BARE_PALETTE;
          pxSize = 2.1;
        }
      } else if (enemy.type === 'raptor') {
        sprite = jumpZ > 0 ? RAPTOR_2 : (animFrame === 0 ? RAPTOR_1 : RAPTOR_2);
        palette = RAPTOR_PALETTE;
        pxSize = 2.1;
      } else if (enemy.type === 'gladiator') {
        sprite = animFrame === 0 ? KNIGHT_1 : KNIGHT_2;
        palette = enemy.faction === 'blue' ? KNIGHT_BLUE_PALETTE : KNIGHT_RED_PALETTE;
        pxSize = 2;
      } else if (enemy.subType === 'stalker') {
        sprite = animFrame === 0 ? STALKER_1 : STALKER_2;
        palette = STALKER_PALETTE;
        pxSize = 2;
      } else if (enemy.subType === 'hopper') {
        sprite = jumpZ > 0 ? HOPPER_2 : (animFrame === 0 ? HOPPER_1 : HOPPER_2);
        palette = HOPPER_PALETTE;
        pxSize = 2;
      } else if (enemy.subType === 'scarab') {
        sprite = animFrame === 0 ? SCARAB_1 : SCARAB_2;
        palette = SCARAB_PALETTE;
        pxSize = 2;
      } else if (enemy.subType === 'custodian') {
        sprite = animFrame === 0 ? CUSTODIAN_1 : CUSTODIAN_2;
        palette = CUSTODIAN_PALETTE;
        pxSize = 2;
      } else if (enemy.type === 'guardian') {
        sprite = animFrame === 0 ? GUARDIAN_1 : GUARDIAN_2;
        palette = GUARDIAN_PALETTE;
        pxSize = 2;
      } else {
        sprite = animFrame === 0 ? BEAST_1 : BEAST_2;
        palette = BEAST_PALETTE;
        pxSize = 2;
      }

      if (enemy.subType === 'custodian' || enemy.type === 'chrono_wraith') ctx.globalAlpha = 0.85;

      if (enemy.type === 'greatsword_boss' && enemy.phase === 2) {
        const horseSpr = animFrame === 0 ? HORSE_1 : HORSE_2;
        const hOffset = enemy.facingRight ? 28 : -28;
        drawCenteredSprite(ctx, horseSpr, HORSE_PALETTE, enemy.x + hOffset, enemy.y - 10, enemy.size, 2, flipX, jumpZ);
        drawCenteredSprite(ctx, horseSpr, HORSE_PALETTE, enemy.x + hOffset, enemy.y + 10, enemy.size, 2, flipX, jumpZ);

        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + hOffset, cy - 4);
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + hOffset, cy + 12);
        ctx.stroke();

        ctx.fillStyle = '#78350f';
        ctx.fillRect(enemy.x + 2, enemy.y + 10, enemy.size - 4, enemy.size - 10);
        ctx.strokeStyle = '#eab308';
        ctx.lineWidth = 2;
        ctx.strokeRect(enemy.x + 2, enemy.y + 10, enemy.size - 4, enemy.size - 10);
      }

      if (enemy.hitFlash > 0) {
        const whitePal = {};
        Object.keys(palette).forEach(k => whitePal[k] = k === 'O' ? '#0f172a' : '#ffffff');
        drawCenteredSprite(ctx, sprite, whitePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
      } else if ((enemy.aiState === 'windup' || enemy.aiState === 'rockWindup' || enemy.aiState === 'jumpWindup' || enemy.aiState === 'chargeWindup' || enemy.aiState === 'meleeWindup' || enemy.aiState === 'slashWindup' || enemy.aiState === 'p3_lungeWindup' || enemy.aiState === 'volleyWindup') &&
                 Math.floor(frameCount / 4) % 2 === 0) {
        const ragePal = (enemy.type === 'colossus' || enemy.type === 'anomaly_architect')
          ? { ...palette, E: '#ef4444', C: '#a855f7', Y: '#ef4444', S: '#fca5a5', W: '#ef4444' }
          : { ...palette, G: '#ef4444', B: '#ef4444', D: '#991b1b', S: '#fca5a5', R: '#ef4444' };
        drawCenteredSprite(ctx, sprite, ragePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
      } else {
        drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
      }
    }

    ctx.globalAlpha = 1;

    if (enemy.type === 'trex_boss' && enemy.aiState !== 'stunned') {
      ctx.beginPath();
      ctx.arc(cx, cy, 62, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.42)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (enemy.type === 'trex_boss' && enemy.aiState === 'stunned') {
      for (let st = 0; st < 4; st++) {
        const sa = frameCount * 0.16 + (Math.PI * 2 / 4) * st;
        const sx = cx + Math.cos(sa) * 30;
        const sy = enemy.y - 96 + Math.sin(sa) * 5;
        ctx.fillStyle = '#c084fc';
        ctx.fillRect(sx - 3, sy - 3, 6, 6);
      }
    }

    if (enemy.type === 'greatsword_boss' && enemy.phase === 3) {
      const shieldX = enemy.facingRight ? enemy.x + enemy.size - 4 : enemy.x - 6;
      ctx.fillStyle = enemy.shieldFlash > 0 ? '#ffffff' : '#64748b';
      ctx.fillRect(shieldX, enemy.y + 6, 10, 18);
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(shieldX, enemy.y + 6, 10, 18);

      const swordX = enemy.facingRight ? enemy.x - 4 : enemy.x + enemy.size + 2;
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(swordX, enemy.y + 4, 3, 16);

      if (enemy.aiState === 'p3_stunned') {
        for (let st = 0; st < 3; st++) {
          const sa = frameCount * 0.15 + (Math.PI * 2 / 3) * st;
          const sx = cx + Math.cos(sa) * 14;
          const sy = enemy.y - 12 + Math.sin(sa) * 4;
          ctx.fillStyle = '#facc15';
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }
      }
    }

    if (enemy.type === 'mace_boss') {
      const distMace = enemy.aiState === 'spin' ? 38 : 20;
      const mx = cx + Math.cos(enemy.maceAngle || 0) * distMace;
      const my = cy + Math.sin(enemy.maceAngle || 0) * distMace;

      if (enemy.aiState === 'spin') {
        ctx.beginPath();
        ctx.arc(cx, cy, 42, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(250, 204, 21, 0.35)';
        ctx.lineWidth = 4;
        ctx.stroke();
      }

      ctx.strokeStyle = '#94a3b8';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(mx, my);
      ctx.stroke();

      ctx.fillStyle = '#1e293b';
      ctx.beginPath(); ctx.arc(mx, my, 8, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(mx - 10, my - 1, 20, 2);
      ctx.fillRect(mx - 1, my - 10, 2, 20);

      if (enemy.aiState === 'dizzy') {
        for (let st = 0; st < 3; st++) {
          const sa = frameCount * 0.14 + (Math.PI * 2 / 3) * st;
          const sx = cx + Math.cos(sa) * 14;
          const sy = enemy.y - 12 + Math.sin(sa) * 4;
          ctx.fillStyle = '#facc15';
          ctx.fillRect(sx - 2, sy - 2, 4, 4);
        }
      }
    }

    if (enemy.type === 'valkyrie_archer') {
      const bx = enemy.facingRight ? enemy.x + enemy.size : enemy.x - 4;
      ctx.strokeStyle = '#eab308';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(bx, cy, 9, enemy.facingRight ? -1.2 : 1.9, enemy.facingRight ? 1.2 : 4.3);
      ctx.stroke();
    }

    if (enemy.type === 'valkyrie_lancer') {
      const lx = enemy.aiState === 'lunge' ? cx + enemy.lungeDirX * 28 : (enemy.facingRight ? enemy.x + enemy.size + 14 : enemy.x - 14);
      const ly = enemy.aiState === 'lunge' ? cy + enemy.lungeDirY * 28 : cy;
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(lx, ly);
      ctx.stroke();
    }

    if (enemy.type === 'greatsword_boss' && enemy.phase === 1 && enemy.aiState !== 'throwWindup') {
      ctx.save();
      ctx.translate(cx, cy);
      const isSwinging = enemy.aiState === 'meleeSwing' || enemy.aiState === 'slashSwing';
      const swordAngle = isSwinging
        ? Math.atan2(enemy.slashDirY, enemy.slashDirX)
        : (enemy.facingRight ? -0.45 : Math.PI + 0.45);

      if (isSwinging) {
        ctx.beginPath();
        ctx.arc(0, 0, 46, swordAngle - 0.9, swordAngle + 0.9);
        ctx.strokeStyle = 'rgba(249, 115, 22, 0.55)';
        ctx.lineWidth = 12;
        ctx.stroke();
      }

      ctx.rotate(swordAngle);
      ctx.fillStyle = '#f97316';
      ctx.fillRect(10, -8, 4, 16);
      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(14, -4, 34, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(14, -1, 32, 2);
      ctx.restore();
    }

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

    if (enemy.type === 'colossus' && enemy.aiState === 'rockWindup') {
      ctx.fillStyle = '#57534e';
      ctx.fillRect(cx - 8, enemy.y - 68, 16, 14);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(cx - 5, enemy.y - 66, 10, 9);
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

    if (enemy.dormant) return;

    const spriteH = enemy.type === 'trex_boss' ? 196 : enemy.size;
    const spriteTop = drawY + enemy.size - spriteH;
    const barW = enemy.isBoss ? 72 : 28, barH = enemy.isBoss ? 6 : 4;
    const barX = cx - barW / 2;
    const barY = spriteTop < 38 ? drawY + enemy.size + 8 : spriteTop - 10;
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = (enemy.type === 'trex_boss' || enemy.type === 'anomaly_architect') ? '#00f5d4' : (enemy.isBoss ? '#f97316' : '#ef4444');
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
  });
}

function drawWeapon() {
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
    ctx.arc(0, 0, isGreat ? 34 : 26, startAngle, currentAngle);
    ctx.strokeStyle = isGreat ? 'rgba(56, 189, 248, 0.45)' : 'rgba(253, 224, 71, 0.35)';
    ctx.lineWidth = isGreat ? 14 : 10;
    ctx.stroke();

    ctx.rotate(currentAngle);

    if (isGreat) {
      ctx.fillStyle = '#f97316';
      ctx.fillRect(4, -2.5, 4, 5);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(8, -2, 5, 4);
      ctx.fillStyle = '#ea580c';
      ctx.fillRect(13, -8, 4, 16);

      ctx.fillStyle = '#cbd5e1';
      ctx.fillRect(17, -4, 22, 8);
      ctx.fillStyle = '#fef08a';
      ctx.fillRect(17, -1.5, 21, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(39, -2.5, 4, 5);
    } else {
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
      ctx.fillStyle = '#5c3a21'; ctx.fillRect(cx - 2, box.y + 11, 4, box.h - 11);
      ctx.fillStyle = '#92400e'; ctx.fillRect(cx - 1, box.y + 11, 1, box.h - 11);
      ctx.fillStyle = '#d97706'; ctx.fillRect(cx - 3, box.y + 10, 6, 3);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - 4, box.y + 6, 8, 4);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cx - 3, box.y + 3, 6, 3);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 1, box.y, 2, 3);
    } else if (player.facing === 'down') {
      ctx.fillStyle = '#5c3a21'; ctx.fillRect(cx - 2, box.y, 4, box.h - 11);
      ctx.fillStyle = '#92400e'; ctx.fillRect(cx - 1, box.y, 1, box.h - 11);
      ctx.fillStyle = '#d97706'; ctx.fillRect(cx - 3, box.y + box.h - 13, 6, 3);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(cx - 4, box.y + box.h - 10, 8, 4);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(cx - 3, box.y + box.h - 6, 6, 3);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(cx - 1, box.y + box.h - 3, 2, 3);
    } else if (player.facing === 'left') {
      ctx.fillStyle = '#5c3a21'; ctx.fillRect(box.x + 11, cy - 2, box.w - 11, 4);
      ctx.fillStyle = '#92400e'; ctx.fillRect(box.x + 11, cy - 1, box.w - 11, 1);
      ctx.fillStyle = '#d97706'; ctx.fillRect(box.x + 10, cy - 3, 3, 6);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(box.x + 6, cy - 4, 4, 8);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(box.x + 3, cy - 3, 3, 6);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(box.x, cy - 1, 3, 2);
    } else {
      ctx.fillStyle = '#5c3a21'; ctx.fillRect(box.x, cy - 2, box.w - 11, 4);
      ctx.fillStyle = '#92400e'; ctx.fillRect(box.x, cy - 1, box.w - 11, 1);
      ctx.fillStyle = '#d97706'; ctx.fillRect(box.x + box.w - 13, cy - 3, 3, 6);
      ctx.fillStyle = '#94a3b8'; ctx.fillRect(box.x + box.w - 10, cy - 4, 4, 8);
      ctx.fillStyle = '#cbd5e1'; ctx.fillRect(box.x + box.w - 6, cy - 3, 3, 6);
      ctx.fillStyle = '#f8fafc'; ctx.fillRect(box.x + box.w - 3, cy - 1, 3, 2);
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
  if (player.facing === 'down') sprite = walkStep === 0 ? HERO_DOWN_1 : HERO_DOWN_2;
  else if (player.facing === 'up') sprite = walkStep === 0 ? HERO_UP_1 : HERO_UP_2;
  else if (player.facing === 'right') sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2;
  else if (player.facing === 'left') { sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2; flipX = true; }

  drawCenteredSprite(ctx, sprite, HERO_PALETTE, player.x, player.y, player.size, 2, flipX, 0);

  if (player.armor > 0) {
    ctx.fillStyle = 'rgba(226, 232, 240, 0.9)';
    ctx.fillRect(player.x + 7, player.y + 8, 10, 6);
  }
}
// enemies/bosses/architect_boss.js
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

(function () {
  // 1. SPAWN DEL JEFE FINAL
  window.spawnEra4Architect = function () {
    if (era4ArchitectSpawned) return;
    era4ArchitectSpawned = true;

    enemies.push({
      type: 'anomaly_architect',
      subType: 'anomaly_architect',
      name: 'ARQUITECTO DE LA ANOMALÍA',
      isBoss: true,
      guardsClue: true,
      x: 23 * TILE_SIZE,
      y: 5 * TILE_SIZE,
      size: 56,
      speed: 1.65,
      hp: 22,
      maxHp: 22,
      damage: 1,
      alive: true,
      dormant: false,
      isAirborne: false,
      isOffscreen: false,
      orbitHitCooldown: 0,
      frenzyHitCooldown: 0,
      kamehamehaHitCooldown: 0,
      interferenceTimer: 0,
      spikes: [],
      scanned: true,
      patternScanned: false,
      hitFlash: 0,
      shieldFlash: 0,
      facingRight: true,
      aiState: 'chase',
      stateTimer: 0,
      volleyCooldown: 65,
      blinkCooldown: 120,
      crossCooldown: 155
    });

    triggerAbilityUnlock({
      badge: '¡ENTIDADES DE FALLA PURGADAS!',
      title: 'ARQUITECTO DE LA ANOMALÍA',
      color: '#00f5d4',
      description: 'El creador de las grietas temporales desciende en el santuario norte.',
      howToUse: 'ESQUIVA SUS ORBES Y GRIETAS EN X — Derrótalo para absorber su poder',
      subHint: 'Al vencerlo obtendrás Energía Viviente.'
    });
  };

  // 2. RECOMPENSA AL DERROTARLO
  window.ON_ENEMY_DEFEAT.anomaly_architect = function (enemy) {
    barbedWires = [];
    enemyProjectiles = [];
    hasLivingEnergy = true;
    livingEnergyRegenTimer = 0;
    unlockSpecialAbility('architect');

    clue.x = enemy.x + enemy.size / 2 - clue.size / 2;
    clue.y = enemy.y + enemy.size / 2 - clue.size / 2;
    clue.revealed = true;

    triggerAbilityUnlock({
      badge: '¡ANOMALÍA MAESTRA ABSORBIDA!',
      title: 'ENERGÍA VIVIENTE [I]',
      color: '#00f5d4',
      description: 'Pasiva: Regenera tus corazones poco a poco. Especial [I]: Ráfaga de energía (3s).',
      howToUse: 'PULSA [I] PARA DISPARAR EL RAYO — Destruye bloques tras 1s de impacto',
      subHint: 'Recoge el Núcleo Cronos Omega y cruza la brecha norte.'
    });
  };

  // 3. INTELIGENCIA ARTIFICIAL DEL ARQUITECTO
  window.ENEMY_AI.anomaly_architect = function (enemy, { cx, cy, px, py, dx, dist, dirX, dirY, slowFactor }) {
    if (enemy.volleyCooldown === undefined) enemy.volleyCooldown = 65;
    if (enemy.blinkCooldown === undefined) enemy.blinkCooldown = 120;
    if (enemy.crossCooldown === undefined) enemy.crossCooldown = 155;

    if (enemy.volleyCooldown > 0) enemy.volleyCooldown--;
    if (enemy.blinkCooldown > 0) enemy.blinkCooldown--;
    if (enemy.crossCooldown > 0) enemy.crossCooldown--;

    if (enemy.aiState === 'chase') {
      enemy.facingRight = dx >= 0;
      const moveSpd = enemy.speed * slowFactor;
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      if (enemy.volleyCooldown <= 0 && dist < 480) {
        enemy.aiState = 'volleyWindup';
        enemy.stateTimer = 28;
        playTone(380, 'sawtooth', 0.14, 0.14, 760);
      } else if (enemy.blinkCooldown <= 0 && dist < 460) {
        enemy.aiState = 'blinkWarn';
        enemy.stateTimer = 42;
        enemy.blinkTargetX = Math.max(TILE_SIZE * 2, Math.min(MAP_WIDTH - TILE_SIZE * 3 - enemy.size, px - enemy.size / 2));
        enemy.blinkTargetY = Math.max(TILE_SIZE * 2, Math.min(MAP_HEIGHT - TILE_SIZE * 3 - enemy.size, py - enemy.size / 2));
        playTone(540, 'sine', 0.18, 0.14, 220);
      } else if (enemy.crossCooldown <= 0 && dist < 440) {
        enemy.aiState = 'crossWarn';
        enemy.stateTimer = 44;
        playSound('roar');
      }
    } else if (enemy.aiState === 'volleyWindup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        const count = 8;
        const offsetAngle = (frameCount * 0.05) % (Math.PI * 2);
        for (let i = 0; i < count; i++) {
          const ang = offsetAngle + (Math.PI * 2 / count) * i;
          enemyProjectiles.push({
            kind: 'void_orb',
            x: cx + Math.cos(ang) * 28 - 8,
            y: cy + Math.sin(ang) * 28 - 8,
            size: 16,
            vx: Math.cos(ang) * 4.6,
            vy: Math.sin(ang) * 4.6,
            damage: 1,
            life: 120
          });
        }
        playSound('pulse');
        enemy.aiState = 'chase';
        enemy.volleyCooldown = 115;
      }
    } else if (enemy.aiState === 'blinkWarn') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.x = enemy.blinkTargetX;
        enemy.y = enemy.blinkTargetY;
        screenShakeTimer = 12;
        playSound('slam');

        const newCx = enemy.x + enemy.size / 2;
        const newCy = enemy.y + enemy.size / 2;
        destroyTilesAround(newCx, newCy, 56);
        if (Math.hypot(px - newCx, py - newCy) <= 68 && player.invincibleTimer === 0) {
          damagePlayer(1, 60);
        }
        enemy.aiState = 'chase';
        enemy.blinkCooldown = 165;
      }
    } else if (enemy.aiState === 'crossWarn') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        const angles = [Math.PI / 4, (3 * Math.PI) / 4, (5 * Math.PI) / 4, (7 * Math.PI) / 4];
        angles.forEach((ang) => {
          const rDirX = Math.cos(ang);
          const rDirY = Math.sin(ang);
          for (let step = 42; step < 520; step += 32) {
            const wx = cx + rDirX * step;
            const wy = cy + rDirY * step;
            if (!isInsideMapBounds(wx - 10, wy - 10, 20)) break;
            destroyTilesAround(wx, wy, 16);
            barbedWires.push({ x: wx, y: wy, w: 22, h: 22, life: 95 });
          }
        });
        playSound('slam');
        enemy.aiState = 'chase';
        enemy.crossCooldown = 195;
      }
    }
  };

  // 4. RENDERIZADO EXCLUSIVO DEL ARQUITECTO
  window.ENEMY_RENDERERS.anomaly_architect = function (ctx, enemy, { cx, cy, flipX, jumpZ, animFrame }) {
    if (enemy.aiState === 'blinkWarn') {
      ctx.beginPath();
      ctx.arc(enemy.blinkTargetX + enemy.size / 2, enemy.blinkTargetY + enemy.size / 2, 68, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 3) % 2 === 0 ? 'rgba(244, 63, 94, 0.32)' : 'rgba(0, 245, 212, 0.22)';
      ctx.fill();
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (enemy.aiState === 'crossWarn') {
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

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);

    const sprite = animFrame === 0 ? ARCHITECT_1 : ARCHITECT_2;
    const palette = ARCHITECT_PALETTE;
    const pxSize = 3.2;

    if (enemy.hitFlash > 0) {
      const whitePal = {};
      Object.keys(palette).forEach(k => whitePal[k] = k === 'O' ? '#0f172a' : '#ffffff');
      drawCenteredSprite(ctx, sprite, whitePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else if (enemy.aiState === 'volleyWindup' && Math.floor(frameCount / 4) % 2 === 0) {
      const ragePal = { ...palette, E: '#ef4444', C: '#a855f7', Y: '#ef4444', S: '#fca5a5', W: '#ef4444' };
      drawCenteredSprite(ctx, sprite, ragePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else {
      drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    }

    return { handled: true, skipHud: false };
  };
})();
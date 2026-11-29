// enemies/bosses/colossus_boss.js
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

(function () {
  // 1. RECOMPENSA AL DERROTAR AL COLOSO DE BRONCE
  window.ON_ENEMY_DEFEAT.colossus = function (enemy) {
    clue.x = enemy.x + enemy.size / 2 - clue.size / 2;
    clue.y = enemy.y + enemy.size / 2 - clue.size / 2;
    clue.revealed = true;
    enemyProjectiles = [];
    hasColossusOrbit = true;
    initOrbitStones();
    unlockSpecialAbility('colossus');
    triggerAbilityUnlock({
      badge: 'ANOMALÍA TEMPORAL ABSORBIDA',
      title: 'ÓRBITA TELÚRICA',
      color: '#fbbf24',
      description: 'Tres rocas gravitacionales orbitan a tu alrededor y estallan al golpear.',
      howToUse: 'PASIVA + [I] LLUVIA DE METEOROS',
      subHint: '¡La pista de Fibra Óptica cayó al suelo! Recógela y avanza hacia la brecha.'
    });
  };

  // 2. INTELIGENCIA ARTIFICIAL DEL COLOSO DE BRONCE
  window.ENEMY_AI.colossus = function (enemy, { cx, cy, px, py, dist, dirX, dirY, slowFactor }) {
    if (enemy.rockCooldown === undefined) enemy.rockCooldown = 50;
    if (enemy.jumpCooldown === undefined) enemy.jumpCooldown = 140;

    if (enemy.aiState === 'chase') {
      enemy.isAirborne = false;
      if (enemy.chargeCooldown > 0) enemy.chargeCooldown--;
      if (enemy.rockCooldown > 0) enemy.rockCooldown--;
      if (enemy.jumpCooldown > 0) enemy.jumpCooldown--;

      if (dist < 700) {
        const moveSpd = enemy.speed * slowFactor;
        const ex = enemy.x + dirX * moveSpd;
        const ey = enemy.y + dirY * moveSpd;

        destroyTilesInBox(ex - 4, enemy.y - 4, enemy.size + 8);
        if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;

        destroyTilesInBox(enemy.x - 4, ey - 4, enemy.size + 8);
        if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

        if (enemy.chargeCooldown <= 0 && dist < 135) {
          enemy.aiState = 'windup';
          enemy.stateTimer = 45;
          playSound('roar');
        } else if (enemy.jumpCooldown <= 0 && dist >= 135 && dist < 480) {
          enemy.aiState = 'jumpWindup';
          enemy.stateTimer = 28;
          playSound('roar');
        } else if (enemy.rockCooldown <= 0 && dist >= 100 && dist < 620) {
          enemy.aiState = 'rockWindup';
          enemy.stateTimer = 28;
          enemy.rockDirX = dirX;
          enemy.rockDirY = dirY;
          playTone(170, 'sawtooth', 0.14, 0.12, 95);
        }
      }
    } else if (enemy.aiState === 'jumpWindup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'airborne';
        enemy.isAirborne = true;
        enemy.stateTimer = 72;
        playTone(140, 'sine', 0.35, 0.2, 420);
      }
    } else if (enemy.aiState === 'airborne') {
      enemy.stateTimer--;
      const shadowSpeed = 2.3 * slowFactor;
      const sx = enemy.x + dirX * shadowSpeed;
      const sy = enemy.y + dirY * shadowSpeed;
      if (isInsideMapBounds(sx, sy, enemy.size)) {
        enemy.x = sx;
        enemy.y = sy;
      }

      if (enemy.stateTimer <= 0) {
        enemy.isAirborne = false;
        enemy.aiState = 'slam';
        enemy.stateTimer = 32;
        enemy.jumpCooldown = 260;
        playSound('slam');

        const landCx = enemy.x + enemy.size / 2;
        const landCy = enemy.y + enemy.size / 2;
        const slamRadius = 124;
        destroyTilesAround(landCx, landCy, slamRadius);

        enemy.spikes = [];
        for (let i = 0; i < 14; i++) {
          const angle = (Math.PI * 2 / 14) * i;
          enemy.spikes.push({
            x: landCx + Math.cos(angle) * 84,
            y: landCy + Math.sin(angle) * 84
          });
        }

        const landDist = Math.hypot(px - landCx, py - landCy);
        if (landDist <= slamRadius && player.invincibleTimer === 0) {
          damagePlayer(99, 70);
        }
      }
    } else if (enemy.aiState === 'rockWindup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        const rockSpeed = 4.8;
        enemyProjectiles.push({
          kind: 'rock',
          x: cx + enemy.rockDirX * 28 - 8,
          y: cy + enemy.rockDirY * 28 - 8,
          size: 16,
          vx: enemy.rockDirX * rockSpeed,
          vy: enemy.rockDirY * rockSpeed,
          damage: 1,
          life: 125
        });
        playTone(130, 'triangle', 0.16, 0.16, 55);
        enemy.aiState = 'chase';
        enemy.rockCooldown = 80;
      }
    } else if (enemy.aiState === 'windup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'slam';
        enemy.stateTimer = 28;
        playSound('slam');

        const slamRadius = 120;
        destroyTilesAround(cx, cy, slamRadius);
        enemy.spikes = [];
        for (let i = 0; i < 12; i++) {
          const angle = (Math.PI * 2 / 12) * i;
          enemy.spikes.push({
            x: cx + Math.cos(angle) * 82,
            y: cy + Math.sin(angle) * 82
          });
        }

        if (dist <= slamRadius && player.invincibleTimer === 0) {
          damagePlayer(enemy.damage, 70);
        }
      }
    } else if (enemy.aiState === 'slam') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.spikes = [];
        enemy.aiState = 'recover';
        enemy.stateTimer = 50;
      }
    } else if (enemy.aiState === 'recover') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
        enemy.chargeCooldown = 130;
      }
    }
  };

  // 3. RENDERIZADO EXCLUSIVO DEL COLOSO (Telegrafiados, estacas, roca en mano y cuerpo)
  window.ENEMY_RENDERERS.colossus = function (ctx, enemy, { cx, cy, flipX, jumpZ, animFrame }) {
    if (enemy.isAirborne) {
      ctx.beginPath();
      ctx.arc(cx, cy, 124, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 4) % 2 === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(220, 38, 38, 0.14)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      const shadowScale = Math.max(0.45, 1 - (enemy.stateTimer / 72) * 0.55);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 32 * shadowScale, 16 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fill();
      return { handled: true, skipHud: true };
    }

    if (enemy.aiState === 'rockWindup' && enemy.patternScanned) {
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

    if (enemy.aiState === 'windup') {
      ctx.beginPath();
      ctx.arc(cx, cy, 120, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 4) % 2 === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(250, 204, 21, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    if (enemy.aiState === 'slam' && enemy.spikes) {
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
    ctx.fillRect(enemy.x - 24, enemy.y + enemy.size - 6, enemy.size + 48, 10);

    const sprite = enemy.dormant ? COLOSSUS_1 : (animFrame === 0 ? COLOSSUS_1 : COLOSSUS_2);
    const palette = enemy.dormant
      ? { O: '#0f172a', G: '#64748b', B: '#475569', D: '#334155', S: '#94a3b8', E: '#1e293b', C: '#0f172a', T: '#475569', R: '#334155', F: '#475569', Y: '#64748b' }
      : COLOSSUS_PALETTE;
    const pxSize = 4.2;

    if (enemy.hitFlash > 0) {
      const whitePal = {};
      Object.keys(palette).forEach(k => whitePal[k] = k === 'O' ? '#0f172a' : '#ffffff');
      drawCenteredSprite(ctx, sprite, whitePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else if ((enemy.aiState === 'windup' || enemy.aiState === 'rockWindup' || enemy.aiState === 'jumpWindup') &&
               Math.floor(frameCount / 4) % 2 === 0) {
      const ragePal = { ...palette, E: '#ef4444', C: '#a855f7', Y: '#ef4444', S: '#fca5a5', W: '#ef4444' };
      drawCenteredSprite(ctx, sprite, ragePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else {
      drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    }

    if (enemy.aiState === 'rockWindup') {
      ctx.fillStyle = '#57534e';
      ctx.fillRect(cx - 8, enemy.y - 68, 16, 14);
      ctx.fillStyle = '#a8a29e';
      ctx.fillRect(cx - 5, enemy.y - 66, 10, 9);
    }

    return { handled: true, skipHud: !!enemy.dormant };
  };
})();
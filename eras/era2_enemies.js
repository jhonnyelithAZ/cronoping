window.ENEMY_AI = window.ENEMY_AI || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

// Recompensa al derrotar al Coloso de Bronce
window.ON_ENEMY_DEFEAT.colossus = function (enemy) {
  clue.x = enemy.x + enemy.size / 2 - clue.size / 2;
  clue.y = enemy.y + enemy.size / 2 - clue.size / 2;
  clue.revealed = true;
  enemyProjectiles = [];
  hasColossusOrbit = true;
  initOrbitStones();
  triggerAbilityUnlock({
    badge: 'ANOMALÍA TEMPORAL ABSORBIDA',
    title: 'ÓRBITA TELÚRICA',
    color: '#fbbf24',
    description: 'Tres rocas gravitacionales orbitan a tu alrededor y estallan al golpear.',
    howToUse: 'PASIVA AUTOMÁTICA — Las rocas se regeneran tras impactar',
    subHint: '¡La pista de Fibra Óptica cayó al suelo! Recógela para abrir la brecha.'
  });
};

// JEFE ERA 2: COLOSO DE BRONCE (Demolición, Salto Meteoro, Rocas y Estacas)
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

// ESCARABAJO DE ARENA (Corre en zigzag serpenteante)
window.ENEMY_AI.scarab = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  enemy.facingRight = dx >= 0;
  const zig = Math.sin(frameCount * 0.14 + (enemy.zigOffset || 0)) * 0.85;

  if (dist < 240) {
    const vx = (dirX - dirY * zig) * (moveSpd * 1.15);
    const vy = (dirY + dirX * zig) * (moveSpd * 1.15);
    if (canMoveTo(enemy.x + vx, enemy.y, enemy.size)) enemy.x += vx;
    if (canMoveTo(enemy.x, enemy.y + vy, enemy.size)) enemy.y += vy;
  } else {
    const ex = enemy.x + enemy.patrolDir * moveSpd;
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    else enemy.patrolDir *= -1;
  }
};

// CUSTODIO ESPECTRAL (Levita y atraviesa pilares)
window.ENEMY_AI.custodian = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  enemy.facingRight = dx >= 0;
  enemy.jumpZ = 5 + Math.sin(frameCount * 0.12) * 3;

  if (dist < 240) {
    const ex = enemy.x + dirX * (moveSpd * 0.85);
    const ey = enemy.y + dirY * (moveSpd * 0.85);
    if (isInsideMapBounds(ex, ey, enemy.size)) {
      enemy.x = ex;
      enemy.y = ey;
    }
  }
};
window.ENEMY_AI = window.ENEMY_AI || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

function checkEra4ArchitectSpawn() {
  if (currentEraIndex !== 3 || era4ArchitectSpawned) return;
  const remainingNormal = enemies.filter(e => e.alive && !e.isBoss).length;
  if (remainingNormal === 0) {
    spawnEra4Architect();
  } else {
    showMessage(`Entidad purgada. Restan ${remainingNormal} anomalías para invocar al Arquitecto.`, 150);
  }
}

window.ON_ENEMY_DEFEAT.chrono_wraith = checkEra4ArchitectSpawn;
window.ON_ENEMY_DEFEAT.void_golem = checkEra4ArchitectSpawn;

// Espectro de Falla: se desplaza rápido y hace pequeños saltos de fase
window.ENEMY_AI.chrono_wraith = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  if (enemy.phaseCooldown === undefined) enemy.phaseCooldown = 70;
  if (enemy.phaseCooldown > 0) enemy.phaseCooldown--;
  enemy.facingRight = dx >= 0;

  const moveSpd = enemy.speed * slowFactor;
  if (dist < 320) {
    if (enemy.phaseCooldown <= 0 && dist > 95) {
      enemy.phaseCooldown = 110;
      const blinkX = enemy.x + dirX * 56;
      const blinkY = enemy.y + dirY * 56;
      if (canMoveTo(blinkX, blinkY, enemy.size)) {
        enemy.x = blinkX;
        enemy.y = blinkY;
        playTone(720, 'sine', 0.08, 0.08, 320);
      }
    } else {
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    }
  } else {
    const ex = enemy.x + enemy.patrolDir * (moveSpd * 0.75);
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    else enemy.patrolDir *= -1;
  }
};

// Gólem de Anomalía: dispara orbes dimensionales de vacío
window.ENEMY_AI.void_golem = function (enemy, { cx, cy, dx, dist, dirX, dirY, slowFactor }) {
  if (enemy.orbCooldown === undefined) enemy.orbCooldown = 75;
  if (enemy.orbCooldown > 0) enemy.orbCooldown--;
  enemy.facingRight = dx >= 0;

  if (dist < 340) {
    const moveSpd = enemy.speed * slowFactor;
    if (dist > 130) {
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    }

    if (enemy.orbCooldown <= 0) {
      enemy.orbCooldown = 115;
      enemyProjectiles.push({
        kind: 'void_orb',
        x: cx + dirX * 18 - 8,
        y: cy + dirY * 18 - 8,
        size: 16,
        vx: dirX * 4.8,
        vy: dirY * 4.8,
        damage: 1,
        life: 110
      });
      playTone(300, 'triangle', 0.12, 0.12, 520);
    }
  }
};
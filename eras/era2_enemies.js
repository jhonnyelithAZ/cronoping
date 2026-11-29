window.ENEMY_AI = window.ENEMY_AI || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

// ESCARABAJO GIGANTE (Patrulla tranquila lejos; embiste en zigzag al acercarte)
window.ENEMY_AI.scarab = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  const aggro = enemy.aggroRange || 225;

  if (dist < aggro) {
    enemy.alertTimer = 90;
  } else if (enemy.alertTimer > 0) {
    enemy.alertTimer--;
  }

  if (enemy.alertTimer > 0) {
    enemy.facingRight = dx >= 0;
    const zig = Math.sin(frameCount * 0.16 + (enemy.zigOffset || 0)) * 0.85;
    const vx = (dirX - dirY * zig) * (moveSpd * 1.15);
    const vy = (dirY + dirX * zig) * (moveSpd * 1.15);
    if (canMoveTo(enemy.x + vx, enemy.y, enemy.size)) enemy.x += vx;
    if (canMoveTo(enemy.x, enemy.y + vy, enemy.size)) enemy.y += vy;
  } else {
    // Patrulla corta en su sector
    enemy.facingRight = enemy.patrolDir >= 0;
    const ex = enemy.x + enemy.patrolDir * (moveSpd * 0.45);
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    else enemy.patrolDir *= -1;
  }
};

// MOMIA ANTIGUA (Pesada y resistente; avanza firme cuando entras en su radio)
window.ENEMY_AI.mummy = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  const aggro = enemy.aggroRange || 205;

  if (dist < aggro) {
    enemy.alertTimer = 110;
  } else if (enemy.alertTimer > 0) {
    enemy.alertTimer--;
  }

  if (enemy.alertTimer > 0) {
    enemy.facingRight = dx >= 0;
    const stepPulse = 0.75 + 0.35 * Math.abs(Math.sin(frameCount * 0.09 + (enemy.zigOffset || 0)));
    const vx = dirX * moveSpd * stepPulse;
    const vy = dirY * moveSpd * stepPulse;
    if (canMoveTo(enemy.x + vx, enemy.y, enemy.size)) enemy.x += vx;
    if (canMoveTo(enemy.x, enemy.y + vy, enemy.size)) enemy.y += vy;
  } else {
    // Vigilancia lenta en su puesto
    if (frameCount % 140 === 0) enemy.patrolDir *= -1;
    enemy.facingRight = enemy.patrolDir >= 0;
    const ex = enemy.x + enemy.patrolDir * (moveSpd * 0.3);
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    else enemy.patrolDir *= -1;
  }
};
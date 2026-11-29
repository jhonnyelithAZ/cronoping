// enemies/bosses/valkyrie_twins.js
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};

(function () {
  // --- ARQUERA ---
  window.ENEMY_AI.valkyrie_archer = function (enemy, { cx, cy, dx, dist, dirX, dirY, slowFactor }) {
    if (enemy.arrowCooldown === undefined) enemy.arrowCooldown = 60;
    if (enemy.arrowCooldown > 0) enemy.arrowCooldown--;
    enemy.facingRight = dx >= 0;

    if (enemy.aiState === 'chase') {
      const moveSpd = enemy.speed * slowFactor;
      if (dist < 165) {
        const ex = enemy.x - dirX * moveSpd;
        const ey = enemy.y - dirY * moveSpd;
        if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
        if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
      } else if (dist > 290) {
        const ex = enemy.x + dirX * moveSpd;
        const ey = enemy.y + dirY * moveSpd;
        if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
        if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
      } else {
        const strafeX = -dirY * 0.7;
        const strafeY = dirX * 0.7;
        if (canMoveTo(enemy.x + strafeX * moveSpd, enemy.y, enemy.size)) enemy.x += strafeX * moveSpd;
        if (canMoveTo(enemy.x, enemy.y + strafeY * moveSpd, enemy.size)) enemy.y += strafeY * moveSpd;
      }

      if (enemy.arrowCooldown <= 0 && dist < 460) {
        enemy.aiState = 'aim';
        enemy.stateTimer = 26;
        enemy.aimDirX = dirX;
        enemy.aimDirY = dirY;
        playTone(520, 'triangle', 0.08, 0.1, 680);
      }
    } else if (enemy.aiState === 'aim') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        const arrowSpeed = 6.2;
        enemyProjectiles.push({
          kind: 'arrow',
          x: cx + enemy.aimDirX * 16 - 5,
          y: cy + enemy.aimDirY * 16 - 5,
          size: 10,
          vx: enemy.aimDirX * arrowSpeed,
          vy: enemy.aimDirY * arrowSpeed,
          damage: 1,
          life: 95
        });
        playSound('sling');
        enemy.aiState = 'chase';
        enemy.arrowCooldown = 85;
      }
    }
  };

  window.ENEMY_RENDERERS.valkyrie_archer = function (ctx, enemy, { cx, cy, flipX, jumpZ, animFrame }) {
    if (enemy.aiState === 'aim' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.aimDirX * 320, cy + enemy.aimDirY * 320);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);

    const sprite = animFrame === 0 ? ARCHER_1 : ARCHER_2;
    const palette = ARCHER_PALETTE;
    if (enemy.hitFlash > 0) {
      const whitePal = {};
      Object.keys(palette).forEach(k => whitePal[k] = k === 'O' ? '#0f172a' : '#ffffff');
      drawCenteredSprite(ctx, sprite, whitePal, enemy.x, enemy.y, enemy.size, 2, flipX, jumpZ);
    } else {
      drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, 2, flipX, jumpZ);
    }

    const bx = enemy.facingRight ? enemy.x + enemy.size : enemy.x - 4;
    ctx.strokeStyle = '#eab308';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(bx, cy, 9, enemy.facingRight ? -1.2 : 1.9, enemy.facingRight ? 1.2 : 4.3);
    ctx.stroke();

    return { handled: true, skipHud: false };
  };

  // --- LANCERA ---
  window.ENEMY_AI.valkyrie_lancer = function (enemy, { px, py, dx, dist, dirX, dirY, slowFactor }) {
    if (enemy.lungeCooldown === undefined) enemy.lungeCooldown = 50;
    if (enemy.lungeCooldown > 0) enemy.lungeCooldown--;

    if (enemy.aiState === 'chase') {
      enemy.facingRight = dx >= 0;
      const moveSpd = enemy.speed * slowFactor;
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      if (enemy.lungeCooldown <= 0 && dist < 175) {
        enemy.aiState = 'windup';
        enemy.stateTimer = 22;
        enemy.lungeDirX = dirX;
        enemy.lungeDirY = dirY;
        playSound('roar');
      }
    } else if (enemy.aiState === 'windup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'lunge';
        enemy.stateTimer = 16;
        playSound('spear');
      }
    } else if (enemy.aiState === 'lunge') {
      enemy.stateTimer--;
      const lungeSpeed = 7.4 * slowFactor;
      const ex = enemy.x + enemy.lungeDirX * lungeSpeed;
      const ey = enemy.y + enemy.lungeDirY * lungeSpeed;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      const tipX = (enemy.x + enemy.size / 2) + enemy.lungeDirX * 26;
      const tipY = (enemy.y + enemy.size / 2) + enemy.lungeDirY * 26;
      if (Math.hypot(px - tipX, py - tipY) < 22 && player.invincibleTimer === 0) {
        damagePlayer(1, 55);
      }

      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'recover';
        enemy.stateTimer = 34;
      }
    } else if (enemy.aiState === 'recover') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
        enemy.lungeCooldown = 68;
      }
    }
  };

  window.ENEMY_RENDERERS.valkyrie_lancer = function (ctx, enemy, { cx, cy, flipX, jumpZ, animFrame }) {
    if (enemy.aiState === 'windup' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.lungeDirX * 140, cy + enemy.lungeDirY * 140);
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2.5;
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);

    const sprite = animFrame === 0 ? LANCER_1 : LANCER_2;
    const palette = LANCER_PALETTE;
    if (enemy.hitFlash > 0) {
      const whitePal = {};
      Object.keys(palette).forEach(k => whitePal[k] = k === 'O' ? '#0f172a' : '#ffffff');
      drawCenteredSprite(ctx, sprite, whitePal, enemy.x, enemy.y, enemy.size, 2, flipX, jumpZ);
    } else if (enemy.aiState === 'windup' && Math.floor(frameCount / 4) % 2 === 0) {
      const ragePal = { ...palette, G: '#ef4444', B: '#ef4444', D: '#991b1b', S: '#fca5a5', R: '#ef4444' };
      drawCenteredSprite(ctx, sprite, ragePal, enemy.x, enemy.y, enemy.size, 2, flipX, jumpZ);
    } else {
      drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, 2, flipX, jumpZ);
    }

    const lx = enemy.aiState === 'lunge' ? cx + enemy.lungeDirX * 28 : (enemy.facingRight ? enemy.x + enemy.size + 14 : enemy.x - 14);
    const ly = enemy.aiState === 'lunge' ? cy + enemy.lungeDirY * 28 : cy;
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(lx, ly);
    ctx.stroke();

    return { handled: true, skipHud: false };
  };
})();
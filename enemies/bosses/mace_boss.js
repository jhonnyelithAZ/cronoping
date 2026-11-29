// enemies/bosses/mace_boss.js
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};

(function () {
  window.ENEMY_AI.mace_boss = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
    if (enemy.maceAngle === undefined) enemy.maceAngle = 0;

    if (enemy.aiState === 'chase') {
      enemy.maceAngle += 0.06;
      enemy.facingRight = dx >= 0;
      if (enemy.chargeCooldown > 0) enemy.chargeCooldown--;

      const moveSpd = enemy.speed * slowFactor;
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      if (enemy.chargeCooldown <= 0 && dist < 240) {
        enemy.aiState = 'windup';
        enemy.stateTimer = 36;
        enemy.spinDirX = dirX;
        enemy.spinDirY = dirY;
        playSound('roar');
      }
    } else if (enemy.aiState === 'windup') {
      enemy.stateTimer--;
      enemy.maceAngle += 0.14;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'spin';
        enemy.stateTimer = 115;
        playSound('dash');
      }
    } else if (enemy.aiState === 'spin') {
      enemy.stateTimer--;
      enemy.maceAngle += 0.28 * slowFactor;

      enemy.spinDirX = enemy.spinDirX * 0.96 + dirX * 0.04;
      enemy.spinDirY = enemy.spinDirY * 0.96 + dirY * 0.04;
      const mag = Math.hypot(enemy.spinDirX, enemy.spinDirY) || 1;
      enemy.spinDirX /= mag;
      enemy.spinDirY /= mag;

      const spinSpeed = 3.3 * slowFactor;
      const ex = enemy.x + enemy.spinDirX * spinSpeed;
      const ey = enemy.y + enemy.spinDirY * spinSpeed;
      destroyTilesInBox(ex - 2, enemy.y - 2, enemy.size + 4);
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      destroyTilesInBox(enemy.x - 2, ey - 2, enemy.size + 4);
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      if (dist <= 44 + player.size / 2 && player.invincibleTimer === 0) {
        damagePlayer(1, 55);
      }

      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'dizzy';
        enemy.stateTimer = 110;
        playTone(300, 'sine', 0.2, 0.12, 180);
      }
    } else if (enemy.aiState === 'dizzy') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
        enemy.chargeCooldown = 95;
      }
    }
  };

  window.ENEMY_RENDERERS.mace_boss = function (ctx, enemy, { cx, cy, flipX, jumpZ, animFrame }) {
    if ((enemy.aiState === 'windup' || enemy.aiState === 'spin') && enemy.patternScanned) {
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

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);

    const sprite = animFrame === 0 ? MACE_BOSS_1 : MACE_BOSS_2;
    const palette = MACE_BOSS_PALETTE;
    const pxSize = 2.1;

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

    return { handled: true, skipHud: false };
  };
})();
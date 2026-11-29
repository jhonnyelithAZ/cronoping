// enemies/bosses/greatsword_boss.js
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

(function () {
  window.startChampionPhase2 = function (enemy) {
    barbedWires = [];
    enemyProjectiles = [];
    enemy.phase = 2;
    enemy.name = 'CAMPEÓN EN CARRO DE GUERRA';
    enemy.hp = 12;
    enemy.maxHp = 12;
    enemy.size = 44;
    enemy.damage = 1;
    enemy.aiState = 'p2_prepare';
    enemy.stateTimer = 45;
    enemy.chariotRunsLeft = 5;
    enemy.isOffscreen = false;
    enemy.isAirborne = false;

    greatswordPickup = {
      x: 16 * 32,
      y: 13 * 32,
      size: 28,
      collected: false
    };

    triggerAbilityUnlock({
      badge: '¡ARMADURA DESTRUIDA — FASE 2!',
      title: 'CARRO DE GUERRA DEL COLISEO',
      color: '#f97316',
      description: '¡Soltó su Espadón en el centro y montó un carro tirado por 2 caballos!',
      howToUse: 'ESQUIVA LAS EMBESTIDAS RÁPIDAS — Se estrellará contra el muro tras 5 cargas',
      subHint: '¡Corre al centro y recoge el ESPADÓN antes de que baje del carro!'
    });
  };

  window.ON_ENEMY_DEFEAT.greatsword_boss = function (enemy) {
    barbedWires = [];
    enemyProjectiles = [];
    playerBaseMaxHp++;
    player.maxHp = playerBaseMaxHp;
    player.maxArmor = playerBaseMaxHp;
    player.hp = player.maxHp;

    clue.x = enemy.x + enemy.size / 2 - clue.size / 2;
    clue.y = enemy.y + enemy.size / 2 - clue.size / 2;
    clue.revealed = true;

    triggerAbilityUnlock({
      badge: '¡CAMPEÓN DEL COLISEO VENCIDO!',
      title: '+1 CORAZÓN EXTRA PERMANENTE',
      color: '#ef4444',
      description: `Tu vitalidad máxima sube a ${player.maxHp} corazones. ¡Has dominado la arena!`,
      howToUse: 'RECOGE EL DRON CRONOS — Abre la brecha temporal norte',
      subHint: 'Misión histórica completada.'
    });
  };

  window.ENEMY_AI.greatsword_boss = function (enemy, { cx, cy, px, py, dx, dist, dirX, dirY, slowFactor }) {
    if (enemy.phase === undefined) enemy.phase = 1;

    // FASE 1: ARMADURA PESADA
    if (enemy.phase === 1) {
      if (enemy.meleeCooldown === undefined) enemy.meleeCooldown = 45;
      if (enemy.slashCooldown === undefined) enemy.slashCooldown = 70;
      if (enemy.throwCooldown === undefined) enemy.throwCooldown = 95;
      if (enemy.leapCooldown === undefined) enemy.leapCooldown = 210;

      if (enemy.meleeCooldown > 0) enemy.meleeCooldown--;
      if (enemy.slashCooldown > 0) enemy.slashCooldown--;
      if (enemy.throwCooldown > 0) enemy.throwCooldown--;
      if (enemy.leapCooldown > 0) enemy.leapCooldown--;

      if (enemy.aiState === 'chase') {
        enemy.isAirborne = false;
        enemy.facingRight = dx >= 0;
        const moveSpd = enemy.speed * slowFactor;
        const ex = enemy.x + dirX * moveSpd;
        const ey = enemy.y + dirY * moveSpd;
        destroyTilesInBox(ex - 2, enemy.y - 2, enemy.size + 4);
        if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
        destroyTilesInBox(enemy.x - 2, ey - 2, enemy.size + 4);
        if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

        if (enemy.meleeCooldown <= 0 && dist < 85) {
          enemy.aiState = 'meleeWindup';
          enemy.stateTimer = 26;
          enemy.slashDirX = dirX;
          enemy.slashDirY = dirY;
          playSound('roar');
        } else if (enemy.slashCooldown <= 0 && dist >= 85 && dist < 210) {
          enemy.aiState = 'slashWindup';
          enemy.stateTimer = 34;
          enemy.slashDirX = dirX;
          enemy.slashDirY = dirY;
          playSound('roar');
        } else if (enemy.leapCooldown <= 0 && dist >= 160 && dist < 440 && Math.random() < 0.35) {
          enemy.aiState = 'leapWindup';
          enemy.stateTimer = 30;
          playSound('roar');
        } else if (enemy.throwCooldown <= 0 && dist >= 140 && dist < 420) {
          enemy.aiState = 'throwWindup';
          enemy.stateTimer = 32;
          enemy.throwDirX = dirX;
          enemy.throwDirY = dirY;
          playTone(320, 'sawtooth', 0.14, 0.14, 540);
        }
      } else if (enemy.aiState === 'meleeWindup') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'meleeSwing';
          enemy.stateTimer = 18;
          playSound('sword');
          const bladeCx = cx + enemy.slashDirX * 36;
          const bladeCy = cy + enemy.slashDirY * 36;
          if (Math.hypot(px - bladeCx, py - bladeCy) <= 44 && player.invincibleTimer === 0) {
            damagePlayer(2, 65);
          }
        }
      } else if (enemy.aiState === 'meleeSwing') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'chase';
          enemy.meleeCooldown = 65;
        }
      } else if (enemy.aiState === 'slashWindup') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'slashSwing';
          enemy.stateTimer = 20;
          playSound('slam');

          const perpX = -enemy.slashDirY;
          const perpY = enemy.slashDirX;
          for (let step = 1; step <= 4; step++) {
            const wx = cx + enemy.slashDirX * (step * 38);
            const wy = cy + enemy.slashDirY * (step * 38);
            if (!isInsideMapBounds(wx - 12, wy - 12, 24)) break;
            destroyTilesAround(wx, wy, 20);
            barbedWires.push({
              x: wx,
              y: wy,
              w: Math.abs(perpX) > 0.5 ? 40 : 24,
              h: Math.abs(perpY) > 0.5 ? 40 : 24,
              life: 140
            });
          }

          const bladeCx = cx + enemy.slashDirX * 40;
          const bladeCy = cy + enemy.slashDirY * 40;
          if (Math.hypot(px - bladeCx, py - bladeCy) <= 46 && player.invincibleTimer === 0) {
            damagePlayer(2, 65);
          }
        }
      } else if (enemy.aiState === 'slashSwing') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'chase';
          enemy.slashCooldown = 115;
        }
      } else if (enemy.aiState === 'throwWindup') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemyProjectiles.push({
            kind: 'thrown_sword',
            owner: enemy,
            x: cx + enemy.throwDirX * 24 - 12,
            y: cy + enemy.throwDirY * 24 - 12,
            size: 24,
            vx: enemy.throwDirX * 5.0,
            vy: enemy.throwDirY * 5.0,
            damage: 2,
            life: 110,
            spinAngle: 0
          });
          playSound('sword');
          enemy.aiState = 'chase';
          enemy.throwCooldown = 165;
        }
      } else if (enemy.aiState === 'leapWindup') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'leapAir';
          enemy.isAirborne = true;
          enemy.stateTimer = 58;
          playTone(160, 'sine', 0.3, 0.2, 460);
        }
      } else if (enemy.aiState === 'leapAir') {
        enemy.stateTimer--;
        const trackSpeed = 2.2 * slowFactor;
        const sx = enemy.x + dirX * trackSpeed;
        const sy = enemy.y + dirY * trackSpeed;
        if (isInsideMapBounds(sx, sy, enemy.size)) {
          enemy.x = sx;
          enemy.y = sy;
        }

        if (enemy.stateTimer <= 0) {
          enemy.isAirborne = false;
          enemy.aiState = 'asteriskWarn';
          enemy.stateTimer = 46;
          enemy.leapCooldown = 340;
          screenShakeTimer = 14;
          playSound('slam');

          const landCx = enemy.x + enemy.size / 2;
          const landCy = enemy.y + enemy.size / 2;
          if (Math.hypot(px - landCx, py - landCy) <= 44 && player.invincibleTimer === 0) {
            damagePlayer(99, 70);
          }
        }
      } else if (enemy.aiState === 'asteriskWarn') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'asteriskActive';
          enemy.stateTimer = 20;
          playTone(210, 'sawtooth', 0.2, 0.16, 90);

          const landCx = enemy.x + enemy.size / 2;
          const landCy = enemy.y + enemy.size / 2;
          const angles = [0, Math.PI / 4, Math.PI / 2, (3 * Math.PI) / 4, Math.PI, (5 * Math.PI) / 4, (3 * Math.PI) / 2, (7 * Math.PI) / 4];
          angles.forEach((ang) => {
            const rDirX = Math.cos(ang);
            const rDirY = Math.sin(ang);
            for (let distStep = 44; distStep < 920; distStep += 30) {
              const wx = landCx + rDirX * distStep;
              const wy = landCy + rDirY * distStep;
              if (!isInsideMapBounds(wx - 10, wy - 10, 20)) break;
              destroyTilesAround(wx, wy, 18);
              barbedWires.push({ x: wx, y: wy, w: 22, h: 22, life: 85 });
            }
          });
        }
      } else if (enemy.aiState === 'asteriskActive') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) enemy.aiState = 'chase';
      }
      return;
    }

    // FASE 2: CARRO DE GUERRA
    if (enemy.phase === 2) {
      if (enemy.aiState === 'p2_prepare') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'p2_warn';
          enemy.isOffscreen = true;
          enemy.stateTimer = 46;

          enemy.chariotAxis = Math.random() < 0.5 ? 'h' : 'v';
          enemy.chariotDir = Math.random() < 0.5 ? 1 : -1;
          if (enemy.chariotAxis === 'h') {
            enemy.chariotLaneY = Math.max(TILE_SIZE * 2, Math.min(MAP_HEIGHT - TILE_SIZE * 3, py - enemy.size / 2));
            enemy.x = enemy.chariotDir === 1 ? TILE_SIZE : MAP_WIDTH - TILE_SIZE * 2 - enemy.size;
            enemy.y = enemy.chariotLaneY;
          } else {
            enemy.chariotLaneX = Math.max(TILE_SIZE * 2, Math.min(MAP_WIDTH - TILE_SIZE * 3, px - enemy.size / 2));
            enemy.x = enemy.chariotLaneX;
            enemy.y = enemy.chariotDir === 1 ? TILE_SIZE : MAP_HEIGHT - TILE_SIZE * 2 - enemy.size;
          }
          enemy.facingRight = enemy.chariotDir >= 0;
          playTone(220, 'sawtooth', 0.16, 0.14, 480);
        }
      } else if (enemy.aiState === 'p2_warn') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'p2_charge';
          enemy.isOffscreen = false;
          playSound('dash');
        }
      } else if (enemy.aiState === 'p2_charge') {
        const chariotSpeed = 12.2;
        if (enemy.chariotAxis === 'h') enemy.x += enemy.chariotDir * chariotSpeed;
        else enemy.y += enemy.chariotDir * chariotSpeed;

        destroyTilesInBox(enemy.x - 4, enemy.y - 4, enemy.size + 8);

        const finishedRun =
          (enemy.chariotAxis === 'h' && ((enemy.chariotDir === 1 && enemy.x > MAP_WIDTH - TILE_SIZE * 2) || (enemy.chariotDir === -1 && enemy.x < TILE_SIZE))) ||
          (enemy.chariotAxis === 'v' && ((enemy.chariotDir === 1 && enemy.y > MAP_HEIGHT - TILE_SIZE * 2) || (enemy.chariotDir === -1 && enemy.y < TILE_SIZE)));

        if (finishedRun) {
          enemy.chariotRunsLeft--;
          screenShakeTimer = 10;
          playSound('slam');

          if (enemy.chariotRunsLeft <= 0) {
            enemy.phase = 3;
            enemy.name = 'CAMPEÓN DEL COLISEO (DUELO FINAL)';
            enemy.size = 30;
            enemy.speed = 1.9;
            enemy.hp = 12;
            enemy.maxHp = 12;
            enemy.isOffscreen = false;
            enemy.aiState = 'p3_guard';
            enemy.isLunging = false;
            enemy.lungeCooldown = 55;
            enemy.x = Math.max(TILE_SIZE * 2, Math.min(MAP_WIDTH - TILE_SIZE * 3, enemy.x));
            enemy.y = Math.max(TILE_SIZE * 2, Math.min(MAP_HEIGHT - TILE_SIZE * 3, enemy.y));
            showMessage('¡EL CARRO SE ESTRELLÓ! Saca espada y escudo. ¡Golpéalo con el Espadón al embestir!', 260);
          } else {
            enemy.aiState = 'p2_prepare';
            enemy.isOffscreen = true;
            enemy.stateTimer = 28;
          }
        }
      }
      return;
    }

    // FASE 3: DUELO CON ESPADA Y ESCUDO
    if (enemy.phase === 3) {
      if (enemy.lungeCooldown > 0) enemy.lungeCooldown--;

      if (enemy.aiState === 'p3_guard') {
        enemy.facingRight = dx >= 0;
        const moveSpd = enemy.speed * slowFactor;
        const ex = enemy.x + dirX * moveSpd;
        const ey = enemy.y + dirY * moveSpd;
        if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
        if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

        if (enemy.lungeCooldown <= 0 && dist < 175) {
          enemy.aiState = 'p3_lungeWindup';
          enemy.isLunging = true;
          enemy.stateTimer = 26;
          enemy.lungeDirX = dirX;
          enemy.lungeDirY = dirY;
          playSound('roar');
        }
      } else if (enemy.aiState === 'p3_lungeWindup') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'p3_lunge';
          enemy.stateTimer = 15;
          playSound('sword');
        }
      } else if (enemy.aiState === 'p3_lunge') {
        enemy.stateTimer--;
        const lungeSpeed = 7.8 * slowFactor;
        const ex = enemy.x + enemy.lungeDirX * lungeSpeed;
        const ey = enemy.y + enemy.lungeDirY * lungeSpeed;
        if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
        if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

        if (enemy.stateTimer <= 0) {
          enemy.isLunging = false;
          enemy.aiState = 'p3_guard';
          enemy.lungeCooldown = 62;
        }
      } else if (enemy.aiState === 'p3_stunned') {
        enemy.isLunging = false;
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'p3_guard';
          enemy.lungeCooldown = 55;
        }
      }
    }
  };

  window.ENEMY_RENDERERS.greatsword_boss = function (ctx, enemy, { cx, cy, flipX, jumpZ, animFrame }) {
    if (enemy.phase === 2 && enemy.aiState === 'p2_warn') {
      const blink = Math.floor(frameCount / 3) % 2 === 0;
      ctx.fillStyle = blink ? 'rgba(239, 68, 68, 0.42)' : 'rgba(250, 204, 21, 0.25)';
      if (enemy.chariotAxis === 'h') {
        ctx.fillRect(TILE_SIZE, enemy.chariotLaneY - 6, MAP_WIDTH - TILE_SIZE * 2, enemy.size + 12);
      } else {
        ctx.fillRect(enemy.chariotLaneX - 6, TILE_SIZE, enemy.size + 12, MAP_HEIGHT - TILE_SIZE * 2);
      }
      return { handled: true, skipHud: true };
    }

    if (enemy.isOffscreen) return { handled: true, skipHud: true };

    if (enemy.phase === 1 && enemy.isAirborne) {
      ctx.beginPath();
      ctx.arc(cx, cy, 48, 0, Math.PI * 2);
      ctx.fillStyle = Math.floor(frameCount / 4) % 2 === 0 ? 'rgba(239, 68, 68, 0.25)' : 'rgba(220, 38, 38, 0.14)';
      ctx.fill();
      ctx.strokeStyle = '#ef4444';
      ctx.lineWidth = 2;
      ctx.stroke();

      const shadowScale = Math.max(0.45, 1 - (enemy.stateTimer / 58) * 0.55);
      ctx.beginPath();
      ctx.ellipse(cx, cy, 32 * shadowScale, 16 * shadowScale, 0, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.72)';
      ctx.fill();
      return { handled: true, skipHud: true };
    }

    if (enemy.phase === 1 && enemy.aiState === 'asteriskWarn') {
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

    if (enemy.phase === 1 && enemy.patternScanned) {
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

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 6);

    const sprite = enemy.phase === 1
      ? (animFrame === 0 ? GREATSWORD_1 : GREATSWORD_2)
      : (animFrame === 0 ? CHAMPION_BARE_1 : CHAMPION_BARE_2);
    const palette = enemy.phase === 1 ? GREATSWORD_PALETTE : CHAMPION_BARE_PALETTE;
    const pxSize = enemy.phase === 1 ? 2.3 : 2.1;

    if (enemy.phase === 2) {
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
    } else if ((enemy.aiState === 'meleeWindup' || enemy.aiState === 'slashWindup' || enemy.aiState === 'p3_lungeWindup') &&
               Math.floor(frameCount / 4) % 2 === 0) {
      const ragePal = { ...palette, G: '#ef4444', B: '#ef4444', D: '#991b1b', S: '#fca5a5', R: '#ef4444' };
      drawCenteredSprite(ctx, sprite, ragePal, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    } else {
      drawCenteredSprite(ctx, sprite, palette, enemy.x, enemy.y, enemy.size, pxSize, flipX, jumpZ);
    }

    if (enemy.phase === 1 && enemy.aiState !== 'throwWindup') {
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

    if (enemy.phase === 3) {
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

    return { handled: true, skipHud: false };
  };
})();
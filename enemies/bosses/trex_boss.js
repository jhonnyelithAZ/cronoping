// enemies/bosses/trex_boss.js
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

(function () {
  // 1. CARGA DE LOS 14 SPRITES INDIVIDUALES DEL T-REX MUTADO
  const SPRITE_NAMES = [
    'walk_0', 'walk_1', 'walk_2', 'walk_3',
    'charge_prep', 'charge_run', 'charge_skid',
    'fire_roar', 'fire_breath', 'fire_smoke',
    'stunned', 'tail_whip', 'collapse', 'defeated'
  ];

  const POSES = {};
  SPRITE_NAMES.forEach((name) => {
    POSES[name] = { ready: false, img: null, w: 0, h: 0 };
    const img = new Image();
    img.onload = function () {
      POSES[name].img = img;
      POSES[name].w = img.naturalWidth || img.width;
      POSES[name].h = img.naturalHeight || img.height;
      POSES[name].ready = true;
    };
    img.src = `assest/sprites/trex/${name}.png`;
  });

  // Coordenadas exactas dentro de las fauces abiertas (encajando justo en la boca del sprite)
  function getTrexMouthPos(enemy, cx, cy) {
    const isRoaring = enemy.aiState === 'flameWindup';
    const offsetX = isRoaring ? 54 : 112;
    const offsetY = isRoaring ? -106 : -92;
    return {
      x: cx + (enemy.facingRight ? offsetX : -offsetX),
      y: cy + offsetY
    };
  }

  // 2. SPAWN DEL JEFE
  window.spawnTrexBoss = function () {
    enemies.push({
      type: 'trex_boss',
      subType: 'trex_boss',
      name: 'TIRANOSAURIO REX MUTADO',
      isBoss: true,
      guardsClue: true,
      x: Math.floor(MAP_WIDTH / 2) - 46,
      y: 4 * TILE_SIZE,
      size: 92,
      speed: 2.35,
      hp: 30,
      maxHp: 30,
      damage: 1,
      alive: true,
      dormant: false,
      isAirborne: false,
      noContactDamage: false,
      orbitHitCooldown: 0,
      frenzyHitCooldown: 0,
      kamehamehaHitCooldown: 0,
      interferenceTimer: 0,
      scanned: true,
      patternScanned: false,
      hitFlash: 0,
      facingRight: true,
      aiState: 'chase',
      stateTimer: 0,
      walkCycle: 0,
      actionCooldown: 38,
      tailCooldown: 55,
      lastAttackType: '',
      flameDirX: 1,
      flameDirY: 0,
      flameScale: 0,
      rapidShotCount: 0,
      rapidTotalShots: 5,
      chargeDirX: 0,
      chargeDirY: 0
    });
  };

  // 3. RECOMPENSA AL DERROTARLO
  window.ON_ENEMY_DEFEAT.trex_boss = function (enemy) {
    era1Stage = 3;
    enemyProjectiles = [];
    playerBaseMaxHp++;
    player.maxHp = playerBaseMaxHp;
    player.maxArmor = playerBaseMaxHp;
    player.hp = player.maxHp;

    clue.x = enemy.x + enemy.size / 2 - clue.size / 2;
    clue.y = enemy.y + enemy.size / 2 - clue.size / 2;
    clue.revealed = true;

    triggerAbilityUnlock({
      badge: '¡TITÁN PREHISTÓRICO DERROTADO!',
      title: '+1 CORAZÓN EXTRA PERMANENTE',
      color: '#ef4444',
      description: `Tu vitalidad máxima sube a ${player.maxHp} corazones para toda la aventura.`,
      howToUse: 'PISTA DEL PRESENTE REVELADA — Recógela para abrir la brecha temporal',
      subHint: 'Prepárate para saltar a la Era 2: La Antigüedad.'
    });
  };

  // 4. SELECTOR ALEATORIO DE ATAQUES (con mayor tendencia a embestir, sin patrón fijo)
  function chooseRandomTrexAttack(enemy, cx, cy, px, py, dist, dirX, dirY) {
    const pool = [];

    if (dist >= 95 && dist <= 520) {
      pool.push('charge', 'charge', 'charge');
      if (enemy.lastAttackType !== 'charge') pool.push('charge');
    }

    if (enemy.lastAttackType !== 'fireballs' || Math.random() < 0.45) {
      pool.push('fireballs', 'fireballs');
    }

    if (dist < 430 && (enemy.lastAttackType !== 'flame' || Math.random() < 0.4)) {
      pool.push('flame', 'flame');
    }

    pool.push('reposition');

    const chosen = pool[Math.floor(Math.random() * pool.length)];
    enemy.lastAttackType = chosen;

    if (chosen === 'fireballs') {
      enemy.aiState = 'rapidFireballs';
      enemy.rapidTotalShots = 4 + Math.floor(Math.random() * 3);
      enemy.stateTimer = enemy.rapidTotalShots * 14 + 8;
      enemy.rapidShotCount = 0;
      playTone(340, 'sawtooth', 0.14, 0.14, 680);
    } else if (chosen === 'flame') {
      enemy.aiState = 'flameWindup';
      enemy.stateTimer = 24;
      const mouth = getTrexMouthPos(enemy, cx, cy);
      const mAng = Math.atan2(py - mouth.y, px - mouth.x);
      enemy.flameDirX = Math.cos(mAng);
      enemy.flameDirY = Math.sin(mAng);
      enemy.flameScale = 0;
      playTone(280, 'sawtooth', 0.16, 0.14, 620);
    } else if (chosen === 'charge') {
      enemy.aiState = 'chargeWindup';
      enemy.stateTimer = 28;
      enemy.chargeDirX = dirX;
      enemy.chargeDirY = dirY;
      enemy.facingRight = dirX >= 0;
      playSound('roar');
    } else {
      enemy.actionCooldown = 22 + Math.floor(Math.random() * 18);
    }
  }

  // 5. INTELIGENCIA ARTIFICIAL DEL T-REX
  window.ENEMY_AI.trex_boss = function (enemy, { cx, cy, px, py, dx, dist, dirX, dirY, slowFactor }) {
    if (enemy.aiState === 'dying') {
      enemy.noContactDamage = true;
      enemy.stateTimer--;
      if (enemy.stateTimer === 45) {
        screenShakeTimer = 18;
        playSound('slam');
        for (let i = 0; i < 14; i++) {
          mineParticles.push({
            x: cx + (Math.random() - 0.5) * 90,
            y: cy + 30 + (Math.random() - 0.5) * 30,
            vx: (Math.random() - 0.5) * 5,
            vy: (Math.random() - 0.5) * 4,
            life: 26
          });
        }
      }
      if (enemy.stateTimer <= 0) {
        enemy.alive = false;
        const onDefeat = window.ON_ENEMY_DEFEAT.trex_boss;
        if (onDefeat) onDefeat(enemy);
      }
      return;
    }

    if (enemy.aiState === 'chase') {
      enemy.flameScale = 0;
      enemy.noContactDamage = false;
      if (enemy.actionCooldown > 0) enemy.actionCooldown--;
      if (enemy.tailCooldown > 0) enemy.tailCooldown--;

      enemy.facingRight = dx >= 0;
      const moveSpd = enemy.speed * slowFactor;
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      let moved = false;
      if (canMoveTo(ex, enemy.y, enemy.size)) { enemy.x = ex; moved = true; }
      if (canMoveTo(enemy.x, ey, enemy.size)) { enemy.y = ey; moved = true; }

      if (moved) {
        enemy.walkCycle = (enemy.walkCycle || 0) + 0.17 * slowFactor;
        if (Math.floor(enemy.walkCycle) !== Math.floor(enemy.walkCycle - 0.17 * slowFactor) &&
            (Math.floor(enemy.walkCycle) % 2 === 0)) {
          screenShakeTimer = Math.max(screenShakeTimer, 3);
        }
      }

      if (enemy.tailCooldown <= 0 && dist < 125) {
        enemy.aiState = 'tailWindup';
        enemy.stateTimer = 20;
        enemy.lastAttackType = 'tail';
        playSound('roar');
      } else if (enemy.actionCooldown <= 0) {
        chooseRandomTrexAttack(enemy, cx, cy, px, py, dist, dirX, dirY);
      }
    } else if (enemy.aiState === 'flameWindup') {
      enemy.stateTimer--;
      enemy.facingRight = dx >= 0;
      const mouth = getTrexMouthPos(enemy, cx, cy);
      const mAng = Math.atan2(py - mouth.y, px - mouth.x);
      enemy.flameDirX = Math.cos(mAng);
      enemy.flameDirY = Math.sin(mAng);

      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'flameBreath';
        enemy.stateTimer = 76;
        enemy.flameScale = 0.32;
        playSound('roar');
      }
    } else if (enemy.aiState === 'flameBreath') {
      enemy.stateTimer--;
      const progress = 1 - (enemy.stateTimer / 76);
      enemy.flameScale = Math.min(1, 0.32 + progress * 1.15);

      const mouth = getTrexMouthPos(enemy, cx, cy);
      const targetAng = Math.atan2(py - mouth.y, px - mouth.x);
      const curAng = Math.atan2(enemy.flameDirY || 0, enemy.flameDirX || (enemy.facingRight ? 1 : -1));
      let diff = targetAng - curAng;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      const newAng = curAng + Math.max(-0.024, Math.min(0.024, diff));
      enemy.flameDirX = Math.cos(newAng);
      enemy.flameDirY = Math.sin(newAng);
      if (Math.abs(enemy.flameDirX) > 0.1) enemy.facingRight = enemy.flameDirX >= 0;

      const walkSpd = 1.3 * slowFactor;
      const ex = enemy.x + dirX * walkSpd;
      const ey = enemy.y + dirY * walkSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      const currentLength = 255 * enemy.flameScale;
      const relX = px - mouth.x;
      const relY = py - mouth.y;
      const forwardDist = relX * enemy.flameDirX + relY * enemy.flameDirY;
      const perpDist = Math.abs(-relX * enemy.flameDirY + relY * enemy.flameDirX);
      const coneHalfWidth = (20 + Math.max(0, forwardDist) * 0.28) * Math.max(0.45, enemy.flameScale);

      if (forwardDist > 0 && forwardDist < currentLength && perpDist < coneHalfWidth && player.invincibleTimer === 0) {
        damagePlayer(1, 50);
      }

      if (enemy.stateTimer % 12 === 0) {
        playTone(135, 'sawtooth', 0.14, 0.1, 75);
      }

      if (enemy.stateTimer <= 0) {
        enemy.flameScale = 0;
        enemy.aiState = 'fireCooldownSmoke';
        enemy.stateTimer = 24;
        enemy.actionCooldown = 32 + Math.floor(Math.random() * 28);
      }
    } else if (enemy.aiState === 'fireCooldownSmoke') {
      enemy.stateTimer--;
      enemy.facingRight = dx >= 0;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
      }
    } else if (enemy.aiState === 'rapidFireballs') {
      enemy.stateTimer--;
      const moveSpd = 1.5 * slowFactor;
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
      enemy.facingRight = dx >= 0;

      if (enemy.stateTimer % 14 === 10 && enemy.rapidShotCount < enemy.rapidTotalShots) {
        const mouth = getTrexMouthPos(enemy, cx, cy);
        const baseAngle = Math.atan2(py - mouth.y, px - mouth.x);
        const jitter = (Math.random() - 0.5) * 0.34;
        const ang = baseAngle + jitter;
        enemy.rapidShotCount++;
        const fireSpeed = 6.3 + Math.random() * 0.8;

        enemyProjectiles.push({
          kind: 'blue_fire',
          x: mouth.x - 24,
          y: mouth.y - 24,
          size: 48,
          vx: Math.cos(ang) * fireSpeed,
          vy: Math.sin(ang) * fireSpeed,
          damage: 1,
          life: 110
        });
        screenShakeTimer = Math.max(screenShakeTimer, 5);
        playTone(230, 'sawtooth', 0.15, 0.16, 560);
      }

      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'fireCooldownSmoke';
        enemy.stateTimer = 22;
        enemy.actionCooldown = 32 + Math.floor(Math.random() * 28);
      }
    } else if (enemy.aiState === 'tailWindup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'tailWhip';
        enemy.stateTimer = 20;
        screenShakeTimer = 14;
        playSound('slam');
        for (let i = 0; i < 12; i++) {
          const a = (Math.PI * 2 / 12) * i;
          mineParticles.push({
            x: cx + Math.cos(a) * 65,
            y: cy + 20 + Math.sin(a) * 65,
            vx: Math.cos(a) * 4.5,
            vy: Math.sin(a) * 4.5,
            life: 20
          });
        }
        if (dist <= 138 && player.invincibleTimer === 0) {
          damagePlayer(1, 55);
        }
      }
    } else if (enemy.aiState === 'tailWhip') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
        enemy.tailCooldown = 75;
        enemy.actionCooldown = 25 + Math.floor(Math.random() * 22);
      }
    } else if (enemy.aiState === 'chargeWindup') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'charge';
        enemy.stateTimer = 68;
        enemy.facingRight = enemy.chargeDirX >= 0;
        playSound('dash');
      }
    } else if (enemy.aiState === 'charge') {
      enemy.stateTimer--;
      const dashSpeed = 8.9 * slowFactor;
      const ex = enemy.x + enemy.chargeDirX * dashSpeed;
      const ey = enemy.y + enemy.chargeDirY * dashSpeed;

      if (frameCount % 3 === 0) {
        mineParticles.push({
          x: cx - enemy.chargeDirX * 35 + (Math.random() - 0.5) * 30,
          y: enemy.y + enemy.size - 8,
          vx: -enemy.chargeDirX * 2 + (Math.random() - 0.5) * 2,
          vy: -Math.random() * 2,
          life: 16
        });
      }

      if (!isInsideMapBounds(ex, ey, enemy.size)) {
        enemy.aiState = 'stunned';
        enemy.stateTimer = 185;
        screenShakeTimer = 22;
        playSound('slam');
        showMessage('¡SE ESTRELLÓ CONTRA EL MURO Y QUEDÓ ATURDIDO! ¡Aprovéchalo para atacarlo!', 190);
      } else {
        enemy.x = ex;
        enemy.y = ey;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'chargeSkid';
          enemy.stateTimer = 24;
          enemy.actionCooldown = 30 + Math.floor(Math.random() * 24);
        }
      }
    } else if (enemy.aiState === 'chargeSkid') {
      enemy.stateTimer--;
      const skidSpeed = 2.8 * (enemy.stateTimer / 24);
      const ex = enemy.x + enemy.chargeDirX * skidSpeed;
      const ey = enemy.y + enemy.chargeDirY * skidSpeed;

      if (!isInsideMapBounds(ex, ey, enemy.size)) {
        enemy.aiState = 'stunned';
        enemy.stateTimer = 185;
        screenShakeTimer = 22;
        playSound('slam');
        showMessage('¡SE ESTRELLÓ CONTRA EL MURO Y QUEDÓ ATURDIDO! ¡Aprovéchalo para atacarlo!', 190);
        return;
      }

      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
      }
    } else if (enemy.aiState === 'stunned') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
        enemy.actionCooldown = 34;
      }
    }
  };

  // 6. RENDERIZADO DE CHISPAS EN LA BOCA Y CONO DE LLAMAS ÍGNEAS
  function drawFlameExtension(ctx, enemy, cx, cy) {
    const mouth = getTrexMouthPos(enemy, cx, cy);
    const ang = Math.atan2(enemy.flameDirY || 0, enemy.flameDirX || (enemy.facingRight ? 1 : -1));

    if (enemy.aiState === 'flameWindup') {
      const pulse = 15 + Math.sin(frameCount * 0.6) * 4;
      ctx.save();
      ctx.beginPath();
      ctx.arc(mouth.x, mouth.y, pulse, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(220, 38, 38, 0.72)';
      ctx.fill();
      ctx.beginPath();
      ctx.arc(mouth.x, mouth.y, pulse * 0.58, 0, Math.PI * 2);
      ctx.fillStyle = '#facc15';
      ctx.fill();
      ctx.restore();
      return;
    }

    const scale = Math.max(0.32, enemy.flameScale || 1);
    const length = 240 * scale;
    const outerHalf = 66 * Math.max(0.45, scale);

    ctx.save();
    ctx.translate(mouth.x, mouth.y);
    ctx.rotate(ang);

    const count = Math.max(16, Math.round(32 * scale));
    for (let i = 0; i < count; i++) {
      const t = ((frameCount * 9 + i * 21) % Math.max(24, length)) / Math.max(24, length);
      const fx = 6 + t * length;
      const maxSpread = 8 + t * outerHalf;
      const wave = Math.sin(frameCount * 0.42 + i * 1.9) * maxSpread * 0.72;
      const sz = Math.round((12 + t * 18) * Math.max(0.5, scale));

      if (i % 3 === 0) ctx.fillStyle = 'rgba(153, 27, 27, 0.78)';
      else if (i % 3 === 1) ctx.fillStyle = 'rgba(234, 88, 12, 0.76)';
      else ctx.fillStyle = 'rgba(250, 204, 21, 0.82)';

      ctx.fillRect(fx - sz / 2, wave - sz / 2, sz, sz);
    }
    ctx.restore();
  }

  window.ENEMY_RENDERERS.trex_boss = function (ctx, enemy, { cx, cy, drawY, flipX }) {
    if (!POSES.walk_0 || !POSES.walk_0.ready) return false;

    if (enemy.aiState === 'chargeWindup' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([8, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.chargeDirX * 590, cy + enemy.chargeDirY * 590);
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.restore();
    }

    if (enemy.aiState === 'tailWindup' || enemy.aiState === 'tailWhip') {
      ctx.beginPath();
      ctx.arc(cx, cy, 138, 0, Math.PI * 2);
      ctx.fillStyle = enemy.aiState === 'tailWhip' ? 'rgba(234, 88, 12, 0.30)' : 'rgba(239, 68, 68, 0.18)';
      ctx.fill();
      ctx.strokeStyle = '#f97316';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
    ctx.fillRect(enemy.x - 58, enemy.y + enemy.size - 6, enemy.size + 116, 12);

    let poseKey = 'walk_0';
    let offsetX = 0;

    if (enemy.aiState === 'dying') {
      poseKey = enemy.stateTimer > 45 ? 'collapse' : 'defeated';
    } else if (enemy.aiState === 'stunned') {
      poseKey = 'stunned';
    } else if (enemy.aiState === 'chargeWindup') {
      poseKey = 'charge_prep';
    } else if (enemy.aiState === 'charge') {
      poseKey = 'charge_run';
    } else if (enemy.aiState === 'chargeSkid') {
      poseKey = 'charge_skid';
    } else if (enemy.aiState === 'flameWindup') {
      poseKey = 'fire_roar';
    } else if (enemy.aiState === 'flameBreath' || enemy.aiState === 'rapidFireballs') {
      poseKey = 'fire_breath';
      offsetX = 0.18;
    } else if (enemy.aiState === 'fireCooldownSmoke') {
      poseKey = 'fire_smoke';
    } else if (enemy.aiState === 'tailWindup') {
      poseKey = 'charge_prep';
    } else if (enemy.aiState === 'tailWhip') {
      poseKey = 'tail_whip';
    } else {
      const step = Math.floor(enemy.walkCycle || 0) % 4;
      poseKey = `walk_${step}`;
    }

    const pose = (POSES[poseKey] && POSES[poseKey].ready) ? POSES[poseKey] : POSES.walk_0;
    const targetH = poseKey === 'defeated' ? 115 : (poseKey === 'collapse' ? 155 : 196);
    const targetW = Math.round(targetH * (pose.w / pose.h));
    const pixelOffsetX = targetW * offsetX;

    ctx.save();
    ctx.translate(cx, drawY + enemy.size);
    if (flipX) ctx.scale(-1, 1);

    ctx.globalCompositeOperation = 'source-over';
    if (enemy.hitFlash > 0) ctx.filter = 'brightness(2.4)';

    ctx.drawImage(pose.img, -targetW / 2 + pixelOffsetX, -targetH, targetW, targetH);
    ctx.restore();

    if (enemy.aiState === 'flameWindup' || enemy.aiState === 'flameBreath') {
      drawFlameExtension(ctx, enemy, cx, cy);
    }

    return { handled: true, skipHud: enemy.aiState === 'dying' };
  };
})();
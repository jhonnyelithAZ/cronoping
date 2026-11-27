window.ENEMY_AI = window.ENEMY_AI || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

function startEra1Stampede() {
  era1Stage = 1;
  stampedeTimer = 0;
  stampedeDinos = [];
  stampedeWaves = [
    { delay: 40, warn: 65, axis: 'h', dir: 1, lanes: [3, 4, 8, 9], spawned: false },
    { delay: 175, warn: 65, axis: 'v', dir: 1, lanes: [4, 5, 11, 12, 18, 19], spawned: false },
    { delay: 310, warn: 65, axis: 'h', dir: -1, lanes: [5, 6, 11, 12, 14, 15], spawned: false },
    { delay: 445, warn: 65, axis: 'v', dir: -1, lanes: [2, 3, 8, 9, 15, 16, 21, 22], spawned: false }
  ];
}

function updateEra1Stampede() {
  if (currentEraIndex !== 0 || era1Stage !== 1) return;

  stampedeTimer++;
  screenShakeTimer = 6;

  const speciesList = ['triceratops', 'stegosaurus', 'bronto'];

  stampedeWaves.forEach((w) => {
    if (!w.spawned && stampedeTimer >= w.delay + w.warn) {
      w.spawned = true;
      playSound('slam');
      w.lanes.forEach((laneIdx, idx) => {
        const species = speciesList[(laneIdx + idx) % speciesList.length];
        if (w.axis === 'h') {
          stampedeDinos.push({
            species,
            x: w.dir === 1 ? TILE_SIZE : MAP_WIDTH - TILE_SIZE * 2,
            y: laneIdx * TILE_SIZE,
            vx: w.dir * 6.8,
            vy: 0,
            size: 30,
            facingRight: w.dir === 1
          });
        } else {
          stampedeDinos.push({
            species,
            x: laneIdx * TILE_SIZE,
            y: w.dir === 1 ? TILE_SIZE : MAP_HEIGHT - TILE_SIZE * 2,
            vx: 0,
            vy: w.dir * 6.8,
            size: 30,
            facingRight: true
          });
        }
      });
    }
  });

  const playerBox = { x: player.x, y: player.y, w: player.size, h: player.size };
  for (let i = stampedeDinos.length - 1; i >= 0; i--) {
    const d = stampedeDinos[i];
    d.x += d.vx;
    d.y += d.vy;

    destroyTilesInBox(d.x - 4, d.y - 4, d.size + 8);

    const dBox = { x: d.x + 2, y: d.y + 2, w: d.size - 4, h: d.size - 4 };
    if (player.invincibleTimer === 0 && rectsOverlap(playerBox, dBox)) {
      damagePlayer(1, 55);
    }

    if (d.x < 0 || d.x > MAP_WIDTH || d.y < 0 || d.y > MAP_HEIGHT) {
      stampedeDinos.splice(i, 1);
    }
  }

  const allSpawned = stampedeWaves.every(w => w.spawned);
  if (allSpawned && stampedeDinos.length === 0) {
    era1Stage = 2;
    for (let r = 1; r < map.length - 1; r++) {
      for (let c = 1; c < map[0].length - 1; c++) {
        destroyTileAt(r, c);
      }
    }

    enemies.push({
      type: 'trex_boss',
      subType: 'trex_boss',
      name: 'TIRANOSAURIO REX MUTADO',
      isBoss: true,
      guardsClue: true,
      x: Math.floor(MAP_WIDTH / 2) - 46,
      y: 4 * TILE_SIZE,
      size: 92,
      speed: 1.75,
      hp: 15,
      maxHp: 15,
      damage: 1,
      alive: true,
      dormant: false,
      isAirborne: false,
      orbitHitCooldown: 0,
      interferenceTimer: 0,
      scanned: true,
      patternScanned: false,
      hitFlash: 0,
      facingRight: true,
      aiState: 'chase',
      stateTimer: 0,
      chargeCooldown: 70,
      tailCooldown: 55,
      fireCooldown: 65,
      flameDirX: 1,
      flameDirY: 0,
      flameScale: 0,
      rapidShotCount: 0,
      chargeDirX: 0,
      chargeDirY: 0
    });

    triggerAbilityUnlock({
      badge: '¡LOS HERBÍVOROS HUYERON DEL DEPREDADOR!',
      title: 'TIRANOSAURIO REX MUTADO',
      color: '#00f5d4',
      description: 'El rey de la prehistoria mutado por la falla entra en escena (15 golpes).',
      howToUse: 'PIEL BLINDADA — Haz que choque contra el borde del mapa para aturdirlo',
      subHint: 'Esquiva su aliento de llamas expansivo, ráfagas azules y embestidas.'
    });
  }
}

window.ON_ENEMY_DEFEAT.raptor = function () {
  hasRaptorDash = true;
  unlockSpecialAbility('raptor');
  startEra1Stampede();
  triggerAbilityUnlock({
    badge: 'ANOMALÍA TEMPORAL ABSORBIDA',
    title: 'FRENESÍ DEL RAPTOR [C]',
    color: '#00f5d4',
    description: 'Pasiva: [2x Dir] Dash. Especial [C]: 3s de embestida invulnerable dirigida.',
    howToUse: 'Pulsa [C] o [SHIFT] con la barra llena y guía la embestida con [WASD]',
    subHint: '¡CUIDADO! Manadas de Triceratops y Estegosaurios vienen hacia ti.'
  });
};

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

window.ENEMY_AI.trex_boss = function (enemy, { cx, cy, px, py, dx, dist, dirX, dirY, slowFactor }) {
  if (enemy.aiState === 'chase') {
    enemy.flameScale = 0;
    if (enemy.chargeCooldown > 0) enemy.chargeCooldown--;
    if (enemy.tailCooldown > 0) enemy.tailCooldown--;
    if (enemy.fireCooldown > 0) enemy.fireCooldown--;

    enemy.facingRight = dx >= 0;
    const moveSpd = enemy.speed * slowFactor;
    const ex = enemy.x + dirX * moveSpd;
    const ey = enemy.y + dirY * moveSpd;
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

    // 1. Latigazo con la cola larga
    if (enemy.tailCooldown <= 0 && dist < 128) {
      enemy.aiState = 'tailWindup';
      enemy.stateTimer = 24;
      playSound('roar');
    }
    // 2. Ataques de fuego: aviso + cono creciente amplio (moviéndose), o ráfaga rápida de bolas azules
    else if (enemy.fireCooldown <= 0 && dist < 520) {
      if (Math.random() < 0.58) {
        enemy.aiState = 'flameWindup';
        enemy.stateTimer = 26;
        enemy.flameDirX = dirX;
        enemy.flameDirY = dirY;
        enemy.flameScale = 0;
        playTone(360, 'sawtooth', 0.16, 0.14, 720);
      } else {
        enemy.aiState = 'rapidFireballs';
        enemy.stateTimer = 68;
        enemy.rapidShotCount = 0;
        playTone(420, 'sawtooth', 0.14, 0.14, 780);
      }
    }
    // 3. Arremetida en una dirección (al chocar con el borde del mapa queda aturdido)
    else if (enemy.chargeCooldown <= 0 && dist >= 105 && dist < 480) {
      enemy.aiState = 'chargeWindup';
      enemy.stateTimer = 36;
      enemy.chargeDirX = dirX;
      enemy.chargeDirY = dirY;
      playSound('roar');
    }
  } else if (enemy.aiState === 'flameWindup') {
    enemy.stateTimer--;
    enemy.facingRight = dx >= 0;
    const mouthX = cx + (enemy.facingRight ? 102 : -102);
    const mouthY = cy - 98;
    const mAng = Math.atan2(py - mouthY, px - mouthX);
    enemy.flameDirX = Math.cos(mAng);
    enemy.flameDirY = Math.sin(mAng);

    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'flameBreath';
      enemy.stateTimer = 95;
      enemy.flameScale = 0.18;
      playSound('roar');
    }
  } else if (enemy.aiState === 'flameBreath') {
    enemy.stateTimer--;

    // Crece progresivamente de 0.18 hasta 1.0 (in crescendo)
    const progress = 1 - (enemy.stateTimer / 95);
    enemy.flameScale = Math.min(1, 0.18 + progress * 1.15);

    const mouthX = cx + (enemy.facingRight ? 102 : -102);
    const mouthY = cy - 98;

    // Gira suavemente hacia el jugador desde la posición exacta de la boca
    const targetAng = Math.atan2(py - mouthY, px - mouthX);
    const curAng = Math.atan2(enemy.flameDirY || 0, enemy.flameDirX || (enemy.facingRight ? 1 : -1));
    let diff = targetAng - curAng;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    const newAng = curAng + Math.max(-0.022, Math.min(0.022, diff));
    enemy.flameDirX = Math.cos(newAng);
    enemy.flameDirY = Math.sin(newAng);
    if (Math.abs(enemy.flameDirX) > 0.1) enemy.facingRight = enemy.flameDirX >= 0;

    // Camina persiguiéndote mientras expulsa la llamarada
    const walkSpd = 1.2 * slowFactor;
    const ex = enemy.x + dirX * walkSpd;
    const ey = enemy.y + dirY * walkSpd;
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

    // Alcance y amplitud final anchos (310px de largo) alineados a la boca
    const currentLength = 310 * enemy.flameScale;
    const relX = px - mouthX;
    const relY = py - mouthY;
    const forwardDist = relX * enemy.flameDirX + relY * enemy.flameDirY;
    const perpDist = Math.abs(-relX * enemy.flameDirY + relY * enemy.flameDirX);
    const coneHalfWidth = (22 + Math.max(0, forwardDist) * 0.34) * Math.max(0.45, enemy.flameScale);

    if (forwardDist > 0 && forwardDist < currentLength && perpDist < coneHalfWidth && player.invincibleTimer === 0) {
      damagePlayer(1, 50);
    }

    if (enemy.stateTimer % 12 === 0) {
      playTone(135, 'sawtooth', 0.14, 0.1, 75);
    }

    if (enemy.stateTimer <= 0) {
      enemy.flameScale = 0;
      enemy.aiState = 'chase';
      enemy.fireCooldown = 85;
    }
  } else if (enemy.aiState === 'rapidFireballs') {
    enemy.stateTimer--;

    const moveSpd = 1.55 * slowFactor;
    const ex = enemy.x + dirX * moveSpd;
    const ey = enemy.y + dirY * moveSpd;
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    enemy.facingRight = dx >= 0;

    if (enemy.stateTimer % 12 === 0) {
      const mouthX = cx + (enemy.facingRight ? 102 : -102);
      const mouthY = cy - 98;
      const baseAngle = Math.atan2(py - mouthY, px - mouthX);
      const spread = ((enemy.rapidShotCount % 3) - 1) * 0.15;
      enemy.rapidShotCount++;
      const ang = baseAngle + spread;
      const fireSpeed = 6.5;

      enemyProjectiles.push({
        kind: 'blue_fire',
        x: mouthX - 12,
        y: mouthY - 12,
        size: 24,
        vx: Math.cos(ang) * fireSpeed,
        vy: Math.sin(ang) * fireSpeed,
        damage: 1,
        life: 95
      });
      playTone(290, 'triangle', 0.12, 0.14, 660);
    }

    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'chase';
      enemy.fireCooldown = 85;
    }
  } else if (enemy.aiState === 'tailWindup') {
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'tailWhip';
      enemy.stateTimer = 18;
      playSound('slam');

      if (dist <= 135 && player.invincibleTimer === 0) {
        damagePlayer(1, 55);
      }
    }
  } else if (enemy.aiState === 'tailWhip') {
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'chase';
      enemy.tailCooldown = 85;
    }
  } else if (enemy.aiState === 'chargeWindup') {
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'charge';
      enemy.stateTimer = 110;
      enemy.facingRight = enemy.chargeDirX >= 0;
      playSound('dash');
    }
  } else if (enemy.aiState === 'charge') {
    enemy.stateTimer--;
    const dashSpeed = 8.4 * slowFactor;
    const ex = enemy.x + enemy.chargeDirX * dashSpeed;
    const ey = enemy.y + enemy.chargeDirY * dashSpeed;

    if (!isInsideMapBounds(ex, ey, enemy.size)) {
      enemy.aiState = 'stunned';
      enemy.stateTimer = 195;
      screenShakeTimer = 18;
      playSound('slam');
      showMessage('¡EL TIRANOSAURIO CHOCÓ CON EL BORDE Y QUEDÓ ATURDIDO! ¡Atácalo ahora!', 190);
    } else {
      enemy.x = ex;
      enemy.y = ey;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
        enemy.chargeCooldown = 85;
      }
    }
  } else if (enemy.aiState === 'stunned') {
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'chase';
      enemy.chargeCooldown = 70;
    }
  }
};

window.ENEMY_AI.raptor = function (enemy, { cx, cy, px, py, dx, dist, dirX, dirY, slowFactor }) {
  if (enemy.jumpZ === undefined) enemy.jumpZ = 0;
  if (enemy.jumpCooldown === undefined) enemy.jumpCooldown = 0;
  if (enemy.jumpCooldown > 0) enemy.jumpCooldown--;

  if (enemy.aiState === 'chase') {
    enemy.jumpZ = 0;
    if (enemy.chargeCooldown > 0) enemy.chargeCooldown--;

    if (dist < 290) {
      enemy.facingRight = dx >= 0;
      const moveSpd = enemy.speed * slowFactor;
      const ex = enemy.x + dirX * moveSpd;
      const ey = enemy.y + dirY * moveSpd;
      let movedX = false;
      let movedY = false;

      if (canMoveTo(ex, enemy.y, enemy.size)) { enemy.x = ex; movedX = true; }
      if (canMoveTo(enemy.x, ey, enemy.size)) { enemy.y = ey; movedY = true; }

      const blockedX = Math.abs(dirX) > 0.25 && !movedX;
      const blockedY = Math.abs(dirY) > 0.25 && !movedY;
      if ((blockedX || blockedY) && enemy.jumpCooldown <= 0 && dist > 38) {
        enemy.aiState = 'jump';
        enemy.stateTimer = 22;
        enemy.jumpDirX = dirX;
        enemy.jumpDirY = dirY;
        enemy.jumpCooldown = 45;
        playTone(340, 'triangle', 0.12, 0.1, 560);
      } else if (enemy.chargeCooldown <= 0 && dist < 255) {
        enemy.aiState = 'windup';
        enemy.stateTimer = 34;
        enemy.attackType = Math.random() < 0.8 ? 'zigzag' : 'line';

        if (enemy.attackType === 'line') {
          enemy.chargeDirX = dirX;
          enemy.chargeDirY = dirY;
        } else {
          const side = Math.random() < 0.5 ? 1 : -1;
          const perpX = -dirY * side;
          const perpY = dirX * side;

          const raw1X = dirX * 0.45 + perpX * 0.9;
          const raw1Y = dirY * 0.45 + perpY * 0.9;
          const mag1 = Math.hypot(raw1X, raw1Y) || 1;
          enemy.zDir1X = raw1X / mag1;
          enemy.zDir1Y = raw1Y / mag1;

          const legFrames = 11;
          const legSpeed = 8.0 * slowFactor;
          enemy.zTurn1X = Math.max(TILE_SIZE + 12, Math.min(MAP_WIDTH - TILE_SIZE - 12, cx + enemy.zDir1X * legSpeed * legFrames));
          enemy.zTurn1Y = Math.max(TILE_SIZE + 12, Math.min(MAP_HEIGHT - TILE_SIZE - 12, cy + enemy.zDir1Y * legSpeed * legFrames));

          const raw2X = dirX * 0.55 - perpX * 0.95;
          const raw2Y = dirY * 0.55 - perpY * 0.95;
          const mag2 = Math.hypot(raw2X, raw2Y) || 1;
          enemy.zDir2X = raw2X / mag2;
          enemy.zDir2Y = raw2Y / mag2;

          enemy.zTurn2X = Math.max(TILE_SIZE + 12, Math.min(MAP_WIDTH - TILE_SIZE - 12, enemy.zTurn1X + enemy.zDir2X * legSpeed * legFrames));
          enemy.zTurn2Y = Math.max(TILE_SIZE + 12, Math.min(MAP_HEIGHT - TILE_SIZE - 12, enemy.zTurn1Y + enemy.zDir2Y * legSpeed * legFrames));

          const raw3X = px - enemy.zTurn2X;
          const raw3Y = py - enemy.zTurn2Y;
          const mag3 = Math.hypot(raw3X, raw3Y) || 1;
          enemy.zDir3X = raw3X / mag3;
          enemy.zDir3Y = raw3Y / mag3;
        }
        playSound('roar');
      }
    }
  } else if (enemy.aiState === 'jump') {
    enemy.stateTimer--;
    const progress = 1 - enemy.stateTimer / 22;
    enemy.jumpZ = Math.sin(progress * Math.PI) * 24;

    const jumpSpeed = 3.6 * slowFactor;
    const jx = enemy.x + enemy.jumpDirX * jumpSpeed;
    const jy = enemy.y + enemy.jumpDirY * jumpSpeed;
    if (isInsideMapBounds(jx, jy, enemy.size)) { enemy.x = jx; enemy.y = jy; }

    if (enemy.stateTimer <= 0) {
      enemy.jumpZ = 0;
      if (!canMoveTo(enemy.x, enemy.y, enemy.size)) {
        enemy.stateTimer = 6;
        enemy.jumpZ = 10;
      } else {
        enemy.aiState = 'chase';
      }
    }
  } else if (enemy.aiState === 'windup') {
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      if (enemy.attackType === 'zigzag') {
        enemy.aiState = 'zCharge1';
        enemy.stateTimer = 11;
        enemy.facingRight = enemy.zDir1X >= 0;
      } else {
        enemy.aiState = 'charge';
        enemy.stateTimer = 26;
        enemy.facingRight = enemy.chargeDirX >= 0;
      }
      playSound('dash');
    }
  } else if (enemy.aiState === 'charge') {
    enemy.stateTimer--;
    const dashSpeed = 7.4 * slowFactor;
    const ex = enemy.x + enemy.chargeDirX * dashSpeed;
    const ey = enemy.y + enemy.chargeDirY * dashSpeed;

    if (isInsideMapBounds(ex, ey, enemy.size)) {
      enemy.x = ex;
      enemy.y = ey;
      enemy.jumpZ = !canMoveTo(ex, ey, enemy.size) ? 16 : 0;
    } else {
      enemy.jumpZ = 0;
      enemy.aiState = 'recover';
      enemy.stateTimer = 40;
    }

    if (enemy.stateTimer <= 0 && canMoveTo(enemy.x, enemy.y, enemy.size)) {
      enemy.jumpZ = 0;
      enemy.aiState = 'recover';
      enemy.stateTimer = 38;
    }
  } else if (enemy.aiState === 'zCharge1') {
    enemy.stateTimer--;
    const dashSpeed = 8.0 * slowFactor;
    const ex = enemy.x + enemy.zDir1X * dashSpeed;
    const ey = enemy.y + enemy.zDir1Y * dashSpeed;
    if (isInsideMapBounds(ex, ey, enemy.size)) {
      enemy.x = ex;
      enemy.y = ey;
      enemy.jumpZ = !canMoveTo(ex, ey, enemy.size) ? 16 : 0;
    }
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'zCharge2';
      enemy.stateTimer = 11;
      enemy.facingRight = enemy.zDir2X >= 0;
      playSound('dash');
    }
  } else if (enemy.aiState === 'zCharge2') {
    enemy.stateTimer--;
    const dashSpeed = 8.0 * slowFactor;
    const ex = enemy.x + enemy.zDir2X * dashSpeed;
    const ey = enemy.y + enemy.zDir2Y * dashSpeed;
    if (isInsideMapBounds(ex, ey, enemy.size)) {
      enemy.x = ex;
      enemy.y = ey;
      enemy.jumpZ = !canMoveTo(ex, ey, enemy.size) ? 16 : 0;
    }
    if (enemy.stateTimer <= 0) {
      const freshDx = px - (enemy.x + enemy.size / 2);
      const freshDy = py - (enemy.y + enemy.size / 2);
      const freshDist = Math.hypot(freshDx, freshDy) || 1;
      enemy.zDir3X = freshDx / freshDist;
      enemy.zDir3Y = freshDy / freshDist;
      enemy.facingRight = enemy.zDir3X >= 0;

      enemy.aiState = 'zCharge3';
      enemy.stateTimer = 16;
      playSound('dash');
    }
  } else if (enemy.aiState === 'zCharge3') {
    enemy.stateTimer--;
    const dashSpeed = 8.4 * slowFactor;
    const ex = enemy.x + enemy.zDir3X * dashSpeed;
    const ey = enemy.y + enemy.zDir3Y * dashSpeed;
    if (isInsideMapBounds(ex, ey, enemy.size)) {
      enemy.x = ex;
      enemy.y = ey;
      enemy.jumpZ = !canMoveTo(ex, ey, enemy.size) ? 16 : 0;
    } else {
      enemy.jumpZ = 0;
      enemy.aiState = 'recover';
      enemy.stateTimer = 38;
    }
    if (enemy.stateTimer <= 0 && canMoveTo(enemy.x, enemy.y, enemy.size)) {
      enemy.jumpZ = 0;
      enemy.aiState = 'recover';
      enemy.stateTimer = 38;
    }
  } else if (enemy.aiState === 'recover') {
    enemy.jumpZ = 0;
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'chase';
      enemy.chargeCooldown = 80;
    }
  }
};

window.ENEMY_AI.stalker = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  enemy.facingRight = dx >= 0;

  if (dist < 220) {
    const sideSign = enemy.patrolDir || 1;
    const arcX = dirX * 0.72 - dirY * 0.55 * sideSign;
    const arcY = dirY * 0.72 + dirX * 0.55 * sideSign;
    const ex = enemy.x + arcX * (moveSpd * 1.15);
    const ey = enemy.y + arcY * (moveSpd * 1.15);
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    else enemy.patrolDir *= -1;
    if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
  } else {
    const ey = enemy.y + enemy.patrolDir * (moveSpd * 0.75);
    if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    else enemy.patrolDir *= -1;
  }
};

window.ENEMY_AI.hopper = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  enemy.facingRight = dx >= 0;
  if (enemy.hopTimer === undefined) enemy.hopTimer = 0;
  if (enemy.hopTimer > 0) enemy.hopTimer--;

  if (dist < 230) {
    if (enemy.hopTimer > 14) {
      enemy.jumpZ = Math.sin(((28 - enemy.hopTimer) / 14) * Math.PI) * 14;
      const ex = enemy.x + dirX * (moveSpd * 1.85);
      const ey = enemy.y + dirY * (moveSpd * 1.85);
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    } else {
      enemy.jumpZ = 0;
      if (enemy.hopTimer === 0) enemy.hopTimer = 28;
    }
  } else {
    enemy.jumpZ = 0;
  }
};

window.ENEMY_AI.default = function (enemy, { dx, dist, dirX, dirY, slowFactor }) {
  const moveSpd = enemy.speed * slowFactor;
  enemy.facingRight = dx >= 0;
  if (enemy.dashBurst === undefined) enemy.dashBurst = 0;
  if (enemy.dashBurst > 0) enemy.dashBurst--;

  if (dist < 195) {
    const mult = dist < 95 && enemy.dashBurst === 0 ? 1.65 : 1.0;
    if (dist < 95 && enemy.dashBurst === 0) enemy.dashBurst = 55;
    const ex = enemy.x + dirX * moveSpd * mult;
    const ey = enemy.y + dirY * moveSpd * mult;
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
  } else {
    const ex = enemy.x + enemy.patrolDir * (moveSpd * 0.75);
    if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
    else enemy.patrolDir *= -1;
  }
};
window.ENEMY_AI = window.ENEMY_AI || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

function createColosseumEnemy(data) {
  return {
    ...data,
    subType: data.type,
    size: data.size || 24,
    maxHp: data.hp,
    alive: true,
    dormant: false,
    guardsClue: !!data.guardsClue,
    damage: data.damage || 1,
    isAirborne: false,
    isOffscreen: false,
    noContactDamage: !!data.noContactDamage,
    orbitHitCooldown: 0,
    interferenceTimer: 0,
    spikes: [],
    scanned: true,
    patternScanned: false,
    hitFlash: 0,
    shieldFlash: 0,
    facingRight: true,
    aiState: 'chase',
    stateTimer: 0,
    chargeCooldown: 75,
    chargeDirX: 0,
    chargeDirY: 0
  };
}

function advanceColosseumWave() {
  if (currentEra.theme !== 'colosseum') return;
  if (enemies.some(e => e.alive)) return;

  if (colosseumStage === 0) {
    colosseumStage = 1;
    colosseumGateTimer = 150;
    enemies.push(createColosseumEnemy({
      type: 'mace_boss',
      name: 'VERDUGO DE LA MAZA',
      isBoss: true,
      x: 16 * 32,
      y: 3 * 32,
      size: 32,
      speed: 1.55,
      hp: 10,
      damage: 1
    }));
    triggerAbilityUnlock({
      badge: 'COMPUERTA NORTE ABIERTA — OLEADA 1',
      title: 'VERDUGO DE LA MAZA',
      color: '#f59e0b',
      description: 'Un colosal gladiador blindado entra girando su maza con púas.',
      howToUse: 'ESQUIVA SU GIRO — Atácalo cuando quede mareado con estrellas',
      subHint: 'Usa [ESPACIO] para escanear su trayectoria de giro.'
    });
  } else if (colosseumStage === 1) {
    colosseumStage = 2;
    colosseumGateTimer = 150;
    arenaHealPickup = { x: 16 * 32, y: 13 * 32, size: 24, collected: false };
    enemies.push(
      createColosseumEnemy({
        type: 'valkyrie_archer',
        name: 'ARTEMISA (ARQUERA)',
        isBoss: true,
        x: 14 * 32,
        y: 3 * 32,
        size: 26,
        speed: 1.75,
        hp: 7,
        damage: 1
      }),
      createColosseumEnemy({
        type: 'valkyrie_lancer',
        name: 'VALKIRIA (LANCERA)',
        isBoss: true,
        x: 18 * 32,
        y: 3 * 32,
        size: 26,
        speed: 2.25,
        hp: 8,
        damage: 1
      })
    );
    triggerAbilityUnlock({
      badge: 'COMPUERTA NORTE ABIERTA — OLEADA 2',
      title: 'LAS GEMELAS DE LA ARENA',
      color: '#fb7185',
      description: 'Una arquera letal y una lancera veloz entran juntas a la arena.',
      howToUse: 'SUMINISTRO EN EL CENTRO — Recoge la carne (+1 ♥) para curarte',
      subHint: 'La interferencia Wi-Fi frena a ambas al mismo tiempo.'
    });
  } else if (colosseumStage === 2) {
    colosseumStage = 3;
    colosseumGateTimer = 160;
    arenaHealPickup = { x: 16 * 32, y: 13 * 32, size: 24, collected: false };
    enemies.push(createColosseumEnemy({
      type: 'greatsword_boss',
      name: 'CAMPEÓN DEL MANDOBLE (FASE 1)',
      isBoss: true,
      guardsClue: true,
      phase: 1,
      x: 16 * 32,
      y: 3 * 32,
      size: 38,
      speed: 1.45,
      hp: 14,
      damage: 2
    }));
    triggerAbilityUnlock({
      badge: 'COMPUERTA NORTE ABIERTA — JEFE FINAL',
      title: 'CAMPEÓN DEL MANDOBLE',
      color: '#ef4444',
      description: 'Lanza su espadón y salta creando un asterisco de alambres al rojo vivo.',
      howToUse: 'RECARGA VIDA EN EL CENTRO (+1 ♥) — Esquiva su caída y los alambres',
      subHint: '¡Su armadura es solo la primera fase del combate!'
    });
  }
}

window.ON_ENEMY_DEFEAT.gladiator = advanceColosseumWave;
window.ON_ENEMY_DEFEAT.mace_boss = advanceColosseumWave;
window.ON_ENEMY_DEFEAT.valkyrie_archer = advanceColosseumWave;
window.ON_ENEMY_DEFEAT.valkyrie_lancer = advanceColosseumWave;

// Transición de Fase 1 -> Fase 2 (Carro de Guerra + Suelta el Espadón)
function startChampionPhase2(enemy) {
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

  // Suelta su Espadón en el centro de la arena para que el jugador lo recoja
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
}

// Recompensa Final al derrotar al Campeón en Fase 3 -> +1 Corazón Extra Permanente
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

// GLADIADORES CON ESPADA
window.ENEMY_AI.gladiator = function (enemy, { eIndex, cx, cy, px, py, dist, slowFactor }) {
  enemy.noContactDamage = true;
  if (enemy.swordCooldown === undefined) enemy.swordCooldown = 25;
  if (enemy.swordTimer === undefined) enemy.swordTimer = 0;
  if (enemy.swordCooldown > 0) enemy.swordCooldown--;
  if (enemy.swordTimer > 0) enemy.swordTimer--;

  let targetX = px, targetY = py, targetDist = dist, targetEnemy = null;
  if (dist > 200) {
    let bestRivalDist = 380;
    enemies.forEach((other, oIdx) => {
      if (oIdx === eIndex || !other.alive || other.type !== 'gladiator') return;
      if (other.faction === enemy.faction) return;
      const ox = other.x + other.size / 2;
      const oy = other.y + other.size / 2;
      const dRival = Math.hypot(ox - cx, oy - cy);
      if (dRival < bestRivalDist) {
        bestRivalDist = dRival;
        targetX = ox;
        targetY = oy;
        targetDist = dRival;
        targetEnemy = other;
      }
    });
  }

  const tDx = targetX - cx;
  const tDy = targetY - cy;
  const tDist = Math.hypot(tDx, tDy) || 1;
  const tDirX = tDx / tDist;
  const tDirY = tDy / tDist;
  enemy.facingRight = tDirX >= 0;

  if (targetDist < 420) {
    if (targetDist > 34) {
      const moveSpd = enemy.speed * slowFactor;
      const ex = enemy.x + tDirX * moveSpd;
      const ey = enemy.y + tDirY * moveSpd;
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    }

    if (targetDist <= 46 && enemy.swordCooldown === 0) {
      enemy.swordTimer = 12;
      enemy.swordCooldown = 58;
      enemy.swordDirX = tDirX;
      enemy.swordDirY = tDirY;

      if (targetEnemy) {
        damageEnemy(targetEnemy, tDirX, tDirY, dist > 320);
      } else if (player.invincibleTimer === 0) {
        playSound('sword');
        damagePlayer(1, 55);
      }
    }
  }
};

// JEFE 1: VERDUGO DE LA MAZA CON PÚAS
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

// JEFE 2A: ARQUERA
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

// JEFE 2B: LANCERA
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

// ========================================================
// JEFE FINAL ERA 3: CAMPEÓN DEL COLISEO (3 FASES)
// ========================================================
window.ENEMY_AI.greatsword_boss = function (enemy, { cx, cy, px, py, dx, dist, dirX, dirY, slowFactor }) {
  if (enemy.phase === undefined) enemy.phase = 1;

  // --------------------------------------------------------
  // FASE 1: ARMADURA PESADA + LANZAMIENTO DE ESPADÓN + SALTO ASTERISCO
  // --------------------------------------------------------
  // --------------------------------------------------------
  // FASE 1: ARMADURA PESADA (4 ATAQUES EQUILIBRADOS)
  // --------------------------------------------------------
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

      // 1. Golpe cercano directo con el espadón (sin tirarlo)
      if (enemy.meleeCooldown <= 0 && dist < 85) {
        enemy.aiState = 'meleeWindup';
        enemy.stateTimer = 26;
        enemy.slashDirX = dirX;
        enemy.slashDirY = dirY;
        playSound('roar');
      }
      // 2. Ataque original: Tajo frontal que deja 4 alambres candentes en línea
      else if (enemy.slashCooldown <= 0 && dist >= 85 && dist < 210) {
        enemy.aiState = 'slashWindup';
        enemy.stateTimer = 34;
        enemy.slashDirX = dirX;
        enemy.slashDirY = dirY;
        playSound('roar');
      }
      // 3. Salto Alto + Asterisco (solo a veces, con cooldown largo)
      else if (enemy.leapCooldown <= 0 && dist >= 160 && dist < 440 && Math.random() < 0.35) {
        enemy.aiState = 'leapWindup';
        enemy.stateTimer = 30;
        playSound('roar');
      }
      // 4. Lanzar espadón como bumerán a distancia
      else if (enemy.throwCooldown <= 0 && dist >= 140 && dist < 420) {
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
        enemy.aiState = 'asteriskWarn'; // Primero avisa en rojo antes de sacar el fuego
        enemy.stateTimer = 46; // ~0.76 segundos de aviso limpio en rojo
        enemy.leapCooldown = 340; // Pasa buen rato antes de volver a saltar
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
            barbedWires.push({
              x: wx,
              y: wy,
              w: 22,
              h: 22,
              life: 85 // Permanecen poco tiempo (~1.4 segundos)
            });
          }
        });
      }
    } else if (enemy.aiState === 'asteriskActive') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'chase';
      }
    }
    return;
  }

  // --------------------------------------------------------
  // FASE 2: CARRO DE GUERRA TIRADO POR 2 CABALLOS
  // --------------------------------------------------------
  if (enemy.phase === 2) {
    if (enemy.aiState === 'p2_prepare') {
      enemy.stateTimer--;
      if (enemy.stateTimer <= 0) {
        enemy.aiState = 'p2_warn';
        enemy.isOffscreen = true;
        enemy.stateTimer = 46; // Margen estrecho para esquivar

        // Elegir embestida horizontal o vertical alineada cerca del jugador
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
          // El carro se estrella contra el muro y pasa a Fase 3 (Espada y Escudo)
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

  // --------------------------------------------------------
  // FASE 3: DUELO CON ESPADA Y ESCUDO (Vulnerable al contraataque con Espadón)
  // --------------------------------------------------------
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
        enemy.stateTimer = 26; // Ventana clara para contraatacar con el Espadón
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
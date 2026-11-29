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
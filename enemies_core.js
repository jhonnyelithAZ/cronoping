window.ENEMY_AI = window.ENEMY_AI || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

let enemyProjectiles = [];
let barbedWires = [];

function isMapBorder(row, col) {
  return row <= 0 || row >= map.length - 1 || col <= 0 || col >= map[0].length - 1;
}

function isInsideMapBounds(newX, newY, size) {
  return (
    newX >= TILE_SIZE &&
    newX + size <= MAP_WIDTH - TILE_SIZE &&
    newY >= TILE_SIZE &&
    newY + size <= MAP_HEIGHT - TILE_SIZE
  );
}

function destroyTileAt(row, col) {
  if (isMapBorder(row, col)) return false;
  if (map[row][col] !== 0) {
    map[row][col] = 0;
    const tx = col * TILE_SIZE + 16;
    const ty = row * TILE_SIZE + 16;
    for (let i = 0; i < 6; i++) {
      mineParticles.push({
        x: tx,
        y: ty,
        vx: (Math.random() - 0.5) * 5,
        vy: (Math.random() - 0.5) * 5,
        life: 24
      });
    }
    return true;
  }
  return false;
}

function destroyTilesInBox(x, y, size) {
  const minCol = Math.max(1, Math.floor(x / TILE_SIZE));
  const maxCol = Math.min(map[0].length - 2, Math.floor((x + size) / TILE_SIZE));
  const minRow = Math.max(1, Math.floor(y / TILE_SIZE));
  const maxRow = Math.min(map.length - 2, Math.floor((y + size) / TILE_SIZE));

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      destroyTileAt(r, c);
    }
  }
}

function destroyTilesAround(cx, cy, radius) {
  const minCol = Math.max(1, Math.floor((cx - radius) / TILE_SIZE));
  const maxCol = Math.min(map[0].length - 2, Math.floor((cx + radius) / TILE_SIZE));
  const minRow = Math.max(1, Math.floor((cy - radius) / TILE_SIZE));
  const maxRow = Math.min(map.length - 2, Math.floor((cy + radius) / TILE_SIZE));

  for (let r = minRow; r <= maxRow; r++) {
    for (let c = minCol; c <= maxCol; c++) {
      const tx = c * TILE_SIZE + 16;
      const ty = r * TILE_SIZE + 16;
      if (Math.hypot(tx - cx, ty - cy) <= radius) {
        destroyTileAt(r, c);
      }
    }
  }
}

function damageEnemy(enemy, pushDirX, pushDirY, silent = false, sourceType = 'melee', damageAmount = 1) {
  if (enemy.dormant || enemy.isAirborne || enemy.isOffscreen || enemy.aiState === 'dying') return;

  if (enemy.type === 'trex_boss' && enemy.aiState !== 'stunned') {
    for (let i = 0; i < 3; i++) {
      mineParticles.push({
        x: enemy.x + enemy.size / 2,
        y: enemy.y + enemy.size / 2,
        vx: (Math.random() - 0.5) * 3.5,
        vy: (Math.random() - 0.5) * 3.5,
        life: 12
      });
    }
  }

  if (enemy.type === 'greatsword_boss' && enemy.phase === 2) {
    playTone(240, 'square', 0.06, 0.1, 160);
    return;
  }

  if (enemy.type === 'greatsword_boss' && enemy.phase === 3) {
    if (enemy.aiState === 'p3_guard') {
      if (enemy.isLunging && (sourceType === 'greatsword' || sourceType === 'air_wave')) {
        enemy.aiState = 'p3_stunned';
        enemy.isLunging = false;
        enemy.stateTimer = 150;
        playSound('slam');
        showMessage('¡CONTRAATAQUE PERFECTO! Rompiste su guardia con el Espadón. ¡Atácalo!', 180);
        return;
      }

      playTone(580, 'square', 0.08, 0.14, 320);
      enemy.shieldFlash = 10;
      if (sourceType === 'stone') {
        showMessage('¡Bloqueó la piedra con su escudo! Recoge el Espadón y golpéalo cuando embista.', 160);
      } else if (sourceType === 'air_wave') {
        showMessage('¡Cubrió la onda de aire con el escudo! Lánzala justo cuando haga su embestida.', 160);
      } else {
        showMessage('¡ESCUDO LEVANTADO! Atácalo con el Espadón cuando haga su embestida corta.', 150);
      }
      return;
    }
  }

  enemy.hp -= damageAmount;
  enemy.hitFlash = 10;
  if (!silent) playSound('hit');

  if (raptorFrenzyTimer <= 0 && !kamehameha.active) {
    specialEnergy = Math.min(specialMaxEnergy, specialEnergy + 10);
  }

  const push = enemy.isBoss ? 3 : 14;
  const px = enemy.x + pushDirX * push;
  const py = enemy.y + pushDirY * push;
  if (canMoveTo(px, py, enemy.size)) {
    enemy.x = px;
    enemy.y = py;
  }

  if (enemy.hp <= 0) {
    if (enemy.type === 'greatsword_boss' && (enemy.phase === undefined || enemy.phase === 1)) {
      startChampionPhase2(enemy);
      return;
    }

    if (enemy.type === 'trex_boss' && enemy.aiState !== 'dying') {
      enemy.hp = 0;
      enemy.aiState = 'dying';
      enemy.stateTimer = 85;
      enemy.noContactDamage = true;
      enemyProjectiles = [];
      playSound('roar');
      return;
    }

    enemy.alive = false;
    if (typeof isBossRushActive !== 'undefined' && isBossRushActive && enemy.isBoss) {
      enemyProjectiles = [];
      player.hp = Math.min(player.maxHp, player.hp + 1);
      specialEnergy = specialMaxEnergy;
      playSound('clue');
      showMessage(`¡${enemy.name} DERROTADO! (+1 ♥ y Energía Especial al 100%)`, 160);
    } else {
      const onDefeat = window.ON_ENEMY_DEFEAT[enemy.type];
      if (onDefeat) onDefeat(enemy);
    }
  }
}

function updateBarbedWires() {
  const playerBox = { x: player.x, y: player.y, w: player.size, h: player.size };

  for (let i = barbedWires.length - 1; i >= 0; i--) {
    const w = barbedWires[i];
    w.life--;
    if (w.life <= 0) {
      barbedWires.splice(i, 1);
      continue;
    }

    const wBox = { x: w.x - w.w / 2, y: w.y - w.h / 2, w: w.w, h: w.h };
    if (player.invincibleTimer === 0 && raptorFrenzyTimer === 0 && rectsOverlap(playerBox, wBox)) {
      damagePlayer(1, 55);
      showMessage('¡Te quemaste con los alambres de púas al rojo vivo! (-1 ♥)', 130);
    }
  }
}

function updateEnemyProjectiles() {
  const playerBox = { x: player.x, y: player.y, w: player.size, h: player.size };

  for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
    const b = enemyProjectiles[i];

    if (b.kind === 'sand_tornado') {
      const mag = Math.hypot(b.vx, b.vy) || 1;
      const perpX = -b.vy / mag;
      const perpY = b.vx / mag;
      const wave = Math.sin(frameCount * 0.25 + (b.wobbleOffset || 0)) * 1.4;
      b.x += b.vx + perpX * wave;
      b.y += b.vy + perpY * wave;
      b.life--;
    } else if (b.kind === 'thrown_sword') {
      b.life--;
      b.spinAngle = (b.spinAngle || 0) + 0.28;
      if (b.life < 55 && b.owner && b.owner.alive) {
        const ox = (b.owner.x + b.owner.size / 2) - (b.x + b.size / 2);
        const oy = (b.owner.y + b.owner.size / 2) - (b.y + b.size / 2);
        const od = Math.hypot(ox, oy) || 1;
        b.vx = (ox / od) * 5.0;
        b.vy = (oy / od) * 5.0;
        if (od < 26) {
          enemyProjectiles.splice(i, 1);
          continue;
        }
      }
      b.x += b.vx;
      b.y += b.vy;
    } else {
      b.x += b.vx;
      b.y += b.vy;
      b.life--;
    }

    const centerX = b.x + b.size / 2;
    const centerY = b.y + b.size / 2;
    const col = Math.floor(centerX / TILE_SIZE);
    const row = Math.floor(centerY / TILE_SIZE);

    if (b.life <= 0 || isMapBorder(row, col)) {
      for (let k = 0; k < 5; k++) {
        mineParticles.push({
          x: centerX,
          y: centerY,
          vx: (Math.random() - 0.5) * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 16
        });
      }
      enemyProjectiles.splice(i, 1);
      continue;
    }

    if (map[row][col] !== 0) {
      if (b.kind === 'arrow' || b.kind === 'blue_fire' || b.kind === 'void_orb') {
        enemyProjectiles.splice(i, 1);
        continue;
      } else {
        destroyTileAt(row, col);
        playTone(150, 'square', 0.06, 0.1, 70);
      }
    }

    const bBox = { x: b.x, y: b.y, w: b.size, h: b.size };
    if (player.invincibleTimer === 0 && raptorFrenzyTimer === 0 && rectsOverlap(playerBox, bBox)) {
      damagePlayer(b.damage, 60);
      if (b.kind !== 'thrown_sword') {
        enemyProjectiles.splice(i, 1);
      }
    }
  }
}

function updateEnemies() {
  const playerBox = { x: player.x, y: player.y, w: player.size, h: player.size };

  enemies.forEach((enemy, eIndex) => {
    if (!enemy.alive || enemy.dormant) return;
    if (enemy.hitFlash > 0) enemy.hitFlash--;
    if (enemy.shieldFlash > 0) enemy.shieldFlash--;
    if (enemy.orbitHitCooldown > 0) enemy.orbitHitCooldown--;
    if (enemy.frenzyHitCooldown > 0) enemy.frenzyHitCooldown--;
    if (enemy.kamehamehaHitCooldown > 0) enemy.kamehamehaHitCooldown--;
    if (enemy.interferenceTimer > 0) enemy.interferenceTimer--;

    const slowFactor = enemy.interferenceTimer > 0 ? 0.48 : 1;
    const cx = enemy.x + enemy.size / 2;
    const cy = enemy.y + enemy.size / 2;
    const px = player.x + player.size / 2;
    const py = player.y + player.size / 2;
    const dx = px - cx;
    const dy = py - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const dirX = dx / dist;
    const dirY = dy / dist;

    const ctxData = { eIndex, cx, cy, px, py, dx, dy, dist, dirX, dirY, slowFactor };
    const aiHandler = window.ENEMY_AI[enemy.type] || window.ENEMY_AI[enemy.subType] || window.ENEMY_AI.default;
    if (aiHandler) aiHandler(enemy, ctxData);

    if (enemy.isAirborne || enemy.isOffscreen || enemy.noContactDamage) return;

    const enemyBox = { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size };
    if (player.invincibleTimer === 0 && raptorFrenzyTimer === 0 && rectsOverlap(playerBox, enemyBox)) {
      damagePlayer(enemy.damage, 60);
    }
  });

  updateEnemyProjectiles();
  updateBarbedWires();
}
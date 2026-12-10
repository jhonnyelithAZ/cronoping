const keys = {};

function getDirectionFromKey(key) {
  if (key === 'w' || key === 'arrowup') return 'up';
  if (key === 's' || key === 'arrowdown') return 'down';
  if (key === 'a' || key === 'arrowleft') return 'left';
  if (key === 'd' || key === 'arrowright') return 'right';
  return '';
}

function findNearestEnemy() {
  const px = player.x + player.size / 2;
  const py = player.y + player.size / 2;
  let nearest = null;
  let minDist = Infinity;

  enemies.forEach((e) => {
    if (!e.alive || e.dormant || e.isAirborne || e.isOffscreen) return;
    const ex = e.x + e.size / 2;
    const ey = e.y + e.size / 2;
    const d = Math.hypot(ex - px, ey - py);
    if (d < minDist) {
      minDist = d;
      nearest = e;
    }
  });
  return nearest;
}

function activateSpecialAbility() {
  if (!equippedSpecial) {
    showMessage('Aún no has absorbido ninguna habilidad especial de jefe.', 140);
    return;
  }
  if (specialEnergy < specialMaxEnergy) {
    showMessage(`Habilidad especial recargando (${Math.floor(specialEnergy)}%).`, 110);
    return;
  }

  // 1. ESPECIAL RAPTOR: 3 segundos de embestida invulnerable dirigida con los controles
  if (equippedSpecial === 'raptor') {
    specialEnergy = 0;
    raptorFrenzyTimer = 180;
    raptorTrail = [];
    raptorFrenzyDirX = player.facing === 'left' ? -1 : player.facing === 'right' ? 1 : 0;
    raptorFrenzyDirY = player.facing === 'up' ? -1 : player.facing === 'down' ? 1 : 0;
    playSound('roar');
    playSound('dash');
    showMessage('¡FRENESÍ DEL RAPTOR (3s)! Guía tu embestida invulnerable con [WASD] / [Flechas].', 180);
    return;
  }

  // 1B. ESPECIAL ESCARABAJO: Otorga +2 de Escudo Escarabajo dorado persistente sobre los corazones
  if (equippedSpecial === 'scarab') {
    specialEnergy = 0;
    const shieldGain = 2;
    player.scarabShield = Math.min(player.maxHp, (player.scarabShield || 0) + shieldGain);
    player.invincibleTimer = Math.max(player.invincibleTimer, 24);
    playTone(520, 'triangle', 0.16, 0.14, 880);
    showMessage(`¡ESCUDO ESCARABAJO! +${shieldGain} coraza dorada sobre tus corazones.`, 170);
    return;
  }

  // 2. ESPECIAL COLOSO: Arroja las rocas flotantes hacia el enemigo más cercano (o al frente si no hay)
  if (equippedSpecial === 'colossus') {
    const stones = getOrbitingStones().filter(s => s.active);
    if (stones.length === 0) {
      showMessage('¡El cinturón de rocas aún se está regenerando!', 130);
      return;
    }

    const target = findNearestEnemy();
    const fDirX = player.facing === 'left' ? -1 : player.facing === 'right' ? 1 : 0;
    const fDirY = player.facing === 'up' ? -1 : player.facing === 'down' ? 1 : 0;
    const tx = target ? (target.x + target.size / 2) : (player.x + player.size / 2 + fDirX * 260);
    const ty = target ? (target.y + target.size / 2) : (player.y + player.size / 2 + fDirY * 260);

    specialEnergy = 0;

    stones.forEach((s) => {
      orbitStones[s.index].active = false;
      orbitStones[s.index].respawnTimer = 420;

      const dx = tx - s.x;
      const dy = ty - s.y;
      const mag = Math.hypot(dx, dy) || 1;
      const speed = 8.5;

      projectiles.push({
        kind: 'colossus_rock',
        target: target || null,
        x: s.x - 6,
        y: s.y - 6,
        size: 12,
        vx: (dx / mag) * speed,
        vy: (dy / mag) * speed,
        life: 90
      });
    });

    playSound('slam');
    const dest = target ? `hacia ${target.name}` : 'al frente';
    showMessage(`¡LLUVIA DE METEOROS! Arrojaste ${stones.length} rocas ${dest}.`, 160);
    return;
  }

  // 3. ESPECIAL ESPADÓN: Torbellino giratorio continuo de 3s (estilo Link clásico) con mitad de daño recibido
  if (equippedSpecial === 'greatsword') {
    specialEnergy = 0;
    greatswordSpinTimer = 180;
    greatswordSpinAngle = 0;
    attack.active = false;
    playSound('sword');
    playTone(760, 'sine', 0.18, 0.15, 320);
    showMessage('¡TORBELLINO DEL ESPADÓN (3s)! Gira y muévete con [WASD] (50% defensa).', 170);
    return;
  }

  // 4. ESPECIAL ARQUITECTO (ENERGÍA VIVIENTE): Ráfaga ancha durante 3s con movimiento lento para apuntar
  if (equippedSpecial === 'architect') {
    specialEnergy = 0;
    const dirX = player.facing === 'left' ? -1 : player.facing === 'right' ? 1 : 0;
    const dirY = player.facing === 'up' ? -1 : player.facing === 'down' ? 1 : 0;
    kamehameha = {
      active: true,
      timer: 180,
      dirX,
      dirY,
      endX: player.x + player.size / 2 + dirX * 480,
      endY: player.y + player.size / 2 + dirY * 480,
      targetBlock: null
    };
    playTone(220, 'sawtooth', 0.35, 0.18, 680);
    showMessage('¡ENERGÍA VIVIENTE! Muévete despacio con [WASD] para apuntar el rayo (3s).', 180);
  }
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const devKeys = ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12'];
  if (key === 'tab' || key === ' ' || devKeys.includes(key)) e.preventDefault();
  keys[key] = true;

  if (key === 'f1') { jumpToEraDev(0, 'start'); return; }
  if (key === 'f2') { jumpToEraDev(0, 'stampede'); return; }
  if (key === 'f3') { jumpToEraDev(0, 'trex'); return; }
  if (key === 'f4') { jumpToEraDev(1, 'start'); return; }
  if (key === 'f5') { jumpToEraDev(1, 'worm'); return; }
  if (key === 'f6') { jumpToEraDev(2, 'start'); return; }
  if (key === 'f7') { jumpToEraDev(2, 'wave1'); return; }
  if (key === 'f8') { jumpToEraDev(2, 'wave2'); return; }
  if (key === 'f9') { jumpToEraDev(2, 'boss'); return; }
  if (key === 'f10') { jumpToEraDev(3, 'start'); return; }
  if (key === 'f11') { jumpToEraDev(3, 'boss'); return; }
  if (key === 'f12') {
    e.preventDefault();
    startBossRushMode();
    return;
  }

  if (gameState === 'ability_unlock') {
    if (unlockedAbilityData && unlockedAbilityData.lockTimer <= 0 && (key === 'enter' || key === ' ')) {
      gameState = 'playing';
      unlockedAbilityData = null;
      playTone(620, 'sine', 0.08, 0.1);
    }
    return;
  }

  if (gameState === 'title') {
    if (key === 'enter' || key === ' ') startNewGame();
    return;
  }

  if (gameState === 'gameover' || gameState === 'victory') {
    if (key === 'r') startNewGame();
    if (key === 'enter') gameState = 'title';
    return;
  }

  if (key === 'm' || key === 'tab') {
    gameState = gameState === 'phone' ? 'playing' : 'phone';
    playTone(gameState === 'phone' ? 660 : 440, 'sine', 0.08, 0.1);
    return;
  }

  if (gameState === 'phone') {
    if (typeof handlePhoneMenuKey === 'function') handlePhoneMenuKey(key);
    return;
  }

  if (gameState !== 'playing') return;

  // Activar Habilidad Especial con [I] y alternar con [U] (anterior) / [O] (siguiente)
  if (key === 'i') {
    activateSpecialAbility();
    return;
  }
  if (key === 'u') {
    cycleSpecialAbility(-1);
    return;
  }
  if (key === 'o') {
    cycleSpecialAbility(1);
    return;
  }

  // Pasiva: Arremetida Raptor con doble toque
  const dir = getDirectionFromKey(key);
  if (dir && !e.repeat && hasRaptorDash && raptorFrenzyTimer <= 0 && greatswordSpinTimer <= 0 && !kamehameha.active) {
    if (dash.cooldown > 0 || dash.timer > 0) {
      lastTapDir = '';
    } else {
      const now = performance.now();
      if (dir === lastTapDir && now - lastTapTime < 480) {
        dash.timer = 15;
        dash.cooldown = 105;
        dash.dirX = dir === 'left' ? -1 : dir === 'right' ? 1 : 0;
        dash.dirY = dir === 'up' ? -1 : dir === 'down' ? 1 : 0;
        player.facing = dir;
        player.invincibleTimer = Math.max(player.invincibleTimer, 17);
        playSound('dash');
        lastTapDir = '';
        lastTapTime = 0;
      } else {
        lastTapDir = dir;
        lastTapTime = now;
      }
    }
  }

  if (key === 'q' && hasPickaxe && nearbyRock) {
    map[nearbyRock.row][nearbyRock.col] = 0;
    slingAmmo += 3;
    playSound('mine');
    for (let i = 0; i < 8; i++) {
      mineParticles.push({
        x: nearbyRock.x + 16, y: nearbyRock.y + 16,
        vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 4,
        life: 20
      });
    }
    showMessage(`¡Roca picada! Obtuviste +3 piedras (Total: ${slingAmmo})`, 160);
    nearbyRock = null;
    return;
  }

  if (key === '1' && unlockedWeapons.includes('spear')) {
    equippedWeapon = 'spear';
    playTone(500, 'triangle', 0.06, 0.1);
    showMessage('Arma equipada: Lanza de sílex', 90);
  }
  if (key === '2' && (unlockedWeapons.includes('sword') || unlockedWeapons.includes('greatsword'))) {
    equippedWeapon = hasGreatsword ? 'greatsword' : 'sword';
    playTone(620, 'triangle', 0.06, 0.1);
    showMessage(`Arma equipada: ${WEAPONS[equippedWeapon].name}`, 90);
  }
  if (key === '3' && unlockedWeapons.includes('sling')) {
    equippedWeapon = 'sling';
    playTone(720, 'triangle', 0.06, 0.1);
    showMessage(`Arma equipada: Honda de cuero (${slingAmmo} piedras)`, 90);
  }

  if ((key === ' ' || key === 'e') && !pulse.active && player.battery >= 10) {
    pulse.active = true;
    pulse.x = player.x + player.size / 2;
    pulse.y = player.y + player.size / 2;
    pulse.radius = 10;
    player.battery -= 10;
    playSound('pulse');
  }

  // Ataque normal con [J] (o [F])
  if ((key === 'j' || key === 'f') && attack.cooldown === 0 && !kamehameha.active && greatswordSpinTimer <= 0) {
    if (equippedWeapon === 'sling') {
      if (slingAmmo > 0) {
        slingAmmo--;
        attack.cooldown = 18;
        let vx = 0, vy = 0;
        const pSpeed = 7.5;
        if (player.facing === 'up') vy = -pSpeed;
        if (player.facing === 'down') vy = pSpeed;
        if (player.facing === 'left') vx = -pSpeed;
        if (player.facing === 'right') vx = pSpeed;

        projectiles.push({
          kind: 'stone',
          x: player.x + player.size / 2 - 4,
          y: player.y + player.size / 2 - 4,
          size: 8, vx, vy
        });
        playSound('sling');
      } else {
        showMessage('¡Sin piedras! Pica rocas con [Q] o cambia de arma.', 140);
      }
    } else if (!attack.active) {
      attack.active = true;
      attack.timer = 14;
      attack.cooldown = 16;
      attack.hitEnemies = [];
      playSound(equippedWeapon === 'greatsword' ? 'sword' : equippedWeapon);

      if (equippedWeapon === 'greatsword') {
        let vx = 0, vy = 0;
        const waveSpeed = 8.4;
        if (player.facing === 'up') vy = -waveSpeed;
        if (player.facing === 'down') vy = waveSpeed;
        if (player.facing === 'left') vx = -waveSpeed;
        if (player.facing === 'right') vx = waveSpeed;

        projectiles.push({
          kind: 'air_wave',
          x: player.x + player.size / 2 - 8,
          y: player.y + player.size / 2 - 8,
          size: 16,
          vx,
          vy,
          life: 32
        });
        playTone(680, 'sine', 0.1, 0.12, 340);
      }
    }
  }
});

window.addEventListener('keyup', (e) => keys[e.key.toLowerCase()] = false);

// COLISIONES Y UTILIDADES
function isSolid(x, y) {
  const col = Math.floor(x / TILE_SIZE);
  const row = Math.floor(y / TILE_SIZE);
  if (row < 0 || row >= map.length || col < 0 || col >= map[0].length) return true;
  return map[row][col] !== 0;
}

function canMoveTo(newX, newY, size) {
  const margin = 2;
  return (
    !isSolid(newX + margin, newY + margin) &&
    !isSolid(newX + size - margin, newY + margin) &&
    !isSolid(newX + margin, newY + size - margin) &&
    !isSolid(newX + size - margin, newY + size - margin)
  );
}

function rectsOverlap(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

function getOrbitingStones() {
  if (orbitStones.length === 0) initOrbitStones();
  const stones = [];
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  const radius = 48;
  const total = orbitStones.length;
  for (let i = 0; i < total; i++) {
    const angle = frameCount * 0.075 + ((Math.PI * 2) / total) * i;
    stones.push({
      index: i,
      active: orbitStones[i].active,
      x: cx + Math.cos(angle) * radius,
      y: cy + Math.sin(angle) * radius
    });
  }
  return stones;
}

function findNearbyRock() {
  if (!hasPickaxe) return null;
  const px = player.x + player.size / 2, py = player.y + player.size / 2;
  const pCol = Math.floor(px / TILE_SIZE), pRow = Math.floor(py / TILE_SIZE);
  let closest = null, minDist = 44;

  for (let r = pRow - 1; r <= pRow + 1; r++) {
    for (let c = pCol - 1; c <= pCol + 1; c++) {
      if (r < 0 || r >= map.length || c < 0 || c >= map[0].length) continue;
      if (map[r][c] === 2) {
        const dist = Math.hypot((c * TILE_SIZE + 16) - px, (r * TILE_SIZE + 16) - py);
        if (dist < minDist) {
          minDist = dist;
          closest = { row: r, col: c, x: c * TILE_SIZE, y: r * TILE_SIZE };
        }
      }
    }
  }
  return closest;
}

function getWeaponHitbox() {
  const isGreatsword = equippedWeapon === 'greatsword';
  const isSword = equippedWeapon === 'sword' || isGreatsword;
  const reach = isGreatsword ? 56 : (isSword ? 30 : 32);
  const thickness = isGreatsword ? 44 : (isSword ? 28 : 10);
  const cx = player.x + player.size / 2, cy = player.y + player.size / 2;

  if (player.facing === 'up')    return { x: cx - thickness / 2, y: player.y - reach, w: thickness, h: reach };
  if (player.facing === 'down')  return { x: cx - thickness / 2, y: player.y + player.size, w: thickness, h: reach };
  if (player.facing === 'left')  return { x: player.x - reach, y: cy - thickness / 2, w: reach, h: thickness };
  return { x: player.x + player.size, y: cy - thickness / 2, w: reach, h: thickness };
}

function getCurrentTarget() { return clue.collected ? rift : clue; }

function getDistanceTo(obj) {
  return Math.hypot((obj.x + obj.size / 2) - (player.x + player.size / 2), (obj.y + obj.size / 2) - (player.y + player.size / 2));
}

function getWifiBars() {
  const dist = getDistanceTo(getCurrentTarget());
  if (dist < 150) return 4;
  if (dist < 320) return 3;
  if (dist < 540) return 2;
  if (dist < 820) return 1;
  return 0;
}

function updatePlayerMovementAndPickups() {
  if (player.invincibleTimer > 0) player.invincibleTimer--;
  if (attack.cooldown > 0) attack.cooldown--;
  if (dash.cooldown > 0) dash.cooldown--;
  if (charger.cooldown > 0) charger.cooldown--;
  if (fruitTree && fruitTree.cooldown > 0) fruitTree.cooldown--;

  if (unlockedSpecials.length > 0 && raptorFrenzyTimer <= 0 && greatswordSpinTimer <= 0 && !kamehameha.active && specialEnergy < specialMaxEnergy) {
    specialEnergy = Math.min(specialMaxEnergy, specialEnergy + 0.24);
  }

  for (let i = raptorTrail.length - 1; i >= 0; i--) {
    raptorTrail[i].life--;
    if (raptorTrail[i].life <= 0) raptorTrail.splice(i, 1);
  }

  let nextX = player.x, nextY = player.y;
  player.isMoving = false;

  if (kamehameha.active) {
    // Movimiento lento mientras disparas para apuntar y barrer el rayo
    const slowSpeed = player.speed * 0.45;
    if (keys['a'] || keys['arrowleft'])  { nextX -= slowSpeed; player.facing = 'left'; player.isMoving = true; }
    if (keys['d'] || keys['arrowright']) { nextX += slowSpeed; player.facing = 'right'; player.isMoving = true; }
    if (canMoveTo(nextX, player.y, player.size)) player.x = nextX;

    if (keys['w'] || keys['arrowup'])    { nextY -= slowSpeed; player.facing = 'up'; player.isMoving = true; }
    if (keys['s'] || keys['arrowdown'])  { nextY += slowSpeed; player.facing = 'down'; player.isMoving = true; }
    if (canMoveTo(player.x, nextY, player.size)) player.y = nextY;

    kamehameha.dirX = player.facing === 'left' ? -1 : player.facing === 'right' ? 1 : 0;
    kamehameha.dirY = player.facing === 'up' ? -1 : player.facing === 'down' ? 1 : 0;
  } else if (greatswordSpinTimer > 0) {
    // Torbellino giratorio continuo de 3 segundos controlado por el jugador
    greatswordSpinTimer--;
    greatswordSpinAngle += 0.48;

    const spinMoveSpeed = player.speed * 1.12;
    if (keys['a'] || keys['arrowleft'])  { nextX -= spinMoveSpeed; player.facing = 'left'; player.isMoving = true; }
    if (keys['d'] || keys['arrowright']) { nextX += spinMoveSpeed; player.facing = 'right'; player.isMoving = true; }
    if (canMoveTo(nextX, player.y, player.size)) player.x = nextX;

    if (keys['w'] || keys['arrowup'])    { nextY -= spinMoveSpeed; player.facing = 'up'; player.isMoving = true; }
    if (keys['s'] || keys['arrowdown'])  { nextY += spinMoveSpeed; player.facing = 'down'; player.isMoving = true; }
    if (canMoveTo(player.x, nextY, player.size)) player.y = nextY;

    if (greatswordSpinTimer % 14 === 0) {
      playTone(620, 'sine', 0.08, 0.09, 340);
    }

    const cx = player.x + player.size / 2;
    const cy = player.y + player.size / 2;
    const spinRadius = 72;

    // Desvía/destruye proyectiles enemigos que entren en el remolino
    for (let i = enemyProjectiles.length - 1; i >= 0; i--) {
      const b = enemyProjectiles[i];
      if (Math.hypot((b.x + b.size / 2) - cx, (b.y + b.size / 2) - cy) <= spinRadius) {
        enemyProjectiles.splice(i, 1);
      }
    }

    // Corta a todos los enemigos dentro del radio del Espadón giratorio
    enemies.forEach((enemy) => {
      if (!enemy.alive || enemy.dormant || enemy.isAirborne || enemy.isOffscreen) return;
      if (enemy.frenzyHitCooldown > 0) return;
      const ex = enemy.x + enemy.size / 2;
      const ey = enemy.y + enemy.size / 2;
      const dist = Math.hypot(ex - cx, ey - cy);
      if (dist <= spinRadius + enemy.size * 0.4) {
        enemy.frenzyHitCooldown = 18;
        const mag = dist || 1;
        damageEnemy(enemy, (ex - cx) / mag, (ey - cy) / mag, false, 'greatsword', 2);
      }
    });
  } else if (raptorFrenzyTimer > 0) {
    raptorFrenzyTimer--;
    player.isMoving = true;

    let steerX = 0, steerY = 0;
    if (keys['a'] || keys['arrowleft'])  steerX -= 1;
    if (keys['d'] || keys['arrowright']) steerX += 1;
    if (keys['w'] || keys['arrowup'])    steerY -= 1;
    if (keys['s'] || keys['arrowdown'])  steerY += 1;

    if (steerX !== 0 || steerY !== 0) {
      const mag = Math.hypot(steerX, steerY) || 1;
      raptorFrenzyDirX = steerX / mag;
      raptorFrenzyDirY = steerY / mag;
      if (Math.abs(steerX) >= Math.abs(steerY)) {
        player.facing = steerX < 0 ? 'left' : 'right';
      } else {
        player.facing = steerY < 0 ? 'up' : 'down';
      }
    }

    const frenzySpeed = 7.6;
    const fx = player.x + raptorFrenzyDirX * frenzySpeed;
    const fy = player.y + raptorFrenzyDirY * frenzySpeed;
    if (canMoveTo(fx, player.y, player.size)) player.x = fx;
    if (canMoveTo(player.x, fy, player.size)) player.y = fy;

    raptorTrail.push({ x: player.x, y: player.y, life: 16 });

    const pBox = { x: player.x - 3, y: player.y - 3, w: player.size + 6, h: player.size + 6 };
    enemies.forEach((enemy) => {
      if (!enemy.alive || enemy.dormant || enemy.isAirborne || enemy.isOffscreen) return;
      if (enemy.frenzyHitCooldown > 0) return;
      if (rectsOverlap(pBox, { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size })) {
        enemy.frenzyHitCooldown = 24;
        damageEnemy(enemy, raptorFrenzyDirX, raptorFrenzyDirY, false, 'raptor_frenzy', 1);
      }
    });
  } else if (dash.timer > 0) {
    dash.timer--;
    player.isMoving = true;
    const dashSpeed = 9.8;
    const dx = player.x + dash.dirX * dashSpeed;
    const dy = player.y + dash.dirY * dashSpeed;
    if (canMoveTo(dx, player.y, player.size)) player.x = dx;
    if (canMoveTo(player.x, dy, player.size)) player.y = dy;
  } else {
    if (keys['a'] || keys['arrowleft'])  { nextX -= player.speed; player.facing = 'left'; player.isMoving = true; }
    if (keys['d'] || keys['arrowright']) { nextX += player.speed; player.facing = 'right'; player.isMoving = true; }
    if (canMoveTo(nextX, player.y, player.size)) player.x = nextX;

    if (keys['w'] || keys['arrowup'])    { nextY -= player.speed; player.facing = 'up'; player.isMoving = true; }
    if (keys['s'] || keys['arrowdown'])  { nextY += player.speed; player.facing = 'down'; player.isMoving = true; }
    if (canMoveTo(player.x, nextY, player.size)) player.y = nextY;
  }

  let focusX = player.x + player.size / 2;
  let focusY = player.y + player.size / 2;
  if (currentEra.theme === 'colosseum' && colosseumGateTimer > 65) {
    focusX = 16 * TILE_SIZE + 16;
    focusY = 3 * TILE_SIZE + 16;
  }
  const targetCamX = Math.max(0, Math.min(focusX - canvas.width / 2, MAP_WIDTH - canvas.width));
  const targetCamY = Math.max(0, Math.min(focusY - canvas.height / 2, MAP_HEIGHT - canvas.height));
  camera.x += (targetCamX - camera.x) * 0.22;
  camera.y += (targetCamY - camera.y) * 0.22;

  nearbyRock = findNearbyRock();

  // Emboscada del Gusano de Arena Corrupto a mitad de camino hacia la brecha en Era 2
  if (currentEraIndex === 1 && clue.collected && !era2WormSpawned) {
    const distToRift = getDistanceTo(rift);
    if (distToRift < 680 && typeof spawnEra2SandwormBoss === 'function') {
      spawnEra2SandwormBoss();
    }
  }

  for (let i = mineParticles.length - 1; i >= 0; i--) {
    const pt = mineParticles[i];
    pt.x += pt.vx; pt.y += pt.vy; pt.life--;
    if (pt.life <= 0) mineParticles.splice(i, 1);
  }

  if (getDistanceTo(charger) < 28 && player.battery < 100 && charger.cooldown === 0) {
    player.battery = Math.min(100, player.battery + 20);
    charger.cooldown = 25;
    playSound('recharge');
    if (player.battery === 100) showMessage('¡Batería cargada al 100%!', 120);
  }

  if (armorPickup && !armorPickup.collected && getDistanceTo(armorPickup) < 28) {
    armorPickup.collected = true;
    if (armorPickup.type === 'scarab') {
      player.scarabShield = Math.min(player.maxHp, (player.scarabShield || 0) + 2);
      unlockSpecialAbility('scarab');
      triggerAbilityUnlock({
        badge: 'RELIQUIA EGIPCIA OBTENIDA',
        title: 'ESCUDO ESCARABAJO [I]',
        color: '#eab308',
        description: 'Recubre hasta 2 corazones con coraza dorada de escarabajo que absorbe daño en cualquier era.',
        howToUse: 'PULSA [I] PARA RECARGAR TU ESCUDO | [U]/[O] PARA CAMBIAR DE HABILIDAD',
        subHint: 'Persiste incluso si equipas armaduras metálicas o raciones del Coliseo.'
      });
    } else {
      player.armor = player.maxArmor;
      playSound('clue');
      showMessage('¡Equipaste ARMADURA DE ACERO! Tus corazones ahora son metálicos.', 260);
    }
  }

  if (arenaHealPickup && !arenaHealPickup.collected && getDistanceTo(arenaHealPickup) < 28) {
    arenaHealPickup.collected = true;
    if (typeof addItemToInventory === 'function') {
      addItemToInventory('arena_ration', 1);
      playSound('clue');
      showMessage('¡Ración del Coliseo guardada en tu Bolsa [M]! (+2 ♥ y +1 🛡️ al usar)', 190);
    } else {
      player.hp = Math.min(player.maxHp, player.hp + 1);
      playSound('heal');
      showMessage('¡Provisiones de la arena recogidas! (+1 ♥)', 160);
    }
  }

  if (greatswordPickup && !greatswordPickup.collected && getDistanceTo(greatswordPickup) < 30) {
    greatswordPickup.collected = true;
    hasGreatsword = true;
    unlockSpecialAbility('greatsword');
    const swordIdx = unlockedWeapons.indexOf('sword');
    if (swordIdx !== -1) unlockedWeapons[swordIdx] = 'greatsword';
    else if (!unlockedWeapons.includes('greatsword')) unlockedWeapons.push('greatsword');
    equippedWeapon = 'greatsword';
    triggerAbilityUnlock({
      badge: 'ARMA LEGENDARIA OBTENIDA',
      title: 'ESPADÓN + TORBELLINO [I]',
      color: '#f97316',
      description: 'Golpe directo: x2 de daño + onda de aire. Especial [I]: giro continuo de 3s con 50% defensa.',
      howToUse: 'PULSA [J] PARA CORTAR O [I] PARA ACTIVAR EL TORBELLINO GIRATORIO',
      subHint: 'Golpea al Campeón mientras embiste para romper su guardia de escudo.'
    });
  }

  if (fruitTree && fruitTree.fruits > 0 && fruitTree.cooldown === 0 && getDistanceTo(fruitTree) < 34) {
    fruitTree.fruits--;
    fruitTree.cooldown = 35;
    if (typeof addItemToInventory === 'function') {
      addItemToInventory('wild_fruit', 1);
      playSound('clue');
      showMessage(`¡Fruta Silvestre guardada en tu Bolsa [M]! (Restantes en árbol: ${fruitTree.fruits})`, 190);
    } else if (player.hp < player.maxHp) {
      player.hp++;
      playSound('heal');
      showMessage(`Comiste una fruta silvestre (+1 ♥). Frutos restantes: ${fruitTree.fruits}`, 160);
    }
  }

  if (pickaxePickup && !pickaxePickup.collected && getDistanceTo(pickaxePickup) < 26) {
    pickaxePickup.collected = true;
    hasPickaxe = true;
    playSound('clue');
    showMessage('¡Encontraste un PICO! Acércate a cualquier roca y pulsa [Q] para sacar piedras.', 280);
  }

  if (slingshotPickup && !slingshotPickup.collected && getDistanceTo(slingshotPickup) < 26) {
    slingshotPickup.collected = true;
    if (!unlockedWeapons.includes('sling')) unlockedWeapons.push('sling');
    slingAmmo += slingshotPickup.ammo;
    equippedWeapon = 'sling';
    playSound('clue');
    showMessage(`¡Encontraste una HONDA DE CUERO con ${slingshotPickup.ammo} piedras! Usa [3] para equiparla.`, 260);
  }
}

function updateLivingEnergyAndKamehameha() {
  if (hasLivingEnergy && player.hp < player.maxHp) {
    livingEnergyRegenTimer++;
    if (livingEnergyRegenTimer >= 420) {
      livingEnergyRegenTimer = 0;
      player.hp = Math.min(player.maxHp, player.hp + 1);
      playSound('heal');
      showMessage('Energía Viviente: +1 ♥ regenerado.', 130);
    }
  } else {
    livingEnergyRegenTimer = 0;
  }

  if (!kamehameha.active) return;

  kamehameha.timer--;
  screenShakeTimer = 4;

  const startX = player.x + player.size / 2;
  const startY = player.y + player.size / 2;
  const maxRange = 480;
  let actualDist = maxRange;
  const perpX = -kamehameha.dirY;
  const perpY = kamehameha.dirX;
  let brokeAnyBlock = false;

  // Avanza paso a paso: detiene solo en el borde exterior y destruye al instante bloques interiores
  for (let d = 16; d <= maxRange; d += 12) {
    const tx = startX + kamehameha.dirX * d;
    const ty = startY + kamehameha.dirY * d;
    const col = Math.floor(tx / TILE_SIZE);
    const row = Math.floor(ty / TILE_SIZE);

    if (row <= 0 || row >= map.length - 1 || col <= 0 || col >= map[0].length - 1) {
      actualDist = d;
      break;
    }

    // Destruye al instante cualquier bloque interior dentro del ancho de la estela
    [-16, 0, 16].forEach((offset) => {
      const bx = tx + perpX * offset;
      const by = ty + perpY * offset;
      const bCol = Math.floor(bx / TILE_SIZE);
      const bRow = Math.floor(by / TILE_SIZE);
      if (destroyTileAt(bRow, bCol)) {
        brokeAnyBlock = true;
      }
    });
  }

  if (brokeAnyBlock) {
    playTone(170, 'sawtooth', 0.08, 0.12, 85);
  }

  kamehameha.endX = startX + kamehameha.dirX * actualDist;
  kamehameha.endY = startY + kamehameha.dirY * actualDist;
  kamehameha.targetBlock = null;

  // Caja de impacto ancha de la ráfaga sobre enemigos (1 de daño cada 0.5s = 30 frames)
  const beamThickness = 48;
  const minX = Math.min(startX, kamehameha.endX) - beamThickness / 2;
  const minY = Math.min(startY, kamehameha.endY) - beamThickness / 2;
  const maxX = Math.max(startX, kamehameha.endX) + beamThickness / 2;
  const maxY = Math.max(startY, kamehameha.endY) + beamThickness / 2;
  const beamBox = { x: minX, y: minY, w: maxX - minX, h: maxY - minY };

  enemies.forEach((enemy) => {
    if (!enemy.alive || enemy.dormant || enemy.isAirborne || enemy.isOffscreen) return;
    if (enemy.kamehamehaHitCooldown > 0) return;
    if (rectsOverlap(beamBox, { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size })) {
      enemy.kamehamehaHitCooldown = 30;
      damageEnemy(enemy, kamehameha.dirX, kamehameha.dirY, false, 'kamehameha', 1);
    }
  });

  if (kamehameha.timer <= 0) {
    kamehameha.active = false;
    kamehameha.targetBlock = null;
  }
}

function updatePlayerCombatAndPulse() {
  if (hasColossusOrbit) {
    if (orbitStones.length === 0) initOrbitStones();
    if (!unlockedSpecials.includes('colossus')) unlockSpecialAbility('colossus');

    orbitStones.forEach((st) => {
      if (!st.active) {
        st.respawnTimer--;
        if (st.respawnTimer <= 0) st.active = true;
      }
    });

    const stones = getOrbitingStones();
    enemies.forEach((enemy) => {
      if (!enemy.alive || enemy.dormant || enemy.isAirborne || enemy.isOffscreen || enemy.orbitHitCooldown > 0) return;
      const eBox = { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size };
      for (let i = 0; i < stones.length; i++) {
        const s = stones[i];
        if (!s.active) continue;
        const sBox = { x: s.x - 5, y: s.y - 5, w: 10, h: 10 };
        if (rectsOverlap(sBox, eBox)) {
          orbitStones[s.index].active = false;
          orbitStones[s.index].respawnTimer = 420;
          enemy.orbitHitCooldown = 16;

          for (let k = 0; k < 6; k++) {
            mineParticles.push({
              x: s.x,
              y: s.y,
              vx: (Math.random() - 0.5) * 4.5,
              vy: (Math.random() - 0.5) * 4.5,
              life: 18
            });
          }

          const ecx = enemy.x + enemy.size / 2;
          const ecy = enemy.y + enemy.size / 2;
          const mag = Math.hypot(ecx - (player.x + player.size / 2), ecy - (player.y + player.size / 2)) || 1;
          damageEnemy(enemy, (ecx - (player.x + player.size / 2)) / mag, (ecy - (player.y + player.size / 2)) / mag, false, 'orbit', 1);
          break;
        }
      }
    });
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];

    if (p.kind === 'colossus_rock' && p.target && p.target.alive && !p.target.isAirborne && !p.target.isOffscreen) {
      const tx = p.target.x + p.target.size / 2;
      const ty = p.target.y + p.target.size / 2;
      const dx = tx - (p.x + p.size / 2);
      const dy = ty - (p.y + p.size / 2);
      const mag = Math.hypot(dx, dy) || 1;
      p.vx = p.vx * 0.85 + (dx / mag) * 8.5 * 0.15;
      p.vy = p.vy * 0.85 + (dy / mag) * 8.5 * 0.15;
    }

    p.x += p.vx; p.y += p.vy;
    if (p.life !== undefined) {
      p.life--;
      if (p.life <= 0) { projectiles.splice(i, 1); continue; }
    }
    if (p.kind !== 'colossus_rock' && isSolid(p.x + p.size / 2, p.y + p.size / 2)) {
      projectiles.splice(i, 1);
      continue;
    }

    let hit = false;
    const pBox = { x: p.x, y: p.y, w: p.size, h: p.size };
    for (let j = 0; j < enemies.length; j++) {
      const enemy = enemies[j];
      if (!enemy.alive || enemy.isAirborne || enemy.isOffscreen) continue;
      if (rectsOverlap(pBox, { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size })) {
        const mag = Math.hypot(p.vx, p.vy) || 1;
        damageEnemy(enemy, p.vx / mag, p.vy / mag, false, p.kind || 'stone', 1);
        hit = true; break;
      }
    }
    if (hit) projectiles.splice(i, 1);
  }

  if (attack.active) {
    attack.timer--;
    const weaponBox = getWeaponHitbox();
    let dirX = 0, dirY = 0;
    if (player.facing === 'up') dirY = -1;
    if (player.facing === 'down') dirY = 1;
    if (player.facing === 'left') dirX = -1;
    if (player.facing === 'right') dirX = 1;

    const meleeDamage = equippedWeapon === 'greatsword' ? 2 : 1;

    enemies.forEach((enemy, index) => {
      if (!enemy.alive || enemy.isAirborne || enemy.isOffscreen || attack.hitEnemies.includes(index)) return;
      if (rectsOverlap(weaponBox, { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size })) {
        attack.hitEnemies.push(index);
        damageEnemy(enemy, dirX, dirY, false, equippedWeapon, meleeDamage);
      }
    });
    if (attack.timer <= 0) attack.active = false;
  }

  if (pulse.active) {
    pulse.radius += 6;
    enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      const dEnemy = Math.hypot((enemy.x + enemy.size / 2) - pulse.x, (enemy.y + enemy.size / 2) - pulse.y);
      if (dEnemy <= pulse.radius) {
        enemy.scanned = true;
        if (!enemy.dormant && enemy.interferenceTimer < 70) {
          enemy.interferenceTimer = enemy.isBoss ? 75 : 115;
          playTone(760, 'sine', 0.05, 0.06, 420);
        }
        if ((enemy.type === 'raptor' || enemy.type === 'trex_boss' || enemy.type === 'colossus' ||
             enemy.type === 'sandworm_boss' || enemy.type === 'mace_boss' || enemy.type === 'valkyrie_archer' ||
             enemy.type === 'valkyrie_lancer' || enemy.type === 'greatsword_boss' ||
             enemy.type === 'anomaly_architect') &&
            !enemy.dormant && !enemy.patternScanned) {
          enemy.patternScanned = true;
          playSound('clue');
          showMessage(`¡PATRÓN ANALIZADO! Trayectoria de ${enemy.name} revelada.`, 220);
        }
      }
    });

    if (!clue.collected) {
      const dClue = Math.hypot((clue.x + clue.size / 2) - pulse.x, (clue.y + clue.size / 2) - pulse.y);
      if (dClue <= pulse.radius && !clue.revealed) {
        const clueBoss = enemies.find(e => e.alive && e.guardsClue);
        if (clueBoss) {
          if (clueBoss.dormant) {
            clueBoss.dormant = false;
            clueBoss.scanned = true;
            playSound('slam');
            showMessage('¡ALERTA! El escaneo despertó al COLOSO DE BRONCE. ¡Derrótalo!', 260);
          }
        } else if (currentEraIndex === 0 && era1Stage < 3) {
          showMessage('Una presencia titánica bloquea la señal. ¡Derrota al Velociraptor Alfa primero!', 190);
        } else if (currentEra.theme === 'colosseum' && colosseumStage < 3) {
          showMessage('La pista está bloqueada hasta derrotar a los campeones del Coliseo.', 180);
        } else if (currentEraIndex === 3 && !era4ArchitectSpawned) {
          const left = enemies.filter(e => e.alive && !e.isBoss).length;
          showMessage(`Señal bloqueada: aún quedan ${left} entidades de falla en la dimensión.`, 190);
        } else {
          clue.revealed = true;
          showMessage('¡Objeto del presente detectado! Acércate para recogerlo.', 160);
        }
      }
    } else {
      const dRift = Math.hypot((rift.x + rift.size / 2) - pulse.x, (rift.y + rift.size / 2) - pulse.y);
      if (dRift <= pulse.radius) rift.revealed = true;
    }
    if (pulse.radius >= pulse.maxRadius) pulse.active = false;
  }

  if (clue.revealed && !clue.collected && getDistanceTo(clue) < 24) {
    clue.collected = true;
    collectedClues.push({ era: currentEra.name, label: clue.label, text: clue.message });
    playSound('clue');
    showMessage(clue.message + ' (Pulsa [M] para ver en tu celular)', 300);
  }

  if (rift.revealed && getDistanceTo(rift) < 26) {
    const activeBoss = enemies.find(e => e.alive && e.isBoss);
    if (activeBoss) {
      showMessage(`¡La brecha está bloqueada por ${activeBoss.name}! Derrótalo primero.`, 150);
      return;
    }
    playSound('portal');
    if (currentEraIndex + 1 < window.ERAS.length) loadEra(currentEraIndex + 1, true);
    else gameState = 'victory';
  }
}
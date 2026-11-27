const keys = {};

function getDirectionFromKey(key) {
  if (key === 'w' || key === 'arrowup') return 'up';
  if (key === 's' || key === 'arrowdown') return 'down';
  if (key === 'a' || key === 'arrowleft') return 'left';
  if (key === 'd' || key === 'arrowright') return 'right';
  return '';
}

window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();
  const devKeys = ['f1', 'f2', 'f3', 'f4', 'f6', 'f7', 'f8', 'f9'];
  if (key === 'tab' || key === ' ' || devKeys.includes(key)) e.preventDefault();
  keys[key] = true;

  // Puertas traseras de prueba por era y fase (F5 queda libre para recargar navegador)
  if (key === 'f1') { jumpToEraDev(0, 'start'); return; }
  if (key === 'f2') { jumpToEraDev(0, 'stampede'); return; }
  if (key === 'f3') { jumpToEraDev(0, 'trex'); return; }
  if (key === 'f4') { jumpToEraDev(1, 'start'); return; }
  if (key === 'f6') { jumpToEraDev(2, 'start'); return; }
  if (key === 'f7') { jumpToEraDev(2, 'wave1'); return; }
  if (key === 'f8') { jumpToEraDev(2, 'wave2'); return; }
  if (key === 'f9') { jumpToEraDev(2, 'boss'); return; }
  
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

  if (gameState !== 'playing') return;

  const dir = getDirectionFromKey(key);
  if (dir && !e.repeat && hasRaptorDash) {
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
    showMessage(`Arma equipada: Resortera (${slingAmmo} piedras)`, 90);
  }

  if ((key === ' ' || key === 'e') && !pulse.active && player.battery >= 10) {
    pulse.active = true;
    pulse.x = player.x + player.size / 2;
    pulse.y = player.y + player.size / 2;
    pulse.radius = 10;
    player.battery -= 10;
    playSound('pulse');
  }

  if ((key === 'f' || key === 'j') && attack.cooldown === 0) {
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

      // El Espadón dispara además una pequeña onda de aire cortante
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
  const stones = [];
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;
  const radius = 32;
  for (let i = 0; i < orbitStones.length; i++) {
    const angle = frameCount * 0.08 + (Math.PI * 2 / 3) * i;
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
  const reach = isGreatsword ? 40 : (isSword ? 30 : 32);
  const thickness = isGreatsword ? 36 : (isSword ? 28 : 10);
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

  let nextX = player.x, nextY = player.y;
  player.isMoving = false;

  if (dash.timer > 0) {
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
    player.armor = player.maxArmor;
    playSound('clue');
    showMessage('¡Equipaste ARMADURA DE ACERO! Tus corazones ahora son metálicos.', 260);
  }

  if (arenaHealPickup && !arenaHealPickup.collected && getDistanceTo(arenaHealPickup) < 28) {
    if (player.hp < player.maxHp) {
      arenaHealPickup.collected = true;
      player.hp = Math.min(player.maxHp, player.hp + 1);
      playSound('heal');
      showMessage('¡Provisiones de la arena recogidas! (+1 ♥)', 160);
    }
  }

  if (greatswordPickup && !greatswordPickup.collected && getDistanceTo(greatswordPickup) < 30) {
    greatswordPickup.collected = true;
    hasGreatsword = true;
    const swordIdx = unlockedWeapons.indexOf('sword');
    if (swordIdx !== -1) unlockedWeapons[swordIdx] = 'greatsword';
    else if (!unlockedWeapons.includes('greatsword')) unlockedWeapons.push('greatsword');
    equippedWeapon = 'greatsword';
    triggerAbilityUnlock({
      badge: 'ARMA LEGENDARIA OBTENIDA',
      title: 'ESPADÓN DEL CAMPEÓN',
      color: '#f97316',
      description: 'Reemplaza la espada de bronce con mayor alcance y ondas de aire.',
      howToUse: 'PULSA [F] PARA CORTAR Y DISPARAR ONDAS DE AIRE',
      subHint: 'Golpea al Campeón mientras embiste para romper su guardia de escudo.'
    });
  }

  if (fruitTree && fruitTree.fruits > 0 && fruitTree.cooldown === 0 && getDistanceTo(fruitTree) < 34) {
    if (player.hp < player.maxHp) {
      player.hp++; fruitTree.fruits--; fruitTree.cooldown = 45;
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
    showMessage(`¡Encontraste una RESORTERA con ${slingshotPickup.ammo} piedras! Usa [3] para equiparla.`, 260);
  }
}

function updatePlayerCombatAndPulse() {
  if (hasColossusOrbit) {
    orbitStones.forEach((st) => {
      if (!st.active) {
        st.respawnTimer--;
        if (st.respawnTimer <= 0) st.active = true;
      }
    });

    const stones = getOrbitingStones();
    enemies.forEach((enemy) => {
      if (!enemy.alive || enemy.dormant || enemy.isAirborne || enemy.orbitHitCooldown > 0) return;
      const eBox = { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size };
      for (let i = 0; i < stones.length; i++) {
        const s = stones[i];
        if (!s.active) continue;
        const sBox = { x: s.x - 5, y: s.y - 5, w: 10, h: 10 };
        if (rectsOverlap(sBox, eBox)) {
          orbitStones[s.index].active = false;
          orbitStones[s.index].respawnTimer = 210;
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
          damageEnemy(enemy, (ecx - (player.x + player.size / 2)) / mag, (ecy - (player.y + player.size / 2)) / mag, false, 'orbit');
          break;
        }
      }
    });
  }

  for (let i = projectiles.length - 1; i >= 0; i--) {
    const p = projectiles[i];
    p.x += p.vx; p.y += p.vy;
    if (p.life !== undefined) {
      p.life--;
      if (p.life <= 0) { projectiles.splice(i, 1); continue; }
    }
    if (isSolid(p.x + p.size / 2, p.y + p.size / 2)) { projectiles.splice(i, 1); continue; }

    let hit = false;
    const pBox = { x: p.x, y: p.y, w: p.size, h: p.size };
    for (let j = 0; j < enemies.length; j++) {
      const enemy = enemies[j];
      if (!enemy.alive || enemy.isAirborne) continue;
      if (rectsOverlap(pBox, { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size })) {
        const mag = Math.hypot(p.vx, p.vy) || 1;
        damageEnemy(enemy, p.vx / mag, p.vy / mag, false, p.kind || 'stone');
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

    enemies.forEach((enemy, index) => {
      if (!enemy.alive || enemy.isAirborne || attack.hitEnemies.includes(index)) return;
      if (rectsOverlap(weaponBox, { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size })) {
        attack.hitEnemies.push(index);
        damageEnemy(enemy, dirX, dirY, false, equippedWeapon);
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
             enemy.type === 'mace_boss' || enemy.type === 'valkyrie_archer' ||
             enemy.type === 'valkyrie_lancer' || enemy.type === 'greatsword_boss') &&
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
    playSound('portal');
    if (currentEraIndex + 1 < window.ERAS.length) loadEra(currentEraIndex + 1, true);
    else gameState = 'victory';
  }
}
window.ENEMY_AI = window.ENEMY_AI || {};
window.ENEMY_RENDERERS = window.ENEMY_RENDERERS || {};
window.ON_ENEMY_DEFEAT = window.ON_ENEMY_DEFEAT || {};

// Precarga de los 13 sprites del Gusano de Arena Corrupto
const WORM_SPRITE_NAMES = [
  'emerge_0', 'emerge_1', 'emerge_2', 'emerge_3',
  'idle_front', 'idle_left', 'idle_right',
  'attack_charge', 'attack_tornado', 'attack_recoil',
  'dive_0', 'dive_1', 'defeated'
];
const WORM_SPRITES = {};
WORM_SPRITE_NAMES.forEach((name) => {
  const img = new Image();
  img.src = `assest/sprites/worm/${name}.png`;
  WORM_SPRITES[name] = img;
});

function spawnEra2SandwormBoss() {
  if (era2WormSpawned) return;
  era2WormSpawned = true;

  // Emerge entre el jugador y la brecha (a mitad de camino del regreso)
  const spawnX = Math.max(5 * TILE_SIZE, Math.min(MAP_WIDTH - 8 * TILE_SIZE, 21 * TILE_SIZE));
  const spawnY = Math.max(5 * TILE_SIZE, Math.min(MAP_HEIGHT - 8 * TILE_SIZE, 12 * TILE_SIZE));

  enemies.push({
    type: 'sandworm_boss',
    subType: 'sandworm_boss',
    name: 'SHAI-CRONOS (LEVIATÁN CORRUPTO)',
    isBoss: true,
    guardsClue: false,
    x: spawnX,
    y: spawnY,
    size: 168,
    speed: 0,
    hp: 30,
    maxHp: 30,
    damage: 3,
    alive: true,
    dormant: false,
    isAirborne: false,
    isOffscreen: false,
    noContactDamage: true, // El daño se calcula con precisión por radio de emergencia/hundimiento y tornados
    orbitHitCooldown: 0,
    frenzyHitCooldown: 0,
    kamehamehaHitCooldown: 0,
    interferenceTimer: 0,
    scanned: true,
    patternScanned: false,
    hitFlash: 0,
    facingRight: false,
    aiState: 'emerging',
    stateTimer: 100,
    emergeDealtDamage: false,
    diveDealtDamage: false,
    tornadoCooldown: 40,
    submergeTimer: 0,
    surfaceCycles: 0,
    volleyStep: 0
  });

  screenShakeTimer = 55;
  playSound('roar');
  playSound('slam');
  showMessage('¡CATACLISMO EN LAS DUNAS! ¡Un Gusano Leviatán Corrupto emerge del abismo!', 280);
}

window.ON_ENEMY_DEFEAT.sandworm_boss = function () {
  playerBaseMaxHp += 1;
  player.maxHp = playerBaseMaxHp;
  player.maxArmor = playerBaseMaxHp;
  player.hp = player.maxHp;
  screenShakeTimer = 35;
  playSound('slam');

  triggerAbilityUnlock({
    badge: 'LEVIATÁN DEL DESIERTO DERROTADO',
    title: '+1 CORAZÓN MÁXIMO PERMANENTE (♥)',
    color: '#a855f7',
    description: 'Has purgado la corrupción temporal de las arenas. Tu vitalidad máxima aumenta permanentemente.',
    howToUse: 'LA BRECHA TEMPORAL AL NORESTE YA ESTÁ DESPEJADA PARA SALTAR DE ERA',
    subHint: 'Vitalidad máxima actual: ' + playerBaseMaxHp + ' corazones.'
  });
};

function fireSandwormTornadoVolley(cx, cy, px, py, slowFactor, isSecondWave) {
  const baseAngle = Math.atan2(py - cy, px - cx);
  // Primera descarga: 5 tornados en abanico amplio; segunda descarga: 4 tornados intercalados
  const spreadAngles = isSecondWave
    ? [-0.36, -0.12, 0.12, 0.36]
    : [-0.46, -0.23, 0, 0.23, 0.46];
  const tornadoSpeed = (isSecondWave ? 4.8 : 4.3) * slowFactor;

  spreadAngles.forEach((offset, idx) => {
    const ang = baseAngle + offset;
    enemyProjectiles.push({
      kind: 'sand_tornado',
      x: cx - 15 + Math.cos(ang) * 56,
      y: cy - 15 + Math.sin(ang) * 56,
      size: 30,
      vx: Math.cos(ang) * tornadoSpeed,
      vy: Math.sin(ang) * tornadoSpeed,
      damage: 1,
      life: 185,
      wobbleOffset: offset * 12 + idx
    });
  });
}

// INTELIGENCIA ARTIFICIAL DEL GUSANO DE ARENA CORRUPTO INMENSO
window.ENEMY_AI.sandworm_boss = function (enemy, { cx, cy, px, py, dx, dist, slowFactor }) {
  if (enemy.tornadoCooldown > 0) enemy.tornadoCooldown--;
  enemy.facingRight = dx >= 0;

  // 1. EMERGIENDO DEL SUELO (Temblor masivo + círculo letal de -3 corazones al romper la arena)
  if (enemy.aiState === 'emerging') {
    enemy.stateTimer--;
    enemy.isOffscreen = false;
    enemy.noContactDamage = true;

    if (enemy.stateTimer % 3 === 0) {
      screenShakeTimer = Math.max(screenShakeTimer, 8);
    }

    // Momento exacto en que rompe la superficie con las fauces
    if (enemy.stateTimer === 34) {
      screenShakeTimer = 30;
      playSound('slam');
      playSound('roar');
      destroyTilesAround(cx, cy, 125);
      for (let i = 0; i < 26; i++) {
        mineParticles.push({
          x: cx + (Math.random() - 0.5) * 110,
          y: cy + (Math.random() - 0.5) * 110,
          vx: (Math.random() - 0.5) * 8.5,
          vy: (Math.random() - 0.5) * 8.5,
          life: 32
        });
      }
      const hazardRadius = 115;
      if (!enemy.emergeDealtDamage && dist <= hazardRadius && player.invincibleTimer === 0 && raptorFrenzyTimer === 0) {
        enemy.emergeDealtDamage = true;
        damagePlayer(3, 75);
        showMessage('¡EL LEVIATÁN TE APLASTÓ AL EMERGER DE LA ARENA! (-3 ♥)', 190);
      }
    }

    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'surface_idle';
      enemy.stateTimer = 55;
      enemy.tornadoCooldown = 20;
      enemy.surfaceCycles = 0;
    }
    return;
  }

  // 2. EN SUPERFICIE ACECHANDO Y PREPARANDO TORMENTA DE TORNADOS
  if (enemy.aiState === 'surface_idle') {
    enemy.stateTimer--;
    if (enemy.tornadoCooldown <= 0) {
      enemy.aiState = 'charging_tornado';
      enemy.stateTimer = 36;
      enemy.volleyStep = 0;
      playTone(180, 'sawtooth', 0.24, 0.16, 520);
      return;
    }
    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'diving';
      enemy.stateTimer = 68;
      enemy.diveDealtDamage = false;
    }
    return;
  }

  // 3. CARGANDO VÓRTICE DE ARENA CORRUPTA EN LAS FAUCES
  if (enemy.aiState === 'charging_tornado') {
    enemy.stateTimer--;
    if (enemy.stateTimer <= 0) {
      fireSandwormTornadoVolley(cx, cy, px, py, slowFactor, false);
      screenShakeTimer = 15;
      playSound('roar');
      playTone(140, 'triangle', 0.28, 0.18, 65);
      enemy.aiState = 'recoil';
      enemy.stateTimer = 44;
      enemy.volleyStep = 1;
      enemy.surfaceCycles++;
    }
    return;
  }

  // 4. SEGUNDA DESCARGA INTERCALADA Y RETROCESO
  if (enemy.aiState === 'recoil') {
    enemy.stateTimer--;
    // A mitad del retroceso dispara la segunda oleada intercalada de 4 tornados
    if (enemy.stateTimer === 22 && enemy.volleyStep === 1) {
      enemy.volleyStep = 2;
      fireSandwormTornadoVolley(cx, cy, px, py, slowFactor, true);
      screenShakeTimer = 12;
      playTone(165, 'sawtooth', 0.22, 0.16, 75);
    }

    if (enemy.stateTimer <= 0) {
      if (enemy.surfaceCycles >= 2) {
        enemy.aiState = 'diving';
        enemy.stateTimer = 68;
        enemy.diveDealtDamage = false;
      } else {
        enemy.aiState = 'surface_idle';
        enemy.stateTimer = 36;
        enemy.tornadoCooldown = 24;
      }
    }
    return;
  }

  // 5. HUNDIÉNDOSE DE NUEVO EN LA ARENA (Área letal de -3 corazones si te agarra al entrar)
  if (enemy.aiState === 'diving') {
    enemy.stateTimer--;
    if (enemy.stateTimer % 4 === 0) {
      screenShakeTimer = Math.max(screenShakeTimer, 6);
    }

    if (enemy.stateTimer === 24) {
      screenShakeTimer = 24;
      playSound('slam');
      const diveRadius = 110;
      if (!enemy.diveDealtDamage && dist <= diveRadius && player.invincibleTimer === 0 && raptorFrenzyTimer === 0) {
        enemy.diveDealtDamage = true;
        damagePlayer(3, 75);
        showMessage('¡EL CRÁTER DE ARENA TE SUCCIONÓ AL HUNDIRSE! (-3 ♥)', 190);
      }
    }

    if (enemy.stateTimer <= 0) {
      enemy.aiState = 'underground';
      enemy.isOffscreen = true;
      enemy.submergeTimer = 80;
    }
    return;
  }

  // 6. BAJO TIERRA ACECHANDO NUEVA POSICIÓN CERCA DEL JUGADOR
  if (enemy.aiState === 'underground') {
    enemy.isOffscreen = true;
    enemy.submergeTimer--;
    if (enemy.submergeTimer <= 0) {
      const angle = Math.random() * Math.PI * 2;
      const offsetDist = 130 + Math.random() * 75;
      const targetX = Math.max(3 * TILE_SIZE, Math.min(MAP_WIDTH - 4 * TILE_SIZE - enemy.size, px + Math.cos(angle) * offsetDist - enemy.size / 2));
      const targetY = Math.max(3 * TILE_SIZE, Math.min(MAP_HEIGHT - 4 * TILE_SIZE - enemy.size, py + Math.sin(angle) * offsetDist - enemy.size / 2));

      enemy.x = targetX;
      enemy.y = targetY;
      enemy.isOffscreen = false;
      enemy.aiState = 'emerging';
      enemy.stateTimer = 94;
      enemy.emergeDealtDamage = false;
      screenShakeTimer = 26;
      playTone(90, 'sawtooth', 0.34, 0.18, 50);
    }
  }
};

// RENDERIZADO DEL GUSANO DE ARENA CORRUPTO INMENSO
window.ENEMY_RENDERERS.sandworm_boss = function (ctx, enemy, { cx, cy }) {
  if (enemy.isOffscreen) return { handled: true, skipHud: true };

  // Círculo sísmico de peligro en la arena (-3 corazones) al emerger o sumergirse
  if ((enemy.aiState === 'emerging' && enemy.stateTimer > 22) || (enemy.aiState === 'diving' && enemy.stateTimer > 16)) {
    const hazardRadius = enemy.aiState === 'emerging' ? 115 : 110;
    const pulse = Math.sin(frameCount * 0.45) * 5;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy + 16, hazardRadius + pulse, 0, Math.PI * 2);
    ctx.fillStyle = Math.floor(frameCount / 3) % 2 === 0 ? 'rgba(168, 85, 247, 0.25)' : 'rgba(239, 68, 68, 0.24)';
    ctx.fill();
    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 5]);
    ctx.stroke();
    ctx.restore();
  }

  // Selección de frame según estado
  let spriteKey = 'idle_front';
  let flip = false;

  if (enemy.aiState === 'emerging') {
    if (enemy.stateTimer > 68) spriteKey = 'emerge_0';
    else if (enemy.stateTimer > 44) spriteKey = 'emerge_1';
    else if (enemy.stateTimer > 22) spriteKey = 'emerge_2';
    else spriteKey = 'emerge_3';
  } else if (enemy.aiState === 'charging_tornado') {
    spriteKey = 'attack_charge';
  } else if (enemy.aiState === 'recoil') {
    spriteKey = (enemy.stateTimer > 28 || (enemy.stateTimer <= 22 && enemy.stateTimer > 10)) ? 'attack_tornado' : 'attack_recoil';
    flip = !enemy.facingRight;
  } else if (enemy.aiState === 'diving') {
    spriteKey = enemy.stateTimer > 34 ? 'dive_0' : 'dive_1';
    flip = !enemy.facingRight;
  } else {
    const dx = (player.x + player.size / 2) - cx;
    if (Math.abs(dx) < 55) {
      spriteKey = 'idle_front';
    } else if (dx < 0) {
      spriteKey = 'idle_left';
    } else {
      spriteKey = 'idle_right';
    }
  }

  const img = WORM_SPRITES[spriteKey];
  const drawSize = 220; // Escala visual colosal en pantalla
  const drawX = cx - drawSize / 2;
  const drawY = cy - drawSize / 2 - 12;

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.save();
    if (enemy.hitFlash > 0) {
      ctx.filter = 'brightness(2.2) saturate(1.6)';
    }
    if (flip) {
      ctx.translate(drawX + drawSize, drawY);
      ctx.scale(-1, 1);
      ctx.drawImage(img, 0, 0, drawSize, drawSize);
    } else {
      ctx.drawImage(img, drawX, drawY, drawSize, drawSize);
    }
    ctx.restore();
  } else {
    ctx.fillStyle = '#581c87';
    ctx.beginPath();
    ctx.arc(cx, cy, enemy.size / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  return { handled: true, skipHud: false };
};
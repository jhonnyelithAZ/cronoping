const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const TILE_SIZE = 32;

const WEAPONS = {
  spear: { name: 'Lanza de sílex', key: '1' },
  sword: { name: 'Espada de bronce', key: '2' }
};

let gameState = 'title'; // 'title' | 'playing' | 'phone' | 'gameover' | 'victory'
let currentEraIndex = 0;
let currentEra, map, MAP_WIDTH, MAP_HEIGHT;
let player, clue, charger, fruitTree, rift, pulse, attack, enemies, camera;
let unlockedWeapons = ['spear'];
let equippedWeapon = 'spear';
let collectedClues = [];
let frameCount = 0;
let messageText = '';
let messageTimer = 0;

function showMessage(text, duration = 240) {
  messageText = text;
  messageTimer = duration;
}

function startNewGame() {
  unlockedWeapons = ['spear'];
  equippedWeapon = 'spear';
  collectedClues = [];
  loadEra(0, false);
  gameState = 'playing';
  playSound('portal');
}

function loadEra(index, keepPlayerStats = false) {
  currentEraIndex = index;
  currentEra = window.ERAS[index];
  map = currentEra.map;
  MAP_WIDTH = map[0].length * TILE_SIZE;
  MAP_HEIGHT = map.length * TILE_SIZE;

  // Desbloquear el arma de esta era y equiparla
  if (!unlockedWeapons.includes(currentEra.weapon)) {
    unlockedWeapons.push(currentEra.weapon);
  }
  equippedWeapon = currentEra.weapon;

  const prevHp = keepPlayerStats && player ? Math.min(player.maxHp, player.hp + 1) : 3;
  const prevBat = keepPlayerStats && player ? player.battery : 100;

  player = {
    x: currentEra.playerStart.x,
    y: currentEra.playerStart.y,
    size: 24,
    speed: 3.2,
    battery: prevBat,
    hp: prevHp,
    maxHp: 3,
    facing: 'down',
    isMoving: false,
    invincibleTimer: 0
  };

  clue = { ...currentEra.clue, revealed: false, collected: false };
  charger = { ...currentEra.charger, cooldown: 0 };
  fruitTree = currentEra.fruitTree ? { ...currentEra.fruitTree, cooldown: 0 } : null;
  rift = { ...currentEra.rift, revealed: false };

  pulse = { active: false, x: 0, y: 0, radius: 0, maxRadius: 165 };
  attack = { active: false, timer: 0, cooldown: 0, hitEnemies: [] };

  enemies = currentEra.enemies.map(e => ({
    ...e,
    size: e.size || 24,
    maxHp: e.hp,
    alive: true,
    scanned: false,
    patternScanned: false,
    hitFlash: 0,
    facingRight: e.patrolDir >= 0,
    aiState: 'chase',
    stateTimer: 0,
    chargeCooldown: 110,
    chargeDirX: 0,
    chargeDirY: 0
  }));

  camera = { x: 0, y: 0 };
  showMessage(currentEra.introMsg, 260);
}

// Cargamos la Era 1 en segundo plano para tener datos listos
loadEra(0, false);

const keys = {};
window.addEventListener('keydown', (e) => {
  const key = e.key.toLowerCase();

  // Evitar que Tab o Espacio muevan el foco o hagan scroll en el navegador
  if (key === 'tab' || key === ' ') e.preventDefault();
  keys[key] = true;

  // 1. PANTALLA DE TÍTULO
  if (gameState === 'title') {
    if (key === 'enter' || key === ' ') startNewGame();
    return;
  }

  // 2. GAME OVER O VICTORIA
  if (gameState === 'gameover' || gameState === 'victory') {
    if (key === 'r') startNewGame();
    if (key === 'enter') gameState = 'title';
    return;
  }

  // 3. ABRIR / CERRAR MENÚ DEL CELULAR (M o TAB)
  if (key === 'm' || key === 'tab') {
    gameState = gameState === 'phone' ? 'playing' : 'phone';
    playTone(gameState === 'phone' ? 660 : 440, 'sine', 0.08, 0.1);
    return;
  }

  if (gameState !== 'playing') return;

  // 4. CAMBIO DE ARMAS (1 = Lanza, 2 = Espada)
  if (key === '1' && unlockedWeapons.includes('spear')) {
    equippedWeapon = 'spear';
    playTone(500, 'triangle', 0.06, 0.1);
    showMessage('Arma equipada: Lanza de sílex', 90);
  }
  if (key === '2' && unlockedWeapons.includes('sword')) {
    equippedWeapon = 'sword';
    playTone(620, 'triangle', 0.06, 0.1);
    showMessage('Arma equipada: Espada de bronce', 90);
  }

  // 5. ESCÁNER WI-FI
  if ((key === ' ' || key === 'e') && !pulse.active && player.battery >= 10) {
    pulse.active = true;
    pulse.x = player.x + player.size / 2;
    pulse.y = player.y + player.size / 2;
    pulse.radius = 10;
    player.battery -= 10;
    playSound('pulse');
  }

  // 6. ATACAR
  if ((key === 'f' || key === 'j') && !attack.active && attack.cooldown === 0) {
    attack.active = true;
    attack.timer = 12;
    attack.cooldown = 20;
    attack.hitEnemies = [];
    playSound(equippedWeapon);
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

function getWeaponHitbox() {
  const isSword = equippedWeapon === 'sword';
  const reach = isSword ? 26 : 30;
  const thickness = isSword ? 24 : 8;
  const cx = player.x + player.size / 2;
  const cy = player.y + player.size / 2;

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

// ==========================================
// ACTUALIZAR LÓGICA
// ==========================================
function update() {
  frameCount++;
  if (gameState !== 'playing') return;
  if (messageTimer > 0) messageTimer--;

  if (player.invincibleTimer > 0) player.invincibleTimer--;
  if (attack.cooldown > 0) attack.cooldown--;
  if (charger.cooldown > 0) charger.cooldown--;
  if (fruitTree && fruitTree.cooldown > 0) fruitTree.cooldown--;

  let nextX = player.x, nextY = player.y;
  player.isMoving = false;

  if (keys['a'] || keys['arrowleft'])  { nextX -= player.speed; player.facing = 'left'; player.isMoving = true; }
  if (keys['d'] || keys['arrowright']) { nextX += player.speed; player.facing = 'right'; player.isMoving = true; }
  if (canMoveTo(nextX, player.y, player.size)) player.x = nextX;

  if (keys['w'] || keys['arrowup'])    { nextY -= player.speed; player.facing = 'up'; player.isMoving = true; }
  if (keys['s'] || keys['arrowdown'])  { nextY += player.speed; player.facing = 'down'; player.isMoving = true; }
  if (canMoveTo(player.x, nextY, player.size)) player.y = nextY;

  camera.x = Math.max(0, Math.min(player.x + player.size / 2 - canvas.width / 2, MAP_WIDTH - canvas.width));
  camera.y = Math.max(0, Math.min(player.y + player.size / 2 - canvas.height / 2, MAP_HEIGHT - canvas.height));

  // Recargar batería
  if (getDistanceTo(charger) < 28 && player.battery < 100 && charger.cooldown === 0) {
    player.battery = Math.min(100, player.battery + 20);
    charger.cooldown = 25;
    playSound('recharge');
    if (player.battery === 100) showMessage('¡Batería cargada al 100%!', 120);
  }

  // Árbol frutal curativo
  if (fruitTree && fruitTree.fruits > 0 && fruitTree.cooldown === 0 && getDistanceTo(fruitTree) < 34) {
    if (player.hp < player.maxHp) {
      player.hp++;
      fruitTree.fruits--;
      fruitTree.cooldown = 45;
      playSound('heal');
      showMessage(`Comiste una fruta silvestre (+1 ♥). Frutos restantes: ${fruitTree.fruits}`, 160);
    }
  }

  // Ataque del jugador
  if (attack.active) {
    attack.timer--;
    const weaponBox = getWeaponHitbox();
    enemies.forEach((enemy, index) => {
      if (!enemy.alive || attack.hitEnemies.includes(index)) return;
      const enemyBox = { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size };
      if (rectsOverlap(weaponBox, enemyBox)) {
        enemy.hp--;
        enemy.hitFlash = 10;
        attack.hitEnemies.push(index);
        playSound('hit');

        const push = enemy.isBoss ? 6 : 16;
        let px = enemy.x, py = enemy.y;
        if (player.facing === 'up') py -= push;
        if (player.facing === 'down') py += push;
        if (player.facing === 'left') px -= push;
        if (player.facing === 'right') px += push;
        if (canMoveTo(px, py, enemy.size)) { enemy.x = px; enemy.y = py; }

        if (enemy.hp <= 0) {
          enemy.alive = false;
          if (enemy.isBoss) {
            playSound('clue');
            showMessage('¡DERROTASTE AL VELOCIRRAPTOR ALFA! El camino a la brecha está libre.', 240);
          }
        }
      }
    });
    if (attack.timer <= 0) attack.active = false;
  }

  // IA de Enemigos y del Jefe Velocirraptor
  const playerBox = { x: player.x, y: player.y, w: player.size, h: player.size };
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    if (enemy.hitFlash > 0) enemy.hitFlash--;

    const dx = (player.x + player.size / 2) - (enemy.x + enemy.size / 2);
    const dy = (player.y + player.size / 2) - (enemy.y + enemy.size / 2);
    const dist = Math.hypot(dx, dy) || 1;

    if (enemy.type === 'raptor') {
      if (enemy.aiState === 'chase') {
        if (enemy.chargeCooldown > 0) enemy.chargeCooldown--;
        if (dist < 260) {
          enemy.facingRight = dx >= 0;
          const ex = enemy.x + (dx / dist) * enemy.speed;
          const ey = enemy.y + (dy / dist) * enemy.speed;
          if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
          if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;

          if (enemy.chargeCooldown <= 0 && dist < 240) {
            enemy.aiState = 'windup';
            enemy.stateTimer = 38;
            enemy.chargeDirX = dx / dist;
            enemy.chargeDirY = dy / dist;
            playSound('roar');
          }
        }
      } else if (enemy.aiState === 'windup') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'charge';
          enemy.stateTimer = 26;
          playSound('dash');
        }
      } else if (enemy.aiState === 'charge') {
        enemy.stateTimer--;
        const dashSpeed = 7.4;
        const ex = enemy.x + enemy.chargeDirX * dashSpeed;
        const ey = enemy.y + enemy.chargeDirY * dashSpeed;

        if (canMoveTo(ex, ey, enemy.size)) {
          enemy.x = ex;
          enemy.y = ey;
        } else {
          enemy.aiState = 'recover';
          enemy.stateTimer = 50;
        }
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'recover';
          enemy.stateTimer = 42;
        }
      } else if (enemy.aiState === 'recover') {
        enemy.stateTimer--;
        if (enemy.stateTimer <= 0) {
          enemy.aiState = 'chase';
          enemy.chargeCooldown = 120;
        }
      }
    } else {
      let ex = enemy.x, ey = enemy.y;
      if (dist < 185) {
        ex += (dx / dist) * enemy.speed;
        ey += (dy / dist) * enemy.speed;
      } else {
        ex += enemy.patrolDir * (enemy.speed * 0.7);
        if (!canMoveTo(ex, enemy.y, enemy.size)) { enemy.patrolDir *= -1; ex = enemy.x; }
      }
      if (canMoveTo(ex, enemy.y, enemy.size)) enemy.x = ex;
      if (canMoveTo(enemy.x, ey, enemy.size)) enemy.y = ey;
    }

    const enemyBox = { x: enemy.x, y: enemy.y, w: enemy.size, h: enemy.size };
    if (player.invincibleTimer === 0 && rectsOverlap(playerBox, enemyBox)) {
      player.hp--;
      player.invincibleTimer = 60;
      playSound('hurt');
      if (player.hp <= 0) gameState = 'gameover';
    }
  });

  // Pulso Wi-Fi
  if (pulse.active) {
    pulse.radius += 6;

    enemies.forEach((enemy) => {
      if (!enemy.alive) return;
      const dEnemy = Math.hypot((enemy.x + enemy.size / 2) - pulse.x, (enemy.y + enemy.size / 2) - pulse.y);
      if (dEnemy <= pulse.radius) {
        enemy.scanned = true;
        if (enemy.type === 'raptor' && (enemy.aiState === 'windup' || enemy.aiState === 'charge') && !enemy.patternScanned) {
          enemy.patternScanned = true;
          playSound('clue');
          showMessage('¡PATRÓN ANALIZADO! Ahora ves la trayectoria de embestida del Raptor.', 220);
        }
      }
    });

    if (!clue.collected) {
      const dClue = Math.hypot((clue.x + clue.size / 2) - pulse.x, (clue.y + clue.size / 2) - pulse.y);
      if (dClue <= pulse.radius && !clue.revealed) {
        clue.revealed = true;
        showMessage('¡Objeto del presente detectado! Acércate para recogerlo.', 160);
      }
    } else {
      const dRift = Math.hypot((rift.x + rift.size / 2) - pulse.x, (rift.y + rift.size / 2) - pulse.y);
      if (dRift <= pulse.radius) rift.revealed = true;
    }
    if (pulse.radius >= pulse.maxRadius) pulse.active = false;
  }

  // Recoger pista y guardarla en el Diario del Celular
  if (clue.revealed && !clue.collected && getDistanceTo(clue) < 24) {
    clue.collected = true;
    collectedClues.push({
      era: currentEra.name,
      label: clue.label,
      text: clue.message
    });
    playSound('clue');
    showMessage(clue.message + ' (Pulsa [M] para ver en tu celular)', 300);
  }

  // Cruzar brecha
  if (rift.revealed && getDistanceTo(rift) < 26) {
    playSound('portal');
    if (currentEraIndex + 1 < window.ERAS.length) {
      loadEra(currentEraIndex + 1, true);
    } else {
      gameState = 'victory';
    }
  }
}

// ==========================================
// DIBUJAR PANTALLA DE TÍTULO: CRONOPING
// ==========================================
function drawTitleScreen() {
  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Ondas de señal animadas en el fondo
  for (let i = 0; i < 3; i++) {
    const r = ((frameCount * 1.5 + i * 95) % 280) + 20;
    const alpha = Math.max(0, 1 - r / 300) * 0.35;
    ctx.beginPath();
    ctx.arc(canvas.width / 2, 195, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(0, 245, 212, ${alpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Título principal
  ctx.textAlign = 'center';
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 54px monospace';
  ctx.fillText('CRONOPING', canvas.width / 2, 130);

  ctx.fillStyle = '#94a3b8';
  ctx.font = '14px monospace';
  ctx.fillText('Rastrea la señal. Sobrevive a la historia.', canvas.width / 2, 162);

  // Héroe en grande en el centro
  const walkStep = Math.floor(frameCount / 16) % 2;
  drawPixelSprite(ctx, walkStep === 0 ? HERO_DOWN_1 : HERO_DOWN_2, HERO_PALETTE, canvas.width / 2 - 24, 190, 4);

  // Botón parpadeante
  if (Math.floor(frameCount / 28) % 2 === 0) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 17px monospace';
    ctx.fillText('PRESIONA [ENTER] O [ESPACIO] PARA JUGAR', canvas.width / 2, 295);
  }

  // Caja de controles
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(90, 330, 460, 115);
  ctx.strokeStyle = '#334155';
  ctx.strokeRect(90, 330, 460, 115);

  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CONTROLES', canvas.width / 2, 353);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText('[WASD / Flechas] Moverse     |   [F / J] Atacar', canvas.width / 2, 380);
  ctx.fillText('[ESPACIO / E] Pulso Wi-Fi    |   [1 / 2] Cambiar arma', canvas.width / 2, 404);
  ctx.fillText('[M / TAB] Abrir Celular (Diario de Pistas)', canvas.width / 2, 428);

  ctx.textAlign = 'left';
}

// ==========================================
// DIBUJAR MENÚ DEL CELULAR (PAUSA + DIARIO)
// ==========================================
function drawPhoneMenu() {
  ctx.fillStyle = 'rgba(9, 13, 22, 0.78)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Carcasa del celular
  const px = 145, py = 35, pw = 350, ph = 410;
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#00f5d4';
  ctx.lineWidth = 3;
  ctx.strokeRect(px, py, pw, ph);

  // Barra superior del teléfono
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(px + 3, py + 3, pw - 6, 30);
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 12px monospace';
  ctx.fillText('CRONOPING OS v1.0', px + 14, py + 22);
  ctx.fillStyle = player.battery <= 20 ? '#ff4d6d' : '#e2e8f0';
  ctx.fillText(`BAT ${player.battery}%`, px + 265, py + 22);

  // Sección 1: Arsenal
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('ARSENAL DESBLOQUEADO', px + 18, py + 62);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 18, py + 68, pw - 36, 1);

  unlockedWeapons.forEach((wKey, i) => {
    const w = WEAPONS[wKey];
    const isEq = equippedWeapon === wKey;
    ctx.fillStyle = isEq ? '#fbbf24' : '#cbd5e1';
    ctx.font = '12px monospace';
    ctx.fillText(`[${w.key}] ${w.name} ${isEq ? '◀ EQUIPADA' : ''}`, px + 22, py + 90 + i * 22);
  });

  // Sección 2: Diario de Pistas
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('DIARIO DE PISTAS (CRONOS LABS)', px + 18, py + 155);
  ctx.fillStyle = '#334155';
  ctx.fillRect(px + 18, py + 161, pw - 36, 1);

  if (collectedClues.length === 0) {
    ctx.fillStyle = '#64748b';
    ctx.font = '12px monospace';
    ctx.fillText('Aún no has escaneado ninguna pista.', px + 22, py + 188);
    ctx.fillText('Sigue la señal amarilla en tu radar.', px + 22, py + 208);
  } else {
    collectedClues.forEach((c, idx) => {
      const cy = py + 185 + idx * 64;
      ctx.fillStyle = '#fbbf24';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`• ${c.era} — ${c.label}`, px + 20, cy);

      // Dividir texto largo en dos líneas para que quepa en la pantalla del celular
      ctx.fillStyle = '#e2e8f0';
      ctx.font = '11px monospace';
      const line1 = c.text.slice(0, 44);
      const line2 = c.text.slice(44, 88);
      ctx.fillText(line1, px + 26, cy + 18);
      if (line2) ctx.fillText(line2, px + 26, cy + 34);
    });
  }

  // Pie de pantalla
  ctx.textAlign = 'center';
  ctx.fillStyle = '#94a3b8';
  ctx.font = '12px monospace';
  ctx.fillText('Presiona [M] o [TAB] para volver al juego', canvas.width / 2, py + ph - 18);
  ctx.textAlign = 'left';
}

// ==========================================
// DIBUJAR MUNDO Y ENTIDADES
// ==========================================
function drawMap() {
  const isDesert = currentEra.theme === 'desert';

  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const x = col * TILE_SIZE, y = row * TILE_SIZE;
      if (x + TILE_SIZE < camera.x || x > camera.x + canvas.width ||
          y + TILE_SIZE < camera.y || y > camera.y + canvas.height) continue;

      const tile = map[row][col];
      const seed = (row * 31 + col * 17) % 10;

      if (isDesert) {
        ctx.fillStyle = '#d4a373';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        if (tile === 0 && seed < 3) { ctx.fillStyle = '#c4915f'; ctx.fillRect(x + 8, y + 12, 6, 2); }
        if (tile === 1) {
          ctx.fillStyle = '#8c6239'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#a98467';
          ctx.fillRect(x + 2, y + 2, 28, 12);
          ctx.fillRect(x + 2, y + 16, 13, 14);
          ctx.fillRect(x + 17, y + 16, 13, 14);
        } else if (tile === 2) {
          ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 4, y + 25, 24, 6);
          ctx.fillStyle = '#7f5539'; ctx.fillRect(x + 6, y + 4, 20, 24);
          ctx.fillStyle = '#b08968'; ctx.fillRect(x + 8, y + 4, 16, 6); ctx.fillRect(x + 10, y + 10, 12, 16);
        }
      } else {
        ctx.fillStyle = '#3a6b35';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        if (tile === 0) {
          ctx.fillStyle = '#2d572c';
          if (seed < 4) { ctx.fillRect(x + 6, y + 10, 2, 4); ctx.fillRect(x + 10, y + 12, 2, 2); }
          if (seed === 9) { ctx.fillStyle = '#fde047'; ctx.fillRect(x + 14, y + 14, 3, 3); }
        }
        if (tile === 1) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + 4, y + 24, 24, 6);
          ctx.fillStyle = '#5c3a21'; ctx.fillRect(x + 11, y + 18, 10, 12);
          ctx.fillStyle = '#143625'; ctx.fillRect(x + 2, y + 6, 28, 16); ctx.fillRect(x + 6, y + 2, 20, 22);
          ctx.fillStyle = '#1e5631'; ctx.fillRect(x + 4, y + 4, 24, 14);
          ctx.fillStyle = '#3b8c4a'; ctx.fillRect(x + 8, y + 4, 14, 6);
        } else if (tile === 2) {
          ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + 3, y + 24, 26, 6);
          ctx.fillStyle = '#475569'; ctx.fillRect(x + 4, y + 8, 24, 18); ctx.fillRect(x + 8, y + 5, 16, 21);
          ctx.fillStyle = '#64748b'; ctx.fillRect(x + 6, y + 7, 18, 12);
          ctx.fillStyle = '#4d7c0f'; ctx.fillRect(x + 18, y + 10, 6, 4);
        }
      }
    }
  }
}

function drawFruitTree() {
  if (!fruitTree) return;
  const x = fruitTree.x, y = fruitTree.y;
  if (fruitTree.fruits > 0) {
    const pulseGlow = Math.sin(frameCount * 0.1) * 2;
    ctx.beginPath(); ctx.arc(x + 16, y + 16, 19 + pulseGlow, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.16)'; ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x + 4, y + 24, 24, 6);
  ctx.fillStyle = '#6b4226'; ctx.fillRect(x + 11, y + 18, 10, 12);
  ctx.fillStyle = '#15803d'; ctx.fillRect(x + 1, y + 4, 30, 18); ctx.fillRect(x + 5, y, 22, 24);
  ctx.fillStyle = '#22c55e'; ctx.fillRect(x + 4, y + 3, 24, 14);

  const fruitPositions = [{ dx: 7, dy: 8 }, { dx: 19, dy: 6 }, { dx: 14, dy: 14 }];
  for (let i = 0; i < fruitTree.fruits; i++) {
    const pos = fruitPositions[i];
    ctx.fillStyle = '#ef4444'; ctx.fillRect(x + pos.dx, y + pos.dy, 5, 5);
    ctx.fillStyle = '#fecaca'; ctx.fillRect(x + pos.dx + 1, y + pos.dy + 1, 2, 2);
  }
}

function drawCharger() {
  const cx = charger.x + charger.size / 2, cy = charger.y + charger.size / 2;
  const spark = Math.sin(frameCount * 0.2) * 3;
  ctx.beginPath(); ctx.arc(cx, cy, 13 + spark, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(56, 189, 248, 0.3)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#bae6fd'; ctx.fill();
  ctx.fillStyle = '#0284c7'; ctx.font = 'bold 14px monospace'; ctx.fillText('⚡', cx - 7, cy + 5);
}

function drawClue() {
  if (!clue.revealed || clue.collected) return;
  const glow = Math.sin(frameCount * 0.15) * 2;
  ctx.fillStyle = '#94a3b8'; ctx.fillRect(clue.x + 2, clue.y + 4 + glow, 20, 14);
  ctx.fillStyle = '#334155'; ctx.fillRect(clue.x + 4, clue.y + 6 + glow, 16, 10);
  ctx.fillStyle = Math.floor(frameCount / 10) % 2 === 0 ? '#fbbf24' : '#ef4444';
  ctx.fillRect(clue.x + 15, clue.y + 8 + glow, 3, 3);
  ctx.fillStyle = '#38bdf8'; ctx.fillRect(clue.x + 6, clue.y + 8 + glow, 7, 2);
}

function drawRift() {
  if (!rift.revealed) return;
  const cx = rift.x + rift.size / 2, cy = rift.y + rift.size / 2;
  const glow = Math.sin(frameCount * 0.12) * 3;
  ctx.beginPath(); ctx.arc(cx, cy, 17 + glow, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(138, 43, 226, 0.55)'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 10 - glow * 0.4, 0, Math.PI * 2);
  ctx.fillStyle = '#00f5d4'; ctx.fill();
  ctx.beginPath(); ctx.arc(cx, cy, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff'; ctx.fill();
}

function drawPulse() {
  if (!pulse.active) return;
  const alpha = 1 - pulse.radius / pulse.maxRadius;
  ctx.beginPath(); ctx.arc(pulse.x, pulse.y, pulse.radius, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(0, 245, 212, ${alpha})`; ctx.lineWidth = 3; ctx.stroke();
}

function drawEnemies() {
  const animFrame = Math.floor(frameCount / 10) % 2;
  enemies.forEach((enemy) => {
    if (!enemy.alive) return;
    const cx = enemy.x + enemy.size / 2, cy = enemy.y + enemy.size / 2;

    if (enemy.type === 'raptor' && enemy.aiState === 'windup' && enemy.patternScanned) {
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.lineTo(cx + enemy.chargeDirX * 190, cy + enemy.chargeDirY * 190);
      ctx.strokeStyle = Math.floor(frameCount / 3) % 2 === 0 ? '#ef4444' : '#facc15';
      ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(enemy.x + 3, enemy.y + enemy.size - 4, enemy.size - 6, 5);

    let sprite, palette, flipX = false;
    if (enemy.type === 'raptor') {
      sprite = animFrame === 0 ? RAPTOR_1 : RAPTOR_2;
      palette = RAPTOR_PALETTE;
      flipX = !enemy.facingRight;
    } else if (enemy.type === 'guardian') {
      sprite = animFrame === 0 ? GUARDIAN_1 : GUARDIAN_2;
      palette = GUARDIAN_PALETTE;
    } else {
      sprite = animFrame === 0 ? BEAST_1 : BEAST_2;
      palette = BEAST_PALETTE;
    }

    if (enemy.hitFlash > 0) {
      const whitePal = {};
      Object.keys(palette).forEach(k => whitePal[k] = '#ffffff');
      drawPixelSprite(ctx, sprite, whitePal, enemy.x, enemy.y, 2, flipX);
    } else if (enemy.type === 'raptor' && enemy.aiState === 'windup' && Math.floor(frameCount / 4) % 2 === 0) {
      const ragePal = { ...palette, G: '#ef4444', D: '#991b1b' };
      drawPixelSprite(ctx, sprite, ragePal, enemy.x, enemy.y, 2, flipX);
    } else {
      drawPixelSprite(ctx, sprite, palette, enemy.x, enemy.y, 2, flipX);
    }

    if (enemy.type === 'raptor' && enemy.aiState === 'charge') {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      for (let i = -1; i <= 1; i++) {
        const offset = i * 6;
        ctx.beginPath();
        ctx.moveTo(cx + enemy.chargeDirX * 10 - enemy.chargeDirY * offset, cy + enemy.chargeDirY * 10 + enemy.chargeDirX * offset);
        ctx.lineTo(cx + enemy.chargeDirX * 26 - enemy.chargeDirY * offset, cy + enemy.chargeDirY * 26 + enemy.chargeDirX * offset);
        ctx.stroke();
      }
    }

    const barW = enemy.isBoss ? 48 : 28, barH = enemy.isBoss ? 6 : 4;
    const barX = cx - barW / 2, barY = enemy.y - 10;
    const hpRatio = Math.max(0, enemy.hp / enemy.maxHp);

    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(barX - 1, barY - 1, barW + 2, barH + 2);
    ctx.fillStyle = enemy.isBoss ? '#f97316' : '#ef4444';
    ctx.fillRect(barX, barY, barW * hpRatio, barH);

    if (enemy.scanned && enemy.name) {
      ctx.font = enemy.isBoss ? 'bold 10px monospace' : '9px monospace';
      ctx.textAlign = 'center';
      const textW = ctx.measureText(enemy.name).width;
      ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
      ctx.fillRect(cx - textW / 2 - 3, barY - 14, textW + 6, 12);
      ctx.fillStyle = enemy.isBoss ? '#facc15' : '#00f5d4';
      ctx.fillText(enemy.name, cx, barY - 5);
      ctx.textAlign = 'left';
    }
  });
}

function drawWeapon() {
  if (!attack.active) return;
  const box = getWeaponHitbox();

  if (equippedWeapon === 'sword') {
    ctx.fillStyle = 'rgba(245, 158, 11, 0.45)';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.fillStyle = '#fcd34d';
    ctx.fillRect(box.x + 3, box.y + 3, box.w - 6, box.h - 6);
  } else {
    ctx.fillStyle = '#78350f';
    ctx.fillRect(box.x, box.y, box.w, box.h);
    ctx.fillStyle = '#cbd5e1';
    if (player.facing === 'up')    ctx.fillRect(box.x - 1, box.y, box.w + 2, 9);
    if (player.facing === 'down')  ctx.fillRect(box.x - 1, box.y + box.h - 9, box.w + 2, 9);
    if (player.facing === 'left')  ctx.fillRect(box.x, box.y - 1, 9, box.h + 2);
    if (player.facing === 'right') ctx.fillRect(box.x + box.w - 9, box.y - 1, 9, box.h + 2);
  }
}

function drawPlayer() {
  if (player.invincibleTimer > 0 && Math.floor(frameCount / 4) % 2 === 0) return;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(player.x + 4, player.y + player.size - 3, player.size - 8, 5);

  const walkStep = player.isMoving ? Math.floor(frameCount / 8) % 2 : 0;
  let sprite = HERO_DOWN_1, flipX = false;
  if (player.facing === 'down') sprite = walkStep === 0 ? HERO_DOWN_1 : HERO_DOWN_2;
  else if (player.facing === 'up') sprite = walkStep === 0 ? HERO_UP_1 : HERO_UP_2;
  else if (player.facing === 'right') sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2;
  else if (player.facing === 'left') { sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2; flipX = true; }

  drawPixelSprite(ctx, sprite, HERO_PALETTE, player.x, player.y, 2, flipX);
}

function drawHUD() {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(10, 10, 105, 32);
  for (let i = 0; i < player.maxHp; i++) {
    ctx.fillStyle = i < player.hp ? '#e63946' : '#334155';
    ctx.font = '20px monospace';
    ctx.fillText('♥', 20 + i * 30, 33);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(10, 48, 210, 40);
  ctx.fillStyle = '#38bdf8';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(currentEra.name.toUpperCase(), 18, 63);
  ctx.fillStyle = clue.collected ? '#fbbf24' : '#94a3b8';
  ctx.font = '11px monospace';
  ctx.fillText(clue.collected ? `PISTA: ${clue.label} ✔` : 'PISTA: Sin hallar (0/1)', 18, 80);

  const bars = getWifiBars();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fillRect(455, 10, 175, 58);
  ctx.strokeStyle = clue.collected ? '#00f5d4' : '#fbbf24';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(455, 10, 175, 58);

  ctx.fillStyle = player.battery <= 20 ? '#ff4d6d' : '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText(`BAT: ${player.battery}%`, 465, 28);

  const signalColor = clue.collected ? '#00f5d4' : '#fbbf24';
  for (let i = 0; i < 4; i++) {
    const barHeight = 5 + i * 4;
    ctx.fillStyle = i < bars ? signalColor : '#334155';
    ctx.fillRect(580 + i * 10, 30 - barHeight, 6, barHeight);
  }

  ctx.fillStyle = bars >= 3 ? signalColor : '#94a3b8';
  ctx.font = '11px monospace';
  let ssid = 'Buscando señal...';
  if (bars >= 3) ssid = clue.collected ? `RED: ${rift.ssid}` : 'RED: ANOMALÍA_DATOS';
  ctx.fillText(ssid, 465, 48);

  if (messageTimer > 0) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.fillRect(10, 405, 620, 30);
    ctx.strokeStyle = '#38bdf8';
    ctx.strokeRect(10, 405, 620, 30);
    ctx.fillStyle = '#ffffff';
    ctx.font = '12px monospace';
    ctx.fillText(messageText, 20, 424);
  }

  ctx.fillStyle = 'rgba(15, 23, 42, 0.78)';
  ctx.fillRect(10, 444, 620, 26);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = '11px monospace';
  const swapHint = unlockedWeapons.length > 1 ? '  |  [1/2]: Arma' : '';
  ctx.fillText(`[ESPACIO/E]: Escanear  |  [F/J]: ${WEAPONS[equippedWeapon].name}${swapHint}  |  [M]: Celular`, 18, 461);
}

function drawOverlays() {
  if (gameState !== 'gameover' && gameState !== 'victory') return;
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.textAlign = 'center';

  if (gameState === 'gameover') {
    ctx.fillStyle = '#e63946';
    ctx.font = 'bold 26px monospace';
    ctx.fillText(`HAS CAÍDO EN ${currentEra.name.toUpperCase()}`, canvas.width / 2, 200);
    ctx.fillStyle = '#ffffff';
    ctx.font = '15px monospace';
    ctx.fillText('Presiona [R] para reintentar  |  [ENTER] Menú', canvas.width / 2, 245);
  } else {
    ctx.fillStyle = '#00f5d4';
    ctx.font = 'bold 24px monospace';
    ctx.fillText('¡ERA 2 SUPERADA!', canvas.width / 2, 195);
    ctx.fillStyle = '#ffffff';
    ctx.font = '16px monospace';
    ctx.fillText('Próximo salto: Era 3 — La Edad Media...', canvas.width / 2, 235);
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.fillText('Presiona [R] para volver a jugar  |  [ENTER] Menú', canvas.width / 2, 275);
  }
  ctx.textAlign = 'left';
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === 'title') {
    drawTitleScreen();
    return;
  }

  ctx.save();
  ctx.translate(-camera.x, -camera.y);
  drawMap();
  drawFruitTree();
  drawCharger();
  drawClue();
  drawRift();
  drawPulse();
  drawEnemies();
  drawWeapon();
  drawPlayer();
  ctx.restore();

  drawHUD();
  if (gameState === 'phone') drawPhoneMenu();
  drawOverlays();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
// boss_rush.js - Simulador de Asedio a Cronópolis (Boss Rush con [F12])
let isBossRushActive = false;
let cityHp = 100;
let cityMaxHp = 100;
let bossRushWaveIndex = 0;
let bossRushNextTimer = 0;
let cityDamageCooldown = 0;

const BOSS_RUSH_ROSTER = [
  {
    name: '1/7 — VELOCIRAPTOR ALFA',
    spawn: (sx, sy) => {
      enemies.push({
        type: 'raptor',
        subType: 'raptor',
        name: 'VELOCIRAPTOR ALFA',
        isBoss: true,
        x: sx,
        y: sy,
        size: 46,
        speed: 2.35,
        hp: 10,
        maxHp: 10,
        damage: 1,
        alive: true,
        dormant: false,
        isAirborne: false,
        orbitHitCooldown: 0,
        frenzyHitCooldown: 0,
        kamehamehaHitCooldown: 0,
        interferenceTimer: 0,
        scanned: true,
        patternScanned: true,
        hitFlash: 0,
        facingRight: false,
        aiState: 'chase',
        stateTimer: 0,
        attackCooldown: 40,
        chargeDirX: -1,
        chargeDirY: 0,
        jumpZ: 0
      });
    }
  },
  {
    name: '2/7 — TIRANOSAURIO REX MUTADO',
    spawn: (sx, sy) => {
      if (typeof spawnTrexBoss === 'function') {
        spawnTrexBoss();
        const b = enemies[enemies.length - 1];
        if (b) {
          b.x = sx - 30;
          b.y = sy - 20;
          b.facingRight = false;
        }
      }
    }
  },
  {
    name: '3/7 — COLOSO DE BRONCE',
    spawn: (sx, sy) => {
      enemies.push({
        type: 'colossus',
        subType: 'colossus',
        name: 'COLOSO DE BRONCE',
        isBoss: true,
        x: sx - 20,
        y: sy - 10,
        size: 68,
        speed: 1.6,
        hp: 18,
        maxHp: 18,
        damage: 1,
        alive: true,
        dormant: false,
        isAirborne: false,
        orbitHitCooldown: 0,
        frenzyHitCooldown: 0,
        kamehamehaHitCooldown: 0,
        interferenceTimer: 0,
        scanned: true,
        patternScanned: true,
        hitFlash: 0,
        facingRight: false,
        aiState: 'chase',
        stateTimer: 0,
        attackCooldown: 45,
        slamCooldown: 65
      });
    }
  },
  {
    name: '4/7 — SHAI-CRONOS (GUSANO DE ARENA)',
    spawn: (sx, sy) => {
      if (typeof spawnEra2SandwormBoss === 'function') {
        era2WormSpawned = false;
        spawnEra2SandwormBoss();
        const b = enemies[enemies.length - 1];
        if (b) {
          b.x = sx - 30;
          b.y = sy - 20;
          b.facingRight = false;
        }
      }
    }
  },
  {
    name: '5/7 — CAMPEÓN DE LA MAZA',
    spawn: (sx, sy) => {
      enemies.push({
        type: 'mace_boss',
        subType: 'mace_boss',
        name: 'CAMPEÓN DE LA MAZA',
        isBoss: true,
        x: sx - 16,
        y: sy - 8,
        size: 56,
        speed: 1.9,
        hp: 16,
        maxHp: 16,
        damage: 1,
        alive: true,
        dormant: false,
        isAirborne: false,
        orbitHitCooldown: 0,
        frenzyHitCooldown: 0,
        kamehamehaHitCooldown: 0,
        interferenceTimer: 0,
        scanned: true,
        patternScanned: true,
        hitFlash: 0,
        facingRight: false,
        aiState: 'chase',
        stateTimer: 0,
        attackCooldown: 40
      });
    }
  },
  {
    name: '6/7 — CAMPEÓN DEL ESPADÓN',
    spawn: (sx, sy) => {
      enemies.push({
        type: 'greatsword_boss',
        subType: 'greatsword_boss',
        name: 'CAMPEÓN DEL ESPADÓN',
        isBoss: true,
        phase: 1,
        x: sx - 16,
        y: sy - 8,
        size: 58,
        speed: 2.05,
        hp: 16,
        maxHp: 16,
        damage: 1,
        alive: true,
        dormant: false,
        isAirborne: false,
        orbitHitCooldown: 0,
        frenzyHitCooldown: 0,
        kamehamehaHitCooldown: 0,
        interferenceTimer: 0,
        scanned: true,
        patternScanned: true,
        hitFlash: 0,
        facingRight: false,
        aiState: 'chase',
        stateTimer: 0,
        attackCooldown: 38
      });
    }
  },
  {
    name: '7/7 — ARQUITECTO DE LA ANOMALÍA',
    spawn: (sx, sy) => {
      enemies.push({
        type: 'anomaly_architect',
        subType: 'anomaly_architect',
        name: 'ARQUITECTO DE LA ANOMALÍA',
        isBoss: true,
        x: sx - 20,
        y: sy - 10,
        size: 64,
        speed: 1.95,
        hp: 24,
        maxHp: 24,
        damage: 1,
        alive: true,
        dormant: false,
        isAirborne: false,
        orbitHitCooldown: 0,
        frenzyHitCooldown: 0,
        kamehamehaHitCooldown: 0,
        interferenceTimer: 0,
        scanned: true,
        patternScanned: true,
        hitFlash: 0,
        facingRight: false,
        aiState: 'chase',
        stateTimer: 0,
        attackCooldown: 38
      });
    }
  }
];

function startBossRushMode() {
  isBossRushActive = true;
  gameState = 'playing';
  cityMaxHp = 100;
  cityHp = 100;
  bossRushWaveIndex = 0;
  bossRushNextTimer = 45;
  cityDamageCooldown = 0;

  // 1. Construir corredor de asedio (62 columnas x 16 filas)
  const cols = 62;
  const rows = 16;
  const corridor = [];
  for (let r = 0; r < rows; r++) {
    const rowArr = [];
    for (let c = 0; c < cols; c++) {
      if (r === 0 || r === rows - 1 || c === 0 || c === cols - 1) {
        rowArr.push(1);
      } else {
        rowArr.push(0);
      }
    }
    corridor.push(rowArr);
  }

  currentEraIndex = 3;
  currentEra = {
    name: 'DEFENSA DE CRONÓPOLIS (BOSS RUSH)',
    theme: 'boss_rush',
    bgColor: '#1e293b'
  };
  map = corridor;
  MAP_WIDTH = cols * TILE_SIZE;
  MAP_HEIGHT = rows * TILE_SIZE;

  // 2. Equipar todas las armas, pasivas y habilidades especiales
  playerBaseMaxHp = 8;
  player.maxHp = 8;
  player.hp = 8;
  player.maxArmor = 8;
  player.armor = 4;
  player.battery = 100;
  player.x = 9 * TILE_SIZE;
  player.y = Math.floor(rows / 2) * TILE_SIZE;
  player.facing = 'right';
  player.invincibleTimer = 0;

  unlockedWeapons = ['spear', 'greatsword', 'sling'];
  equippedWeapon = 'greatsword';
  hasGreatsword = true;
  hasPickaxe = true;
  slingAmmo = 99;

  hasRaptorDash = true;
  hasColossusOrbit = true;
  initOrbitStones();
  hasLivingEnergy = true;

  unlockedSpecials = ['raptor', 'scarab', 'colossus', 'greatsword', 'architect'];
  equippedSpecial = 'raptor';
  specialEnergy = specialMaxEnergy;

  // 3. Limpiar entidades previas
  enemies = [];
  projectiles = [];
  enemyProjectiles = [];
  barbedWires = [];
  mineParticles = [];
  clue.collected = true;
  clue.revealed = false;
  rift.revealed = false;
  charger.x = 7 * TILE_SIZE + 14;
  charger.y = 3 * TILE_SIZE;
  fruitTree = null;
  slingshotPickup = null;
  pickaxePickup = null;
  armorPickup = null;
  arenaHealPickup = null;
  greatswordPickup = null;

  camera.x = 0;
  camera.y = 0;

  playSound('portal');
  showMessage('¡ASEDIO A CRONÓPOLIS! Todas las habilidades listas ([Z] cambiar, [I] usar). ¡Evita que lleguen a la ciudad!', 260);
}

function spawnNextBossRushWave() {
  if (bossRushWaveIndex >= BOSS_RUSH_ROSTER.length) {
    isBossRushActive = false;
    gameState = 'victory';
    return;
  }

  const entry = BOSS_RUSH_ROSTER[bossRushWaveIndex];
  const spawnX = (map[0].length - 6) * TILE_SIZE;
  const spawnY = Math.floor(map.length / 2) * TILE_SIZE - 24;
  entry.spawn(spawnX, spawnY);
  playSound('roar');
  showMessage(`¡OLEADA ${entry.name} MARCHA HACIA LA CIUDAD!`, 200);
  bossRushWaveIndex++;
}

function updateBossRush() {
  if (!isBossRushActive || gameState !== 'playing') return;

  if (cityDamageCooldown > 0) cityDamageCooldown--;

  const activeBosses = enemies.filter(e => e.alive && e.isBoss);
  const wallX = 7 * TILE_SIZE;

  if (activeBosses.length === 0) {
    if (bossRushNextTimer > 0) {
      bossRushNextTimer--;
    } else {
      spawnNextBossRushWave();
      bossRushNextTimer = 95;
    }
    return;
  }

  activeBosses.forEach((b) => {
    if (b.aiState === 'dying' || b.aiState === 'stunned') return;

    // Avance constante hacia el oeste (la ciudad) para que no se queden lejos
    if (b.x > wallX + 12) {
      const marchSpeed = b.aiState === 'chase' ? 0.55 : 0.15;
      if (canMoveTo(b.x - marchSpeed, b.y, b.size)) {
        b.x -= marchSpeed;
      }
    }

    // Si alcanza la muralla de la ciudad, la golpea cada segundo
    if (b.x <= wallX + 28 && cityDamageCooldown === 0) {
      cityDamageCooldown = 60;
      const dmg = 6;
      cityHp = Math.max(0, cityHp - dmg);
      screenShakeTimer = 12;
      playSound('slam');
      for (let i = 0; i < 8; i++) {
        mineParticles.push({
          x: wallX,
          y: b.y + Math.random() * b.size,
          vx: -Math.random() * 4,
          vy: (Math.random() - 0.5) * 4,
          life: 20
        });
      }
      showMessage(`¡ALERTA! ${b.name} está destruyendo la muralla (-${dmg} HP)!`, 130);

      if (cityHp <= 0) {
        isBossRushActive = false;
        gameState = 'gameover';
      }
    }
  });
}

function drawBossRushCity() {
  if (!isBossRushActive) return;

  const cityRightX = 7 * TILE_SIZE;
  const h = MAP_HEIGHT;

  // Suelo urbano (columnas 1 a 6)
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(TILE_SIZE, TILE_SIZE, 6 * TILE_SIZE, h - 2 * TILE_SIZE);

  // Edificios de Cronópolis
  for (let r = 2; r < map.length - 3; r += 3) {
    const bx = 1.6 * TILE_SIZE;
    const by = r * TILE_SIZE;
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(bx, by, 3.6 * TILE_SIZE, 2.2 * TILE_SIZE);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(bx, by, 3.6 * TILE_SIZE, 2.2 * TILE_SIZE);

    const lit = (cityHp / cityMaxHp) > (r / map.length);
    ctx.fillStyle = lit ? '#facc15' : '#334155';
    for (let wx = bx + 12; wx < bx + 3.2 * TILE_SIZE; wx += 22) {
      ctx.fillRect(wx, by + 14, 10, 12);
      ctx.fillRect(wx, by + 38, 10, 12);
    }
  }

  // Muralla defensiva
  const wallRatio = cityHp / cityMaxHp;
  ctx.fillStyle = wallRatio > 0.5 ? '#475569' : (wallRatio > 0.25 ? '#b45309' : '#991b1b');
  ctx.fillRect(cityRightX - 18, TILE_SIZE, 18, h - 2 * TILE_SIZE);

  // Barrera energética frontal
  ctx.strokeStyle = wallRatio > 0.3 ? '#00f5d4' : '#ef4444';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cityRightX + 2, TILE_SIZE);
  ctx.lineTo(cityRightX + 2, h - TILE_SIZE);
  ctx.stroke();

  // Almenas
  ctx.fillStyle = '#94a3b8';
  for (let y = TILE_SIZE + 8; y < h - TILE_SIZE - 16; y += 28) {
    ctx.fillRect(cityRightX - 22, y, 8, 16);
  }
}

function drawBossRushHud() {
  if (!isBossRushActive) return;

  const barW = 290;
  const barH = 16;
  const bx = canvas.width / 2 - barW / 2;
  const by = 48;
  const ratio = Math.max(0, cityHp / cityMaxHp);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(bx - 12, by - 20, barW + 24, 44);
  ctx.strokeStyle = ratio > 0.3 ? '#38bdf8' : '#ef4444';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(bx - 12, by - 20, barW + 24, 44);

  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#f8fafc';
  const waveText = Math.min(bossRushWaveIndex, BOSS_RUSH_ROSTER.length);
  ctx.fillText(`CIUDAD CRONÓPOLIS: ${cityHp}/${cityMaxHp} HP  |  JEFE ${waveText}/${BOSS_RUSH_ROSTER.length}`, canvas.width / 2, by - 5);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(bx, by, barW, barH);
  ctx.fillStyle = ratio > 0.5 ? '#22c55e' : (ratio > 0.25 ? '#f59e0b' : '#ef4444');
  ctx.fillRect(bx, by, barW * ratio, barH);
  ctx.textAlign = 'left';
}
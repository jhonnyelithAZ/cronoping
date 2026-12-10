const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
ctx.imageSmoothingEnabled = false;

const TILE_SIZE = 32;

const WEAPONS = {
  spear: { name: 'Lanza de sílex', key: '1' },
  sword: { name: 'Espada de bronce', key: '2' },
  greatsword: { name: 'Espadón del Campeón', key: '2' },
  sling: { name: 'Honda de cuero', key: '3' }
};

const SPECIAL_ABILITIES = {
  raptor: { name: 'Frenesí Raptor (3s)', color: '#00f5d4' },
  scarab: { name: 'Escudo Escarabajo (+2 🛡️)', color: '#eab308' },
  colossus: { name: 'Lluvia de Meteoros', color: '#f59e0b' },
  greatsword: { name: 'Torbellino Espadón (3s)', color: '#f97316' },
  architect: { name: 'Energía Viviente (3s)', color: '#38bdf8' }
};

let gameState = 'title'; // 'title' | 'playing' | 'phone' | 'ability_unlock' | 'gameover' | 'victory'
let currentEraIndex = 0;
let currentEra, map, MAP_WIDTH, MAP_HEIGHT;
let player, clue, charger, fruitTree, slingshotPickup, pickaxePickup, armorPickup, arenaHealPickup, greatswordPickup, rift, pulse, attack, enemies, projectiles, camera;
let unlockedWeapons = ['spear'];
let equippedWeapon = 'spear';
let hasGreatsword = false;
let slingAmmo = 0;
let hasPickaxe = false;

// Sistema de Habilidades Especiales y Barra de Recarga
let unlockedSpecials = [];
let equippedSpecial = null;
let specialEnergy = 100;
let specialMaxEnergy = 100;

// Estado Especial Raptor
let raptorFrenzyTimer = 0;
let raptorFrenzyDirX = 0;
let raptorFrenzyDirY = 1;
let raptorTrail = [];

// Estado Especial Torbellino Espadón (3s estilo Link clásico)
let greatswordSpinTimer = 0;
let greatswordSpinAngle = 0;

// Estado Habilidad Energía Viviente (Arquitecto Era 4)
let hasLivingEnergy = false;
let livingEnergyRegenTimer = 0;
let kamehameha = { active: false, timer: 0, dirX: 0, dirY: 1, endX: 0, endY: 0, targetBlock: null };

// Vida máxima permanente
let playerBaseMaxHp = 3;

// Habilidades absorbidas de anomalías de jefes
let hasRaptorDash = false;
let hasColossusOrbit = false;
let orbitStones = [];
let dash = { timer: 0, cooldown: 0, dirX: 0, dirY: 0 };
let lastTapDir = '';
let lastTapTime = 0;

// Progreso de Era 1, Era 2, Era 3 y Era 4
let era1Stage = 0;
let stampedeWaves = [];
let stampedeDinos = [];
let stampedeTimer = 0;

let era2WormSpawned = false;

let colosseumStage = 0;
let colosseumGateTimer = 0;
let era4ArchitectSpawned = false;
let screenShakeTimer = 0;

let unlockedAbilityData = null;
let cameraZoom = 1;

let nearbyRock = null;
let mineParticles = [];
let collectedClues = [];
let inventory = [{ id: 'battery_cell', qty: 1 }];
let frameCount = 0;
let messageText = '';
let messageTimer = 0;

function initOrbitStones() {
  orbitStones = [
    { active: true, respawnTimer: 0 },
    { active: true, respawnTimer: 0 },
    { active: true, respawnTimer: 0 },
    { active: true, respawnTimer: 0 },
    { active: true, respawnTimer: 0 }
  ];
}

function unlockSpecialAbility(id) {
  if (!unlockedSpecials.includes(id)) {
    unlockedSpecials.push(id);
  }
  equippedSpecial = id;
  specialEnergy = specialMaxEnergy;
}

function cycleSpecialAbility(dir = 1) {
  if (unlockedSpecials.length <= 1) return;
  const idx = unlockedSpecials.indexOf(equippedSpecial);
  const nextIdx = (idx + dir + unlockedSpecials.length) % unlockedSpecials.length;
  equippedSpecial = unlockedSpecials[nextIdx];
  playTone(dir > 0 ? 680 : 540, 'triangle', 0.07, 0.1);
  showMessage(`Habilidad especial activa: ${SPECIAL_ABILITIES[equippedSpecial].name}`, 120);
}

function showMessage(text, duration = 240) {
  messageText = text;
  messageTimer = duration;
}

function damagePlayer(amount, invFrames = 60) {
  if (player.invincibleTimer > 0 || raptorFrenzyTimer > 0) return;

  // Durante el Torbellino del Espadón recibe la mitad de daño (o esquiva impactos leves de 1)
  let remaining = greatswordSpinTimer > 0
    ? (amount <= 1 ? (frameCount % 2 === 0 ? 1 : 0) : Math.ceil(amount * 0.5))
    : amount;

  if (remaining <= 0) {
    player.invincibleTimer = Math.max(player.invincibleTimer, 28);
    playTone(740, 'triangle', 0.08, 0.12, 420);
    return;
  }

  // 1. Primero absorbe el Escudo Escarabajo dorado
  if ((player.scarabShield || 0) > 0) {
    const absorbedScarab = Math.min(player.scarabShield, remaining);
    player.scarabShield -= absorbedScarab;
    remaining -= absorbedScarab;
    playTone(540, 'triangle', 0.14, 0.16, 220);
    if (player.scarabShield === 0 && remaining === 0) {
      showMessage('¡Tu coraza dorada de Escarabajo absorbió el golpe!', 150);
    }
  }

  // 2. Luego absorbe la armadura metálica plateada (Coliseo / Ración)
  if (remaining > 0 && (player.armor || 0) > 0) {
    const absorbed = Math.min(player.armor, remaining);
    player.armor -= absorbed;
    remaining -= absorbed;
    playTone(260, 'square', 0.14, 0.16, 110);
    if (player.armor === 0) {
      showMessage('¡Tu armadura metálica se ha roto! Quedas con tus corazones normales.', 180);
    }
  }

  // 3. Finalmente resta corazones de vida
  if (remaining > 0) {
    player.hp = Math.max(0, player.hp - remaining);
    playSound('hurt');
  }

  player.invincibleTimer = invFrames;
  if (player.hp <= 0) gameState = 'gameover';
}

function triggerAbilityUnlock(data) {
  unlockedAbilityData = {
    ...data,
    lockTimer: 32
  };
  gameState = 'ability_unlock';
  playSound('clue');
  setTimeout(() => playTone(880, 'sine', 0.25, 0.14, 1320), 120);
}

function startNewGame() {
  if (typeof isBossRushActive !== 'undefined') isBossRushActive = false;
  unlockedWeapons = ['spear'];
  equippedWeapon = 'spear';
  hasGreatsword = false;
  slingAmmo = 0;
  hasPickaxe = false;
  playerBaseMaxHp = 3;
  hasRaptorDash = false;
  hasColossusOrbit = false;
  hasLivingEnergy = false;
  livingEnergyRegenTimer = 0;
  kamehameha = { active: false, timer: 0, dirX: 0, dirY: 1, endX: 0, endY: 0, targetBlock: null };
  unlockedSpecials = [];
  equippedSpecial = null;
  specialEnergy = 100;
  raptorFrenzyTimer = 0;
  raptorTrail = [];
  greatswordSpinTimer = 0;
  greatswordSpinAngle = 0;
  orbitStones = [];
  unlockedAbilityData = null;
  cameraZoom = 1;
  collectedClues = [];
  inventory = [{ id: 'battery_cell', qty: 1 }];
  loadEra(0, false);
  gameState = 'playing';
  playSound('portal');
}

function jumpToEraDev(eraIndex, stage = 'start') {
  if (typeof isBossRushActive !== 'undefined') isBossRushActive = false;
  if (eraIndex < 0 || eraIndex >= window.ERAS.length) return;
  unlockedWeapons = ['spear', 'sword', 'sling'];
  hasGreatsword = eraIndex >= 3;
  if (hasGreatsword) unlockedWeapons = ['spear', 'greatsword', 'sling'];
  slingAmmo = 12;
  hasPickaxe = true;
  playerBaseMaxHp = eraIndex >= 3 ? 6 : (eraIndex >= 2 ? 5 : (eraIndex >= 1 ? 4 : 3));
  hasRaptorDash = eraIndex >= 1 || stage !== 'start';
  hasColossusOrbit = eraIndex >= 2 || (eraIndex === 1 && stage === 'worm');
  hasLivingEnergy = false;
  livingEnergyRegenTimer = 0;

  unlockedSpecials = [];
  if (hasRaptorDash) unlockedSpecials.push('raptor');
  if (eraIndex >= 1) unlockedSpecials.push('scarab');
  if (hasColossusOrbit) unlockedSpecials.push('colossus');
  if (hasGreatsword) unlockedSpecials.push('greatsword');
  equippedSpecial = unlockedSpecials.length > 0 ? unlockedSpecials[unlockedSpecials.length - 1] : null;
  specialEnergy = specialMaxEnergy;

  orbitStones = [];
  unlockedAbilityData = null;
  cameraZoom = 1;
  inventory = [
    { id: 'wild_fruit', qty: 2 },
    { id: 'arena_ration', qty: 1 },
    { id: 'battery_cell', qty: 2 },
    { id: 'chrono_core', qty: 1 }
  ];

  loadEra(eraIndex, false);
  gameState = 'playing';
  playSound('portal');

  if (eraIndex === 0 && stage === 'stampede') {
    enemies = enemies.filter(e => e.type !== 'raptor');
    startEra1Stampede();
    showMessage('[DEV] Era 1 — ¡Estampida de dinosaurios iniciada!', 220);
    return;
  }

  if (eraIndex === 0 && stage === 'trex') {
    enemies = [];
    era1Stage = 2;
    for (let r = 1; r < map.length - 1; r++) {
      for (let c = 1; c < map[0].length - 1; c++) {
        map[r][c] = 0;
      }
    }
    if (typeof spawnTrexBoss === 'function') {
      spawnTrexBoss();
    }
    showMessage('[DEV] Era 1 — Batalla Final contra el Tiranosaurio Rex Mutado', 240);
    return;
  }

  if (eraIndex === 1 && stage === 'worm') {
    enemies = enemies.filter(e => e.type !== 'colossus');
    clue.revealed = true;
    clue.collected = true;
    rift.revealed = true;
    player.x = 18 * TILE_SIZE;
    player.y = 15 * TILE_SIZE;
    if (typeof spawnEra2SandwormBoss === 'function') {
      spawnEra2SandwormBoss();
    }
    return;
  }

  if (eraIndex === 2 && stage !== 'start') {
    enemies = [];
    if (armorPickup) armorPickup.collected = true;
    player.armor = player.maxArmor;

    if (stage === 'wave1') colosseumStage = 0;
    else if (stage === 'wave2') colosseumStage = 1;
    else if (stage === 'boss') colosseumStage = 2;

    advanceColosseumWave();
    return;
  }

  if (eraIndex === 3 && stage === 'boss') {
    enemies = [];
    player.x = 23 * TILE_SIZE;
    player.y = 11 * TILE_SIZE;
    spawnEra4Architect();
    return;
  }

  showMessage(`[DEV] ${currentEra.name} cargada con equipo y habilidades.`, 220);
}

function loadEra(index, keepPlayerStats = false) {
  currentEraIndex = index;
  currentEra = window.ERAS[index];
  map = currentEra.map.map(row => [...row]);
  MAP_WIDTH = map[0].length * TILE_SIZE;
  MAP_HEIGHT = map.length * TILE_SIZE;

  const eraWeaponKey = currentEra.weapon === 'sword' && hasGreatsword ? 'greatsword' : currentEra.weapon;
  if (!unlockedWeapons.includes(eraWeaponKey)) {
    unlockedWeapons.push(eraWeaponKey);
  }
  equippedWeapon = eraWeaponKey;

  const prevHp = keepPlayerStats && player ? Math.min(playerBaseMaxHp, player.hp + 1) : playerBaseMaxHp;
  const prevBat = keepPlayerStats && player ? player.battery : 100;
  const prevArmor = keepPlayerStats && player ? (player.armor || 0) : 0;
  const prevScarab = keepPlayerStats && player ? (player.scarabShield || 0) : 0;

  player = {
    x: currentEra.playerStart.x,
    y: currentEra.playerStart.y,
    size: 24,
    speed: 3.2,
    battery: prevBat,
    hp: prevHp,
    maxHp: playerBaseMaxHp,
    armor: prevArmor,
    maxArmor: playerBaseMaxHp,
    scarabShield: prevScarab,
    facing: 'down',
    isMoving: false,
    invincibleTimer: 0
  };

  clue = { ...currentEra.clue, revealed: false, collected: false };
  charger = { ...currentEra.charger, cooldown: 0 };
  fruitTree = currentEra.fruitTree ? { ...currentEra.fruitTree, cooldown: 0 } : null;
  slingshotPickup = currentEra.slingshotPickup ? { ...currentEra.slingshotPickup, collected: false } : null;
  pickaxePickup = currentEra.pickaxePickup ? { ...currentEra.pickaxePickup, collected: false } : null;
  armorPickup = currentEra.armorPickup ? { ...currentEra.armorPickup, collected: false } : null;
  arenaHealPickup = null;
  greatswordPickup = null;
  rift = { ...currentEra.rift, revealed: false };

  pulse = { active: false, x: 0, y: 0, radius: 0, maxRadius: 165 };
  attack = { active: false, timer: 0, cooldown: 0, hitEnemies: [] };
  dash = { timer: 0, cooldown: 0, dirX: 0, dirY: 0 };
  raptorFrenzyTimer = 0;
  raptorTrail = [];
  greatswordSpinTimer = 0;
  greatswordSpinAngle = 0;
  kamehameha = { active: false, timer: 0, dirX: 0, dirY: 1, endX: 0, endY: 0, targetBlock: null };
  lastTapDir = '';
  lastTapTime = 0;

  era1Stage = 0;
  stampedeWaves = [];
  stampedeDinos = [];
  stampedeTimer = 0;

  era2WormSpawned = false;

  colosseumStage = 0;
  colosseumGateTimer = 0;
  era4ArchitectSpawned = false;
  screenShakeTimer = 0;
  projectiles = [];
  enemyProjectiles = [];
  barbedWires = [];
  mineParticles = [];
  nearbyRock = null;

  if (hasColossusOrbit) initOrbitStones();

  let commonIdx = 0;
  enemies = currentEra.enemies.map((e) => {
    let subType = e.type;
    let displayName = e.name;

    if (!e.isBoss && e.type === 'beast') {
      const variants = [
        { sub: 'stalker', label: 'Acechador Primitivo' },
        { sub: 'hopper', label: 'Rana-Reptil' },
        { sub: 'classic', label: 'Bestia Cornuda' }
      ];
      const chosen = variants[commonIdx % variants.length];
      subType = chosen.sub;
      displayName = chosen.label;
      commonIdx++;
    } else if (!e.isBoss && e.type === 'guardian') {
      const variants = [
        { sub: 'scarab', label: 'Escarabajo de Arena' },
        { sub: 'classic', label: 'Centinela de Bronce' },
        { sub: 'custodian', label: 'Custodio Espectral' }
      ];
      const chosen = variants[commonIdx % variants.length];
      subType = chosen.sub;
      displayName = chosen.label;
      commonIdx++;
    } else if (!e.isBoss && (e.type === 'mummy' || e.type === 'scarab')) {
      subType = e.type;
      displayName = e.name;
      commonIdx++;
    }

    return {
      ...e,
      name: displayName,
      subType,
      zigOffset: commonIdx * 1.7,
      size: e.size || 24,
      maxHp: e.hp,
      alive: true,
      dormant: !!e.dormant,
      guardsClue: !!e.guardsClue,
      damage: e.damage || 1,
      isAirborne: false,
      orbitHitCooldown: 0,
      frenzyHitCooldown: 0,
      kamehamehaHitCooldown: 0,
      interferenceTimer: 0,
      spikes: [],
      scanned: false,
      patternScanned: false,
      hitFlash: 0,
      facingRight: e.patrolDir >= 0,
      aiState: 'chase',
      stateTimer: 0,
      chargeCooldown: 85,
      chargeDirX: 0,
      chargeDirY: 0,
      rockDirX: 0,
      rockDirY: 0
    };
  });

  camera = { x: 0, y: 0 };
  showMessage(currentEra.introMsg, 260);
}

loadEra(0, false);
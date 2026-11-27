window.ERAS = window.ERAS || [];

window.ERAS[2] = {
  id: 3,
  name: 'Era 3: El Coliseo Medieval',
  theme: 'colosseum',
  weapon: 'sword',
  introMsg: '¡Caíste en la arena de piedra del Coliseo! Toma la armadura y sobrevive a la batalla.',
  playerStart: { x: 16 * 32, y: 21 * 32 },
  clue: {
    x: 16 * 32,
    y: 6 * 32,
    size: 24,
    label: 'Dron Cronos Averiado',
    message: 'PISTA 3: Registro de vuelo: "El sujeto cruzó al siglo XII. La brecha está tras la compuerta norte".'
  },
  charger: { x: 4 * 32, y: 21 * 32, size: 24 },
  armorPickup: { x: 14 * 32, y: 19 * 32, size: 24 },
  rift: { x: 16 * 32, y: 2 * 32, size: 28, ssid: 'CRONOS_MEDIEVO_5G' },
  // Mapa grande 34x26 - Arena de piedra con compuerta metálica norte (fila 1, cols 14..19)
  map: [
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    [1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1,0,0,0,0,0,0,0,0,1,1,1,1,1,1],
    [1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1],
    [1,1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,1,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,2,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,0,2,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,2,0,0,0,0,0,0,0,0,0,0,0,2,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,0,0,0,0,2,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,2,0,0,0,0,1],
    [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
    [1,1,0,0,0,0,0,0,2,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,2,0,0,0,0,0,0,1,1],
    [1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1],
    [1,1,1,1,1,1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1],
    [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1]
  ],
  // 12 Gladiadores de dos facciones peleando entre sí en medio de la arena
  enemies: [
    { type: 'gladiator', faction: 'red', name: 'Gladiador Carmesí', x: 8 * 32, y: 11 * 32, speed: 1.85, hp: 5, patrolDir: 1 },
    { type: 'gladiator', faction: 'blue', name: 'Legionario Azul', x: 10 * 32, y: 11 * 32, speed: 1.85, hp: 5, patrolDir: -1 },
    { type: 'gladiator', faction: 'red', name: 'Espadachín Carmesí', x: 8 * 32, y: 14 * 32, speed: 1.85, hp: 5, patrolDir: 1 },
    { type: 'gladiator', faction: 'blue', name: 'Guardia Azul', x: 10 * 32, y: 14 * 32, speed: 1.85, hp: 5, patrolDir: -1 },

    { type: 'gladiator', faction: 'red', name: 'Gladiador Carmesí', x: 22 * 32, y: 11 * 32, speed: 1.85, hp: 5, patrolDir: 1 },
    { type: 'gladiator', faction: 'blue', name: 'Legionario Azul', x: 24 * 32, y: 11 * 32, speed: 1.85, hp: 5, patrolDir: -1 },
    { type: 'gladiator', faction: 'red', name: 'Espadachín Carmesí', x: 22 * 32, y: 14 * 32, speed: 1.85, hp: 5, patrolDir: 1 },
    { type: 'gladiator', faction: 'blue', name: 'Guardia Azul', x: 24 * 32, y: 14 * 32, speed: 1.85, hp: 5, patrolDir: -1 },

    { type: 'gladiator', faction: 'red', name: 'Veterano del Foso', x: 15 * 32, y: 7 * 32, speed: 1.9, hp: 5, patrolDir: 1 },
    { type: 'gladiator', faction: 'blue', name: 'Pretoriano Azul', x: 18 * 32, y: 7 * 32, speed: 1.9, hp: 5, patrolDir: -1 },
    { type: 'gladiator', faction: 'red', name: 'Duelista Carmesí', x: 14 * 32, y: 16 * 32, speed: 1.9, hp: 5, patrolDir: 1 },
    { type: 'gladiator', faction: 'blue', name: 'Centurión Azul', x: 19 * 32, y: 16 * 32, speed: 1.9, hp: 5, patrolDir: -1 }
  ]
};
function drawPixelSprite(ctx, grid, palette, x, y, pixelSize = 2, flipX = false) {
  const height = grid.length;
  const width = grid[0].length;
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < width; col++) {
      const ch = grid[row][col];
      if (ch === '.' || !palette[ch]) continue;
      ctx.fillStyle = palette[ch];
      const drawCol = flipX ? (width - 1 - col) : col;
      ctx.fillRect(
        Math.round(x + drawCol * pixelSize),
        Math.round(y + row * pixelSize),
        Math.ceil(pixelSize),
        Math.ceil(pixelSize)
      );
    }
  }
}

// Dibuja el sprite centrado horizontalmente y con los pies apoyados en la base de la hitbox
function drawCenteredSprite(ctx, grid, palette, x, y, boxSize, pixelSize = 2, flipX = false, jumpZ = 0) {
  const drawW = grid[0].length * pixelSize;
  const drawH = grid.length * pixelSize;
  const drawX = x + (boxSize - drawW) / 2;
  const drawY = y + boxSize - drawH - jumpZ;
  drawPixelSprite(ctx, grid, palette, drawX, drawY, pixelSize, flipX);
}

// ==========================================
// PERSONAJE PRINCIPAL (VIAJERO DEL TIEMPO - 16x16)
// ==========================================
const HERO_PALETTE = {
  O: '#0f172a', // Contorno
  H: '#38bdf8', // Cabello luz
  D: '#0284c7', // Cabello sombra
  V: '#00f5d4', // Visor cian
  S: '#fed7aa', // Piel
  F: '#fDBA74', // Sombra piel
  J: '#1e293b', // Chaqueta
  L: '#334155', // Detalle chaqueta
  C: '#b61313', // Núcleo / bufanda crono
  P: '#475569', // Pantalón
  B: '#0ea5e9'  // Botas
};

const HERO_DOWN_1 = [
  '.....OOOOOO.....',
  '....OHHHHHHO....',
  '...OHHDDDDHHO...',
  '..OHVVVVVVVVHO..',
  '..OHSSSSSSSSHO..',
  '...OSSSSSSSSO...',
  '...OOCCCCCCOO...',
  '..OJJLCCCCLJJO..',
  '.OSJJLCCCCLJJS0.',
  '.OS.OJJJJJJO.SO.',
  '....OPPPPPPO....',
  '....OPP..PPO....',
  '...OBBO..OBBO...',
  '...OOOO..OOOO...',
  '................',
  '................'
];

const HERO_DOWN_2 = [
  '................',
  '.....OOOOOO.....',
  '....OHHHHHHO....',
  '...OHHDDDDHHO...',
  '..OHVVVVVVVVHO..',
  '..OHSSSSSSSSHO..',
  '...OSSSSSSSSO...',
  '...OOCCCCCCOO...',
  '..OJJLCCCCLJJO..',
  '.OSJJLCCCCLJJSO.',
  '....OJJJJJJO....',
  '....OPPPPPPO....',
  '.....OPPOOP.....',
  '.....OBB.BBO....',
  '.....OOO.OOO....',
  '................'
];

const HERO_UP_1 = [
  '.....OOOOOO.....',
  '....OHHHHHHO....',
  '...OHHHHHHHHO...',
  '..OHHHDDDDHHHO..',
  '..OHHDDDDDDHHO..',
  '...OOHHHHHHOO...',
  '...OOCCCCCCOO...',
  '..OJJCCCCCCJJO..',
  '.OSJJCCCCCCJJSO.',
  '.OS.OJJJJJJO.SO.',
  '....OPPPPPPO....',
  '....OPP..PPO....',
  '...OBBO..OBBO...',
  '...OOOO..OOOO...',
  '................',
  '................'
];

const HERO_UP_2 = [
  '................',
  '.....OOOOOO.....',
  '....OHHHHHHO....',
  '...OHHHHHHHHO...',
  '..OHHHDDDDHHHO..',
  '..OHHDDDDDDHHO..',
  '...OOHHHHHHOO...',
  '...OOCCCCCCOO...',
  '..OJJCCCCCCJJO..',
  '.OSJJCCCCCCJJSO.',
  '....OJJJJJJO....',
  '....OPPPPPPO....',
  '.....OPPOOP.....',
  '.....OBB.BBO....',
  '.....OOO.OOO....',
  '................'
];

const HERO_SIDE_1 = [
  '.....OOOOOO.....',
  '....OHHHHHHO....',
  '...OHHHDDDDHO...',
  '...OHHVVVVVVO...',
  '...OHSSSSSSFO...',
  '....OSSSSSSO....',
  '...OOCCCCCCOO...',
  '...OJJCCCCJJO...',
  '...OJJCCCCJJSO..',
  '....OJJJJJJSO...',
  '....OPPPPPPO....',
  '....OPP..PPO....',
  '...OBBO..OBBO...',
  '...OOOO..OOOO...',
  '................',
  '................'
];

const HERO_SIDE_2 = [
  '................',
  '.....OOOOOO.....',
  '....OHHHHHHO....',
  '...OHHHDDDDHO...',
  '...OHHVVVVVVO...',
  '...OHSSSSSSFO...',
  '....OSSSSSSO....',
  '...OOCCCCCCOO...',
  '...OJJCCCCJJO...',
  '...OJJCCCCJJO...',
  '....OJJJJJJO....',
  '....OPPPPPPO....',
  '.....OPPPPO.....',
  '.....OBBBBO.....',
  '.....OOOOOO.....',
  '................'
];

// ==========================================
// ENEMIGOS BASE (ERA 1 Y ERA 2 - 16x16)
// ==========================================
const BEAST_PALETTE = {
  O: '#0f172a',
  H: '#fef3c7',
  C: '#d97706',
  B: '#991b1b',
  L: '#dc2626',
  D: '#450a0a',
  E: '#facc15',
  T: '#ffffff'
};

const BEAST_1 = [
  '..OOO......OOO..',
  '.OHHCO....OCHHO.',
  '.OHHCOOOOOOCHHO.',
  '..OOBBLLLLBBOO..',
  '.OBBLLLLLLLLBBO.',
  'OBBEBBLLLLBBEBB0',
  'OBBBBBLLLLBBBBBO',
  'OBBTTOBBBBOTTBB0',
  '.OBBBBBBBBBBBBO.',
  '.ODBB.OOOO.BBDO.',
  '..OBBO....OBBO..',
  '.ODDDO....ODDDO.',
  '.OOOOO....OOOOO.',
  '................',
  '................',
  '................'
];

const BEAST_2 = [
  '................',
  '..OOO......OOO..',
  '.OHHCO....OCHHO.',
  '.OHHCOOOOOOCHHO.',
  '..OOBBLLLLBBOO..',
  '.OBBLLLLLLLLBBO.',
  'OBBEBBLBLLBBEBBO',
  'OBBBBBLLLLBBBBBO',
  'OBBTTOBBBBOTTBB0',
  '.OBBBBBBBBBBBBO.',
  '..OBB.OOOO.BBO..',
  '...OBBO..OBBO...',
  '...ODDO..ODDO...',
  '...OOOO..OOOO...',
  '................',
  '................'
];

const GUARDIAN_PALETTE = {
  O: '#0f172a',
  G: '#f59e0b',
  S: '#fef08a',
  B: '#b45309',
  D: '#78350f',
  E: '#ef4444',
  C: '#38bdf8'
};

const GUARDIAN_1 = [
  '....OOOOOOOO....',
  '...OGSSSSSSGO...',
  '..OGGDDDDDDGGO..',
  '..OGEEGGGGEEGO..',
  '..OGGGGGGGGGGO..',
  '.OOBBGGGGGGGBBO.',
  'OSBBGGCCCCGGBBSO',
  'OSOBGGCCCCGGBOSO',
  'OO.OBBBBBBBBO.OO',
  '...OBBBOOBBBO...',
  '..ODDDO..ODDDO..',
  '..OOOOO..OOOOO..',
  '................',
  '................',
  '................',
  '................'
];

const GUARDIAN_2 = [
  '................',
  '....OOOOOOOO....',
  '...OGSSSSSSGO...',
  '..OGGDDDDDDGGO..',
  '..OGEEGGGGEEGO..',
  '..OGGGGGGGGGGO..',
  '.OOBBGGGGGGGBBO.',
  '.OBBGGCCCCGGBBO.',
  '..OOBBBBBBBBOO..',
  '...OBBBOOBBBO...',
  '....ODDO.ODDO...',
  '....OOOO.OOOO...',
  '................',
  '................',
  '................',
  '................'
];

// ==========================================
// JEFE 1 ERA 1: VELOCIRRAPTOR ALFA (20x16 Detallado)
// ==========================================
const RAPTOR_PALETTE = {
  O: '#0f172a',
  G: '#16a34a',
  L: '#4ade80',
  D: '#14532d',
  E: '#ef4444',
  T: '#ffffff',
  C: '#facc15',
  S: '#f97316'
};

const RAPTOR_1 = [
  '.........OOOOO......',
  '........OSSSSSO.....',
  '.......OSGGGGGGGO...',
  '......OGGGEGGGGGGGO.',
  '......OGGGGGGGGGGGGO',
  '......OGGGTTTTTTTOO.',
  '.....OGGGGGGGGGGO...',
  '....OGGGGLLLLGGO....',
  '..OOGGGGGLLLLGGCOO..',
  'OOGGGGGGGLLLGG.OCOO.',
  'ODD.OGGGGGGGGO..OO..',
  'OO...OGG..OGGO......',
  '....OGGO..OGGO......',
  '...OCCO....OCCO.....',
  '...OOOO....OOOO.....',
  '....................'
];

const RAPTOR_2 = [
  '....................',
  '.........OOOOO......',
  '........OSSSSSO.....',
  '.......OSGGGGGGGO...',
  '......OGGGEGGGGGGGO.',
  '......OGGGGGGGGGGGGO',
  '......OGGGTTTTTTTOO.',
  '.....OGGGGGGGGGGO...',
  '....OGGGGLLLLGGO....',
  '..OOGGGGGLLLLGGCOO..',
  'OOGGGGGGGLLLGG.OCOO.',
  '.ODDOGGGGGGGGO..OO..',
  '.....OGGGGOO........',
  '....OGGO.OGGO.......',
  '....OCCO.OCCO.......',
  '....OOOO.OOOO.......'
];

// ==========================================
// JEFE ERA 2: COLOSO DE RODAS (32x36 Estatua Gigante y Musculosa)
// ==========================================
const COLOSSUS_PALETTE = {
  O: '#0f172a', // Contorno oscuro
  S: '#fef08a', // Brillo dorado / rayos solares / relieve muscular
  G: '#f59e0b', // Bronce pulido
  B: '#b45309', // Bronce medio
  D: '#78350f', // Sombra profunda de músculos
  E: '#00f5d4', // Ojos energía crono
  C: '#38bdf8', // Venas de energía
  T: '#dc2626', // Toga griega carmesí
  R: '#991b1b', // Pliegues sombra toga
  F: '#f97316', // Llama antorcha
  Y: '#fef9c3'  // Núcleo llama
};

const COLOSSUS_1 = [
  '...OOOO.........................',
  '..OYYYYO.......OO...OO...OO.....',
  '.OYYYYYYO.....OSSO..OO..OSSO....',
  '.OFFYYYYO....O.OOGGGGGGGGOO.O...',
  '..OFFFFO....OSSOOGSSSSSSGOOSSO..',
  '...OOOO......OOOGBBBBBBBBGOOO...',
  '...OGGO......O.OGEEBBBBEEGO.O...',
  '..OGSSGO.......OGBBBBBBBBGO.....',
  '..OGBBGO.......OGBDDDDDDBGO.....',
  '..OGBBGO........OODDDDDDOO......',
  '.OOGBBGOO.....OOOGGBBBBGGGOOO...',
  'OGGGBBBGGO..OOGGGSSSSSSSSGGGOO..',
  'OGBBSSBBGGOOGGGBBSSSSSSSSBBGGGO.',
  '.OOBBBBBOOGGBBBBSSDDDDDDSSBBBBGO',
  '...OOBBBOOGBBBBDDDDDDDDDDDDBBBBO',
  '.....OOOO.OGBBSSDDDDDDDDSSBBBBGO',
  '..........OGBBDDDDDDDDDDDDBBBBO.',
  '..........OOBBSSDDDDDDDDSSBBGO..',
  '...........OOBBDDDDDDDDDDBBGO...',
  '...........OOGGGGGGGGGGGGGGO....',
  '..........OOTTTTTTTTTTTTTTTOO...',
  '.........OOTTTTRRRRRRRRTTTTOO...',
  '.........OTTTTRRRRRRRRRRTTTTO...',
  '........OOTTTTRRROOOOOORRRTTTOO.',
  '........OGGBBBRRO......ORRGBBBGO',
  '.......OGGBBBBBO........OBBBBBGO',
  '.......OGGDDDDGO........OGDDDDGO',
  '......OGGBBBBBO..........OBBBBBO',
  '......OGGBBBDDO..........ODDBBBO',
  '......OGGBBBDO............ODBBBO',
  '.......OGBBDO..............ODBBO',
  '.......OGGGGO.............OGGGGO',
  '......OSSSSSSO...........OSSSSSO',
  '.....OGGBBBBBGO.........OGGBBBBO',
  '....ODDDDDDDDDO.........ODDDDDDO',
  '....OOOOOOOOOOO.........OOOOOOOO'
];

const COLOSSUS_2 = [
  '..OOOO..........................',
  '.OYYYYO........OO...OO...OO.....',
  'OYYYYYYO......OSSO..OO..OSSO....',
  'OYYYYFFO.....O.OOGGGGGGGGOO.O...',
  '.OFFFFO.....OSSOOGSSSSSSGOOSSO..',
  '..OOOO.......OOOGBBBBBBBBGOOO...',
  '..OGGO.......O.OGEEBBBBEEGO.O...',
  '.OGSSGO........OGBBBBBBBBGO.....',
  '.OGBBGO........OGBDDDDDDBGO.....',
  '.OGBBGO.........OODDDDDDOO......',
  'OOGBBGOO......OOOGGBBBBGGGOOO...',
  'GGGBBBGGO...OOGGGSSSSSSSSGGGOO..',
  'GBBSSBBGGO.OGGGBBSSSSSSSSBBGGGO.',
  'OOBBBBBOO.GGBBBBSSDDDDDDSSBBBBGO',
  '..OOBBBOO.GBBBBDDDDDDDDDDDDBBBBO',
  '....OOOO..OGBBSSDDDDDDDDSSBBBBGO',
  '..........OGBBDDDDDDDDDDDDBBBBO.',
  '..........OOBBSSDDDDDDDDSSBBGO..',
  '...........OOBBDDDDDDDDDDBBGO...',
  '...........OOGGGGGGGGGGGGGGO....',
  '..........OOTTTTTTTTTTTTTTTOO...',
  '.........OOTTTTRRRRRRRRTTTTOO...',
  '.........OTTTTRRRRRRRRRRTTTTO...',
  '........OOTTTTRRROOOOOORRRTTTOO.',
  '........OGGBBBRRO......ORRGBBBGO',
  '.......OGGBBBBBO........OBBBBBGO',
  '.......OGGDDDDGO........OGDDDDGO',
  '.......OGGBBBBO..........OBBBBBO',
  '.......OGGBBDDO..........ODDBBBO',
  '.......OGGBBDO............ODBBBO',
  '........OGBDO..............ODBBO',
  '........OGGGO.............OGGGGO',
  '.......OSSSSSO...........OSSSSSO',
  '......OGGBBBBGO.........OGGBBBBO',
  '.....ODDDDDDDDO.........ODDDDDDO',
  '.....OOOOOOOOOO.........OOOOOOOO'
];

// ==========================================
// VARIANTES DE ENEMIGOS COMUNES (16x16)
// ==========================================
const STALKER_PALETTE = { O: '#0f172a', P: '#7e22ce', L: '#c084fc', E: '#facc15', C: '#38bdf8' };
const STALKER_1 = [
  '....OOOOOOOO....',
  '...OPPLLLLPP0...',
  '..OPPLPEEPPPPO..',
  '..OPPPPPPPPPPO..',
  '...OPPPPPPPPO...',
  '..OPPOPPPPOPPO..',
  '.OPPO.OPPPO.OPPO',
  'OOOO..OPPPO..OOO',
  '.....OPPPPPO....',
  '....OPPO.OPPO...',
  '...OCCO...OCCO..',
  '...OOOO...OOOO..',
  '................',
  '................',
  '................',
  '................'
];
const STALKER_2 = [
  '................',
  '....OOOOOOOO....',
  '...OPPLLLLPP0...',
  '..OPPLPEEPPPPO..',
  '..OPPPPPPPPPPO..',
  '...OPPPPPPPPO...',
  '..OPPOPPPPOPPO..',
  '.OPPO.OPPPO.OPPO',
  '......OPPPO.....',
  '.....OPPOOPPO...',
  '....OCCO..OCCO..',
  '....OOOO..OOOO..',
  '................',
  '................',
  '................',
  '................'
];

const HOPPER_PALETTE = { O: '#0f172a', G: '#0d9488', L: '#2dd4bf', F: '#f97316', E: '#fef08a' };
const HOPPER_1 = [
  '................',
  '...OOOO..OOOO...',
  '..OGEEG..GEEGO..',
  '..OGGGGGGGGGGO..',
  '.OGGLLLLLLLLGGO.',
  '.OGGFFFFFFFFGGO.',
  'OGGG.OGGGGO.GGGO',
  'OGGO.OGGGGO.OGGO',
  'OOOO........OOOO',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const HOPPER_2 = [
  '...OOOO..OOOO...',
  '..OGEEG..GEEGO..',
  '..OGGGGGGGGGGO..',
  '.OGGLLLLLLLLGGO.',
  '.OGGFFFFFFFFGGO.',
  '..OOGGGGGGGGOO..',
  '...OGGO..OGGO...',
  '..OGGO....OGGO..',
  '.OGGO......OGGO.',
  '.OOOO......OOOO.',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const SCARAB_PALETTE = { O: '#0f172a', G: '#eab308', B: '#1d4ed8', L: '#60a5fa', D: '#713f12' };
const SCARAB_1 = [
  '....OOO..OOO....',
  '...ODDDOODDDO...',
  '....OGGGGGGO....',
  '..OOGBBBBBBGOO..',
  '.ODGGBLLLLBGGDO.',
  'OODGGBBBBBBGGDOO',
  '.ODGGBLLLLBGGDO.',
  '.OOD.OGGGGO.DOO.',
  '.....OGGOOGGO...',
  '....ODDDOODDDO..',
  '....OOOO.OOOOO..',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const SCARAB_2 = [
  '................',
  '...OOOO..OOOO...',
  '....OGGGGGGO....',
  '..OOGBBBBBBGOO..',
  'OODGGBLLLLBGGDOO',
  '.ODGGBBBBBBGGDO.',
  'OODGGBLLLLBGGDOO',
  '....OGGGGGGO....',
  '....ODDOODDO....',
  '....OOOOOOOO....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const CUSTODIAN_PALETTE = { O: '#0f172a', R: '#991b1b', L: '#ef4444', G: '#fbbf24', E: '#00f5d4' };
const CUSTODIAN_1 = [
  '....OOOOOOOO....',
  '...OGGGGGGGGO...',
  '...OGGEGGEGGO...',
  '...OGGGGGGGGO...',
  '..ORRRRRRRRRRO..',
  '.ORRLLLLLLLLRRO.',
  '.ORRRRRRRRRRRRO.',
  '..ORROORRRROORO.',
  '...ORRRRRRRRO...',
  '....ORRRRRRO....',
  '.....ORRRRO.....',
  '......ORRO......',
  '.......OO.......',
  '................',
  '................',
  '................'
];
const CUSTODIAN_2 = [
  '................',
  '....OOOOOOOO....',
  '...OGGGGGGGGO...',
  '...OGGEGGEGGO...',
  '...OGGGGGGGGO...',
  '..ORRRRRRRRRRO..',
  '.ORRLLLLLLLLRRO.',
  '.ORRRRRRRRRRRRO.',
  '...ORRRRRRRRO...',
  '....ORRRRRRO....',
  '.....ORRRRO.....',
  '....ORROORRO....',
  '....OOO..OOO....',
  '................',
  '................',
  '................'
];

// ==========================================
// ERA 3: GLADIADORES Y JEFES DEL COLISEO
// ==========================================
const KNIGHT_RED_PALETTE = { O: '#0f172a', H: '#94a3b8', S: '#f8fafc', R: '#dc2626', D: '#7f1d1d', E: '#1e293b', L: '#d97706' };
const KNIGHT_BLUE_PALETTE = { O: '#0f172a', H: '#94a3b8', S: '#f8fafc', R: '#2563eb', D: '#1e3a8a', E: '#1e293b', L: '#d97706' };

const KNIGHT_1 = [
  '.....OOOOOO.....',
  '....ORRRRRRO....',
  '...OHSSSSSSHO...',
  '...OHHEEEHHHO...',
  '....OHHHHHHO....',
  '..OORRRRRRRROO..',
  '.ODRRRRRRRRRRDO.',
  '.ODROLLLLLLORDO.',
  '.OLLO.RRRR.OLLO.',
  '......RRRR......',
  '....ODDDOODDDO..',
  '...OHHHO..OHHHO.',
  '...OOOOO..OOOOO.',
  '................',
  '................',
  '................'
];

const KNIGHT_2 = [
  '................',
  '.....OOOOOO.....',
  '....ORRRRRRO....',
  '...OHSSSSSSHO...',
  '...OHHEEEHHHO...',
  '....OHHHHHHO....',
  '..OORRRRRRRROO..',
  '.ODRRRRRRRRRRDO.',
  '.ODROLLLLLLORDO.',
  '......RRRR......',
  '....ODDDOODDDO..',
  '....OHHO..OHHO..',
  '....OOOO..OOOO..',
  '................',
  '................',
  '................'
];

// JEFE 1 ERA 3: VERDUGO DE LA MAZA (18x18)
const MACE_BOSS_PALETTE = { O: '#0f172a', H: '#475569', S: '#cbd5e1', G: '#f59e0b', E: '#ef4444', L: '#92400e', B: '#1e293b' };
const MACE_BOSS_1 = [
  '.....OOOOOOOO.....',
  '....OHGGGGGGHO....',
  '...OHGSSSSSSGHO...',
  '...OHHEEEEEEHHO...',
  '....OHHHHHHHHO....',
  '.OOSSSSSSSSSSSSOO.',
  'OBSSSSSSSSSSSSSSBO',
  'OBSSO.GGGGGG.OSSBO',
  'OLLLO.BBBBBB.OLLLO',
  '......BBBBBB......',
  '....OSSSSOSSSSO...',
  '...OHHHHO.OHHHHO..',
  '..OLLLLLO.OLLLLLO.',
  '..OOOOOOO.OOOOOOO.',
  '..................',
  '..................',
  '..................',
  '..................'
];
const MACE_BOSS_2 = [
  '..................',
  '.....OOOOOOOO.....',
  '....OHGGGGGGHO....',
  '...OHGSSSSSSGHO...',
  '...OHHEEEEEEHHO...',
  '....OHHHHHHHHO....',
  '.OOSSSSSSSSSSSSOO.',
  'OBSSSSSSSSSSSSSSBO',
  '.OSSO.GGGGGG.OSSO.',
  '.OLLO.BBBBBB.OLLO.',
  '......BBBBBB......',
  '.....OSSO.OSSO....',
  '....OHHHO.OHHHO...',
  '....OOOOO.OOOOO...',
  '..................',
  '..................',
  '..................',
  '..................'
];

// JEFE 2A ERA 3: ARQUERA (16x16)
const ARCHER_PALETTE = { O: '#0f172a', H: '#facc15', S: '#fef08a', F: '#fed7aa', G: '#15803d', L: '#4ade80', E: '#0284c7', B: '#78350f' };
const ARCHER_1 = [
  '....OOOOOOOO....',
  '...OHSSSSSSHO...',
  '..OHHFFFFFFHHO..',
  '..OHHFEFFEHHHO..',
  '..OHHFFFFFFHHO..',
  '.OHHOOGGGGOOHHO.',
  '.OH.OGLLLLGO.HO.',
  '.OO.OGGGGGGO.OO.',
  '....OGGGGGGO....',
  '....OGGOOGGO....',
  '...OBBO..OBBO...',
  '...OOOO..OOOO...',
  '................',
  '................',
  '................',
  '................'
];
const ARCHER_2 = [
  '................',
  '....OOOOOOOO....',
  '...OHSSSSSSHO...',
  '..OHHFFFFFFHHO..',
  '..OHHFEFFEHHHO..',
  '..OHHFFFFFFHHO..',
  '.OHHOOGGGGOOHHO.',
  'OHH.OGLLLLGO.HHO',
  '....OGGGGGGO....',
  '.....OGGOOG.....',
  '....OBBO.OBBO...',
  '....OOOO.OOOO...',
  '................',
  '................',
  '................',
  '................'
];

// JEFE 2B ERA 3: LANCERA (16x16)
const LANCER_PALETTE = { O: '#0f172a', H: '#cbd5e1', S: '#f8fafc', F: '#fed7aa', R: '#be123c', L: '#fb7185', E: '#eab308', B: '#334155' };
const LANCER_1 = [
  '....OOOOOOOO....',
  '...OHSSSSSSHO...',
  '..OHHFFFFFFHHO..',
  '..OHHFEFFEHHHO..',
  '..OHHFFFFFFHHO..',
  '.OHHOORRRROOHHO.',
  '.OH.ORLLLLRO.HO.',
  '.OO.ORRRRRRO.OO.',
  '....ORRRRRRO....',
  '....ORROORRO....',
  '...OBBO..OBBO...',
  '...OOOO..OOOO...',
  '................',
  '................',
  '................',
  '................'
];
const LANCER_2 = [
  '................',
  '....OOOOOOOO....',
  '...OHSSSSSSHO...',
  '..OHHFFFFFFHHO..',
  '..OHHFEFFEHHHO..',
  '..OHHFFFFFFHHO..',
  '.OHHOORRRROOHHO.',
  'OHH.ORLLLLRO.HHO',
  '....ORRRRRRO....',
  '.....ORROOR.....',
  '....OBBO.OBBO...',
  '....OOOO.OOOO...',
  '................',
  '................',
  '................',
  '................'
];

// CAMPEÓN DEL COLISEO - FASE 1 (20x18 Armadura pesada y capa carmesí)
const GREATSWORD_PALETTE = { O: '#0f172a', A: '#1e293b', S: '#94a3b8', G: '#f97316', E: '#ef4444', M: '#f8fafc', C: '#991b1b' };
const GREATSWORD_1 = [
  '......OOOOOOOO......',
  '.....OGGGGGGGGO.....',
  '....OAAAAAAAAAO.....',
  '...OAAEEAAEEAAAO....',
  '.OO.OAAAAAAAAAO.OO..',
  'OMMOOAAAAAAAAAOOMMO.',
  'OCCASSSSSSSSSSSACCO.',
  'OCCASGGGGGGGGGGSACCO',
  'OCCO.AAAAAAAAAA.OCCO',
  'OCO..AAAAGGGAAA..OCO',
  'OO...OAAAOOAAAO...OO',
  '....OSSSSOOSSSSO....',
  '...OAAAAO..OAAAAO...',
  '...OOOOOO..OOOOOO...',
  '....................',
  '....................',
  '....................',
  '....................'
];
const GREATSWORD_2 = [
  '....................',
  '......OOOOOOOO......',
  '.....OGGGGGGGGO.....',
  '....OAAAAAAAAAO.....',
  '...OAAEEAAEEAAAO....',
  '.OO.OAAAAAAAAAO.OO..',
  'OMMOOAAAAAAAAAOOMMO.',
  'OCCASSSSSSSSSSSACCO.',
  'OCCASGGGGGGGGGGSACCO',
  'OCCO.AAAAAAAAAA.OCCO',
  'OO...AAAAGGGAAA...OO',
  '.....OAAO..OAAO.....',
  '....OSSSO..OSSSO....',
  '....OAAAO..OAAAO....',
  '....OOOOO..OOOOO....',
  '....................',
  '....................',
  '....................'
];

// CAMPEÓN DEL COLISEO - FASES 2 Y 3 (20x18 Sin armadura)
const CHAMPION_BARE_PALETTE = { O: '#0f172a', H: '#1e293b', F: '#fed7aa', D: '#fdba74', S: '#f59e0b', R: '#dc2626', E: '#ef4444', B: '#475569' };
const CHAMPION_BARE_1 = [
  '......OOOOOOOO......',
  '.....OHHHHHHHHO.....',
  '....OHFFFFFFFFHO....',
  '....ORFEEEEEEFRO....',
  '.....OFFFFFFFFO.....',
  '...OOFFFFFFFFFFOO...',
  '..OSFFFFDDDDFFFFSO..',
  '..OSO.FFFFFFFF.OSO..',
  '....OORRRRRRRROO....',
  '....ORRRRRRRRRRO....',
  '....OFFFOOOOFFFO....',
  '...OBBBBO..OBBBBO...',
  '..OBBBBBO..OBBBBBO..',
  '..OOOOOOO..OOOOOOO..',
  '....................',
  '....................',
  '....................',
  '....................'
];
const CHAMPION_BARE_2 = [
  '....................',
  '......OOOOOOOO......',
  '.....OHHHHHHHHO.....',
  '....OHFFFFFFFFHO....',
  '....ORFEEEEEEFRO....',
  '.....OFFFFFFFFO.....',
  '...OOFFFFFFFFFFOO...',
  '.OSSO.FFFFFFFF.OSSO.',
  '....OORRRRRRRROO....',
  '....ORRRRRRRRRRO....',
  '.....OFFO..OFFO.....',
  '....OBBBO..OBBBO....',
  '....OOOOO..OOOOO....',
  '....................',
  '....................',
  '....................',
  '....................',
  '....................'
];

// CABALLOS DEL CARRO DE GUERRA (18x16)
const HORSE_PALETTE = { O: '#0f172a', W: '#f8fafc', G: '#cbd5e1', M: '#eab308', H: '#334155', R: '#dc2626' };
const HORSE_1 = [
  '...........OOOO...',
  '..........OMMMMO..',
  '.........OMWWWWM0.',
  '..OOOOOOOMWWWWWWMO',
  '.OGGGGGGGWWWWWWOO.',
  'OGWWWWWWWRRWWWW...',
  'OGWWWWWWWWWWWWWO..',
  '.OWWOOOWWOOOWWO...',
  'OHHO..OHHO..OHHO..',
  'OOOO..OOOO..OOOO..',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];
const HORSE_2 = [
  '..................',
  '...........OOOO...',
  '..........OMMMMO..',
  '.........OMWWWWM0.',
  '..OOOOOOOMWWWWWWMO',
  '.OGGGGGGGWWWWWWOO.',
  'OGWWWWWWWRRWWWW...',
  'OGWWWWWWWWWWWWWO..',
  '..OWWOOOWWOOOWWO..',
  '...OHHO.OHHO.OHHO.',
  '...OOOO.OOOO.OOOO.',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];

// ==========================================
// ERA 1 CLÍMAX: ESTAMPIDA DE HERBÍVOROS (18x16) Y T-REX GIGANTE (28x20)
// ==========================================
const TRICERATOPS_PALETTE = { O: '#0f172a', B: '#15803d', L: '#4ade80', F: '#eab308', H: '#ffffff', E: '#1e293b' };
const TRICERATOPS_1 = [
  '........OOOO......',
  '.......OFFFOOOO...',
  '......OFFFFBBBHO..',
  '....OOBBBBBBEBHHO.',
  '..OOBBBBLLLLBBBBHH',
  '.OBBBBBLLLLLLBBBBO',
  'OBBBBBBBBBBBBBBOO.',
  '.OBBOOBBOOBBOOBBO.',
  'OHHO.OHHO.OHHO.OHH',
  'OOOO.OOOO.OOOO.OOO',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];
const TRICERATOPS_2 = [
  '..................',
  '........OOOO......',
  '.......OFFFOOOO...',
  '......OFFFFBBBHO..',
  '....OOBBBBBBEBHHO.',
  '..OOBBBBLLLLBBBBHH',
  '.OBBBBBLLLLLLBBBBO',
  'OBBBBBBBBBBBBBBOO.',
  '..OBBOOBBOOBBOOBBO',
  '...OHHO.OHHO.OHHO.',
  '...OOOO.OOOO.OOOO.',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];

const STEGOSAURUS_PALETTE = { O: '#0f172a', B: '#0369a1', L: '#38bdf8', P: '#f97316', E: '#facc15' };
const STEGOSAURUS_1 = [
  '.....OOOO..OOOO...',
  '....OPPPPOOPPPPO..',
  '...OOBBBBBBBBBBOO.',
  '..OBBBBLLLLLLLLBBO',
  '.OBBBBLLLLLLLLBBEO',
  'OBBBBBBBBBBBBBBBBO',
  '.OBBOOBBOOBBOOBBO.',
  'OBBO.OBBO.OBBO.OBB',
  'OOOO.OOOO.OOOO.OOO',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];
const STEGOSAURUS_2 = [
  '..................',
  '.....OOOO..OOOO...',
  '....OPPPPOOPPPPO..',
  '...OOBBBBBBBBBBOO.',
  '..OBBBBLLLLLLLLBBO',
  '.OBBBBLLLLLLLLBBEO',
  'OBBBBBBBBBBBBBBBBO',
  '..OBBOOBBOOBBOOBBO',
  '...OBBO.OBBO.OBBO.',
  '...OOOO.OOOO.OOOO.',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];

const BRONTO_PALETTE = { O: '#0f172a', B: '#7e22ce', L: '#c084fc', E: '#fef08a' };
const BRONTO_1 = [
  '...........OOOOO..',
  '..........OBBBEBO.',
  '..........OBBBBBO.',
  '.........OBBBBBO..',
  '....OOOOOBBBBBO...',
  '..OOBBBBLLLLBBBO..',
  '.OBBBBBLLLLLLBBBO.',
  'OBBBBBBBBBBBBBBO..',
  '.OBBOOBBOOBBO.....',
  'OBBO.OBBO.OBBO....',
  'OOOO.OOOO.OOOO....',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];
const BRONTO_2 = [
  '..................',
  '...........OOOOO..',
  '..........OBBBEBO.',
  '..........OBBBBBO.',
  '.........OBBBBBO..',
  '....OOOOOBBBBBO...',
  '..OOBBBBLLLLBBBO..',
  '.OBBBBBLLLLLLBBBO.',
  'OBBBBBBBBBBBBBBO..',
  '..OBBOOBBOOBBO....',
  '...OBBO.OBBO.OBBO.',
  '...OOOO.OOOO.OOOO.',
  '..................',
  '..................',
  '..................',
  '..................'
];

// ==========================================
// JEFE FINAL ERA 1: TIRANOSAURIO REX COLOSAL MUTADO (5 POSES DE CUERPO COMPLETO)
// ==========================================
const TREX_POSES = {
  idle: { ready: false, img: null, w: 0, h: 0 },
  charge: { ready: false, img: null, w: 0, h: 0 },
  fire: { ready: false, img: null, w: 0, h: 0 },
  tail: { ready: false, img: null, w: 0, h: 0 },
  stunned: { ready: false, img: null, w: 0, h: 0 }
};

(function loadIndividualTrexPoses() {
  const files = {
    idle: 'assest/sprites/t-rex.webp',
    charge: 'assest/sprites/t-rex-charge.webp',
    fire: 'assest/sprites/t-rex-fire.webp',
    tail: 'assest/sprites/t-rex-tail.webp',
    stunned: 'assest/sprites/t-rex-stunned.webp'
  };

  Object.keys(files).forEach((key) => {
    const img = new Image();
    img.onload = function () {
      TREX_POSES[key].img = img;
      TREX_POSES[key].w = img.naturalWidth || img.width;
      TREX_POSES[key].h = img.naturalHeight || img.height;
      TREX_POSES[key].ready = true;
    };
    img.src = files[key];
  });
})();

// ==========================================
// ERA 4: DIMENSIÓN DE ANOMALÍAS (ENEMIGOS Y JEFE FINAL)
// ==========================================

// ESPECTRO DE FALLA (16x16)
const WRAITH_PALETTE = { O: '#0f172a', P: '#9333ea', L: '#e879f9', C: '#00f5d4', E: '#fef08a' };
const WRAITH_1 = [
  '.....OOOOOO.....',
  '....OPPPPPPO....',
  '...OPPLLLLPPO...',
  '..OPLCEEEECPLO..',
  '..OPPPPPPPPPPO..',
  '.OOPPCCCCCCPPOO.',
  'OCCPPPPPPPPPPCCO',
  'O.OPPPPPPPPPPO.O',
  '..OPPPPOOPPPPO..',
  '...OPPOO.OOPO...',
  '....OPPO..OO....',
  '.....OPO........',
  '......OO........',
  '................',
  '................',
  '................'
];
const WRAITH_2 = [
  '................',
  '.....OOOOOO.....',
  '....OPPPPPPO....',
  '...OPPLLLLPPO...',
  '..OPLCEEEECPLO..',
  '..OPPPPPPPPPPO..',
  '.OOPPCCCCCCPPOO.',
  'OCCPPPPPPPPPPCCO',
  '..OPPPPPPPPPPO..',
  '...OPPOO.OOPO...',
  '.....OO..OPPO...',
  '.........OPO....',
  '..........OO....',
  '................',
  '................',
  '................'
];

// GÓLEM DE ANOMALÍA (18x18)
const VOID_GOLEM_PALETTE = { O: '#0f172a', V: '#312e81', L: '#6366f1', C: '#00f5d4', M: '#ec4899' };
const VOID_GOLEM_1 = [
  '....OOOOOOOOOO....',
  '...OVLLLLLLLLVO...',
  '..OVVCCCCCCCCVVO..',
  '..OVCEEVVVVEECVO..',
  '..OVVVVVVVVVVVVO..',
  '.OOVVMMMMMMMMVVO..',
  'OVVVVMMCCCCMMVVVVO',
  'OVLVVMMCCCCMMVVVLO',
  'OVLO.VVVVVVVV.OLVO',
  'OOO..VVVVOOVVV.OOO',
  '....OVVVVOOVVVO...',
  '...OLLLLLOOLLLL0..',
  '...OOOOOOO.OOOOO..',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];
const VOID_GOLEM_2 = [
  '..................',
  '....OOOOOOOOOO....',
  '...OVLLLLLLLLVO...',
  '..OVVCCCCCCCCVVO..',
  '..OVCEEVVVVEECVO..',
  '..OVVVVVVVVVVVVO..',
  '.OOVVMMMMMMMMVVO..',
  'OVVVVMMCCCCMMVVVVO',
  '.OVVVMMCCCCMMVVVO.',
  '..OO.VVVVVVVV.OO..',
  '....OVVVVOOVVVO...',
  '....OLLLLOOLLLO...',
  '....OOOOO.OOOOO...',
  '..................',
  '..................',
  '..................',
  '..................',
  '..................'
];

// JEFE FINAL ERA 4: ARQUITECTO DE LA ANOMALÍA (24x24)
const ARCHITECT_PALETTE = {
  O: '#0f172a',
  D: '#1e1b4b',
  P: '#7e22ce',
  L: '#c084fc',
  C: '#00f5d4',
  M: '#f43f5e',
  W: '#ffffff'
};

const ARCHITECT_1 = [
  '.......OO..OO..OO.......',
  '......OCCO.OO.OCCO......',
  '.....O.OODDDDDDOO.O.....',
  '....OCCOODCCCCDOOCCO....',
  '.....OOODWWWWWWDOOO.....',
  '......OODCMMMMCDOO......',
  '.....OOODDDDDDDDOOO.....',
  '...OOPPPCCCCCCCCPPPOO...',
  '..OPPLLLCCCCCCCCLLLPPO..',
  '.OPLLPPPMMMMMMMMPPPLLPO.',
  'OCCLPPOOPPPPPPPPOOPPLCCO',
  'OCCOO..OPPPCCPPPO..OOCCO',
  'OO.....OPPPCCPPPO.....OO',
  '......OOPPPPPPPPOO......',
  '.....OPPPPPOOPPPPPO.....',
  '....OPPPPO....OPPPPO....',
  '....ODDDDO....ODDDDO....',
  '...OCCOO........OOCCO...',
  '...OOOO..........OOOO...',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];

const ARCHITECT_2 = [
  '........................',
  '.......OO..OO..OO.......',
  '......OCCO.OO.OCCO......',
  '.....O.OODDDDDDOO.O.....',
  '....OCCOODCCCCDOOCCO....',
  '.....OOODWWWWWWDOOO.....',
  '......OODCMMMMCDOO......',
  '.....OOODDDDDDDDOOO.....',
  '...OOPPPCCCCCCCCPPPOO...',
  '..OPPLLLCCCCCCCCLLLPPO..',
  '.OPLLPPPMMMMMMMMPPPLLPO.',
  'OCCLPPOOPPPPPPPPOOPPLCCO',
  '.OO....OPPPCCPPPO....OO.',
  '......OOPPPPPPPPOO......',
  '.....OPPPPPOOPPPPPO.....',
  '.....OPPPO....OPPPO.....',
  '.....ODDDO....ODDDO.....',
  '....OCCOO......OOCCO....',
  '....OOOO........OOOO....',
  '........................',
  '........................',
  '........................',
  '........................',
  '........................'
];
function drawPixelSprite(ctx, grid, palette, x, y, pixelSize = 2, flipX = false) {
  for (let r = 0; r < grid.length; r++) {
    const row = grid[r];
    for (let c = 0; c < row.length; c++) {
      const char = row[c];
      if (char === '.' || !palette[char]) continue;
      ctx.fillStyle = palette[char];
      const drawCol = flipX ? (row.length - 1 - c) : c;
      ctx.fillRect(Math.floor(x + drawCol * pixelSize), Math.floor(y + r * pixelSize), pixelSize, pixelSize);
    }
  }
}

// HÉROE (Chaqueta Roja)
const HERO_PALETTE = {
  H: '#1e293b', S: '#fcd34d', E: '#0f172a',
  R: '#e63946', D: '#9b1c26', B: '#1d4ed8', W: '#f8fafc'
};

const HERO_DOWN_1 = [
  '...HHHHHH...','..HHHHHHHH..','..HSSSSSSH..','..HSESSESH..',
  '...SSSSSS...','..DRRRRRRD..','.DRRRRRRRRD.','.SRRRRRRRRS.',
  '..DRRRRRRD..','...BB..BB...','...BB..BB...','..WW....WW..'
];
const HERO_DOWN_2 = [
  '...HHHHHH...','..HHHHHHHH..','..HSSSSSSH..','..HSESSESH..',
  '...SSSSSS...','..DRRRRRRD..','.DRRRRRRRRD.','.SRRRRRRRRS.',
  '..DRRRRRRD..','...BB..BB...','..WW....BB..','........WW..'
];
const HERO_UP_1 = [
  '...HHHHHH...','..HHHHHHHH..','..HHHHHHHH..','..HHHHHHHH..',
  '...HHHHHH...','..DRRRRRRD..','.DRRRRRRRRD.','.DRRRRRRRRD.',
  '..DRRRRRRD..','...BB..BB...','...BB..BB...','..WW....WW..'
];
const HERO_UP_2 = [
  '...HHHHHH...','..HHHHHHHH..','..HHHHHHHH..','..HHHHHHHH..',
  '...HHHHHH...','..DRRRRRRD..','.DRRRRRRRRD.','.DRRRRRRRRD.',
  '..DRRRRRRD..','...BB..BB...','..WW....BB..','........WW..'
];
const HERO_SIDE_1 = [
  '...HHHHHH...','..HHHHHHHH..','..HHHSSSS...','..HHHSSES...',
  '...HSSSSS...','...DRRRRD...','..DRRRRRRD..','..DRRRSRRD..',
  '...DRRRRD...','...BBBBBB...','...BB..BB...','...WW..WW...'
];
const HERO_SIDE_2 = [
  '...HHHHHH...','..HHHHHHHH..','..HHHSSSS...','..HHHSSES...',
  '...HSSSSS...','...DRRRRD...','..DRRRRRRD..','..DRRRSRRD..',
  '...DRRRRD...','..BB....BB..','.WW......BB.','.........WW.'
];

// ENEMIGO ERA 1: BESTIA PREHISTÓRICA
const BEAST_PALETTE = {
  D: '#451a03', M: '#78350f', L: '#92400e',
  T: '#fef3c7', Y: '#facc15', N: '#1c1917'
};
const BEAST_1 = [
  '..T......T..','.TDMMMMMMDT.','.DMMMMMMMMD.','DMLLMMMMLLMD',
  'DMMYMMMMYMMD','DMMMMMMMMMMD','DDMMNNNNMMDD','.DMMMMMMMMD.',
  '.DDMMMMMMDD.','..DD....DD..','..NN....NN..','............'
];
const BEAST_2 = [
  '..T......T..','.TDMMMMMMDT.','.DMMMMMMMMD.','DMLLMMMMLLMD',
  'DMMYMMMMYMMD','DMMMMMMMMMMD','DDMMNNNNMMDD','.DMMMMMMMMD.',
  '.DDMMMMMMDD.','.DD......DD.','.NN......NN.','............'
];

// ENEMIGO ERA 2: GUARDIÁN DEL TEMPLO (Espectro de arena y bronce)
const GUARDIAN_PALETTE = {
  G: '#d97706', // Casco dorado
  B: '#92400e', // Armadura bronce
  C: '#0f172a', // Vacío oscuro
  E: '#38bdf8', // Ojos brillantes cyan
  S: '#fde68a'  // Detalles claros
};
const GUARDIAN_1 = [
  '...GGGGGG...','..GSSSSSSG..','..GCCCCCCCG.','..GCECCECG..',
  '...CCCCCC...','..BBBBBBBB..','.BBBBSSBBBB.','.B.BBBBBB.B.',
  '...BBBBBB...','...BB..BB...','..GG....GG..','............'
];
const GUARDIAN_2 = [
  '...GGGGGG...','..GSSSSSSG..','..GCCCCCCCG.','..GCECCECG..',
  '...CCCCCC...','..BBBBBBBB..','.BBBBSSBBBB.','.B.BBBBBB.B.',
  '...BBBBBB...','..BB....BB..','.GG......GG.','............'
];


// JEFE ERA 1: VELOCIRRAPTOR ALFA (16x16 píxeles x 2 = 32x32)
const RAPTOR_PALETTE = {
  D: '#14532d', // Escamas verde oscuro
  G: '#15803d', // Escamas verde medio
  L: '#4ade80', // Panza / brillo
  S: '#f97316', // Rayas naranjas de depredador
  Y: '#fde047', // Ojo amarillo
  W: '#f8fafc', // Garras y dientes
  R: '#dc2626'  // Boca / furia
};

const RAPTOR_1 = [
  '........DDDDD...',
  '.......DGGSGGD..',
  '......DGGYGGGGD.',
  '......DGGGGGGWWD',
  '.......DGGGRRWW.',
  '......DGGGD.....',
  '....DDGGSGDD....',
  '..DDGGGGGGGGD...',
  '.DGGSGGGGGGWWD..',
  'DGGGGGGGGGGD.W..',
  'DGG..DLLLLD.....',
  '.....DGGGD......',
  '....DGG.DGG.....',
  '....DG...DG.....',
  '...WW....WW.....',
  '................'
];

const RAPTOR_2 = [
  '........DDDDD...',
  '.......DGGSGGD..',
  '......DGGYGGGGD.',
  '......DGGGGGGWWD',
  '.......DGGGRRWW.',
  '......DGGGD.....',
  '....DDGGSGDD....',
  '..DDGGGGGGGGD...',
  '.DGGSGGGGGGWWD..',
  'DGGGGGGGGGGD.W..',
  'DGG..DLLLLD.....',
  '.....DGGGD......',
  '...DGG...DGG....',
  '..DG.......DG...',
  '.WW........WW...',
  '................'
];
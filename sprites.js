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
        pixelSize,
        pixelSize
      );
    }
  }
}

// ==========================================
// PERSONAJE PRINCIPAL (VIAJERO DEL TIEMPO)
// ==========================================
const HERO_PALETTE = {
  H: '#000000',
  V: '#0f172a',
  S: '#fed7aa',
  J: '#3e2525',
  C: '#f50000',
  P: '#113361',
  B: '#cfeee8'
};

const HERO_DOWN_1 = [
  '....HHHH....',
  '...HHHHHH...',
  '..HVVVVVVH..',
  '..HSSSSSSH..',
  '...SSSSSS...',
  '..JJJCCJJJ..',
  '.SJJJCCJJJS.',
  '.S.JJCCJJ.S.',
  '...PPPPPP...',
  '...PP..PP...',
  '..BB....BB..',
  '............'
];

const HERO_DOWN_2 = [
  '....HHHH....',
  '...HHHHHH...',
  '..HVVVVVVH..',
  '..HSSSSSSH..',
  '...SSSSSS...',
  '..JJJCCJJJ..',
  '.SJJJCCJJJS.',
  '...JJJJJJ...',
  '...PPPPPP...',
  '....PP.PP...',
  '....BB.BB...',
  '............'
];

const HERO_UP_1 = [
  '....HHHH....',
  '...HHHHHH...',
  '..HHHHHHHH..',
  '..HHHHHHHH..',
  '...HHHHHH...',
  '..JJJJJJJJ..',
  '.SJJJCCJJJS.',
  '.S.JJJJJJ.S.',
  '...PPPPPP...',
  '...PP..PP...',
  '..BB....BB..',
  '............'
];

const HERO_UP_2 = [
  '....HHHH....',
  '...HHHHHH...',
  '..HHHHHHHH..',
  '..HHHHHHHH..',
  '...HHHHHH...',
  '..JJJJJJJJ..',
  '.SJJJCCJJJS.',
  '...JJJJJJ...',
  '...PPPPPP...',
  '....PP.PP...',
  '....BB.BB...',
  '............'
];

const HERO_SIDE_1 = [
  '....HHHH....',
  '...HHHHHH...',
  '...HHVVVV...',
  '...HSSSSS...',
  '....SSSS....',
  '...JJCCJJ...',
  '...JJCCJJS..',
  '...JJJJJJ...',
  '....PPPP....',
  '...PP..PP...',
  '..BB....BB..',
  '............'
];

const HERO_SIDE_2 = [
  '....HHHH....',
  '...HHHHHH...',
  '...HHVVVV...',
  '...HSSSSS...',
  '....SSSS....',
  '...JJCCJJ...',
  '...JJCCJJ...',
  '...JJJJJJ...',
  '....PPPP....',
  '....PPPP....',
  '....BBBB....',
  '............'
];

// ==========================================
// ENEMIGOS BASE (ERA 1 Y ERA 2)
// ==========================================
const BEAST_PALETTE = {
  H: '#fef3c7',
  B: '#7f1d1d',
  D: '#450a0a',
  E: '#facc15',
  T: '#ffffff'
};

const BEAST_1 = [
  '..HH....HH..',
  '.HHBBBBBBHH.',
  '.BBBBBBBBBB.',
  'BBBEBBBBBEBB',
  'BBBBBBBBBBBB',
  'BBTTBBBBTTBB',
  '.BBBBBBBBBB.',
  '.DBB.BB.BBD.',
  '..BB....BB..',
  '.DD......DD.',
  '............',
  '............'
];

const BEAST_2 = [
  '..HH....HH..',
  '.HHBBBBBBHH.',
  '.BBBBBBBBBB.',
  'BBBEBBBBBEBB',
  'BBBBBBBBBBBB',
  'BBTTBBBBTTBB',
  '.BBBBBBBBBB.',
  '..BB.BB.BB..',
  '...BB..BB...',
  '...DD..DD...',
  '............',
  '............'
];

const GUARDIAN_PALETTE = {
  G: '#d97706',
  B: '#92400e',
  E: '#ef4444',
  S: '#fde68a',
  D: '#451a03'
};

const GUARDIAN_1 = [
  '...GGGGGG...',
  '..GSSSSSSG..',
  '..GEEGGEEG..',
  '..GGGGGGGG..',
  '.BBGGGGGGGB.',
  'SBBGGGGGGGBS',
  'S.BGGGGGGGB.',
  '...BBBBBB...',
  '...BB..BB...',
  '..DD....DD..',
  '............',
  '............'
];

const GUARDIAN_2 = [
  '...GGGGGG...',
  '..GSSSSSSG..',
  '..GEEGGEEG..',
  '..GGGGGGGG..',
  '.BBGGGGGGGB.',
  '.BBGGGGGGGB.',
  '...GGGGGG...',
  '...BBBBBB...',
  '....BB.BB...',
  '....DD.DD...',
  '............',
  '............'
];

// ==========================================
// JEFE 1 ERA 1: VELOCIRRAPTOR ALFA (16x16 Detallado)
// ==========================================
const RAPTOR_PALETTE = {
  G: '#15803d',
  L: '#4ade80',
  E: '#ef4444',
  T: '#ffffff',
  C: '#facc15',
  D: '#14532d',
  S: '#f97316'
};

const RAPTOR_1 = [
  '........SSSS....',
  '.......SGGGGGG..',
  '......GGGEGGGGG.',
  '......GGGGGGGGGG',
  '......GGGTTTTTT.',
  '.....GGGGGGGG...',
  '....GGGGLLGGG...',
  '..GGGGGGLLLGGC..',
  'GGGGGGGGLLGG.C..',
  'DD..GGGGGGG.....',
  '.....GG..GG.....',
  '....GG....GG....',
  '...CC......CC...',
  '................',
  '................',
  '................'
];

const RAPTOR_2 = [
  '........SSSS....',
  '.......SGGGGGG..',
  '......GGGEGGGGG.',
  '......GGGGGGGGGG',
  '......GGGTTTTTT.',
  '.....GGGGGGGG...',
  '....GGGGLLGGG...',
  '..GGGGGGLLLGGC..',
  '.DGGGGGGLLGG.C..',
  '....GGGGGGG.....',
  '......GGGG......',
  '.....GG..GG.....',
  '.....CC..CC.....',
  '................',
  '................',
  '................'
];

// ==========================================
// JEFE 2 ERA 2: COLOSO DE BRONCE (16x16)
// ==========================================
const COLOSSUS_PALETTE = {
  G: '#d97706',
  B: '#92400e',
  D: '#451a03',
  S: '#fef08a',
  E: '#00f5d4',
  C: '#38bdf8'
};

const COLOSSUS_1 = [
  '....GGGGGGGG....',
  '...GSSSSSSSSG...',
  '..GGBBBBBBBBG...',
  '..GBBEEBBEEBBG..',
  '..GBBBBBBBBBBG..',
  '.DGGGGGGGGGGGGD.',
  'DDGBBBCCCCBBBGDD',
  'DDGBBCCCCCCBBGDD',
  'DDGGGGGGGGGGGGDD',
  'DD.BBBBBBBBBB.DD',
  'SS.BBBB..BBBB.SS',
  '...DDDD..DDDD...',
  '..GGGG....GGGG..',
  '..DDDD....DDDD..',
  '................',
  '................'
];

const COLOSSUS_2 = [
  '................',
  '....GGGGGGGG....',
  '...GSSSSSSSSG...',
  '..GGBBBBBBBBG...',
  '..GBBEEBBEEBBG..',
  '..GBBBBBBBBBBG..',
  '.DGGGGGGGGGGGGD.',
  'DDGBBBCCCCBBBGDD',
  'DDGBBCCCCCCBBGDD',
  'DDGGGGGGGGGGGGDD',
  'SS.BBBBBBBBBB.SS',
  '...DDDD..DDDD...',
  '...GGGG..GGGG...',
  '...DDDD..DDDD...',
  '................',
  '................'
];

// ==========================================
// VARIANTES DE ENEMIGOS COMUNES (ERA 1 Y ERA 2)
// ==========================================
const STALKER_PALETTE = { P: '#7e22ce', L: '#a855f7', E: '#facc15', C: '#1e1b4b' };
const STALKER_1 = [
  '................',
  '....PPPPPP......',
  '...PPLLLPPP.....',
  '..PPLPEEPPPP....',
  '..PPPPPPPPPP....',
  '...PPPPPPPP.....',
  '..PP.PPPP.PP....',
  '.PP..PPPP..PP...',
  '.....PPPP.......',
  '....PP..PP......',
  '...PP....PP.....',
  '..CC......CC....',
  '................',
  '................',
  '................',
  '................'
];
const STALKER_2 = [
  '................',
  '.....PPPPPP.....',
  '....PPLLLPPP....',
  '...PPLPEEPPPP...',
  '...PPPPPPPPPP...',
  '....PPPPPPPP....',
  '...PP.PPPP.PP...',
  '..PP..PPPP..PP..',
  '......PPPP......',
  '.....PP..PP.....',
  '....CC....CC....',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const HOPPER_PALETTE = { G: '#0d9488', L: '#2dd4bf', O: '#f97316', E: '#fef08a' };
const HOPPER_1 = [
  '................',
  '................',
  '....GG....GG....',
  '...GEEG..GEEG...',
  '...GGGGGGGGGG...',
  '..GGLLLLLLLLGG..',
  '..GGOOOOOOOOGG..',
  '.GGG.GGGGGG.GGG.',
  '.GG..GGGGGG..GG.',
  'GGG..........GGG',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const HOPPER_2 = [
  '....GG....GG....',
  '...GEEG..GEEG...',
  '...GGGGGGGGGG...',
  '..GGLLLLLLLLGG..',
  '..GGOOOOOOOOGG..',
  '...GGGGGGGGGG...',
  '....GG....GG....',
  '...GG......GG...',
  '..GG........GG..',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const SCARAB_PALETTE = { G: '#eab308', B: '#1d4ed8', L: '#60a5fa', D: '#713f12' };
const SCARAB_1 = [
  '................',
  '....DD....DD....',
  '.....GGGGGG.....',
  '...GGBBBBBBGG...',
  '..GGBLLLLLLBGG..',
  '.DDGBBBBBBBBGDD.',
  '..GGBLLLLLLBGG..',
  '.DD.GGGGGGGG.DD.',
  '.....GG..GG.....',
  '....DD....DD....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const SCARAB_2 = [
  '................',
  '...DD......DD...',
  '.....GGGGGG.....',
  '...GGBBBBBBGG...',
  '.DDGBLLLLLLBGDD.',
  '..GGBBBBBBBBGG..',
  '.DDGBLLLLLLBGDD.',
  '....GGGGGGGG....',
  '....DD....DD....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const CUSTODIAN_PALETTE = { R: '#991b1b', L: '#ef4444', G: '#fbbf24', E: '#38bdf8' };
const CUSTODIAN_1 = [
  '.....GGGGGG.....',
  '....GGEGGEGG....',
  '....GGGGGGGG....',
  '...RRRRRRRRRR...',
  '..RRLLLLLLLLRR..',
  '..RRRRRRRRRRRR..',
  '...RRRRRRRRRR...',
  '...RR.RRRR.RR...',
  '....RRRRRRRR....',
  '.....RRRRRR.....',
  '......RRRR......',
  '.......RR.......',
  '................',
  '................',
  '................',
  '................'
];
const CUSTODIAN_2 = [
  '.....GGGGGG.....',
  '....GGEGGEGG....',
  '....GGGGGGGG....',
  '...RRRRRRRRRR...',
  '..RRLLLLLLLLRR..',
  '..RRRRRRRRRRRR..',
  '...RRRRRRRRRR...',
  '....RRRRRRRR....',
  '.....RRRRRR.....',
  '......RRRR......',
  '.....RR..RR.....',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// ==========================================
// ERA 3: GLADIADORES Y JEFES DEL COLISEO
// ==========================================
const KNIGHT_RED_PALETTE = { H: '#94a3b8', S: '#e2e8f0', R: '#dc2626', D: '#7f1d1d', E: '#1e293b', L: '#78350f' };
const KNIGHT_BLUE_PALETTE = { H: '#94a3b8', S: '#e2e8f0', R: '#2563eb', D: '#1e3a8a', E: '#1e293b', L: '#78350f' };

const KNIGHT_1 = [
  '.....HHHHHH.....',
  '....HSSSSSSH....',
  '....HHEEEHHH....',
  '.....HHHHHH.....',
  '...RRRRRRRRRR...',
  '..DRRRRRRRRRRD..',
  '..DRR.RRRR.RRD..',
  '..LL..RRRR..LL..',
  '......RRRR......',
  '.....DD..DD.....',
  '....HH....HH....',
  '...LL......LL...',
  '................',
  '................',
  '................',
  '................'
];

const KNIGHT_2 = [
  '.....HHHHHH.....',
  '....HSSSSSSH....',
  '....HHEEEHHH....',
  '.....HHHHHH.....',
  '...RRRRRRRRRR...',
  '..DRRRRRRRRRRD..',
  '.DRR..RRRR..RRD.',
  '.LL...RRRR...LL.',
  '......RRRR......',
  '....DD....DD....',
  '...HH......HH...',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const MACE_BOSS_PALETTE = { H: '#475569', S: '#94a3b8', G: '#eab308', E: '#ef4444', L: '#78350f', B: '#1e293b' };
const MACE_BOSS_1 = [
  '.....HHHHHH.....',
  '....HGGGGGGH....',
  '....HHEEEHHH....',
  '.....HHHHHH.....',
  '..SSSSSSSSSSSS..',
  '.BSSSSSSSSSSSSB.',
  '.BSS.GGGGGG.SSB.',
  '.LL..BBBBBB..LL.',
  '.....BBBBBB.....',
  '....SS....SS....',
  '...HH......HH...',
  '..LL........LL..',
  '................',
  '................',
  '................',
  '................'
];
const MACE_BOSS_2 = [
  '.....HHHHHH.....',
  '....HGGGGGGH....',
  '....HHEEEHHH....',
  '.....HHHHHH.....',
  '..SSSSSSSSSSSS..',
  '.BSSSSSSSSSSSSB.',
  '..SS.GGGGGG.SS..',
  '..LL.BBBBBB.LL..',
  '.....BBBBBB.....',
  '.....SS..SS.....',
  '....HH....HH....',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const ARCHER_PALETTE = { H: '#facc15', S: '#fde047', F: '#fed7aa', G: '#15803d', L: '#22c55e', E: '#0284c7', B: '#78350f' };
const ARCHER_1 = [
  '.....HHHHHH.....',
  '....HFFFFFFH....',
  '...HHFEFFEHHH...',
  '...HHFFFFFFHH...',
  '..HH.GGGGGG.HH..',
  '..H.GLLLLLLG.H..',
  '....GGGGGGGG....',
  '.....GGGGGG.....',
  '....GG....GG....',
  '...BB......BB...',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const ARCHER_2 = [
  '.....HHHHHH.....',
  '....HFFFFFFH....',
  '...HHFEFFEHHH...',
  '...HHFFFFFFHH...',
  '..HH.GGGGGG.HH..',
  '.HH.GLLLLLLG.HH.',
  '....GGGGGGGG....',
  '.....GGGGGG.....',
  '.....GG..GG.....',
  '....BB....BB....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

const LANCER_PALETTE = { H: '#e2e8f0', S: '#f8fafc', F: '#fed7aa', R: '#be123c', L: '#fb7185', E: '#eab308', B: '#334155' };
const LANCER_1 = [
  '.....HHHHHH.....',
  '....HFFFFFFH....',
  '...HHFEFFEHHH...',
  '...HHFFFFFFHH...',
  '..HH.RRRRRR.HH..',
  '..H.RLLLLLLR.H..',
  '....RRRRRRRR....',
  '.....RRRRRR.....',
  '....RR....RR....',
  '...BB......BB...',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const LANCER_2 = [
  '.....HHHHHH.....',
  '....HFFFFFFH....',
  '...HHFEFFEHHH...',
  '...HHFFFFFFHH...',
  '..HH.RRRRRR.HH..',
  '.HH.RLLLLLLR.HH.',
  '....RRRRRRRR....',
  '.....RRRRRR.....',
  '.....RR..RR.....',
  '....BB....BB....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// CAMPEÓN DEL COLISEO - FASE 1 (Armadura pesada con capa y hombreras con púas)
const GREATSWORD_PALETTE = { A: '#0f172a', S: '#64748b', G: '#f97316', E: '#ef4444', M: '#e2e8f0', C: '#991b1b' };
const GREATSWORD_1 = [
  '.....GGGGGG.....',
  '....AAAAAAAA....',
  '...AAEEAAEEAA...',
  '.M..AAAAAAAA..M.',
  'MMAAAAAAAAAAAAMM',
  'CCASSSSSSSSSSACC',
  'CCASGGGGGGGGSACC',
  'CC.AAAAAAAAAA.CC',
  'C..AAAAGGGAAA..C',
  '....AAA..AAA....',
  '...SSS....SSS...',
  '..AAA......AAA..',
  '................',
  '................',
  '................',
  '................'
];
const GREATSWORD_2 = [
  '.....GGGGGG.....',
  '....AAAAAAAA....',
  '...AAEEAAEEAA...',
  '.M..AAAAAAAA..M.',
  'MMAAAAAAAAAAAAMM',
  'CCASSSSSSSSSSACC',
  'CCASGGGGGGGGSACC',
  'CC.AAAAAAAAAA.CC',
  '...AAAAGGGAAA...',
  '.....AA..AA.....',
  '....SSS..SSS....',
  '...AAA....AAA...',
  '................',
  '................',
  '................',
  '................'
];

// CAMPEÓN DEL COLISEO - FASES 2 Y 3 (Sin armadura, torso desnudo, cinta roja y grebas)
const CHAMPION_BARE_PALETTE = { H: '#1e293b', F: '#fed7aa', S: '#f59e0b', R: '#dc2626', E: '#ef4444', B: '#475569' };
const CHAMPION_BARE_1 = [
  '.....HHHHHH.....',
  '....HFFFFFFH....',
  '....RFEEEEFR....',
  '.....FFFFFF.....',
  '...FFFFFFFFFF...',
  '..SFFFFFFFFFFS..',
  '..S.FFFFFFFF.S..',
  '....RRRRRRRR....',
  '....RRRRRRRR....',
  '....FF....FF....',
  '...BB......BB...',
  '..BB........BB..',
  '................',
  '................',
  '................',
  '................'
];
const CHAMPION_BARE_2 = [
  '.....HHHHHH.....',
  '....HFFFFFFH....',
  '....RFEEEEFR....',
  '.....FFFFFF.....',
  '...FFFFFFFFFF...',
  '.S..FFFFFFFF..S.',
  '....FFFFFFFF....',
  '....RRRRRRRR....',
  '....RRRRRRRR....',
  '.....FF..FF.....',
  '....BB....BB....',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// CABALLOS DEL CARRO DE GUERRA (Era 3 Fase 2)
const HORSE_PALETTE = { W: '#f8fafc', G: '#cbd5e1', M: '#eab308', H: '#334155', R: '#dc2626' };
const HORSE_1 = [
  '..........MM....',
  '.........MWWM...',
  '........MWWWWM..',
  '..GGGGGGWWWWWW..',
  '.GWWWWWWWWWW....',
  'GWWWWWRRWWWW....',
  'GWWWWWWWWWWW....',
  '.WW..WW..WW.....',
  'HH..HH....HH....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const HORSE_2 = [
  '..........MM....',
  '.........MWWM...',
  '........MWWWWM..',
  '..GGGGGGWWWWWW..',
  '.GWWWWWWWWWW....',
  'GWWWWWRRWWWW....',
  'GWWWWWWWWWWW....',
  '..WW..WW..WW....',
  '...HH..HH..HH...',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// ==========================================
// ERA 1 CLÍMAX: ESTAMPIDA DE HERBÍVOROS Y T-REX GIGANTE
// ==========================================

// 1. TRICERATOPS (Con gola y 3 cuernos blancos)
const TRICERATOPS_PALETTE = { B: '#15803d', L: '#4ade80', F: '#ca8a04', H: '#ffffff', E: '#1e293b' };
const TRICERATOPS_1 = [
  '........FF......',
  '.......FFFHHH...',
  '......FFFFBBBH..',
  '....BBBBBBBBEBH.',
  '..BBBBLLLLBBBBHH',
  '.BBBBLLLLLLBBBB.',
  'BBBBBBBBBBBBBB..',
  '.BB..BB..BB..BB.',
  'HH..HH....HH..HH',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const TRICERATOPS_2 = [
  '........FF......',
  '.......FFFHHH...',
  '......FFFFBBBH..',
  '....BBBBBBBBEBH.',
  '..BBBBLLLLBBBBHH',
  '.BBBBLLLLLLBBBB.',
  'BBBBBBBBBBBBBB..',
  '..BB..BB..BB..BB',
  '...HH..HH..HH..H',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// 2. ESTEGOSAURIO (Con placas naranjas en el lomo)
const STEGOSAURUS_PALETTE = { B: '#0369a1', L: '#38bdf8', P: '#f97316', E: '#facc15' };
const STEGOSAURUS_1 = [
  '.....PP..PP.....',
  '....PPPPPPPP....',
  '...BBBBBBBBBB...',
  '..BBBBLLLLBBBB..',
  '.BBBBLLLLLLBBBE.',
  'BBBBBBBBBBBBBBBB',
  '.BB..BB..BB..BB.',
  'BB..BB....BB..BB',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const STEGOSAURUS_2 = [
  '.....PP..PP.....',
  '....PPPPPPPP....',
  '...BBBBBBBBBB...',
  '..BBBBLLLLBBBB..',
  '.BBBBLLLLLLBBBE.',
  'BBBBBBBBBBBBBBBB',
  '..BB..BB..BB..BB',
  '...BB..BB..BB..B',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// 3. BRONTOSAURIO (Cuello largo huyendo)
const BRONTO_PALETTE = { B: '#7e22ce', L: '#c084fc', E: '#fef08a' };
const BRONTO_1 = [
  '...........BBB..',
  '..........BBBEB.',
  '..........BBBB..',
  '.........BBBB...',
  '....BBBBBBBB....',
  '..BBBBLLLLBBB...',
  'BBBBBBLLLLBBB...',
  '.BB..BB..BB.....',
  'BB..BB....BB....',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];
const BRONTO_2 = [
  '...........BBB..',
  '..........BBBEB.',
  '..........BBBB..',
  '.........BBBB...',
  '....BBBBBBBB....',
  '..BBBBLLLLBBB...',
  'BBBBBBLLLLBBB...',
  '..BB..BB..BB....',
  '...BB..BB..BB...',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................',
  '................'
];

// JEFE FINAL ERA 1: TIRANOSAURIO REX GIGANTE MUTADO (24x16 con boca abierta, colmillos y cola larga)
const TREX_PALETTE = {
  R: '#991b1b',
  D: '#450a0a',
  C: '#00f5d4',
  B: '#0284c7',
  W: '#ffffff',
  E: '#38bdf8',
  M: '#ef4444'
};

const TREX_1 = [
  '.............CCRRRRRRRR.',
  '............CRRRRRRREWRR',
  '...........CRRRRRRRRRRRR',
  '..........CRRRRRWWWWWWWW',
  '.........CRRRRRMMMMMMMM.',
  '........CRRRRRRWWWWWWW..',
  '.......CRRRRRRRRRR......',
  '......CRRRRRRBBRR.......',
  '....CCRRRRRRBBBBRRWW....',
  '..CCRRRRRRRRRRRRR.......',
  'CCRRRRRRRRRRRRRR........',
  'RRRRRRRRRRRRRRR.........',
  'RRRRRRR...RRRRR.........',
  '.RRRRR.....RRRR.........',
  '..RRR.......RRR.........',
  '..WWW.......WWW.........'
];

const TREX_2 = [
  '.............CCRRRRRRRR.',
  '............CRRRRRRREWRR',
  '...........CRRRRRRRRRRRR',
  '..........CRRRRRWWWWWWWW',
  '.........CRRRRRMMMMMMMM.',
  '........CRRRRRRWWWWWWW..',
  '.......CRRRRRRRRRR......',
  '......CRRRRRRBBRR.......',
  '....CCRRRRRRBBBBRRWW....',
  '..CCRRRRRRRRRRRRR.......',
  'CCRRRRRRRRRRRRRR........',
  'RRRRRRRRRRRRRRR.........',
  '.RRRRRR...RRRRR.........',
  '..RRRR.....RRRR.........',
  '...RRR.....RRR..........',
  '...WWW.....WWW..........'
];
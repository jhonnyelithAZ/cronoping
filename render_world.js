// render_world.js - Renderizado enriquecido con relieve 2.5D, detalles orgánicos, partículas ambientales y atmósfera por era
let ambientParticles = [];
let ambientEraCache = -1;

function tileHash(r, c) {
  const n = Math.sin(r * 127.1 + c * 311.7) * 43758.5453123;
  return n - Math.floor(n);
}

function initAmbientParticlesIfNeeded() {
  if (ambientEraCache === currentEraIndex && ambientParticles.length > 0) return;
  ambientEraCache = currentEraIndex;
  ambientParticles = [];

  const count = 34;
  for (let i = 0; i < count; i++) {
    ambientParticles.push({
      x: Math.random() * MAP_WIDTH,
      y: Math.random() * MAP_HEIGHT,
      size: 2 + Math.random() * 2.5,
      speedX: (Math.random() - 0.5) * 0.6,
      speedY: (Math.random() - 0.5) * 0.6,
      phase: Math.random() * Math.PI * 2
    });
  }
}

function drawMap() {
  initAmbientParticlesIfNeeded();

  const isDesert = currentEra.theme === 'desert';
  const isColosseum = currentEra.theme === 'colosseum';
  const isAnomaly = currentEra.theme === 'anomaly';

  const startCol = Math.max(0, Math.floor(camera.x / TILE_SIZE));
  const endCol = Math.min(map[0].length - 1, Math.ceil((camera.x + canvas.width) / TILE_SIZE));
  const startRow = Math.max(0, Math.floor(camera.y / TILE_SIZE));
  const endRow = Math.min(map.length - 1, Math.ceil((camera.y + canvas.height) / TILE_SIZE));

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const x = col * TILE_SIZE;
      const y = row * TILE_SIZE;
      const tile = map[row][col];
      const h = tileHash(row, col);
      const seed = Math.floor(h * 100);
      const topTile = row > 0 ? map[row - 1][col] : 1;
      const leftTile = col > 0 ? map[row][col - 1] : 1;

      // =========================================================
      // ERA 4: ANOMALÍAS TEMPORALES (Nodos neón, circuitos y cristal)
      // =========================================================
      if (isAnomaly) {
        ctx.fillStyle = seed % 2 === 0 ? '#080c17' : '#0b1020';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        // Retícula sutil y nodos de circuito en cruces
        ctx.strokeStyle = 'rgba(99, 102, 241, 0.16)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE_SIZE, TILE_SIZE);

        if (tile === 0) {
          if (seed < 16) {
            // Línea de circuito luminosa
            ctx.fillStyle = 'rgba(0, 245, 212, 0.22)';
            ctx.fillRect(x + 4, y + 15, 24, 2);
            ctx.fillStyle = '#00f5d4';
            ctx.fillRect(x + 14, y + 14, 4, 4);
          } else if (seed >= 88) {
            // Grieta dimensional pulsante
            const pulseG = Math.sin(frameCount * 0.08 + row + col) * 0.25 + 0.45;
            ctx.fillStyle = `rgba(236, 72, 153, ${pulseG})`;
            ctx.fillRect(x + 7, y + 13, 18, 2);
            ctx.fillStyle = `rgba(56, 189, 248, ${pulseG})`;
            ctx.fillRect(x + 10, y + 16, 12, 2);
          }
          if (topTile !== 0) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.42)';
            ctx.fillRect(x, y, TILE_SIZE, 6);
          }
        } else if (tile === 1) {
          // Muro monolito cuántico con borde neón
          ctx.fillStyle = '#17143b';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#251f5c';
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 10);
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          const coreGlow = Math.sin(frameCount * 0.1 + col) > 0 ? '#00f5d4' : '#38bdf8';
          ctx.fillStyle = coreGlow;
          ctx.fillRect(x + 13, y + 13, 6, 6);
        } else if (tile === 2) {
          // Cristal rompible flotante con energía interna
          ctx.fillStyle = 'rgba(0, 245, 212, 0.18)';
          ctx.beginPath();
          ctx.ellipse(x + 16, y + 27, 12, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#312e81';
          ctx.fillRect(x + 7, y + 5, 18, 22);
          ctx.fillStyle = '#4f46e5';
          ctx.fillRect(x + 9, y + 4, 14, 20);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 12, y + 8, 8, 12);
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(x + 14, y + 11, 4, 6);
        }

      // =========================================================
      // ERA 3: COLISEO ROMANO (Empedrado, estandartes y antorchas)
      // =========================================================
      } else if (isColosseum) {
        ctx.fillStyle = seed % 2 === 0 ? '#6b7280' : '#646b78';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        // Juntas de losas romanas
        ctx.fillStyle = '#4b5563';
        ctx.fillRect(x, y + 15, TILE_SIZE, 1);
        ctx.fillRect(x + (row % 2 === 0 ? 15 : 7), y, 1, TILE_SIZE);

        if (tile === 0) {
          if (seed < 18) {
            ctx.fillStyle = '#8b93a1';
            ctx.fillRect(x + 5, y + 5, 8, 4);
          } else if (seed > 86) {
            // Marca de batalla / arena en la piedra
            ctx.fillStyle = 'rgba(180, 130, 70, 0.25)';
            ctx.fillRect(x + 8, y + 18, 12, 7);
          }
          if (topTile !== 0) {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.34)';
            ctx.fillRect(x, y, TILE_SIZE, 7);
          }
        }

        if (row === 1 && col >= 14 && col <= 19) {
          ctx.fillStyle = '#0f172a';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          const gateLift = colosseumGateTimer > 0 ? Math.min(22, Math.sin((colosseumGateTimer / 150) * Math.PI) * 26) : 0;
          ctx.fillStyle = '#cbd5e1';
          for (let b = 4; b < TILE_SIZE; b += 8) {
            ctx.fillRect(x + b, y, 3, TILE_SIZE - gateLift);
          }
          ctx.fillStyle = '#475569';
          ctx.fillRect(x, y + 8 - gateLift * 0.5, TILE_SIZE, 3);
          ctx.fillRect(x, y + 22 - gateLift * 0.8, TILE_SIZE, 4);
        } else if (tile === 1) {
          ctx.fillStyle = '#374151';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#4b5563';
          ctx.fillRect(x + 2, y + 2, 28, 12);
          ctx.fillRect(x + 2, y + 16, 13, 14);
          ctx.fillRect(x + 17, y + 16, 13, 14);
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(x, y, TILE_SIZE, 3);

          // Estandartes imperiales ondeando en muros interiores/laterales
          if (row === 1 && (col === 6 || col === 11 || col === 22 || col === 27)) {
            const wave = Math.sin(frameCount * 0.12 + col) * 1.5;
            ctx.fillStyle = '#b91c1c';
            ctx.fillRect(x + 8 + wave * 0.4, y + 4, 16, 22);
            ctx.fillStyle = '#facc15';
            ctx.fillRect(x + 10 + wave * 0.4, y + 6, 12, 2);
            ctx.fillRect(x + 14 + wave * 0.5, y + 11, 4, 8);
          }

          // Público animado en las gradas superiores
          if (row === 0 && col >= 2 && col <= 31 && (col < 13 || col > 20)) {
            const cheer = Math.floor((frameCount + col * 5) / 10) % 2;
            const tunicColors = ['#dc2626', '#2563eb', '#eab308', '#e2e8f0'];
            ctx.fillStyle = tunicColors[(col * 3) % tunicColors.length];
            ctx.fillRect(x + 6, y + 12 - cheer * 2, 7, 10);
            ctx.fillStyle = '#fed7aa';
            ctx.fillRect(x + 7, y + 7 - cheer * 2, 5, 5);

            ctx.fillStyle = tunicColors[(col * 7 + 1) % tunicColors.length];
            ctx.fillRect(x + 19, y + 13 - (1 - cheer) * 2, 7, 10);
            ctx.fillStyle = '#fed7aa';
            ctx.fillRect(x + 20, y + 8 - (1 - cheer) * 2, 5, 5);
          }

          // Antorchas encendidas
          if ((row === 1 && (col === 13 || col === 20)) || (row === 9 && (col === 7 || col === 26))) {
            const flick = Math.floor(frameCount / 5) % 2;
            ctx.fillStyle = '#78350f';
            ctx.fillRect(x + 14, y + 14, 4, 12);
            ctx.fillStyle = '#f97316';
            ctx.fillRect(x + 12, y + 7 - flick, 8, 8);
            ctx.fillStyle = '#fef08a';
            ctx.fillRect(x + 14, y + 9 - flick, 4, 5);
          }
        } else if (tile === 2) {
          // Columna romana agrietada con sombra 2.5D
          ctx.fillStyle = 'rgba(0,0,0,0.34)';
          ctx.fillRect(x + 4, y + 25, 24, 6);
          ctx.fillStyle = '#3f3f46';
          ctx.fillRect(x + 6, y + 4, 20, 24);
          ctx.fillStyle = '#71717a';
          ctx.fillRect(x + 8, y + 4, 16, 6);
          ctx.fillRect(x + 10, y + 10, 12, 16);
          ctx.fillStyle = '#a1a1aa';
          ctx.fillRect(x + 10, y + 5, 5, 4);
        }

      // =========================================================
      // ERA 2: ANTIGÜEDAD / EGIPTO (Dunas, losas, obeliscos y oasis)
      // =========================================================
      } else if (isDesert) {
        ctx.fillStyle = seed % 3 === 0 ? '#dca95e' : '#e3b56e';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        if (tile === 0) {
          if (seed < 24) {
            // Ondas suaves de duna
            ctx.fillStyle = '#cf9c52';
            ctx.fillRect(x + 4, y + 12, 18, 2);
            ctx.fillStyle = '#edd097';
            ctx.fillRect(x + 6, y + 10, 14, 1);
          } else if (seed >= 82 && seed <= 90) {
            // Losa de piedra antigua semienterrada
            ctx.fillStyle = '#d4b88c';
            ctx.fillRect(x + 5, y + 5, 22, 22);
            ctx.strokeStyle = '#b09162';
            ctx.lineWidth = 1;
            ctx.strokeRect(x + 5, y + 5, 22, 22);
          } else if (seed > 94) {
            // Pequeño arbusto seco del desierto
            ctx.fillStyle = '#854d0e';
            ctx.fillRect(x + 13, y + 18, 6, 4);
            ctx.fillStyle = '#65a30d';
            ctx.fillRect(x + 11, y + 15, 3, 4);
            ctx.fillRect(x + 17, y + 14, 3, 5);
          }
          if (topTile !== 0) {
            ctx.fillStyle = 'rgba(120, 72, 24, 0.28)';
            ctx.fillRect(x, y, TILE_SIZE, 6);
          }
        } else if (tile === 1) {
          // Muralla de arenisca tallada
          ctx.fillStyle = 'rgba(0,0,0,0.22)';
          ctx.fillRect(x + 2, y + 26, 28, 6);
          ctx.fillStyle = '#9c7244';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#c49862';
          ctx.fillRect(x + 2, y + 2, 28, 11);
          ctx.fillRect(x + 2, y + 15, 13, 13);
          ctx.fillRect(x + 17, y + 15, 13, 13);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(x + 14, y + 6, 4, 2);
        } else if (tile === 2) {
          // Obelisco con jeroglíficos brillantes
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(x + 4, y + 25, 24, 6);
          ctx.fillStyle = '#8c6b43';
          ctx.fillRect(x + 7, y + 7, 18, 21);
          ctx.fillStyle = '#d4b98a';
          ctx.fillRect(x + 9, y + 7, 14, 15);
          ctx.fillStyle = '#0d9488';
          ctx.fillRect(x + 14, y + 11, 4, 3);
          ctx.fillStyle = '#eab308';
          ctx.fillRect(x + 14, y + 16, 4, 3);
        } else if (tile === 3) {
          // Puente de madera sobre arena movediza
          ctx.fillStyle = '#b8863b';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#eab664';
          ctx.fillRect(x + 2, y + 2, TILE_SIZE - 4, 12);
          ctx.fillStyle = '#d49d4b';
          ctx.fillRect(x + 2, y + 16, TILE_SIZE - 4, 13);
          ctx.strokeStyle = '#7c531c';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(x + 1, y + 1, TILE_SIZE - 2, TILE_SIZE - 2);
        }

      // =========================================================
      // ERA 1: PREHISTORIA (Selva orgánica, hierba al viento, flores y charcos)
      // =========================================================
      } else {
        ctx.fillStyle = seed % 3 === 0 ? '#366632' : '#3d7037';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);

        if (tile === 0) {
          const sway = Math.sin(frameCount * 0.06 + row * 0.7 + col * 0.5) * 1.5;

          if (seed < 26) {
            // Matas de hierba que se mecen suavemente con la brisa
            ctx.fillStyle = '#264d24';
            ctx.fillRect(x + 7, y + 14, 2, 4);
            ctx.fillRect(x + 11, y + 15, 2, 3);
            ctx.fillStyle = '#529447';
            ctx.fillRect(x + 7 + sway, y + 10, 2, 4);
            ctx.fillRect(x + 11 + sway, y + 11, 2, 4);
          } else if (seed >= 78 && seed <= 85) {
            // Pequeñas flores silvestres (amarillas y celestes)
            ctx.fillStyle = '#2d572c';
            ctx.fillRect(x + 13, y + 15, 6, 4);
            ctx.fillStyle = seed % 2 === 0 ? '#fde047' : '#7dd3fc';
            ctx.fillRect(x + 12, y + 13, 3, 3);
            ctx.fillRect(x + 17, y + 15, 3, 3);
          } else if (seed === 95) {
            // Pequeño charco de agua cristalina con brillo animado
            ctx.fillStyle = '#0284c7';
            ctx.beginPath();
            ctx.ellipse(x + 16, y + 16, 11, 7, 0, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#38bdf8';
            ctx.beginPath();
            ctx.ellipse(x + 15, y + 15, 8, 4, 0, 0, Math.PI * 2);
            ctx.fill();
            if (Math.floor((frameCount + col * 7) / 14) % 2 === 0) {
              ctx.fillStyle = '#e0f2fe';
              ctx.fillRect(x + 12, y + 14, 5, 1.5);
            }
          }

          // Sombra proyectada por árboles o rocas superiores (efecto 2.5D)
          if (topTile !== 0) {
            ctx.fillStyle = 'rgba(12, 28, 16, 0.34)';
            ctx.fillRect(x, y, TILE_SIZE, 7);
          }
          if (leftTile !== 0 && seed % 2 === 0) {
            ctx.fillStyle = 'rgba(12, 28, 16, 0.16)';
            ctx.fillRect(x, y, 4, TILE_SIZE);
          }
        } else if (tile === 1) {
          // Árbol prehistórico frondoso con raíces, tronco y copa iluminada
          ctx.fillStyle = 'rgba(0,0,0,0.32)';
          ctx.beginPath();
          ctx.ellipse(x + 16, y + 28, 13, 4, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#4a2e18';
          ctx.fillRect(x + 11, y + 18, 10, 11);
          ctx.fillStyle = '#6b4226';
          ctx.fillRect(x + 13, y + 18, 4, 11);

          ctx.fillStyle = '#143625';
          ctx.fillRect(x + 2, y + 6, 28, 16);
          ctx.fillRect(x + 6, y + 2, 20, 22);
          ctx.fillStyle = '#1e5631';
          ctx.fillRect(x + 4, y + 4, 24, 14);
          ctx.fillStyle = '#3b8c4a';
          ctx.fillRect(x + 7, y + 4, 15, 6);
          ctx.fillStyle = '#65a30d';
          ctx.fillRect(x + 9, y + 5, 8, 3);
        } else if (tile === 2) {
          // Roca agrietada con musgo
          ctx.fillStyle = 'rgba(0,0,0,0.3)';
          ctx.fillRect(x + 3, y + 24, 26, 6);
          ctx.fillStyle = '#475569';
          ctx.fillRect(x + 4, y + 8, 24, 18);
          ctx.fillRect(x + 8, y + 5, 16, 21);
          ctx.fillStyle = '#64748b';
          ctx.fillRect(x + 6, y + 7, 18, 11);
          ctx.fillStyle = '#94a3b8';
          ctx.fillRect(x + 8, y + 7, 8, 3);
          ctx.fillStyle = '#4d7c0f';
          ctx.fillRect(x + 18, y + 10, 6, 4);
        }
      }
    }
  }

  if (isColosseum) {
    const arenaCx = 16.5 * TILE_SIZE;
    const arenaCy = 13 * TILE_SIZE;
    ctx.save();
    ctx.beginPath();
    ctx.arc(arenaCx, arenaCy, 84, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(153, 27, 27, 0.35)';
    ctx.lineWidth = 4;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(arenaCx, arenaCy, 52, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(234, 179, 8, 0.25)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

// Capa de vida ambiental e iluminación dinámica (se dibuja en game.js después de drawPlayer / antes de resetTransform)
function drawWorldAtmosphere() {
  initAmbientParticlesIfNeeded();
  const isDesert = currentEra.theme === 'desert';
  const isColosseum = currentEra.theme === 'colosseum';
  const isAnomaly = currentEra.theme === 'anomaly';

  // 1. Partículas ambientales vivas según la era
  ambientParticles.forEach((pt, idx) => {
    if (isDesert) {
      // Ráfagas de arena cruzando el desierto
      pt.x += 1.6 + (idx % 3) * 0.4;
      pt.y += Math.sin(frameCount * 0.05 + pt.phase) * 0.35;
    } else if (isColosseum) {
      // Pétalos / confeti cayendo desde las gradas
      pt.x += Math.sin(frameCount * 0.04 + pt.phase) * 0.5;
      pt.y += 0.45 + (idx % 2) * 0.2;
    } else if (isAnomaly) {
      // Partículas de código / datos ascendiendo
      pt.y -= 0.75 + (idx % 3) * 0.25;
      pt.x += Math.sin(frameCount * 0.06 + pt.phase) * 0.3;
    } else {
      // Luciérnagas y esporas de la selva prehistórica
      pt.x += Math.cos(frameCount * 0.03 + pt.phase) * 0.45;
      pt.y += Math.sin(frameCount * 0.035 + pt.phase) * 0.45;
    }

    if (pt.x < 0) pt.x += MAP_WIDTH;
    if (pt.x > MAP_WIDTH) pt.x -= MAP_WIDTH;
    if (pt.y < 0) pt.y += MAP_HEIGHT;
    if (pt.y > MAP_HEIGHT) pt.y -= MAP_HEIGHT;

    if (pt.x < camera.x - 16 || pt.x > camera.x + canvas.width + 16 ||
        pt.y < camera.y - 16 || pt.y > camera.y + canvas.height + 16) return;

    const blink = 0.45 + Math.sin(frameCount * 0.1 + pt.phase) * 0.35;
    if (isDesert) {
      ctx.fillStyle = `rgba(253, 224, 71, ${blink * 0.55})`;
      ctx.fillRect(pt.x, pt.y, 6, 1.5);
    } else if (isColosseum) {
      ctx.fillStyle = idx % 2 === 0 ? `rgba(239, 68, 68, ${blink})` : `rgba(250, 204, 21, ${blink})`;
      ctx.fillRect(pt.x, pt.y, 3, 2);
    } else if (isAnomaly) {
      ctx.fillStyle = idx % 2 === 0 ? `rgba(0, 245, 212, ${blink})` : `rgba(168, 85, 247, ${blink})`;
      ctx.fillRect(pt.x, pt.y, 2, 5);
    } else {
      ctx.fillStyle = idx % 3 === 0 ? `rgba(254, 240, 138, ${blink})` : `rgba(163, 230, 53, ${blink * 0.8})`;
      ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
    }
  });

  // 2. Halos de iluminación cálida en antorchas del Coliseo
  if (isColosseum) {
    const torches = [
      { c: 13, r: 1 }, { c: 20, r: 1 },
      { c: 7, r: 9 },  { c: 26, r: 9 }
    ];
    const glowR = 46 + Math.sin(frameCount * 0.25) * 4;
    torches.forEach((t) => {
      const tx = t.c * TILE_SIZE + 16;
      const ty = t.r * TILE_SIZE + 12;
      const grad = ctx.createRadialGradient(tx, ty, 4, tx, ty, glowR);
      grad.addColorStop(0, 'rgba(251, 146, 60, 0.32)');
      grad.addColorStop(1, 'rgba(251, 146, 60, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(tx, ty, glowR, 0, Math.PI * 2);
      ctx.fill();
    });
  }
}

function drawStampede() {
  if (currentEraIndex !== 0 || era1Stage !== 1) return;

  stampedeWaves.forEach((w) => {
    if (!w.spawned && stampedeTimer >= w.delay) {
      const blink = Math.floor(frameCount / 4) % 2 === 0;
      ctx.fillStyle = blink ? 'rgba(239, 68, 68, 0.34)' : 'rgba(250, 204, 21, 0.22)';
      w.lanes.forEach((laneIdx) => {
        if (w.axis === 'h') {
          ctx.fillRect(TILE_SIZE, laneIdx * TILE_SIZE, MAP_WIDTH - TILE_SIZE * 2, TILE_SIZE);
        } else {
          ctx.fillRect(laneIdx * TILE_SIZE, TILE_SIZE, TILE_SIZE, MAP_HEIGHT - TILE_SIZE * 2);
        }
      });
    }
  });

  const anim = Math.floor(frameCount / 5) % 2;
  stampedeDinos.forEach((d) => {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.fillRect(d.x + 3, d.y + d.size - 4, d.size - 6, 6);

    let spr = anim === 0 ? TRICERATOPS_1 : TRICERATOPS_2;
    let pal = TRICERATOPS_PALETTE;
    if (d.species === 'stegosaurus') {
      spr = anim === 0 ? STEGOSAURUS_1 : STEGOSAURUS_2;
      pal = STEGOSAURUS_PALETTE;
    } else if (d.species === 'bronto') {
      spr = anim === 0 ? BRONTO_1 : BRONTO_2;
      pal = BRONTO_PALETTE;
    }

    drawPixelSprite(ctx, spr, pal, d.x, d.y, 2, !d.facingRight);
  });
}

function drawBarbedWires() {
  barbedWires.forEach((w) => {
    const left = w.x - w.w / 2;
    const top = w.y - w.h / 2;
    const glow = Math.floor(frameCount / 4) % 2 === 0;

    ctx.fillStyle = 'rgba(239, 68, 68, 0.28)';
    ctx.fillRect(left - 2, top - 2, w.w + 4, w.h + 4);

    ctx.strokeStyle = glow ? '#ef4444' : '#f97316';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(left, top + w.h * 0.3);
    ctx.lineTo(left + w.w, top + w.h * 0.7);
    ctx.moveTo(left, top + w.h * 0.7);
    ctx.lineTo(left + w.w, top + w.h * 0.3);
    ctx.stroke();

    ctx.fillStyle = glow ? '#fef08a' : '#fbbf24';
    for (let px = left + 4; px < left + w.w - 2; px += 8) {
      ctx.fillRect(px, top + w.h / 2 - 4, 2, 8);
      ctx.fillRect(px - 2, top + w.h / 2 - 1, 6, 2);
    }
  });
}

function drawGreatswordPickup() {
  if (!greatswordPickup || greatswordPickup.collected) return;
  const x = greatswordPickup.x, y = greatswordPickup.y;
  const bob = Math.sin(frameCount * 0.14) * 3;

  ctx.beginPath();
  ctx.arc(x + 14, y + 14 + bob, 22, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(0, 245, 212, 0.25)';
  ctx.fill();

  ctx.fillStyle = '#991b1b';
  ctx.fillRect(x + 12, y - 4 + bob, 4, 6);
  ctx.fillStyle = '#475569';
  ctx.fillRect(x + 7, y + 2 + bob, 14, 3);
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x + 9, y + 5 + bob, 6, 18);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 15, y + 5 + bob, 4, 18);
  ctx.fillStyle = '#00f5d4';
  ctx.fillRect(x + 11, y + 7 + bob, 2, 2);
  ctx.fillRect(x + 11, y + 11 + bob, 2, 2);
}

function drawArenaHealPickup() {
  if (!arenaHealPickup || arenaHealPickup.collected) return;
  const x = arenaHealPickup.x, y = arenaHealPickup.y;
  const bob = Math.sin(frameCount * 0.14) * 2.5;

  ctx.beginPath();
  ctx.arc(x + 12, y + 12 + bob, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(74, 222, 128, 0.28)';
  ctx.fill();

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 3, y + 10 + bob, 18, 4);
  ctx.fillStyle = '#b45309';
  ctx.fillRect(x + 6, y + 6 + bob, 12, 12);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x + 8, y + 8 + bob, 8, 8);
}

function drawArmorPickup() {
  if (!armorPickup || armorPickup.collected) return;
  const x = armorPickup.x, y = armorPickup.y;
  const bob = Math.sin(frameCount * 0.12) * 2.5;

  if (armorPickup.type === 'scarab') {
    ctx.beginPath();
    ctx.arc(x + 12, y + 12 + bob, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.fill();

    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 3, y + 7 + bob, 18, 2);
    ctx.fillRect(x + 2, y + 12 + bob, 20, 2);
    ctx.fillRect(x + 3, y + 17 + bob, 18, 2);

    ctx.fillStyle = '#eab308';
    ctx.fillRect(x + 6, y + 5 + bob, 12, 15);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(x + 8, y + 6 + bob, 8, 4);
    ctx.fillStyle = '#14b8a6';
    ctx.fillRect(x + 9, y + 11 + bob, 6, 7);
    return;
  }

  ctx.beginPath();
  ctx.arc(x + 12, y + 12 + bob, 16, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(203, 213, 225, 0.28)';
  ctx.fill();

  ctx.fillStyle = '#334155';
  ctx.fillRect(x + 9, y + 16, 6, 6);

  ctx.fillStyle = '#64748b';
  ctx.fillRect(x + 4, y + 4 + bob, 16, 13);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 6, y + 5 + bob, 12, 10);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 7, y + 6 + bob, 4, 4);
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(x + 11, y + 6 + bob, 2, 8);
  ctx.fillRect(x + 8, y + 9 + bob, 8, 2);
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

function drawPickaxePickup() {
  if (!pickaxePickup || pickaxePickup.collected) return;
  const x = pickaxePickup.x, y = pickaxePickup.y;
  const bob = Math.sin(frameCount * 0.12 + 1) * 2;

  ctx.beginPath();
  ctx.arc(x + 12, y + 12 + bob, 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(148, 163, 184, 0.28)';
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 10, y + 8 + bob, 4, 13);
  ctx.fillStyle = '#94a3b8';
  ctx.fillRect(x + 4, y + 4 + bob, 16, 4);
  ctx.fillRect(x + 3, y + 7 + bob, 4, 3);
  ctx.fillRect(x + 17, y + 7 + bob, 4, 3);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 6, y + 4 + bob, 12, 2);
}

function drawSlingshotPickup() {
  if (!slingshotPickup || slingshotPickup.collected) return;
  const x = slingshotPickup.x, y = slingshotPickup.y;
  const bob = Math.sin(frameCount * 0.12) * 2;

  ctx.beginPath();
  ctx.arc(x + 12, y + 12 + bob, 15, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
  ctx.fill();

  ctx.strokeStyle = '#92400e';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(x + 4, y + 6 + bob);
  ctx.quadraticCurveTo(x + 12, y + 20 + bob, x + 20, y + 6 + bob);
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 9, y + 12 + bob, 6, 4);
  ctx.fillStyle = '#cbd5e1';
  ctx.fillRect(x + 10, y + 11 + bob, 4, 4);
}

function drawMinePromptAndParticles() {
  mineParticles.forEach((pt) => {
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(pt.x, pt.y, 4, 4);
  });

  if (hasPickaxe && nearbyRock) {
    const cx = nearbyRock.x + TILE_SIZE / 2;
    const py = nearbyRock.y - 10 + Math.sin(frameCount * 0.15) * 2;

    ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
    ctx.fillRect(cx - 34, py - 12, 68, 16);
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1;
    ctx.strokeRect(cx - 34, py - 12, 68, 16);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 10px monospace';
    ctx.fillText('[Q] PICAR', cx, py);
    ctx.textAlign = 'left';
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
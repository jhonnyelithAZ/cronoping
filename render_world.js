function drawMap() {
  const isDesert = currentEra.theme === 'desert';
  const isColosseum = currentEra.theme === 'colosseum';
  const isAnomaly = currentEra.theme === 'anomaly';

  for (let row = 0; row < map.length; row++) {
    for (let col = 0; col < map[row].length; col++) {
      const x = col * TILE_SIZE, y = row * TILE_SIZE;
      if (x + TILE_SIZE < camera.x || x > camera.x + canvas.width ||
          y + TILE_SIZE < camera.y || y > camera.y + canvas.height) continue;

      const tile = map[row][col];
      const seed = (row * 31 + col * 17) % 10;

      if (isAnomaly) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.22)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x, y, TILE_SIZE, TILE_SIZE);

        if (tile === 0 && seed === 3) {
          const glitchColor = Math.floor((frameCount + row * 7) / 12) % 2 === 0
            ? 'rgba(0, 245, 212, 0.25)'
            : 'rgba(236, 72, 153, 0.25)';
          ctx.fillStyle = glitchColor;
          ctx.fillRect(x + 8, y + 12, 14, 3);
        }

        if (tile === 1) {
          ctx.fillStyle = '#1e1b4b';
          ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.strokeStyle = '#a855f7';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + 2, y + 2, TILE_SIZE - 4, TILE_SIZE - 4);
          ctx.fillStyle = '#00f5d4';
          ctx.fillRect(x + 12, y + 12, 8, 8);
        } else if (tile === 2) {
          ctx.fillStyle = 'rgba(0, 245, 212, 0.16)';
          ctx.fillRect(x + 3, y + 24, 26, 6);
          ctx.fillStyle = '#312e81';
          ctx.fillRect(x + 6, y + 4, 20, 24);
          ctx.fillStyle = '#38bdf8';
          ctx.fillRect(x + 11, y + 8, 10, 14);
          ctx.fillStyle = '#f43f5e';
          ctx.fillRect(x + 14, y + 12, 4, 6);
        }
      } else if (isColosseum) {
        ctx.fillStyle = '#6b7280'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#4b5563';
        ctx.fillRect(x, y + 15, TILE_SIZE, 1);
        ctx.fillRect(x + (row % 2 === 0 ? 15 : 7), y, 1, TILE_SIZE);
        if (tile === 0) {
          if (seed < 3) { ctx.fillStyle = '#9ca3af'; ctx.fillRect(x + 6, y + 6, 6, 3); }
          if (seed === 7) { ctx.fillStyle = '#4b5563'; ctx.fillRect(x + 18, y + 20, 4, 4); }
        }

        if (row === 1 && col >= 14 && col <= 19) {
          ctx.fillStyle = '#0f172a'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          const gateLift = colosseumGateTimer > 0 ? Math.min(22, Math.sin((colosseumGateTimer / 150) * Math.PI) * 26) : 0;
          ctx.fillStyle = '#cbd5e1';
          for (let b = 4; b < TILE_SIZE; b += 8) {
            ctx.fillRect(x + b, y, 3, TILE_SIZE - gateLift);
          }
          ctx.fillStyle = '#475569';
          ctx.fillRect(x, y + 8 - gateLift * 0.5, TILE_SIZE, 3);
          ctx.fillRect(x, y + 22 - gateLift * 0.8, TILE_SIZE, 4);
        } else if (tile === 1) {
          ctx.fillStyle = '#374151'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
          ctx.fillStyle = '#4b5563';
          ctx.fillRect(x + 2, y + 2, 28, 12);
          ctx.fillRect(x + 2, y + 16, 13, 14);
          ctx.fillRect(x + 17, y + 16, 13, 14);
          ctx.fillStyle = '#991b1b';
          ctx.fillRect(x, y, TILE_SIZE, 3);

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
          ctx.fillStyle = 'rgba(0,0,0,0.32)'; ctx.fillRect(x + 4, y + 25, 24, 6);
          ctx.fillStyle = '#3f3f46'; ctx.fillRect(x + 6, y + 4, 20, 24);
          ctx.fillStyle = '#71717a'; ctx.fillRect(x + 8, y + 4, 16, 6); ctx.fillRect(x + 10, y + 10, 12, 16);
        }
      } else if (isDesert) {
      // Arena dorada con textura de dunas y losas antiguas
      ctx.fillStyle = '#e0b16a';
      ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
      if (tile === 0) {
        if (seed < 3) {
          ctx.fillStyle = '#cfa057';
          ctx.fillRect(x + 6, y + 14, 14, 2);
          ctx.fillRect(x + 12, y + 24, 8, 2);
        } else if (seed === 8) {
          // Losa de piedra caliza desgastada
          ctx.fillStyle = '#d6be96';
          ctx.fillRect(x + 5, y + 5, 22, 22);
          ctx.strokeStyle = '#b5986b';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 5, y + 5, 22, 22);
        }
      }

      if (tile === 1) {
        // Viviendas antiguas de adobe / muros egipcios desgastados
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.fillRect(x + 2, y + 26, 28, 6);
        ctx.fillStyle = '#9c7244';
        ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
        ctx.fillStyle = '#bd925e';
        ctx.fillRect(x + 2, y + 2, 28, 11);
        ctx.fillRect(x + 2, y + 15, 13, 13);
        ctx.fillRect(x + 17, y + 15, 13, 13);
        // Grietas de ruina antigua
        ctx.fillStyle = '#6e4c28';
        ctx.fillRect(x + 10, y + 6, 2, 7);
        ctx.fillRect(x + 21, y + 18, 2, 9);
      } else if (tile === 2) {
        // Pilar egipcio roto / obelisco desgastado
        ctx.fillStyle = 'rgba(0,0,0,0.28)';
        ctx.fillRect(x + 4, y + 25, 24, 6);
        ctx.fillStyle = '#8c6b43';
        ctx.fillRect(x + 7, y + 7, 18, 21);
        ctx.fillStyle = '#cbb082';
        ctx.fillRect(x + 9, y + 7, 14, 15);
        // Detalle jeroglífico turquesa/oro
        ctx.fillStyle = '#0d9488';
        ctx.fillRect(x + 14, y + 11, 4, 3);
        ctx.fillStyle = '#eab308';
        ctx.fillRect(x + 14, y + 16, 4, 3);
      } else if (tile === 3) {
        // Bloques escalonados de Pirámide Monumental en los bordes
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
      } else {
        ctx.fillStyle = '#3a6b35'; ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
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
  ctx.arc(x + 14, y + 14 + bob, 20, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(249, 115, 22, 0.32)';
  ctx.fill();

  ctx.fillStyle = '#f97316';
  ctx.fillRect(x + 8, y + 2 + bob, 12, 3);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 12, y - 3 + bob, 4, 6);
  ctx.fillStyle = '#e2e8f0';
  ctx.fillRect(x + 11, y + 5 + bob, 6, 18);
  ctx.fillStyle = '#fef08a';
  ctx.fillRect(x + 13, y + 5 + bob, 2, 17);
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
    // Aura dorada y turquesa del Escudo Escarabajo
    ctx.beginPath();
    ctx.arc(x + 12, y + 12 + bob, 18, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(250, 204, 21, 0.28)';
    ctx.fill();

    // Patas del escarabajo
    ctx.fillStyle = '#b45309';
    ctx.fillRect(x + 3, y + 7 + bob, 18, 2);
    ctx.fillRect(x + 2, y + 12 + bob, 20, 2);
    ctx.fillRect(x + 3, y + 17 + bob, 18, 2);

    // Caparazón dorado con núcleo turquesa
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
  ctx.arc(x + 12, y + 12 + bob, 14, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
  ctx.fill();

  ctx.fillStyle = '#78350f';
  ctx.fillRect(x + 10, y + 12 + bob, 4, 9);
  ctx.fillRect(x + 5, y + 5 + bob, 4, 8);
  ctx.fillRect(x + 15, y + 5 + bob, 4, 8);
  ctx.fillRect(x + 8, y + 10 + bob, 8, 3);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 7, y + 6 + bob, 10, 2);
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
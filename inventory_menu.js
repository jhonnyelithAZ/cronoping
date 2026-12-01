// inventory_menu.js - Menú RPG de 5 pestañas con iconos de armas y separación de Pasivas
let menuTabIndex = 0; // 0: Armamento | 1: Habilidades | 2: Pasivas | 3: Bolsa | 4: Pistas
let menuItemIndex = 0;
let menuClickAreas = [];

const MENU_TABS = [
  { id: 'weapons',  label: '⚔️ ARMAS' },
  { id: 'skills',   label: '⚡ ESPECIALES' },
  { id: 'passives', label: '🧬 PASIVAS' },
  { id: 'bag',      label: '🎒 BOLSA' },
  { id: 'clues',    label: '📡 PISTAS' }
];

const WEAPON_CATALOG = {
  spear: {
    name: 'Lanza de sílex',
    stat: 'Daño: 1  |  Alcance: Medio-Largo',
    desc: 'Palo de madera rústica con punta de piedra tallada atada con cuero.'
  },
  sword: {
    name: 'Espada de bronce',
    stat: 'Daño: 1  |  Arco amplio',
    desc: 'Hoja forjada de bronce antiguo con guarda dorada equilibrada.'
  },
  greatsword: {
    name: 'Espadón del Campeón',
    stat: 'Daño: 2 (Tajo) + 1 (Onda de aire)',
    desc: 'Hoja colosal estilo Buster Sword con ranuras de energía y ondas cortantes.'
  },
  sling: {
    name: 'Honda de cuero',
    stat: 'Daño: 1  |  Munición: Piedras',
    desc: 'Tira larga de cuero trenzado que impulsa piedras a gran velocidad.'
  }
};

const SPECIAL_CATALOG = {
  raptor: {
    name: 'Frenesí Raptor (3s)',
    stat: 'Invulnerable + Embestida guiada [I]',
    desc: 'Te envuelve en energía temporal durante 3s embistiendo con [WASD].'
  },
  scarab: {
    name: 'Escudo Escarabajo [I]',
    stat: '+2 Coraza dorada protectora',
    desc: 'Recubre hasta 2 corazones con coraza que absorbe golpes antes de herirte.'
  },
  colossus: {
    name: 'Lluvia de Meteoros [I]',
    stat: 'Dispara hasta 5 rocas guiadas',
    desc: 'Lanza las rocas de tu órbita contra el enemigo más cercano.'
  },
  greatsword: {
    name: 'Tormenta de Filo [I]',
    stat: '8 Ondas cortantes + Barrido',
    desc: 'Libera un anillo de 8 ondas de aire y destruye proyectiles cercanos.'
  },
  architect: {
    name: 'Energía Viviente (3s) [I]',
    stat: 'Rayo continuo perforante',
    desc: 'Dispara un haz devastador durante 3s que pulveriza obstáculos y jefes.'
  }
};

const ITEM_DEFINITIONS = {
  wild_fruit: {
    name: 'Fruta Silvestre',
    icon: '🍎',
    stat: 'Cura +2 ♥',
    desc: 'Fruto prehistórico rico en nutrientes. Restaura 2 corazones al instante.',
    use: () => {
      if (player.hp >= player.maxHp) {
        showMessage('Ya tienes todos tus corazones al máximo.', 120);
        return false;
      }
      player.hp = Math.min(player.maxHp, player.hp + 2);
      playSound('heal');
      showMessage('¡Consumiste Fruta Silvestre! (+2 ♥)', 150);
      return true;
    }
  },
  arena_ration: {
    name: 'Ración del Coliseo',
    icon: '🍖',
    stat: 'Cura +2 ♥ y +1 🛡️',
    desc: 'Provisiones de gladiador. Recupera vida y refuerza tu armadura.',
    use: () => {
      if (player.hp >= player.maxHp && player.armor >= player.maxArmor) {
        showMessage('Tu salud y armadura ya están al máximo.', 120);
        return false;
      }
      player.hp = Math.min(player.maxHp, player.hp + 2);
      player.armor = Math.min(player.maxArmor, (player.armor || 0) + 1);
      playSound('heal');
      showMessage('¡Ración del Coliseo consumida! (+2 ♥ y +1 🛡️)', 150);
      return true;
    }
  },
  battery_cell: {
    name: 'Celda Cronos',
    icon: '🔋',
    stat: '+50% Batería Wi-Fi',
    desc: 'Batería portátil de emergencia para el escáner y pulsos temporales.',
    use: () => {
      if (player.battery >= 100) {
        showMessage('La batería de Cronos OS ya está al 100%.', 120);
        return false;
      }
      player.battery = Math.min(100, player.battery + 50);
      playSound('recharge');
      showMessage('¡Celda Cronos utilizada! (+50% Batería)', 150);
      return true;
    }
  },
  chrono_core: {
    name: 'Núcleo de Sobrecarga',
    icon: '💠',
    stat: '+100% Energía Especial',
    desc: 'Condensador de anomalía que llena al máximo tu barra de Súper [I].',
    use: () => {
      if (unlockedSpecials.length === 0) {
        showMessage('Aún no has absorbido ninguna habilidad especial.', 130);
        return false;
      }
      if (specialEnergy >= specialMaxEnergy) {
        showMessage('Tu Energía Especial ya está al 100%.', 120);
        return false;
      }
      specialEnergy = specialMaxEnergy;
      playTone(820, 'sine', 0.16, 0.14, 1240);
      showMessage('¡Núcleo de Sobrecarga activado! Energía Especial al 100%.', 150);
      return true;
    }
  }
};

function addItemToInventory(itemId, qty = 1) {
  if (!Array.isArray(inventory)) inventory = [];
  const existing = inventory.find(entry => entry.id === itemId);
  if (existing) {
    existing.qty += qty;
  } else {
    inventory.push({ id: itemId, qty });
  }
}

// Dibuja la miniatura visual de cada arma dentro del inventario
function drawWeaponPreviewIcon(weaponId, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);

  if (weaponId === 'spear') {
    // Palo de madera + atadura de cuero + punta de sílex tallada
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-18, -2, 24, 4);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-18, -1, 24, 1);
    // Atadura de cuero
    ctx.fillStyle = '#d97706';
    ctx.fillRect(5, -3, 4, 6);
    // Punta de piedra sílex afilada
    ctx.fillStyle = '#64748b';
    ctx.fillRect(9, -4, 5, 8);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(14, -3, 4, 6);
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(18, -1.5, 4, 3);
  } else if (weaponId === 'sword') {
    // Espada de bronce clásica
    ctx.rotate(-Math.PI / 4);
    ctx.fillStyle = '#92400e';
    ctx.fillRect(-16, -2, 6, 4);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(-10, -7, 3, 14);
    ctx.fillStyle = '#d97706';
    ctx.fillRect(-7, -3, 21, 6);
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(-7, -1, 20, 2);
    ctx.fillStyle = '#f59e0b';
    ctx.fillRect(14, -2, 4, 4);
  } else if (weaponId === 'greatsword') {
    // Espadón estilo Buster Sword (Cloud FFVII)
    ctx.rotate(-Math.PI / 4);
    // Pomo y empuñadura roja/acero
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(-19, -2.5, 3, 5);
    ctx.fillStyle = '#991b1b';
    ctx.fillRect(-16, -2, 6, 4);
    // Guarda metálica gruesa
    ctx.fillStyle = '#475569';
    ctx.fillRect(-10, -8, 4, 16);
    // Hoja ancha oscura + filo plateado inferior
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(-6, -6, 22, 8);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-6, 2, 22, 4);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(-6, 4, 22, 2);
    // Punta biselada
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(16, -4, 4, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(16, 2, 5, 3);
    ctx.fillRect(20, -1, 3, 4);
    // 2 ranuras de materia
    ctx.fillStyle = '#00f5d4';
    ctx.fillRect(-3, -3, 3, 3);
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(2, -3, 3, 3);
  } else if (weaponId === 'sling') {
    // Honda primitiva de cuero con piedra en el centro
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.quadraticCurveTo(-2, 14, 14, -10);
    ctx.stroke();

    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(-14, -10);
    ctx.quadraticCurveTo(-2, 11, 14, -10);
    ctx.stroke();

    // Bolsa de cuero y piedra
    ctx.fillStyle = '#78350f';
    ctx.fillRect(-5, 0, 10, 6);
    ctx.fillStyle = '#cbd5e1';
    ctx.fillRect(-3, -1, 6, 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(-2, 0, 2, 2);
  }

  ctx.restore();
}

function getActiveMenuEntries() {
  // Pestaña 0: ARMAMENTO
  if (menuTabIndex === 0) {
    return unlockedWeapons.map((wId) => ({
      kind: 'weapon',
      id: wId,
      equipped: equippedWeapon === wId,
      title: wId === 'sling' ? `${WEAPON_CATALOG[wId].name} (${slingAmmo} piedras)` : WEAPON_CATALOG[wId].name,
      stat: WEAPON_CATALOG[wId].stat,
      desc: WEAPON_CATALOG[wId].desc
    }));
  }

  // Pestaña 1: HABILIDADES ESPECIALES [I]
  if (menuTabIndex === 1) {
    return unlockedSpecials.map((sId) => ({
      kind: 'special',
      id: sId,
      equipped: equippedSpecial === sId,
      title: SPECIAL_CATALOG[sId].name,
      stat: SPECIAL_CATALOG[sId].stat,
      desc: SPECIAL_CATALOG[sId].desc
    }));
  }

  // Pestaña 2: PASIVAS Y HERRAMIENTAS
  if (menuTabIndex === 2) {
    const list = [];
    if (hasPickaxe) {
      list.push({
        kind: 'passive',
        id: 'pickaxe',
        equipped: true,
        title: 'Pico de Minero [Q]',
        stat: 'Herramienta pasiva  |  +3 Piedras por roca',
        desc: 'Permite picar rocas agrietadas acercándote y pulsando [Q].'
      });
    }
    if (hasRaptorDash) {
      list.push({
        kind: 'passive',
        id: 'raptor_dash',
        equipped: true,
        title: 'Arremetida Raptor',
        stat: 'Doble toque direccional',
        desc: 'Impulso veloz con breve invulnerabilidad para esquivar ataques.'
      });
    }
    if (hasColossusOrbit) {
      list.push({
        kind: 'passive',
        id: 'colossus_orbit',
        equipped: true,
        title: 'Órbita de Rocas del Coloso',
        stat: 'Escudo orbital automático',
        desc: '5 rocas giran alrededor tuyo dañando y repeliendo enemigos cercanos.'
      });
    }
    if (hasLivingEnergy) {
      list.push({
        kind: 'passive',
        id: 'living_energy',
        equipped: true,
        title: 'Energía Viviente',
        stat: 'Regeneración celular (+1 ♥ / 7s)',
        desc: 'Tu cuerpo absorbe energía temporal y regenera salud lentamente.'
      });
    }
    return list;
  }

  // Pestaña 3: BOLSA DE ÍTEMS
  if (menuTabIndex === 3) {
    return (inventory || [])
      .filter(entry => entry.qty > 0 && ITEM_DEFINITIONS[entry.id])
      .map((entry) => {
        const def = ITEM_DEFINITIONS[entry.id];
        return {
          kind: 'item',
          id: entry.id,
          qty: entry.qty,
          equipped: false,
          title: `${def.icon} ${def.name}  x${entry.qty}`,
          stat: def.stat,
          desc: def.desc
        };
      });
  }

  // Pestaña 4: PISTAS DE LA HISTORIA
  return collectedClues.map((c, idx) => ({
    kind: 'clue',
    id: c.label,
    equipped: true,
    title: `ARCHIVO #${idx + 1}: ${c.label}  (${c.era})`,
    stat: 'Registro histórico verificado en Cronos OS',
    desc: c.text
  }));
}

function executeMenuSelection() {
  const entries = getActiveMenuEntries();
  if (entries.length === 0) return;
  const idx = Math.max(0, Math.min(menuItemIndex, entries.length - 1));
  const selected = entries[idx];

  if (selected.kind === 'weapon') {
    equippedWeapon = selected.id;
    playTone(640, 'triangle', 0.08, 0.12);
    showMessage(`Equipado: ${WEAPON_CATALOG[selected.id].name}`, 110);
  } else if (selected.kind === 'special') {
    equippedSpecial = selected.id;
    playTone(720, 'triangle', 0.08, 0.12);
    showMessage(`Súper equipada: ${SPECIAL_CATALOG[selected.id].name}`, 110);
  } else if (selected.kind === 'item') {
    const def = ITEM_DEFINITIONS[selected.id];
    if (def && def.use()) {
      const slot = inventory.find(it => it.id === selected.id);
      if (slot) {
        slot.qty--;
        if (slot.qty <= 0) {
          inventory = inventory.filter(it => it.qty > 0);
          menuItemIndex = Math.max(0, menuItemIndex - 1);
        }
      }
    }
  }
}

function handlePhoneMenuKey(key) {
  if (key === 'a' || key === 'arrowleft') {
    menuTabIndex = (menuTabIndex - 1 + MENU_TABS.length) % MENU_TABS.length;
    menuItemIndex = 0;
    playTone(520, 'triangle', 0.05, 0.08);
    return;
  }
  if (key === 'd' || key === 'arrowright') {
    menuTabIndex = (menuTabIndex + 1) % MENU_TABS.length;
    menuItemIndex = 0;
    playTone(600, 'triangle', 0.05, 0.08);
    return;
  }

  const entries = getActiveMenuEntries();
  if (key === 'w' || key === 'arrowup') {
    if (entries.length > 0) {
      menuItemIndex = (menuItemIndex - 1 + entries.length) % entries.length;
      playTone(580, 'sine', 0.04, 0.06);
    }
    return;
  }
  if (key === 's' || key === 'arrowdown') {
    if (entries.length > 0) {
      menuItemIndex = (menuItemIndex + 1) % entries.length;
      playTone(540, 'sine', 0.04, 0.06);
    }
    return;
  }
  if (key === 'enter' || key === 'j' || key === ' ') {
    executeMenuSelection();
  }
}

canvas.addEventListener('pointerdown', (e) => {
  if (gameState !== 'phone') return;
  const rect = canvas.getBoundingClientRect();
  const scaleX = canvas.width / rect.width;
  const scaleY = canvas.height / rect.height;
  const mx = (e.clientX - rect.left) * scaleX;
  const my = (e.clientY - rect.top) * scaleY;

  for (let i = 0; i < menuClickAreas.length; i++) {
    const area = menuClickAreas[i];
    if (mx >= area.x && mx <= area.x + area.w && my >= area.y && my <= area.y + area.h) {
      area.onClick();
      break;
    }
  }
});

function drawPhoneMenu() {
  menuClickAreas = [];
  const panelW = 680;
  const panelH = 476;
  const left = canvas.width / 2 - panelW / 2;
  const top = canvas.height / 2 - panelH / 2;

  ctx.fillStyle = 'rgba(9, 13, 22, 0.85)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(left, top, panelW, panelH);
  ctx.strokeStyle = '#00f5d4';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(left, top, panelW, panelH);

  // Encabezado
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(left + 10, top + 10, panelW - 20, 38);
  ctx.fillStyle = '#00f5d4';
  ctx.font = 'bold 13px monospace';
  ctx.fillText('CRONOS OS  —  EQUIPO, HABILIDADES Y ARCHIVOS', left + 20, top + 33);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '12px monospace';
  ctx.fillText(`♥ ${player.hp}/${player.maxHp}  🛡️ ${player.armor || 0}  ⚡ ${Math.floor(specialEnergy)}%  🔋 ${player.battery}%`, left + 390, top + 33);

  // Barra de 5 Pestañas
  const tabW = (panelW - 28) / MENU_TABS.length;
  MENU_TABS.forEach((tab, idx) => {
    const tx = left + 14 + idx * tabW;
    const ty = top + 56;
    const isSel = idx === menuTabIndex;

    ctx.fillStyle = isSel ? '#0284c7' : '#1e293b';
    ctx.fillRect(tx, ty, tabW - 4, 32);
    ctx.strokeStyle = isSel ? '#38bdf8' : '#334155';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(tx, ty, tabW - 4, 32);

    ctx.textAlign = 'center';
    ctx.fillStyle = isSel ? '#ffffff' : '#94a3b8';
    ctx.font = 'bold 10px monospace';
    ctx.fillText(tab.label, tx + (tabW - 4) / 2, ty + 20);
    ctx.textAlign = 'left';

    menuClickAreas.push({
      x: tx,
      y: ty,
      w: tabW - 4,
      h: 32,
      onClick: () => {
        menuTabIndex = idx;
        menuItemIndex = 0;
        playTone(580, 'triangle', 0.05, 0.08);
      }
    });
  });

  // Lista de elementos
  const entries = getActiveMenuEntries();
  if (menuItemIndex >= entries.length) menuItemIndex = Math.max(0, entries.length - 1);

  if (entries.length === 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '13px monospace';
    ctx.textAlign = 'center';
    const emptyMsgs = [
      'No tienes armas adicionales todavía.',
      'Derrota jefes para absorber habilidades especiales [I].',
      'Aún no has adquirido habilidades pasivas o herramientas.',
      'Tu bolsa está vacía. Recoge frutas o provisiones en el mapa.',
      'Aún no has recuperado pistas de la historia.'
    ];
    ctx.fillText(emptyMsgs[menuTabIndex], canvas.width / 2, top + 215);
    ctx.textAlign = 'left';
  } else {
    const visibleRows = 4;
    const startIdx = Math.max(0, Math.min(menuItemIndex - 1, entries.length - visibleRows));
    const slice = entries.slice(startIdx, startIdx + visibleRows);

    slice.forEach((entry, i) => {
      const realIdx = startIdx + i;
      const isCursor = realIdx === menuItemIndex;
      const ry = top + 100 + i * 69;
      const rx = left + 16;
      const rw = panelW - 32;
      const rh = 61;

      ctx.fillStyle = isCursor ? '#1e293b' : 'rgba(30, 41, 59, 0.55)';
      ctx.fillRect(rx, ry, rw, rh);
      ctx.strokeStyle = isCursor ? '#facc15' : (entry.equipped ? '#00f5d4' : '#334155');
      ctx.lineWidth = isCursor ? 2 : 1;
      ctx.strokeRect(rx, ry, rw, rh);

      let textOffsetX = 12;

      // Si es un arma, dibuja su recuadro con el diseño visual del arma
      if (entry.kind === 'weapon') {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(rx + 8, ry + 8, 45, 45);
        ctx.strokeStyle = entry.equipped ? '#00f5d4' : '#475569';
        ctx.lineWidth = 1;
        ctx.strokeRect(rx + 8, ry + 8, 45, 45);
        drawWeaponPreviewIcon(entry.id, rx + 30.5, ry + 30.5);
        textOffsetX = 62;
      }

      ctx.fillStyle = isCursor ? '#facc15' : '#f8fafc';
      ctx.font = 'bold 12px monospace';
      const prefix = isCursor ? '▶ ' : '';
      ctx.fillText(prefix + entry.title, rx + textOffsetX, ry + 20);

      ctx.fillStyle = '#38bdf8';
      ctx.font = '11px monospace';
      ctx.fillText(entry.stat, rx + textOffsetX, ry + 37);

      ctx.fillStyle = '#cbd5e1';
      ctx.font = '10px monospace';
      const maxChars = entry.kind === 'weapon' ? 66 : 76;
      const descTxt = entry.desc.length > maxChars ? entry.desc.slice(0, maxChars) + '...' : entry.desc;
      ctx.fillText(descTxt, rx + textOffsetX, ry + 52);

      if (entry.kind === 'weapon' || entry.kind === 'special') {
        ctx.fillStyle = entry.equipped ? '#00f5d4' : '#f59e0b';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(entry.equipped ? '✔ EQUIPADO' : '[ENTER] EQUIPAR', rx + rw - 14, ry + 22);
        ctx.textAlign = 'left';
      } else if (entry.kind === 'item') {
        ctx.fillStyle = '#4ade80';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('[ENTER] USAR', rx + rw - 14, ry + 22);
        ctx.textAlign = 'left';
      } else if (entry.kind === 'passive') {
        ctx.fillStyle = '#a855f7';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'right';
        ctx.fillText('ACTIVA', rx + rw - 14, ry + 22);
        ctx.textAlign = 'left';
      }

      menuClickAreas.push({
        x: rx,
        y: ry,
        w: rw,
        h: rh,
        onClick: () => {
          menuItemIndex = realIdx;
          executeMenuSelection();
        }
      });
    });
  }

  // Pie de ayuda + botón cerrar
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(left + 10, top + panelH - 42, panelW - 20, 32);
  ctx.fillStyle = '#94a3b8';
  ctx.font = '11px monospace';
  ctx.fillText('[A/D]: Pestaña   [W/S]: Elegir   [ENTER/J]: Equipar o Usar   [M/TAB]: Volver', left + 20, top + panelH - 22);

  const closeX = left + panelW - 96;
  const closeY = top + panelH - 38;
  ctx.fillStyle = '#dc2626';
  ctx.fillRect(closeX, closeY, 80, 24);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('CERRAR', closeX + 40, closeY + 16);
  ctx.textAlign = 'left';

  menuClickAreas.push({
    x: closeX,
    y: closeY,
    w: 80,
    h: 24,
    onClick: () => {
      gameState = 'playing';
      playTone(440, 'sine', 0.08, 0.1);
    }
  });
}
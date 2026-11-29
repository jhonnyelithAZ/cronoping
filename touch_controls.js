// touch_controls.js - Controles táctiles en pantalla para móvil y tablet
(function () {
  function emitKeyEvent(type, key, code) {
    const ev = new KeyboardEvent(type, {
      key: key,
      code: code || key,
      bubbles: true,
      cancelable: true
    });
    window.dispatchEvent(ev);
  }

  function createTouchUI() {
    const isTouchDevice = ('ontouchstart' in window) || (navigator.maxTouchPoints > 0);

    // Botón alternador para probar desde PC o esconder en pantalla
    const toggleBtn = document.createElement('button');
    toggleBtn.id = 'touch-toggle-btn';
    toggleBtn.textContent = isTouchDevice ? '🎮 OCULTAR' : '🎮 MANDO';
    document.body.appendChild(toggleBtn);

    const root = document.createElement('div');
    root.id = 'touch-controls';
    if (isTouchDevice) root.classList.add('active');

    root.innerHTML = `
      <div class="top-mobile-bar">
        <button class="mini-pill-btn" id="btn-phone">📱 CEL</button>
        <button class="mini-pill-btn" id="btn-retry">↻ [R]</button>
      </div>

      <div class="dpad-zone" id="dpad-zone">
        <div class="dpad-btn" id="btn-up" data-key="w" data-code="KeyW">▲</div>
        <div class="dpad-btn" id="btn-down" data-key="s" data-code="KeyS">▼</div>
        <div class="dpad-btn" id="btn-left" data-key="a" data-code="KeyA">◀</div>
        <div class="dpad-btn" id="btn-right" data-key="d" data-code="KeyD">▶</div>
      </div>

      <div class="action-zone">
        <div class="act-btn" id="btn-weapon">⚔️<br>ARMA</div>
        <div class="act-btn" id="btn-pickaxe">⛏️<br>PICAR</div>
        <div class="act-btn" id="btn-pulse">📡<br>PULSO</div>
        <div class="act-btn" id="btn-cycle-sp">🔄<br>ESP</div>
        <div class="act-btn" id="btn-special">⚡<br>SÚPER</div>
        <div class="act-btn" id="btn-attack">🗡️<br>ATACAR</div>
      </div>
    `;
    document.body.appendChild(root);

    toggleBtn.addEventListener('click', () => {
      const active = root.classList.toggle('active');
      toggleBtn.textContent = active ? '🎮 OCULTAR' : '🎮 MANDO';
    });

    // --- 1. LÓGICA DE CRUCETA CON DESLIZAMIENTO MULTITOUCH ---
    const dpadZone = document.getElementById('dpad-zone');
    const dirButtons = [
      document.getElementById('btn-up'),
      document.getElementById('btn-down'),
      document.getElementById('btn-left'),
      document.getElementById('btn-right')
    ];

    let activeDpadPointer = null;
    let currentDpadBtn = null;

    function releaseCurrentDir() {
      if (!currentDpadBtn) return;
      const k = currentDpadBtn.dataset.key;
      const c = currentDpadBtn.dataset.code;
      currentDpadBtn.classList.remove('pressed');
      if (typeof keys !== 'undefined') keys[k] = false;
      emitKeyEvent('keyup', k, c);
      currentDpadBtn = null;
    }

    function pressDirButton(btn) {
      if (currentDpadBtn === btn) return;
      releaseCurrentDir();
      if (!btn) return;
      currentDpadBtn = btn;
      btn.classList.add('pressed');
      const k = btn.dataset.key;
      const c = btn.dataset.code;
      if (typeof keys !== 'undefined') keys[k] = true;
      emitKeyEvent('keydown', k, c);
    }

    function getDirBtnAtPoint(clientX, clientY) {
      const rect = dpadZone.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = clientX - cx;
      const dy = clientY - cy;
      if (Math.hypot(dx, dy) < 12) return null;
      if (Math.abs(dx) > Math.abs(dy)) {
        return dx < 0 ? dirButtons[2] : dirButtons[3];
      } else {
        return dy < 0 ? dirButtons[0] : dirButtons[1];
      }
    }

    dpadZone.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      activeDpadPointer = e.pointerId;
      dpadZone.setPointerCapture(e.pointerId);
      pressDirButton(getDirBtnAtPoint(e.clientX, e.clientY));
    });

    dpadZone.addEventListener('pointermove', (e) => {
      if (e.pointerId !== activeDpadPointer) return;
      e.preventDefault();
      pressDirButton(getDirBtnAtPoint(e.clientX, e.clientY));
    });

    const endDpad = (e) => {
      if (e.pointerId !== activeDpadPointer) return;
      e.preventDefault();
      activeDpadPointer = null;
      releaseCurrentDir();
    };
    dpadZone.addEventListener('pointerup', endDpad);
    dpadZone.addEventListener('pointercancel', endDpad);

    // --- 2. BOTONES DE ACCIÓN INDEPENDIENTES (MULTITOUCH) ---
    function bindActionButton(id, onPress, onRelease) {
      const el = document.getElementById(id);
      if (!el) return;
      let pointerId = null;

      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        if (pointerId !== null) return;
        pointerId = e.pointerId;
        el.setPointerCapture(e.pointerId);
        el.classList.add('pressed');
        onPress();
      });

      const release = (e) => {
        if (e.pointerId !== pointerId) return;
        e.preventDefault();
        pointerId = null;
        el.classList.remove('pressed');
        if (onRelease) onRelease();
      };

      el.addEventListener('pointerup', release);
      el.addEventListener('pointercancel', release);
    }

    // Atacar normal (J)
    bindActionButton(
      'btn-attack',
      () => {
        if (typeof keys !== 'undefined') keys['j'] = true;
        emitKeyEvent('keydown', 'j', 'KeyJ');
      },
      () => {
        if (typeof keys !== 'undefined') keys['j'] = false;
        emitKeyEvent('keyup', 'j', 'KeyJ');
      }
    );

    // Súper ataque (I)
    bindActionButton(
      'btn-special',
      () => emitKeyEvent('keydown', 'i', 'KeyI'),
      () => emitKeyEvent('keyup', 'i', 'KeyI')
    );

    // Cambiar Súper ataque (Z)
    bindActionButton(
      'btn-cycle-sp',
      () => emitKeyEvent('keydown', 'z', 'KeyZ'),
      () => emitKeyEvent('keyup', 'z', 'KeyZ')
    );

    // Pulso Wi-Fi / Escanear / Aceptar en menú o desbloqueo (Espacio)
    bindActionButton(
      'btn-pulse',
      () => emitKeyEvent('keydown', ' ', 'Space'),
      () => emitKeyEvent('keyup', ' ', 'Space')
    );

    // Picar roca (Q)
    bindActionButton(
      'btn-pickaxe',
      () => emitKeyEvent('keydown', 'q', 'KeyQ'),
      () => emitKeyEvent('keyup', 'q', 'KeyQ')
    );

    // Rotar arma desbloqueada (1 -> 2 -> 3)
    bindActionButton('btn-weapon', () => {
      if (typeof unlockedWeapons === 'undefined' || unlockedWeapons.length <= 1) {
        emitKeyEvent('keydown', '1', 'Digit1');
        return;
      }
      const order = ['spear', 'sword', 'greatsword', 'sling'].filter(w => unlockedWeapons.includes(w));
      const idx = order.indexOf(equippedWeapon);
      const next = order[(idx + 1) % order.length];
      const keyMap = { spear: '1', sword: '2', greatsword: '2', sling: '3' };
      const k = keyMap[next] || '1';
      emitKeyEvent('keydown', k, `Digit${k}`);
    });

    // Celular Cronos (M)
    bindActionButton('btn-phone', () => {
      emitKeyEvent('keydown', 'm', 'KeyM');
    });

    // Reintentar en Game Over / Victoria (R)
    bindActionButton('btn-retry', () => {
      emitKeyEvent('keydown', 'r', 'KeyR');
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createTouchUI);
  } else {
    createTouchUI();
  }
})();
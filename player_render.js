// player_render.js — Renderizado animado con sprites PNG del protagonista + armas pixel-art
window.HERO_PNG_ACTIVE = true;

(function () {
  const SPRITE_NAMES = [
    'idle_down', 'idle_front', 'idle_side', 'idle_alt',
    'walk_down_0', 'walk_down_1', 'walk_down_2', 'walk_down_3',
    'walk_up_0', 'walk_up_1', 'walk_up_2', 'walk_up_3',
    'walk_side_0', 'walk_side_1', 'walk_side_2', 'walk_side_3', 'walk_side_4',
    'dash_down_0', 'dash_down_1', 'dash_side_0', 'dash_side_1',
    'atk_down_0', 'atk_down_1', 'atk_side_0', 'atk_up_0', 'atk_side_1', 'atk_side_2', 'atk_recover',
    'cast_down_0', 'cast_down_1', 'cast_side_0', 'cast_up_0', 'cast_side_1', 'cast_side_2', 'cast_recover',
    'win_0', 'win_1', 'win_2', 'dead_0', 'dead_1'
  ];

  const HERO_IMGS = {};
  SPRITE_NAMES.forEach((name) => {
    const img = new Image();
    img.onload = () => { HERO_IMGS[name] = img; };
    img.src = `assest/sprites/hero/${name}.png`;
  });

  function resolveFrame(key, fallback, flipX) {
    if (HERO_IMGS[key] && HERO_IMGS[key].complete && HERO_IMGS[key].naturalWidth > 0) {
      return { img: HERO_IMGS[key], flipX };
    }
    if (fallback && HERO_IMGS[fallback] && HERO_IMGS[fallback].complete && HERO_IMGS[fallback].naturalWidth > 0) {
      return { img: HERO_IMGS[fallback], flipX };
    }
    return { img: HERO_IMGS.idle_down, flipX };
  }

  function pickHeroFrame() {
    let key = 'idle_down';
    let fallback = 'idle_down';
    let flipX = player.facing === 'left';
    const isSide = player.facing === 'left' || player.facing === 'right';
    const isUp = player.facing === 'up';

    // 1. Derrota
    if (player.hp <= 0) {
      key = 'dead_1';
      fallback = 'dead_0';
      flipX = false;
    }
    // 2. Rayo de Energía Viviente (Kamehameha [I])
    else if (typeof kamehameha !== 'undefined' && kamehameha.active) {
      if (isSide) {
        key = Math.floor(frameCount / 6) % 2 === 0 ? 'cast_side_1' : 'cast_side_2';
      } else if (isUp) {
        key = 'cast_up_0';
      } else {
        key = Math.floor(frameCount / 6) % 2 === 0 ? 'cast_down_0' : 'cast_down_1';
      }
    }
    // 3. Pose de acción / ataque cuerpo a cuerpo (el arma pixel-art se dibuja encima)
    else if (typeof attack !== 'undefined' && attack.active) {
      const progress = 1 - (attack.timer / 14);
      if (isSide) {
        key = progress < 0.35 ? 'atk_side_0' : (progress < 0.8 ? 'atk_side_1' : 'atk_side_2');
      } else if (isUp) {
        key = 'atk_up_0';
        fallback = 'walk_up_1';
      } else {
        key = progress < 0.5 ? 'atk_down_0' : 'atk_down_1';
      }
    }
    // 4. Disparo a distancia (Honda [J])
    else if (typeof slingCooldown !== 'undefined' && slingCooldown > 18) {
      if (isSide) key = 'cast_side_1';
      else if (isUp) key = 'cast_up_0';
      else key = 'cast_down_1';
    }
    // 5. Dash o Frenesí del Raptor [C]
    else if ((typeof dash !== 'undefined' && dash.timer > 0) ||
             (typeof raptorFrenzyTimer !== 'undefined' && raptorFrenzyTimer > 0)) {
      const f = Math.floor(frameCount / 4) % 2;
      key = isSide ? (f === 0 ? 'dash_side_0' : 'dash_side_1') : (f === 0 ? 'dash_down_0' : 'dash_down_1');
    }
    // 6. Caminar en 4 direcciones
    else if (player.isMoving) {
      const step = Math.floor(frameCount / 7) % 4;
      if (isUp) {
        key = `walk_up_${step}`;
        fallback = 'walk_up_0';
      } else if (isSide) {
        const sideCycle = ['walk_side_0', 'idle_side', 'walk_side_2', 'idle_side'];
        key = sideCycle[step];
        fallback = 'idle_side';
      } else {
        key = `walk_down_${step}`;
        fallback = 'walk_down_0';
      }
    }
    // 7. Reposo
    else {
      const breath = Math.floor(frameCount / 26) % 2;
      if (isUp) key = 'walk_up_0';
      else if (isSide) key = 'idle_side';
      else key = breath === 0 ? 'idle_down' : 'idle_front';
    }

    return resolveFrame(key, fallback, flipX);
  }

  window.drawPlayer = function () {
    if (typeof raptorFrenzyTimer !== 'undefined' && raptorFrenzyTimer > 0) {
      raptorTrail.forEach((t) => {
        const alpha = (t.life / 16) * 0.42;
        ctx.fillStyle = `rgba(0, 245, 212, ${alpha})`;
        ctx.fillRect(t.x, t.y, player.size, player.size);
      });
      const cx = player.x + player.size / 2;
      const cy = player.y + player.size / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 22, 0, Math.PI * 2);
      ctx.strokeStyle = '#00f5d4';
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }

    if (typeof dash !== 'undefined' && dash.timer > 0) {
      ctx.fillStyle = 'rgba(0, 245, 212, 0.35)';
      ctx.fillRect(player.x - dash.dirX * 10, player.y - dash.dirY * 10, player.size, player.size);
      ctx.fillStyle = 'rgba(0, 245, 212, 0.18)';
      ctx.fillRect(player.x - dash.dirX * 20, player.y - dash.dirY * 20, player.size, player.size);
    }

    if (player.invincibleTimer > 0 &&
        (!dash || dash.timer === 0) &&
        (!raptorFrenzyTimer || raptorFrenzyTimer === 0) &&
        Math.floor(frameCount / 4) % 2 === 0) {
      return;
    }

    ctx.fillStyle = 'rgba(0, 0, 0, 0.38)';
    ctx.beginPath();
    ctx.ellipse(player.x + player.size / 2, player.y + player.size - 1, 11, 4, 0, 0, Math.PI * 2);
    ctx.fill();

    const { img, flipX } = pickHeroFrame();

    if (img && img.complete && img.naturalWidth > 0) {
      // Lienzo 80x64 escalado a alto=44px, ancho=55px con tamaño constante en todas las poses
      const renderH = 44;
      const renderW = 55;
      const cx = player.x + player.size / 2;
      const footY = player.y + player.size + 2;

      ctx.save();
      ctx.translate(cx, footY);
      if (flipX) ctx.scale(-1, 1);
      ctx.drawImage(img, -renderW / 2, -renderH, renderW, renderH);
      ctx.restore();
    } else {
      const walkStep = player.isMoving ? Math.floor(frameCount / 8) % 2 : 0;
      let sprite = HERO_DOWN_1, flipFallback = false;
      if (player.facing === 'down') sprite = walkStep === 0 ? HERO_DOWN_1 : HERO_DOWN_2;
      else if (player.facing === 'up') sprite = walkStep === 0 ? HERO_UP_1 : HERO_UP_2;
      else if (player.facing === 'right') sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2;
      else if (player.facing === 'left') { sprite = walkStep === 0 ? HERO_SIDE_1 : HERO_SIDE_2; flipFallback = true; }
      drawCenteredSprite(ctx, sprite, HERO_PALETTE, player.x, player.y, player.size, 2, flipFallback, 0);
    }

    if (player.armor > 0) {
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.75)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(player.x + player.size / 2, player.y + player.size / 2 - 4, 16, 0, Math.PI * 2);
      ctx.stroke();
    }
  };
})();
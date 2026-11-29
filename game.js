function update() {
  frameCount++;

  const targetZoom = gameState === 'ability_unlock' ? 2.3 : 1;
  cameraZoom += (targetZoom - cameraZoom) * 0.18;

  if (gameState === 'ability_unlock') {
    if (unlockedAbilityData && unlockedAbilityData.lockTimer > 0) {
      unlockedAbilityData.lockTimer--;
    }
    return;
  }

  if (gameState !== 'playing') return;
  if (messageTimer > 0) messageTimer--;
  if (colosseumGateTimer > 0) colosseumGateTimer--;
  if (screenShakeTimer > 0) screenShakeTimer--;

  updatePlayerMovementAndPickups();
  updateLivingEnergyAndKamehameha();
  updateEra1Stampede();
  updateEnemies();
  if (typeof updateBossRush === 'function') updateBossRush();
  updatePlayerCombatAndPulse();
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === 'title') {
    drawTitleScreen();
    return;
  }

  ctx.save();
  if (cameraZoom > 1.01) {
    const px = player.x + player.size / 2;
    const py = player.y + player.size / 2;
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-px, -py);
  } else {
    const shakeX = screenShakeTimer > 0 ? (Math.random() - 0.5) * 7 : 0;
    const shakeY = screenShakeTimer > 0 ? (Math.random() - 0.5) * 7 : 0;
    ctx.translate(-camera.x + shakeX, -camera.y + shakeY);
  }

  drawMap();
  if (typeof drawBossRushCity === 'function') drawBossRushCity();
  drawStampede();
  drawBarbedWires();
  drawFruitTree();
  drawPickaxePickup();
  drawSlingshotPickup();
  drawArmorPickup();
  drawArenaHealPickup();
  drawGreatswordPickup();
  drawCharger();
  drawClue();
  drawRift();
  drawPulse();
  drawEnemies();
  drawProjectiles();
  drawEnemyProjectiles();
  drawWeapon();
  drawKamehameha();
  drawPlayer();
  drawOrbitingStones();
  drawMinePromptAndParticles();
  ctx.restore();

  if (gameState === 'ability_unlock') {
    drawAbilityUnlockModal();
    return;
  }

  drawHUD();
  if (typeof drawBossRushHud === 'function') drawBossRushHud();
  if (gameState === 'phone') drawPhoneMenu();
  drawOverlays();
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

gameLoop();
function updateGame() {
  frameCount++;
  if (messageTimer > 0) messageTimer--;
  if (screenShakeTimer > 0) screenShakeTimer--;

  if (gameState === 'ability_unlock') {
    if (unlockedAbilityData && unlockedAbilityData.lockTimer > 0) {
      unlockedAbilityData.lockTimer--;
    }
    return;
  }

  if (gameState !== 'playing') return;

  updatePlayerMovementAndPickups();
  updateLivingEnergyAndKamehameha();

  if (typeof updateBossRush === 'function' && isBossRushActive) {
    updateBossRush();
  } else {
    if (typeof updateEra1Stampede === 'function') updateEra1Stampede();
    if (typeof updateColosseumArena === 'function') updateColosseumArena();
  }

  updateEnemies();
  updatePlayerCombatAndPulse();
}

function renderGame() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === 'title') {
    drawTitleScreen();
    return;
  }

  ctx.save();
  const shakeX = screenShakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
  const shakeY = screenShakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;

  if (cameraZoom !== 1) {
    ctx.translate(canvas.width / 2, canvas.height / 2);
    ctx.scale(cameraZoom, cameraZoom);
    ctx.translate(-canvas.width / 2, -canvas.height / 2);
  }

  ctx.translate(-Math.floor(camera.x) + shakeX, -Math.floor(camera.y) + shakeY);

  drawMap();
  drawStampede();
  drawBarbedWires();
  drawCharger();
  drawFruitTree();
  drawPickaxePickup();
  drawSlingshotPickup();
  drawArmorPickup();
  drawArenaHealPickup();
  drawGreatswordPickup();
  drawMinePromptAndParticles();
  drawClue();
  drawRift();
  drawPulse();
  drawProjectiles();
  drawEnemyProjectiles();
  drawEnemies();
  drawOrbitingStones();
  drawPlayer();
  drawWeapon();
  drawKamehameha();

  if (typeof drawWorldAtmosphere === 'function') {
    drawWorldAtmosphere();
  }

  ctx.restore();

  drawHUD();
  if (typeof drawBossRushHUD === 'function') drawBossRushHUD();
  if (gameState === 'phone') drawPhoneMenu();
  if (gameState === 'ability_unlock') drawAbilityUnlockModal();
  drawOverlays();
}

function gameLoop() {
  updateGame();
  renderGame();
  requestAnimationFrame(gameLoop);
}

gameLoop();
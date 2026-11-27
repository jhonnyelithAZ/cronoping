const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration, volume = 0.12, slideTo = null) {
  if (audioCtx.state === 'suspended') audioCtx.resume();
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + duration);
  gain.gain.setValueAtTime(volume, audioCtx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start();
  osc.stop(audioCtx.currentTime + duration);
}

function playSound(name) {
  if (name === 'pulse') playTone(520, 'sine', 0.25, 0.12, 1040);
  else if (name === 'spear') playTone(260, 'triangle', 0.09, 0.15, 90);
  else if (name === 'sword') playTone(380, 'sawtooth', 0.11, 0.12, 140);
  else if (name === 'sling') playTone(340, 'triangle', 0.1, 0.14, 620);
  else if (name === 'mine') {
    playTone(220, 'square', 0.06, 0.14, 120);
    setTimeout(() => playTone(160, 'triangle', 0.08, 0.12, 70), 60);
  }
  else if (name === 'slam') {
    playTone(110, 'sawtooth', 0.35, 0.2, 35);
    setTimeout(() => playTone(80, 'square', 0.25, 0.16, 30), 80);
  }
  else if (name === 'hit') playTone(150, 'square', 0.1, 0.14, 60);
  else if (name === 'hurt') playTone(200, 'sawtooth', 0.2, 0.15, 70);
  else if (name === 'recharge') playTone(440, 'sine', 0.12, 0.1, 880);
  else if (name === 'roar') playTone(180, 'sawtooth', 0.35, 0.16, 65);
  else if (name === 'dash') playTone(420, 'triangle', 0.18, 0.15, 110);
  else if (name === 'heal') {
    playTone(587, 'sine', 0.12, 0.14);
    setTimeout(() => playTone(880, 'sine', 0.2, 0.15), 100);
  } else if (name === 'clue') {
    playTone(523, 'triangle', 0.12, 0.14);
    setTimeout(() => playTone(659, 'triangle', 0.12, 0.14), 110);
    setTimeout(() => playTone(784, 'triangle', 0.25, 0.16), 220);
  } else if (name === 'portal') {
    playTone(300, 'sine', 0.45, 0.16, 1200);
  }
}
// Gobble Dash — all sound, made with WebAudio and nothing else.
// No audio files are loaded; every gobble, thud and jingle is
// synthesised here, so the game stays silent on the network.
let ctx = null;
let master = null;
let muted = false;

function ensure() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.22;
  master.connect(ctx.destination);
  return ctx;
}

export function unlockAudio() {
  const c = ensure();
  if (c && c.state === 'suspended') c.resume();
}

export function toggleMute() {
  muted = !muted;
  if (master) master.gain.value = muted ? 0 : 0.22;
  return muted;
}

export function isMuted() {
  return muted;
}

function tone(freq, dur, type, slideTo, when = 0) {
  const c = ensure();
  if (!c || muted) return;
  const t0 = c.currentTime + when;
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), t0 + dur);
  gain.gain.setValueAtTime(0.0001, t0);
  gain.gain.exponentialRampToValueAtTime(0.9, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

// The turkey's own voice: three quick descending gobbles.
export function playGobble() {
  tone(340, 0.09, 'square', 180);
  tone(300, 0.09, 'square', 160, 0.1);
  tone(260, 0.14, 'square', 130, 0.2);
}

export function playJump() {
  tone(280, 0.16, 'sine', 620);
}

export function playPickup() {
  tone(880, 0.09, 'triangle', 1180);
  tone(1320, 0.12, 'triangle', 1760, 0.07);
}

export function playFeather() {
  tone(660, 0.1, 'triangle', 990);
  tone(990, 0.1, 'triangle', 1320, 0.09);
  tone(1320, 0.16, 'triangle', 1980, 0.18);
}

export function playThud() {
  tone(140, 0.22, 'sawtooth', 55);
}

export function playHide() {
  tone(520, 0.12, 'sine', 340);
  tone(420, 0.16, 'sine', 260, 0.1);
}

export function playCaught() {
  tone(392, 0.18, 'sawtooth', 380);
  tone(311, 0.18, 'sawtooth', 290, 0.16);
  tone(233, 0.5, 'sawtooth', 110, 0.32);
}

export function playFanfare() {
  const notes = [523, 659, 784, 1047];
  notes.forEach((n, i) => tone(n, 0.22, 'triangle', n, i * 0.13));
}

export function playClick() {
  tone(700, 0.05, 'square', 900);
}

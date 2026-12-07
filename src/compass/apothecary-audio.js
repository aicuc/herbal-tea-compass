/**
 * GuanCao (观草) — Zero-Dependency Synthesized Web Audio Apothecary Soundscape
 * Gentle ceramic teacup splash chimes, wooden astrolabe clicks & harmony bells.
 */

let audioCtx = null;
let muted = false;

function getCtx() {
  if (muted || typeof window === 'undefined') return null;
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctor();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function setApothecaryAudioMuted(flag) {
  muted = Boolean(flag);
}

export function isApothecaryAudioMuted() {
  return muted;
}

/**
 * Ceramic teacup tap + warm water-droplet pitch bend when tossing/dropping an herb.
 */
export function playTeacupSplashChime() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;

  // 1. Water droplet upward pitch bend
  const dropOsc = ctx.createOscillator();
  const dropGain = ctx.createGain();
  dropOsc.type = 'sine';
  dropOsc.frequency.setValueAtTime(310, now);
  dropOsc.frequency.exponentialRampToValueAtTime(620, now + 0.085);
  dropGain.gain.setValueAtTime(0.001, now);
  dropGain.gain.exponentialRampToValueAtTime(0.08, now + 0.015);
  dropGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
  dropOsc.connect(dropGain).connect(ctx.destination);
  dropOsc.start(now);
  dropOsc.stop(now + 0.15);

  // 2. Celadon porcelain rim harmonic
  const rimOsc = ctx.createOscillator();
  const rimGain = ctx.createGain();
  rimOsc.type = 'triangle';
  rimOsc.frequency.setValueAtTime(1046.5, now + 0.02);
  rimGain.gain.setValueAtTime(0.05, now + 0.02);
  rimGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);
  rimOsc.connect(rimGain).connect(ctx.destination);
  rimOsc.start(now + 0.02);
  rimOsc.stop(now + 0.25);
}

/**
 * Soft wooden astrolabe detent tick when scrubbing across 24 Solar Terms.
 */
export function playAstrolabeTick() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(240, now);
  osc.frequency.exponentialRampToValueAtTime(130, now + 0.026);
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.032);
}

/**
 * Soft release tone when flicking an herb medallion out of the teapot.
 */
export function playFlickWhoosh() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(440, now);
  osc.frequency.exponentialRampToValueAtTime(190, now + 0.11);
  gain.gain.setValueAtTime(0.055, now);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
  osc.connect(gain).connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

/**
 * Oriental pentatonic fifth chord when 1-Click Rebalance restores equilibrium.
 */
export function playHarmonyBell() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [528, 792].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const t0 = now + idx * 0.055;
    osc.frequency.setValueAtTime(freq, t0);
    gain.gain.setValueAtTime(0.001, t0);
    gain.gain.exponentialRampToValueAtTime(0.065, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.42);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + 0.44);
  });
}

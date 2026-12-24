// Procedural Web Audio API chimes + optional vibration for workout and sprint timers.

let audioCtx = null;

function getCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    try {
      audioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration = 0.16, startOffset = 0, volume = 0.14) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function triggerFeedback(kind, { soundEnabled = true, vibrationEnabled = true } = {}) {
  if (soundEnabled) {
    if (kind === 'complete') {
      playTone(523.25, 0.14, 0, 0.12);
      playTone(659.25, 0.14, 0.14, 0.12);
      playTone(783.99, 0.24, 0.28, 0.14);
    } else if (kind === 'sprint-go') {
      playTone(740, 0.12, 0, 0.16);
      playTone(987.77, 0.22, 0.13, 0.18);
    } else if (kind === 'tick') {
      playTone(440, 0.07, 0, 0.08);
    } else {
      // rest / phase transition
      playTone(587.33, 0.15, 0, 0.13);
      playTone(880, 0.22, 0.15, 0.13);
    }
  }
  if (vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      if (kind === 'complete') navigator.vibrate([80, 60, 120]);
      else if (kind === 'sprint-go') navigator.vibrate([120, 40, 120]);
      else if (kind === 'tick') navigator.vibrate(25);
      else navigator.vibrate(70);
    } catch {
      // Ignore vibration errors on unsupported devices
    }
  }
}

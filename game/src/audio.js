// Turkey Trot — synthesized sound effects, no audio files.
// One job: every gobble, ding and thud is built from oscillators at run time,
// so the game ships zero audio assets and never touches the network.
export function createAudio() {
  let ctx = null;
  let muted = false;

  function ensure() {
    if (ctx) {
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
      return ctx;
    }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    } catch {
      ctx = null;
    }
    return ctx;
  }

  // A short tone with an attack/decay envelope. type is an oscillator shape.
  function blip(freqA, freqB, seconds, type, volume) {
    if (muted) return;
    const ac = ensure();
    if (!ac) return;
    try {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const now = ac.currentTime;
      osc.type = type;
      osc.frequency.setValueAtTime(freqA, now);
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqB), now + seconds);
      gain.gain.setValueAtTime(volume, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + seconds);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + seconds + 0.02);
    } catch {
      // Sound is garnish; a blocked AudioContext must never break the game.
    }
  }

  function gobble() {
    // Two quick descending clucks, the turkey's signature.
    blip(520, 300, 0.09, 'square', 0.08);
    setTimeout(() => blip(460, 260, 0.11, 'square', 0.08), 90);
  }

  return {
    unlock() {
      ensure();
    },
    get muted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    jump() {
      blip(300, 520, 0.12, 'sine', 0.1);
    },
    pickup() {
      blip(880, 1320, 0.12, 'sine', 0.12);
    },
    feather() {
      blip(660, 990, 0.1, 'triangle', 0.12);
      setTimeout(() => blip(990, 1320, 0.14, 'triangle', 0.1), 80);
    },
    thud() {
      blip(140, 55, 0.22, 'sawtooth', 0.16);
    },
    caught() {
      blip(420, 90, 0.6, 'sawtooth', 0.14);
    },
    escaped() {
      [523, 659, 784, 1047].forEach((freq, i) => {
        setTimeout(() => blip(freq, freq, 0.16, 'triangle', 0.12), i * 110);
      });
    },
    click() {
      blip(700, 700, 0.05, 'square', 0.06);
    },
    gobble,
  };
}

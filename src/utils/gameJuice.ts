export type JuiceBurstKind = 'cash' | 'xp' | 'crit' | 'levelup' | 'boss' | 'loss';

export interface JuicePopupEvent {
  id: string;
  label: string;
  sublabel?: string;
  kind: JuiceBurstKind;
  confetti?: boolean;
}

type JuiceListener = (ev: JuicePopupEvent) => void;

const listeners = new Set<JuiceListener>();

export function subscribeGameJuice(fn: JuiceListener): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function triggerHaptic(pattern: number | number[] = 14) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported environments
    }
  }
}

export function emitGameJuice(
  label: string,
  kind: JuiceBurstKind = 'cash',
  opts?: { sublabel?: string; confetti?: boolean; playSynth?: boolean }
) {
  const ev: JuicePopupEvent = {
    id: `juice_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    label,
    sublabel: opts?.sublabel,
    kind,
    confetti: opts?.confetti ?? (kind === 'levelup' || kind === 'boss'),
  };
  listeners.forEach((fn) => fn(ev));
  if (opts?.playSynth !== false) {
    playArcadeChord(kind);
  }
  if (kind === 'levelup' || kind === 'boss') {
    triggerHaptic([18, 35, 28]);
  } else if (kind === 'cash' || kind === 'crit') {
    triggerHaptic(12);
  }
}

let sharedAudioCtx: AudioContext | null = null;

function getAudioCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new AudioCtor();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Rich Web Audio API procedural harmonic synthesizer for AAA trading & game feedback.
 */
export function playArcadeChord(
  kind: JuiceBurstKind | 'step' | 'vault' | 'upgrade' | 'victory' | 'click',
  pitchStep = 0
) {
  const ctx = getAudioCtx();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;
    const notesByKind: Record<
      JuiceBurstKind | 'step' | 'vault' | 'upgrade' | 'victory' | 'click',
      number[]
    > = {
      cash: [523.25, 659.25, 783.99],
      xp: [587.33, 880],
      crit: [659.25, 987.77, 1318.51],
      levelup: [523.25, 659.25, 783.99, 1046.5],
      boss: [440, 554.37, 659.25, 880, 1108.73],
      loss: [261.63, 220, 174.61],
      step: [440 * Math.pow(1.075, Math.min(16, pitchStep))],
      vault: [587.33, 739.99, 880, 1174.66],
      upgrade: [440, 554.37, 659.25, 880],
      victory: [523.25, 659.25, 783.99, 1046.5, 1318.51],
      click: [740],
    };

    const freqs = notesByKind[kind] ?? [523.25];
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type =
        kind === 'loss'
          ? 'sawtooth'
          : kind === 'crit' || kind === 'victory'
          ? 'triangle'
          : 'sine';
      const stepDelay = kind === 'click' ? 0 : kind === 'victory' ? 0.062 : 0.046;
      const start = now + idx * stepDelay;
      const dur =
        kind === 'click'
          ? 0.055
          : kind === 'boss' || kind === 'levelup' || kind === 'victory'
          ? 0.36
          : 0.18;

      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(
        kind === 'click' ? 0.028 : kind === 'loss' ? 0.045 : 0.062,
        start + 0.014
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.02);
    });
  } catch {
    // Ignore blocked audio before user gesture
  }
}

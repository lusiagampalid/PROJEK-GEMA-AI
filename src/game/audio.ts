// Web Audio API synthesizer — works 100% offline with zero external audio files.

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedAudioCtx) {
    try {
      sharedAudioCtx = new Ctx();
    } catch {
      return null;
    }
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => undefined);
  }
  return sharedAudioCtx;
}

function playTone(
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'triangle',
  volume = 0.14
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime + startOffsetSec;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  } catch {
    // Ignore audio errors in restricted environments
  }
}

export function playCheerfulCoinChime(muted: boolean): void {
  if (muted) return;
  playTone(587.33, 0, 0.12, 'triangle', 0.15); // D5
  playTone(783.99, 0.08, 0.14, 'triangle', 0.16); // G5
  playTone(1046.5, 0.16, 0.24, 'sine', 0.14); // C6
}

export function playGentleNudge(muted: boolean): void {
  if (muted) return;
  playTone(330, 0, 0.14, 'sine', 0.11);
  playTone(293.66, 0.1, 0.18, 'sine', 0.09);
}

export function playTimeBoostSound(muted: boolean): void {
  if (muted) return;
  const notes = [392, 440, 493.88, 587.33, 659.25, 783.99];
  notes.forEach((n, idx) => {
    playTone(n, idx * 0.07, 0.12, 'sine', 0.11);
  });
}

export function playVictoryFanfare(muted: boolean): void {
  if (muted) return;
  playTone(523.25, 0, 0.14, 'triangle', 0.15); // C5
  playTone(659.25, 0.12, 0.14, 'triangle', 0.15); // E5
  playTone(783.99, 0.24, 0.16, 'triangle', 0.16); // G5
  playTone(1046.5, 0.38, 0.42, 'triangle', 0.18); // C6
}

export function stopSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore in unsupported environments
  }
}

export function speakMalayText(text: string, muted = false, onEnd?: () => void): boolean {
  if (muted || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    onEnd?.();
    return false;
  }

  try {
    const synth = window.speechSynthesis;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = synth.getVoices?.() ?? [];
    const malayVoice =
      voices.find((v) => v.lang.toLowerCase().startsWith('ms')) ||
      voices.find((v) => v.lang.toLowerCase().startsWith('id'));
    if (malayVoice) {
      utterance.voice = malayVoice;
      utterance.lang = malayVoice.lang;
    } else {
      utterance.lang = 'ms-MY';
    }
    utterance.rate = 0.94;
    utterance.pitch = 1.05;
    if (onEnd) {
      utterance.onend = () => onEnd();
      utterance.onerror = () => onEnd();
    }
    synth.speak(utterance);
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

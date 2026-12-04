/**
 * Plays a crisp C6 scanner beep via Web Audio API and closes the AudioContext afterwards.
 */
export function playBeep(): void {
  try {
    const AudioCtx =
      window.AudioContext ??
      (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(1046.5, ctx.currentTime);
    gain.gain.setValueAtTime(0.12, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.onended = () => {
      void ctx.close().catch(() => {});
    };

    osc.start();
    osc.stop(ctx.currentTime + 0.14);
  } catch {
    // Ignore audio context autoplay restrictions if triggered without gesture
  }
}

/**
 * Triggers haptic vibration (when supported) and optional scan beep.
 */
export function triggerScanFeedback(soundEnabled: boolean): void {
  if ('vibrate' in navigator) {
    try {
      navigator.vibrate(100);
    } catch {
      // Ignore unsupported vibration calls
    }
  }

  if (soundEnabled) {
    playBeep();
  }
}

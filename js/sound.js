// Tiny synthesized sounds, so there are no audio files to download.
let ctx = null;
export const sound = {
  on: true,
  play(name) {
    if (!this.on) return;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    ctx ??= new Ctor();
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
    const tunes = {
      tap: [[420, 0, 0.04]],
      right: [[660, 0, 0.08], [880, 0.07, 0.12]],
      wrong: [[220, 0, 0.12]],
      win: [[523, 0, 0.12], [659, 0.1, 0.12], [784, 0.2, 0.12], [1047, 0.3, 0.28]],
    };
    for (const [freq, at, len] of tunes[name]) {
      const o = ctx.createOscillator(), g = ctx.createGain(), t = ctx.currentTime + at;
      o.type = 'triangle';
      o.frequency.value = freq;
      g.gain.setValueAtTime(name === 'tap' ? 0.05 : 0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + len);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + len);
    }
  },
};

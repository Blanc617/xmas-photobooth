/** 효과음은 모두 Web Audio로 그 자리에서 합성한다. 소리가 안 나도 앱 진행에는 영향이 없다. */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let muted = false;
const listeners = new Set<() => void>();

export const isMuted = () => muted;
export function setMuted(value: boolean) {
  muted = value;
  if (master && ctx) master.gain.setTargetAtTime(value ? 0 : 1, ctx.currentTime, 0.01);
  listeners.forEach((l) => l());
}
export function subscribeMuted(l: () => void) {
  listeners.add(l);
  return () => { listeners.delete(l); };
}

/** 사용자의 터치 안에서 불러야 한다. 앱을 다녀오면 멈춰 있을 수 있어 매번 깨운다. */
export function unlockAudio() {
  try {
    if (!ctx) {
      ctx = new AudioContext();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 1;
      master.connect(ctx.destination);
    }
    if (ctx.state !== 'running') void ctx.resume().catch(() => undefined);
  } catch { /* 소리 없이 진행 */ }
}

let noiseBuffer: AudioBuffer | null = null;
function noise(c: AudioContext) {
  if (!noiseBuffer) {
    noiseBuffer = c.createBuffer(1, c.sampleRate * 2, c.sampleRate);
    const d = noiseBuffer.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  const n = c.createBufferSource();
  n.buffer = noiseBuffer;
  n.loop = true;
  return n;
}

function play(build: (c: AudioContext, out: AudioNode, t: number) => void) {
  if (!ctx || !master || muted || ctx.state !== 'running') return;
  try { build(ctx, master, ctx.currentTime); } catch { /* 소리 없이 진행 */ }
}

function envelope(c: AudioContext, out: AudioNode, t: number, points: [number, number][]) {
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  for (const [dt, v] of points) g.gain.linearRampToValueAtTime(v, t + dt);
  g.connect(out);
  return g;
}

export const playCurtain = () => play((c, out, t) => {
  const n = noise(c);
  const f = c.createBiquadFilter();
  f.type = 'bandpass';
  f.Q.value = 0.7;
  f.frequency.setValueAtTime(350, t);
  f.frequency.linearRampToValueAtTime(1500, t + 0.6);
  f.frequency.linearRampToValueAtTime(500, t + 1.15);
  n.connect(f).connect(envelope(c, out, t, [[0.15, 0.22], [0.7, 0.16], [1.2, 0]]));
  n.start(t);
  n.stop(t + 1.25);
});

export const playTick = (last: boolean) => play((c, out, t) => {
  const o = c.createOscillator();
  o.type = 'sine';
  o.frequency.value = last ? 1175 : 784;
  o.connect(envelope(c, out, t, [[0.008, 0.25], [0.16, 0]]));
  o.start(t);
  o.stop(t + 0.18);
});

export const playShutter = () => play((c, out, t) => {
  for (const [at, freq, vol] of [[0, 3200, 0.5], [0.075, 1900, 0.4]]) {
    const n = noise(c);
    const f = c.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = freq;
    n.connect(f).connect(envelope(c, out, t + at, [[0.003, vol], [0.05, 0]]));
    n.start(t + at);
    n.stop(t + at + 0.07);
  }
});

/** 인화기 모터. 돌려준 함수를 부르면 멈춘다. */
export function playPrint(seconds: number): () => void {
  let stop = () => {};
  play((c, out, t) => {
    const g = envelope(c, out, t, [[0.15, 0.13], [seconds - 0.25, 0.13], [seconds, 0]]);
    const motor = c.createOscillator();
    motor.type = 'triangle';
    motor.frequency.value = 92;
    const n = noise(c);
    const f = c.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = 900;
    const flutter = c.createGain();
    flutter.gain.value = 0.35;
    const lfo = c.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 9;
    const depth = c.createGain();
    depth.gain.value = 0.25;
    lfo.connect(depth).connect(flutter.gain);
    motor.connect(g);
    n.connect(f).connect(flutter).connect(g);
    for (const s of [motor, n, lfo]) { s.start(t); s.stop(t + seconds + 0.05); }
    stop = () => {
      g.gain.cancelScheduledValues(c.currentTime);
      g.gain.setTargetAtTime(0, c.currentTime, 0.03);
    };
  });
  return () => stop();
}

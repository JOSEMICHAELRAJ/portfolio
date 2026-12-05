// Tiny synthesised sound effects (no audio files). Off by default; the visitor opts in.
const KEY = "sound";
const listeners = new Set<() => void>();

export const subscribeSound = (cb: () => void) => {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
};
export const getSound = () => typeof window !== "undefined" && localStorage.getItem(KEY) === "1";
export const getSoundServer = () => false;

export function setSound(on: boolean) {
  localStorage.setItem(KEY, on ? "1" : "0");
  listeners.forEach((l) => l());
  if (on) play("pop");
}

let ctx: AudioContext | null = null;

function noise(c: AudioContext, seconds: number) {
  const buf = c.createBuffer(1, Math.floor(c.sampleRate * seconds), c.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = c.createBufferSource();
  src.buffer = buf;
  return src;
}

export function play(kind: "scratch" | "page" | "pop") {
  if (!getSound()) return;
  try {
    ctx ??= new AudioContext();
    const c = ctx;
    const t = c.currentTime;
    const g = c.createGain();
    g.connect(c.destination);

    if (kind === "pop") {
      const o = c.createOscillator();
      o.frequency.setValueAtTime(620, t);
      o.frequency.exponentialRampToValueAtTime(300, t + 0.12);
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.15);
      return;
    }

    const n = noise(c, kind === "scratch" ? 0.2 : 0.4);
    const f = c.createBiquadFilter();
    if (kind === "scratch") {
      f.type = "bandpass";
      f.frequency.value = 3200;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.07, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    } else {
      f.type = "lowpass";
      f.frequency.setValueAtTime(5000, t);
      f.frequency.exponentialRampToValueAtTime(600, t + 0.4);
      g.gain.setValueAtTime(0.06, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    }
    n.connect(f);
    f.connect(g);
    n.start(t);
  } catch {
    /* audio not available: stay silent */
  }
}

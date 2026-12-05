/**
 * Board sounds, synthesised in the browser with the Web Audio API.
 *
 * Nothing is downloaded: each sound is rendered into an AudioBuffer the first
 * time it is needed and then reused. The wooden "thock" of a piece landing is a
 * short noise transient plus a few fast-decaying resonant modes, which is close
 * to how a real piece on a wooden board sounds.
 */

export type SoundKind =
  | "move-self"
  | "move-opponent"
  | "capture"
  | "castle"
  | "check"
  | "promote"
  | "checkmate"
  | "game-start"
  | "game-end"
  | "illegal"
  | "puzzle-correct"
  | "puzzle-wrong";

export const SOUND_KINDS: SoundKind[] = [
  "move-self",
  "move-opponent",
  "capture",
  "castle",
  "check",
  "promote",
  "checkmate",
  "game-start",
  "game-end",
  "illegal",
  "puzzle-correct",
  "puzzle-wrong",
];

/* ------------------------------------------------------------------ */
/* On/off setting (localStorage), usable from React via useSyncExternalStore */

const STORAGE_KEY = "chess-sound-enabled";
const listeners = new Set<() => void>();
let enabledCache: boolean | null = null;

export function isSoundEnabled(): boolean {
  if (enabledCache !== null) return enabledCache;
  try {
    enabledCache = typeof window === "undefined" ? true : window.localStorage.getItem(STORAGE_KEY) !== "0";
  } catch {
    enabledCache = true;
  }
  return enabledCache;
}

export function setSoundEnabled(on: boolean) {
  enabledCache = on;
  try {
    window.localStorage.setItem(STORAGE_KEY, on ? "1" : "0");
  } catch {
    /* private mode etc. — the in-memory value still works */
  }
  listeners.forEach((l) => l());
  if (on) playSound("move-self");
}

export function subscribeSound(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/* ------------------------------------------------------------------ */
/* Audio context — created lazily and unlocked on the first user gesture */

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
const buffers = new Map<SoundKind, AudioBuffer>();

function getContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    ctx = new Ctor();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(ctx.destination);
  } catch {
    ctx = null;
  }
  return ctx;
}

// Browsers keep audio suspended until the page gets a tap/click/key.
if (typeof window !== "undefined") {
  const unlock = () => {
    const c = getContext();
    if (c && c.state === "suspended") void c.resume();
    if (c?.state === "running") {
      window.removeEventListener("pointerdown", unlock, true);
      window.removeEventListener("keydown", unlock, true);
    }
  };
  window.addEventListener("pointerdown", unlock, true);
  window.addEventListener("keydown", unlock, true);
}

export function playSound(kind: SoundKind) {
  if (!isSoundEnabled()) return;
  const c = getContext();
  if (!c || !master) return;
  if (c.state === "suspended") void c.resume();
  let buf = buffers.get(kind);
  if (!buf) {
    buf = render(c, kind);
    buffers.set(kind, buf);
  }
  try {
    const src = c.createBufferSource();
    src.buffer = buf;
    src.connect(master);
    src.start();
  } catch {
    /* ignore — sound is never essential */
  }
}

/* ------------------------------------------------------------------ */
/* Synthesis */

type Layer = (out: Float32Array, rate: number) => void;

/** Deterministic noise so every render of a sound is identical. */
function noise(seed: number) {
  let s = seed >>> 0 || 1;
  return () => {
    s ^= s << 13;
    s ^= s >>> 17;
    s ^= s << 5;
    return ((s >>> 0) / 0xffffffff) * 2 - 1;
  };
}

/** A piece landing on wood: click transient + body resonances. */
function knock(at: number, { pitch = 1, gain = 1, bright = 1, seed = 7 } = {}): Layer {
  const modes = [
    { f: 180, d: 0.045, a: 0.55 },
    { f: 520, d: 0.03, a: 0.5 },
    { f: 1150, d: 0.018, a: 0.32 * bright },
    { f: 2300, d: 0.009, a: 0.18 * bright },
  ];
  return (out, rate) => {
    const start = Math.floor(at * rate);
    const len = Math.floor(0.16 * rate);
    const rnd = noise(seed);
    let lp = 0;
    for (let i = 0; i < len && start + i < out.length; i++) {
      const t = i / rate;
      let v = 0;
      for (const m of modes) v += m.a * Math.sin(2 * Math.PI * m.f * pitch * t) * Math.exp(-t / m.d);
      // short filtered noise burst = the "click" of contact
      lp += (rnd() - lp) * (0.35 * bright + 0.15);
      v += lp * 0.9 * Math.exp(-t / 0.0025);
      const attack = Math.min(1, i / (0.0008 * rate));
      out[start + i] += v * gain * attack * 0.75;
    }
  };
}

/** A soft bell / chime note. */
function tone(at: number, freq: number, { dur = 0.35, gain = 0.25, decay = 0.12, harmonics = true } = {}): Layer {
  return (out, rate) => {
    const start = Math.floor(at * rate);
    const len = Math.floor(dur * rate);
    for (let i = 0; i < len && start + i < out.length; i++) {
      const t = i / rate;
      let v = Math.sin(2 * Math.PI * freq * t);
      if (harmonics) v += 0.35 * Math.sin(2 * Math.PI * freq * 2 * t) * Math.exp(-t / (decay * 0.5)) + 0.12 * Math.sin(2 * Math.PI * freq * 3.01 * t) * Math.exp(-t / (decay * 0.3));
      const attack = Math.min(1, i / (0.004 * rate));
      const release = Math.min(1, (len - i) / (0.02 * rate));
      out[start + i] += v * gain * attack * release * Math.exp(-t / decay);
    }
  };
}

/** A dull low buzz for an illegal move. */
function buzz(at: number, freq: number, dur: number, gain: number): Layer {
  return (out, rate) => {
    const start = Math.floor(at * rate);
    const len = Math.floor(dur * rate);
    for (let i = 0; i < len && start + i < out.length; i++) {
      const t = i / rate;
      const v = Math.tanh(3 * Math.sin(2 * Math.PI * freq * t)) * 0.6 + 0.4 * Math.sin(2 * Math.PI * freq * 0.5 * t);
      const env = Math.min(1, i / (0.005 * rate)) * Math.min(1, (len - i) / (0.03 * rate));
      out[start + i] += v * gain * env;
    }
  };
}

const RECIPES: Record<SoundKind, { length: number; layers: Layer[] }> = {
  "move-self": { length: 0.2, layers: [knock(0, { pitch: 1, gain: 0.95, seed: 11 })] },
  "move-opponent": { length: 0.2, layers: [knock(0, { pitch: 0.88, gain: 0.85, bright: 0.8, seed: 23 })] },
  capture: {
    length: 0.25,
    layers: [knock(0, { pitch: 1.35, gain: 0.8, bright: 1.6, seed: 5 }), knock(0.028, { pitch: 0.95, gain: 1, bright: 1.2, seed: 9 })],
  },
  castle: {
    length: 0.3,
    layers: [knock(0, { pitch: 1, gain: 0.9, seed: 13 }), knock(0.095, { pitch: 0.9, gain: 0.85, seed: 17 })],
  },
  check: {
    length: 0.45,
    layers: [knock(0, { pitch: 1, gain: 0.9, seed: 19 }), tone(0.02, 988, { dur: 0.4, gain: 0.16, decay: 0.12 }), tone(0.02, 1480, { dur: 0.3, gain: 0.07, decay: 0.08, harmonics: false })],
  },
  promote: {
    length: 0.55,
    layers: [knock(0, { pitch: 1, gain: 0.9, seed: 29 }), tone(0.05, 784, { dur: 0.2, gain: 0.12, decay: 0.08 }), tone(0.12, 1047, { dur: 0.2, gain: 0.12, decay: 0.08 }), tone(0.19, 1568, { dur: 0.35, gain: 0.12, decay: 0.12 })],
  },
  checkmate: {
    length: 1.3,
    layers: [
      knock(0, { pitch: 1, gain: 0.95, seed: 31 }),
      tone(0.12, 784, { dur: 1.1, gain: 0.13, decay: 0.45 }),
      tone(0.12, 988, { dur: 1.1, gain: 0.1, decay: 0.45 }),
      tone(0.32, 523, { dur: 1.0, gain: 0.16, decay: 0.5 }),
      tone(0.32, 659, { dur: 1.0, gain: 0.11, decay: 0.5 }),
    ],
  },
  "game-start": {
    length: 0.8,
    layers: [tone(0, 523, { dur: 0.45, gain: 0.16, decay: 0.2 }), tone(0.14, 784, { dur: 0.6, gain: 0.16, decay: 0.28 })],
  },
  "game-end": {
    length: 1.1,
    layers: [tone(0, 784, { dur: 0.5, gain: 0.14, decay: 0.25 }), tone(0.16, 659, { dur: 0.5, gain: 0.14, decay: 0.25 }), tone(0.32, 523, { dur: 0.75, gain: 0.16, decay: 0.4 })],
  },
  illegal: { length: 0.2, layers: [buzz(0, 150, 0.16, 0.18)] },
  "puzzle-correct": {
    length: 0.6,
    layers: [tone(0.03, 880, { dur: 0.25, gain: 0.13, decay: 0.1 }), tone(0.13, 1319, { dur: 0.45, gain: 0.13, decay: 0.18 })],
  },
  "puzzle-wrong": {
    length: 0.5,
    layers: [tone(0.03, 330, { dur: 0.2, gain: 0.16, decay: 0.12 }), tone(0.15, 247, { dur: 0.32, gain: 0.16, decay: 0.15 })],
  },
};

/** Render a sound into a mono sample array (exported for tests). */
export function renderSamples(kind: SoundKind, rate: number): Float32Array {
  const recipe = RECIPES[kind];
  const out = new Float32Array(Math.ceil(recipe.length * rate));
  for (const layer of recipe.layers) layer(out, rate);
  // soft-clip so stacked layers never distort harshly
  for (let i = 0; i < out.length; i++) out[i] = Math.tanh(out[i]);
  return out;
}

function render(c: AudioContext, kind: SoundKind): AudioBuffer {
  const data = renderSamples(kind, c.sampleRate);
  const buf = c.createBuffer(1, data.length, c.sampleRate);
  buf.getChannelData(0).set(data);
  return buf;
}

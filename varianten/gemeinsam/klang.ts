import { makeLoop, RATE, type Loop } from './musik';

// Alle Klänge entstehen hier aus Tönen und Rauschen, es gibt keine Aufnahmen.
export const EVENTS = {
  place: ['Teigballen ablegen', 0.5],
  tap0: ['Teig ausrollen 1', 0.5],
  tap1: ['Teig ausrollen 2', 0.5],
  tap2: ['Teig ausrollen 3', 0.55],
  sauce: ['Sauce', 0.5],
  whoosh: ['Wischen', 0.16],
  tomato: ['Tomate schneiden', 0.65],
  mushroom: ['Pilz schneiden', 0.65],
  cheese: ['Käse schneiden', 0.65],
  bacon: ['Speck schneiden', 0.65],
  land: ['Zutat landet', 0.22],
  oven: ['In den Ofen', 0.6],
  ready: ['Backstufe erreicht', 1],
  burnt: ['Verkohlt', 0.8],
  sold: ['Verkauft', 0.75],
  perfect: ['Verkauft mit Trinkgeld', 0.9],
  failed: ['Nicht verkauft', 0.8],
  lost: ['Verdorben oder überladen', 0.9],
  broke: ['Geld reicht nicht', 0.6],
  over: ['Spiel vorbei', 0.85],
} as const satisfies Record<string, readonly [string, number]>;
export type Event = keyof typeof EVENTS;

type Ctx = OfflineAudioContext;
type Draw = (ctx: Ctx) => void;

interface Tone { f: number; to?: number; t?: number; d: number; v?: number; a?: number; type?: OscillatorType }
function tone(ctx: Ctx, { f, to, t = 0, d, v = 1, a = 0.002, type = 'sine' }: Tone) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(v, t + a);
  gain.gain.exponentialRampToValueAtTime(0.0005 * v, t + d);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + d);
}

/** Töne ohne Ausklang, wie im Spielautomaten. */
function beep(ctx: Ctx, f: number, t: number, d: number, v = 0.5, to?: number, type: OscillatorType = 'square') {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(f, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + d);
  gain.gain.setValueAtTime(v, t);
  gain.gain.setValueAtTime(v, t + d * 0.7);
  gain.gain.linearRampToValueAtTime(0, t + d);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t);
  osc.stop(t + d);
}

interface Noise { t?: number; d: number; v?: number; a?: number; f: number; to?: number; q?: number; type?: BiquadFilterType; steps?: number }
function noise(ctx: Ctx, { t = 0, d, v = 1, a = 0.002, f, to, q = 0.8, type = 'bandpass', steps = 1 }: Noise) {
  const buffer = ctx.createBuffer(1, Math.ceil(d * RATE), RATE);
  const data = buffer.getChannelData(0);
  let hold = 0;
  for (let i = 0; i < data.length; i++) {
    if (i % steps === 0) hold = Math.random() * 2 - 1;
    data[i] = hold;
  }
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(f, t);
  if (to) filter.frequency.exponentialRampToValueAtTime(to, t + d);
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, t);
  gain.gain.linearRampToValueAtTime(v, t + a);
  gain.gain.exponentialRampToValueAtTime(0.0008, t + d);
  source.connect(filter).connect(gain).connect(ctx.destination);
  source.start(t);
}

/** Einzelne kleine Knackser: Brutzeln, Knuspern. */
function crackle(ctx: Ctx, from: number, to: number, count: number, v: number, f = 4500) {
  for (let i = 0; i < count; i++) {
    noise(ctx, { t: from + Math.random() * (to - from), d: 0.006 + Math.random() * 0.014, v: v * (0.3 + Math.random()), a: 0.0005, f: f * (0.6 + Math.random()), q: 2 });
  }
}

function bell(ctx: Ctx, f: number, t: number, d: number, v = 1) {
  for (const [ratio, level, length] of [[1, 1, 1], [2.01, 0.55, 0.7], [2.76, 0.4, 0.5], [5.4, 0.28, 0.25], [8.9, 0.12, 0.12]] as const) {
    tone(ctx, { f: f * ratio, t, d: d * length, v: v * level * 0.4, a: 0.001 });
  }
}

/** Holzstab: Grundton, vierfacher Oberton, kurzer Anschlag. */
function marimba(ctx: Ctx, f: number, t = 0, v = 1, d = 0.55) {
  tone(ctx, { f, t, d, v: v * 0.7, a: 0.002 });
  tone(ctx, { f: f * 3.93, t, d: d * 0.3, v: v * 0.22, a: 0.001 });
  tone(ctx, { f: f * 9.6, t, d: 0.04, v: v * 0.12, a: 0.0005 });
  noise(ctx, { t, d: 0.012, v: v * 0.25, f: 1800, a: 0.0005 });
}

const chop = (ctx: Ctx, t = 0) => {
  noise(ctx, { t, d: 0.03, v: 0.9, f: 6500, to: 3500, a: 0.0005 });
  noise(ctx, { t: t + 0.022, d: 0.05, v: 1, f: 1500, to: 600, a: 0.001 });
  tone(ctx, { f: 420, to: 190, t: t + 0.022, d: 0.07, v: 0.6 });
};
const coins = (ctx: Ctx, t: number, count: number) => {
  for (let i = 0; i < count; i++) bell(ctx, 2300 + Math.random() * 1500, t + i * 0.055 + Math.random() * 0.02, 0.22, 0.5);
};
const drawer = (ctx: Ctx) => {
  noise(ctx, { d: 0.03, f: 2600, v: 1 });
  noise(ctx, { t: 0.05, d: 0.09, f: 900, v: 0.9 });
  bell(ctx, 1960, 0.1, 0.9, 1.2);
};

const kitchen: Record<Event, Draw> = {
  place: (c) => { noise(c, { d: 0.09, f: 700, to: 300, v: 1.2 }); tone(c, { f: 260, to: 110, d: 0.12 }); noise(c, { t: 0.01, d: 0.16, f: 3500, v: 0.12 }); },
  tap0: (c) => { noise(c, { d: 0.05, f: 1000, to: 450, v: 1.2 }); tone(c, { f: 300, to: 160, d: 0.09 }); },
  tap1: (c) => { noise(c, { d: 0.05, f: 1250, to: 550, v: 1.2 }); tone(c, { f: 350, to: 190, d: 0.09 }); },
  tap2: (c) => { noise(c, { d: 0.06, f: 1500, to: 600, v: 1.3 }); tone(c, { f: 410, to: 200, d: 0.1 }); noise(c, { t: 0.02, d: 0.16, f: 3000, v: 0.15 }); },
  sauce: (c) => { noise(c, { d: 0.32, a: 0.05, f: 500, to: 1500, q: 3, v: 1.4 }); for (let i = 0; i < 7; i++) tone(c, { f: 350 + Math.random() * 350, to: 800 + Math.random() * 400, t: 0.03 + i * 0.036, d: 0.035, v: 0.35 }); },
  whoosh: (c) => noise(c, { d: 0.17, a: 0.05, f: 900, to: 3200, q: 1.2 }),
  tomato: (c) => { chop(c); noise(c, { t: 0.03, d: 0.13, f: 900, to: 2400, q: 4, v: 1.3 }); tone(c, { f: 500, to: 1300, t: 0.05, d: 0.05, v: 0.4 }); },
  mushroom: (c) => { noise(c, { d: 0.025, v: 0.5, f: 4200 }); noise(c, { t: 0.015, d: 0.07, f: 800, to: 400, v: 1.2 }); tone(c, { f: 560, to: 260, t: 0.015, d: 0.09, v: 0.9 }); },
  cheese: (c) => { noise(c, { d: 0.09, a: 0.02, f: 2200, to: 900, q: 1.5, v: 1 }); chop(c, 0.06); },
  bacon: (c) => { chop(c); crackle(c, 0.02, 0.2, 22, 1.2); },
  land: (c) => { noise(c, { d: 0.05, f: 600, v: 1 }); tone(c, { f: 240, to: 140, d: 0.06, v: 0.8 }); },
  // Schieber über Stein, dumpfe Klappe, kurz faucht die Glut auf. Nichts brät.
  oven: (c) => { noise(c, { d: 0.22, a: 0.04, f: 900, to: 1500, q: 1.5, v: 0.7 }); noise(c, { t: 0.2, d: 0.1, f: 420, v: 1.5 }); tone(c, { f: 190, to: 105, t: 0.2, d: 0.2, v: 1 }); bell(c, 620, 0.2, 0.18, 0.25); noise(c, { t: 0.24, d: 0.6, a: 0.12, f: 380, to: 240, q: 0.7, v: 0.8 }); },
  ready: (c) => { bell(c, 1560, 0, 1.3, 1.2); bell(c, 1560, 0.16, 1.4, 1); },
  burnt: (c) => { noise(c, { d: 0.9, a: 0.05, f: 5000, to: 1500, v: 1 }); crackle(c, 0, 0.6, 40, 1, 2500); tone(c, { f: 330, to: 170, t: 0.05, d: 0.5, v: 0.4, type: 'triangle' }); },
  sold: drawer,
  perfect: (c) => { drawer(c); coins(c, 0.3, 8); },
  failed: (c) => { noise(c, { d: 0.12, f: 700, to: 300, v: 1.4 }); tone(c, { f: 220, to: 120, d: 0.2, v: 1 }); noise(c, { t: 0.2, d: 0.35, a: 0.02, f: 1400, to: 500, v: 0.7 }); },
  lost: (c) => { noise(c, { d: 0.4, a: 0.01, f: 700, to: 350, q: 3, v: 1.6 }); for (let i = 0; i < 9; i++) tone(c, { f: 520 - i * 35, to: 260 - i * 14, t: i * 0.035, d: 0.06, v: 0.6 }); },
  broke: (c) => { bell(c, 900, 0, 0.14, 0.8); noise(c, { d: 0.05, f: 1200, v: 0.7 }); noise(c, { t: 0.13, d: 0.06, f: 800, v: 1 }); },
  over: (c) => { noise(c, { d: 0.3, a: 0.02, f: 2400, to: 700, v: 0.7 }); noise(c, { t: 0.3, d: 0.14, f: 500, v: 1.6 }); bell(c, 1175, 0.5, 1.4, 1); bell(c, 880, 0.85, 1.6, 1); },
};

async function render(draw: Draw, level: number, seconds = 2.8): Promise<AudioBuffer> {
  const ctx = new OfflineAudioContext(1, seconds * RATE, RATE);
  draw(ctx);
  const buffer = await ctx.startRendering();
  // Gleich laut für alle Varianten, gemessen ohne die Tiefen, die ein Handy kaum wiedergibt.
  const data = buffer.getChannelData(0);
  const window = RATE * 0.06;
  let low = 0, sum = 0, loudest = 0, peak = 0;
  for (let i = 0; i < data.length; i++) {
    const sample = data[i]!;
    low += 0.055 * (sample - low);
    const high = sample - low;
    sum += high * high;
    peak = Math.max(peak, Math.abs(sample));
    if ((i + 1) % window < 1) { loudest = Math.max(loudest, Math.sqrt(sum / window)); sum = 0; }
  }
  const gain = Math.min((0.22 * level) / loudest, 0.9 / peak);
  for (let i = 0; i < data.length; i++) data[i]! *= gain;
  return buffer;
}

let shared: AudioContext | undefined;

export class Player {
  private readonly ctx = (shared ??= new AudioContext({ latencyHint: 'interactive' }));
  private buffers = new Map<Event, AudioBuffer>();
  private readonly loops = new Map<Loop, AudioBuffer>();
  private readonly running = new Map<Loop, { source: AudioBufferSourceNode; gain: GainNode }>();
  readonly played: string[] = [];

  constructor() {
    // Safari gibt den Ton erst nach einer Berührung frei und hält ihn nach Anrufen wieder an.
    const wake = () => { if (this.ctx.state !== 'running') void this.ctx.resume(); };
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(type, wake, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) void this.ctx.suspend(); });
  }

  async load(): Promise<void> {
    // Nacheinander, damit ein Handy nicht Dutzende Klänge zugleich berechnen muss.
    for (const [event, [, level]] of Object.entries(EVENTS)) this.buffers.set(event as Event, await render(kitchen[event as Event], level));
  }

  play(event: Event, { rate = 1, volume = 1, delay = 0 } = {}): void {
    this.played.push(event);
    document.documentElement.dataset.ton = `${this.ctx.state} ${this.played.length} ${event}`;
    const buffer = this.buffers.get(event);
    // Vor der Freigabe Gespieltes käme sonst später auf einmal.
    if (!buffer || this.ctx.state !== 'running') return;
    const source = this.ctx.createBufferSource();
    const gain = this.ctx.createGain();
    source.buffer = buffer;
    source.playbackRate.value = rate;
    gain.gain.value = volume;
    source.connect(gain).connect(this.ctx.destination);
    source.start(this.ctx.currentTime + delay);
  }

  /** Berechnet eine Schleife vorab, damit das Spiel nicht mittendrin stockt. */
  prepare(name: Loop): AudioBuffer {
    let buffer = this.loops.get(name);
    if (!buffer) {
      const data = makeLoop(name);
      buffer = this.ctx.createBuffer(1, data.length, RATE);
      buffer.getChannelData(0).set(data);
      this.loops.set(name, buffer);
    }
    return buffer;
  }

  /** Blendet eine Schleife ein oder aus. Lautstärke 0 beendet sie. */
  loop(name: Loop, volume: number): void {
    const old = this.running.get(name);
    const now = this.ctx.currentTime;
    if (volume === 0) {
      if (!old) return;
      old.gain.gain.setTargetAtTime(0, now, 0.12);
      old.source.stop(now + 0.8);
      this.running.delete(name);
    } else if (old) old.gain.gain.setTargetAtTime(volume, now, 0.2);
    else {
      const source = this.ctx.createBufferSource();
      const gain = this.ctx.createGain();
      source.buffer = this.prepare(name);
      source.loop = true;
      gain.gain.value = 0;
      gain.gain.setTargetAtTime(volume, now, 0.12);
      source.connect(gain).connect(this.ctx.destination);
      source.start();
      this.running.set(name, { source, gain });
    }
    document.documentElement.dataset.schleifen = [...this.running.keys()].join(' ');
  }

  /** Für Messungen. */
  get all(): ReadonlyMap<Event, AudioBuffer> { return this.buffers; }
}

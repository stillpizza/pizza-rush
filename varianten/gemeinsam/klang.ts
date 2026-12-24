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
export type Variant = 'a' | 'b' | 'c';

const RATE = 44100;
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
  oven: (c) => { noise(c, { d: 0.2, a: 0.03, f: 1500, to: 2600, q: 2, v: 0.6 }); noise(c, { t: 0.18, d: 0.09, f: 500, v: 1.5 }); tone(c, { f: 210, to: 120, t: 0.18, d: 0.14, v: 0.9 }); noise(c, { t: 0.22, d: 0.7, a: 0.05, f: 5500, v: 0.35 }); crackle(c, 0.22, 0.85, 30, 0.6); },
  ready: (c) => { bell(c, 1560, 0, 1.3, 1.2); bell(c, 1560, 0.16, 1.4, 1); },
  burnt: (c) => { noise(c, { d: 0.9, a: 0.05, f: 5000, to: 1500, v: 1 }); crackle(c, 0, 0.6, 40, 1, 2500); tone(c, { f: 330, to: 170, t: 0.05, d: 0.5, v: 0.4, type: 'triangle' }); },
  sold: drawer,
  perfect: (c) => { drawer(c); coins(c, 0.3, 8); },
  failed: (c) => { noise(c, { d: 0.12, f: 700, to: 300, v: 1.4 }); tone(c, { f: 220, to: 120, d: 0.2, v: 1 }); noise(c, { t: 0.2, d: 0.35, a: 0.02, f: 1400, to: 500, v: 0.7 }); },
  lost: (c) => { noise(c, { d: 0.4, a: 0.01, f: 700, to: 350, q: 3, v: 1.6 }); for (let i = 0; i < 9; i++) tone(c, { f: 520 - i * 35, to: 260 - i * 14, t: i * 0.035, d: 0.06, v: 0.6 }); },
  broke: (c) => { bell(c, 900, 0, 0.14, 0.8); noise(c, { d: 0.05, f: 1200, v: 0.7 }); noise(c, { t: 0.13, d: 0.06, f: 800, v: 1 }); },
  over: (c) => { noise(c, { d: 0.3, a: 0.02, f: 2400, to: 700, v: 0.7 }); noise(c, { t: 0.3, d: 0.14, f: 500, v: 1.6 }); bell(c, 1175, 0.5, 1.4, 1); bell(c, 880, 0.85, 1.6, 1); },
};

const tune = (c: Ctx, notes: number[], step: number, v = 0.5) => notes.forEach((f, i) => beep(c, f, i * step, step * 0.95, v));
const arcade: Record<Event, Draw> = {
  place: (c) => beep(c, 440, 0, 0.09, 0.6, 220),
  tap0: (c) => beep(c, 330, 0, 0.05),
  tap1: (c) => beep(c, 440, 0, 0.05),
  tap2: (c) => tune(c, [554, 740], 0.05),
  sauce: (c) => { for (let i = 0; i < 6; i++) beep(c, 300 + i * 90, i * 0.03, 0.028, 0.5); },
  whoosh: (c) => noise(c, { d: 0.09, f: 3000, steps: 4, q: 0.5 }),
  tomato: (c) => { beep(c, 1200, 0, 0.1, 0.5, 300); noise(c, { d: 0.05, f: 3000, v: 0.6, steps: 5 }); },
  mushroom: (c) => { beep(c, 520, 0, 0.1, 0.5, 1100); noise(c, { d: 0.04, f: 2000, v: 0.5, steps: 8 }); },
  cheese: (c) => { tune(c, [988, 740], 0.05); noise(c, { d: 0.04, f: 2500, v: 0.5, steps: 6 }); },
  bacon: (c) => { for (let i = 0; i < 4; i++) beep(c, i % 2 ? 700 : 1400, i * 0.026, 0.024, 0.5); noise(c, { d: 0.08, f: 3500, v: 0.7, steps: 3 }); },
  land: (c) => beep(c, 260, 0, 0.04, 0.5, 180),
  oven: (c) => { beep(c, 220, 0, 0.22, 0.45, 880); noise(c, { t: 0.2, d: 0.2, f: 1800, v: 0.8, steps: 10 }); },
  ready: (c) => { for (const t of [0, 0.22]) { beep(c, 1047, t, 0.07); beep(c, 1568, t + 0.07, 0.11); } },
  burnt: (c) => { for (let i = 0; i < 3; i++) beep(c, 415, i * 0.16, 0.12, 0.5, 280, 'sawtooth'); },
  sold: (c) => { beep(c, 988, 0, 0.08); beep(c, 1319, 0.08, 0.3); },
  perfect: (c) => { tune(c, [784, 988, 1175, 1568], 0.075); beep(c, 1976, 0.3, 0.28); },
  failed: (c) => { beep(c, 392, 0, 0.14); beep(c, 294, 0.15, 0.3, 0.5, 220); },
  lost: (c) => { beep(c, 700, 0, 0.45, 0.5, 90, 'sawtooth'); noise(c, { d: 0.45, f: 1500, to: 300, v: 1.2, steps: 12 }); },
  broke: (c) => { beep(c, 233, 0, 0.09); beep(c, 233, 0.12, 0.13); },
  over: (c) => { tune(c, [784, 659, 523], 0.17); beep(c, 392, 0.51, 0.55, 0.5, 370); },
};

// C-Dur-Pentatonik: Jeder Ton passt zu jedem anderen.
export const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.7, 1318.5, 1568];
const roll = (c: Ctx, notes: number[], step: number, v = 1) => notes.forEach((f, i) => marimba(c, f, i * step, v, 0.8));
const note = (c: Ctx) => marimba(c, SCALE[0]!);
const musical: Record<Event, Draw> = {
  place: (c) => marimba(c, 261.6, 0, 1, 0.4),
  tap0: (c) => marimba(c, 392, 0, 1, 0.3),
  tap1: (c) => marimba(c, 440, 0, 1, 0.3),
  tap2: (c) => marimba(c, 523.25, 0, 1, 0.4),
  sauce: (c) => roll(c, [392, 440, 523.25, 587.33, 659.25], 0.045, 0.7),
  whoosh: (c) => noise(c, { d: 0.14, a: 0.05, f: 2500, to: 5000, q: 0.6 }),
  tomato: note, mushroom: note, cheese: note, bacon: note,
  land: (c) => noise(c, { d: 0.04, f: 2200, v: 1, a: 0.004 }),
  oven: (c) => { roll(c, [783.99, 659.25, 523.25, 392], 0.07); marimba(c, 261.6, 0.3, 1.1, 0.9); },
  ready: (c) => { for (const t of [0, 0.3]) for (const [i, f] of [1046.5, 1318.5, 1568].entries()) bell(c, f, t + i * 0.045, 1.3, 0.6); },
  burnt: (c) => { for (const [i, f] of [415.3, 392, 369.99].entries()) { marimba(c, f, i * 0.17, 1, 0.5); marimba(c, f * 1.06, i * 0.17, 0.7, 0.5); } },
  sold: (c) => roll(c, [523.25, 659.25, 783.99], 0.09),
  perfect: (c) => { roll(c, [523.25, 659.25, 783.99, 1046.5, 1318.5], 0.08); for (const f of [1046.5, 1318.5, 1568]) bell(c, f, 0.42, 1.4, 0.45); },
  failed: (c) => { marimba(c, 392, 0, 1, 0.5); marimba(c, 311.1, 0.18, 1, 0.8); marimba(c, 329.6, 0.18, 0.6, 0.8); },
  lost: (c) => { roll(c, [622.25, 554.37, 466.16, 392, 311.13], 0.075); marimba(c, 277.2, 0.4, 1.2, 1); marimba(c, 293.7, 0.4, 0.9, 1); },
  broke: (c) => { marimba(c, 311.1, 0, 1, 0.15); marimba(c, 311.1, 0.13, 1, 0.2); },
  over: (c) => { roll(c, [783.99, 659.25, 587.33, 523.25], 0.24); marimba(c, 261.6, 0.96, 1, 1.4); marimba(c, 392, 0.96, 0.7, 1.4); },
};
const SETS = { a: kitchen, b: arcade, c: musical };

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
  private sizzle: GainNode | null = null;
  readonly played: string[] = [];

  constructor(readonly variant: Variant) {
    // Safari gibt den Ton erst nach einer Berührung frei und hält ihn nach Anrufen wieder an.
    const wake = () => { if (this.ctx.state !== 'running') void this.ctx.resume(); };
    for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) window.addEventListener(type, wake, true);
    document.addEventListener('visibilitychange', () => { if (document.hidden) void this.ctx.suspend(); });
  }

  async load(): Promise<void> {
    const set = SETS[this.variant];
    // Nacheinander, damit ein Handy nicht Dutzende Klänge zugleich berechnen muss.
    for (const [event, [, level]] of Object.entries(EVENTS)) this.buffers.set(event as Event, await render(set[event as Event], level));
    if (this.variant !== 'a') return;
    const buffer = await render((c) => { noise(c, { d: 60, f: 6000, v: 0.1, q: 0.4 }); crackle(c, 0, 4, 170, 0.5, 5000); }, 0.13, 4);
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    this.sizzle = this.ctx.createGain();
    this.sizzle.gain.value = 0;
    source.connect(this.sizzle).connect(this.ctx.destination);
    source.start();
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

  /** Nur in der Küche: leises Brutzeln, solange etwas im Ofen liegt. */
  baking(pizzas: number): void {
    this.sizzle?.gain.setTargetAtTime(pizzas === 0 ? 0 : 0.6 + 0.2 * pizzas, this.ctx.currentTime, 0.15);
  }

  /** Für Messungen. */
  get all(): ReadonlyMap<Event, AudioBuffer> { return this.buffers; }
}

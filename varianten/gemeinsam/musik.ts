// Musik und Ofen werden Abtastwert für Abtastwert berechnet: eigene Melodien, keine Aufnahmen.
export const RATE = 44100;

let seed = 7;
const rnd = () => {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed / 2 ** 32;
};
const midi = (n: number) => 440 * 2 ** ((n - 69) / 12);

class Tape {
  readonly data: Float32Array;
  constructor(seconds: number) {
    this.data = new Float32Array(Math.round(seconds * RATE));
  }
  /** Was über das Ende klingt, klingt am Anfang weiter: So läuft die Schleife ohne Loch. */
  add(t: number, samples: Float32Array, v: number): void {
    const { data } = this;
    let at = Math.round(t * RATE) % data.length;
    if (at < 0) at += data.length;
    for (let i = 0; i < samples.length; i++) {
      data[at]! += samples[i]! * v;
      if (++at === data.length) at = 0;
    }
  }
}

const cache = new Map<string, Float32Array>();
const once = (key: string, make: () => Float32Array) => {
  let made = cache.get(key);
  if (!made) cache.set(key, (made = make()));
  return made;
};
const fill = (d: number, sample: (t: number, i: number) => number) => {
  const out = new Float32Array(Math.round(d * RATE));
  for (let i = 0; i < out.length; i++) out[i] = sample(i / RATE, i);
  const fade = Math.min(300, out.length);
  for (let i = 0; i < fade; i++) out[out.length - 1 - i]! *= i / fade;
  return out;
};

/** Gezupfte Saite nach Karplus und Strong. */
export const pluck = (n: number, d: number, bright = 0.5, damp = 0.996) =>
  once(`p${n},${d},${bright},${damp}`, () => {
    const period = RATE / midi(n);
    const size = Math.floor(period - 0.5);
    const frac = period - 0.5 - size;
    const line = new Float32Array(size + 1);
    let low = 0;
    for (let i = 0; i <= size; i++) line[i] = low += bright * (rnd() * 2 - 1 - low);
    let at = 0, last = 0, tuned = 0;
    return fill(d, () => {
      const now = line[at]!;
      const next = line[(at + 1) % (size + 1)]!;
      // Bruchteil der Periode, sonst wären hohe Töne verstimmt.
      const read = next + (now - next) * frac;
      const out = damp * 0.5 * (read + last);
      last = read;
      line[at] = out;
      at = (at + 1) % (size + 1);
      tuned += 0.9 * (read - tuned);
      return tuned;
    });
  });

/** Klang aus Obertönen, etwa Akkordeon oder Bläser. */
const reed = (n: number, d: number, parts: number[], attack: number, release: number, detune = 0.004) =>
  once(`r${n},${d},${parts.join()},${attack}`, () => {
    const f = midi(n) * 2 * Math.PI;
    return fill(d + release, (t) => {
      const env = Math.min(1, t / attack) * (t > d ? Math.max(0, 1 - (t - d) / release) : 1);
      let sum = 0;
      for (let k = 0; k < parts.length; k++) {
        const w = f * (k + 1) * t;
        sum += parts[k]! * (Math.sin(w) + 0.7 * Math.sin(w * (1 + detune)));
      }
      return sum * env * 0.4;
    });
  });

/** E-Piano. */
const piano = (n: number, d: number, bite = 1.2) =>
  once(`e${n},${d},${bite}`, () => {
    const w = midi(n) * 2 * Math.PI;
    return fill(d, (t) => {
      const tine = 0.18 * Math.sin(w * 7 * t) * Math.exp(-t * 14);
      return (Math.sin(w * t + bite * Math.exp(-t * 5) * Math.sin(w * t)) + tine) * Math.exp(-t * 2.6) * Math.min(1, t / 0.003);
    });
  });
const vibes = (n: number, d: number) =>
  once(`v${n},${d}`, () => {
    const w = midi(n) * 2 * Math.PI;
    return fill(d, (t) => (Math.sin(w * t) + 0.25 * Math.sin(w * 4 * t) * Math.exp(-t * 6)) * Math.exp(-t * 2.2) * (0.85 + 0.15 * Math.sin(t * 33)) * Math.min(1, t / 0.002));
  });

/** Rauschen in einem Frequenzband. */
const hiss = (d: number, f: number, q: number, env: (t: number) => number) => {
  const g = Math.tan((Math.PI * f) / RATE), k = 1 / q, a = 1 / (1 + g * (g + k));
  let s1 = 0, s2 = 0;
  return fill(d, (t) => {
    const v3 = rnd() * 2 - 1 - s2;
    const v1 = a * s1 + a * g * v3;
    const v2 = s2 + g * v1;
    s1 = 2 * v1 - s1;
    s2 = 2 * v2 - s2;
    return v1 * k * env(t);
  });
};
const kick = () => once('kick', () => fill(0.22, (t) => Math.sin(2 * Math.PI * (55 * t + 9 * (1 - Math.exp(-t * 30)))) * Math.exp(-t * 16)));
const snare = () => once('snare', () => { const n = hiss(0.18, 2600, 0.6, (t) => Math.exp(-t * 26)); return fill(0.18, (t, i) => n[i]! * 1.6 + 0.5 * Math.sin(1200 * t) * Math.exp(-t * 35)); });
const hat = (d = 0.05) => once(`hat${d}`, () => hiss(d, 9000, 1, (t) => Math.exp((-t * 5) / d)));
const jingle = () => once('jingle', () => { const n = hiss(0.09, 7500, 3, (t) => Math.exp(-t * 45)); return fill(0.09, (t, i) => n[i]! + 0.12 * Math.sin(38000 * t) * Math.exp(-t * 40)); });

const NAMES: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const pitch = (name: string) => NAMES[name[0]!]! + (name.includes('#') ? 1 : name.includes('b') ? -1 : 0) + 12 * (Number(name.at(-1)) + 1);
/** Ein Zeichen je Zählzeit: Ton, „-“ hält ihn, „.“ ist Pause. */
export const counts: number[] = [];
function line(text: string, play: (at: number, n: number, length: number) => void) {
  const steps = text.trim().split(/[\s|]+/);
  counts.push(steps.length);
  steps.forEach((step, i) => {
    if (step === '-' || step === '.') return;
    let length = 1;
    while (steps[i + length] === '-') length++;
    play(i, pitch(step), length);
  });
}

/** Eigene Tarantella im 6/8-Takt mit Mandoline, Akkordeon, Gitarre und Schellen. */
function tarantella(): Float32Array {
  const e = 60 / 132 / 3;
  const chords = 'Am Am Dm Am E E Am Am Am Am Dm Am E E E Am C C G C F C E Am C C G C F C E Am'.split(' ');
  const shapes: Record<string, [number, number, number[]]> = {
    Am: [45, 40, [57, 60, 64]], Dm: [50, 45, [57, 62, 65]], E: [40, 47, [56, 59, 64]],
    C: [48, 43, [60, 64, 67]], G: [43, 50, [59, 62, 67]], F: [41, 48, [60, 65, 69]],
  };
  const start = 'E5 D#5 E5 A5 - E5 | C5 B4 C5 E5 - A4 | F5 E5 F5 A5 - F5 | E5 D5 C5 E5 - - | D5 C5 B4 G#4 B4 D5 | E5 D5 B4 G#4 - E4 |';
  const second = 'G5 - G5 G5 A5 G5 | E5 - G5 C6 - - | B5 A5 G5 F5 - D5 | E5 F5 E5 C5 - - | A5 - A5 A5 G5 F5 | G5 - E5 C5 D5 E5 | D5 C5 B4 E5 D5 B4 | C5 - B4 A4 - -';
  const tune = `${start} A4 B4 C5 D5 E5 C5 | A4 - - A4 - - | ${start} E5 D5 C5 B4 C5 G#4 | A4 - E5 A5 - - | ${second} | ${second}`;
  const tape = new Tape(chords.length * 6 * e);
  chords.forEach((name, bar) => {
    const [root, fifth, notes] = shapes[name]!;
    for (const [half, bass] of [root, fifth].entries()) {
      const at = (bar * 6 + half * 3) * e;
      tape.add(at, pluck(bass, 0.42, 0.25, 0.99), 0.8);
      for (const k of [1, 2]) notes.forEach((n, i) => tape.add(at + k * e + i * 0.006, pluck(n, 0.16, 0.4, 0.97), 0.26));
      for (const k of [0, 1, 2]) tape.add(at + k * e, jingle(), k === 0 ? 0.5 : 0.2);
    }
    if (bar >= 16) for (const n of notes) tape.add(bar * 6 * e, reed(n, 5.4 * e, [0.5, 0.35, 0.3, 0.18, 0.12, 0.08], 0.05, 0.06), 0.09);
  });
  line(tune, (at, n, length) => {
    // Lange Töne spielt die Mandoline als Tremolo.
    const strokes = length > 1 ? length * 2 : 1;
    for (let i = 0; i < strokes; i++) {
      const t = at * e + (i * length * e) / strokes;
      const v = i === 0 ? 0.6 : 0.36;
      tape.add(t, pluck(n, 0.4, 0.75, 0.994), v);
      tape.add(t + 0.007, pluck(n + 0.05, 0.4, 0.75, 0.994), v * 0.7);
    }
    if (at >= 24 * 6) tape.add(at * e, reed(n - 12, length * e * 0.9, [0.6, 0.4, 0.3, 0.16, 0.1], 0.02, 0.05), 0.22);
  });
  return tape.data;
}

/** Funk mit Bass, Schlagzeug, abgehackter Gitarre und Bläsern. */
function funk(): Float32Array {
  const s = 60 / 108 / 4;
  const roots = [40, 40, 45, 45, 40, 40, 48, 47, 40, 40, 45, 45, 40, 40, 48, 47];
  const tape = new Tape(roots.length * 16 * s);
  const swing = (step: number) => step * s + (step % 2 ? s * 0.12 : 0);
  roots.forEach((root, bar) => {
    const from = bar * 16;
    const major = root !== 40;
    const chord = [root + 24, root + 24 + (major ? 4 : 3), root + 31, root + 34];
    const riff: [number, number, number][] = [[0, 0, 2.6], [3, 0, 1], [6, 10, 1.4], [8, 12, 1.4], [11, 0, 1], [13, 7, 1], [14, 10, 1.6]];
    for (const [step, up, length] of riff) tape.add(swing(from + step), pluck(root + up, length * s, 0.45, 0.994), 0.85);
    for (const step of [0, 3, 10]) tape.add(swing(from + step), kick(), 0.8);
    for (const step of [4, 12]) tape.add(swing(from + step), snare(), 0.5);
    for (let step = 0; step < 16; step++) tape.add(swing(from + step), hat(step === 14 ? 0.12 : 0.05), step % 4 === 2 ? 0.3 : 0.14);
    for (const step of [2, 5, 6, 10, 13]) chord.slice(1).forEach((n, i) => tape.add(swing(from + step) + i * 0.003, pluck(n, step === 10 ? 0.13 : 0.06, 0.8, 0.98), 0.3));
    if (bar % 4 === 3) for (const step of [8, 11, 14]) for (const n of chord) tape.add(swing(from + step), reed(n, 0.09, [0.5, 0.5, 0.4, 0.3, 0.22, 0.16, 0.1], 0.012, 0.05), 0.16);
  });
  const lick = '. . . . E5 - G5 - | A5 - Bb5 A5 G5 - E5 - | . . . . D5 E5 G5 - | E5 - - - . . . . | . . . . A5 - G5 - | E5 - C#5 - E5 - - - | . . . . G5 A5 B5 - | A5 - G5 - E5 - D5 -';
  line(lick, (at, n, length) => tape.add(swing(8 * 16 + at * 2), piano(n, 0.25 + length * 2 * s, 2), 0.3));
  return tape.data;
}

/** Ruhiger Café-Jazz mit Kontrabass, Besen, E-Piano und Vibrafon. */
function jazz(): Float32Array {
  const q = 60 / 100;
  // Je Takt vier Bassschritte und ein Akkord ohne Grundton.
  const bars: [string, string][] = [
    ['F2 A2 C3 E3', 'A3 C4 E4 G4'], ['D3 C3 A2 F#2', 'F3 A3 C4 E4'], ['G2 Bb2 D3 F3', 'F3 Bb3 D4 A4'], ['C3 Bb2 G2 E2', 'E3 Bb3 D4 A4'],
    ['F2 G2 A2 C3', 'A3 C4 E4 G4'], ['D3 A2 F2 Ab2', 'F3 A3 C4 E4'], ['G2 A2 Bb2 B2', 'F3 Bb3 D4 A4'], ['C3 G2 E2 E2', 'E3 Bb3 D4 G4'],
    ['Bb2 D3 F3 D3', 'D4 F4 A4 C5'], ['Bb2 Ab2 F2 E2', 'Db4 F4 Ab4 C5'], ['F2 A2 C3 E3', 'A3 C4 E4 G4'], ['D3 C3 A2 F#2', 'F3 A3 C4 E4'],
    ['G2 Bb2 D3 Db3', 'F3 Bb3 D4 A4'], ['C3 Bb2 G2 E2', 'E3 Bb3 D4 A4'], ['F2 C3 D3 A2', 'A3 C4 E4 G4'], ['G2 D3 C3 E2', 'E3 Bb3 D4 G4'],
  ];
  const tape = new Tape(bars.length * 4 * q);
  // Swing: Die zweite Achtel kommt spät.
  const at8 = (n: number) => (Math.floor(n / 2) + (n % 2 ? 0.64 : 0)) * q;
  bars.forEach(([walk, chord], bar) => {
    const from = bar * 8;
    walk.split(' ').forEach((name, beat) => tape.add(at8(from + beat * 2), pluck(pitch(name), q * 0.95, 0.2, 0.996), 0.85));
    for (const [step, d] of bar % 2 ? [[1, 0.35], [5, 0.9]] : [[0, 0.9], [3, 0.35]]) for (const name of chord.split(' ')) tape.add(at8(from + step!), piano(pitch(name), d!, 0.8), 0.13);
    for (let beat = 0; beat < 4; beat++) {
      tape.add(at8(from + beat * 2), once('brush', () => hiss(0.3, 4500, 0.6, (t) => Math.sin(Math.min(1, t / 0.3) * Math.PI) ** 2)), 0.11);
      if (beat % 2) { tape.add(at8(from + beat * 2), hat(0.07), 0.3); tape.add(at8(from + beat * 2 + 1), hat(0.05), 0.16); }
    }
  });
  const tune = 'C5 - A4 C5 - - E5 - | D5 - C5 A4 - - . . | . Bb4 - D5 F5 - D5 - | E5 - D5 Bb4 - - . . | C5 - A4 C5 - - G5 - | F5 - E5 C5 - - . . | . D5 - F5 A5 - F5 - | G5 - - E5 - - . . | F5 - D5 F5 - - A5 - | Ab5 - F5 Db5 - - . . | C5 - E5 G5 - - E5 - | D5 - C5 A4 - - . . | . Bb4 - A4 Bb4 - D5 - | F5 - E5 D5 - C5 Bb4 - | A4 - - - - - . . | . . . . . G4 Bb4 -';
  line(tune, (at, n, length) => tape.add(at8(at), vibes(n, 0.5 + length * 0.35), 0.34));
  return tape.data;
}

/** Holzofen: weiches, tiefes Lodern und ab und zu ein Knacken im Holz. */
function fire(): Float32Array {
  const tape = new Tape(12);
  const turn = (2 * Math.PI) / 12;
  const loop = (f: number, q: number, wave: (t: number) => number) => {
    const long = hiss(13, f, q, (t) => Math.min(1, t, 13 - t) * wave(t));
    tape.add(0, long, 1);
  };
  loop(170, 0.6, (t) => 1 + 0.35 * Math.sin(turn * 5 * t) + 0.25 * Math.sin(turn * 13 * t + 1));
  loop(420, 0.7, (t) => 0.5 * (1 + 0.5 * Math.sin(turn * 7 * t + 2) + 0.3 * Math.sin(turn * 17 * t)));
  for (const t of [0.9, 1.05, 3.4, 5.2, 5.28, 5.5, 8.1, 9.7, 10.9]) {
    const f = 700 + rnd() * 900;
    tape.add(t, hiss(0.05, f, 3, (x) => Math.exp(-x * 90)), 2.2 + rnd() * 2.5);
  }
  return tape.data;
}

/** Elektrischer Pizzaofen: gleichmäßiges Gebläse mit leisem Brummen. */
function fan(): Float32Array {
  const tape = new Tape(8);
  tape.add(0, hiss(9, 330, 0.8, (t) => Math.min(1, t, 9 - t)), 1);
  tape.add(0, fill(8, (t) => 0.09 * Math.sin(2 * Math.PI * 100 * t) + 0.05 * Math.sin(2 * Math.PI * 200 * t) + 0.03 * Math.sin(2 * Math.PI * 300 * t)), 1);
  return tape.data;
}

export const MUSIC = { tarantella, funk, jazz };
export const OVENS = { holz: fire, umluft: fan };
export type Loop = keyof typeof MUSIC | keyof typeof OVENS;

/** Bringt eine Schleife auf die gewünschte Lautheit, gemessen ohne die Tiefen, die ein Handy kaum wiedergibt. */
export function makeLoop(name: Loop): Float32Array {
  seed = 7;
  const data = ({ ...MUSIC, ...OVENS } as Record<Loop, () => Float32Array>)[name]();
  let low = 0, sum = 0, peak = 0;
  for (const sample of data) {
    low += 0.04 * (sample - low);
    sum += (sample - low) ** 2;
    peak = Math.max(peak, Math.abs(sample));
  }
  const target = name in MUSIC ? 0.05 : 0.011;
  const gain = Math.min(target / Math.sqrt(sum / data.length), 0.6 / peak);
  for (let i = 0; i < data.length; i++) data[i]! *= gain;
  return data;
}

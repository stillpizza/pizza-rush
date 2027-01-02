import { CRUST_RADIUS, SAUCE_RADIUS } from '../core/spread';

/** So weit ragt der Boden an seiner breitesten Stelle hinaus. Geteilt dadurch passt er ins Bild. */
const WIDEST = 1.04;

/** Umriss wie von Hand gedehnt: fast rund, mit einer flachen Beule. 1 ist der Radius des Rands. */
function outline(angle: number): number {
  const near = (at: number, width: number) => {
    const away = Math.atan2(Math.sin(angle - at), Math.cos(angle - at));
    return Math.exp(-((away / width) ** 2));
  };
  const waves =
    0.018 * Math.cos(2 * angle - 0.5) +
    0.014 * Math.cos(3 * angle - 2.1) +
    0.008 * Math.cos(5 * angle - 1);
  return (1 + waves + 0.03 * near(2.25, 0.32) - 0.018 * near(-0.35, 0.4)) / WIDEST;
}

/** Vorher ausgerechnet, denn gebraucht wird er für jeden Bildpunkt. */
const OUTLINE = Float32Array.from({ length: 2048 }, (_, i) => outline((i / 1024 - 1) * Math.PI));
const outlineAt = (x: number, y: number) =>
  OUTLINE[Math.round((Math.atan2(y, x) / Math.PI + 1) * 1024) % 2048]!;

/** Fingerabdrücke im Teig: Mitte, halbe Länge und Breite, Richtung, Tiefe. */
const PRINTS = Array.from({ length: 38 }, (_, i) => {
  const random = (k: number) => Math.abs((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1);
  const away = Math.sqrt((i + 0.4) / 38) * 0.74 * CRUST_RADIUS;
  const angle = i * 2.39996 + 9 + (random(1) - 0.5) * 0.7;
  const turn = -0.5 + 1.1 * (random(4) - 0.5);
  return {
    x: Math.cos(angle) * away,
    y: Math.sin(angle) * away,
    long: 11.5 * (0.8 + 0.5 * random(2)),
    wide: 7 * (0.8 + 0.5 * random(3)),
    cos: Math.cos(turn),
    sin: Math.sin(turn),
    deep: 3.6 * (0.65 + 0.6 * random(5)),
  };
});

/** Das gemalte Bild ist ein Quadrat mit dieser Breite in Punkten, die Mitte der Pizza liegt bei 0. */
export const FIELD = 300;
/** Nach so vielen Zeilen darf das Malen unterbrochen werden. */
export const ROWS = 12;

/** Arbeit in kleinen Schritten. Zwischen zwei Schritten kann das Spiel weiterlaufen. */
export type Steps<T> = Generator<void, T>;

/** Läuft alles in einem Zug durch, für kleine Bilder und Tests. */
export function finish<T>(steps: Steps<T>): T {
  for (;;) {
    const step = steps.next();
    if (step.done) return step.value;
  }
}

/** Weicher Übergang von 0 nach 1, während x von `from` nach `to` wandert. */
export function smooth(from: number, to: number, x: number): number {
  const part = Math.min(1, Math.max(0, (x - from) / (to - from)));
  return part * part * (3 - 2 * part);
}

const CORNERS = 4096;
const DIRECTIONS = Float32Array.from({ length: CORNERS * 2 }, (_, i) => {
  const angle = Math.floor(i / 2) * 2.399963;
  return i % 2 ? Math.sin(angle) : Math.cos(angle);
});

function corner(x: number, y: number, channel: number): number {
  let hash = (x * 374761393 + y * 668265263 + channel * 1442695040) | 0;
  hash = Math.imul(hash ^ (hash >>> 13), 1274126177);
  return ((hash ^ (hash >>> 16)) & (CORNERS - 1)) * 2;
}

/** Weiches Rauschen, meist zwischen 0 und 1. Jeder Kanal hat ein eigenes Muster. */
function noise(x: number, y: number, channel: number): number {
  const left = Math.floor(x);
  const top = Math.floor(y);
  const fx = x - left;
  const fy = y - top;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const a = corner(left, top, channel);
  const b = corner(left + 1, top, channel);
  const c = corner(left, top + 1, channel);
  const d = corner(left + 1, top + 1, channel);
  const p = DIRECTIONS[a]! * fx + DIRECTIONS[a + 1]! * fy;
  const q = DIRECTIONS[b]! * (fx - 1) + DIRECTIONS[b + 1]! * fy;
  const r = DIRECTIONS[c]! * fx + DIRECTIONS[c + 1]! * (fy - 1);
  const s = DIRECTIONS[d]! * (fx - 1) + DIRECTIONS[d + 1]! * (fy - 1);
  const upper = p + (q - p) * u;
  return 0.5 + (upper + (r + (s - r) * u - upper) * v) * 0.78;
}

/** Was auf jeder Pizza gleich ist: ihr Umriss und die Muster, nach denen sie sich wellt und bräunt. */
export interface Ground {
  readonly size: number;
  /** Abstand zur Mitte. Der Rand ist leicht unrund. */
  readonly away: Float32Array;
  /** Derselbe Abstand für die Grenze zwischen Sauce und Teigrand. */
  readonly inner: Float32Array;
  /** Quer durch den Teigrand: 0 an der Sauce, 1 außen, darunter liegt Sauce. */
  readonly across: Float32Array;
  readonly coarse: Float32Array;
  readonly medium: Float32Array;
  readonly fine: Float32Array;
  /** Wo Blasen und Röstflecken entstehen. */
  readonly blister: Float32Array;
  /** Wohin geschmolzener Käse läuft. */
  readonly flow: Float32Array;
  /** Spuren der Kelle in der Sauce. */
  readonly swirl: Float32Array;
  /** Wie tief die Finger den Teig eingedrückt haben. */
  readonly prints: Float32Array;
  /** Fettaugen auf dem Käse. */
  readonly oil: Float32Array;
}

export function* createGround(size: number): Steps<Ground> {
  const layer = () => new Float32Array(size * size);
  const ground = {
    size,
    away: layer().fill(FIELD),
    inner: layer().fill(FIELD),
    across: layer().fill(2),
    coarse: layer(),
    medium: layer(),
    fine: layer(),
    blister: layer(),
    flow: layer(),
    swirl: layer(),
    prints: layer(),
    oil: layer(),
  };
  for (let row = 0; row < size; row++) {
    if (row % ROWS === 0) yield;
    const y = ((row + 0.5) / size - 0.5) * FIELD;
    for (let column = 0; column < size; column++) {
      const x = ((column + 0.5) / size - 0.5) * FIELD;
      const distance = Math.hypot(x, y) / outlineAt(x, y);
      if (distance > CRUST_RADIUS + 4) continue;
      const i = row * size + column;
      const wobble = noise(x / 52 + 9, y / 52 + 9, 1) - 0.5;
      const away = distance + wobble * 3.4;
      const inner = distance + wobble * 9 + (noise(x / 19, y / 19, 2) - 0.5) * 5.5;
      const coarse = noise(x / 33 + 7, y / 33 + 2, 4);
      const grain = noise(x / 5.2, y / 5.2, 5);
      ground.away[i] = away;
      ground.inner[i] = inner;
      ground.across[i] =
        (inner - SAUCE_RADIUS) / Math.max(1, inner - SAUCE_RADIUS + CRUST_RADIUS - away);
      ground.coarse[i] = coarse;
      ground.medium[i] = noise(x / 13 + 3, y / 13 + 5, 3);
      ground.fine[i] = grain * 0.6 + noise(x / 2.4, y / 2.4, 6) * 0.4;
      ground.blister[i] = noise(x / 14 + 31, y / 14 + 17, 7) * 0.84 + grain * 0.16;
      ground.flow[i] =
        noise(x / 23 + 40.5, y / 23 + 11.5, 8) * 0.74 +
        noise(x / 12 + 4, y / 12 + 8, 9) * 0.23 +
        grain * 0.03;
      ground.swirl[i] = Math.sin(distance / 2.9 + Math.atan2(y, x) + coarse * 7) * 0.5 + 0.5;
      ground.oil[i] = noise(x / 7.5 + 60, y / 7.5 + 21, 10);
    }
  }
  for (const print of PRINTS) {
    yield;
    stamp(ground.prints, size, print);
  }
  return ground;
}

/** So weit um ihre Mitte ist eine Delle zu spüren. */
const PRINT_REACH = 33;

/** Drückt eine Delle ein. Daneben steht der Teig etwas höher. */
function stamp(prints: Float32Array, size: number, print: (typeof PRINTS)[number]): void {
  const at = (place: number) => Math.round((place / FIELD + 0.5) * size);
  for (let row = at(print.y - PRINT_REACH); row < at(print.y + PRINT_REACH); row++) {
    const dy = ((row + 0.5) / size - 0.5) * FIELD - print.y;
    for (let column = at(print.x - PRINT_REACH); column < at(print.x + PRINT_REACH); column++) {
      const dx = ((column + 0.5) / size - 0.5) * FIELD - print.x;
      const u = (dx * print.cos + dy * print.sin) / print.long;
      const v = (dy * print.cos - dx * print.sin) / print.wide;
      const dent =
        Math.exp(-(u * u + v * v)) - 0.3 * Math.exp(-(u * u * 0.8 + (v - 1.5) ** 2 * 1.6));
      prints[row * size + column]! += print.deep * dent;
    }
  }
}

/** Zeichnet weich: Mittelwert über `radius` Bildpunkte, zweimal in jede Richtung. */
export function* blur(source: Float32Array, size: number, radius: number): Steps<Float32Array> {
  const reach = Math.max(1, Math.round(radius));
  const share = 1 / (2 * reach + 1);
  let from = source;
  // Jeder Durchgang mittelt entlang der Zeilen und dreht das Bild dabei, nach vieren liegt es richtig.
  for (let pass = 0; pass < 4; pass++) {
    const to = new Float32Array(size * size);
    for (let row = 0; row < size; row++) {
      if (row % ROWS === 0) yield;
      const start = row * size;
      let sum = from[start]! * (reach + 1);
      for (let k = 1; k < reach; k++) sum += from[start + Math.min(size - 1, k)]!;
      for (let k = 0; k < size; k++) {
        sum += from[start + Math.min(size - 1, k + reach)]!;
        to[k * size + row] = sum * share;
        sum -= from[start + Math.max(0, k - reach)]!;
      }
    }
    from = to;
  }
  return from;
}

export type Rgb = readonly [red: number, green: number, blue: number];

export const rgb = (hex: string): Rgb => [
  parseInt(hex.slice(1, 3), 16),
  parseInt(hex.slice(3, 5), 16),
  parseInt(hex.slice(5, 7), 16),
];

/** Farbverlauf als Tabelle mit 256 Stufen, je Stufe Rot, Grün und Blau. */
export function ramp(...stops: readonly (readonly [at: number, color: string])[]): Float32Array {
  const table = new Float32Array(256 * 3);
  for (let step = 0; step < 256; step++) {
    const part = step / 255;
    let k = 0;
    while (k < stops.length - 2 && part > stops[k + 1]![0]) k++;
    const [[from, first], [to, second]] = [stops[k]!, stops[k + 1]!];
    const mixed = Math.min(1, Math.max(0, (part - from) / (to - from)));
    const [a, b] = [rgb(first), rgb(second)];
    for (const channel of [0, 1, 2] as const) {
      table[step * 3 + channel] = a[channel] + (b[channel] - a[channel]) * mixed;
    }
  }
  return table;
}

/** Stelle in einer solchen Tabelle. */
export const rampAt = (value: number): number =>
  Math.min(255, Math.max(0, Math.round(value * 255))) * 3;

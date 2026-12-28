import type { Point } from './flight';
import { isOil, isSprig, type Garnish, type Sprig } from './ingredients';
import { SHAPES, type Piece } from './spread';

/** Ein Tropfen Öl oder ein Krümel, gemessen ab der Mitte der Pizza. */
export interface Drop extends Point {
  readonly size: number;
  readonly turn: number;
  /** 0 bis 1, wählt Farbe und Form. */
  readonly tone: number;
  /** Krümel statt Öl. */
  readonly bit: boolean;
  /** Von dort fließt das Öl bis hierher. */
  readonly from?: Point & { size: number };
}

export interface Splash {
  readonly id: number;
  readonly kind: Garnish;
  readonly drops: Drop[];
  /** Blätter und Hobel. */
  readonly pieces: Piece[];
  /** Ab dann gehört er ins gemalte Bild. */
  settled: boolean;
}

/** So weit reicht eine Portion beim Ziehen, in Punkten. */
export const PORTION = 600;
const REACH = 137;
const STEP = 3.5;
const CRUMBS = 250;
/** So viele Blätter oder Hobel hat eine Portion. */
const PIECES: Record<Sprig, number> = { basil: 9, rocket: 12, parmesan: 15 };
/** Blätter hängen nicht über den Rand. */
const INNER = 108;

let ids = 0;
const random = Math.random;
const around = (spread: number) => (random() + random() + random() - 1.5) * 1.4 * spread;
const isOn = ({ x, y }: Point) => Math.hypot(x, y) <= REACH;

export const newSplash = (kind: Garnish): Splash => ({
  id: ids++,
  kind,
  drops: [],
  pieces: [],
  settled: false,
});

/** Lässt Öl oder Gewürz entlang eines Wegs auf die Pizza. */
export class Pour {
  readonly splash: Splash;
  length = 0;
  private last: (Point & { size: number }) | null = null;
  private crumbs = 0;
  private leaves = 0.55;
  private readonly phase = random() * 9;

  /** @param portion so lang ist der Weg, über den sich eine Portion verteilt */
  constructor(
    private readonly kind: Garnish,
    private readonly portion = PORTION,
  ) {
    this.splash = newSplash(kind);
  }

  lift(): void {
    this.last = null;
  }

  /** @param speed Punkte je Millisekunde: Wer langsam zieht, bekommt einen dickeren Faden. */
  to(point: Point, speed = 0.7): void {
    if (!this.last) {
      if (!isOn(point)) return;
      this.last = { ...point, size: 4.4 };
      if (isOil(this.kind)) this.push({ ...point, size: 4.4 });
    }
    const start = this.last;
    const way = Math.hypot(point.x - start.x, point.y - start.y);
    const steps = Math.floor(way / STEP);
    const thick = Math.min(1.3, Math.max(0.78, 1.3 - speed * 0.4));
    for (let i = 1; i <= steps; i++) {
      const part = (i * STEP) / way;
      const x = start.x + (point.x - start.x) * part;
      const y = start.y + (point.y - start.y) * part;
      if (!isOn({ x, y })) return this.lift();
      this.length += STEP;
      const size = (3.1 + 1 * Math.sin(this.length / 15 + this.phase) + random() * 0.4) * thick;
      if (isSprig(this.kind)) {
        this.leaves += (PIECES[this.kind] / this.portion) * STEP;
        for (; this.leaves >= 1; this.leaves--) this.leaf(this.kind, { x, y });
      } else if (isOil(this.kind)) this.oil({ x, y, size });
      else {
        this.crumbs += (CRUMBS / this.portion) * STEP;
        for (; this.crumbs >= 1; this.crumbs--) this.crumb({ x, y }, 15);
      }
      this.last = { x, y, size };
    }
  }

  private oil(at: Point & { size: number }): void {
    this.push({ ...at, from: this.last ?? undefined });
    if (random() < 0.1) {
      const [angle, away] = [random() * 6.3, 6 + random() * 7];
      const spot = { x: at.x + Math.cos(angle) * away, y: at.y + Math.sin(angle) * away };
      this.push({ ...spot, size: 1 + random() * 1.4 });
    }
    if (random() < (this.kind === 'garlic-oil' ? 0.3 : 0.22)) this.crumb(at, 3.6);
  }

  private leaf(kind: Sprig, at: Point): void {
    const { pieces } = this.splash;
    const [x, y] = [at.x + around(9), at.y + around(9)];
    const inside = Math.min(1, INNER / Math.max(1, Math.hypot(x, y)));
    pieces.push({ kind, x: x * inside, y: y * inside, turn: random() * 6.3, size: 0.92 + random() * 0.2, shape: pieces.length % SHAPES });
  }

  private crumb({ x, y }: Point, spread: number): void {
    pushCrumb(this.splash, x + around(spread), y + around(spread));
  }

  private push(drop: Point & { size: number; from?: Drop['from'] }): void {
    if (isOn(drop)) this.splash.drops.push({ turn: 0, tone: random(), bit: false, ...drop });
  }
}

function pushCrumb(splash: Splash, x: number, y: number): void {
  if (!isOn({ x, y })) return;
  const size = splash.kind === 'chili' ? 1.7 + random() * 1.6 : 1.5 + random() * 1.2;
  splash.drops.push({ x, y, size, turn: random() * 6.3, tone: random(), bit: true });
}

const ZIGZAG: readonly Point[] = [
  { x: -62, y: -84 },
  { x: 78, y: -58 },
  { x: -98, y: -22 },
  { x: 98, y: 12 },
  { x: -84, y: 48 },
  { x: 60, y: 82 },
];

/** Der Weg der Flasche, wenn sie von selbst träufelt: in Schlangenlinien über die ganze Pizza. */
export function wander(): { points: readonly Point[]; length: number } {
  const turn = (random() - 0.5) * 0.9;
  const spots = ZIGZAG.map(({ x, y }) => ({
    x: x * Math.cos(turn) - y * Math.sin(turn),
    y: x * Math.sin(turn) + y * Math.cos(turn),
  }));
  const at = (i: number) => spots[Math.min(spots.length - 1, Math.max(0, i))]!;
  const points: Point[] = [];
  for (let i = 0; i < spots.length - 1; i++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    for (let k = 0; k < 24; k++) {
      const t = k / 24;
      const mix = (p: number, q: number, r: number, s: number) =>
        0.5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t ** 3);
      points.push({ x: mix(a.x, b.x, c.x, d.x), y: mix(a.y, b.y, c.y, d.y) });
    }
  }
  points.push(at(spots.length - 1));
  let length = 0;
  points.forEach((point, i) => {
    const before = points[i - 1];
    if (before) length += Math.hypot(point.x - before.x, point.y - before.y);
  });
  return { points, length };
}

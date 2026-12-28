import type { Point } from './flight';
import { isOil, isSprig, type Garnish, type Sprig } from './ingredients';
import { seededRandom } from './random';
import { SHAPES, type Piece } from './spread';

/** Eine Stelle auf dem Faden Öl. */
interface Bead extends Point {
  /** Halbe Breite des Fadens. */
  readonly size: number;
}

/** Ein Stück Faden, das von dort hierher läuft, oder ohne Anfang ein einzelner Tropfen. */
export interface Oil extends Bead {
  readonly from?: Bead;
}

/** Ein Krümel Gewürz. */
export interface Crumb extends Point {
  readonly size: number;
  readonly turn: number;
  /** 0 bis 1, wählt Farbe und Form. */
  readonly tone: number;
}

/** Was in einem Zug auf die Pizza kam, gemessen ab ihrer Mitte. */
export interface Strewn {
  /** Nie zweimal vergeben, auch nicht in verschiedenen Spielen. */
  readonly id: number;
  readonly kind: Garnish;
  readonly oil: readonly Oil[];
  /** Krümel, auch die Chili- und Knoblauchstückchen im Öl. */
  readonly crumbs: readonly Crumb[];
  /** Blätter und Hobel. */
  readonly pieces: readonly Piece[];
}

/** So weit reicht eine Portion, in Punkten: etwa zwei Züge quer über die Pizza. */
export const PORTION = 600;
/** Weiter außen fällt alles neben die Pizza. */
const REACH = 137;
/** Große Stücke hängen nicht über den Rand. */
const PIECE_REACH = 108;
/** Alle paar Punkte landet etwas. */
const STEP = 3.5;
const CRUMBS_PER_PORTION = 250;
const PIECES_PER_PORTION: Record<Sprig, number> = { basil: 9, rocket: 12, parmesan: 15 };
/** So oft hat eine Stelle auf dem Faden einen Spritzer daneben oder ein Stückchen darin. */
const SPLASH_SHARE = 0.1;
const BIT_SHARE = { 'chili-oil': 0.22, 'garlic-oil': 0.3 };
/** So weit streuen Krümel, Stückchen im Öl und Blätter um den Weg. */
const SPREAD = { crumb: 15, bit: 3.6, piece: 9 };
/** Punkte je Millisekunde, wenn die Hand gemütlich zieht. */
const USUAL_SPEED = 0.7;
const FULL_TURN = Math.PI * 2;

const isOver = ({ x, y }: Point) => Math.hypot(x, y) <= REACH;

let strokes = 0;

/** Ein Zug mit einem Extra über die Pizza. Es landet dort, wo man entlangfährt. */
export class Stroke implements Strewn {
  readonly id = strokes++;
  readonly oil: Oil[] = [];
  readonly crumbs: Crumb[] = [];
  readonly pieces: Piece[] = [];
  /** So weit ging der Zug schon über die Pizza. */
  length = 0;
  /** Alles ist gelandet. Vorher gehört es noch nicht ins gemalte Bild. */
  landed = false;
  private readonly random = seededRandom(this.id + 1);
  private hand: Point | null = null;
  /** Dort landete zuletzt etwas. Null, solange die Hand neben der Pizza ist. */
  private last: Bead | null = null;
  /** Angebrochene Krümel und Stücke bis zum nächsten ganzen. */
  private crumb = 0;
  private piece = 0.55;

  /**
   * @param reach so weit kommt der Zug mit dem, was noch in der Hand ist
   * @param portion auf so viel Weg verteilt sich eine ganze Portion
   */
  constructor(
    readonly kind: Garnish,
    private readonly reach: number = PORTION,
    private readonly portion: number = reach,
  ) {}

  /** Ist die Hand leer? */
  get empty(): boolean {
    return this.length >= this.reach;
  }

  /** Ist überhaupt etwas auf der Pizza gelandet? */
  get visible(): boolean {
    return this.oil.length + this.crumbs.length + this.pieces.length > 0;
  }

  /**
   * Zieht bis zu diesem Punkt. Was unterwegs neben der Pizza läge, bleibt in der Hand.
   *
   * @param speed Punkte je Millisekunde: Wer langsam zieht, bekommt einen dickeren Faden Öl.
   */
  to(point: Point, speed = USUAL_SPEED): void {
    if (!this.hand) this.begin(point);
    const start = this.hand!;
    const way = Math.hypot(point.x - start.x, point.y - start.y);
    const thick = Math.min(1.3, Math.max(0.78, 1.3 - speed * 0.4));
    for (let gone = STEP; gone <= way && !this.empty; gone += STEP) {
      const x = start.x + ((point.x - start.x) * gone) / way;
      const y = start.y + ((point.y - start.y) * gone) / way;
      const { last } = this;
      if (!last || !isOver({ x, y })) {
        this.begin({ x, y });
        continue;
      }
      this.length += STEP;
      const wave = Math.sin(this.length / 15 + this.id);
      const bead = { x, y, size: (3.1 + wave + this.random() * 0.4) * thick };
      this.land(bead, last);
      this.hand = this.last = bead;
    }
  }

  /** Setzt hier neu an. Liegt die Stelle auf der Pizza, beginnt dort ein Faden. */
  private begin({ x, y }: Point): void {
    this.hand = { x, y };
    this.last = isOver({ x, y }) ? { x, y, size: 4.4 } : null;
    if (this.last && isOil(this.kind)) this.oil.push(this.last);
  }

  private land(bead: Bead, from: Bead): void {
    const { kind, portion } = this;
    if (isOil(kind)) {
      this.oil.push({ ...bead, from });
      if (this.random() < SPLASH_SHARE) this.addSplash(bead);
      if (this.random() < BIT_SHARE[kind]) this.addCrumb(bead, SPREAD.bit);
    } else if (isSprig(kind)) {
      this.piece += (PIECES_PER_PORTION[kind] / portion) * STEP;
      for (; this.piece >= 1; this.piece--) this.addPiece(kind, bead);
    } else {
      this.crumb += (CRUMBS_PER_PORTION / portion) * STEP;
      for (; this.crumb >= 1; this.crumb--) this.addCrumb(bead, SPREAD.crumb);
    }
  }

  private addSplash({ x, y }: Point): void {
    const angle = this.random() * FULL_TURN;
    const away = 6 + this.random() * 7;
    const spot = { x: x + Math.cos(angle) * away, y: y + Math.sin(angle) * away };
    if (isOver(spot)) this.oil.push({ ...spot, size: 1 + this.random() * 1.4 });
  }

  private addCrumb(at: Point, spread: number): void {
    const spot = this.beside(at, spread);
    if (!isOver(spot)) return;
    const { random } = this;
    const size = this.kind === 'oregano' ? 1.5 + random() * 1.2 : 1.6 + random() * 1.5;
    this.crumbs.push({ ...spot, size, turn: random() * FULL_TURN, tone: random() });
  }

  private addPiece(kind: Sprig, at: Point): void {
    const { random } = this;
    const { x, y } = this.beside(at, SPREAD.piece);
    const inside = Math.min(1, PIECE_REACH / Math.max(1, Math.hypot(x, y)));
    this.pieces.push({
      kind,
      x: x * inside,
      y: y * inside,
      turn: random() * FULL_TURN,
      size: 0.92 + random() * 0.2,
      shape: this.pieces.length % SHAPES,
    });
  }

  /** Ein Punkt in der Nähe, meist dicht daneben. */
  private beside({ x, y }: Point, spread: number): Point {
    const { random } = this;
    const off = () => (random() + random() + random() - 1.5) * 1.4 * spread;
    return { x: x + off(), y: y + off() };
  }
}

/** Bewegt sich der Finger so lange nicht weiter als so weit, hält er still. */
const STILL_MS = 200;
const STILL_REACH = 4;
/** Wer still hält, streut auf einem kleinen Kreis weiter, in 2 Sekunden etwa die halbe Portion. */
const CIRCLE = { radius: 7, msPerTurn: 380 };

/**
 * Entscheidet, ob ein Finger zieht oder still hält. Beides zugleich würde langsame Züge verdoppeln, und
 * ein ruhender Finger zittert immer ein wenig.
 */
export class Hold {
  private restMs = 0;

  constructor(private anchor: Point) {}

  get still(): boolean {
    return this.restMs >= STILL_MS;
  }

  move(at: Point): void {
    if (Math.hypot(at.x - this.anchor.x, at.y - this.anchor.y) <= STILL_REACH) return;
    this.anchor = at;
    this.restMs = 0;
  }

  /** Nach so viel Zeit: Dorthin geht es im Stillhalten weiter. Null, solange der Finger zieht. */
  wait(ms: number): Point | null {
    this.restMs += ms;
    if (!this.still) return null;
    const angle = (this.restMs / CIRCLE.msPerTurn) * FULL_TURN;
    const { x, y } = this.anchor;
    return { x: x + Math.cos(angle) * CIRCLE.radius, y: y + Math.sin(angle) * CIRCLE.radius };
  }
}

/** Wendepunkte der Schlangenlinie. */
const TURNS: readonly Point[] = [
  { x: -62, y: -84 },
  { x: 78, y: -58 },
  { x: -98, y: -22 },
  { x: 98, y: 12 },
  { x: -84, y: 48 },
  { x: 60, y: 82 },
];
const POINTS_PER_BEND = 24;

/** In Schlangenlinien über die ganze Pizza, jedes Mal ein wenig anders gedreht. */
function wander(turn: number): Point[] {
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)];
  const turns = TURNS.map(({ x, y }) => ({ x: x * cos - y * sin, y: x * sin + y * cos }));
  const at = (i: number) => turns[Math.min(turns.length - 1, Math.max(0, i))]!;
  /** Weicher Bogen von b nach c (Catmull-Rom). */
  const bend = (a: number, b: number, c: number, d: number, t: number) =>
    b + ((c - a) * t + (2 * a - 5 * b + 4 * c - d) * t ** 2 + (3 * (b - c) + d - a) * t ** 3) / 2;
  return Array.from({ length: (turns.length - 1) * POINTS_PER_BEND + 1 }, (_, i) => {
    const from = Math.floor(i / POINTS_PER_BEND);
    const t = (i % POINTS_PER_BEND) / POINTS_PER_BEND;
    const [a, b, c, d] = [at(from - 1), at(from), at(from + 1), at(from + 2)];
    return { x: bend(a.x, b.x, c.x, d.x, t), y: bend(a.y, b.y, c.y, d.y, t) };
  });
}

/** Ein Extra, das sich von selbst verteilt. Auf diesem Weg zieht die Hand über die Pizza. */
export interface Scattered {
  readonly stroke: Stroke;
  readonly path: readonly Point[];
}

/** @param share dieser Teil einer Portion verteilt sich über den ganzen Weg */
export function scatter(kind: Garnish, share = 1): Scattered {
  const path = wander((seededRandom(strokes)() - 0.5) * 0.9);
  const length = path.reduce(
    (sum, { x, y }, i) => (i ? sum + Math.hypot(x - path[i - 1]!.x, y - path[i - 1]!.y) : 0),
    0,
  );
  return { stroke: new Stroke(kind, length, length / share), path };
}

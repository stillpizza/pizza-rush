import { SILENT, type OnCue } from './cues';
import type { Point } from './flight';
import type { Garnish, Ingredient } from './ingredients';
import type { Pieces, WishStage } from './order';
import { PORTION, scatter, Stroke, type Scattered } from './strew';
import type { Ticket } from './tickets';

/** Eine gebackene Pizza, die noch geschnitten, belegt und eingepackt wird. */
export interface BakedPizza {
  readonly ticket: Ticket;
  readonly stage: WishStage;
  readonly toppings: readonly Ingredient[];
  /** Markierungen, an denen schon geschnitten ist, von 0 an gezählt. */
  readonly cuts: readonly number[];
  /** Diese Extras stehen für sie bereit. */
  readonly extras: readonly Garnish[];
  /** Jeder Zug, in dem ein Extra darauf kam, der neueste zuletzt. */
  readonly strokes: readonly Stroke[];
  /** Extras, von denen eine ganze Portion zählt. Jedes höchstens einmal. */
  readonly garnishes: readonly Garnish[];
  /** Nur im Prototyp: So lange ist sie schon aus dem Ofen, im Karton zählt die Zeit weniger. */
  readonly cooling: { ms: number };
}

export const COLD_MS = 25_000;
/** Im Karton hält sie dreimal so lange warm. */
export const CARTON = 1 / 3;
export const warmth = ({ ms }: BakedPizza['cooling']): number => Math.max(0, 1 - ms / COLD_MS);

/** Wie viel von einer Portion schon darauf ist, 0 bis 1. */
export function shareOf({ garnishes, strokes }: BakedPizza, kind: Garnish): number {
  if (garnishes.includes(kind)) return 1;
  const way = strokes.reduce((sum, stroke) => sum + (stroke.kind === kind ? stroke.length : 0), 0);
  return Math.min(1, way / PORTION);
}

/** So viele Schnitte durch die Mitte ergeben diese Stücke. */
export const cutsFor = (pieces: Pieces): number => pieces / 2;

export const piecesOf = ({ cuts }: BakedPizza): number => Math.max(1, cuts.length * 2);

/** Richtung einer Markierung in Grad ab der Senkrechten. Keine liegt genau unter den Zetteln. */
export const markAngle = (pieces: Pieces, mark: number): number =>
  ((mark + 0.5) * 180) / cutsFor(pieces);

/**
 * So viel näher muss eine schon geschnittene Markierung liegen, damit sie gemeint ist, als Anteil
 * am Abstand zweier Markierungen.
 */
const CUT_HANDICAP = 0.28;

/** Die Markierung, die ein Schnitt in dieser Richtung meint. */
export function markAlong({ ticket, cuts }: BakedPizza, angle: number): number {
  const { pieces } = ticket.customer.order;
  const handicap = (180 / cutsFor(pieces)) * CUT_HANDICAP;
  const away = (mark: number) => {
    const turned = Math.abs(angle - markAngle(pieces, mark)) % 180;
    return Math.min(turned, 180 - turned) + (cuts.includes(mark) ? handicap : 0);
  };
  const marks = Array.from({ length: cutsFor(pieces) }, (_, mark) => mark);
  return marks.reduce((best, mark) => (away(mark) < away(best) ? mark : best));
}

export interface Circle extends Point {
  readonly radius: number;
}

/** Eine Strecke quer über die Pizza. */
export interface Chord {
  readonly from: Point;
  readonly to: Point;
}

/** Kürzere Bewegungen sind kein Wisch. */
const MIN_SWIPE = 40;
/** So lang muss ein Schnitt mindestens sein. */
const MIN_CUT = 110;

/** Wohin eine Strecke zeigt, in Grad ab der Senkrechten, oder warum sie kein Schnitt ist. */
export function readChord({ from, to }: Chord, circle: Circle): number | 'short' | 'offCenter' {
  const [x, y] = [to.x - from.x, to.y - from.y];
  const length = Math.hypot(x, y);
  if (length < MIN_SWIPE) return 'short';
  const along = ((circle.x - from.x) * x + (circle.y - from.y) * y) / length ** 2;
  const near = Math.min(1, Math.max(0, along));
  const away = Math.hypot(from.x + near * x - circle.x, from.y + near * y - circle.y);
  if (length < MIN_CUT || away > circle.radius / 3) return 'offCenter';
  return ((Math.atan2(x, -y) * 180) / Math.PI + 180) % 180;
}

/** Verfolgt einen Finger und meldet jede Strecke, die er über die Pizza zieht. */
export class Swipe {
  private from: Point | null;

  constructor(
    private last: Point,
    private readonly circle: Circle,
  ) {
    this.from = this.covers(last) ? last : null;
  }

  /** Liefert die Strecke, sobald der Finger die Pizza wieder verlässt. */
  move(point: Point): Chord | null {
    const { last } = this;
    this.last = point;
    // Auch ein schneller Wisch zählt, der die Pizza zwischen zwei Meldungen ganz überspringt.
    const crossings = this.crossings(last, point);
    const from = this.from ?? crossings[0] ?? null;
    if (this.covers(point)) {
      this.from = from ?? point;
      return null;
    }
    this.from = null;
    return from ? { from, to: crossings.at(-1) ?? last } : null;
  }

  /** Liefert die Strecke, wenn der Finger mitten auf der Pizza loslässt. */
  end(): Chord | null {
    const { from, last } = this;
    this.from = null;
    return from && { from, to: last };
  }

  private covers({ x, y }: Point): boolean {
    return Math.hypot(x - this.circle.x, y - this.circle.y) <= this.circle.radius;
  }

  /** Wo dieser Weg den Rand der Pizza kreuzt. */
  private crossings(from: Point, to: Point): Point[] {
    const { x, y, radius } = this.circle;
    const [dx, dy] = [to.x - from.x, to.y - from.y];
    const a = dx ** 2 + dy ** 2;
    const b = (from.x - x) * dx + (from.y - y) * dy;
    const root = b ** 2 - a * ((from.x - x) ** 2 + (from.y - y) ** 2 - radius ** 2);
    if (a === 0 || root < 0) return [];
    return [-1, 1]
      .map((side) => (-b + side * Math.sqrt(root)) / a)
      .filter((part) => part >= 0 && part <= 1)
      .map((part) => ({ x: from.x + part * dx, y: from.y + part * dy }));
  }
}

export type CutResult = 'cut' | 'already';

/** Die Station Anrichten ohne Darstellung. Geschnitten und belegt wird immer die erste Pizza. */
export class Board {
  /** Die Pizza, die zuerst aus dem Ofen kam, ist vorne. */
  pizzas: readonly BakedPizza[] = [];

  constructor(private readonly onCue: OnCue = SILENT) {}

  get current(): BakedPizza | null {
    return this.pizzas[0] ?? null;
  }

  add(pizza: Pick<BakedPizza, 'ticket' | 'stage' | 'toppings' | 'extras'>): void {
    this.pizzas = [
      ...this.pizzas,
      { ...pizza, cuts: [], strokes: [], garnishes: [], cooling: { ms: 0 } },
    ];
  }

  /** Die erste Markierung, an der noch nicht geschnitten ist. */
  get nextMark(): number | null {
    const { current } = this;
    if (!current) return null;
    for (let mark = 0; mark < cutsFor(current.ticket.customer.order.pieces); mark++) {
      if (!current.cuts.includes(mark)) return mark;
    }
    return null;
  }

  /** Schneidet an dieser Markierung einmal ganz durch. */
  cut(mark: number): CutResult {
    const { current } = this;
    if (!current || current.cuts.includes(mark)) return 'already';
    this.change({ ...current, cuts: [...current.cuts, mark] });
    this.onCue('wheel');
    return 'cut';
  }

  /** Beginnt einen Zug mit dem, was von der Portion übrig ist. Null, wenn nichts mehr übrig ist. */
  startStroke(kind: Garnish): Stroke | null {
    const left = this.left(kind);
    return left > 0 ? this.lay(new Stroke(kind, PORTION * left, PORTION)) : null;
  }

  /**
   * Zieht bis zu diesem Punkt weiter.
   *
   * @returns ob die Portion damit ganz auf der Pizza ist
   */
  strew(stroke: Stroke, to: Point, speed?: number): boolean {
    const { current } = this;
    // Inzwischen kann ein anderer Finger die Pizza eingepackt haben.
    if (!current?.strokes.includes(stroke)) return false;
    stroke.to(to, speed);
    return stroke.empty && this.complete(stroke.kind);
  }

  /** Der Rest der Portion verteilt sich von selbst. Sie zählt sofort als ganz. */
  scatter(kind: Garnish): Scattered | null {
    const left = this.left(kind);
    if (left <= 0) return null;
    const scattered = scatter(kind, left);
    this.lay(scattered.stroke);
    this.complete(kind);
    return scattered;
  }

  private left(kind: Garnish): number {
    return this.current ? 1 - shareOf(this.current, kind) : 0;
  }

  private lay(stroke: Stroke): Stroke {
    const current = this.current!;
    this.change({ ...current, strokes: [...current.strokes, stroke] });
    return stroke;
  }

  private complete(kind: Garnish): boolean {
    const current = this.current!;
    if (current.garnishes.includes(kind)) return false;
    this.change({ ...current, garnishes: [...current.garnishes, kind] });
    return true;
  }

  /** Nimmt die erste Pizza vom Brett. */
  take(): BakedPizza | null {
    const { current } = this;
    if (current) this.pizzas = this.pizzas.slice(1);
    return current;
  }

  private change(pizza: BakedPizza): void {
    this.pizzas = [pizza, ...this.pizzas.slice(1)];
  }
}

import { SILENT, type OnCue } from './cues';
import type { Point } from './flight';
import { isSeasoning, type Garnish, type Ingredient, type Seasoning } from './ingredients';
import { createExtras, type Pieces, type WishStage } from './order';
import type { Splash } from './season';
import type { Ticket } from './tickets';

/** Eine gebackene Pizza, die noch geschnitten, belegt und eingepackt wird. */
export interface BakedPizza {
  readonly ticket: Ticket;
  readonly stage: WishStage;
  readonly toppings: readonly Ingredient[];
  /** Markierungen, an denen schon geschnitten ist, von 0 an gezählt. */
  readonly cuts: readonly number[];
  /** Jedes Extra höchstens einmal. */
  readonly garnishes: readonly Garnish[];
  /** Was in den Schalen und Flaschen zur Wahl steht. */
  readonly choice: readonly Garnish[];
  readonly splashes: readonly Splash[];
  /** Wie viel von einer Portion schon drauf ist, 0 bis 1. */
  readonly poured: Partial<Record<Seasoning, number>>;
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
export type GarnishResult = 'placed' | 'already' | 'noPizza';

/** Die Station Fertig ohne Darstellung. Geschnitten und belegt wird immer die erste Pizza. */
export class Board {
  /** Die Pizza, die zuerst aus dem Ofen kam, ist vorne. */
  pizzas: readonly BakedPizza[] = [];

  constructor(private readonly onCue: OnCue = SILENT) {}

  get current(): BakedPizza | null {
    return this.pizzas[0] ?? null;
  }

  add(ticket: Ticket, stage: WishStage, toppings: readonly Ingredient[]): void {
    this.pizzas = [...this.pizzas, { ticket, stage, toppings, cuts: [], garnishes: [], choice: createExtras(ticket.customer.order, Math.random), splashes: [], poured: {} }];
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

  garnish(kind: Garnish): GarnishResult {
    const { current } = this;
    if (!current) return 'noPizza';
    if (current.garnishes.includes(kind)) return 'already';
    this.change({ ...current, garnishes: [...current.garnishes, kind] });
    if (!isSeasoning(kind)) this.onCue('garnish');
    return 'placed';
  }

  addSplash(splash: Splash): void {
    const { current } = this;
    if (current) this.change({ ...current, splashes: [...current.splashes, splash] });
  }

  /** Liefert, wie viel von der Portion jetzt drauf ist. */
  pour(kind: Seasoning, share: number): number {
    const { current } = this;
    if (!current) return 0;
    const poured = Math.min(1, (current.poured[kind] ?? 0) + share);
    this.change({ ...current, poured: { ...current.poured, [kind]: poured } });
    return poured > 0.999 ? 1 : poured;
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

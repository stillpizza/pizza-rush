import { isSprig } from '../core/ingredients';
import { release, toCanvas, type Picture } from './canvas';
import { paintPizza, type Recipe } from './paint';
import { createGround, FIELD, type Ground, type Steps } from './relief';
import { drawLoad } from './shapes';

/** Größer wird nicht gemalt: Das kostet mehr Zeit, als man noch Unterschied sieht. */
const MAX_SIZE = 720;
/** So lange darf je Bild des Spiels gemalt werden, wenn jemand darauf wartet oder nicht. */
const BUDGET_MS = { now: 6, ahead: 3 };
/** So viele fertige Bilder bleiben liegen, auch wenn sie gerade niemand braucht. */
const KEPT = 8;

/** Wartet der Spieler auf das Bild, oder wird es erst später gebraucht? */
export type Urgency = keyof typeof BUDGET_MS;

interface Job {
  readonly steps: Steps<void>;
  urgency: Urgency;
  /** In welcher Runde das Bild zuletzt gewünscht war. */
  wanted: number;
}

/** Gleiche Pizzen haben denselben Schlüssel und sehen gleich aus. */
export const keyOf = ({ stage, sauced, toppings, cuts = [], garnishes = [], splashes = [] }: Recipe): string =>
  [stage, sauced ? 'sauce' : 'dough', toppings.join('+'), cuts.join('+'), garnishes.filter(isSprig).join('+'), splashes.map(({ id }) => id).join('+')].join(
    '|',
  );

/** Womit gemalt wird. In Tests gibt es kein Zeichenfeld und eine eigene Uhr. */
const TOOLS = { draw: drawLoad, toPicture: toCanvas, now: () => performance.now() };

/**
 * Malt Pizzen in kleinen Schritten nebenher, damit das Spiel nicht stockt. Eine Station wünscht sich ihr
 * Bild in jedem Bild des Spiels neu, was niemand mehr wünscht, fällt weg.
 */
export class Painter {
  private readonly pictures = new Map<string, { picture: Picture; wanted: number }>();
  private readonly jobs = new Map<string, Job>();
  private ground: Ground | null = null;
  private readonly preparing: Steps<void>;
  private round = 0;
  private readonly size: number;

  /** @param pixels Bildpunkte je Punkt des Spielfelds */
  constructor(
    pixels: number,
    private readonly tools = TOOLS,
  ) {
    this.size = Math.min(MAX_SIZE, Math.round(FIELD * pixels));
    this.preparing = this.prepare();
  }

  /** So viele fertige Bilder liegen bereit. */
  get kept(): number {
    return this.pictures.size;
  }

  /** Das fertige Bild von oben, oder null, bis es gemalt ist. */
  want(recipe: Recipe, urgency: Urgency): Picture | null {
    const key = keyOf(recipe);
    const { round } = this;
    const ready = this.pictures.get(key);
    if (ready) {
      // Zuletzt gebrauchte Bilder stehen hinten und bleiben am längsten.
      this.pictures.delete(key);
      this.pictures.set(key, { ...ready, wanted: round });
      return ready.picture;
    }
    const job = this.jobs.get(key);
    if (!job) this.jobs.set(key, { steps: this.paint(key, recipe), urgency, wanted: round });
    else {
      if (job.wanted < round || urgency === 'now') job.urgency = urgency;
      job.wanted = round;
    }
    return null;
  }

  /** Einmal je Bild des Spiels, nachdem alle ihre Wünsche genannt haben. */
  advance(): void {
    for (const [key, { wanted }] of this.jobs) {
      if (wanted < this.round) this.jobs.delete(key);
    }
    this.round++;
    const start = this.tools.now();
    // Mindestens ein Schritt, auch wenn die Uhr grob geht.
    for (;;) {
      const jobs = [...this.jobs.values()];
      const job = jobs.find(({ urgency }) => urgency === 'now') ?? jobs[0];
      if (!job && this.ground) return;
      (this.ground ? job! : { steps: this.preparing }).steps.next();
      if (this.tools.now() - start >= BUDGET_MS[job?.urgency ?? 'ahead']) return;
    }
  }

  private *prepare(): Steps<void> {
    this.ground = yield* createGround(this.size);
  }

  private *paint(key: string, recipe: Recipe): Steps<void> {
    const pixels = yield* paintPizza(this.ground!, recipe, this.tools.draw);
    yield;
    const picture = this.tools.toPicture(pixels, this.size);
    this.pictures.set(key, { picture, wanted: this.round });
    this.jobs.delete(key);
    for (const [old, { picture, wanted }] of this.pictures) {
      // Was eine Station gerade zeigt, bleibt auf jeden Fall.
      if (this.pictures.size <= KEPT || wanted >= this.round - 1) break;
      this.pictures.delete(old);
      release(picture);
    }
  }
}

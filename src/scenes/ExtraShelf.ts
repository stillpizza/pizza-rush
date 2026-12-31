import type { GameObjects, Scene } from 'phaser';
import { shareOf, type BakedPizza } from '../core/board';
import type { Point } from '../core/flight';
import { isSprig, type Garnish } from '../core/ingredients';
import { addImage, addWideImage } from '../images';
import { t } from '../texts';
import { addText, TEXT, YELLOW, type Own } from './look';

const PLACE = { x: 45, step: 87, y: 495, height: 92 };
/** Flaschen und Streuer stehen auf dem Tresen und ragen über ihren Platz hinaus. */
const BOTTLE = { y: PLACE.y - 21, scale: 0.93 };
/** Lange Namen bekommen ein breiteres Schild, sonst ist es so breit wie der Platz. */
const LABEL = { y: PLACE.y + 30, margin: 10, width: 74, height: 28, corner: 11 };
const BAR = { y: PLACE.y + 39.5, width: 56, height: 3 };
const USED_ALPHA = 0.4;
/** So blinkt, was noch fehlt. */
const BLINK = { ms: 2000, periodMs: 500, alpha: 0.2 };

interface Place {
  readonly kind: Garnish;
  readonly parts: readonly (
    GameObjects.Image | GameObjects.NineSlice | GameObjects.Rectangle | GameObjects.Text
  )[];
  /** Flasche, Streuer oder was in der Schale liegt. */
  readonly content: GameObjects.Image;
  readonly bar: GameObjects.Rectangle;
}

/** Die drei Extras, die zu einer Pizza bereitstehen, jedes mit Schild und Balken. */
export class ExtraShelf {
  private pizza: BakedPizza['ticket'] | null = null;
  private places: readonly Place[] = [];
  /** Was gerade blinkt, und wie lange noch. */
  private blinking: readonly Garnish[] = [];
  private blinkMs = 0;

  constructor(
    private readonly scene: Scene,
    private readonly own: Own,
  ) {}

  kindAt({ x, y }: Point): Garnish | null {
    if (Math.abs(y - PLACE.y) > PLACE.height / 2 || x < 0) return null;
    return this.places[Math.round((x - PLACE.x) / PLACE.step)]?.kind ?? null;
  }

  /** Dort steht dieses Extra, wenn es gerade zur Wahl steht. */
  homeOf(kind: Garnish): Point | null {
    const index = this.places.findIndex((place) => place.kind === kind);
    if (index < 0) return null;
    return { x: PLACE.x + index * PLACE.step, y: isSprig(kind) ? PLACE.y - 12 : BOTTLE.y };
  }

  /** So groß steht eine Flasche hier. */
  readonly scale = BOTTLE.scale;

  /** Welche Extras gerade blinken, für Browser-Tests. */
  get blinks(): string {
    return this.blinking.join(' ');
  }

  blink(kinds: readonly Garnish[]): void {
    this.blinking = kinds;
    this.blinkMs = BLINK.ms;
  }

  /** @param isAway hält gerade jemand diese Flasche in der Hand? */
  update(ms: number, current: BakedPizza | null, isAway: (kind: Garnish) => boolean): void {
    // Jede Pizza bringt ihre eigenen Extras mit.
    if (this.pizza !== (current?.ticket ?? null)) {
      this.pizza = current?.ticket ?? null;
      for (const { parts } of this.places) for (const part of parts) part.destroy();
      this.places = (current?.extras ?? []).map((kind, index) => this.place(kind, index));
      this.blinking = [];
    }
    if (!current) return;
    this.blinkMs = Math.max(0, this.blinkMs - ms);
    const dark = this.blinkMs % BLINK.periodMs > BLINK.periodMs / 2;
    for (const { kind, parts, content, bar } of this.places) {
      if (this.blinking.includes(kind)) {
        for (const part of parts) part.setAlpha(dark ? BLINK.alpha : 1);
      }
      const share = shareOf(current, kind);
      // Aus einer Schale nimmt man nur etwas heraus, eine Flasche als Ganzes.
      content.setVisible(isSprig(kind) || !isAway(kind));
      if (current.garnishes.includes(kind)) content.setAlpha(USED_ALPHA);
      bar.setVisible(share > 0).setScale(share, 1);
    }
    if (this.blinkMs === 0) this.blinking = [];
  }

  private place(kind: Garnish, index: number): Place {
    const { scene, own } = this;
    const x = PLACE.x + index * PLACE.step;
    const label = addText(scene, x, LABEL.y, t(`garnish.${kind}`), 'small', TEXT.light);
    const plate = {
      x,
      y: PLACE.y + 31,
      width: Math.max(LABEL.width, label.width + LABEL.margin),
      height: LABEL.height,
      corner: LABEL.corner,
    };
    const bar = scene.add.rectangle(x - BAR.width / 2, BAR.y, BAR.width, BAR.height, YELLOW);
    bar.setOrigin(0, 0.5);
    const content = isSprig(kind)
      ? addImage(scene, `heap-${kind}`, x, PLACE.y - 9.5)
      : addImage(scene, kind, x, BOTTLE.y, BOTTLE.scale);
    const parts = isSprig(kind)
      ? [addImage(scene, 'bowl-garnish', x, PLACE.y), content]
      : [addImage(scene, 'stand', x, PLACE.y), content, addWideImage(scene, 'plate', plate)];
    const all = [...parts, bar, label].map((part) => own(part.setDepth(2)));
    return { kind, parts: all, content, bar };
  }
}

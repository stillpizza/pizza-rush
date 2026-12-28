import type { GameObjects, Scene } from 'phaser';
import { shareOf, type BakedPizza } from '../core/board';
import type { Point } from '../core/flight';
import { isSprig, type Garnish } from '../core/ingredients';
import { addImage } from '../images';
import { t } from '../texts';
import { addText, TEXT, YELLOW, type onLayer } from './look';

const PLACE = { x: 42, step: 76, y: 495, height: 92 };
/** Flaschen und Streuer stehen auf dem Tresen und ragen über ihren Platz hinaus. */
const BOTTLE = { y: PLACE.y - 21, scale: 0.93 };
const LABEL = { y: PLACE.y + 30, width: 63 };
const BAR = { y: PLACE.y + 39.5, width: 56, height: 3 };
const USED_ALPHA = 0.4;

interface Place {
  readonly kind: Garnish;
  readonly parts: readonly GameObjects.GameObject[];
  /** Flasche, Streuer oder was in der Schale liegt. */
  readonly content: GameObjects.Image;
  readonly bar: GameObjects.Rectangle;
}

/** Die drei Extras, die zu einer Pizza bereitstehen, jedes mit Schild und Balken. */
export class ExtraShelf {
  private pizza: BakedPizza['ticket'] | null = null;
  private places: readonly Place[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly own: ReturnType<typeof onLayer>,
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

  /** @param isAway hält gerade jemand diese Flasche in der Hand? */
  update(current: BakedPizza | null, isAway: (kind: Garnish) => boolean): void {
    // Jede Pizza bringt ihre eigenen Extras mit.
    if (this.pizza !== (current?.ticket ?? null)) {
      this.pizza = current?.ticket ?? null;
      for (const { parts } of this.places) for (const part of parts) part.destroy();
      this.places = (current?.extras ?? []).map((kind, index) => this.place(kind, index));
    }
    if (!current) return;
    for (const { kind, content, bar } of this.places) {
      const share = shareOf(current, kind);
      // Aus einer Schale nimmt man nur etwas heraus, eine Flasche als Ganzes.
      content.setVisible(isSprig(kind) || !isAway(kind));
      content.setAlpha(current.garnishes.includes(kind) ? USED_ALPHA : 1);
      bar.setVisible(share > 0).setScale(share, 1);
    }
  }

  private place(kind: Garnish, index: number): Place {
    const { scene, own } = this;
    const x = PLACE.x + index * PLACE.step;
    const label = addText(scene, x, LABEL.y, t(`garnish.${kind}`), 12.5, TEXT.light);
    label.setScale(Math.min(1, LABEL.width / label.width));
    const bar = scene.add.rectangle(x - BAR.width / 2, BAR.y, BAR.width, BAR.height, YELLOW);
    bar.setOrigin(0, 0.5);
    const content = isSprig(kind)
      ? addImage(scene, `heap-${kind}`, x, PLACE.y - 9.5)
      : addImage(scene, kind, x, BOTTLE.y, BOTTLE.scale);
    const parts = isSprig(kind)
      ? [addImage(scene, 'bowl-garnish', x, PLACE.y), content]
      : [addImage(scene, 'stand', x, PLACE.y), content, addImage(scene, 'plate', x, PLACE.y + 31)];
    const all = [...parts, bar, label].map((part) => own(part.setDepth(2)));
    return { kind, parts: all, content, bar };
  }
}

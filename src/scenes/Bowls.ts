import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { INGREDIENTS, type Ingredient } from '../core/ingredients';
import type { Round } from '../core/round';
import { addImage, swapImage, type ImageName } from '../images';
import { t } from '../texts';
import { addText, TEXT, type onLayer } from './look';

/** Mitte der ersten Schale, Abstand zur nächsten und oberer Rand. */
const ROW = { x: 51, step: 97, y: 380 };
const SIZE = { width: 88, height: 84 };
/** Die Vertiefung, in der die Zutaten liegen. Ihre Mitte ist etwas über der Mitte der Schale. */
const INSIDE = { width: 78, height: 71 };

interface Bowl {
  root: GameObjects.Container;
  heap: GameObjects.Image;
  ghost: GameObjects.Image;
  sign: GameObjects.Image;
  label: GameObjects.Text;
  /** So viele Portionen sind zu sehen, anfangs noch keine Zahl: -1. */
  shown: number;
}

/** Vier Schalen mit dem, was für die Pizza auf der Arbeitsfläche zur Wahl steht. */
export class Bowls {
  private readonly bowls: Record<Ingredient, Bowl>;
  /** Abstand der Reihe von ihrem Platz, solange die Theke fährt. */
  private shift = 0;

  constructor(
    private readonly scene: Scene,
    own: ReturnType<typeof onLayer>,
    private readonly round: Round,
  ) {
    this.bowls = Object.fromEntries(INGREDIENTS.map((kind) => [kind, this.create(own)])) as Record<
      Ingredient,
      Bowl
    >;
  }

  /** Die Schale an dieser Stelle. Die Grenzen liegen mitten in den Lücken. */
  at({ x, y }: Point): Ingredient | null {
    if (y < ROW.y - 6 || y > ROW.y + SIZE.height + 16) return null;
    return this.round.choice[Math.round((x - this.shift - ROW.x) / ROW.step)] ?? null;
  }

  /** Was auf den Schildern steht, für Browser-Tests. */
  get signs(): string {
    return this.round.choice.map((kind) => this.bowls[kind].label.text).join(' ');
  }

  /** Dort liegen die Zutaten in der Schale. */
  centerOf(kind: Ingredient): Point {
    const place = this.round.choice.indexOf(kind);
    return { x: this.shift + ROW.x + place * ROW.step, y: ROW.y + SIZE.height * 0.42 };
  }

  /** @param shift so weit ist die Reihe noch von ihrem Platz entfernt */
  update(shift: number): void {
    this.shift = shift;
    const { choice, stock } = this.round;
    // Je Bild nur eine Schale: Zu Spielbeginn ist ihr Inhalt vielleicht noch nicht gemalt, das dauert.
    const next = choice.find((kind) => this.bowls[kind].shown !== stock.count(kind));
    if (next) this.fill(this.bowls[next], next, stock.count(next));
    for (const kind of INGREDIENTS) {
      const { root, shown } = this.bowls[kind];
      root.setVisible(choice.includes(kind) && shown >= 0).setX(this.centerOf(kind).x);
    }
  }

  private fill(bowl: Bowl, kind: Ingredient, count: number): void {
    const empty = count === 0;
    bowl.shown = count;
    bowl.heap.setVisible(!empty);
    if (empty) swapImage(bowl.ghost, `cut-${kind}`);
    else swapImage(bowl.heap, `heap-${kind}-${count}`).setDisplaySize(INSIDE.width, INSIDE.height);
    bowl.ghost.setVisible(empty);
    bowl.sign.setTexture((empty ? 'sign-cut' : 'sign') satisfies ImageName);
    bowl.label
      .setText(empty ? t('bowl.cut') : String(count))
      .setColor(empty ? TEXT.dark : TEXT.light);
  }

  private create(own: ReturnType<typeof onLayer>): Bowl {
    const { scene } = this;
    const { height } = SIZE;
    const paper = addImage(scene, 'bowl', 0, -height / 2 + 1);
    // Was darin liegt, setzt erst `fill` ein.
    const ghost = addImage(scene, 'sign', 0, -height * 0.6).setAlpha(0.4);
    const heap = addImage(scene, 'sign', 0, -height / 2 - 1.5);
    const sign = addImage(scene, 'sign', 0, -1);
    const label = addText(scene, 0, -2, '', 15.5, TEXT.light);
    const root = own(
      scene.add.container(0, ROW.y + height, [paper, ghost, heap, sign, label]).setDepth(4),
    );
    return { root, heap, ghost, sign, label, shown: -1 };
  }
}

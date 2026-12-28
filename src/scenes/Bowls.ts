import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { INGREDIENTS, type Ingredient } from '../core/ingredients';
import type { Round } from '../core/round';
import { addImage, type ImageName } from '../images';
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
    this.bowls = Object.fromEntries(
      INGREDIENTS.map((kind) => [kind, this.create(own, kind)]),
    ) as Record<Ingredient, Bowl>;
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
    for (const kind of INGREDIENTS) {
      const bowl = this.bowls[kind];
      bowl.root.setVisible(choice.includes(kind)).setX(this.centerOf(kind).x);
      const count = stock.count(kind);
      if (bowl.shown !== count) this.fill(bowl, kind, count);
    }
  }

  private fill(bowl: Bowl, kind: Ingredient, count: number): void {
    const empty = count === 0;
    bowl.shown = count;
    bowl.heap.setVisible(!empty);
    if (!empty) bowl.heap.setTexture(`heap-${kind}-${count}` satisfies ImageName);
    bowl.ghost.setVisible(empty);
    bowl.sign.setTexture((empty ? 'sign-cut' : 'sign') satisfies ImageName);
    bowl.label
      .setText(empty ? t('bowl.cut') : String(count))
      .setColor(empty ? TEXT.dark : TEXT.light);
  }

  private create(own: ReturnType<typeof onLayer>, kind: Ingredient): Bowl {
    const { scene } = this;
    const { height } = SIZE;
    const paper = addImage(scene, 'bowl', 0, -height / 2 + 1);
    const ghost = addImage(scene, `cut-${kind}`, 0, -height * 0.6).setAlpha(0.4);
    const heap = addImage(scene, `heap-${kind}-1`, 0, -height / 2 - 1.5);
    heap.setDisplaySize(INSIDE.width, INSIDE.height);
    const sign = addImage(scene, 'sign', 0, -1);
    const label = addText(scene, 0, -2, '', 15.5, TEXT.light);
    const root = own(
      scene.add.container(0, ROW.y + height, [paper, ghost, heap, sign, label]).setDepth(4),
    );
    return { root, heap, ghost, sign, label, shown: -1 };
  }
}

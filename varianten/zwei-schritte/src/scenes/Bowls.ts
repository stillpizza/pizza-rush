import { TintModes, type GameObjects, type Scene } from 'phaser';
import type { Point } from '../core/flight';
import { INGREDIENTS, type Ingredient } from '../core/ingredients';
import { BOWL_SIZE, type Stock } from '../core/stock';
import { addImage, type ImageName } from '../images';
import { t } from '../texts';
import { LOOK } from './kindIcon';
import { addText, TEXT, type onLayer } from './look';

interface Row {
  image: ImageName;
  /** Mitte der ersten Schale und Abstand zur nächsten. */
  x: number;
  step: number;
  /** Oberer Rand. */
  y: number;
  width: number;
  height: number;
  /** Die Vertiefung, in der die Zutaten liegen. Ihre Mitte ist etwas über der Mitte der Schale. */
  inside: { width: number; height: number };
}

const ROWS = {
  prep: {
    image: 'bowl',
    x: 51,
    step: 97,
    y: 380,
    width: 88,
    height: 84,
    inside: { width: 78, height: 71 },
  },
} satisfies Record<string, Row>;

/** Breite einer Zutat, die hineinfällt, als Anteil der Schale. */
const PORTION = 0.46;
const INGREDIENT_IMAGE = 72;
const GHOST = 0x9aa3ab;

interface Bowl {
  root: GameObjects.Container;
  heap: GameObjects.Image;
  ghost: GameObjects.Image;
  sign: GameObjects.Image;
  whole: GameObjects.Image;
  label: GameObjects.Text;
  shown: number;
}

/** Die vier Schalen mit dem, was zur Bestellung zur Wahl steht. */
export class Bowls {
  /** Geschnittene Portionen, die noch in ihre Schale fallen. */
  private readonly falling = new Map<Ingredient, number>();
  private readonly bowls: Record<Ingredient, Bowl>;
  private readonly row: Row;
  /** Abstand der ganzen Reihe von ihrem Platz, während die Theke fährt. */
  shift = 0;

  constructor(
    private readonly scene: Scene,
    own: ReturnType<typeof onLayer>,
    private readonly stock: Stock,
    private readonly choice: () => readonly Ingredient[],
  ) {
    this.row = ROWS.prep;
    this.bowls = Object.fromEntries(
      INGREDIENTS.map((kind) => [kind, this.create(own, kind)]),
    ) as Record<Ingredient, Bowl>;
  }

  /** Die Schale an dieser Stelle. Die Grenzen liegen mitten in den Lücken. */
  at({ x, y }: Point): Ingredient | null {
    const { row } = this;
    if (y < row.y - 6 || y > row.y + row.height + 16) return null;
    return this.choice()[Math.round((x - this.shift - row.x) / row.step)] ?? null;
  }

  /** Was auf den Schildern steht, für Browser-Tests. */
  get signs(): string {
    return this.choice().map((kind) => this.bowls[kind].label.text).join(' ');
  }

  /** Dort liegen die Zutaten in der Schale. */
  centerOf(kind: Ingredient): Point {
    const { x, step, y, height } = this.row;
    return { x: this.shift + x + this.choice().indexOf(kind) * step, y: y + height * 0.42 };
  }

  /** So groß liegen sie dort, verglichen mit dem Flug. */
  get scale(): number {
    return (this.row.width * PORTION) / INGREDIENT_IMAGE;
  }

  /** Diese Portionen sind geschnitten, zählen aber erst, wenn sie gelandet sind. */
  expect(kind: Ingredient, portions: number): void {
    this.falling.set(kind, (this.falling.get(kind) ?? 0) + portions);
  }

  land(kind: Ingredient, portions: number): void {
    this.expect(kind, -portions);
    this.scene.tweens.add({
      targets: this.bowls[kind].root,
      scaleY: { from: 0.93, to: 1 },
      duration: 110,
    });
  }

  shake(): void {
    for (const kind of INGREDIENTS) {
      const { root } = this.bowls[kind];
      const { x } = this.centerOf(kind);
      this.scene.tweens.killTweensOf(root);
      root.setScale(1);
      this.scene.tweens.add({
        targets: root,
        x: { from: x - 5, to: x },
        duration: 70,
        repeat: 2,
        onComplete: () => root.setX(x),
      });
    }
  }

  update(): void {
    const choice = this.choice();
    for (const kind of INGREDIENTS) {
      this.bowls[kind].root.setVisible(choice.includes(kind)).setX(this.centerOf(kind).x);
      const count = Math.max(0, this.stock.count(kind) - (this.falling.get(kind) ?? 0));
      if (this.bowls[kind].shown !== count) this.fill(kind, count);
    }
  }

  private fill(kind: Ingredient, count: number): void {
    const bowl = this.bowls[kind];
    bowl.shown = count;
    bowl.heap.setVisible(count > 0);
    if (count > 0) bowl.heap.setTexture(`heap-${kind}-${count}` satisfies ImageName);
    bowl.ghost.setVisible(count === 0);
    const cutting = false;
    const [image, text, color]: [ImageName, string, string] =
      !cutting && count === 0
        ? ['sign-cut', t('bowl.cut'), TEXT.dark]
        : cutting && count === BOWL_SIZE
          ? ['sign-full', t('bowl.full'), TEXT.light]
          : ['sign', cutting ? `${count}/${BOWL_SIZE}` : String(count), TEXT.light];
    bowl.sign.setTexture(image);
    if (LOOK === 'c') bowl.whole.setVisible(count > 0);
    if (LOOK === 'c') bowl.label.setX(count > 0 ? 9 : 0);
    bowl.label.setText(text).setColor(color);
  }

  private create(own: ReturnType<typeof onLayer>, kind: Ingredient): Bowl {
    const { scene, row } = this;
    const { width, height, inside } = row;
    // Der Nullpunkt liegt am Boden, damit die Schale beim Landen von unten federt.
    const place = ({ x, y }: Point) => [x * width, (y - 1) * height] as const;
    const heap = addImage(scene, `heap-${kind}-1`, 0, -height / 2 - 1.5);
    heap.setDisplaySize(inside.width, inside.height);
    const ghost =
      LOOK === 'a'
        ? addImage(scene, `cut-${kind}`, ...place({ x: 0, y: 0.4 })).setAlpha(0.4)
        : addImage(scene, kind, ...place({ x: 0, y: 0.4 }), this.scale * 1.1)
            .setTint(GHOST)
            .setTintMode(TintModes.FILL)
            .setAlpha(0.45);
    const sign = addImage(scene, 'sign', 0, -1);
    const named = LOOK === 'c';
    const label = addText(scene, named ? 9 : 0, -2, '', 15.5, TEXT.light);
    const whole = addImage(scene, kind, -14, -3, 0.36).setVisible(named);
    const paper = addImage(scene, row.image, 0, -height / 2 + 1);
    const root = own(
      scene.add
        .container(this.centerOf(kind).x, row.y + height, [paper, ghost, heap, sign, whole, label])
        .setDepth(4),
    );
    return { root, heap, ghost, sign, whole, label, shown: -1 };
  }
}

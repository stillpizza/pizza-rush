import { TintModes, type GameObjects, type Scene } from 'phaser';
import type { Point } from '../core/flight';
import { INGREDIENTS, type Ingredient } from '../core/ingredients';
import { BOWL_SIZE, type Stock } from '../core/stock';
import { addImage, type ImageName } from '../images';
import { t } from '../texts';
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
}

const ROWS = {
  prep: { image: 'bowl', x: 51, step: 97, y: 390, width: 88, height: 84 },
  cut: { image: 'bowl-small', x: 40, step: 72, y: 568, width: 66, height: 70 },
} satisfies Record<string, Row>;

/** Plätze der Portionen als Anteil der Schale, von hinten nach vorne. */
const SPOTS: readonly Point[] = [
  { x: -0.21, y: 0.27 },
  { x: 0, y: 0.25 },
  { x: 0.21, y: 0.27 },
  { x: -0.11, y: 0.38 },
  { x: 0.11, y: 0.38 },
  { x: -0.21, y: 0.52 },
  { x: 0.21, y: 0.52 },
  { x: 0, y: 0.54 },
];
/** In dieser Reihenfolge füllen sie sich, unten zuerst. */
const FILLING = [5, 6, 7, 3, 4, 0, 2, 1];
/** Breite einer Portion als Anteil der Schale. */
const PORTION = 0.46;
const INGREDIENT_IMAGE = 72;
const GHOST = 0x9aa3ab;

interface Bowl {
  root: GameObjects.Container;
  portions: GameObjects.Image[];
  ghost: GameObjects.Image;
  sign: GameObjects.Image;
  label: GameObjects.Text;
  shown: number;
}

/** Die vier Schalen mit dem Vorrat, beim Zubereiten groß und beim Schneiden klein. */
export class Bowls {
  /** Geschnittene Portionen, die noch in ihre Schale fallen. */
  private readonly falling = new Map<Ingredient, number>();
  private readonly bowls: Record<Ingredient, Bowl>;
  private readonly row: Row;

  constructor(
    private readonly scene: Scene,
    own: ReturnType<typeof onLayer>,
    private readonly stock: Stock,
    private readonly place: keyof typeof ROWS,
  ) {
    this.row = ROWS[place];
    this.bowls = Object.fromEntries(
      INGREDIENTS.map((kind) => [kind, this.create(own, kind)]),
    ) as Record<Ingredient, Bowl>;
  }

  /** Die Schale an dieser Stelle. Die Grenzen liegen mitten in den Lücken. */
  at({ x, y }: Point): Ingredient | null {
    const { row } = this;
    if (y < row.y - 6 || y > row.y + row.height + 16) return null;
    return INGREDIENTS[Math.round((x - row.x) / row.step)] ?? null;
  }

  /** Was auf den Schildern steht, für Browser-Tests. */
  get signs(): string {
    return INGREDIENTS.map((kind) => this.bowls[kind].label.text).join(' ');
  }

  /** Dort liegen die Zutaten in der Schale. */
  centerOf(kind: Ingredient): Point {
    const { x, step, y, height } = this.row;
    return { x: x + INGREDIENTS.indexOf(kind) * step, y: y + height * 0.42 };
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
    for (const kind of INGREDIENTS) {
      const count = Math.max(0, this.stock.count(kind) - (this.falling.get(kind) ?? 0));
      if (this.bowls[kind].shown !== count) this.fill(this.bowls[kind], count);
    }
  }

  private fill(bowl: Bowl, count: number): void {
    bowl.shown = count;
    bowl.portions.forEach((portion, spot) => portion.setVisible(FILLING.indexOf(spot) < count));
    bowl.ghost.setVisible(count === 0);
    const cutting = this.place === 'cut';
    const [image, text, color]: [ImageName, string, string] =
      !cutting && count === 0
        ? ['sign-cut', t('bowl.cut'), TEXT.dark]
        : cutting && count === BOWL_SIZE
          ? ['sign-full', t('bowl.full'), TEXT.light]
          : ['sign', cutting ? `${count}/${BOWL_SIZE}` : String(count), TEXT.light];
    bowl.sign.setTexture(image);
    bowl.label.setText(text).setColor(color);
  }

  private create(own: ReturnType<typeof onLayer>, kind: Ingredient): Bowl {
    const { scene, row } = this;
    const { width, height } = row;
    // Der Nullpunkt liegt am Boden, damit die Schale beim Landen von unten federt.
    const place = ({ x, y }: Point) => [x * width, (y - 1) * height] as const;
    const portions = SPOTS.map((spot) => addImage(scene, kind, ...place(spot), this.scale));
    const ghost = addImage(scene, kind, ...place({ x: 0, y: 0.4 }), this.scale * 1.1)
      .setTint(GHOST)
      .setTintMode(TintModes.FILL)
      .setAlpha(0.45);
    const sign = addImage(scene, 'sign', 0, -1);
    const label = addText(scene, 0, -2, '', 15.5, TEXT.light);
    const paper = addImage(scene, row.image, 0, -height / 2 + 1);
    const root = own(
      scene.add
        .container(this.centerOf(kind).x, row.y + height, [paper, ghost, ...portions, sign, label])
        .setDepth(4),
    );
    return { root, portions, ghost, sign, label, shown: -1 };
  }
}

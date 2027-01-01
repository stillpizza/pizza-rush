import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addImage, addWideImage, type ImageName } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import {
  actionAt,
  addText,
  Button,
  clearLayer,
  DIM,
  FIELD,
  onLayer,
  TEXT,
  type ButtonLook,
  type Own,
  type TextSize,
} from './look';

const CENTER = WIDTH / 2;
/** Alle Tafeln sind gleich breit und haben ringsum denselben Rand, siehe docs/stil.md. */
const PAPER = { width: 340, corner: 40, shadow: 3.5 };
const TITLE_WIDTH = 296;
const TEXT_WIDTH = 292;
/** Vom oberen Rand bis zur Mitte der ersten Zeile, je nach ihrer Größe. */
const ABOVE = { title: 44, normal: 34 };
/** Von der Mitte des letzten Knopfs bis zum unteren Rand. */
const BELOW = 44;

/** Was in einer Tafel die ganze Breite füllt, und wie sich zwei Knöpfe diese Breite teilen. */
export const FULL_WIDTH = 302;
export const HALF = { width: 146, gap: 10, left: CENTER - 78, right: CENTER + 78 };

interface Size {
  /** Mitte der ersten Zeile und ihre Größe. */
  readonly first: number;
  readonly size?: keyof typeof ABOVE;
  /** Mitte des letzten Knopfs. */
  readonly last: number;
}

/** Das Papier einer Tafel, dahinter ist es dunkel. Die Größe folgt aus dem, was darauf steht. */
export function addPaper(scene: Scene, own: Own, { first, size = 'title', last }: Size): void {
  const top = first - ABOVE[size];
  const height = last + BELOW + PAPER.shadow - top;
  const { width, corner } = PAPER;
  addDim(scene, own);
  own(
    addWideImage(scene, 'panel', { x: CENTER, y: top + height / 2, width, height, corner }, true),
  );
}

/** Hinter Tafeln und Kassenbon ist es dunkel. */
export function addDim(scene: Scene, own: Own): void {
  own(scene.add.rectangle(CENTER, HEIGHT / 2, WIDTH, HEIGHT, 0, DIM.stopped));
}

/** Eine Zeile mit Name links und Wert rechts. Einzelheiten zur Zeile darüber sind grau und eingerückt. */
export function addPair(
  scene: Scene,
  own: Own,
  { left, right, y }: { left: number; right: number; y: number },
  label: string,
  value: string,
  { detail = false, valueColor }: { detail?: boolean; valueColor?: string | undefined } = {},
): void {
  const size = detail ? 'normal' : 'strong';
  const color = detail ? TEXT.muted : TEXT.dark;
  own(addText(scene, left + (detail ? 16 : 0), y, label, size, color, 0));
  own(addText(scene, right, y, value, size, valueColor ?? color, 1));
}

/** Ein farbiges Feld über die ganze Breite der Tafel. */
export function addField(
  scene: Scene,
  own: Own,
  kind: 'news' | 'challenge' | 'good' | 'bad',
  y: number,
  height: number,
): void {
  const { color, alpha } = FIELD[kind];
  own(scene.add.rectangle(CENTER, y, FULL_WIDTH, height, color, alpha).setRounded(FIELD.corner));
}

/** Eine Tafel in der Mitte. Alles dahinter ist abgedunkelt. */
export class Panel<Act> {
  readonly own: Own;
  private readonly layer: GameObjects.Layer;
  private readonly buttons: { button: Button; act: Act }[] = [];

  constructor(
    private readonly scene: Scene,
    title: string,
    { first, last }: Omit<Size, 'size'>,
  ) {
    this.layer = scene.add.layer().setDepth(50);
    this.own = onLayer(this.layer);
    const { own } = this;
    addPaper(scene, own, { first, last });
    const heading = own(addText(scene, CENTER, first, title, 'title', TEXT.dark));
    heading.setScale(Math.min(1, TITLE_WIDTH / heading.width));
  }

  addText(y: number, text: string, size: TextSize): void {
    const { scene, own } = this;
    own(addText(scene, CENTER, y, text, size, TEXT.dark))
      .setAlign('center')
      .setWordWrapWidth(TEXT_WIDTH);
  }

  /** Bilder nebeneinander, auf Wunsch mit Namen darunter. */
  addImages(
    images: readonly {
      readonly name: ImageName;
      readonly scale: number;
      readonly label?: string;
    }[],
  ): void {
    const { scene, own } = this;
    images.forEach(({ name, scale, label }, index) => {
      const x = CENTER + (index - (images.length - 1) / 2) * 92;
      own(addImage(scene, name, x, label ? 268 : 276, scale));
      if (label) own(addText(scene, x, 304, label, 'small', TEXT.dark));
    });
  }

  /** Ein Knopf über die ganze Breite oder, mit `half`, die linke oder rechte Hälfte. */
  addButton(y: number, look: ButtonLook, text: string, act: Act, half?: 'left' | 'right'): Button {
    const [x, width] = half ? [HALF[half], HALF.width] : [CENTER, FULL_WIDTH];
    const button = new Button(this.scene, x, y, width);
    button.show(look, text);
    this.own(button.root);
    this.buttons.push({ button, act });
    return button;
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): Act | null {
    return actionAt(this.buttons, point);
  }

  destroy(): void {
    clearLayer(this.layer);
    this.layer.destroy();
  }
}

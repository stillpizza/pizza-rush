import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addImage, addWideImage, type ImageName } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { addText, Button, onLayer, TEXT, TITLE_FONT, type ButtonLook } from './look';

const CENTER = WIDTH / 2;
const PANEL_Y = 330;
const TITLE = { y: 220, size: 30, width: 296 };
const TEXT_WIDTH = 292;
const BUTTON_WIDTH = 302;
const CORNER = 40;

/** Eine Tafel in eigener Größe. `y` ist ihre Mitte, `title` die Höhe der Überschrift. */
type Box = Record<'y' | 'width' | 'height' | 'title', number>;

/** Eine Tafel in der Mitte. Alles dahinter ist abgedunkelt. */
export class Panel<Act> {
  readonly own: ReturnType<typeof onLayer>;
  private readonly layer: GameObjects.Layer;
  private readonly buttons: { button: Button; act: Act }[] = [];

  constructor(
    private readonly scene: Scene,
    title: string,
    dim: number,
    box?: Box,
  ) {
    this.layer = scene.add.layer().setDepth(50);
    this.own = onLayer(this.layer);
    const { own } = this;
    own(scene.add.rectangle(CENTER, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, dim));
    own(
      box
        ? addWideImage(scene, 'panel', { x: CENTER, corner: CORNER, ...box }, true)
        : addImage(scene, 'panel', CENTER, PANEL_Y),
    );
    const heading = own(
      addText(scene, CENTER, box?.title ?? TITLE.y, title, TITLE.size, TEXT.dark),
    );
    heading.setFontFamily(TITLE_FONT.fontFamily);
    heading.setScale(Math.min(1, TITLE.width / heading.width));
  }

  addText(y: number, text: string, size: number): void {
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
      if (label) own(addText(scene, x, 304, label, 15, TEXT.dark));
    });
  }

  addButton(y: number, look: ButtonLook, text: string, act: Act): Button {
    const button = new Button(this.scene, CENTER, y, BUTTON_WIDTH);
    button.show(look, text);
    this.own(button.root);
    this.buttons.push({ button, act });
    return button;
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt({ x, y }: Point): Act | null {
    return this.buttons.find(({ button }) => button.contains(x, y))?.act ?? null;
  }

  destroy(): void {
    // Anders als bei einem Container zerstört `removeAll(true)` hier nichts.
    for (const child of [...this.layer.list]) child.destroy();
    this.layer.destroy();
  }
}

import type { GameObjects, Scene } from 'phaser';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { addImage } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { t, type TextKey } from '../texts';
import type { SwitchTap } from './FinishView';
import { addText, Button, onLayer, TEXT, TITLE_FONT, type ButtonLook } from './look';
import { createSoundSwitches } from './soundSwitches';
import { HEADER_BOTTOM } from './TicketBar';

const BUTTON = { x: 36, y: 44, right: 70 };
const CENTER = WIDTH / 2;
const PANEL_Y = 330;
/** Zwei Knöpfe nebeneinander. */
const HALF = { width: 146, left: CENTER - 78, right: CENTER + 78 };
const FULL_WIDTH = 302;

/** Das Menü selbst oder eine der beiden Rückfragen. */
type Page = 'menu' | 'restart' | 'quit';
type Act = (tap: SwitchTap | null) => void;

/** Knopf oben links und das Pause-Menü. Ob das Spiel dabei stillsteht, regelt die Spielszene. */
export class PauseMenu {
  page: Page | null = null;
  private readonly button: GameObjects.Image;
  private readonly layer: GameObjects.Layer;
  private buttons: { button: Button; act: Act }[] = [];
  private switched: (point: Point) => boolean = () => false;
  /** Seit wann diese Seite eine andere ersetzt hat. */
  private turnedAt = -Infinity;

  constructor(
    private readonly scene: Scene,
    private readonly on: { resume: Act; restart: Act; quit: () => void },
    /** An einem Arbeitstag geht es danach woanders weiter als im endlosen Spiel. */
    private readonly inStory: boolean,
  ) {
    this.button = addImage(scene, 'pause', BUTTON.x, BUTTON.y).setDepth(12);
    this.layer = scene.add.layer().setDepth(40);
    this.report();
  }

  /** Schneiden ist ein Unterschritt, dort gibt es den Knopf nicht. */
  update(cutting: boolean): void {
    this.button.setVisible(!cutting);
  }

  isButton({ x, y }: Point): boolean {
    return this.button.visible && x >= 0 && x <= BUTTON.right && y < HEADER_BOTTOM;
  }

  open(): void {
    this.show('menu');
  }

  close(): void {
    this.clear();
    this.page = null;
    this.report();
  }

  /** Die Esc-Taste: von der Rückfrage ins Menü, vom Menü ins Spiel. */
  back(): void {
    if (this.page === 'menu') this.on.resume(null);
    else this.turn('menu');
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point, time: number): Act | null {
    // Nach dem Umblättern liegt ein anderer Knopf unter dem Finger. Ein Doppeltipp soll ihn nicht treffen.
    if (time - this.turnedAt <= DOUBLE_TAP_MS) return null;
    const hit = this.buttons.find(({ button }) => button.contains(point.x, point.y));
    return hit?.act ?? (() => this.switched(point));
  }

  private turn(page: Page): void {
    this.show(page);
    this.turnedAt = performance.now();
  }

  private show(page: Page): void {
    const { scene, layer, inStory } = this;
    this.clear();
    this.page = page;
    const own = onLayer(layer);
    own(scene.add.rectangle(CENTER, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.72));
    own(addImage(scene, 'panel', CENTER, PANEL_Y));
    const menu = page === 'menu';
    own(
      addText(
        scene,
        CENTER,
        222,
        t(menu ? 'pause.title' : 'pause.sure'),
        menu ? 36 : 30,
        TEXT.dark,
      ).setFontFamily(TITLE_FONT.fontFamily),
    );
    if (menu) {
      this.switched = createSoundSwitches(scene, CENTER, 288, {
        width: 146,
        gap: 10,
        size: 17,
        layer,
      });
      this.add('light', 'pause.restart', HALF.left, 354, HALF.width, () => this.turn('restart'));
      this.add('light', 'pause.quit', HALF.right, 354, HALF.width, () => this.turn('quit'));
      this.add('green', 'pause.resume', CENTER, 428, FULL_WIDTH, this.on.resume);
    } else {
      own(
        addText(scene, CENTER, 284, t(`pause.${page}.${inStory ? 'day' : 'text'}`), 18, TEXT.dark)
          .setAlign('center')
          .setWordWrapWidth(270),
      );
      this.add('red', `pause.${page}.yes`, CENTER, 358, FULL_WIDTH, this.on[page]);
      this.add('light', 'pause.no', CENTER, 428, FULL_WIDTH, () => this.turn('menu'));
    }
    this.report();
  }

  private add(
    look: ButtonLook,
    text: TextKey,
    x: number,
    y: number,
    width: number,
    act: Act,
  ): void {
    const button = new Button(this.scene, x, y, width);
    button.show(look, t(text));
    this.layer.add(button.root);
    this.buttons.push({ button, act });
  }

  private clear(): void {
    // Anders als bei einem Container zerstört `removeAll(true)` hier nichts.
    for (const child of [...this.layer.list]) child.destroy();
    this.buttons = [];
    this.switched = () => false;
  }

  /** Für Browser-Tests. In der Pause schreibt die Spielszene ihren Zustand nicht. */
  private report(): void {
    document.documentElement.dataset.paused = this.page ?? '';
  }
}

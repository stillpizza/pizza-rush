import type { GameObjects, Scene } from 'phaser';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { HALF, Panel } from './Panel';
import { createSoundSwitches } from './soundSwitches';
import { HEADER_BOTTOM } from './TicketBar';
import type { SwitchTap } from './Taps';

const BUTTON = { x: 36, y: 44, right: 70 };
/** Mitte der Zeilen. Der letzte Knopf liegt auf jeder Seite an derselben Stelle. */
const ROWS = { title: 222, text: 284, switches: 288, yes: 358, others: 354, last: 428 };

/** Das Menü selbst oder eine der beiden Rückfragen. */
type Page = 'menu' | 'restart' | 'quit';
type Act = (tap: SwitchTap | null) => void;

/** Knopf oben links und das Pause-Menü. Ob das Spiel dabei stillsteht, regelt die Spielszene. */
export class PauseMenu {
  page: Page | null = null;
  private readonly button: GameObjects.Image;
  private panel: Panel<Act> | null = null;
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
    return this.panel?.tapAt(point) ?? (() => this.switched(point));
  }

  private turn(page: Page): void {
    this.show(page);
    this.turnedAt = performance.now();
  }

  private show(page: Page): void {
    const { scene, inStory } = this;
    this.clear();
    this.page = page;
    const { title, last } = ROWS;
    if (page === 'menu') {
      const panel = new Panel<Act>(scene, t('pause.title'), { first: title, last });
      this.panel = panel;
      const { width, gap } = HALF;
      const look = { width, gap, own: panel.own };
      this.switched = createSoundSwitches(scene, WIDTH / 2, ROWS.switches, look);
      const restart = () => this.turn('restart');
      const quit = () => this.turn('quit');
      panel.addButton(ROWS.others, 'light', t('pause.restart'), restart, 'left');
      panel.addButton(ROWS.others, 'light', t('pause.quit'), quit, 'right');
      panel.addButton(last, 'green', t('pause.resume'), this.on.resume);
    } else {
      const panel = new Panel<Act>(scene, t('pause.sure'), { first: title, last });
      this.panel = panel;
      panel.addText(ROWS.text, t(`pause.${page}.${inStory ? 'day' : 'text'}`), 'normal');
      panel.addButton(ROWS.yes, 'red', t(`pause.${page}.yes`), this.on[page]);
      panel.addButton(last, 'light', t('pause.no'), () => this.turn('menu'));
    }
    this.report();
  }

  private clear(): void {
    this.panel?.destroy();
    this.panel = null;
    this.switched = () => false;
  }

  /** Für Browser-Tests. In der Pause schreibt die Spielszene ihren Zustand nicht. */
  private report(): void {
    document.documentElement.dataset.paused = this.page ?? '';
  }
}

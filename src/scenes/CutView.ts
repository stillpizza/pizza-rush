import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { Signal } from '../core/oven';
import type { Round, Slice } from '../core/round';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { speaker } from '../sound';
import { t } from '../texts';
import { AirSpace } from './AirSpace';
import { Bowls } from './Bowls';
import { addText, flash, onLayer, TEXT, TITLE_FONT } from './look';
import { Notice } from './Notice';

const DONE = { x: 341, y: 604, width: 88, height: 66 };
const MESSAGE = { x: WIDTH / 2, y: 240 };

/** Zutaten auf Vorrat schneiden: oben fliegen sie, unten stehen die Schalen. */
export class CutView {
  readonly layer: GameObjects.Layer;
  readonly bowls: Bowls;
  /** Was an „Fertig“ über den Ofen steht. */
  signal: Signal | null = null;
  private readonly air: AirSpace;
  private readonly combo: Notice;
  private readonly warning: Notice;
  private readonly allFull: GameObjects.Text;
  private readonly done: { paper: GameObjects.Image; label: GameObjects.Text };
  /** Meldung vom Ofen: grüne Flamme oder rotes Ausrufezeichen. */
  private readonly mark: GameObjects.Image;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    const own = onLayer(this.layer);
    own(addImage(scene, 'wall', WIDTH / 2, 315.5));
    own(addImage(scene, 'bowls', WIDTH / 2, 604).setDepth(3));
    this.bowls = new Bowls(scene, own, round.stock, 'cut');
    this.air = new AirSpace(scene, round, own, this.bowls, {
      slice: (slice, point) => this.showSlice(slice, point),
      land: () => speaker.play('land'),
    });
    this.done = {
      paper: own(addImage(scene, 'done', DONE.x, DONE.y).setDepth(4)),
      label: own(addText(scene, DONE.x, DONE.y - 1, t('cut.done'), 20, TEXT.dark).setDepth(4)),
    };
    this.mark = own(addImage(scene, 'done-go', 372, 573).setDepth(5).setVisible(false));
    this.combo = new Notice(scene, own);
    this.warning = new Notice(scene, own);
    this.allFull = own(
      addText(scene, MESSAGE.x, MESSAGE.y + 60, t('cut.allFull'), 40, TEXT.goodLight)
        .setFontFamily(TITLE_FONT.fontFamily)
        .setStroke(TEXT.outline, 9)
        .setDepth(2),
    );
  }

  /** Was gerade zu lesen ist, für Browser-Tests. */
  get text(): string {
    const { warning, combo, allFull } = this;
    return [warning.text, combo.text, allFull.visible ? allFull.text : '']
      .filter(Boolean)
      .join(' | ');
  }

  isDoneButton({ x, y }: Point): boolean {
    return (
      Math.abs(x - DONE.x) <= DONE.width / 2 + 4 && Math.abs(y - DONE.y) <= DONE.height / 2 + 6
    );
  }

  press(event: PointerEvent, point: Point): void {
    this.air.press(event, point);
  }

  move(pointer: number, point: Point): void {
    this.air.move(pointer, point);
  }

  release(pointer: number, point: Point | null): void {
    this.air.release(pointer, point);
  }

  releaseAll(): void {
    this.air.releaseAll();
  }

  /** Beim Verlassen soll beim nächsten Besuch kein alter Hinweis mehr dastehen. */
  leave(): void {
    this.combo.hide();
    this.warning.hide();
  }

  update(): void {
    this.bowls.update();
    this.air.update();
    this.allFull.setVisible(this.round.stock.open.length === 0);
    this.updateSignal();
  }

  private updateSignal(): void {
    const { signal } = this.round.oven;
    const { paper, label } = this.done;
    const late = signal === 'late';
    if (late) flash(paper, this.scene.time.now);
    if (signal === this.signal) return;
    this.signal = signal;
    paper.setTexture(late ? 'done-late' : 'done');
    if (!late) paper.clearTint();
    label.setColor(late ? TEXT.light : TEXT.dark);
    this.mark.setVisible(signal !== null).setTexture(late ? 'badge-late' : 'done-go');
  }

  private showSlice({ item, hit, added }: Slice, { x, y }: Point): void {
    if (item.kind === 'mold') {
      this.warning.show(t('cut.mold'), MESSAGE, TEXT.badLight);
      this.bowls.shake();
      return;
    }
    if (added === 2) this.combo.show(t(hit === 2 ? 'cut.double' : 'cut.triple'), { x, y: y - 50 });
  }
}

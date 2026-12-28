import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Signal } from '../core/oven';
import type { Round, Slice } from '../core/round';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { AirSpace } from './AirSpace';
import { BOWL_SIZE } from '../core/stock';
import { addText, Button, flash, onLayer, TEXT, TITLE_FONT } from './look';
import { Notice } from './Notice';

const DONE = { x: WIDTH / 2, y: 623, width: 250 };
/** So lange steht der neue Vorrat am Treffer. */
const LABEL_MS = 750;
const MESSAGE = { x: WIDTH / 2, y: 240 };

/** Zutaten auf Vorrat schneiden. Was fehlt, steht oben auf den Zetteln, der neue Vorrat am Treffer. */
export class CutView {
  readonly layer: GameObjects.Layer;
  /** Was an „Fertig“ über den Ofen steht. */
  signal: Signal | null = null;
  private readonly air: AirSpace;
  private readonly combo: Notice;
  private readonly warning: Notice;
  private readonly allFull: GameObjects.Text;
  private readonly done: Button;
  private readonly own: ReturnType<typeof onLayer>;
  /** Meldung vom Ofen: grüne Flamme oder rotes Ausrufezeichen. */
  private readonly mark: GameObjects.Image;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    const own = onLayer(this.layer);
    own(addImage(scene, 'wall', WIDTH / 2, 315.5)).setOrigin(0.5, 0).setY(82).setDisplaySize(WIDTH, 510);
    this.own = own;
    own(addImage(scene, 'bowls', WIDTH / 2, 640).setDepth(3));
    this.air = new AirSpace(scene, round, own, {
      slice: (slice, point) => this.showSlice(slice, point),
    });
    this.done = new Button(scene, DONE.x, DONE.y, DONE.width);
    this.done.show('yellow', t('cut.done'));
    own(this.done.root.setDepth(4));
    this.mark = own(addImage(scene, 'done-go', DONE.x + DONE.width / 2 - 5, DONE.y - 20).setDepth(5).setVisible(false));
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
    return this.done.contains(x, y);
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
    this.air.update();
    this.allFull.setVisible(this.round.stock.open.length === 0);
    this.updateSignal();
  }

  private updateSignal(): void {
    const { signal } = this.round.oven;
    const { paper } = this.done;
    const late = signal === 'late';
    if (late) flash(paper, this.scene.time.now);
    if (signal === this.signal) return;
    this.signal = signal;
    this.done.show(late ? 'red' : 'yellow', t('cut.done'));
    if (!late) paper.clearTint();
    this.mark.setVisible(signal !== null).setTexture(late ? 'badge-late' : 'done-go');
  }

  private showSlice({ item, hit, added }: Slice, { x, y }: Point): void {
    if (item.kind === 'mold') {
      this.warning.show(t('cut.mold'), MESSAGE, TEXT.badLight);
      this.scene.cameras.main.shake(160, 0.006);
      return;
    }
    if (added === 2) this.combo.show(t(hit === 2 ? 'cut.double' : 'cut.triple'), { x, y: y - 46 });
    this.label(item.kind, { x, y });
  }

  /** Der neue Vorrat, dort wo die Zutat getroffen wurde. */
  private label(kind: Ingredient, { x, y }: Point): void {
    const { scene } = this;
    const count = this.round.stock.count(kind);
    const full = count === BOWL_SIZE;
    const view = this.own(
      addText(scene, x, y, full ? `${t('bowl.full')} ${count}/${BOWL_SIZE}` : `${count}/${BOWL_SIZE}`, 27, full ? TEXT.goodLight : TEXT.light)
        .setFontFamily(TITLE_FONT.fontFamily)
        .setStroke(TEXT.outline, 8)
        .setDepth(7),
    );
    const half = view.width / 2 + 6;
    view.setX(Math.min(WIDTH - half, Math.max(half, x)));
    scene.tweens.add({ targets: view, scale: { from: 1.35, to: 1 }, duration: 120 });
    scene.tweens.add({ targets: view, y: y - 26, alpha: 0, delay: LABEL_MS - 200, duration: 200, onComplete: () => view.destroy() });
  }
}

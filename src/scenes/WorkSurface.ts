import type { GameObjects, Scene } from 'phaser';
import { speaker } from '../sound';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Round } from '../core/round';
import { addImage, type ImageName } from '../images';
import { t } from '../texts';
import { FONT, TEXT } from './look';
import { createTopping, PIZZA_SPOT, touchesPizza } from './pizza';

/** Ab hier beginnt unten die Arbeitsfläche: Dose, Ausrollbereich, Teigballenbox. */
const TOP = 712;
const CENTER_Y = PIZZA_SPOT.y;
const CAN_X = 49;
const ROLL_AREA_X = PIZZA_SPOT.x;
const DOUGH_BOX_X = 336;
/** Grenzen mitten in den Lücken, damit kein Finger dazwischen ins Leere trifft. */
const CAN_EDGE = 94;
const BOX_EDGE = 286;
const LADLE_SIZE = [36, 28] as const;

interface DoughView {
  root: GameObjects.Container;
  body: GameObjects.Image;
  image: ImageName;
}

/** Was ein Finger gerade zieht. Die belegte Pizza bleibt liegen und lässt sich nur antippen. */
type Grip = { kind: 'ladle' } | { kind: 'pizza' } | { kind: 'ball'; view: GameObjects.Container };

/** Die Arbeitsfläche: Teigballen holen, ausrollen, Sauce verteilen, Pizza belegen. */
export class WorkSurface {
  private readonly grips = new Map<number, Grip & { press: Press }>();
  private readonly doubleTap = new DoubleTap<Grip['kind']>();
  private readonly ladle: GameObjects.Container;
  private dough: DoughView | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    /** Das Geld reicht nicht für einen Boden. */
    private readonly onBroke: () => void,
    /** Doppeltipp auf die belegte Pizza. */
    private readonly onPizza: () => void,
  ) {
    const label = (x: number, y: number, text: string, color: string) =>
      scene.add
        .text(x, CENTER_Y + y, text, { ...FONT, fontSize: '15px', color })
        .setOrigin(0.5)
        .setDepth(3);
    label(ROLL_AREA_X, 40, t('play.roll'), '#6b4a32');
    label(DOUGH_BOX_X, 40, t('play.doughBox'), TEXT.light);
    label(CAN_X, 24, t('play.sauce'), TEXT.light);
    // Der Griff ragt nach rechts oben, die Mitte liegt in der Kelle.
    this.ladle = scene.add
      .container(CAN_X, CENTER_Y - 16, [addImage(scene, 'ladle', 14, -16)])
      .setDepth(5);
  }

  /** Liefert true, wenn die Berührung auf der Arbeitsfläche beginnt. */
  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): boolean {
    if (point.y < TOP) return false;
    const grip = this.gripAt(point);
    if (grip) this.grips.set(pointer, { ...grip, press: new Press(point, timeStamp) });
    this.move(pointer, point);
    return true;
  }

  move(pointer: number, point: Point): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    const { x, y } = point;
    grip.press.move(point);
    if (grip.kind === 'ball') grip.view.setPosition(x, y);
    if (grip.kind === 'ladle') {
      if (touchesPizza(this.ladle, point, LADLE_SIZE)) this.round.dough.addSauce();
      this.ladle.setPosition(x, y);
    }
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt alles an seinen Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    if (point && grip.kind === 'ladle') this.move(pointer, point);
    this.grips.delete(pointer);
    const { kind, press } = grip;
    const twice = point !== null && press.isTap && this.doubleTap.tap(kind, press.time);
    if (kind === 'pizza' && twice) this.onPizza();
    if (grip.kind === 'ladle') {
      if (twice && this.round.dough.addSauce()) this.ladle.setPosition(ROLL_AREA_X, CENTER_Y);
      this.glide(this.ladle, CAN_X, CENTER_Y - 16);
    }
    if (grip.kind === 'ball') {
      const inArea = point && point.y >= TOP && point.x > CAN_EDGE && point.x <= BOX_EDGE;
      const placed = inArea || twice ? this.round.placeDough() : null;
      if (placed === 'broke') this.onBroke();
      if (placed === 'placed') grip.view.destroy();
      else this.glide(grip.view, DOUGH_BOX_X, CENTER_Y, () => grip.view.destroy());
    }
  }

  /** Eine Zutat ist angekommen. Inzwischen kann die Pizza schon weg sein, dann passiert nichts. */
  land(kind: Ingredient, index: number): void {
    const { dough, lost, toppings } = this.round;
    if (!this.dough || !dough.ready || lost || toppings[index] !== kind) return;
    const { root } = this.dough;
    root.add(createTopping(this.scene, kind, index));
    speaker.play('land');
    this.scene.tweens.add({ targets: root, scaleY: { from: 0.8, to: 1 }, duration: 110 });
  }

  releaseAll(): void {
    for (const pointer of [...this.grips.keys()]) this.release(pointer, null);
  }

  update(): void {
    const { dough } = this.round;
    if (!dough.present) {
      this.dough?.root.destroy();
      this.dough = null;
      return;
    }
    this.dough ??= this.createDough(ROLL_AREA_X, CENTER_Y);
    const image = dough.sauced ? 'pizza-raw' : (`dough-${dough.taps}` as const);
    if (this.dough.image === image) return;
    this.dough.image = image;
    const { root, body } = this.dough;
    body.setTexture(image);
    this.scene.tweens.add({ targets: root, scaleY: { from: 0.75, to: 1 }, duration: 100 });
  }

  private gripAt({ x }: Point): Grip | null {
    if (x > BOX_EDGE) {
      const { root } = this.createDough(DOUGH_BOX_X, CENTER_Y);
      return { kind: 'ball', view: root.setDepth(6) };
    }
    if (x <= CAN_EDGE) {
      if (this.holds('ladle')) return null;
      this.scene.tweens.killTweensOf(this.ladle);
      return { kind: 'ladle' };
    }
    const { dough, toppings } = this.round;
    if (dough.ready && toppings.length > 0) return { kind: 'pizza' };
    dough.tap();
    return null;
  }

  private holds(kind: Grip['kind']): boolean {
    return [...this.grips.values()].some((grip) => grip.kind === kind);
  }

  private glide(
    target: GameObjects.Container,
    x: number,
    y: number,
    onComplete?: () => void,
  ): void {
    this.scene.tweens.add({ targets: target, x, y, duration: 150, onComplete });
  }

  private createDough(x: number, y: number): DoughView {
    const body = addImage(this.scene, 'dough-0', 0, 0);
    const root = this.scene.add.container(x, y, [body]).setDepth(4);
    return { root, body, image: 'dough-0' };
  }
}

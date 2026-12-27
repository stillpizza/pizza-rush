import type { GameObjects, Scene } from 'phaser';
import { speaker } from '../sound';
import { DoubleTap, Press } from '../core/doubleTap';
import { FIELD, type Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Round } from '../core/round';
import { addImage, type ImageName } from '../images';
import type { onLayer } from './look';
import { createTopping, PIZZA_SPOT, touchesPizza } from './pizza';

/** Ab hier beginnt unten die Arbeitsfläche: Topf, Ausrollbereich, Teigballenbox. */
const TOP = FIELD.bottom;
/** Mitte der Kelle, wenn sie im Topf steht. */
const POT = { x: 48, y: 436 };
const DOUGH_BOX = { x: 347, y: 434 };
/** Grenzen mitten in den Lücken, damit kein Finger dazwischen ins Leere trifft. */
const POT_EDGE = 92;
const BOX_EDGE = 302;
const LADLE_SIZE = [40, 30] as const;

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
    private readonly own: ReturnType<typeof onLayer>,
    /** Das Geld reicht nicht für einen Boden. */
    private readonly onBroke: () => void,
    /** Doppeltipp auf die belegte Pizza. */
    private readonly onPizza: () => void,
  ) {
    // Der Griff ragt nach rechts oben, die Mitte liegt in der Kelle.
    this.ladle = own(
      scene.add.container(POT.x, POT.y, [addImage(scene, 'ladle', 14, -16)]).setDepth(5),
    );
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
      if (twice && this.round.dough.addSauce()) this.ladle.setPosition(PIZZA_SPOT.x, PIZZA_SPOT.y);
      this.glide(this.ladle, POT);
    }
    if (grip.kind === 'ball') {
      const inArea = point && point.y >= TOP && point.x > POT_EDGE && point.x <= BOX_EDGE;
      const placed = inArea || twice ? this.round.placeDough() : null;
      if (placed === 'broke') this.onBroke();
      if (placed === 'placed') grip.view.destroy();
      else this.glide(grip.view, DOUGH_BOX, () => grip.view.destroy());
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
    this.dough ??= this.createDough(PIZZA_SPOT);
    const image = dough.sauced ? 'pizza-raw' : (`dough-${dough.taps}` as const);
    if (this.dough.image === image) return;
    this.dough.image = image;
    const { root, body } = this.dough;
    body.setTexture(image);
    this.scene.tweens.add({ targets: root, scaleY: { from: 0.75, to: 1 }, duration: 100 });
  }

  private gripAt({ x }: Point): Grip | null {
    if (x > BOX_EDGE) {
      const { root } = this.createDough(DOUGH_BOX);
      return { kind: 'ball', view: root.setDepth(6) };
    }
    if (x <= POT_EDGE) {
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

  private glide(target: GameObjects.Container, { x, y }: Point, onComplete?: () => void): void {
    this.scene.tweens.add({ targets: target, x, y, duration: 150, onComplete });
  }

  private createDough({ x, y }: Point): DoughView {
    const body = addImage(this.scene, 'dough-0', 0, 0);
    const root = this.own(this.scene.add.container(x, y, [body]).setDepth(4));
    return { root, body, image: 'dough-0' };
  }
}

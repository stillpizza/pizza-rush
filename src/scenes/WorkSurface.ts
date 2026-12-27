import type { GameObjects, Scene } from 'phaser';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Round, ToppingResult } from '../core/round';
import { addImage, type ImageName } from '../images';
import { WIDTH } from '../screen';
import type { Bowls } from './Bowls';
import type { onLayer } from './look';
import { createTopping, PIZZA_SPOT, TOPPING_SCALE, toppingSpot, touchesPizza } from './pizza';

/** Mitte der Kelle, wenn sie im Topf steht. */
const POT = { x: 62, y: 136 };
const DOUGH_BOX = { x: 330, y: 138 };
/** Topf und Box stehen über dem Ausrollbereich, dazwischen ist nichts. */
const AREA_TOP = 192;
const POT_EDGE = 130;
const BOX_EDGE = 262;
/** Der Ausrollbereich mit etwas Rand für den Daumen. */
const AREA = { left: 30, right: 364, bottom: 384 };
const LADLE_SIZE = [48, 36] as const;
const TOPPING_SIZE = [56, 56] as const;
const GLIDE_MS = 150;

interface DoughView {
  root: GameObjects.Container;
  body: GameObjects.Image;
  image: ImageName;
}

/** Was ein Finger gerade zieht. Die belegte Pizza bleibt liegen und lässt sich nur antippen. */
type Grip =
  | { kind: 'ladle' }
  | { kind: 'pizza' }
  | { kind: 'ball'; view: GameObjects.Container }
  | { kind: Ingredient; view: GameObjects.Image };

const isInArea = ({ x, y }: Point) =>
  y >= AREA_TOP && y <= AREA.bottom && x >= AREA.left && x <= AREA.right;

/** Die Arbeitsfläche: Teigballen holen, ausrollen, Sauce verteilen, aus den Schalen belegen. */
export class WorkSurface {
  private readonly grips = new Map<number, Grip & { press: Press }>();
  private readonly doubleTap = new DoubleTap<Grip['kind']>();
  private readonly ladle: GameObjects.Container;
  private dough: DoughView | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly own: ReturnType<typeof onLayer>,
    private readonly bowls: Bowls,
    private readonly on: {
      /** Das Geld reicht nicht für einen Boden. */
      broke: () => void;
      /** Doppeltipp auf die belegte Pizza. */
      pizza: () => void;
      /** Eine Zutat liegt auf der Pizza oder bleibt aus diesem Grund in der Schale. */
      topping: (kind: Ingredient, result: ToppingResult, time: number) => void;
    },
  ) {
    // Der Griff ragt nach rechts oben, die Mitte liegt in der Kelle.
    this.ladle = own(
      scene.add.container(POT.x, POT.y, [addImage(scene, 'ladle', 17, -19)]).setDepth(5),
    );
  }

  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): void {
    const grip = this.gripAt(point);
    if (grip) this.grips.set(pointer, { ...grip, press: new Press(point, timeStamp) });
    this.move(pointer, point);
  }

  move(pointer: number, point: Point): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    const { x, y } = point;
    grip.press.move(point);
    if ('view' in grip) grip.view.setPosition(x, y);
    if (grip.kind === 'ladle') {
      if (touchesPizza(this.ladle, point, LADLE_SIZE)) this.round.dough.addSauce();
      this.ladle.setPosition(x, y);
    }
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt alles an seinen Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    if (point) this.move(pointer, point);
    this.grips.delete(pointer);
    const { kind, press } = grip;
    const twice = point !== null && press.isTap && this.doubleTap.tap(kind, press.time);
    switch (kind) {
      case 'pizza':
        if (twice) this.on.pizza();
        break;
      case 'ladle':
        if (twice && this.round.dough.addSauce())
          this.ladle.setPosition(PIZZA_SPOT.x, PIZZA_SPOT.y);
        this.glide(this.ladle, POT);
        break;
      case 'ball':
        this.dropBall(grip.view, twice || (point !== null && isInArea(point)));
        break;
      default: {
        const { view } = grip;
        const wanted = twice || (point !== null && touchesPizza(point, point, TOPPING_SIZE));
        this.dropTopping(kind, view, wanted ? press.time : null);
      }
    }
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

  private gripAt(point: Point): Grip | null {
    const { x, y } = point;
    const { dough, toppings, stock } = this.round;
    // Am Desktop gehören die Ränder neben dem Spielfeld nicht zur Arbeitsfläche.
    if (x < 0 || x > WIDTH) return null;
    if (y < AREA_TOP) {
      if (x > BOX_EDGE) {
        const { root } = this.createDough(DOUGH_BOX);
        return { kind: 'ball', view: root.setDepth(6) };
      }
      if (x > POT_EDGE || this.holds('ladle')) return null;
      this.scene.tweens.killTweensOf(this.ladle);
      return { kind: 'ladle' };
    }
    if (isInArea(point)) {
      if (dough.ready && toppings.length > 0) return { kind: 'pizza' };
      dough.tap();
      return null;
    }
    const kind = this.bowls.at(point);
    if (!kind || stock.count(kind) === 0) return null;
    const view = this.own(addImage(this.scene, kind, x, y, TOPPING_SCALE).setDepth(6));
    return { kind, view };
  }

  private holds(kind: Grip['kind']): boolean {
    return [...this.grips.values()].some((grip) => grip.kind === kind);
  }

  private dropBall(view: GameObjects.Container, wanted: boolean): void {
    const placed = wanted ? this.round.placeDough() : null;
    if (placed === 'broke') this.on.broke();
    if (placed === 'placed') view.destroy();
    else this.glide(view, DOUGH_BOX, () => view.destroy());
  }

  /** @param time wann der Finger aufgesetzt hat, oder null, wenn er die Zutat daneben losließ */
  private dropTopping(kind: Ingredient, view: GameObjects.Image, time: number | null): void {
    const index = this.round.toppings.length;
    const result = time === null ? null : this.round.addTopping(kind);
    if (time !== null && result) this.on.topping(kind, result, time);
    if (result !== 'placed') {
      this.glide(view, this.bowls.centerOf(kind), () => view.destroy());
      return;
    }
    const { x, y } = toppingSpot(index);
    this.glide(view, { x: PIZZA_SPOT.x + x, y: PIZZA_SPOT.y + y }, () => {
      view.destroy();
      this.land(kind, index);
    });
  }

  /** Inzwischen kann die Pizza schon im Ofen sein, dann passiert nichts. */
  private land(kind: Ingredient, index: number): void {
    if (!this.dough || this.round.toppings[index] !== kind) return;
    const { root } = this.dough;
    root.add(createTopping(this.scene, kind, index));
    this.scene.tweens.add({ targets: root, scaleY: { from: 0.9, to: 1 }, duration: 110 });
  }

  private glide(
    target: GameObjects.Container | GameObjects.Image,
    { x, y }: Point,
    onComplete?: () => void,
  ): void {
    this.scene.tweens.add({ targets: target, x, y, duration: GLIDE_MS, onComplete });
  }

  private createDough({ x, y }: Point): DoughView {
    const body = addImage(this.scene, 'dough-0', 0, 0);
    const root = this.own(this.scene.add.container(x, y, [body]).setDepth(4));
    return { root, body, image: 'dough-0' };
  }
}

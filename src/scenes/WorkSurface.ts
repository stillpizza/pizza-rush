import type { GameObjects, Scene } from 'phaser';
import type { Bench } from '../core/bench';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { Round, ToppingResult } from '../core/round';
import { SHAPES, spreadToppings } from '../core/spread';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import type { Bowls } from './Bowls';
import type { Own } from './look';
import { PIZZA_SPOT, PREP_ANGLE, touchesPizza } from './pizzaMoves';
import { painter, PizzaPicture, type Loose } from './PizzaPicture';
import { VARIANT } from '../variante';

/** Mitte der Kelle, wenn sie im Topf steht. */
export const POT = { x: 292, y: 419 };
/** Der Griff ragt nach rechts oben, so weit liegt die Bildmitte neben der Kelle. */
export const LADLE_OFFSET = { x: 17, y: -19 };
export const DOUGH_BOX = { x: 104, y: 424 };
/** Links von hier greift man in die Teigbox, rechts davon nach der Kelle. */
const BETWEEN = 198;
/** Der Ausrollbereich, von den Zetteln bis kurz vor die Theke. */
const AREA = { top: 82, bottom: 356 };
/** Unter der Theke stehen die Knöpfe. */
const BENCH_BOTTOM = 490;
const LADLE_SIZE = [48, 36] as const;
const TOPPING_SIZE = [56, 56] as const;
const GLIDE_MS = 150;
const FADE_MS = 120;
/** Größe des Bodens nach 0, 1, 2 und 3 Tipps. Ohne Tipp liegt dort der Ballen. */
const SIZE_AFTER = [1, 0.55, 0.78, 1];
/** Büschel, in denen eine Portion Käse auf die Pizza fällt. */
const TUFTS = 14;

interface DoughView {
  picture: PizzaPicture;
  ball: GameObjects.Image;
  taps: number;
  /** So viele Portionen liegen schon, die anderen fallen noch. */
  landed: number;
}

/** Die Stücke der Portion an dieser Stelle im Belag. */
function piecesOf(toppings: readonly Ingredient[], index: number): Loose[] {
  if (toppings[index] !== 'cheese') {
    return spreadToppings(toppings)[index]!.map((piece) => ({
      ...piece,
      image: `piece-${piece.kind}-${piece.shape}`,
    }));
  }
  return Array.from({ length: TUFTS }, (_, i) => {
    const angle = i * 2.39996 + index;
    const away = Math.sqrt((i + 0.5) / TUFTS) * 100;
    const spot = { x: Math.cos(angle) * away, y: Math.sin(angle) * away };
    return { ...spot, turn: angle, size: 1, image: `piece-cheese-${i % SHAPES}` };
  });
}

/** Was ein Finger gerade zieht. Die belegte Pizza bleibt liegen und lässt sich nur antippen. */
type Grip =
  | { kind: 'ladle' }
  | { kind: 'pizza' }
  | { kind: 'ball'; view: GameObjects.Image }
  | {
      kind: Ingredient;
      view: GameObjects.Image;
      /** Nur in Variante B: lässt das nächste Stück fallen, sobald die Portion über der Pizza ist. */
      drop?: (from: Point) => boolean;
      at?: Point;
      way?: number;
    };

/** So weit zieht der Finger je Stück. */
const WAY_PER_PIECE = 20;

const isInArea = ({ x, y }: Point) => x >= 0 && x <= WIDTH && y >= AREA.top && y <= AREA.bottom;

/** Die Arbeitsfläche: Teigballen holen, ausrollen, Sauce verteilen, aus den Schalen belegen. */
export class WorkSurface {
  private readonly grips = new Map<number, Grip & { press: Press }>();
  private readonly doubleTap = new DoubleTap<Grip['kind']>();
  private readonly ladle: GameObjects.Container;
  private dough: DoughView | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly own: Own,
    private readonly bowls: Bowls,
    private readonly bench: Bench,
    private readonly on: {
      /** Das Geld reicht nicht für einen Boden. */
      broke: () => void;
      /** Doppeltipp auf die belegte Pizza. */
      pizza: () => void;
      /** Eine Zutat soll auf die Pizza. Liefert, ob sie in der Schale bleibt, weil vorher ein Hinweis kommt. */
      beforeTopping: (kind: Ingredient) => boolean;
      /** Eine Zutat liegt auf der Pizza oder bleibt aus diesem Grund in der Schale. */
      topping: (kind: Ingredient, result: ToppingResult, time: number) => void;
    },
  ) {
    this.ladle = own(
      scene.add
        .container(POT.x, POT.y, [addImage(scene, 'ladle', LADLE_OFFSET.x, LADLE_OFFSET.y)])
        .setDepth(5),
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
    if (VARIANT === 'b' && grip.kind !== 'ladle' && grip.kind !== 'pizza' && grip.kind !== 'ball')
      this.sprinkle(pointer, grip, point);
  }

  /** Nur in Variante B: Der Finger verteilt die Portion selbst. */
  private sprinkle(
    pointer: number,
    grip: Extract<Grip, { kind: Ingredient }> & { press: Press },
    point: Point,
  ): void {
    const from = grip.at ?? point;
    grip.at = point;
    if (grip.press.isTap || !touchesPizza(point, point, TOPPING_SIZE)) return;
    const { kind, view, press } = grip;
    if (!grip.drop) {
      const index = this.round.toppings.length;
      const result = this.on.beforeTopping(kind) ? null : this.round.addTopping(kind);
      if (result) this.on.topping(kind, result, press.time);
      if (result !== 'placed') {
        this.grips.delete(pointer);
        this.glide(view, this.bowls.centerOf(kind), () => view.destroy());
        return;
      }
      const dough = (this.dough ??= this.createDough());
      grip.drop = dough.picture.trickle(
        piecesOf(this.round.toppings, index),
        ({ toppings }) => toppings.length > index,
        () => (dough.landed = Math.max(dough.landed, index + 1)),
      );
      grip.way = WAY_PER_PIECE;
    }
    grip.way = (grip.way ?? 0) + Math.hypot(point.x - from.x, point.y - from.y);
    for (; grip.way >= WAY_PER_PIECE; grip.way -= WAY_PER_PIECE) {
      if (grip.drop(point)) continue;
      view.destroy();
      this.grips.delete(pointer);
      return;
    }
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt alles an seinen Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    if (point) this.move(pointer, point);
    // In Variante B kann die Hand mit dem letzten Stück Weg schon leer sein.
    if (!this.grips.delete(pointer)) return;
    if ('drop' in grip && grip.drop) {
      while (grip.drop(grip.at!));
      grip.view.destroy();
      return;
    }
    const { kind, press } = grip;
    const twice = point !== null && press.isTap && this.doubleTap.tap(kind, press.time);
    switch (kind) {
      case 'pizza':
        if (twice) this.on.pizza();
        break;
      case 'ladle':
        if (twice && this.round.dough.addSauce())
          this.ladle.setPosition(PIZZA_SPOT.x, PIZZA_SPOT.y);
        this.glide(this.ladle, this.onBench(POT));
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
    const { dough, toppings, station } = this.round;
    if (!this.holds('ladle') && !this.scene.tweens.isTweening(this.ladle)) {
      this.ladle.setX(this.onBench(POT).x);
    }
    if (!dough.present) {
      this.dough?.picture.root.destroy();
      this.dough = null;
      return;
    }
    this.dough ??= this.createDough();
    const { dough: view } = this;
    const { picture, ball, landed } = view;
    if (view.taps !== dough.taps) {
      view.taps = dough.taps;
      const size = SIZE_AFTER[dough.taps]!;
      this.scene.tweens.add({
        targets: picture.root,
        scaleX: size,
        scaleY: { from: size * 0.75, to: size },
        duration: 100,
      });
    }
    if (dough.taps === 0) return;
    const urgency = station === 'prep' ? 'now' : 'ahead';
    const recipe = { stage: 'raw', sauced: dough.sauced, toppings } as const;
    // Während die Stücke noch fallen, entsteht schon das Bild, auf dem sie liegen.
    if (landed < toppings.length) painter.want(recipe, urgency);
    picture.show({ ...recipe, toppings: toppings.slice(0, landed) }, urgency, FADE_MS);
    ball.setVisible(picture.empty);
  }

  /** Was gerade gemalt zu sehen ist, für Browser-Tests. */
  get look(): string {
    return this.dough?.picture.key ?? '';
  }

  /** Gibt die Pizza ab, damit sie in den Ofen fliegen kann. */
  lift(): GameObjects.Container | null {
    const root = this.dough?.picture.root ?? null;
    this.dough = null;
    return root;
  }

  private gripAt(point: Point): Grip | null {
    const { x, y } = point;
    const { dough, toppings, stock } = this.round;
    // Am Desktop gehören die Ränder neben dem Spielfeld nicht zur Arbeitsfläche.
    if (x < 0 || x > WIDTH) return null;
    if (isInArea(point)) {
      if (dough.ready && toppings.length > 0) return { kind: 'pizza' };
      dough.tap();
      return null;
    }
    if (y > BENCH_BOTTOM) return null;
    if (this.bench.step === 'dough') {
      if (x < BETWEEN) {
        const view = this.own(addImage(this.scene, 'dough-0', x, y).setDepth(6));
        return { kind: 'ball', view };
      }
      if (this.holds('ladle')) return null;
      this.scene.tweens.killTweensOf(this.ladle);
      return { kind: 'ladle' };
    }
    const kind = this.bowls.at(point);
    if (!kind || stock.count(kind) === 0) return null;
    const view = this.own(addImage(this.scene, `portion-${kind}`, x, y).setDepth(6));
    return { kind, view };
  }

  /** Steht auf der Theke und fährt mit ihr mit. */
  private onBench({ x, y }: Point): Point {
    return { x: x - WIDTH * this.bench.position, y };
  }

  holds(kind: Grip['kind']): boolean {
    return [...this.grips.values()].some((grip) => grip.kind === kind);
  }

  private dropBall(view: GameObjects.Image, wanted: boolean): void {
    const placed = wanted ? this.round.placeDough() : null;
    if (placed === 'broke') this.on.broke();
    if (placed === 'placed') view.destroy();
    else this.glide(view, this.onBench(DOUGH_BOX), () => view.destroy());
  }

  /** @param time wann der Finger aufgesetzt hat, oder null, wenn er die Zutat daneben losließ */
  private dropTopping(kind: Ingredient, view: GameObjects.Image, time: number | null): void {
    const index = this.round.toppings.length;
    const wanted = time !== null && !this.on.beforeTopping(kind);
    const result = wanted ? this.round.addTopping(kind) : null;
    if (time !== null && result) this.on.topping(kind, result, time);
    if (result !== 'placed') {
      this.glide(view, this.bowls.centerOf(kind), () => view.destroy());
      return;
    }
    const { x, y } = view;
    view.destroy();
    this.scatter(index, { x, y });
  }

  /** Die Portion verteilt sich von dort, wo der Finger sie losgelassen hat. */
  private scatter(index: number, from: Point): void {
    const dough = (this.dough ??= this.createDough());
    const { picture } = dough;
    picture.scatter(
      piecesOf(this.round.toppings, index),
      from,
      ({ toppings }) => toppings.length > index,
      () => {
        dough.landed = Math.max(dough.landed, index + 1);
        // Inzwischen kann die Pizza schon auf dem Weg in den Ofen sein.
        if (this.dough !== dough) return;
        this.scene.tweens.add({
          targets: picture.root,
          scaleY: { from: 0.94, to: 1 },
          duration: 110,
        });
      },
    );
  }

  private glide(
    target: GameObjects.Container | GameObjects.Image,
    { x, y }: Point,
    onComplete?: () => void,
  ): void {
    this.scene.tweens.add({ targets: target, x, y, duration: GLIDE_MS, onComplete });
  }

  private createDough(): DoughView {
    const picture = new PizzaPicture(this.scene, PREP_ANGLE);
    const ball = addImage(this.scene, 'dough-0', 0, 0);
    picture.root.setPosition(PIZZA_SPOT.x, PIZZA_SPOT.y).setDepth(4).add(ball);
    this.own(picture.root);
    return { picture, ball, taps: 0, landed: 0 };
  }
}

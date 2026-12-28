import type { GameObjects, Scene } from 'phaser';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { BakeState, Round, ToppingResult } from '../core/round';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t, type TextKey } from '../texts';
import { Bowls } from './Bowls';
import { Button, onLayer, type ButtonLook } from './look';
import { Notice } from './Notice';
import { PIZZA_SPOT, sendPizza } from './pizza';
import { navX } from './StationNav';
import { WorkSurface } from './WorkSurface';
import { Ride } from './Counter';

const BUTTON: Record<BakeState, { look: ButtonLook; text: TextKey }> = {
  ready: { look: 'red', text: 'prep.bake' },
  empty: { look: 'off', text: 'prep.bake' },
  full: { look: 'off', text: 'prep.full' },
  noOrder: { look: 'off', text: 'prep.noOrder' },
};
const NOTICE = { x: PIZZA_SPOT.x, y: 190 };

/** Zubereiten: oben die Pizza, darunter erst Teig und Sauce, dann von selbst die Zutaten. */
export class PrepView {
  readonly layer: GameObjects.Layer;
  readonly bakeButton: Button;
  readonly moreButton: Button;
  readonly notice: Notice;
  readonly bowls: Bowls;
  private readonly work: WorkSurface;
  readonly ride: Ride;
  /** Was mit der Theke mitfährt, und sein Platz. */
  private readonly bench: { image: GameObjects.Image; x: number }[];
  /** Die Schale, die ein Doppeltipp zuletzt geleert hat, und wann. */
  private emptied: { kind: Ingredient; time: number } | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly on: {
      /** Das Geld reicht nicht für einen Boden. */
      broke: () => void;
      /** Der Spieler will Zutaten schneiden. */
      cut: () => void;
    },
  ) {
    this.layer = scene.add.layer();
    const own = onLayer(this.layer);
    this.ride = new Ride(round);
    own(addImage(scene, 'bench', WIDTH / 2, 315.5));
    own(addImage(scene, 'mat', PIZZA_SPOT.x, 218, 1.04).setDepth(2));
    this.bench = [
      { image: own(addImage(scene, 'seam', 0, 316).setDepth(1)), x: WIDTH + 6 },
      { image: own(addImage(scene, 'doughbox', 0, 424, 1.1).setDepth(3)), x: 104 },
      { image: own(addImage(scene, 'pot', 0, 425, 1.16).setDepth(3)), x: 292 },
    ];
    this.bowls = new Bowls(scene, own, round.stock, () => round.choice);
    this.work = new WorkSurface(scene, round, own, this.bowls, this.ride, {
      broke: on.broke,
      pizza: () => this.bake(),
      topping: (kind, result, time) => this.showTopping(kind, result, time),
    });
    this.moreButton = new Button(scene, 104, 521, 176);
    this.bakeButton = new Button(scene, 292, 521, 170);
    own(this.moreButton.root.setDepth(4));
    own(this.bakeButton.root.setDepth(4));
    this.notice = new Notice(scene, own);
  }

  get look(): string {
    return this.work.look;
  }

  /** Was ein Tipp an dieser Stelle bewirkt. Alles andere ist Ziehen oder Doppeltippen. */
  tapAt(point: Point, time: number): (() => void) | null {
    const { x, y } = point;
    if (this.bakeButton.contains(x, y)) return () => this.bake();
    if (this.moreButton.contains(x, y)) return this.on.cut;
    if (this.ride.step === 'dough') return null;
    const kind = this.bowls.at(point);
    if (!kind || this.round.stock.count(kind) > 0) return null;
    // Wer die letzte Portion auflegt, tippt leicht einmal zu viel.
    const { emptied } = this;
    if (emptied?.kind === kind && time - emptied.time <= DOUBLE_TAP_MS) return null;
    return this.on.cut;
  }

  press(event: PointerEvent, point: Point): void {
    this.work.press(event, point);
  }

  move(pointer: number, point: Point): void {
    this.work.move(pointer, point);
  }

  release(pointer: number, point: Point | null): void {
    this.work.release(pointer, point);
  }

  releaseAll(): void {
    this.work.releaseAll();
  }

  bake(): void {
    if (!this.round.bake()) return;
    const pizza = this.work.lift();
    if (pizza) sendPizza(this.scene, pizza, navX('oven'));
  }

  update(): void {
    const { look, text } = BUTTON[this.round.bakeState];
    this.bakeButton.show(look, t(text));
    this.moreButton.show(this.round.short ? 'yellow' : 'light', t('prep.more'));
    this.ride.update(this.scene.game.loop.delta, this.work.holds('ladle'));
    const { offset } = this.ride;
    for (const { image, x } of this.bench) image.setX(x - offset * (image.texture.key === 'seam' ? 1.03 : 1));
    this.bowls.shift = WIDTH - offset;
    this.bowls.update();
    this.work.update();
  }

  private showTopping(kind: Ingredient, result: ToppingResult, time: number): void {
    if (result === 'placed' && this.round.stock.count(kind) === 0) this.emptied = { kind, time };
    if (result !== 'placed' && result !== 'empty') this.notice.show(t(`topping.${result}`), NOTICE);
  }
}

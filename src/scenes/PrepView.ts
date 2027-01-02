import type { GameObjects, Scene } from 'phaser';
import { Bench } from '../core/bench';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import { FULL_TAPS } from '../core/dough';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import type { BakeState, Round, ToppingResult } from '../core/round';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t, type TextKey } from '../texts';
import { Bowls } from './Bowls';
import { Button, onLayer, TEXT, type ButtonLook } from './look';
import { Notice } from './Notice';
import { PIZZA_SPOT, sendPizza } from './pizzaMoves';
import { navX } from './StationNav';
import { DOUGH_BOX, POT, WorkSurface } from './WorkSurface';

const BUTTON: Record<BakeState, { look: ButtonLook; text: TextKey }> = {
  ready: { look: 'red', text: 'prep.bake' },
  empty: { look: 'off', text: 'prep.bake' },
  full: { look: 'off', text: 'prep.full' },
  noOrder: { look: 'off', text: 'prep.noOrder' },
};
/** So lange verteilt sich das Mehl bei einem Tipp. */
const FLOUR_MS = 160;
const NOTICE = { x: PIZZA_SPOT.x, y: 190 };

/** Zubereiten: oben die Pizza, darunter die Theke, erst mit Teig und Sauce, dann mit den Schalen. */
export class PrepView {
  readonly layer: GameObjects.Layer;
  readonly bakeButton: Button;
  readonly moreButton: Button;
  readonly notice: Notice;
  readonly bowls: Bowls;
  readonly bench = new Bench();
  private readonly work: WorkSurface;
  /** Was mit der Theke fährt. */
  private readonly tools: GameObjects.Container;
  /** Das Mehl auf dem Holz, ein Bild je Stufe des Teigs. */
  private readonly flour: readonly GameObjects.Image[];
  /** Die Schale, die ein Doppeltipp zuletzt geleert hat, und wann. */
  private emptied: { kind: Ingredient; time: number } | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly on: {
      /** Der Spieler will Zutaten schneiden. */
      cut: () => void;
      /** Die Pizza soll in den Ofen. Liefert, ob sie noch liegen bleibt, weil vorher ein Hinweis kommt. */
      bake: () => boolean;
      /** Eine Zutat soll auf die Pizza. Liefert, ob sie deshalb in der Schale bleibt. */
      topping: (kind: Ingredient) => boolean;
    },
  ) {
    this.layer = scene.add.layer();
    const own = onLayer(this.layer);
    own(addImage(scene, 'bench', WIDTH / 2, 315.5));
    this.tools = own(
      scene.add.container(0, 0, [
        addImage(scene, 'dough-box', DOUGH_BOX.x, DOUGH_BOX.y),
        addImage(scene, 'pot', POT.x, POT.y + 6),
      ]),
    );
    this.flour = Array.from({ length: FULL_TAPS + 1 }, (_, taps) =>
      own(addImage(scene, `flour-${taps}`, PIZZA_SPOT.x, 222))
        .setDepth(2)
        .setAlpha(taps === 0 ? 1 : 0),
    );
    this.bowls = new Bowls(scene, own, round);
    this.work = new WorkSurface(scene, round, own, this.bowls, this.bench, {
      broke: () => this.notice.show(t('prep.broke'), NOTICE, TEXT.badLight),
      pizza: () => this.bake(),
      beforeTopping: (kind) => this.on.topping(kind),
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
    if (this.bench.step === 'dough') return null;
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
    if (this.round.bakeState === 'ready' && this.on.bake()) return;
    if (!this.round.bake()) return;
    const pizza = this.work.lift();
    if (pizza) sendPizza(this.scene, pizza, navX('oven'));
  }

  update(ms: number): void {
    const { bench, bowls, round, tools, work } = this;
    // Die Fahrt soll zu sehen sein, auch wenn der Spieler zwischendurch am Tresen war.
    const watching = round.station === 'prep' && !round.cutting;
    bench.advance(ms, round.assigned ? 'toppings' : 'dough', watching && !work.holds('ladle'));
    tools.setX(-WIDTH * bench.position);
    const { look, text } = BUTTON[round.bakeState];
    this.bakeButton.show(look, t(text));
    // Bleiben die Schalen von selbst voll, ist der Knopf nicht da.
    if (!round.stock.endless) {
      this.moreButton.show(round.short ? 'yellow' : 'light', t('prep.more'));
    }
    bowls.update(WIDTH + tools.x);
    work.update();
    const { present, taps } = round.dough;
    const step = ms / FLOUR_MS;
    this.flour.forEach((image, index) => {
      const missing = (index === (present ? taps : 0) ? 1 : 0) - image.alpha;
      image.setAlpha(image.alpha + Math.max(-step, Math.min(step, missing)));
    });
  }

  private showTopping(kind: Ingredient, result: ToppingResult, time: number): void {
    if (result === 'placed' && this.round.stock.count(kind) === 0) this.emptied = { kind, time };
    if (result === 'full') this.notice.show(t('topping.full'), NOTICE);
  }
}

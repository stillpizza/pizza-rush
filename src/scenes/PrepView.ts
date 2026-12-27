import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { BakeState, Round } from '../core/round';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t, type TextKey } from '../texts';
import { AirSpace } from './AirSpace';
import { addText, Button, onLayer, TEXT, TITLE_FONT, type ButtonLook } from './look';
import { createPizza, dropPizza, PIZZA_SPOT, sendPizza } from './pizza';
import { navX } from './StationNav';
import { WorkSurface } from './WorkSurface';

const BUTTON: Record<BakeState, { look: ButtonLook; text: TextKey }> = {
  ready: { look: 'red', text: 'prep.bake' },
  empty: { look: 'off', text: 'prep.bake' },
  full: { look: 'off', text: 'prep.full' },
  noOrder: { look: 'off', text: 'prep.noOrder' },
};

/** Zubereiten: oben fliegen die Zutaten, unten liegt die Arbeitsfläche. */
export class PrepView {
  readonly layer: GameObjects.Layer;
  readonly button: Button;
  private readonly air: AirSpace;
  private readonly work: WorkSurface;
  private readonly message: GameObjects.Text;
  private lost = false;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    /** Das Geld reicht nicht für einen Boden. */
    onBroke: () => void,
  ) {
    this.layer = scene.add.layer();
    const own = onLayer(this.layer);
    own(addImage(scene, 'wall', WIDTH / 2, 233));
    own(addImage(scene, 'worktop', WIDTH / 2, 462.5).setDepth(3));
    this.air = new AirSpace(
      scene,
      round,
      own,
      () => this.showLost(),
      (kind, index) => this.work.land(kind, index),
    );
    this.work = new WorkSurface(scene, round, own, onBroke, () => this.bake());
    this.button = new Button(scene, PIZZA_SPOT.x, 521, 252);
    own(this.button.root.setDepth(4));
    this.message = own(
      addText(scene, WIDTH / 2, 230, '', 44, TEXT.light)
        .setFontFamily(TITLE_FONT.fontFamily)
        .setStroke(TEXT.outline, 9)
        .setDepth(7),
    );
  }

  /** Was ein Tipp an dieser Stelle bewirkt. Alles andere ist Ziehen oder Wischen. */
  tapAt({ x, y }: Point): (() => void) | null {
    return this.button.contains(x, y) ? () => this.bake() : null;
  }

  press(event: PointerEvent, point: Point): void {
    if (!this.work.press(event, point)) this.air.press(event, point);
  }

  move(pointer: number, point: Point): void {
    this.work.move(pointer, point);
    this.air.move(pointer, point);
  }

  release(pointer: number, point: Point | null): void {
    this.work.release(pointer, point);
    this.air.release(pointer, point);
  }

  releaseAll(): void {
    this.work.releaseAll();
    this.air.releaseAll();
  }

  bake(): void {
    const pizza = this.round.bake();
    if (pizza) sendPizza(this.scene, createPizza(this.scene, pizza.toppings).root, navX('oven'));
  }

  update(): void {
    const { look, text } = BUTTON[this.round.bakeState];
    this.button.show(look, t(text));
    if (this.lost && !this.round.lost) {
      this.lost = false;
      this.message.setText('');
    }
    this.air.update();
    this.work.update();
  }

  private showLost(): void {
    const { lost, toppings } = this.round;
    if (!lost || this.lost) return;
    this.lost = true;
    this.message.setText(t(`prep.${lost}`));
    const { root } = createPizza(this.scene, toppings);
    this.layer.add(root.setDepth(6));
    dropPizza(this.scene, root);
  }
}

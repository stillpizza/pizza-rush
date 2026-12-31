import { Core, type GameObjects, type Scene } from 'phaser';
import type { BakingPizza } from '../core/oven';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import type { onLayer } from './look';
import { painter, PizzaPicture, SAUCED } from './PizzaPicture';

const Y = 279;
const ANGLE = { width: 118, squash: 0.5, edge: 6 };
/** Rauch über der Pizza, gemessen ab ihrer Mitte. */
const SMOKE = [
  [-34, -11],
  [4, -17],
  [36, -11],
] as const;

/** Zeigt in einem Hinweis die verbrannte Pizza aus dem Ofen. */
export class BurntPizza {
  private readonly picture: PizzaPicture;

  constructor(
    private readonly scene: Scene,
    own: ReturnType<typeof onLayer>,
    private readonly pizza: BakingPizza,
  ) {
    this.picture = new PizzaPicture(scene, ANGLE);
    const smoke: GameObjects.Image[] = SMOKE.map(([x, y]) =>
      addImage(scene, 'smoke', x, y, 0.6).setAlpha(0.55),
    );
    own(this.picture.root)
      .setPosition(WIDTH / 2, Y)
      .add(smoke);
    // Die Szene steht still. Ist das Bild noch nicht gemalt, malt es deshalb niemand sonst fertig.
    scene.game.events.on(Core.Events.STEP, this.draw, this);
    this.draw();
  }

  destroy(): void {
    this.scene.game.events.off(Core.Events.STEP, this.draw, this);
  }

  private draw(): void {
    const { picture, pizza } = this;
    if (!picture.empty) return;
    picture.show({ ...SAUCED, stage: 'burnt', toppings: pizza.toppings }, 'now', 0);
    if (picture.empty) painter.advance();
  }
}

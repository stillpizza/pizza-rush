import { PlayScene } from '../../src/scenes/PlayScene';
import { FONT } from '../../src/scenes/look';

const Base = PlayScene as any;
const X = 336;
const Y = 664;

/** Das Spiel wie bisher, dazu die Pizzaschaufel unter dem Ofen. */
export class ShovelScene extends Base {
  create() {
    super.create();
    (window as any).scene = this; // für die automatische Probe
    this.add.rectangle(X, Y, 88, 92, 0x4a3026);
    this.shovel = this.add.container(X, Y, [
      this.add.rectangle(0, 0, 84, 86, 0xffb36b).setStrokeStyle(3, 0xffe9c7),
      this.add.rectangle(0, 8, 9, 26, 0x8a5a33),
      this.add.ellipse(0, -18, 52, 36, 0xe3b778).setStrokeStyle(2, 0x8a5a33),
      this.add.text(0, 33, 'Schaufel', { ...FONT, fontSize: '14px', color: '#5c150b' }).setOrigin(0.5),
    ]);
    const keys = (event: KeyboardEvent) => {
      if (event.code === 'Space' && !event.repeat) this.useShovel();
    };
    window.addEventListener('keydown', keys);
  }

  update(time: number, delta: number) {
    super.update(time, delta);
    this.shovel.alpha = this.round.toppings.length > 0 && !this.round.overloaded ? 1 : 0.4;
  }

  /** Wird beim Aufsetzen jedes Fingers gefragt, bevor er etwas bewegt. */
  startPush(event: PointerEvent, point: { x: number; y: number }) {
    if (Math.abs(point.x - X) <= 48 && point.y > 612 && point.y < 712) {
      this.tweens.add({ targets: this.shovel, scale: { from: 0.88, to: 1 }, duration: 140 });
      this.useShovel();
      return true;
    }
    return super.startPush(event, point);
  }

  useShovel() {
    const { round } = this;
    if (!round.hasBase || !round.toppings.length || round.overloaded) return;
    const before = round.base;
    round.moveTo(3);
    const pizza = round.release();
    if (pizza) this.bake(pizza);
    else round.base = before;
  }
}

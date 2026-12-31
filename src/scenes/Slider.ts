import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addImage, addWideImage } from '../images';
import { PIXELS } from '../screen';
import type { Level } from '../settings';
import { EMPTY_GREY, GREEN, type onLayer } from './look';

const TRACK = { width: 124, height: 10 };
/** So weit neben der Bahn greift ein Finger noch zu. */
const REACH = { x: 20, y: 26 };

/** Ein Regler für die Lautstärke, `x` und `y` sind seine Mitte. */
export class Slider {
  private readonly fill: GameObjects.NineSlice;
  private readonly knob: GameObjects.Image;

  constructor(
    scene: Scene,
    own: ReturnType<typeof onLayer>,
    private readonly x: number,
    private readonly y: number,
    private readonly level: Level,
  ) {
    const { height } = TRACK;
    const bar = (color: number) =>
      own(
        addWideImage(scene, 'bar', {
          x: this.left - height / 2,
          y,
          width: TRACK.width + height,
          height,
          corner: height / 2,
        }),
      )
        .setOrigin(0, 0.5)
        .setTint(color);
    bar(EMPTY_GREY);
    this.fill = bar(GREEN);
    this.knob = own(addImage(scene, 'slider-knob', x, y));
    this.show();
  }

  private get left(): number {
    return this.x - TRACK.width / 2;
  }

  contains({ x, y }: Point): boolean {
    return Math.abs(x - this.x) <= TRACK.width / 2 + REACH.x && Math.abs(y - this.y) <= REACH.y;
  }

  /** Wo der Regler steht, wenn der Finger hier ist, von 0 bis 1. */
  positionAt({ x }: Point): number {
    return Math.min(1, Math.max(0, (x - this.left) / TRACK.width));
  }

  show(): void {
    const { position, enabled } = this.level;
    const { width, height } = TRACK;
    this.fill.setSize((width * position + height) * PIXELS, height * PIXELS).setVisible(enabled);
    this.knob
      .setX(this.left + width * position)
      .setTexture(enabled ? 'slider-knob' : 'slider-knob-off');
  }
}

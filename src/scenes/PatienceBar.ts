import type { GameObjects, Scene } from 'phaser';
import type { Mood } from '../core/customers';
import { addWideImage } from '../images';
import { PIXELS } from '../screen';
import { EMPTY_GREY, GREEN, ORANGE, RED } from './look';

const HEIGHT = 9;
const COLOR: Record<Mood, number> = { happy: GREEN, impatient: ORANGE, angry: RED };

/** Zeitbalken eines Kunden. Je länger er wartet, desto kürzer wird er. */
export class PatienceBar {
  readonly parts: GameObjects.NineSlice[];
  private shown = -1;

  /** `x` ist der linke Rand, `y` die Mitte. */
  constructor(
    scene: Scene,
    x: number,
    y: number,
    private readonly width: number,
    mood: Mood,
  ) {
    const part = (color: number) =>
      addWideImage(scene, 'bar', { x, y, width, height: HEIGHT, corner: HEIGHT / 2 })
        .setOrigin(0, 0.5)
        .setTint(color);
    this.parts = [part(EMPTY_GREY), part(COLOR[mood])];
  }

  show(share: number): void {
    // Kürzer als seine runden Enden kann er nicht werden.
    const width = Math.max(HEIGHT, Math.round(this.width * share * 2) / 2);
    if (width === this.shown) return;
    this.shown = width;
    this.parts[1]!.setSize(width * PIXELS, HEIGHT * PIXELS).setVisible(share > 0);
  }
}

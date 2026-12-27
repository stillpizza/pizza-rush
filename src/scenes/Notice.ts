import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { WIDTH } from '../screen';
import { addText, TEXT, TITLE_FONT, type onLayer } from './look';

const SHOW_MS = 900;
const FADE_MS = 250;
const RISE = 20;

/** Kurzer Hinweis im Bild. Ein neuer ersetzt ihn. */
export class Notice {
  /** Was gerade dasteht, für Browser-Tests. */
  text = '';
  private view: GameObjects.Text | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly own: ReturnType<typeof onLayer>,
  ) {}

  show(text: string, { x, y }: Point, color = TEXT.yellow): void {
    const { scene } = this;
    this.hide();
    this.text = text;
    const view = addText(scene, x, y, text, 30, color)
      .setFontFamily(TITLE_FONT.fontFamily)
      .setStroke(TEXT.outline, 8)
      .setDepth(7);
    // Auch der längste Hinweis bleibt im Bild.
    const half = view.width / 2 + 8;
    view.setX(Math.min(WIDTH - half, Math.max(half, x)));
    this.view = this.own(view);
    scene.tweens.add({
      targets: view,
      y: y - RISE,
      alpha: { from: 1, to: 0, delay: SHOW_MS, duration: FADE_MS },
      duration: FADE_MS,
      ease: 'Quad.easeOut',
      onComplete: () => this.hide(),
    });
  }

  hide(): void {
    if (this.view) {
      this.scene.tweens.killTweensOf(this.view);
      this.view.destroy();
    }
    this.view = null;
    this.text = '';
  }
}

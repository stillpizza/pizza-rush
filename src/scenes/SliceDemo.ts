import { Core, type GameObjects, type Scene } from 'phaser';
import { DEMO_ITEMS, demoAt, STROKES } from '../core/sliceDemo';
import { addImage } from '../images';
import { t } from '../texts';
import { addText, TEXT, TITLE_FONT, type onLayer } from './look';

const Y = 263;
const LABEL_Y = 307;
const SCALE = 0.7;
/** Kräftiger als das Gelb der Knöpfe, damit die Spur auf der hellen Tafel zu sehen ist. */
const TRAIL = 0xf5a800;
const TRAIL_WIDTH = { start: 1.5, end: 6.5 };
/** Der Wisch steigt etwas an. */
const RISE = 12;
/** Aus so vielen Stücken besteht die Spur, die zum Finger hin breiter wird. */
const PARTS = 24;

/** Zeigt in einem Hinweis, was ein kurzer und was ein langer Wisch bringt, immer wieder von vorn. */
export class SliceDemo {
  private readonly trail: GameObjects.Graphics;
  private readonly items: {
    halves: { image: GameObjects.Image; side: number }[];
    label: GameObjects.Text;
  }[];
  private elapsedMs = 0;

  constructor(
    private readonly scene: Scene,
    own: ReturnType<typeof onLayer>,
  ) {
    this.trail = own(scene.add.graphics());
    this.items = DEMO_ITEMS.map(({ kind, x, portions }) => ({
      halves: [-1, 1].map((side) => {
        const image = own(addImage(scene, kind, x, Y, SCALE));
        const { width, height } = image.frame;
        image.setCrop(0, side < 0 ? 0 : height / 2, width, height / 2);
        return { image, side };
      }),
      label: own(
        addText(
          scene,
          x,
          LABEL_Y,
          t(portions > 1 ? 'hint.slicing.double' : 'hint.slicing.single'),
          18,
          TEXT.dark,
        ),
      ).setFontFamily(TITLE_FONT.fontFamily),
    }));
    // Die Szene steht still, solange ein Hinweis zu sehen ist. Nur das Spiel selbst zählt die Zeit weiter.
    scene.game.events.on(Core.Events.STEP, this.advance, this);
    this.draw();
  }

  destroy(): void {
    this.scene.game.events.off(Core.Events.STEP, this.advance, this);
    this.report('');
  }

  private advance(_time: number, delta: number): void {
    this.elapsedMs += delta;
    this.draw();
  }

  private draw(): void {
    const { strokes, splits } = demoAt(this.elapsedMs);
    this.trail.clear();
    strokes.forEach((share, index) => this.drawTrail(STROKES[index]!, share));
    this.items.forEach(({ halves, label }, index) => {
      const split = splits[index]!;
      const { x } = DEMO_ITEMS[index]!;
      for (const { image, side } of halves) {
        image.setPosition(x + side * 3 * split, Y + side * 6 * split).setAngle(side * 7 * split);
      }
      label.setVisible(split > 0).setScale(1.4 - 0.4 * split);
    });
    const shown = this.items.filter(({ label }) => label.visible).map(({ label }) => label.text);
    this.report(shown.join(' '));
  }

  private drawTrail({ from, to }: { from: number; to: number }, share: number): void {
    if (share === 0) return;
    const pointAt = (part: number) => {
      const along = (share * part) / PARTS;
      return { x: from + (to - from) * along, y: Y + RISE * (0.5 - along) };
    };
    for (let part = 1; part <= PARTS; part++) {
      const before = pointAt(part - 1);
      const { x, y } = pointAt(part);
      const { start, end } = TRAIL_WIDTH;
      const width = start + ((end - start) * share * part) / PARTS;
      this.trail.lineStyle(width, TRAIL).lineBetween(before.x, before.y, x, y);
      this.trail.fillStyle(TRAIL).fillCircle(x, y, width / 2);
    }
  }

  /** Für Browser-Tests: was schon unter den Zutaten steht. */
  private report(text: string): void {
    document.documentElement.dataset.demo = text;
  }
}

import type { GameObjects, Scene } from 'phaser';
import { goalsFor } from '../core/day';
import type { Point } from '../core/flight';
import type { Day } from '../core/story';
import { addImage } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { dollars, t } from '../texts';
import type { SwitchTap } from './FinishView';
import { addText, Button, onLayer, TEXT, TITLE_FONT } from './look';

const CENTER = WIDTH / 2;
/** Weit unten, damit der Daumen die Knöpfe erreicht. */
const PANEL_Y = 463;
const BUTTON_Y = 575;
const GOALS = { step: 104, stars: 424, dollars: 452, gap: 19, size: 20 / 68 };
const BEST_KEYS = ['map.best.1', 'map.best.2', 'map.best.3'] as const;

type Act = (tap: SwitchTap) => void;

/** Die Tageskarte: was an diesem Tag wartet. */
export class DayCard {
  /** Alles, was dort steht, für Browser-Tests. */
  readonly text: string;
  private readonly layer: GameObjects.Layer;
  private readonly buttons: { button: Button; act: Act }[];

  constructor(
    private readonly scene: Scene,
    day: Day,
    stars: number,
    on: { back: Act; go: Act },
  ) {
    this.layer = scene.add.layer().setDepth(40);
    const own = onLayer(this.layer);
    const line = (y: number, text: string, size: number, color: string) => {
      const label = own(addText(scene, CENTER, y, text, size, color));
      return label;
    };
    const goals = goalsFor(day.customers);
    const customers = `${day.customers} ${t('map.customers')}`;
    const best = BEST_KEYS[stars - 1];

    own(scene.add.rectangle(CENTER, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.62));
    own(addImage(scene, 'panel', CENTER, PANEL_Y));
    line(340, t(`day.${day.id}`), 16, TEXT.muted);
    line(368, t(`place.${day.id}`), 28, TEXT.dark).setFontFamily(TITLE_FONT.fontFamily);
    line(397, customers, 18, TEXT.dark);
    goals.forEach((goal, index) => {
      const x = CENTER + (index - 1) * GOALS.step;
      for (let star = 0; star <= index; star++) {
        const left = x + (star - index / 2) * GOALS.gap;
        own(addImage(scene, 'star', left, GOALS.stars, GOALS.size));
      }
      own(addText(scene, x, GOALS.dollars, dollars(goal), 21, TEXT.dark));
    });
    line(476, t('map.goal'), 14, TEXT.muted);
    if (best) line(514, t(best), 16, TEXT.muted);

    this.text = [
      t(`day.${day.id}`),
      t(`place.${day.id}`),
      customers,
      goals.map((goal) => dollars(goal)).join(' '),
      best ? t(best) : '',
    ]
      .filter(Boolean)
      .join(' | ');
    this.buttons = [
      { button: this.button('light', 'map.back', 106, 124), act: on.back },
      { button: this.button('green', 'map.go', 260, 168), act: on.go },
    ];
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt({ x, y }: Point): Act | null {
    return this.buttons.find(({ button }) => button.contains(x, y))?.act ?? null;
  }

  destroy(): void {
    // Anders als bei einem Container zerstört `removeAll(true)` hier nichts.
    for (const child of [...this.layer.list]) child.destroy();
    this.layer.destroy();
  }

  private button(look: 'light' | 'green', key: 'map.back' | 'map.go', x: number, width: number) {
    const button = new Button(this.scene, x, BUTTON_Y, width);
    button.show(look, t(key));
    this.layer.add(button.root);
    return button;
  }
}

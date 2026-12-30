import type { GameObjects, Scene } from 'phaser';
import { goalsFor } from '../core/day';
import type { Point } from '../core/flight';
import { isGarnish } from '../core/ingredients';
import type { Day } from '../core/story';
import { addImage } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { dollars, t } from '../texts';
import type { SwitchTap } from './FinishView';
import { addKind, addText, Button, onLayer, TEXT, TITLE_FONT } from './look';

const CENTER = WIDTH / 2;
const PANEL_Y = 401;
/** Weit unten, damit der Daumen die Knöpfe erreicht. */
const BUTTON_Y = 575;
/** Das hellgelbe Feld mit allem, was es an diesem Tag zum ersten Mal gibt. */
const NEWS = { y: 349, width: 304, height: 126, corner: 14, color: 0xffd23f, alpha: 0.28 };
const NEWS_TITLE_Y = 302;
const LESSON_Y = 325;
/** Mitte der Bilder. Ohne den Satz darüber rücken sie höher. */
const KINDS = { y: 362, yAlone: 350, step: 77, size: 40 };
const KIND_NAME = { below: 35, size: 11.5 };
/** Das Feld darunter. Dafür ist die Karte höher, und alles darüber rückt nach oben. */
const CHALLENGE = {
  y: 391,
  title: 380,
  text: 402,
  height: 54,
  color: 0xff6b35,
  alpha: 0.2,
  lift: 52,
};
const GOALS = { step: 104, stars: 446, dollars: 474, gap: 19, size: 20 / 68 };
const BEST_KEYS = ['map.best.1', 'map.best.2', 'map.best.3'] as const;

type Act = (tap: SwitchTap) => void;

/** Die Tageskarte: was an diesem Tag wartet und was neu ist. */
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
    const line = (y: number, text: string, size: number, color: string) =>
      own(addText(scene, CENTER, y, text, size, color));
    const goals = goalsFor(day.customers);
    const lift = day.challenge ? CHALLENGE.lift : 0;
    const customers = `${day.customers} ${t('map.customers')}`;
    const best = BEST_KEYS[stars - 1];

    own(scene.add.rectangle(CENTER, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.62));
    own(addImage(scene, lift ? 'panel-day-tall' : 'panel-day', CENTER, PANEL_Y - lift / 2));
    line(212 - lift, t(`day.${day.id}`), 16, TEXT.muted);
    line(240 - lift, t(`place.${day.id}`), 28, TEXT.dark).setFontFamily(TITLE_FONT.fontFamily);
    line(269 - lift, customers, 18, TEXT.dark);
    const news = this.addNews(own, day, lift);
    const challenge = this.addChallenge(own, day);
    goals.forEach((goal, index) => {
      const x = CENTER + (index - 1) * GOALS.step;
      for (let star = 0; star <= index; star++) {
        const left = x + (star - index / 2) * GOALS.gap;
        own(addImage(scene, 'star', left, GOALS.stars, GOALS.size));
      }
      own(addText(scene, x, GOALS.dollars, dollars(goal), 21, TEXT.dark));
    });
    line(496, t('map.goal'), 14, TEXT.muted);
    if (best) line(525, t(best), 16, TEXT.muted);

    this.text = [
      t(`day.${day.id}`),
      t(`place.${day.id}`),
      customers,
      news,
      challenge,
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

  /** Zeigt, was neu ist, und liefert es als Text. */
  private addNews(own: ReturnType<typeof onLayer>, { fresh, lesson }: Day, lift: number): string {
    const { scene } = this;
    const { y, width, height, corner, color, alpha } = NEWS;
    own(scene.add.rectangle(CENTER, y - lift, width, height, color, alpha).setRounded(corner));
    const title = own(addText(scene, CENTER, NEWS_TITLE_Y - lift, t('map.new'), 17, TEXT.dark));
    title.setFontFamily(TITLE_FONT.fontFamily);
    const text = lesson ? t(`map.new.${lesson}`) : '';
    if (text) own(addText(scene, CENTER, LESSON_Y - lift, text, 15, TEXT.dark));
    const kindY = (text ? KINDS.y : KINDS.yAlone) - lift;
    const names = fresh.map((kind, index) => {
      const x = CENTER + (index - (fresh.length - 1) / 2) * KINDS.step;
      const name = t(isGarnish(kind) ? `garnish.${kind}` : `ingredient.${kind}`);
      own(addKind(scene, kind, { x, y: kindY, size: KINDS.size }));
      own(addText(scene, x, kindY + KIND_NAME.below, name, KIND_NAME.size, TEXT.dark));
      return name;
    });
    return `${t('map.new')}: ${[text, ...names].filter(Boolean).join(', ')}`;
  }

  /** Zeigt, was nur diesen Tag besonders macht, und liefert es als Text. */
  private addChallenge(own: ReturnType<typeof onLayer>, { challenge }: Day): string {
    if (!challenge) return '';
    const { scene } = this;
    const { y, height, color, alpha } = CHALLENGE;
    const text = t(`map.challenge.${challenge}`);
    own(scene.add.rectangle(CENTER, y, NEWS.width, height, color, alpha).setRounded(NEWS.corner));
    const title = addText(scene, CENTER, CHALLENGE.title, t('map.challenge'), 17, TEXT.dark);
    own(title).setFontFamily(TITLE_FONT.fontFamily);
    own(addText(scene, CENTER, CHALLENGE.text, text, 15, TEXT.dark));
    return `${t('map.challenge')}: ${text}`;
  }

  private button(look: 'light' | 'green', key: 'map.back' | 'map.go', x: number, width: number) {
    const button = new Button(this.scene, x, BUTTON_Y, width);
    button.show(look, t(key));
    this.layer.add(button.root);
    return button;
  }
}

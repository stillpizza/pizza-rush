import type { Scene } from 'phaser';
import { goalsFor, profitOf, type DaySummary } from '../core/day';
import type { Point } from '../core/flight';
import { MAX_STARS, type Day } from '../core/story';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { dollars, t, type TextKey } from '../texts';
import {
  actionAt,
  addText,
  Button,
  LINE,
  onLayer,
  TEXT,
  type Actions,
  type Own,
  type TextSize,
} from './look';
import { addField, addPaper, FULL_WIDTH } from './Panel';
import type { SwitchTap } from './Taps';

const CENTER = WIDTH / 2;
const DEPTH = 41;
const ROW = { left: 62, right: 331, indent: 16 };
const STARS = [
  { x: 116, y: 168, scale: 1 },
  { x: CENTER, y: 164, scale: 1.2 },
  { x: 276, y: 168, scale: 1 },
];
const OTHER = { look: 'light', y: 530 } as const;
const MAIN = { look: 'green', y: 587 } as const;
const STAR_KEYS = ['day.star.1', 'day.star.2', 'day.star.3'] as const;

type Act = (tap: SwitchTap) => void;

/** Der Tagesabschluss: Sterne und Summen, keine einzelnen Bestellungen. */
export class DayEnd {
  /** Alles, was dort steht, für Browser-Tests. */
  text: string;
  private readonly buttons: Actions<Act>;
  private readonly own: Own;

  constructor(
    private readonly scene: Scene,
    day: Day,
    summary: DaySummary,
    stars: number,
    on: { again: Act; leave: () => void },
  ) {
    this.own = onLayer(scene.add.layer().setDepth(DEPTH));
    const { perfect, flawed, missed, burnt, income, tips, spent } = summary;
    const profit = profitOf(summary);
    const title = stars === 0 ? 'day.failed' : stars === MAX_STARS ? 'day.perfect' : 'day.passed';
    const goal = goalsFor(day.customers)[stars];
    const missing =
      goal === undefined
        ? ''
        : `${t('day.missing')} ${dollars(goal - profit)} ${t(STAR_KEYS[stars]!)}`;

    addPaper(scene, this.own, { first: 72, size: 'normal', last: MAIN.y });
    this.line(72, t(`day.${day.id}`), 'normal', TEXT.muted);
    this.line(102, t(title), 'title', TEXT.dark);
    STARS.forEach(({ x, y, scale }, index) =>
      addImage(scene, index < stars ? 'star' : 'star-off', x, y, scale).setDepth(DEPTH),
    );
    this.line(218, missing, 'normal', TEXT.muted);

    this.text = [
      t(`day.${day.id}`),
      `${stars} ${t(title)}`,
      missing,
      this.row(258, 'day.orders', String(perfect + flawed + missed)),
      this.detail(284, 'day.orders.perfect', String(perfect)),
      this.detail(306, 'day.orders.flawed', String(flawed)),
      this.detail(328, 'day.orders.missed', String(missed)),
      this.row(353, 'day.burnt', String(burnt)),
      this.row(389, 'day.income', dollars(income)),
      this.detail(412, 'day.tips', dollars(tips)),
      this.row(436, 'day.spent', dollars(-spent)),
      this.profit(profit),
    ]
      .filter(Boolean)
      .join(' | ');
    scene.add.rectangle(CENTER, 370, ROW.right - ROW.left, 1.5, LINE).setDepth(DEPTH);

    // Unten und grün steht immer, was als Nächstes naheliegt: weiter oder noch ein Versuch.
    const [leave, again] = stars > 0 ? ([MAIN, OTHER] as const) : ([OTHER, MAIN] as const);
    this.buttons = [
      { button: this.button(leave.look, 'day.leave', leave.y), act: on.leave },
      { button: this.button(again.look, 'day.again', again.y), act: on.again },
    ];
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): Act | null {
    return actionAt(this.buttons, point);
  }

  private line(y: number, text: string, size: TextSize, color: string) {
    return addText(this.scene, CENTER, y, text, size, color).setDepth(DEPTH);
  }

  private row(y: number, key: TextKey, value: string): string {
    return this.pair(y, key, value, { size: 'strong', color: TEXT.dark, indent: 0 });
  }

  private detail(y: number, key: TextKey, value: string): string {
    return this.pair(y, key, value, { size: 'normal', color: TEXT.muted, indent: ROW.indent });
  }

  private pair(
    y: number,
    key: TextKey,
    value: string,
    { size, color, indent }: { size: TextSize; color: string; indent: number },
  ): string {
    addText(this.scene, ROW.left + indent, y, t(key), size, color, 0).setDepth(DEPTH);
    addText(this.scene, ROW.right, y, value, size, color, 1).setDepth(DEPTH);
    return `${t(key)}: ${value}`;
  }

  private profit(profit: number): string {
    const lost = profit < 0;
    addField(this.scene, this.own, lost ? 'bad' : 'good', 474, 44);
    const value = dollars(profit);
    addText(this.scene, ROW.left, 474, t('day.profit'), 'heading', TEXT.dark, 0).setDepth(DEPTH);
    addText(this.scene, ROW.right, 474, value, 'heading', lost ? TEXT.bad : TEXT.good, 1).setDepth(
      DEPTH,
    );
    return `${t('day.profit')}: ${value}`;
  }

  private button(look: 'light' | 'green', key: TextKey, y: number): Button {
    const button = new Button(this.scene, CENTER, y, FULL_WIDTH);
    button.show(look, t(key));
    button.root.setDepth(DEPTH);
    return button;
  }
}

import type { Scene } from 'phaser';
import { goalsFor, profitOf, type DaySummary } from '../core/day';
import type { Point } from '../core/flight';
import { MAX_STARS, type Day } from '../core/story';
import { addImage } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { dollars, t, type TextKey } from '../texts';
import type { SwitchTap } from './FinishView';
import { addText, Button, TEXT, TITLE_FONT } from './look';

const CENTER = WIDTH / 2;
const DEPTH = 41;
const ROW = { left: 62, right: 331, indent: 16 };
const STARS = [
  { x: 116, y: 168, scale: 1 },
  { x: CENTER, y: 164, scale: 1.2 },
  { x: 276, y: 168, scale: 1 },
];
const BUTTON_WIDTH = 299;
const OTHER = { look: 'light', y: 530 } as const;
const MAIN = { look: 'green', y: 587 } as const;
const STAR_KEYS = ['day.star.1', 'day.star.2', 'day.star.3'] as const;

/** Der Tagesabschluss: Sterne und Summen, keine einzelnen Bestellungen. */
export class DayEnd {
  /** Alles, was dort steht, für Browser-Tests. */
  text: string;
  private readonly buttons: { button: Button; act: (tap: SwitchTap) => void }[];

  constructor(
    private readonly scene: Scene,
    day: Day,
    summary: DaySummary,
    stars: number,
    on: { again: (tap: SwitchTap) => void; leave: () => void },
  ) {
    const { perfect, flawed, missed, burnt, income, tips, spent } = summary;
    const profit = profitOf(summary);
    const title = stars === 0 ? 'day.failed' : stars === MAX_STARS ? 'day.perfect' : 'day.passed';
    const goal = goalsFor(day.customers)[stars];
    const missing =
      goal === undefined
        ? ''
        : `${t('day.missing')} ${dollars(goal - profit)} ${t(STAR_KEYS[stars]!)}`;

    scene.add.rectangle(CENTER, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.72).setDepth(DEPTH);
    addImage(scene, 'panel-tall', CENTER, 331).setDepth(DEPTH);
    this.line(72, t(`day.${day.id}`), 16, TEXT.muted);
    this.line(102, t(title), 34, TEXT.dark).setFontFamily(TITLE_FONT.fontFamily);
    STARS.forEach(({ x, y, scale }, index) =>
      addImage(scene, index < stars ? 'star' : 'star-off', x, y, scale).setDepth(DEPTH),
    );
    this.line(218, missing, 15, TEXT.muted);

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
    scene.add.rectangle(CENTER, 370, ROW.right - ROW.left, 1.5, 0xc5ccd2).setDepth(DEPTH);

    // Unten und grün steht immer, was als Nächstes naheliegt: weiter oder noch ein Versuch.
    const [leave, again] = stars > 0 ? ([MAIN, OTHER] as const) : ([OTHER, MAIN] as const);
    this.buttons = [
      { button: this.button(leave.look, 'day.leave', leave.y), act: on.leave },
      { button: this.button(again.look, 'day.again', again.y), act: on.again },
    ];
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt({ x, y }: Point): ((tap: SwitchTap) => void) | null {
    return this.buttons.find(({ button }) => button.contains(x, y))?.act ?? null;
  }

  private line(y: number, text: string, size: number, color: string) {
    return addText(this.scene, CENTER, y, text, size, color).setDepth(DEPTH);
  }

  private row(y: number, key: TextKey, value: string): string {
    return this.pair(y, key, value, { size: 18, color: TEXT.dark, indent: 0 });
  }

  private detail(y: number, key: TextKey, value: string): string {
    return this.pair(y, key, value, { size: 15, color: TEXT.muted, indent: ROW.indent });
  }

  private pair(
    y: number,
    key: TextKey,
    value: string,
    { size, color, indent }: { size: number; color: string; indent: number },
  ): string {
    addText(this.scene, ROW.left + indent, y, t(key), size, color, 0).setDepth(DEPTH);
    addText(this.scene, ROW.right, y, value, size, color, 1).setDepth(DEPTH);
    return `${t(key)}: ${value}`;
  }

  private profit(profit: number): string {
    const lost = profit < 0;
    this.scene.add
      .rectangle(CENTER, 474, 297, 44, lost ? 0xfbe3e1 : 0xe4f3e6)
      .setRounded(12)
      .setDepth(DEPTH);
    const value = dollars(profit);
    addText(this.scene, ROW.left, 474, t('day.profit'), 21, TEXT.dark, 0).setDepth(DEPTH);
    addText(this.scene, ROW.right, 474, value, 24, lost ? TEXT.bad : TEXT.good, 1)
      .setFontFamily(TITLE_FONT.fontFamily)
      .setDepth(DEPTH);
    return `${t('day.profit')}: ${value}`;
  }

  private button(look: 'light' | 'green', key: TextKey, y: number): Button {
    const button = new Button(this.scene, CENTER, y, BUTTON_WIDTH);
    button.show(look, t(key));
    button.root.setDepth(DEPTH);
    return button;
  }
}

import type { Scene } from 'phaser';
import { profitOf, soldIn } from '../core/day';
import { TOP_GAMES, type FinishedGame } from '../core/highscore';
import { WIDTH } from '../screen';
import { dollars, formatDay, t } from '../texts';
import { addText, LINE, TEXT, type TextSize } from './look';
import { addField, addPair, Panel } from './Panel';

const CENTER = WIDTH / 2;
const TITLE_Y = 76;
const CLOSE_Y = 590;
const ROW = { left: 62, right: 331 };
const DETAILS = { first: 193, step: 24 };
const PROFIT_Y = 302;
/** Die Liste: Kopf, erste Zeile, Abstand, dazu die Spalten für Datum und Gewinn. */
const TOP = { head: 348, first: 379, step: 32, day: 92, profit: 252 };

/** Einzelheiten zum besten endlosen Spiel und die besten fünf. */
export class HighscoreBoard {
  private readonly panel: Panel<() => void>;
  private readonly lines: string[] = [];

  constructor(
    private readonly scene: Scene,
    games: readonly [FinishedGame, ...FinishedGame[]],
    onClose: () => void,
  ) {
    this.panel = new Panel(scene, t('highscore'), { first: TITLE_Y, last: CLOSE_Y });
    const { own } = this.panel;
    const [best] = games;
    this.write(CENTER, 124, String(soldIn(best)), 'name');
    const day = `${t('receipt.orders')} · ${formatDay(best.at)}`;
    this.write(CENTER, 161, day, 'normal', TEXT.muted);
    this.lines.push(`${soldIn(best)} ${day}`);
    const details = [
      [t('highscore.perfect'), String(best.perfect)],
      [t('highscore.flawed'), String(best.flawed)],
      [t('highscore.burnt'), String(best.burnt)],
      [t('receipt.income'), dollars(best.income)],
    ] as const;
    details.forEach(([label, value], index) => {
      const y = DETAILS.first + index * DETAILS.step;
      addPair(scene, own, { ...ROW, y }, label, value);
      this.lines.push(`${label}: ${value}`);
    });
    const profit = profitOf(best);
    addField(scene, own, profit < 0 ? 'bad' : 'good', PROFIT_Y, 40);
    this.write(ROW.left, PROFIT_Y, t('receipt.profit'), 'heading', TEXT.dark, 0);
    const color = profit < 0 ? TEXT.bad : TEXT.good;
    this.write(ROW.right, PROFIT_Y, dollars(profit), 'heading', color, 1);
    this.lines.push(`${t('receipt.profit')}: ${dollars(profit)}`);

    this.write(ROW.left, TOP.head, t('highscore.top'), 'heading', TEXT.dark, 0);
    this.write(TOP.profit, TOP.head + 2, t('receipt.profit'), 'small', TEXT.muted, 1);
    this.write(ROW.right, TOP.head + 2, t('highscore.orders'), 'small', TEXT.muted, 1);
    for (let place = 0; place < TOP_GAMES; place++) this.addPlace(place, games[place]);
    this.panel.addButton(CLOSE_Y, 'light', t('settings.done'), onClose);
  }

  /** Alles, was darauf steht, für Browser-Tests. */
  get text(): string {
    return this.lines.join(' | ').replaceAll('\u00a0', ' ');
  }

  tapAt(...[point]: Parameters<Panel<() => void>['tapAt']>): (() => void) | null {
    return this.panel.tapAt(point);
  }

  destroy(): void {
    this.panel.destroy();
  }

  private addPlace(place: number, game: FinishedGame | undefined): void {
    const { scene, panel } = this;
    const y = TOP.first + place * TOP.step;
    if (place > 0) {
      const width = ROW.right - ROW.left;
      panel.own(scene.add.rectangle(CENTER, y - TOP.step / 2, width, 1.5, LINE));
    }
    const number = `${place + 1}.`;
    this.write(ROW.left, y, number, 'strong', TEXT.muted, 0);
    if (!game) {
      this.write(TOP.day, y, '–', 'normal', TEXT.muted, 0);
      this.lines.push(`${number} –`);
      return;
    }
    const [day, profit, sold] = [formatDay(game.at), dollars(profitOf(game)), String(soldIn(game))];
    this.write(TOP.day, y, day, 'normal', TEXT.muted, 0);
    this.write(TOP.profit, y, profit, 'normal', TEXT.muted, 1);
    this.write(ROW.right, y, sold, 'heading', TEXT.dark, 1);
    this.lines.push(`${number} ${day} ${profit} ${sold}`);
  }

  private write(
    x: number,
    y: number,
    text: string,
    size: TextSize,
    color = TEXT.dark,
    origin = 0.5,
  ): void {
    this.panel.own(addText(this.scene, x, y, text, size, color, origin));
  }
}

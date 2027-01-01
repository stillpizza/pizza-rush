import type { Scene } from 'phaser';
import { profitOf, soldIn } from '../core/day';
import { minutesOf, TOP_GAMES, type FinishedGame } from '../core/highscore';
import { WIDTH } from '../screen';
import { dollars, formatDay, t, type TextKey } from '../texts';
import { addText, LINE, TEXT, type TextSize } from './look';
import { addField, addPair, Panel } from './Panel';

const CENTER = WIDTH / 2;
const TITLE_Y = 76;
const CLOSE_Y = 590;
const ROW = { left: 62, right: 331 };
const DETAILS = { first: 189, step: 22 };
const PROFIT_Y = 307;
/** Kopf, erste Zeile und Abstand der beiden Listen. */
const TOP = { head: 348, first: 379, step: 32 };
const RECENT = { head: 124, first: 156, step: 40 };
/** Linker Rand des Datums hinter einem Platz, rechter Rand von Dauer und Gewinn. */
const COLUMN = { day: 92, minutes: 192, profit: 260 };

/** Einzelheiten zum besten endlosen Spiel und die besten fünf, auf der Rückseite die letzten Spiele. */
export class HighscoreBoard {
  private panel!: Panel<() => void>;
  private lines: string[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly games: {
      readonly best: readonly [FinishedGame, ...FinishedGame[]];
      readonly recent: readonly FinishedGame[];
    },
    private readonly on: { readonly close: () => void; readonly turn: () => void },
  ) {
    this.showBest();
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

  private showBest(): void {
    const { best: games } = this.games;
    const [best] = games;
    this.open('highscore', 'highscore.recent', () => this.showRecent());
    const { scene } = this;
    const { own } = this.panel;
    this.write(CENTER, 120, String(soldIn(best)), 'name');
    const day = `${t('receipt.orders')} · ${formatDay(best.at)}`;
    this.write(CENTER, 157, day, 'normal', TEXT.muted);
    this.lines.push(`${soldIn(best)} ${day}`);
    const minutes = minutesOf(best);
    const details = [
      [t('receipt.duration'), minutes === null ? '–' : `${minutes} ${t('receipt.minutes')}`],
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
    addField(scene, own, profit < 0 ? 'bad' : 'good', PROFIT_Y, 36);
    this.write(ROW.left, PROFIT_Y, t('receipt.profit'), 'heading', TEXT.dark, 0);
    const color = profit < 0 ? TEXT.bad : TEXT.good;
    this.write(ROW.right, PROFIT_Y, dollars(profit), 'heading', color, 1);
    this.lines.push(`${t('receipt.profit')}: ${dollars(profit)}`);

    this.write(ROW.left, TOP.head, t('highscore.top'), 'heading', TEXT.dark, 0);
    this.addHead(TOP.head + 2);
    for (let place = 0; place < TOP_GAMES; place++) {
      const y = TOP.first + place * TOP.step;
      const number = `${place + 1}.`;
      if (place > 0) this.addRule(y - TOP.step / 2);
      this.write(ROW.left, y, number, 'strong', TEXT.muted, 0);
      this.addGame(y, COLUMN.day, games[place], number);
    }
  }

  private showRecent(): void {
    this.open('highscore.recent', 'highscore', () => this.showBest());
    this.addHead(RECENT.head);
    this.games.recent.forEach((game, index) => {
      const y = RECENT.first + index * RECENT.step;
      if (index > 0) this.addRule(y - RECENT.step / 2);
      this.addGame(y, ROW.left, game);
    });
  }

  /** Beide Seiten sind gleich groß, und die Knöpfe bleiben an ihrem Platz. */
  private open(title: TextKey, other: TextKey, turn: () => void): void {
    // Beim Öffnen ist noch keine Seite da.
    (this.panel as typeof this.panel | undefined)?.destroy();
    this.lines = [];
    this.panel = new Panel(this.scene, t(title), { first: TITLE_Y, last: CLOSE_Y });
    const turnOver = () => {
      turn();
      this.on.turn();
    };
    this.panel.addButton(CLOSE_Y, 'light', t(other), turnOver, 'left');
    this.panel.addButton(CLOSE_Y, 'light', t('settings.done'), this.on.close, 'right');
  }

  private addHead(y: number): void {
    this.write(COLUMN.minutes, y, t('receipt.minutes'), 'small', TEXT.muted, 1);
    this.write(COLUMN.profit, y, t('receipt.profit'), 'small', TEXT.muted, 1);
    this.write(ROW.right, y, t('highscore.orders'), 'small', TEXT.muted, 1);
  }

  private addRule(y: number): void {
    const width = ROW.right - ROW.left;
    this.panel.own(this.scene.add.rectangle(CENTER, y, width, 1.5, LINE));
  }

  /** Ein Spiel in einer Zeile. Ein freier Platz zeigt einen Strich. */
  private addGame(y: number, left: number, game: FinishedGame | undefined, place = ''): void {
    if (!game) {
      this.write(left, y, '–', 'normal', TEXT.muted, 0);
      this.lines.push(`${place} –`);
      return;
    }
    const [day, minutes] = [formatDay(game.at), String(minutesOf(game) ?? '–')];
    const [profit, sold] = [dollars(profitOf(game)), String(soldIn(game))];
    this.write(left, y, day, 'normal', TEXT.muted, 0);
    this.write(COLUMN.minutes, y, minutes, 'normal', TEXT.muted, 1);
    this.write(COLUMN.profit, y, profit, 'normal', TEXT.muted, 1);
    this.write(ROW.right, y, sold, 'heading', TEXT.dark, 1);
    this.lines.push([place, day, minutes, profit, sold].filter(Boolean).join(' '));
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

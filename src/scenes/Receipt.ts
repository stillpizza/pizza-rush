import type { GameObjects, Scene } from 'phaser';
import { goalsFor, profitOf, soldIn, type DaySummary } from '../core/day';
import type { Point } from '../core/flight';
import type { FinishedGame } from '../core/highscore';
import { MAX_STARS, type Day } from '../core/story';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { dollars, formatDay, t, type TextKey } from '../texts';
import {
  actionAt,
  addText,
  Button,
  onLayer,
  prefersStill,
  RECEIPT,
  TEXT,
  type Own,
  type TextSize,
} from './look';
import { addDim, addPair, HALF } from './Panel';
import type { SwitchTap } from './Taps';

const CENTER = WIDTH / 2;
const DEPTH = 41;
const PAPER = { top: 22, width: 304, tooth: 8 };
const ROW = { left: 66, right: 327 };
/** Rechter Rand der Anzahl vor einem Posten und linker Rand des Textes dahinter. */
const ITEM = { count: 92, name: 99 };
/** Alles Weitere gemessen ab dem oberen Rand des Papiers. */
const DURATION_Y = 88;
const ITEMS = { first: 114, step: 24 };
const INCOME_Y = 227;
/** Der Bon läuft von oben herein, danach landen Sterne und Stempel der Reihe nach darauf. */
const SLIDE_MS = 450;
const LANDING = { first: 480, step: 160, ms: 180, from: 1.7 };
const STAR_KEYS = ['day.star.1', 'day.star.2', 'day.star.3'] as const;

type Act = (tap: SwitchTap) => void;

type Result = DaySummary & { readonly playedMs: number };

/** Ein Kassenbon mit dem Ergebnis, über dem laufenden Bild. */
export class Receipt {
  private readonly lines: string[] = [];
  private readonly buttons: { button: Button; act: Act }[] = [];
  private readonly layer: GameObjects.Layer;
  private readonly slip: GameObjects.Container;
  private readonly onSlip: Own;
  private readonly still = prefersStill();
  /** So viel kommt mit Bewegung dazu: der Bon selbst, danach Sterne und Stempel. */
  landing = 0;

  constructor(
    private readonly scene: Scene,
    private readonly height: number,
    subtitle: string,
    { playedMs, perfect, flawed, burnt, missed, income, tips, spent }: Result,
  ) {
    this.layer = scene.add.layer().setDepth(DEPTH);
    const own = onLayer(this.layer);
    addDim(scene, own);
    this.slip = own(scene.add.container(0, PAPER.top));
    this.onSlip = (child) => {
      this.slip.add(child);
      return child;
    };
    this.addPaper();
    this.addLine(28, t('title'), 'heading');
    this.addLine(51, subtitle, 'small', TEXT.muted);
    this.addDashes(68);
    const minutes = Math.max(1, Math.round(playedMs / 60_000));
    this.addRow(DURATION_Y, 'receipt.duration', `${minutes} ${t('receipt.minutes')}`);
    const items = [
      [perfect, 'receipt.perfect'],
      [flawed, 'receipt.flawed'],
      [burnt, 'receipt.burnt'],
      [missed, 'receipt.missed'],
    ] as const;
    items.forEach(([count, key], index) => {
      const y = ITEMS.first + index * ITEMS.step;
      this.write(ITEM.count, y, String(count), 'strong', TEXT.dark, 1);
      this.write(ITEM.name, y, `×  ${t(key)}`, 'strong', TEXT.dark, 0);
      this.lines.push(`${count} × ${t(key)}`);
    });
    this.addDashes(206);
    this.addRow(INCOME_Y, 'receipt.income', dollars(income));
    this.addRow(INCOME_Y + 24, 'receipt.tips', dollars(tips), true);
    this.addRow(INCOME_Y + 48, 'receipt.spent', dollars(-spent));
    if (this.still) return;
    this.landing++;
    this.slip.setY(-height - PAPER.tooth);
    scene.tweens.add({
      targets: this.slip,
      y: PAPER.top,
      duration: SLIDE_MS,
      ease: 'Quad.easeOut',
    });
  }

  /** Alles, was darauf steht, für Browser-Tests. */
  get text(): string {
    return this.lines.join(' | ').replaceAll('\u00a0', ' ');
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): Act | null {
    return actionAt(this.buttons, point);
  }

  addLine(y: number, text: string, size: TextSize, color = TEXT.dark): void {
    if (!text) return;
    this.write(CENTER, y, text, size, color);
    if (y > 28) this.lines.push(text);
  }

  addRow(y: number, key: TextKey, value: string, detail = false, valueColor?: string): void {
    addPair(this.scene, this.onSlip, { ...ROW, y }, t(key), value, { detail, valueColor });
    this.lines.push(`${t(key)}: ${value}`);
  }

  /** Die Zahl, auf die es ankommt. */
  addResult(y: number, key: TextKey, value: string, color = TEXT.dark): void {
    this.write(ROW.left, y, t(key), 'heading', TEXT.dark, 0);
    this.write(ROW.right, y, value, 'name', color, 1);
    this.lines.push(`${t(key)}: ${value}`);
  }

  addDashes(y: number): void {
    const dashes = this.onSlip(this.scene.add.graphics()).fillStyle(RECEIPT.dash);
    for (let x = ROW.left - 2; x < ROW.right; x += 9) dashes.fillRect(x, y - 0.75, 5, 1.5);
  }

  addStars(y: number, count: number): void {
    for (let index = 0; index < MAX_STARS; index++) {
      const x = CENTER + (index - (MAX_STARS - 1) / 2) * 72;
      this.onSlip(addImage(this.scene, 'star-off', x, y, 0.9));
      if (index < count) this.land(this.onSlip(addImage(this.scene, 'star', x, y, 0.9)));
    }
    this.lines.push(`${count} ★`);
  }

  addStamp(y: number, good: boolean, title: string, below = ''): void {
    const { scene } = this;
    const color = good ? TEXT.good : TEXT.bad;
    const stamp = this.onSlip(scene.add.container(CENTER, y)).setAngle(-3);
    stamp.add([
      scene.add
        .rectangle(0, 0, 246, below ? 56 : 46, RECEIPT.paper)
        .setRounded(10)
        .setStrokeStyle(4, good ? RECEIPT.good : RECEIPT.bad),
      addText(scene, 0, below ? -8 : 0, title, 'heading', color),
    ]);
    if (below) stamp.add(addText(scene, 0, 15, below, 'small', color));
    this.land(stamp);
    this.lines.push(`[${[title, below].filter(Boolean).join(' ')}]`);
  }

  /** Zwei Knöpfe unter dem Papier. Rechts und grün steht, was als Nächstes naheliegt. */
  addButtons(y: number, [other, main]: readonly (readonly [TextKey, Act])[]): void {
    for (const [place, look, item] of [
      ['left', 'light', other],
      ['right', 'green', main],
    ] as const) {
      const [key, act] = item!;
      const button = new Button(this.scene, HALF[place], y, HALF.width);
      button.show(look, t(key));
      this.layer.add(button.root);
      this.buttons.push({ button, act });
    }
  }

  private write(
    x: number,
    y: number,
    text: string,
    size: TextSize,
    color: string,
    origin = 0.5,
  ): void {
    this.onSlip(addText(this.scene, x, y, text, size, color, origin));
  }

  /** Landet wie ein Stempel auf dem Papier, eins nach dem anderen. */
  private land(target: GameObjects.Image | GameObjects.Container): void {
    if (this.still) return;
    const { scale } = target;
    target.setAlpha(0).setScale(scale * LANDING.from);
    this.scene.tweens.add({
      targets: target,
      alpha: 1,
      scale,
      delay: LANDING.first + (this.landing++ - 1) * LANDING.step,
      duration: LANDING.ms,
      ease: 'Quad.easeIn',
    });
  }

  /** Unten gezackt wie abgerissen. */
  private addPaper(): void {
    const { width, tooth } = PAPER;
    const { height } = this;
    const paper = this.onSlip(this.scene.add.graphics());
    const teeth = Math.round(width / tooth);
    for (const { shift, color, alpha } of [
      { shift: 3, color: 0, alpha: 0.3 },
      { shift: 0, color: RECEIPT.paper, alpha: 1 },
    ]) {
      const left = CENTER - width / 2 + shift / 2;
      const right = left + width;
      paper.fillStyle(color, alpha).beginPath().moveTo(left, shift).lineTo(right, shift);
      for (let i = 0; i <= teeth; i++) {
        paper.lineTo(right - (i * width) / teeth, height + shift + (i % 2 ? tooth : 0));
      }
      paper.closePath().fillPath();
    }
  }
}

const colorOf = (profit: number): string => (profit < 0 ? TEXT.bad : TEXT.dark);

/** Der Tagesabschluss in der Story: Summen und Sterne, keine einzelnen Bestellungen. */
export function showDayReceipt(
  scene: Scene,
  day: Day,
  summary: Result,
  stars: number,
  on: { again: Act; leave: Act },
): Receipt {
  const receipt = new Receipt(scene, 530, t(`day.${day.id}`), summary);
  const profit = profitOf(summary);
  receipt.addDashes(296);
  receipt.addResult(331, 'receipt.profit', dollars(profit), colorOf(profit));
  receipt.addDashes(366);
  receipt.addStars(406, stars);
  const goal = goalsFor(day.customers)[stars];
  if (goal !== undefined) {
    const missing = `${t('day.missing')} ${dollars(goal - profit)} ${t(STAR_KEYS[stars]!)}`;
    receipt.addLine(447, missing, 'normal', TEXT.muted);
  }
  const title = stars === 0 ? 'day.failed' : stars === MAX_STARS ? 'day.perfect' : 'day.passed';
  receipt.addStamp(492, stars > 0, t(title));
  const leave = ['day.leave', on.leave] as const;
  const again = ['day.again', on.again] as const;
  receipt.addButtons(608, stars > 0 ? [again, leave] : [leave, again]);
  return receipt;
}

/**
 * Das Ergebnis eines endlosen Spiels.
 *
 * @param best das beste Spiel davor
 */
export function showGameReceipt(
  scene: Scene,
  game: FinishedGame,
  tooManyMissed: boolean,
  best: FinishedGame | undefined,
  on: { again: Act; leave: Act },
): Receipt {
  const receipt = new Receipt(scene, 508, `${t('start.endless')} · ${formatDay(game.at)}`, game);
  const [sold, before, profit] = [soldIn(game), best ? soldIn(best) : 0, profitOf(game)];
  receipt.addRow(299, 'receipt.profit', dollars(profit), false, colorOf(profit));
  receipt.addDashes(320);
  receipt.addResult(355, 'receipt.orders', String(sold));
  receipt.addDashes(390);
  const reason = tooManyMissed
    ? t('receipt.closed.missed').replace('{count}', String(game.missed))
    : t('receipt.closed.broke');
  receipt.addLine(412, reason, 'strong', TEXT.bad);
  if (sold > before) {
    const below = best
      ? t('highscore.before').replace('{count}', String(before))
      : t('highscore.first');
    receipt.addStamp(467, true, t('highscore.new'), below);
  } else if (best) {
    receipt.addLine(454, t('highscore.best').replace('{count}', String(before)), 'strong');
  }
  receipt.addButtons(595, [
    ['over.leave', on.leave],
    ['day.again', on.again],
  ]);
  return receipt;
}

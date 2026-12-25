import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../../../src/core/round';
import { euro } from '../../../src/texts';
import { FONT } from './look';
import { H, R, T, W } from '../theme';


/** Rechter Rand, weil links die Backleisten stehen. */
const PLACE = { right: 380, y: 131, height: 34, padding: 9 };
const CHANGE_Y = 162;
const PAPER = T.color.money;
const ALARM = T.color.alarm;
const CHANGE_MS = 900;

/** Das Konto rechts unter dem Bestellzettel. Darunter steht kurz, was sich geändert hat. */
export class MoneyView {
  /** Betrag, der gerade unter dem Konto steht, für Browser-Tests. */
  change = '';
  /** Ist das Konto gerade rot hervorgehoben? */
  alarmed = false;
  private readonly paper: GameObjects.Rectangle;
  private readonly amount: GameObjects.Text;
  private readonly delta: GameObjects.Text;
  private shown: number;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    const { add } = scene;
    const { right, y, height, padding } = PLACE;
    this.shown = round.money;
    this.paper = add.rectangle(right, y, 0, height, PAPER).setOrigin(1, 0.5).setDepth(7).setStrokeStyle(2, T.color.moneyLine);
    this.amount = add
      .text(right - padding, y, '', { ...FONT, fontSize: '21px', color: T.text.money })
      .setOrigin(1, 0.5)
      .setDepth(7);
    this.delta = add
      .text(right - padding, CHANGE_Y, '', {
        ...FONT,
        fontSize: '21px',
        stroke: T.text.stroke,
        strokeThickness: 6,
      })
      .setOrigin(1, 0.5)
      .setDepth(7);
    this.write();
  }

  update(): void {
    const change = this.round.money - this.shown;
    if (change === 0) return;
    this.shown = this.round.money;
    this.write();
    this.change = euro(change, true);
    this.scene.tweens.killTweensOf(this.delta);
    this.delta
      .setText(this.change)
      .setColor(change > 0 ? T.text.good : T.text.bad)
      .setAlpha(1);
    this.scene.tweens.add({
      targets: this.delta,
      alpha: 0,
      delay: CHANGE_MS,
      duration: 250,
      onComplete: () => (this.change = ''),
    });
  }

  /** Das Geld reicht nicht. */
  alarm(): void {
    this.alarmed = true;
    this.paper.setFillStyle(ALARM);
    this.scene.tweens.killTweensOf(this.paper);
    this.scene.tweens.add({
      targets: this.paper,
      alpha: { from: 1, to: 0.35 },
      duration: 120,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.alarmed = false;
        this.paper.setFillStyle(PAPER).setAlpha(1);
      },
    });
  }

  private write(): void {
    this.amount.setText(euro(this.shown));
    this.paper.setSize(this.amount.width + 2 * PLACE.padding, PLACE.height).setRounded(T.radius).setOrigin(1, 0.5);
  }
}

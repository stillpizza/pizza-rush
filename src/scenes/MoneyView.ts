import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import type { ImageName } from '../images';
import { PIXELS } from '../screen';
import { euro } from '../texts';
import { FONT, TEXT } from './look';

/** Rechter Rand, weil links die Backleisten stehen. */
const PLACE = { right: 380, y: 131, padding: 9 };
const CHANGE_Y = 162;
/** So breit bleiben die runden Ecken, dazwischen wächst das Feld mit dem Betrag. */
const CORNER = 14;
/** Schatten und Luft um das Feld herum, links und rechts zusammen. */
const MARGIN = 4;
const IMAGE_HEIGHT = 40;
const IDLE: ImageName = 'money';
const CHANGE_MS = 900;

/** Das Konto rechts unter dem Bestellzettel. Darunter steht kurz, was sich geändert hat. */
export class MoneyView {
  /** Betrag, der gerade unter dem Konto steht, für Browser-Tests. */
  change = '';
  /** Ist das Konto gerade rot hervorgehoben? */
  alarmed = false;
  private readonly paper: GameObjects.NineSlice;
  private readonly amount: GameObjects.Text;
  private readonly delta: GameObjects.Text;
  private shown: number;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    const { add } = scene;
    const { right, y, padding } = PLACE;
    this.shown = round.money;
    const corner = CORNER * PIXELS;
    this.paper = add
      .nineslice(right + MARGIN / 2, y, IDLE, undefined, 0, IMAGE_HEIGHT * PIXELS, corner, corner)
      .setOrigin(1, 0.5)
      .setScale(1 / PIXELS)
      .setDepth(7);
    this.amount = add
      .text(right - padding, y, '', { ...FONT, fontSize: '21px', color: '#ffe6b0' })
      .setOrigin(1, 0.5)
      .setDepth(7);
    this.delta = add
      .text(right - padding, CHANGE_Y, '', {
        ...FONT,
        fontSize: '21px',
        stroke: TEXT.outline,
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
      .setColor(change > 0 ? TEXT.good : TEXT.bad)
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
    this.paper.setTexture('money-alarm' satisfies ImageName);
    this.scene.tweens.killTweensOf(this.paper);
    this.scene.tweens.add({
      targets: this.paper,
      alpha: { from: 1, to: 0.35 },
      duration: 120,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        this.alarmed = false;
        this.paper.setTexture(IDLE).setAlpha(1);
      },
    });
  }

  private write(): void {
    this.amount.setText(euro(this.shown));
    const width = this.amount.width + 2 * PLACE.padding + MARGIN;
    this.paper.setSize(width * PIXELS, IMAGE_HEIGHT * PIXELS);
  }
}

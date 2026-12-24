import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import { euro } from '../texts';
import { FONT } from './look';

const PLACE = { x: 12, y: 130, height: 34 };
const PAPER = 0x5c150b;
const ALARM = 0xe0202c;
const CHANGE_MS = 900;

/** Das Konto links unter dem Bestellzettel. Daneben steht kurz, was sich geändert hat. */
export class MoneyView {
  /** Betrag, der gerade neben dem Konto steht, für Browser-Tests. */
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
    const { x, y, height } = PLACE;
    this.shown = round.money;
    this.paper = add.rectangle(x, y, 0, height, PAPER).setOrigin(0, 0.5).setDepth(7);
    this.amount = add
      .text(x + 10, y, '', { ...FONT, fontSize: '22px', color: '#ffe9c7' })
      .setOrigin(0, 0.5)
      .setDepth(7);
    this.delta = add
      .text(0, y, '', { ...FONT, fontSize: '22px', stroke: '#5c150b', strokeThickness: 6 })
      .setOrigin(0, 0.5)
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
      .setColor(change > 0 ? '#b9f28a' : '#ff8f7a')
      .setPosition(PLACE.x + this.paper.width + 10, PLACE.y)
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
    this.paper.setSize(this.amount.width + 20, PLACE.height);
  }
}

import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import { addImage, type ImageName } from '../images';
import { dollars } from '../texts';
import { addText, onLayer, TEXT } from './look';

const PLACE = { x: 35, y: 36, width: 52 };
const CHANGE_Y = 69;
const IDLE: ImageName = 'money';
const CHANGE_MS = 900;

/** Das Konto oben links, außer beim Schneiden. Darunter steht kurz, was sich geändert hat. */
export class MoneyView {
  /** Betrag, der gerade unter dem Konto steht, für Browser-Tests. */
  change = '';
  /** Ist das Konto gerade rot hervorgehoben? */
  alarmed = false;
  private readonly layer: GameObjects.Layer;
  private readonly paper: GameObjects.Image;
  private readonly amount: GameObjects.Text;
  private readonly delta: GameObjects.Text;
  private shown: number;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    const { x, y } = PLACE;
    this.shown = round.money;
    this.layer = scene.add.layer().setDepth(12);
    const own = onLayer(this.layer);
    this.paper = own(addImage(scene, IDLE, x, y));
    this.amount = own(addText(scene, x, y, '', 19, TEXT.yellow));
    this.delta = own(addText(scene, x, CHANGE_Y, '', 17, TEXT.goodLight));
    this.write();
  }

  /** Beim Ausprobieren steht hier der Link zurück. */
  hide(): void {
    this.layer.setVisible(false);
  }

  update(): void {
    const change = this.round.money - this.shown;
    if (change === 0) return;
    this.shown = this.round.money;
    this.write();
    this.change = dollars(change, true);
    this.scene.tweens.killTweensOf(this.delta);
    this.delta
      .setText(this.change)
      .setColor(change > 0 ? TEXT.goodLight : TEXT.badLight)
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
    this.amount.setColor(TEXT.light);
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
        this.amount.setColor(TEXT.yellow);
      },
    });
  }

  private write(): void {
    this.amount.setText(dollars(this.shown)).setScale(1);
    this.amount.setScale(Math.min(1, PLACE.width / this.amount.width));
  }
}

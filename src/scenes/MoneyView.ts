import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { dollars } from '../texts';
import { addText, TEXT, type Own } from './look';

/** Zwischen den Kunden links und rechts. Größer würde es die Nummern der hintersten verdecken. */
const PLACE = { x: WIDTH / 2, y: 367, width: 52 };
const CHANGE_Y = 330;
const CHANGE_MS = 900;

/** Das Konto auf einem Tablet am Tresen. Darüber steht beim Kassieren kurz der Betrag. */
export class MoneyView {
  /** Betrag, der gerade über dem Tablet steht, für Browser-Tests. */
  change = '';
  private readonly amount: GameObjects.Text;
  private readonly delta: GameObjects.Text;
  private shown: number;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    own: Own,
  ) {
    const { x, y } = PLACE;
    this.shown = round.money;
    own(addImage(scene, 'tablet', x, y + 3, 0.86).setDepth(24));
    this.amount = own(addText(scene, x, y, '', 'strong', TEXT.yellow).setDepth(25));
    this.delta = own(
      addText(scene, x, CHANGE_Y, '', 'heading', TEXT.goodLight)
        .setStroke(TEXT.outline, 7)
        .setDepth(25),
    );
    this.write();
  }

  /** Was auf dem Tablet steht, für Browser-Tests. */
  get text(): string {
    return this.amount.text;
  }

  update(): void {
    const { round, scene, delta } = this;
    const change = round.money - this.shown;
    if (change === 0) return;
    this.shown = round.money;
    this.write();
    // Was unterwegs ausgegeben wurde, steht bei der Rückkehr einfach im neuen Stand.
    if (round.station !== 'counter') return;
    this.change = dollars(change, true);
    scene.tweens.killTweensOf(delta);
    delta.setText(this.change).setAlpha(1);
    scene.tweens.add({
      targets: delta,
      alpha: 0,
      delay: CHANGE_MS,
      duration: 250,
      onComplete: () => (this.change = ''),
    });
  }

  private write(): void {
    this.amount.setText(dollars(this.shown)).setScale(1);
    this.amount.setScale(Math.min(1, PLACE.width / this.amount.width));
  }
}

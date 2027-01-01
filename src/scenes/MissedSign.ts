import type { GameObjects, Scene } from 'phaser';
import type { Round } from '../core/round';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { addText, SIGN, TEXT, type Own } from './look';

/** Unter der Markise, über den Köpfen. */
const PLACE = { x: WIDTH / 2, y: 121, width: 128, height: 30, corner: 15 };

/** Zeigt ab dem ersten verpassten Kunden, wie nah das Ende des endlosen Spiels ist. */
export class MissedSign {
  private readonly ground: GameObjects.Rectangle;
  private readonly label: GameObjects.Text;

  constructor(scene: Scene, own: Own) {
    const { x, y, width, height, corner } = PLACE;
    this.ground = own(scene.add.rectangle(x, y, width, height, SIGN.ground))
      .setRounded(corner)
      .setDepth(5);
    this.label = own(addText(scene, x, y, '', 'normal', TEXT.light)).setDepth(5);
    this.ground.setVisible(false);
  }

  /** Was dort steht, für Browser-Tests. */
  get text(): string {
    return this.label.text;
  }

  update({ queue: { missed }, maxMissed }: Round): void {
    const shown = missed > 0 && maxMissed < Infinity;
    this.ground.setVisible(shown);
    this.label.setText(
      shown
        ? t('counter.missed').replace('{count}', String(missed)).replace('{max}', String(maxMissed))
        : '',
    );
  }
}

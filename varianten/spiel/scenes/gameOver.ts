import type { Scene } from 'phaser';
import type { Point } from '../../../src/core/flight';
import { t } from '../../../src/texts';
import { FONT, pic } from './look';
import { H, R, T, W } from '../theme';

import { createSoundSwitches } from './soundSwitches';

/**
 * Endbild über dem laufenden Bild. Der Hinweis zum Neustart erscheint erst, wenn er auch wirkt.
 * Liefert die Prüfung der Schalter für Geräusche und Musik.
 */
export function showGameOver(
  scene: Scene,
  sold: number,
  restartAfterMs: number,
): (point: Point) => boolean {
  const x = W / 2;
  const line = (y: number, text: string, size: number, color = T.text.money) =>
    scene.add
      .text(x, y, text, { ...FONT, fontSize: `${size}px`, color })
      .setOrigin(0.5)
      .setDepth(9);

  scene.add.rectangle(x, 422, 390, 844, 0x000000, 0.45).setDepth(8);
  pic(scene, 'panel', x, 400).setDepth(8);
  line(345, t('over.title'), 40);
  line(408, `${t('over.sold')} ${sold}`, 24);
  const hint = line(468, t('over.restart'), 15, T.text.money).setAlpha(0);
  scene.tweens.add({ targets: hint, alpha: 1, delay: restartAfterMs, duration: 200 });
  return createSoundSwitches(scene, x, 555);
}

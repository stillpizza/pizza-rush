import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addImage } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { t } from '../texts';
import { FONT } from './look';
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
  const x = WIDTH / 2;
  const line = (y: number, text: string, size: number, color = '#ffe6b0') =>
    scene.add
      .text(x, y, text, { ...FONT, fontSize: `${size}px`, color })
      .setOrigin(0.5)
      .setDepth(9);

  scene.add.rectangle(x, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.45).setDepth(8);
  addImage(scene, 'panel', x, 400).setDepth(8);
  line(345, t('over.title'), 40);
  line(408, `${t('over.sold')} ${sold}`, 24);
  const hint = line(468, t('over.restart'), 15).setAlpha(0);
  scene.tweens.add({ targets: hint, alpha: 1, delay: restartAfterMs, duration: 200 });
  return createSoundSwitches(scene, x, 555);
}

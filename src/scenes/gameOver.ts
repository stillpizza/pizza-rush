import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addImage } from '../images';
import { HEIGHT, WIDTH } from '../screen';
import { t } from '../texts';
import { addText, TEXT, TITLE_FONT } from './look';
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
  const line = (y: number, text: string, size: number, color: string) =>
    addText(scene, x, y, text, size, color).setDepth(41);

  scene.add.rectangle(x, HEIGHT / 2, WIDTH, HEIGHT, 0x000000, 0.6).setDepth(40);
  addImage(scene, 'panel', x, 270).setDepth(40);
  line(208, t('over.title'), 42, TEXT.dark).setFontFamily(TITLE_FONT.fontFamily);
  line(275, `${t('over.sold')} ${sold}`, 24, TEXT.dark);
  const hint = line(340, t('over.restart'), 15, TEXT.muted).setAlpha(0);
  scene.tweens.add({ targets: hint, alpha: 1, delay: restartAfterMs, duration: 200 });
  return createSoundSwitches(scene, x, 440);
}

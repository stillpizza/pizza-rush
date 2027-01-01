import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { t } from '../texts';
import { addText, prefersStill, SIGN, TEXT } from './look';

/** Zwischen den Pfosten, unter „Pizza Rush“. */
const PLACE = { x: 189, y: 216, width: 196, height: 50, corner: 14 };
const HOLDERS = [130, 248];
/** So weit darf ein Tipp daneben liegen. */
const MARGIN = 4;
/** Einmal hell und dunkel. Nie schneller als einmal je Sekunde, schnelles Blinken kann schaden. */
const PULSE_MS = 1400;
const DARKEST = 0.25;
/** Von außen nach innen: erst der Schein, dann die Röhre und ihr heller Kern. */
const TUBE = [
  { width: 13, color: SIGN.tube, alpha: 0.14 },
  { width: 9, color: SIGN.tube, alpha: 0.22 },
  { width: 5, color: SIGN.tube, alpha: 1 },
  { width: 1.6, color: SIGN.core, alpha: 1 },
];

/** Das Werbeschild mit dem Highscore. Nur sein Neonrand pulsiert, die Schrift bleibt ruhig. */
export class HighscoreSign {
  private readonly light: GameObjects.Graphics;
  private readonly still = prefersStill();

  constructor(scene: Scene, best: number) {
    const { x, y, width, height, corner } = PLACE;
    for (const holder of HOLDERS) scene.add.rectangle(holder, 187, 4, 12, SIGN.holder);
    scene.add.rectangle(x, y, width, height, SIGN.ground).setRounded(corner);
    this.light = scene.add.graphics();
    for (const line of TUBE) {
      this.light
        .lineStyle(line.width, line.color, line.alpha)
        .strokeRoundedRect(
          x - width / 2 + 1,
          y - height / 2 + 1,
          width - 2,
          height - 2,
          corner - 1,
        );
    }
    const name = addText(scene, 0, y, t('highscore'), 'strong', TEXT.light, 0);
    const value = addText(scene, 0, y, String(best), 'heading', TEXT.yellow, 0);
    const gap = 10;
    name.setX(x - (name.width + gap + value.width) / 2);
    value.setX(name.x + name.width + gap);
  }

  update(time: number): void {
    if (this.still) return;
    // Bleibt oben und unten kurz stehen, wie eine träge Röhre.
    const wave = 0.5 + 0.9 * Math.sin((time / PULSE_MS) * 2 * Math.PI);
    this.light.setAlpha(DARKEST + (1 - DARKEST) * Math.min(1, Math.max(0, wave)));
  }

  /** Wie hell der Rand gerade ist, für Browser-Tests. */
  get brightness(): number {
    return this.light.alpha;
  }

  contains({ x, y }: Point): boolean {
    return (
      Math.abs(x - PLACE.x) <= PLACE.width / 2 + MARGIN &&
      Math.abs(y - PLACE.y) <= PLACE.height / 2 + MARGIN
    );
  }
}

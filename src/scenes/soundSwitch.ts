import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { speaker } from '../sound';
import { t } from '../texts';
import { FONT } from './look';

const WIDTH = 200;
const HEIGHT = 52;

/** Schalter für die Geräusche. Liefert eine Prüfung, die bei einem Treffer umschaltet. */
export function createSoundSwitch(scene: Scene, x: number, y: number): (point: Point) => boolean {
  const { add } = scene;
  const paper = add.rectangle(x, y, WIDTH, HEIGHT, 0x5c150b).setDepth(9);
  const label = add
    .text(x, y, '', { ...FONT, fontSize: '18px' })
    .setOrigin(0.5)
    .setDepth(9);
  const show = () => {
    const { enabled } = speaker;
    paper.setStrokeStyle(2, enabled ? 0xffe9c7 : 0xc29a80);
    label.setText(t(enabled ? 'sound.on' : 'sound.off')).setColor(enabled ? '#ffe9c7' : '#c29a80');
    document.documentElement.dataset.sound = enabled ? 'on' : 'off';
  };
  show();
  return (point) => {
    if (Math.abs(point.x - x) > WIDTH / 2 || Math.abs(point.y - y) > HEIGHT / 2) return false;
    speaker.toggle();
    show();
    return true;
  };
}

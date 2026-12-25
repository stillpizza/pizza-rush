import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addImage } from '../images';
import { music } from '../music';
import { speaker } from '../sound';
import { t } from '../texts';
import { FONT, TEXT } from './look';

const WIDTH = 200;
const HEIGHT = 52;
const GAP = 12;

const SWITCHES = [
  { name: 'sound', target: speaker },
  { name: 'music', target: music },
] as const;

type Hit = (point: Point) => boolean;

/**
 * Schalter für Geräusche und Musik untereinander, `y` ist die Mitte des oberen.
 * Liefert eine Prüfung, die bei einem Treffer umschaltet.
 */
export function createSoundSwitches(scene: Scene, x: number, y: number): Hit {
  const hits = SWITCHES.map((item, index) =>
    createSwitch(scene, x, y + index * (HEIGHT + GAP), item),
  );
  return (point) => hits.some((hit) => hit(point));
}

function createSwitch(
  scene: Scene,
  x: number,
  y: number,
  { name, target }: (typeof SWITCHES)[number],
): Hit {
  const { add } = scene;
  const paper = addImage(scene, 'switch-on', x, y).setDepth(9);
  const label = add
    .text(x, y, '', { ...FONT, fontSize: '18px' })
    .setOrigin(0.5)
    .setDepth(9);
  const show = () => {
    const { enabled } = target;
    paper.setTexture(enabled ? 'switch-on' : 'switch-off');
    label.setText(t(`${name}.${enabled ? 'on' : 'off'}`)).setColor(enabled ? TEXT.dark : '#d9b896');
    document.documentElement.dataset[name] = enabled ? 'on' : 'off';
  };
  show();
  return (point) => {
    if (Math.abs(point.x - x) > WIDTH / 2 || Math.abs(point.y - y) > HEIGHT / 2) return false;
    target.toggle();
    show();
    return true;
  };
}

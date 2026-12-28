import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addWideImage } from '../images';
import { music } from '../music';
import { speaker } from '../sound';
import { t } from '../texts';
import { addText, TEXT } from './look';

const WIDTH = 176;
const HEIGHT = 52;
const GAP = 12;
/** Rand und Schatten um den Schalter herum. */
const MARGIN = { width: 8, height: 10, corner: 20 };

const SWITCHES = [
  { name: 'sound', target: speaker },
  { name: 'music', target: music },
] as const;

type Hit = (point: Point) => boolean;

/**
 * Schalter für Geräusche und Musik nebeneinander, `x` und `y` sind die Mitte zwischen beiden.
 * Liefert eine Prüfung, die bei einem Treffer umschaltet.
 */
export function createSoundSwitches(scene: Scene, x: number, y: number): Hit {
  const hits = SWITCHES.map((item, index) =>
    createSwitch(scene, x + (index - 0.5) * (WIDTH + GAP), y, item),
  );
  return (point) => hits.some((hit) => hit(point));
}

function createSwitch(
  scene: Scene,
  x: number,
  y: number,
  { name, target }: (typeof SWITCHES)[number],
): Hit {
  const paper = addWideImage(scene, 'switch-on', {
    x,
    y: y + 1,
    width: WIDTH + MARGIN.width,
    height: HEIGHT + MARGIN.height,
    corner: MARGIN.corner,
  }).setDepth(41);
  const label = addText(scene, x, y, '', 18, TEXT.dark).setDepth(41);
  const show = () => {
    const { enabled } = target;
    paper.setTexture(enabled ? 'switch-on' : 'switch-off');
    label.setText(t(`${name}.${enabled ? 'on' : 'off'}`)).setColor(enabled ? TEXT.dark : '#c3c9ce');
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

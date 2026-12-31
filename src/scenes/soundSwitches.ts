import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addWideImage } from '../images';
import { music } from '../music';
import { speaker } from '../sound';
import { t } from '../texts';
import { addText, TEXT, type onLayer } from './look';

const HEIGHT = 52;
/** Rand und Schatten um den Schalter herum. */
const MARGIN = { width: 8, height: 10, corner: 20 };

const SWITCHES = [
  { name: 'sound', target: speaker },
  { name: 'music', target: music },
] as const;

type Hit = (point: Point) => boolean;

export type SwitchName = 'sound' | 'music' | 'storyHints' | 'endlessHints';
export interface SwitchControl {
  /** Schaltet bei einem Treffer um. */
  readonly hit: Hit;
  /** Zeigt den Stand, wenn er sich anderswo geändert hat. */
  readonly show: () => void;
}

interface Look {
  width: number;
  gap: number;
  size: number;
  own?: ReturnType<typeof onLayer>;
}
const USUAL: Look = { width: 176, gap: 12, size: 18 };

/**
 * Schalter für Geräusche und Musik nebeneinander, `x` und `y` sind die Mitte zwischen beiden.
 * Liefert eine Prüfung, die bei einem Treffer umschaltet.
 */
export function createSoundSwitches(scene: Scene, x: number, y: number, look = USUAL): Hit {
  const hits = SWITCHES.map((item, index) =>
    createSwitch(scene, x + (index - 0.5) * (look.width + look.gap), y, item, look),
  );
  return (point) => hits.some(({ hit }) => hit(point));
}

export function createSwitch(
  scene: Scene,
  x: number,
  y: number,
  { name, target }: { name: SwitchName; target: { readonly enabled: boolean; toggle(): void } },
  { width, size, own }: Look,
): SwitchControl {
  const paper = addWideImage(scene, 'switch-on', {
    x,
    y: y + 1,
    width: width + MARGIN.width,
    height: HEIGHT + MARGIN.height,
    corner: MARGIN.corner,
  }).setDepth(41);
  const label = addText(scene, x, y, '', size, TEXT.dark).setDepth(41);
  own?.(paper);
  own?.(label);
  const show = () => {
    const { enabled } = target;
    paper.setTexture(enabled ? 'switch-on' : 'switch-off');
    label.setText(t(`${name}.${enabled ? 'on' : 'off'}`)).setColor(enabled ? TEXT.dark : '#c3c9ce');
    document.documentElement.dataset[name] = enabled ? 'on' : 'off';
  };
  show();
  const hit = (point: Point) => {
    if (Math.abs(point.x - x) > width / 2 || Math.abs(point.y - y) > HEIGHT / 2) return false;
    target.toggle();
    show();
    return true;
  };
  return { hit, show };
}

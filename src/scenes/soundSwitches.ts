import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { addWideImage } from '../images';
import { music } from '../music';
import { speaker } from '../sound';
import { t } from '../texts';
import { addText, BUTTON, TEXT, type Own } from './look';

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
  own?: Own;
}

/**
 * Schalter für Geräusche und Musik nebeneinander, `x` und `y` sind die Mitte zwischen beiden.
 * Liefert eine Prüfung, die bei einem Treffer umschaltet.
 */
export function createSoundSwitches(scene: Scene, x: number, y: number, look: Look): Hit {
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
  { width, own }: Look,
): SwitchControl {
  const paper = addWideImage(scene, 'button-yellow', {
    x,
    y: y + 1.5,
    width,
    ...BUTTON,
  }).setDepth(41);
  const label = addText(scene, x, y, '', 'strong', TEXT.dark).setDepth(41);
  own?.(paper);
  own?.(label);
  const show = () => {
    const { enabled } = target;
    paper.setTexture(enabled ? 'button-yellow' : 'switch-off');
    label.setText(t(`${name}.${enabled ? 'on' : 'off'}`)).setColor(enabled ? TEXT.dark : TEXT.soft);
    document.documentElement.dataset[name] = enabled ? 'on' : 'off';
  };
  show();
  const hit = (point: Point) => {
    if (Math.abs(point.x - x) > width / 2 || Math.abs(point.y - y) > BUTTON.height / 2)
      return false;
    target.toggle();
    show();
    return true;
  };
  return { hit, show };
}

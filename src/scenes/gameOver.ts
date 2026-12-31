import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { Panel } from './Panel';
import { createSoundSwitches } from './soundSwitches';
import type { SwitchTap } from './Taps';

const BOX = { y: 330, width: 340, height: 366, title: 206, titleSize: 'shout' } as const;
const DIM = 0.6;
const SOLD_Y = 260;
const SWITCHES = { y: 322, width: 146, gap: 10 };
/** Unten steht wie beim Tagesabschluss, was am nächsten liegt. */
const BUTTONS = { leave: 393, again: 462 };

type Act = (tap: SwitchTap) => void;

export interface GameOver {
  /** Schaltet Geräusche oder Musik um, wenn der Punkt einen Schalter trifft. */
  switched(point: Point): boolean;
  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): Act | null;
}

/** Das Endbild im endlosen Spiel, über dem laufenden Bild. */
export function showGameOver(scene: Scene, sold: number, on: { again: Act; leave: Act }): GameOver {
  const panel = new Panel<Act>(scene, t('over.title'), DIM, BOX);
  panel.addText(SOLD_Y, `${t('over.sold')} ${sold}`, 'heading');
  const { y, ...look } = SWITCHES;
  const switched = createSoundSwitches(scene, WIDTH / 2, y, { ...look, own: panel.own });
  panel.addButton(BUTTONS.leave, 'light', t('over.leave'), on.leave);
  panel.addButton(BUTTONS.again, 'green', t('day.again'), on.again);
  return { switched, tapAt: (point) => panel.tapAt(point) };
}

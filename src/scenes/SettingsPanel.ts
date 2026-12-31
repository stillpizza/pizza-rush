import type { Scene } from 'phaser';
import type { Point } from '../core/flight';
import { music } from '../music';
import { tutorials } from '../settings';
import { speaker } from '../sound';
import { resetTutorials } from '../story';
import { t } from '../texts';
import { addText, TEXT, TITLE_FONT } from './look';
import { Panel } from './Panel';
import { Slider } from './Slider';
import { createSwitch, type SwitchControl, type SwitchName } from './soundSwitches';
import { WIDTH } from '../screen';

const DIM = 0.72;
const BOX = { y: 312, width: 350, height: 456, title: 124 };
const LEFT = WIDTH / 2 - 78;
const RIGHT = WIDTH / 2 + 78;
const LOOK = { width: 146, gap: 10, size: 17 };
const SOUND_Y = 184;
const MUSIC_Y = 246;
const TUTORIALS = { heading: 299, switches: 344, reset: 410 };
const DONE_Y = 486;

/** Lautstärke und Tutorials. Jede Änderung gilt sofort. */
export class SettingsPanel {
  private readonly panel: Panel<() => void>;
  private readonly switches: SwitchControl[];
  private readonly volumes: { slider: Slider; target: typeof speaker | typeof music }[];
  /** Welcher Finger welchen Regler zieht. */
  private readonly grips = new Map<number, SettingsPanel['volumes'][number]>();
  private reset = false;

  constructor(scene: Scene, onClose: () => void) {
    this.panel = new Panel(scene, t('settings.title'), DIM, BOX);
    const { panel } = this;
    const { own } = panel;
    const add = (
      name: SwitchName,
      target: { enabled: boolean; toggle(): void },
      x: number,
      y: number,
    ) => createSwitch(scene, x, y, { name, target }, { ...LOOK, own });
    this.switches = [
      add('sound', speaker, LEFT, SOUND_Y),
      add('music', music, LEFT, MUSIC_Y),
      add('storyHints', tutorials.story, LEFT, TUTORIALS.switches),
      add('endlessHints', tutorials.endless, RIGHT, TUTORIALS.switches),
    ];
    this.volumes = [
      { target: speaker, slider: new Slider(scene, own, RIGHT, SOUND_Y, speaker.level) },
      { target: music, slider: new Slider(scene, own, RIGHT, MUSIC_Y, music.level) },
    ];
    own(
      addText(scene, WIDTH / 2, TUTORIALS.heading, t('settings.tutorials'), 20, TEXT.dark),
    ).setFontFamily(TITLE_FONT.fontFamily);
    const button = panel.addButton(TUTORIALS.reset, 'light', t('settings.reset'), () => {
      resetTutorials();
      button.show('off', t('settings.reset.done'));
      this.reset = true;
      this.report();
    });
    panel.addButton(DONE_Y, 'green', t('settings.done'), onClose);
    this.report();
  }

  press(pointer: number, point: Point): void {
    const volume = this.volumes.find(({ slider }) => slider.contains(point));
    if (volume) {
      this.grips.set(pointer, volume);
      this.move(pointer, point);
    } else if (this.switches.some(({ hit }) => hit(point))) this.show();
    else this.panel.tapAt(point)?.();
  }

  move(pointer: number, point: Point): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    grip.target.slide(grip.slider.positionAt(point));
    this.show();
  }

  release(pointer: number): void {
    const grip = this.grips.get(pointer);
    if (!grip) return;
    this.grips.delete(pointer);
    grip.target.settle();
    this.show();
  }

  destroy(): void {
    for (const pointer of [...this.grips.keys()]) this.release(pointer);
    this.panel.destroy();
  }

  private show(): void {
    for (const { slider } of this.volumes) slider.show();
    for (const { show } of this.switches) show();
    this.report();
  }

  /** Für Browser-Tests. */
  private report(): void {
    const percent = ({ position }: { position: number }) => Math.round(position * 100);
    Object.assign(document.documentElement.dataset, {
      volumes: `${percent(speaker.level)} ${percent(music.level)}`,
      reset: String(this.reset),
    });
  }
}

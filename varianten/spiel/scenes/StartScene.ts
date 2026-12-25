import { Scene, Scenes, type GameObjects } from 'phaser';
import { audioOutput } from '../../../src/audioOutput';
import type { Point } from '../../../src/core/flight';
import { music } from '../../../src/music';
import { t } from '../../../src/texts';
import { FONT, pic, sharp } from './look';
import { H, R, T, W } from '../theme';
import { createSoundSwitches } from './soundSwitches';

/** Erlaubt der Browser den Ton doch sofort, soll der Hinweis zum Öffnen nicht erst aufblitzen. */
const OPEN_HINT_DELAY_MS = 300;

/** Browser geben den Ton erst nach einer Berührung frei. Damit Musik zu hören ist, öffnet die erste nur. */
export class StartScene extends Scene {
  private hint!: GameObjects.Text;
  private opened = false;
  private switched: (point: Point) => boolean = () => false;

  constructor() {
    super('start');
  }

  create(): void {
    const [width, height] = [W, H];
    sharp(this);
    pic(this, 'start', W / 2, H / 2);
    this.add
      .text(width / 2, height * 0.42, t('title'), {
        ...FONT,
        ...T.titleFont,
        fontSize: `${T.title.size}px`,
        color: T.title.color,
        stroke: T.title.stroke,
        strokeThickness: T.title.strokeWidth,
        padding: { x: 16, y: 10 },
        shadow: { offsetX: 0, offsetY: T.title.shadowY * FONT.resolution, color: T.title.shadow, blur: 0, stroke: true, fill: true },
      })
      .setOrigin(0.5);
    this.hint = this.add
      .text(width / 2, height * 0.5, t('start.open'), {
        ...FONT,
        fontSize: '20px',
        color: T.hint,
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({ targets: this.hint, alpha: 1, delay: OPEN_HINT_DELAY_MS, duration: 200 });
    this.add
      .text(width / 2, height - 28, `${t('start.version')} ${__VERSION__}`, {
        ...FONT,
        fontSize: '15px',
        color: T.version,
      })
      .setOrigin(0.5);

    const listeners = new AbortController();
    const { signal } = listeners;
    const start = () => (this.opened ? this.scene.start('play') : this.open());
    window.addEventListener(
      'pointerdown',
      ({ pageX, pageY }) => {
        const point = { x: this.scale.transformX(pageX) / R, y: this.scale.transformY(pageY) / R };
        if (!this.switched(point)) start();
      },
      { signal },
    );
    window.addEventListener(
      'keydown',
      (event) => event.code === 'Space' && !event.repeat && start(),
      { signal },
    );
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());

    // Browser-Tests lesen hier ab, welche Szene läuft, weil der Canvas selbst keine Struktur hat.
    document.documentElement.dataset.scene = 'closed';
    document.documentElement.dataset.version = __VERSION__;

    // Der Kontext wartet noch, deshalb setzt die Musik mit der ersten Berührung ein.
    music.start();
    if (!audioOutput.blocked || !music.enabled) this.open();
  }

  override update(): void {
    if (!this.opened && !audioOutput.blocked) this.open();
  }

  private open(): void {
    const [width, height] = [W, H];
    this.opened = true;
    this.tweens.killTweensOf(this.hint);
    this.hint.setText(t('start.hint')).setAlpha(1);
    this.switched = createSoundSwitches(this, width / 2, height * 0.64);
    document.documentElement.dataset.scene = 'start';
  }
}

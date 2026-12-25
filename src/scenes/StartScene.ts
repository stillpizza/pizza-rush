import { Scene, Scenes, type GameObjects } from 'phaser';
import { audioOutput } from '../audioOutput';
import type { Point } from '../core/flight';
import { addImage, loadImages } from '../images';
import { music } from '../music';
import { HEIGHT, toField, useSharpCamera, WIDTH } from '../screen';
import { t } from '../texts';
import { FONT, loadFonts, TEXT, TITLE_FONT } from './look';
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

  preload(): void {
    loadImages(this);
    loadFonts(this);
  }

  create(): void {
    useSharpCamera(this.cameras.main);
    addImage(this, 'start', WIDTH / 2, HEIGHT / 2);
    this.add
      .text(WIDTH / 2, HEIGHT * 0.42, t('title'), {
        ...TITLE_FONT,
        fontSize: '66px',
        color: TEXT.light,
        stroke: '#9c2a14',
        strokeThickness: 10,
        padding: { x: 16, y: 10 },
        shadow: {
          offsetY: 4 * TITLE_FONT.resolution,
          color: TEXT.outline,
          stroke: true,
          fill: true,
        },
      })
      .setOrigin(0.5);
    this.hint = this.add
      .text(WIDTH / 2, HEIGHT * 0.5, t('start.open'), {
        ...FONT,
        fontSize: '20px',
        color: '#ffe0a8',
      })
      .setOrigin(0.5)
      .setAlpha(0);
    this.tweens.add({ targets: this.hint, alpha: 1, delay: OPEN_HINT_DELAY_MS, duration: 200 });
    this.add
      .text(WIDTH / 2, HEIGHT - 28, `${t('start.version')} ${__VERSION__}`, {
        ...FONT,
        fontSize: '15px',
        color: TEXT.dark,
      })
      .setOrigin(0.5);

    const listeners = new AbortController();
    const { signal } = listeners;
    const start = () => (this.opened ? this.scene.start('play') : this.open());
    window.addEventListener(
      'pointerdown',
      (event) => {
        if (!this.switched(toField(this.scale, event))) start();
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
    this.opened = true;
    this.tweens.killTweensOf(this.hint);
    this.hint.setText(t('start.hint')).setAlpha(1);
    this.switched = createSoundSwitches(this, WIDTH / 2, HEIGHT * 0.64);
    document.documentElement.dataset.scene = 'start';
  }
}

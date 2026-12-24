import { Scene, Scenes } from 'phaser';
import { t } from '../texts';
import { createSoundSwitches } from './soundSwitches';

export class StartScene extends Scene {
  constructor() {
    super('start');
  }

  create(): void {
    const { width, height } = this.scale;
    this.add
      .text(width / 2, height * 0.42, t('title'), {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '52px',
        fontStyle: 'bold',
        color: '#ffe9c7',
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height * 0.5, t('start.hint'), {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#ffcf8a',
      })
      .setOrigin(0.5);
    this.add
      .text(width / 2, height - 28, `${t('start.version')} ${__VERSION__}`, {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '15px',
        color: '#ffcf8a',
      })
      .setOrigin(0.5);

    const switched = createSoundSwitches(this, width / 2, height * 0.64);

    const listeners = new AbortController();
    const { signal } = listeners;
    const start = () => this.scene.start('play');
    window.addEventListener(
      'pointerdown',
      ({ pageX, pageY }) => {
        const point = { x: this.scale.transformX(pageX), y: this.scale.transformY(pageY) };
        if (!switched(point)) start();
      },
      { signal },
    );
    window.addEventListener('keydown', (event) => event.code === 'Space' && start(), { signal });
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());

    // Browser-Tests lesen hier ab, welche Szene läuft, weil der Canvas selbst keine Struktur hat.
    document.documentElement.dataset.scene = 'start';
    document.documentElement.dataset.version = __VERSION__;
  }
}

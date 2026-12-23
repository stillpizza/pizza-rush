import { Scene } from 'phaser';
import { t } from '../texts';

export class StartScene extends Scene {
  constructor() {
    super('start');
  }

  create(): void {
    if (this.scale) throw new Error('Absichtlicher Fehler');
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
      .text(width / 2, height * 0.5, t('start.soon'), {
        fontFamily: 'system-ui, sans-serif',
        fontSize: '20px',
        color: '#ffcf8a',
      })
      .setOrigin(0.5);
    // Browser-Tests lesen hier ab, welche Szene läuft, weil der Canvas selbst keine Struktur hat.
    document.documentElement.dataset.scene = 'start';
  }
}

import { AUTO, Game, Scale } from 'phaser';
import { speaker } from './sound';
import { PlayScene } from './scenes/PlayScene';
import { StartScene } from './scenes/StartScene';

speaker.init();
new Game({
  type: AUTO,
  parent: 'game',
  backgroundColor: '#7a1f12',
  banner: false,
  // Den Ton steuert src/sound.ts selbst.
  audio: { noAudio: true },
  // Phasers Glättung würde das Spiel unter 60 Bildern pro Sekunde verlangsamen, etwa im Stromsparmodus.
  fps: { smoothStep: false },
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: 390, height: 844 },
  scene: [StartScene, PlayScene],
});

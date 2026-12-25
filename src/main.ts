import { AUTO, Game, Scale } from 'phaser';
import { audioOutput } from './audioOutput';
import { music } from './music';
import { speaker } from './sound';
import { PlayScene } from './scenes/PlayScene';
import { StartScene } from './scenes/StartScene';

audioOutput.init(
  (context) => speaker.attach(context),
  (context) => music.attach(context),
);
new Game({
  type: AUTO,
  parent: 'game',
  backgroundColor: '#7a1f12',
  banner: false,
  // Den Ton steuert src/audioOutput.ts selbst.
  audio: { noAudio: true },
  // Phasers Glättung würde das Spiel unter 60 Bildern pro Sekunde verlangsamen, etwa im Stromsparmodus.
  fps: { smoothStep: false },
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: 390, height: 844 },
  scene: [StartScene, PlayScene],
});

import { AUTO, Game, Scale } from 'phaser';
import { audioOutput } from './audioOutput';
import { music } from './music';
import { watchVersion } from './newVersion';
import { HEIGHT, PIXELS, WIDTH } from './screen';
import { speaker } from './sound';
import { MapScene } from './scenes/MapScene';
import { PlayScene } from './scenes/PlayScene';
import { StartScene } from './scenes/StartScene';

audioOutput.init(
  (context) => speaker.attach(context),
  (context) => music.attach(context),
);
watchVersion();
new Game({
  type: AUTO,
  parent: 'game',
  backgroundColor: '#141519',
  banner: false,
  // Den Ton steuert src/audioOutput.ts selbst.
  audio: { noAudio: true },
  // Phasers Glättung würde das Spiel unter 60 Bildern pro Sekunde verlangsamen, etwa im Stromsparmodus.
  fps: { smoothStep: false },
  // Eine Textur je Zeichenbefehl und keine Kantenglättung der Grafikkarte: Die Bilder bringen weiche
  // Kanten schon mit, und ohne Grafikkarte zeichnet das Spiel so mehr als doppelt so schnell.
  render: { maxTextures: 1, antialiasGL: false },
  scale: {
    mode: Scale.FIT,
    autoCenter: Scale.CENTER_BOTH,
    width: Math.round(WIDTH * PIXELS),
    height: Math.round(HEIGHT * PIXELS),
  },
  scene: [StartScene, MapScene, PlayScene],
});

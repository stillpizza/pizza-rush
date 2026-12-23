import { AUTO, Game, Scale } from 'phaser';
import { PlayScene } from './scenes/PlayScene';
import { StartScene } from './scenes/StartScene';

new Game({
  type: AUTO,
  parent: 'game',
  backgroundColor: '#7a1f12',
  banner: false,
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: 390, height: 844 },
  scene: [StartScene, PlayScene],
});

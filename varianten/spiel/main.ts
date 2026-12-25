import { AUTO, Game, Scale } from 'phaser';
import { audioOutput } from '../../src/audioOutput';
import { music } from '../../src/music';
import { speaker } from '../../src/sound';
import { PlayScene } from './scenes/PlayScene';
import { StartScene } from './scenes/StartScene';
import { H, R, T, W } from './theme';

/** Bilder in genau der Auflösung des Bildschirms zeichnen, damit nichts verschwimmt. */
async function draw([w, h, viewBox, svg]: (typeof T)['art'][string]) {
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(w * R); canvas.height = Math.round(h * R);
  const image = new Image();
  image.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}" viewBox="${viewBox}" preserveAspectRatio="none">${svg}</svg>`);
  await image.decode();
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

document.documentElement.style.background = document.body.style.background = T.page;
await Promise.all(T.fonts.map(async ([family, url]) => document.fonts.add(await new FontFace(family, `url(${url})`).load())));
const pictures = await Promise.all(Object.entries(T.art).map(async ([key, art]) => [key, await draw(art)] as const));

audioOutput.init((context) => speaker.attach(context), (context) => music.attach(context));
new Game({
  type: AUTO, parent: 'game', backgroundColor: T.page, banner: false,
  audio: { noAudio: true }, fps: { smoothStep: false },
  scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_BOTH, width: Math.round(W * R), height: Math.round(H * R) },
  callbacks: { preBoot: () => {}, postBoot: () => {} },
  scene: [class extends StartScene {
    preload() { for (const [key, canvas] of pictures) if (!this.textures.exists(key)) this.textures.addCanvas(key, canvas); }
  }, PlayScene],
});

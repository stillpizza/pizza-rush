import type { GameObjects, Scene } from 'phaser';
import type { Mood } from '../core/customers';
import type { Ingredient } from '../core/ingredients';
import type { WishStage } from '../core/order';
import { paintSmall, type PaintedName } from '../pizza/small';
import { PIXELS } from '../screen';

export type ImageName =
  | PaintedName
  | Ingredient
  | 'mold'
  | `badge${'' | '-go' | '-late' | '-orders' | '-pickups'}`
  | `bowl${'' | '-small' | '-garnish'}`
  | `button-${'yellow' | 'green' | 'red' | 'light' | 'off'}`
  | `card-${'order' | 'pickup' | 'empty'}`
  | `customer-${number}`
  | `done${'' | '-go' | '-late'}`
  | 'dough-0'
  | `entry-${'open' | 'done' | 'mistake'}`
  | `entry-wide-${'open' | 'done'}`
  | `face-${Mood}`
  | `gauge-${WishStage}${'' | '-lit'}`
  | `icon-${'counter' | 'oven'}`
  | `money${'' | '-alarm'}`
  | `mood-${Mood}`
  | `need-${'open' | 'done'}`
  | `number-${number}`
  | `pack${'' | '-off'}`
  | `sign${'' | '-cut' | '-full'}`
  | `station-${'on' | 'off' | 'late'}`
  | `switch-${'on' | 'off'}`
  | `ticket${'' | '-cut' | '-open' | '-short' | '-wide'}`
  | `wish-${WishStage}`
  | 'bar'
  | 'bowls'
  | 'carton'
  | 'counter'
  | 'finish'
  | 'fire'
  | 'gauge-late'
  | `glow${'' | '-late'}`
  | 'header'
  | 'ladle'
  | 'nav'
  | 'needle'
  | 'oven'
  | 'panel'
  | 'smoke'
  | 'splash'
  | 'start'
  | 'street'
  | 'wall'
  | 'wheel'
  | 'worktop'
  | 'bench'
  | 'mat'
  | 'seam'
  | 'doughbox'
  | 'pot';

// Als Dateien statt eingebettet: Phaser lädt keine SVG aus Daten-Adressen.
const URLS = import.meta.glob<string>('./*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

/** Zeichnet die SVG gleich in der Auflösung des Bildschirms, damit nichts verschwimmt. */
export function loadImages(scene: Scene): void {
  for (const [path, url] of Object.entries(URLS)) {
    scene.load.svg(path.slice('./'.length, -'.svg'.length), url, { scale: PIXELS });
  }
}

/** Malt die Bilder von Pizza und geschnittenen Zutaten, eins je Schritt und nur einmal für alle Szenen. */
export function* paintImages(scene: Scene): Generator<void> {
  for (const [name, picture] of paintSmall(PIXELS)) {
    scene.textures.addCanvas(name, picture);
    yield;
  }
}

/** Ein Bild in seiner Größe aus der Datei, auf Wunsch verkleinert. */
export function addImage(
  scene: Scene,
  name: ImageName,
  x: number,
  y: number,
  scale = 1,
): GameObjects.Image {
  return scene.add.image(x, y, name).setScale(scale / PIXELS);
}

/** Ein Bild, das in der Breite wächst. Die Ecken behalten ihre Form. */
export function addWideImage(
  scene: Scene,
  name: ImageName,
  { x, y, width, height, corner }: Record<'x' | 'y' | 'width' | 'height' | 'corner', number>,
): GameObjects.NineSlice {
  const edge = corner * PIXELS;
  return scene.add
    .nineslice(x, y, name, undefined, width * PIXELS, height * PIXELS, edge, edge)
    .setScale(1 / PIXELS);
}

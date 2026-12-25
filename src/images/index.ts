import type { GameObjects, Scene } from 'phaser';
import type { Ingredient } from '../core/ingredients';
import type { Stage } from '../core/oven';
import { PIXELS } from '../screen';

export type ImageName =
  | Ingredient
  | 'mold'
  | `badge-${Stage}`
  | `dough-${number}`
  | `pizza-${Stage}`
  | `entry-${'open' | 'done' | 'mistake'}`
  | `switch-${'on' | 'off'}`
  | 'arrow'
  | 'background'
  | 'bar'
  | 'bar-lit'
  | 'counter'
  | 'header'
  | 'ladle'
  | 'money'
  | 'money-alarm'
  | 'panel'
  | 'shovel'
  | 'shovel-place'
  | 'slip'
  | 'splash'
  | 'start'
  | 'wish';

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

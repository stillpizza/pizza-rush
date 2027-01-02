import type { GameObjects, Scene } from 'phaser';
import type { Mood } from '../core/customers';
import type { Ingredient, Seasoning } from '../core/ingredients';
import type { WishStage } from '../core/order';
import { finish } from '../pizza/relief';
import { smallPictures, type PaintedName } from '../pizza/small';
import { PIXELS } from '../screen';

export type ImageName =
  | PaintedName
  | Ingredient
  | Seasoning
  | 'mold'
  | `guest-${'hurried' | 'critic'}`
  | `badge${'' | '-go' | '-late' | '-orders' | '-orders-full' | '-pickups'}`
  | `bowl${'' | '-garnish'}`
  | `button-${'yellow' | 'green' | 'red' | 'light' | 'off'}`
  | `card-${'order' | 'pickup' | 'empty'}`
  | `customer-${number}`
  | `entry-${'open' | 'done' | 'mistake'}`
  | `entry-wide-${'open' | 'done'}`
  | `face-${Mood}`
  | `gauge-${WishStage | 'any'}${'' | '-lit' | '-burnt'}`
  | `icon-${'counter' | 'oven'}`
  | `mood-${Mood}`
  | `need-${'open' | 'done'}`
  | `number-${number}`
  | `pack${'' | '-off' | '-collect'}`
  | `sign${'' | '-cut'}`
  | `station-${'on' | 'off' | 'late'}`
  | 'switch-off'
  | `ticket${'' | '-cut' | '-open' | '-short' | '-wide'}`
  | `wish-${WishStage}`
  | `taxi${'' | '-left'}`
  | 'bar'
  | 'bench'
  | 'bus'
  | 'car'
  | 'carton'
  | 'cloud'
  | 'counter'
  | `day-${'done' | 'next' | 'off' | 'glow' | 'stars'}`
  | 'done-go'
  | 'dough-0'
  | 'dough-box'
  | 'finish'
  | 'fire'
  | 'gauge-late'
  | 'gear'
  | `glow${'' | '-late'}`
  | 'hand'
  | 'header'
  | 'ladle'
  | 'ledge'
  | 'map'
  | 'mat'
  | 'nav'
  | 'needle'
  | 'oven'
  | 'panel'
  | 'pause'
  | 'plate'
  | 'pot'
  | 'seam'
  | `slider-knob${'' | '-off'}`
  | 'smoke'
  | 'splash'
  | 'stand'
  | `star${'' | '-off'}`
  | 'steam'
  | `street${'' | '-sky' | '-front' | '-signs'}`
  | 'start-front'
  | 'skyline'
  | 'tablet'
  | 'truck'
  | `walker-${number | 'dog'}-${number}`
  | 'wall'
  | 'wheel'
  | `bench-${string}`
  | `flour-${string}`
  | `dough-${number}`
  | `teig-${string}`
  | `mehl-${number}`;

// Als Dateien statt eingebettet: Phaser lädt keine SVG aus Daten-Adressen.
const URLS = import.meta.glob<string>('./*.svg', {
  eager: true,
  query: '?url&no-inline',
  import: 'default',
});

/** Was der Startbildschirm mit allem braucht, was sich dort öffnet. */
const AT_START =
  /^(street|street-sky|skyline|start-front|steam|cloud|bus|car|taxi|taxi-left|walker-.+|gear|panel|bar|button-.+|switch-off|slider-knob|slider-knob-off)$/;

/**
 * Lädt zuerst nur die Bilder für den Startbildschirm, danach alle übrigen. Zeichnet die SVG gleich in
 * der Auflösung des Bildschirms, damit nichts verschwimmt.
 */
export function loadImages(scene: Scene, part: 'start' | 'rest'): void {
  for (const [path, url] of Object.entries(URLS)) {
    const name = path.slice('./'.length, -'.svg'.length);
    if (AT_START.test(name) === (part === 'start')) scene.load.svg(name, url, { scale: PIXELS });
  }
}

/**
 * Macht ein gemaltes Bild zur Textur. Phasers `addCanvas` würde es dafür ganz aus der Grafikkarte
 * zurücklesen, damit man einzelne Bildpunkte ändern kann. Das hielt das Spiel jedes Mal kurz an.
 */
export function addTexture(scene: Scene, key: string, canvas: HTMLCanvasElement): void {
  const { width, height } = canvas;
  scene.textures.create(key, canvas, width, height)?.add('__BASE', 0, 0, 0, width, height);
}

/** Bilder von Pizza und geschnittenen Zutaten, die noch nicht gemalt sind. Sie gelten für alle Szenen. */
const unpainted = smallPictures(PIXELS);

/** Malt diese Bilder nebenher, so lange die Zeit reicht. Liefert, ob alle fertig sind. */
export function paintAhead(scene: Scene, ms: number): boolean {
  const end = performance.now() + ms;
  for (const [name, steps] of unpainted) {
    let step = steps.next();
    while (!step.done && performance.now() < end) step = steps.next();
    if (!step.done) return false;
    unpainted.delete(name);
    addTexture(scene, name, step.value);
    if (performance.now() >= end) break;
  }
  return unpainted.size === 0;
}

/** Was gleich zu sehen sein soll, kann nicht länger warten. */
function paintNow(scene: Scene, name: ImageName): void {
  const steps = unpainted.get(name as PaintedName);
  if (!steps) return;
  unpainted.delete(name as PaintedName);
  addTexture(scene, name, finish(steps));
}

/** Ein Bild in seiner Größe aus der Datei, auf Wunsch verkleinert. */
export function addImage(
  scene: Scene,
  name: ImageName,
  x: number,
  y: number,
  scale = 1,
): GameObjects.Image {
  paintNow(scene, name);
  return scene.add.image(x, y, name).setScale(scale / PIXELS);
}

/** Zeigt stattdessen dieses Bild, auch wenn es noch nicht gemalt ist. */
export function swapImage(image: GameObjects.Image, name: PaintedName): GameObjects.Image {
  paintNow(image.scene, name);
  return image.setTexture(name);
}

/** Ein Bild, das in der Breite wächst, auf Wunsch auch in der Höhe. Die Ecken behalten ihre Form. */
export function addWideImage(
  scene: Scene,
  name: ImageName,
  { x, y, width, height, corner }: Record<'x' | 'y' | 'width' | 'height' | 'corner', number>,
  tall = false,
): GameObjects.NineSlice {
  const edge = corner * PIXELS;
  const row = tall ? edge : undefined;
  return scene.add
    .nineslice(x, y, name, undefined, width * PIXELS, height * PIXELS, edge, edge, row, row)
    .setScale(1 / PIXELS);
}

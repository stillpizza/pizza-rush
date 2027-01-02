import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { Piece } from '../core/spread';
import { addImage, addTexture, paintAhead, type ImageName } from '../images';
import { release, scaleOf, SHADOW, view, type Angle, type Picture } from '../pizza/canvas';
import { sideColor, type Recipe } from '../pizza/paint';
import { keyOf, Painter, type Urgency } from '../pizza/painter';
import type { Rgb } from '../pizza/relief';
import { PIXELS } from '../screen';

/** Malt für alle Stationen, damit eine Pizza überall gleich aussieht und nur einmal gemalt wird. */
export const painter = new Painter(PIXELS);

/** Diese beiden braucht jede Pizza, deshalb liegen sie immer bereit. */
export const DOUGH: Recipe = { stage: 'raw', sauced: false, toppings: [] };
export const SAUCED: Recipe = { stage: 'raw', sauced: true, toppings: [] };

/** Malt vor dem Spiel nebenher, was es braucht, so lange die Zeit je Bild reicht. */
export function prepareGame(scene: Scene, ms: number): void {
  if (!paintAhead(scene, ms)) return;
  for (const recipe of [DOUGH, SAUCED]) painter.want(recipe, 'now');
  painter.advance();
}

/** Bis neue Stücke auf ihrem Platz liegen. Jedes startet etwas nach dem vorigen. */
const FALL_MS = 170;
const FALL_STEP_MS = 10;
/** Viele kleine Stücke folgen schneller aufeinander, das letzte startet spätestens dann. */
const LAST_FALL_MS = 180;

/** Ein einzelnes Bild auf dem Weg zu seinem Platz. */
export type Loose = Omit<Piece, 'kind' | 'shape'> & { readonly image: ImageName };

interface Waiting {
  readonly parts: readonly GameObjects.GameObject[];
  /** Zeigt ein Bild mit diesem Rezept die Teile schon selbst? */
  readonly included: (recipe: Recipe) => boolean;
}

let pictures = 0;

/** Zeigt das Bild und gibt seine Textur wieder frei, wenn es verschwindet. */
function addPicture(scene: Scene, picture: Picture, angle: Angle, side: Rgb): GameObjects.Image {
  const canvas = view(picture, angle, side, PIXELS);
  const key = `picture-${pictures++}`;
  addTexture(scene, key, canvas);
  const middle = (SHADOW + (angle.width * angle.squash) / 2) * PIXELS;
  return scene.add
    .image(0, 0, key)
    .setScale(1 / PIXELS)
    .setOrigin(0.5, middle / canvas.height)
    .once('destroy', () => {
      scene.textures.remove(key);
      release(canvas);
    });
}

/**
 * Eine Pizza im Spiel. Ein neues Bild blendet weich ein, sobald es gemalt ist. Bis dahin liegt lose oben
 * auf, was gerade dazukam.
 */
export class PizzaPicture {
  /** Der Nullpunkt ist die Mitte der Pizza. */
  readonly root: GameObjects.Container;
  /** Rezept des Bilds, das zu sehen ist, für Browser-Tests. */
  key = '';
  private readonly paper: GameObjects.Container;
  /** Hier gelten die Maße der Verteilung, gesehen aus demselben Winkel. */
  private readonly loose: GameObjects.Container;
  private waiting: Waiting[] = [];

  constructor(
    private readonly scene: Scene,
    private readonly angle: Angle,
  ) {
    const scale = scaleOf(angle);
    this.paper = scene.add.container(0, 0);
    this.loose = scene.add.container(0, 0).setScale(scale, scale * angle.squash);
    this.root = scene.add.container(0, 0, [this.paper, this.loose]);
  }

  get empty(): boolean {
    return this.key === '';
  }

  /** Jedes Bild des Spiels aufrufen, auch wenn sich nichts geändert hat. */
  show(recipe: Recipe, urgency: Urgency, fadeMs: number): void {
    const { scene, paper } = this;
    const picture = painter.want(recipe, urgency);
    const key = keyOf(recipe);
    if (!picture || key === this.key) return;
    const first = this.empty;
    this.key = key;
    const before = [...paper.list];
    const image = addPicture(scene, picture, this.angle, sideColor(recipe.stage));
    paper.add(image);
    const settle = () => {
      for (const old of before) old.destroy();
      this.settle(recipe);
    };
    if (first) settle();
    else {
      scene.tweens.add({
        targets: image,
        alpha: { from: 0, to: 1 },
        duration: fadeMs,
        onComplete: settle,
      });
    }
  }

  /** Legt etwas lose auf, bis ein Bild es enthält. */
  add(parts: readonly GameObjects.GameObject[], included: Waiting['included']): void {
    this.loose.add([...parts]);
    this.waiting.push({ parts, included });
  }

  /** Lässt Stücke von `from` auf ihre Plätze fallen, beides im Spielfeld gemessen. */
  scatter(
    pieces: readonly Loose[],
    from: Point,
    included: Waiting['included'],
    onLand?: () => void,
  ): void {
    const { scene, loose, root } = this;
    const start = {
      x: (from.x - root.x) / (loose.scaleX * root.scaleX),
      y: (from.y - root.y) / (loose.scaleY * root.scaleY),
    };
    const step = Math.min(FALL_STEP_MS, LAST_FALL_MS / pieces.length);
    const parts = pieces.map(({ image, x, y, turn, size }, i) => {
      const part = addImage(scene, image, start.x, start.y, size).setRotation(turn);
      scene.tweens.add({
        targets: part,
        x,
        y,
        scale: { from: (size * 0.8) / PIXELS, to: size / PIXELS },
        delay: i * step,
        duration: FALL_MS,
        ease: 'Quad.easeOut',
        onComplete: () => i === pieces.length - 1 && onLand?.(),
      });
      return part;
    });
    this.add(parts, included);
  }

  private settle(recipe: Recipe): void {
    this.waiting = this.waiting.filter(({ parts, included }) => {
      if (!included(recipe)) return true;
      for (const part of parts) part.destroy();
      return false;
    });
  }
}

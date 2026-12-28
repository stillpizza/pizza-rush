import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { isSprig, type Garnish } from '../core/ingredients';
import type { Piece } from '../core/spread';
import type { Crumb, Stroke } from '../core/strew';
import { addImage } from '../images';
import { createCanvas, release } from '../pizza/canvas';
import { FIELD } from '../pizza/relief';
import { crumbColor, drawCrumb, drawGlint, drawOil, OPACITY } from '../pizza/season';
import { PIXELS } from '../screen';
import type { PizzaPicture } from './PizzaPicture';

/** Bildpunkte je Punkt. Mehr sieht man für diese kurze Zeit nicht. */
const SHARP = 2;
const SIDE = FIELD * SHARP;
const FALL_MS = { piece: 210, crumb: 110 };

let textures = 0;

/** Was ein Zug gerade auf die Pizza bringt, bis ihr gemaltes Bild es enthält. */
export class Fresh {
  private readonly root: GameObjects.Container;
  /** Öl scheint durch, Krümel nicht. */
  private readonly oil: CanvasRenderingContext2D;
  private readonly crumbs: CanvasRenderingContext2D;
  private readonly picture: { pen: CanvasRenderingContext2D; refresh: () => void };
  private readonly shown = { oil: 0, crumbs: 0, pieces: 0 };
  private changed = false;

  constructor(
    private readonly scene: Scene,
    pizza: PizzaPicture,
    private readonly stroke: Stroke,
  ) {
    const layer = () => {
      const [, pen] = createCanvas(SIDE);
      pen.scale(SHARP, SHARP);
      pen.translate(FIELD / 2, FIELD / 2);
      return pen;
    };
    this.oil = layer();
    this.crumbs = layer();
    const key = `fresh-${textures++}`;
    const texture = scene.textures.createCanvas(key, SIDE, SIDE)!;
    this.picture = { pen: texture.context, refresh: () => texture.refresh() };
    this.root = scene.add.container(0, 0, [scene.add.image(0, 0, key).setScale(1 / SHARP)]);
    this.root.once('destroy', () => {
      scene.textures.remove(key);
      release(this.oil.canvas, this.crumbs.canvas);
    });
    pizza.add([this.root], ({ strewn = [] }) => strewn.includes(stroke));
  }

  /** Bringt alles Neue auf die Pizza. Krümel und Blätter fallen aus der Hand, Öl fließt sofort. */
  add(hand: Point): void {
    const { stroke, shown } = this;
    const { kind } = stroke;
    for (; shown.pieces < stroke.pieces.length; shown.pieces++) {
      this.dropPiece(stroke.pieces[shown.pieces]!, hand);
    }
    for (; shown.oil < stroke.oil.length; shown.oil++) {
      const oil = stroke.oil[shown.oil]!;
      drawOil(this.oil, kind, oil);
      drawGlint(this.oil, oil);
      this.changed = true;
    }
    for (; shown.crumbs < stroke.crumbs.length; shown.crumbs++) {
      const crumb = stroke.crumbs[shown.crumbs]!;
      // Stückchen im Öl fließen mit.
      if (stroke.oil.length) this.settle(kind, crumb);
      else this.dropCrumb(kind, crumb, hand);
    }
  }

  /** Das gemalte Bild der Pizza zeigt den Zug, oder sie ist weg. */
  get done(): boolean {
    return !this.root.active;
  }

  /** Alles liegt. Wer nur am Rand vorbeifuhr, hat nichts hinterlassen, worauf man warten müsste. */
  land(): void {
    this.stroke.landed = true;
    if (!this.stroke.visible) this.root.destroy();
  }

  /** Einmal je Bild des Spiels, egal wie viel dazukam. */
  update(): void {
    if (!this.changed || this.done) return;
    this.changed = false;
    const { pen, refresh } = this.picture;
    pen.clearRect(0, 0, SIDE, SIDE);
    // Ohne den Glanz der gemalten Pizza wirkt es sonst zu blass.
    pen.globalAlpha = (1 + OPACITY) / 2;
    pen.drawImage(this.oil.canvas, 0, 0);
    pen.globalAlpha = 1;
    pen.drawImage(this.crumbs.canvas, 0, 0);
    refresh();
  }

  private dropPiece({ kind, shape, x, y, turn, size }: Piece, hand: Point): void {
    const { scene } = this;
    const piece = addImage(scene, `piece-${kind}-${shape}`, hand.x, hand.y, size * 1.35);
    this.root.add(piece.setRotation(turn - 0.9));
    scene.tweens.add({
      targets: piece,
      x,
      y,
      rotation: turn,
      scale: size / PIXELS,
      duration: FALL_MS.piece,
      ease: 'Quad.easeIn',
    });
  }

  private dropCrumb(kind: Garnish, crumb: Crumb, hand: Point): void {
    if (isSprig(kind)) return;
    const { scene } = this;
    const { x, y, size, turn, tone } = crumb;
    const color = parseInt(crumbColor(kind, crumb).slice(1), 16);
    // Es kommt schräg von oben, nicht aus der Mitte der Hand.
    const from = { x: hand.x + (x - hand.x) * 0.35, y: hand.y + (y - hand.y) * 0.35 - 12 };
    const flake = scene.add
      .rectangle(from.x, from.y, size * 2.4, size * 1.4, color)
      .setRotation(turn)
      .setScale(1.25);
    this.root.add(flake);
    scene.tweens.add({
      targets: flake,
      x,
      y,
      scale: 1,
      duration: FALL_MS.crumb + tone * 80,
      ease: 'Quad.easeIn',
      onComplete: () => {
        flake.destroy();
        this.settle(kind, crumb);
      },
    });
  }

  private settle(kind: Garnish, crumb: Crumb): void {
    if (isSprig(kind)) return;
    drawCrumb(this.crumbs, kind, crumb, crumbColor(kind, crumb));
    this.changed = true;
  }
}

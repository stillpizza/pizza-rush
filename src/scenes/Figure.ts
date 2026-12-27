import type { GameObjects, Scene } from 'phaser';
import { moodOf, type Customer, type Mood } from '../core/customers';
import { addImage, type ImageName } from '../images';

/** Größe, in der die Figur gezeichnet ist. Sie steht vorne am Tresen. */
const DRAWN = 0.8;
/** Weiter hinten stehen Kunden kleiner und mit den Füßen höher im Bild. */
const BASE_Y = 332;
const PERSPECTIVE = 30;

export interface Spot {
  readonly x: number;
  /** 0.8 heißt ganz vorne, kleiner ist weiter weg. */
  readonly size: number;
}

/** Ein Kunde auf der Straße. Sein Gesicht zeigt, wie zufrieden er ist. */
export class Figure {
  readonly root: GameObjects.Container;
  private readonly face: GameObjects.Image;
  private mood: Mood;
  private spot: Spot;

  constructor(
    private readonly scene: Scene,
    private readonly customer: Customer,
    spot: Spot,
  ) {
    this.mood = moodOf(customer);
    this.spot = spot;
    this.face = addImage(scene, `face-${this.mood}`, 0, -29.5 * DRAWN);
    const body = addImage(scene, `customer-${customer.look}`, 0, 0);
    this.root = scene.add
      .container(spot.x, Figure.y(spot), [body, this.face])
      .setScale(spot.size / DRAWN);
    scene.tweens.add({ targets: this.root, alpha: { from: 0, to: 1 }, duration: 250 });
  }

  update(): void {
    const mood = moodOf(this.customer);
    if (mood === this.mood) return;
    this.mood = mood;
    this.face.setTexture(`face-${mood}` satisfies ImageName);
  }

  walkTo(spot: Spot): void {
    if (spot === this.spot) return;
    this.spot = spot;
    this.scene.tweens.add({
      targets: this.root,
      x: spot.x,
      y: Figure.y(spot),
      scale: spot.size / DRAWN,
      duration: 350,
      ease: 'Quad.easeInOut',
    });
  }

  /** Geht aus dem Bild und verschwindet. */
  leave(x: number): void {
    this.scene.tweens.add({
      targets: this.root,
      x,
      duration: 400,
      ease: 'Quad.easeIn',
      onComplete: () => this.root.destroy(),
    });
  }

  private static y({ size }: Spot): number {
    return BASE_Y - PERSPECTIVE * size;
  }
}

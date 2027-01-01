import type { GameObjects, Scene, Tweens } from 'phaser';
import { moodOf, type Customer, type Mood } from '../core/customers';
import type { Ticket } from '../core/tickets';
import { addImage, type ImageName } from '../images';
import { PIXELS } from '../screen';
import { addNumber } from './look';

/** Größe, in der die Figur gezeichnet ist. Sie steht vorne am Tresen. */
const DRAWN = 0.8;
/** Weiter hinten stehen Kunden kleiner und mit den Füßen höher im Bild. */
const BASE_Y = 332;
const PERSPECTIVE = 30;
/** Was ihn besonders macht, neben dem Kopf und immer auf der Seite, die niemand verdeckt. */
const GUEST = { x: 46, y: -62, size: 0.62, smallest: 0.38 };
/** Seine Bestellnummer vorne auf der Kleidung. Auch weiter hinten muss sie lesbar bleiben. */
const NUMBER = { y: 34, size: 30, smallest: 17 };
/** So schnell läuft er, in Punkten je Millisekunde, aber nie länger als ein paar Schritte. */
const WALK = { speed: 0.45, shortest: 350, longest: 600 };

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
  private walk: Tweens.Tween | null = null;
  private number: GameObjects.Container | null = null;
  private readonly badge: GameObjects.Image | null;

  constructor(
    private readonly scene: Scene,
    private readonly customer: Pick<Customer, 'look' | 'waitedMs' | 'guest'>,
    spot: Spot,
  ) {
    this.mood = moodOf(customer);
    this.spot = spot;
    this.face = addImage(scene, `face-${this.mood}`, 0, -29.5 * DRAWN);
    const body = addImage(scene, `customer-${customer.look}`, 0, 0);
    this.root = scene.add
      .container(spot.x, Figure.y(spot), [body, this.face])
      .setScale(spot.size / DRAWN);
    const { guest } = customer;
    this.badge = guest && addImage(scene, `guest-${guest}`, GUEST.x, GUEST.y);
    if (this.badge) this.root.add(this.badge);
    scene.tweens.add({ targets: this.root, alpha: { from: 0, to: 1 }, duration: 250 });
  }

  /** Ab jetzt trägt er die Nummer seiner Bestellung. */
  wear(ticket: Ticket): void {
    if (this.number) return;
    const { scene } = this;
    this.number = scene.add.container(0, NUMBER.y, addNumber(scene, ticket, 0, 0, NUMBER.size));
    this.root.add(this.number);
    // Rechts am Tresen stehen die anderen links hinter ihm.
    this.badge?.setX(-GUEST.x);
  }

  update(): void {
    this.badge?.setScale(Math.max(GUEST.size, GUEST.smallest / this.root.scale) / PIXELS);
    this.number?.setScale(Math.max(1, NUMBER.smallest / NUMBER.size / this.root.scale));
    const mood = moodOf(this.customer);
    if (mood === this.mood) return;
    this.mood = mood;
    this.face.setTexture(`face-${mood}` satisfies ImageName);
  }

  walkTo(spot: Spot): void {
    if (spot === this.spot) return;
    this.spot = spot;
    const { speed, shortest, longest } = WALK;
    const duration = Math.abs(spot.x - this.root.x) / speed;
    this.walk?.stop();
    this.walk = this.scene.tweens.add({
      targets: this.root,
      x: spot.x,
      y: Figure.y(spot),
      scale: spot.size / DRAWN,
      duration: Math.min(longest, Math.max(shortest, duration)),
      ease: 'Quad.easeInOut',
    });
  }

  /** Geht aus dem Bild und verschwindet. */
  leave(x: number): void {
    this.walk?.stop();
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

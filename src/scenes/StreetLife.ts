import type { GameObjects, Scene } from 'phaser';
import { LANES, placeOf, type Lane, type LaneName, type Traveller } from '../core/traffic';
import { addImage, type ImageName } from '../images';
import { HEIGHT, PIXELS, WIDTH } from '../screen';
import type { Own } from './look';

/** Unterkante und Größe je Spur, gemessen im Bild der Straße. Sie gelten an beiden Orten. */
const SPOTS: Record<Exclude<LaneName, 'clouds'>, Readonly<Record<'y' | 'scale', number>>> = {
  walkers: { y: 249, scale: 0.64 },
  walkersBack: { y: 246, scale: 0.6 },
  far: { y: 281, scale: 0.68 },
  near: { y: 311, scale: 0.88 },
};
/** Der Gully, aus dem es dampft. Rechts, sonst verdeckt ihn auf dem Startbildschirm der Food Truck. */
const GULLY = { x: 346, y: 307 };

/** Oberkante der Ladenschilder im Bild der Straße. */
const SIGNS_TOP = 192;

/** Dieselbe Straße, nur anders eingerahmt. */
interface Place {
  /** Alles, was vor dem Verkehr steht, und seine Oberkante. */
  readonly front: { readonly name: 'street-front' | 'start-front'; readonly top: number };
  /** Lesbare Ladenschilder. Hinter dem Schild „Pizza Rush“ sähen sie aus, als gehörten sie dazu. */
  readonly signs: boolean;
  /** So weit ist die Straße nach unten gerückt. */
  readonly shift: number;
  /** So weit stehen die Hochhäuser tiefer, damit ihre Spitzen zu sehen sind. */
  readonly skyline: number;
  readonly clouds: Readonly<Record<'y' | 'scale', number>>;
  /** Nur dieser Teil ist zu sehen. */
  readonly view: { readonly top: number; readonly bottom: number };
}

/** Hinter dem Tresen. */
export const STREET: Place = {
  front: { name: 'street-front', top: 82 },
  signs: true,
  shift: 8,
  skyline: 90,
  clouds: { y: 136, scale: 0.6 },
  view: { top: 82, bottom: 372 },
};
/** Auf dem Startbildschirm, hinter Schild und Food Truck. */
export const START: Place = {
  front: { name: 'start-front', top: 0 },
  signs: false,
  shift: -22,
  skyline: 0,
  clouds: { y: 30, scale: 0.7 },
  view: { top: 0, bottom: HEIGHT },
};

/** Wo im Bild der Boden ist, als Anteil der Höhe. */
const GROUND = { cloud: 30 / 44, bus: 64 / 74, car: 58 / 68, walker: 49 / 53 };
const STEPS_PER_SECOND = 3.4;
const STEAM = { puffs: 3, seconds: 4.5, rise: 34 };

interface Moving {
  readonly image: GameObjects.Image;
  readonly lane: Lane;
  readonly start: number;
  readonly who: Traveller;
}

/** New York im Hintergrund: Wolken, Taxis, ein Bus, Passanten. Ohne Ton und ohne Einfluss aufs Spiel. */
export class StreetLife {
  private readonly moving: Moving[] = [];
  private readonly puffs: GameObjects.Image[] = [];
  private seconds = 0;
  /** Wer am Gerät weniger Bewegung wünscht, sieht ein stehendes Bild. */
  private readonly still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  constructor(
    private readonly scene: Scene,
    private readonly place: Place,
    private readonly own: Own,
  ) {
    const { front, signs, shift, skyline, view } = place;
    // Von hinten nach vorn: Wolken ziehen hinter den Häusern, Autos fahren hinter den Kunden.
    const layer = (part: ImageName, top: number) =>
      own(addImage(scene, part, WIDTH / 2, top)).setOrigin(0.5, 0);
    const crop = [0, (view.top - shift) * PIXELS, WIDTH * PIXELS] as const;
    const height = (view.bottom - view.top) * PIXELS;
    layer('street-sky', shift).setCrop(...crop, height);
    this.addLane('clouds');
    layer('skyline', shift + skyline);
    layer('street', shift).setCrop(...crop, height);
    if (signs) layer('street-signs', shift + SIGNS_TOP);
    this.addLane('walkersBack');
    this.addLane('walkers');
    this.addLane('far');
    for (let i = 0; i < STEAM.puffs; i++)
      this.puffs.push(own(addImage(scene, 'steam', GULLY.x, 0)));
    this.addLane('near');
    layer(front.name, front.top);
    this.update(0);
  }

  update(ms: number): void {
    if (!this.still) this.seconds += ms / 1000;
    const { seconds } = this;
    const seen: string[] = [];
    this.moving.forEach(({ image, lane, start, who }, index) => {
      const x = placeOf(lane, start, seconds);
      image.setVisible(x !== null);
      if (x === null) return;
      image.setX(x);
      if (who.startsWith('walker')) {
        const step = this.still ? 0 : Math.floor(seconds * STEPS_PER_SECOND + index / 2) % 2;
        image.setTexture(`${who}-${step}` as ImageName);
      }
      seen.push(`${who}@${Math.round(x)}`);
    });
    this.steam();
    // Für Browser-Tests, etwa „cloud@78 taxi@120“.
    document.documentElement.dataset.traffic = seen.join(' ');
  }

  private addLane(name: LaneName): void {
    const { scene, own, place, moving } = this;
    const lane: Lane = LANES[name];
    const spot = name === 'clouds' ? place.clouds : SPOTS[name];
    const y = spot.y + (name === 'clouds' ? 0 : place.shift);
    const { scale } = spot;
    const left = lane.direction < 0;
    lane.plan.forEach(([start, who], index) => {
      const picture: ImageName = who.startsWith('walker')
        ? (`${who}-0` as ImageName)
        : who === 'taxi' && left
          ? 'taxi-left'
          : (who as ImageName);
      const kind = who.startsWith('walker') ? 'walker' : who === 'taxi' ? 'car' : who;
      // Wolken sind verschieden groß und hoch.
      const cloud = who === 'cloud' ? index : 0;
      const image = own(addImage(scene, picture, 0, y + cloud * 9, scale * (1 - cloud * 0.16)))
        .setOrigin(0.5, GROUND[kind as keyof typeof GROUND])
        .setFlipX(left && picture !== 'taxi-left');
      moving.push({ image, lane, start, who });
    });
  }

  private steam(): void {
    const ground = GULLY.y + this.place.shift;
    this.puffs.forEach((puff, index) => {
      const age = (this.seconds / STEAM.seconds + index / STEAM.puffs) % 1;
      puff
        .setY(ground - 4 - age * STEAM.rise)
        .setX(GULLY.x + Math.sin(age * 5 + index) * 2)
        .setScale((0.25 + age * 0.35) / PIXELS)
        .setAlpha(0.5 * Math.min(1, age * 5) * (1 - age));
    });
  }
}

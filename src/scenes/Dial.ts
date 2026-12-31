import type { GameObjects, Scene } from 'phaser';
import { goodStages, STAGE_MS, STAGES, stageOf, type BakingPizza } from '../core/oven';
import { addImage, type ImageName } from '../images';
import { addNumber, GREEN, ORANGE, RED } from './look';

const ARC_RADIUS = 24.6;
/** Ab hier ist die Pizza verbrannt. */
const BURNT = STAGES.indexOf('burnt');

/** Ausschlag des Tachos in Grad, 0 ist oben. */
const angleOf = (progress: number) => -126 + (252 / STAGES.length) * progress;
/** Phaser misst Bögen im Bogenmaß von rechts aus. */
const radians = (progress: number) => ((angleOf(progress) - 90) * Math.PI) / 180;

const imageOf = (pizza: BakingPizza, lit: boolean): ImageName =>
  `gauge-${pizza.ticket.customer.order.stage ?? 'any'}${
    stageOf(pizza) === 'burnt' ? '-burnt' : lit ? '-lit' : ''
  }`;

/**
 * Der Tacho einer Pizza: ihre Nummer, darum die Backstufen mit dem Wunsch in Grün und dem Zeiger. Der
 * letzte Abschnitt ist gestreift, und sobald sie verbrannt ist, ganz rot.
 */
export class Dial {
  readonly root: GameObjects.Container;
  private readonly gauge: GameObjects.Image;
  private readonly arc: GameObjects.Graphics;
  private readonly needle: GameObjects.Image;
  private progress = -1;
  private lit = false;

  constructor(
    scene: Scene,
    private readonly pizza: BakingPizza,
  ) {
    this.gauge = addImage(scene, imageOf(pizza, false), 0, 0);
    this.arc = scene.add.graphics();
    this.needle = addImage(scene, 'needle', 0, 0);
    const number = addNumber(scene, pizza.ticket, 0, 0, 34);
    this.root = scene.add.container(0, 0, [this.gauge, this.arc, ...number, this.needle]);
  }

  /** Welches Bild zu sehen ist und wo der Zeiger steht, für Browser-Tests. */
  get look(): string {
    return `${this.gauge.texture.key}@${this.progress.toFixed(2)}`;
  }

  light(lit: boolean): void {
    this.lit = lit;
  }

  update(): void {
    const { pizza, arc, needle } = this;
    const image = imageOf(pizza, this.lit);
    if (this.gauge.texture.key !== image) this.gauge.setTexture(image);
    const progress = Math.min(STAGES.length, pizza.bakedMs / STAGE_MS);
    // Kleinere Schritte sieht man nicht, sie kosten aber Rechenzeit.
    if (Math.abs(progress - this.progress) < 0.02) return;
    this.progress = progress;
    const { first, last } = goodStages(pizza.ticket.customer.order);
    const color = progress < first ? ORANGE : progress < last + 1 ? GREEN : RED;
    arc.clear().lineStyle(7, color);
    // Was der Kunde möchte und ab wann sie verbrannt ist, bleibt frei, damit es immer zu sehen ist.
    for (const [from, to] of [
      [0, Math.min(progress, first)],
      [last + 1, Math.min(progress, BURNT)],
    ] as const) {
      if (to <= from) continue;
      arc.beginPath().arc(0, 0, ARC_RADIUS, radians(from), radians(to)).strokePath();
    }
    const angle = radians(progress);
    needle.setPosition(Math.cos(angle) * ARC_RADIUS, Math.sin(angle) * ARC_RADIUS);
  }
}

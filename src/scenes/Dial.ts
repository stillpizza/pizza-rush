import type { GameObjects, Scene } from 'phaser';
import { goodStages, STAGE_MS, STAGES, type BakingPizza } from '../core/oven';
import { addImage, type ImageName } from '../images';
import { addNumber, GREEN, ORANGE, RED } from './look';

const ARC_RADIUS = 24.6;

/** Ausschlag des Tachos in Grad, 0 ist oben. */
const angleOf = (progress: number) => -126 + (252 / STAGES.length) * progress;
/** Phaser misst Bögen im Bogenmaß von rechts aus. */
const radians = (progress: number) => ((angleOf(progress) - 90) * Math.PI) / 180;

const imageOf = ({ ticket }: BakingPizza, lit: boolean): ImageName =>
  `gauge-${ticket.customer.order.stage ?? 'any'}${lit ? '-lit' : ''}`;

/** Der Tacho einer Pizza: ihre Nummer, darum die Backstufen mit dem Wunsch in Grün und dem Zeiger. */
export class Dial {
  readonly root: GameObjects.Container;
  private readonly gauge: GameObjects.Image;
  private readonly arc: GameObjects.Graphics;
  private readonly needle: GameObjects.Image;
  private progress = -1;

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

  light(lit: boolean): void {
    this.gauge.setTexture(imageOf(this.pizza, lit));
  }

  update(): void {
    const { pizza, arc, needle } = this;
    const progress = Math.min(STAGES.length, pizza.bakedMs / STAGE_MS);
    // Kleinere Schritte sieht man nicht, sie kosten aber Rechenzeit.
    if (Math.abs(progress - this.progress) < 0.02) return;
    this.progress = progress;
    const { first, last } = goodStages(pizza.ticket.customer.order);
    const color = progress < first ? ORANGE : progress < last + 1 ? GREEN : RED;
    arc.clear().lineStyle(7, color);
    // Was der Kunde möchte, bleibt frei, damit es immer zu sehen ist.
    for (const [from, to] of [
      [0, Math.min(progress, first)],
      [last + 1, progress],
    ] as const) {
      if (to <= from) continue;
      arc.beginPath().arc(0, 0, ARC_RADIUS, radians(from), radians(to)).strokePath();
    }
    const angle = radians(progress);
    needle.setPosition(Math.cos(angle) * ARC_RADIUS, Math.sin(angle) * ARC_RADIUS);
  }
}

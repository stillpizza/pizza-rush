import type { GameObjects, Scene } from 'phaser';
import type { Ticket } from '../core/tickets';
import { t } from '../texts';
import { addNumber, addText, TEXT, type Own } from './look';

/** Oben rechts neben der runden Pizza ist Platz. */
const PLACE = { x: 361, title: 103, first: 128, step: 31, size: 27 };

/** Welche Pizzen nach dieser noch aufs Anrichten warten, die nächste zuoberst. */
export class NextPizzas {
  /** Ihre Nummern, für Browser-Tests. */
  key = '';
  private readonly root: GameObjects.Container;

  constructor(
    private readonly scene: Scene,
    own: Own,
  ) {
    this.root = own(scene.add.container(0, 0).setDepth(2));
  }

  update(waiting: readonly Ticket[]): void {
    const key = waiting.map(({ number }) => number).join(' ');
    if (key === this.key) return;
    this.key = key;
    const { scene, root } = this;
    root.removeAll(true);
    if (waiting.length === 0) return;
    root.add(addText(scene, PLACE.x, PLACE.title, t('finish.next'), 'small', TEXT.dark));
    waiting.forEach((ticket, index) =>
      root.add(addNumber(scene, ticket, PLACE.x, PLACE.first + index * PLACE.step, PLACE.size)),
    );
  }
}

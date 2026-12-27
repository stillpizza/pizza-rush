import type { GameObjects, Scene } from 'phaser';
import { moodOf, patienceOf } from '../core/customers';
import type { Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { addNumber, addText, TEXT } from './look';
import { PatienceBar } from './PatienceBar';
import { NAV_TOP } from './StationNav';
import { HEADER_BOTTOM } from './TicketBar';

const CENTER = { x: WIDTH / 2, y: 290 };

/** Alles zu einer Bestellung, über der Station. Das Spiel läuft dahinter weiter. */
export class TicketDetails {
  ticket: Ticket | null = null;
  /** Inhalt für Browser-Tests, etwa „2 happy tomato:2,cheese:1 classic oven“. */
  content = '';
  private readonly root: GameObjects.Container;
  private bar: PatienceBar | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.root = scene.add.container(0, 0).setDepth(9).setVisible(false);
  }

  open(ticket: Ticket): void {
    this.ticket = ticket;
    this.update();
  }

  close(): void {
    this.ticket = null;
    this.content = '';
    this.root.setVisible(false).removeAll(true);
  }

  update(): void {
    const { ticket, round, scene, root } = this;
    if (!ticket) return;
    const { customer, number } = ticket;
    const { items, stage } = customer.order;
    const mood = moodOf(customer);
    const station = round.stationOf(ticket);
    const kinds = items.map(({ kind, count }) => `${kind}:${count}`).join(',');
    const content = `${number} ${mood} ${kinds} ${stage} ${station}`;
    if (content !== this.content) {
      this.content = content;
      const { x, y } = CENTER;
      const left = x - 145;
      const height = NAV_TOP - HEADER_BOTTOM;
      const title = addText(scene, left, y - 85, t('ticket.title'), 25, TEXT.dark, 0);
      this.bar = new PatienceBar(scene, left, y + 62, 290, mood);
      root.removeAll(true);
      root.add([
        scene.add.rectangle(x, HEADER_BOTTOM + height / 2, WIDTH, height, 0x000000, 0.5),
        addImage(scene, 'panel', x, y),
        title,
        ...addNumber(scene, ticket, left + title.width + 28, y - 85, 38),
        ...items.flatMap(({ kind, count }, i) => [
          addImage(scene, kind, left + 22 + i * 64, y - 22, 0.62),
          addText(scene, left + 22 + i * 64, y + 14, `×${count}`, 19, TEXT.dark),
        ]),
        addImage(scene, `wish-${stage}`, x + 110, y - 24, 0.8),
        addText(scene, x + 110, y + 14, t(`stage.${stage}`), 17, TEXT.dark),
        addImage(scene, `mood-${mood}`, left + 12, y + 41, 0.6),
        addText(scene, left + 32, y + 41, t(`mood.${mood}`), 17, TEXT.dark, 0),
        ...this.bar.parts,
        addText(scene, left, y + 90, t(`ticket.${station}`), 17, TEXT.muted, 0),
      ]);
      root.setVisible(true);
    }
    this.bar?.show(patienceOf(customer));
  }
}

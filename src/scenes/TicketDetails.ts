import type { GameObjects, Scene } from 'phaser';
import { moodOf, patienceOf } from '../core/customers';
import type { Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { addImage } from '../images';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { addKind, addNumber, addText, DIM, kindsIn, TEXT } from './look';
import { PatienceBar } from './PatienceBar';
import { NAV_TOP } from './StationNav';
import { HEADER_BOTTOM } from './TicketBar';

const CENTER = { x: WIDTH / 2, y: 300 };

/** Alles zu einer Bestellung, über der Station. Das Spiel läuft dahinter weiter. */
export class TicketDetails {
  ticket: Ticket | null = null;
  /** Inhalt für Browser-Tests, etwa „2 happy tomato:2,cheese:1 classic 6 basil+chili oven“, ohne Backstufe „-“. */
  content = '';
  private readonly root: GameObjects.Container;
  private bar: PatienceBar | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.root = scene.add.container(0, 0).setDepth(9).setVisible(false);
  }

  /** Welche Zutaten zu sehen sind, für Browser-Tests. */
  get kinds(): string {
    return kindsIn(this.root);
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
    const { items, stage, pieces, garnishes } = customer.order;
    const mood = moodOf(customer);
    const station = round.stationOf(ticket);
    const kinds = items.map(({ kind, count }) => `${kind}:${count}`).join(',');
    const extras = garnishes.join('+') || '-';
    const content = `${number} ${mood} ${kinds} ${stage ?? '-'} ${pieces} ${extras} ${station}`;
    if (content !== this.content) {
      this.content = content;
      const { x, y } = CENTER;
      const left = x - 145;
      const height = NAV_TOP - HEADER_BOTTOM;
      const title = addText(scene, left, y - 114, t('ticket.title'), 'title', TEXT.dark, 0);
      this.bar = new PatienceBar(scene, left, y + 90, 290, mood);
      root.removeAll(true);
      root.add([
        scene.add.rectangle(x, HEADER_BOTTOM + height / 2, WIDTH, height, 0, DIM.running),
        addImage(scene, 'panel', x, y),
        title,
        ...addNumber(scene, ticket, left + title.width + 28, y - 114, 38),
        ...(customer.guest
          ? [addImage(scene, `guest-${customer.guest}`, left + title.width + 74, y - 114, 0.62)]
          : []),
        ...items.flatMap(({ kind, count }, i) => [
          addKind(scene, kind, {
            x: left + 22 + i * 64,
            y: y - 52,
            size: 44,
            whole: round.cutting,
          }),
          addText(scene, left + 22 + i * 64, y - 16, `×${count}`, 'strong', TEXT.dark),
        ]),
        ...(stage
          ? [
              addImage(scene, `wish-${stage}`, x + 110, y - 54, 0.8),
              addText(scene, x + 110, y - 16, t(`stage.${stage}`), 'normal', TEXT.dark),
            ]
          : []),
        addImage(scene, 'wheel', left + 16, y + 25, 0.45),
        addText(scene, left + 36, y + 24, `${pieces} ${t('pieces')}`, 'normal', TEXT.dark, 0),
        // Untereinander, damit auch lange Namen in voller Größe passen.
        ...garnishes.flatMap((kind, i) => [
          addKind(scene, kind, { x: left + 148, y: y + 24 + i * 41, size: 27 }),
          addText(scene, left + 168, y + 24 + i * 41, t(`garnish.${kind}`), 'normal', TEXT.dark, 0),
        ]),
        addImage(scene, `mood-${mood}`, left + 14, y + 65, 0.6),
        addText(scene, left + 36, y + 65, t(`mood.${mood}`), 'normal', TEXT.dark, 0),
        ...this.bar.parts,
        addText(scene, left, y + 116, t(`ticket.${station}`), 'normal', TEXT.muted, 0),
      ]);
      root.setVisible(true);
    }
    this.bar?.show(patienceOf(customer));
  }
}

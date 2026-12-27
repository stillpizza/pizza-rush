import type { GameObjects, Scene } from 'phaser';
import { moodOf, patienceOf } from '../core/customers';
import type { Point } from '../core/flight';
import { slipEntries, type SlipEntry } from '../core/order';
import type { Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { addImage, type ImageName } from '../images';
import { WIDTH } from '../screen';
import { addNumber, addText, TEXT } from './look';
import { PatienceBar } from './PatienceBar';

export const HEADER_BOTTOM = 82;
/** Links davon steht das Konto. */
const LEFT = 71;
const GAP = 3.5;
const NARROW = 55;
/** Der Zettel, dessen Pizza gerade dran ist, mit bis zu drei oder mit vier Zutaten. */
const OPEN = 147;
const WIDE = 167;

interface View {
  root: GameObjects.Container;
  bar: PatienceBar | null;
  /** Was gerade gezeichnet ist. */
  content: string;
  x: number;
  width: number;
}

/** Die Bestellzettel oben, auf jeder Station, der älteste links. */
export class TicketBar {
  private readonly views = new Map<Ticket, View>();

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    addImage(scene, 'header', WIDTH / 2, 45).setDepth(10);
  }

  /** Zettel für Browser-Tests, etwa „1:happy 2:angry:tomato:1/2,cheese:0/1“. */
  get key(): string {
    return this.round.rail.tickets
      .map((ticket) => `${ticket.number}:${this.views.get(ticket)?.content ?? ''}`)
      .join(' ');
  }

  ticketAt({ x, y }: Point): Ticket | null {
    if (y >= HEADER_BOTTOM) return null;
    // Beim Überlappen liegt der jüngere Zettel oben.
    for (const [ticket, view] of [...this.views].reverse()) {
      if (x >= view.x && x <= view.x + view.width) return ticket;
    }
    return null;
  }

  update(): void {
    const { round, scene } = this;
    const { tickets } = round.rail;
    for (const [ticket, view] of this.views) {
      if (tickets.includes(ticket)) continue;
      this.views.delete(ticket);
      scene.tweens.add({
        targets: view.root,
        y: -90,
        duration: 200,
        onComplete: () => view.root.destroy(),
      });
    }

    const current = round.station === 'prep' ? round.current : null;
    const entries = current ? slipEntries(current.customer.order, round.toppings) : [];
    const widths = tickets.map((ticket) =>
      ticket !== current ? NARROW : entries.length > 3 ? WIDE : OPEN,
    );
    const free = WIDTH - 2 - LEFT - widths.reduce((sum, width) => sum + width, 0);
    const gap = Math.min(GAP, free / Math.max(1, tickets.length - 1));
    let x = LEFT;
    tickets.forEach((ticket, i) => {
      this.show(ticket, x, widths[i]!, ticket === current ? entries : null);
      x += widths[i]! + gap;
    });
  }

  private show(ticket: Ticket, x: number, width: number, entries: SlipEntry[] | null): void {
    const { scene } = this;
    let view = this.views.get(ticket);
    if (!view) {
      const root = scene.add.container(x, -90).setDepth(11);
      view = { root, bar: null, content: '', x, width };
      this.views.set(ticket, view);
      scene.tweens.add({ targets: root, y: 0, duration: 220, ease: 'Back.easeOut' });
    }
    const mood = moodOf(ticket.customer);
    const counts = entries?.map(({ kind, have, want }) => `${kind}:${have}/${want}`).join(',');
    const content = counts === undefined ? mood : `${mood}:${counts}`;
    if (view.content !== content) {
      view.content = content;
      view.root.removeAll(true);
      view.bar = new PatienceBar(scene, 6, 62.5, 43, mood);
      view.root.add([
        ...this.paper(width),
        ...addNumber(scene, ticket, 15, 34, 24),
        addImage(scene, `mood-${mood}`, 40, 34, 0.59),
        ...view.bar.parts,
        ...(entries ?? []).flatMap((entry, i) => this.entry(entry, i, entries!.length)),
      ]);
    }
    view.bar?.show(patienceOf(ticket.customer));
    view.width = width;
    if (view.x === x) return;
    view.x = x;
    scene.tweens.add({ targets: view.root, x, duration: 150, ease: 'Quad.easeOut' });
  }

  private paper(width: number): GameObjects.GameObject[] {
    const name: ImageName =
      width === NARROW ? 'ticket' : width === OPEN ? 'ticket-open' : 'ticket-wide';
    return [addImage(this.scene, name, width / 2, 41)];
  }

  /** Offen hell, erledigt grün, Fehler rot. */
  private entry(
    { kind, have, want }: SlipEntry,
    index: number,
    count: number,
  ): GameObjects.GameObject[] {
    const { scene } = this;
    const state = have > want ? 'mistake' : have === want ? 'done' : 'open';
    const step = count > 3 ? 27 : 28;
    const x = (count > 3 ? 70.5 : 73.5) + (index + (count < 3 ? 0.5 : 0)) * step;
    return [
      addImage(scene, `entry-${state}`, x, 42.5, count > 3 ? 0.95 : 1),
      addImage(scene, kind, x, 32, 0.31),
      addText(scene, x, 56, `${have}/${want}`, 13.5, state === 'open' ? TEXT.dark : TEXT.light),
    ];
  }
}

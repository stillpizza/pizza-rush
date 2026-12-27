import type { GameObjects, Scene } from 'phaser';
import { moodOf, patienceOf } from '../core/customers';
import type { Point } from '../core/flight';
import { slipEntries, type SlipEntry } from '../core/order';
import type { Need, Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { addImage, type ImageName } from '../images';
import { WIDTH } from '../screen';
import { addNumber, addText, TEXT } from './look';
import { PatienceBar } from './PatienceBar';

export const HEADER_BOTTOM = 82;
/** Links davon steht das Konto, beim Schneiden nicht. */
const LEFT = 71;
const LEFT_CUTTING = 3;
const GAP = 3.5;
const NARROW = 55;
/** Der Zettel, dessen Pizza gerade dran ist, mit bis zu drei oder mit vier Zutaten. */
const OPEN = 147;
const WIDE = 167;
/** Ein Zettel mit fehlenden Zutaten beim Schneiden. Vier davon passen nebeneinander. */
const CUT = 95;

/** Was ein Zettel außer Nummer, Gesicht und Zeitbalken zeigt. */
type Slip =
  | { type: 'plain'; width: number }
  | { type: 'counting'; width: number; entries: readonly SlipEntry[] }
  | { type: 'missing'; width: number; needs: readonly Need[] };
const PLAIN: Slip = { type: 'plain', width: NARROW };

const PAPER: Record<number, ImageName> = {
  [NARROW]: 'ticket',
  [OPEN]: 'ticket-open',
  [WIDE]: 'ticket-wide',
  [CUT]: 'ticket-cut',
};

function contentOf(slip: Slip): string {
  if (slip.type === 'counting') {
    return slip.entries.map(({ kind, have, want }) => `${kind}:${have}/${want}`).join(',');
  }
  if (slip.type === 'missing') {
    return slip.needs
      .map(({ kind, count, covered }) => `${kind}:${count}${covered ? ':ok' : ''}`)
      .join(',');
  }
  return '';
}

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

  /**
   * Zettel für Browser-Tests, etwa „1:happy 2:angry:tomato:1/2,cheese:0/1“, beim Schneiden
   * „1:happy:tomato:2,cheese:1:ok“.
   */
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

    const slips = this.slips(tickets);
    const left = round.cutting ? LEFT_CUTTING : LEFT;
    const free = WIDTH - 2 - left - slips.reduce((sum, { width }) => sum + width, 0);
    const gap = Math.min(GAP, free / Math.max(1, tickets.length - 1));
    let x = left;
    tickets.forEach((ticket, i) => {
      this.show(ticket, x, slips[i]!);
      x += slips[i]!.width + gap;
    });
  }

  /** Zutaten stehen nur dort, wo sie für den aktuellen Schritt zählen. */
  private slips(tickets: readonly Ticket[]): Slip[] {
    const { station, cutting, current, needs: missing, toppings } = this.round;
    if (station !== 'prep') return tickets.map(() => PLAIN);
    return tickets.map((ticket) => {
      const needs = missing.get(ticket);
      if (cutting) return needs?.length ? { type: 'missing', width: CUT, needs } : PLAIN;
      if (ticket !== current) return PLAIN;
      const entries = slipEntries(ticket.customer.order, toppings);
      return { type: 'counting', width: entries.length > 3 ? WIDE : OPEN, entries };
    });
  }

  private show(ticket: Ticket, x: number, slip: Slip): void {
    const { scene } = this;
    const { width } = slip;
    let view = this.views.get(ticket);
    if (!view) {
      const root = scene.add.container(x, -90).setDepth(11);
      view = { root, bar: null, content: '', x, width };
      this.views.set(ticket, view);
      scene.tweens.add({ targets: root, y: 0, duration: 220, ease: 'Back.easeOut' });
    }
    const mood = moodOf(ticket.customer);
    const content = [mood, contentOf(slip)].filter(Boolean).join(':');
    if (view.content !== content) {
      view.content = content;
      view.root.removeAll(true);
      const missing = slip.type === 'missing';
      view.bar = missing
        ? new PatienceBar(scene, 51, 28, width - 57, mood)
        : new PatienceBar(scene, 6, 62.5, 43, mood);
      view.root.add([
        addImage(scene, PAPER[width]!, width / 2, 41),
        ...(missing
          ? [...addNumber(scene, ticket, 15, 28, 21), addImage(scene, `mood-${mood}`, 38, 28, 0.5)]
          : [
              ...addNumber(scene, ticket, 15, 34, 24),
              addImage(scene, `mood-${mood}`, 40, 34, 0.59),
            ]),
        ...view.bar.parts,
        ...(slip.type === 'counting'
          ? slip.entries.flatMap((entry, i) => this.entry(entry, i, slip.entries.length))
          : []),
        ...(slip.type === 'missing'
          ? slip.needs.flatMap((need, i) => this.need(need, i, slip.needs.length))
          : []),
      ]);
    }
    view.bar?.show(patienceOf(ticket.customer));
    view.width = width;
    if (view.x === x) return;
    view.x = x;
    scene.tweens.add({ targets: view.root, x, duration: 150, ease: 'Quad.easeOut' });
  }

  /** Was noch fehlt, grün, sobald der Vorrat reicht. */
  private need(
    { kind, count, covered }: Need,
    index: number,
    total: number,
  ): GameObjects.GameObject[] {
    const { scene } = this;
    const x = CUT / 2 + (index - (total - 1) / 2) * 29;
    return [
      addImage(scene, `need-${covered ? 'done' : 'open'}`, x, 57.5),
      addImage(scene, kind, x, 51, 0.29),
      addText(scene, x, 67, String(count), 13.5, covered ? TEXT.light : TEXT.dark),
    ];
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

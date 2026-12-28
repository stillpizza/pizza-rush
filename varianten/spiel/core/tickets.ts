import type { Customer } from './customers';

export const MAX_TICKETS = 4;
/** Eine mehr als Zettel, damit immer eine frei ist. */
export const TICKET_COLORS = 5;

/** Ein Bestellzettel. Er hängt, bis der Kunde bezahlt hat. */
export interface Ticket {
  /** Fortlaufend ab 1, je Spiel nur einmal vergeben. */
  readonly number: number;
  /** Welche Farbe, ab 0. */
  readonly color: number;
  readonly customer: Customer;
}

/** Alle hängenden Zettel, der älteste zuerst. */
export class TicketRail {
  tickets: readonly Ticket[] = [];
  private nextNumber = 1;

  get full(): boolean {
    return this.tickets.length >= MAX_TICKETS;
  }

  hang(customer: Customer): Ticket {
    const number = this.nextNumber++;
    // Reihum, aber nie eine Farbe, die noch hängt.
    let color = (number - 1) % TICKET_COLORS;
    while (this.tickets.some((ticket) => ticket.color === color)) {
      color = (color + 1) % TICKET_COLORS;
    }
    const ticket = { number, color, customer };
    this.tickets = [...this.tickets, ticket];
    return ticket;
  }

  remove(ticket: Ticket): void {
    this.tickets = this.tickets.filter((other) => other !== ticket);
  }
}

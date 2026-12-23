# Design

## Context

Die Regeln stehen in `src/core/round.ts` und kennen genau eine Pizza. Jede Berührung bewegt den Pizzaboden, egal wo sie beginnt.

## Goals / Non-Goals

**Goals:** Backen und Herausholen sind wie das Belegen ohne Browser testbar.

**Non-Goals:** Bestellungen, Preise oder ein ausbaubarer Ofen.

## Decisions

- **Loslassen statt Berühren schiebt die Pizza in den Ofen.** Alternative: Sie rutscht hinein, sobald sie über dem Ofen ist. Dann läge sie bei schnellem Ziehen versehentlich im Ofen, und der neue Boden erschiene unter dem Finger statt in der Mitte.
- **Eine Berührung, die auf einer Pizza im Ofen beginnt, gehört bis zum Loslassen dieser Pizza.** Sonst spränge der Boden beim Doppeltippen in den Ofen. Alternative wäre, die Ofenspalte ganz für das Ziehen zu sperren. Dann ließe sich ein Ziehen dort aber nicht mehr beginnen.
- **Der Ofen bekommt eigene Regeln in `src/core/oven.ts`.** Alternative wäre, `Round` zu erweitern. Der Ofen läuft aber auch weiter, wenn das Belegen nach dem Überladen pausiert.
- **Backzeit statt Backstufe wird gespeichert.** Die Stufe ergibt sich daraus. So können beide nie auseinanderlaufen, und die Zeiten lassen sich an einer Stelle ändern.
- **Symbol und Farbe sind Platzhalter** wie die Emojis. Das endgültige Aussehen entsteht mit dem Grafikstil.

## Risks / Trade-offs

- [Spalten werden von 120 auf etwa 92 Pixel schmaler, Ziehen und Tippen werden schwieriger] → Tippflächen im Ofen füllen den ganzen Platz einer Pizza, der Product Owner prüft es auf dem iPhone.
- [Über dem Ofen gehaltene Pizza ist vor Zutaten sicher] → Bleibt vorerst so, Bestellungen mit Zeitdruck können das später ändern.

# Design

## Context

Ohne Pizza ist „Einpacken“ blass und ohne Aufgabe. Dieser Platz liegt gut unter dem Daumen, und dort war der Finger beim Einpacken gerade noch. Siehe [uebersicht.jpg](uebersicht.jpg).

## Goals / Non-Goals

**Goals:** Der nächste Schritt steht dort, wo man gerade getippt hat.
**Non-Goals:** ein weiterer Knopf oder mehr auf dem Bildschirm.

## Decisions

- **Derselbe Platz statt eines eigenen Knopfs.** Ein zusätzlicher Knopf neben „Einpacken“ wäre immer im Bild und müsste sich den Platz mit den Extras teilen.
- **Erst wenn keine Pizza mehr da ist.** Stünde „Abkassieren“ nach jeder Pizza dort, würde man beim Einpacken mehrerer aus Versehen zum Tresen wechseln.
- **Zum Tresen wechseln statt gleich kassieren.** Die Rechnung zeigt, was gut war und was nicht. Dieser Schritt soll nicht wegfallen.
- **Der Knopf erscheint 0,4 Sekunden nach dem Einpacken.** So lange zählt ein zweiter Tipp als Doppeltipp. Bis dahin ist der Karton auch sichtbar unterwegs zum Tresen.

## Risks / Trade-offs

- Am Tresen liegt der Knopf zum Kassieren fast an derselben Stelle, ein Doppeltipp würde sofort kassieren → die Tresen-Knöpfe nehmen einen zweiten Tipp an dieser Stelle 0,4 Sekunden lang nicht an. Dieselbe Regel gibt es schon beim Schneiden für „Fertig“.

# Design

## Context

Teig und Sauce zählen heute Kreise über eine gemeinsame Kreiserkennung. Die Pizza verlässt den Ofen nur durch Schieben. Antippen und Doppeltippen gab es schon, beide hat der Product Owner auf dem iPhone bestätigt.

## Goals / Non-Goals

**Goals:** Kürzere Zubereitung, zwei gleichwertige Wege aus dem Ofen.

**Non-Goals:** Neue Gesten, Menge der Sauce als Teil der Bestellung.

## Decisions

- **Die Kreiserkennung wird gelöscht,** nicht für später aufgehoben. In der Versionsgeschichte bleibt sie auffindbar.
- **Sauce kommt beim Berühren, nicht beim Loslassen.** Das ist schneller, und der Spieler sieht die Wirkung sofort. Alternative wäre, die Kelle wie den Teigballen abzulegen.
- **Schieben und Antippen beginnen gleich, die Bewegung entscheidet.** Eine Berührung zählt nur als Tipp, wenn der Finger fast auf der Stelle bleibt. Zwei kurze, misslungene Schubser lösen also kein Doppeltippen aus.
- **Ein dritter schneller Tipp verpufft.** Er trifft den gerade frei gewordenen Platz und würde sonst die nächste Pizza in den Ofen schicken.

## Risks / Trade-offs

- [Ein Finger wackelt beim Doppeltippen, und der Tipp zählt nicht] → Etwas Bewegung ist erlaubt, der Product Owner prüft es auf dem iPhone.

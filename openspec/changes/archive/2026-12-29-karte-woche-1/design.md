# Design

## Context

Das Konzept ist mit dem PO abgestimmt (Issue #78). Drei Varianten der Karte standen in Pull Request #86 zur Wahl.

## Goals / Non-Goals

**Goals:** Fortschritt auf einen Blick, und ein Ziel für den nächsten Tag.
**Non-Goals:** Neue Zutaten je Tag, Belege, Woche 2.

## Decisions

- **Variante A „Straßenkarte“, vom PO gewählt.** Alle sieben Tage sind ohne Wischen zu sehen, und der Truck fährt wirklich durch die Stadt. Der Linienplan (B) und der Straßenzug (C) entfallen.
- **Zutaten nach und nach kommen als eigener Schritt.** Sie ändern Bestellungen, Schneiden und Extras. Getrennt lässt sich beides einzeln testen.
- **Ziele wachsen mit der Kundenzahl:** 2, 3,50 und 5 $ je Kunde, gerundet. Bei 8 Kunden sind das die bestätigten 16, 28 und 40 $.
- **Ein Stern genügt für den nächsten Tag.** Teilerfolge sollen weiterführen, Wunsch des PO.
- **Nur das beste Ergebnis zählt.** Ein schlechterer Versuch nimmt nichts weg, so bleibt Wiederholen ohne Risiko.
- **„Spiel beenden“ führt am Arbeitstag zur Karte,** nicht zur Startseite. Dort sucht der Spieler den nächsten Tag.
- **Gespeichert wird nur auf dem Gerät,** wie schon die Schalter für Ton und Musik. Die Tage bekommen feste Namen, damit spätere Wochen und ein Konto darauf aufbauen können.

## Risks / Trade-offs

- Bis zum nächsten Schritt unterscheiden sich die Tage nur in Kundenzahl und Zielen → #88 folgt direkt.
- Der Browser kann gespeicherte Daten löschen, auf dem iPhone etwa nach längerer Zeit ohne Besuch → erst ein Konto löst das.
- „Story“ und der Montag liegen an derselben Stelle → ein Doppeltipp darf keine Tageskarte öffnen.

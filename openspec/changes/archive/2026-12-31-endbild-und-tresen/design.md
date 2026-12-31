# Design

## Context

Den Grund nennt `proposal.md`. Tagesabschluss und Pause-Menü haben schon Knöpfe, die erst beim Loslassen wirken und Doppeltipps abfangen.

## Decisions

- **Endbild wie der Tagesabschluss:** Der Spieler kennt „Noch einmal“ schon. Eine eigene Lösung nur mit einem kleinen Startknopf neben „Tippen irgendwo“ hätte zwei Bedienweisen auf einer Tafel, und wer den Knopf verfehlt, startet ein neues Spiel.
- **0,3 Sekunden am Tresen:** Dieselbe Sperre gilt schon nach „Einpacken“ und hat sich bewährt. 0,4 Sekunden wie beim Doppeltipp würden bewusste schnelle Tipps verschlucken. Die Alternative, erst wieder zu reagieren, wenn der nächste Kunde vorne steht, wäre langsamer.
- **Station „Anrichten“:** Wahl des PO. Der Name sagt, was der Spieler dort tut, wie „Zubereiten“. „Fertigmachen“ passt nicht auf den Knopf.

## Risks / Trade-offs

- Wer schneller als 0,3 Sekunden tippt, verliert einen Tipp. Ob sich das am iPhone richtig anfühlt, prüft der PO.

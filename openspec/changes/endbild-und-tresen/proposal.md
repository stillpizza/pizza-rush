# Proposal

## Why

Vier Kleinigkeiten aus der Qualitätsprüfung stören im Alltag: Vom Endbild des endlosen Spiels führt kein Weg zum Startbildschirm, „Fertig“ heißt dreierlei, auf dem Handy ist von der Leertaste die Rede, und ein Doppeltipp am Tresen löst zweimal aus (Issue #127).

## What Changes

- **Endbild mit zwei Knöpfen:** „Noch einmal“ und „Zum Start“, wie beim Tagesabschluss. Daneben zu tippen startet nichts mehr. Die Zeile „Tippen oder Leertaste …“ entfällt, die Schalter für Geräusche und Musik passen auf die Tafel.
- **Eindeutige Namen:** Nur die Station heißt noch „Fertig“. Beim Schneiden steht „Zur Pizza“, in den Einstellungen „Schließen“.
- **Tresen:** Nach „Annehmen“ zählt ein zweiter Tipp darauf 0,3 Sekunden lang nicht, beim Kassieren genauso. Danach geht sofort die nächste Bestellung oder Pizza.

**Nicht dabei:** Ergebnisseite und neues Spielende (#108), Tagesabschluss, Pause-Menü, Schriftgrößen, Einführung (#123).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `geld`: Das Endbild hat Knöpfe.
- `tresen`: Ein Doppeltipp zählt einmal.
- `einstellungen`: „Schließen“ statt „Fertig“.
- `zutaten-schneiden`: „Zur Pizza“ statt „Fertig“.

## Impact

Endbild, Tresen, Texte, `docs/spielidee.md`, Tests.

## Annahmen

- Die Leertaste startet auf dem Endbild weiter ein neues Spiel.
- „Annehmen“ und Kassieren sperren sich nicht gegenseitig: Beides direkt nacheinander geht sofort.

# Proposal

## Why

Alle Handgriffe sind da, aber es ist egal, was auf der Pizza landet. Erst eine Bestellung gibt dem Auffangen und Ausweichen ein Ziel (Issue #4).

## What Changes

- **Bestellzettel:** Oben steht, was der Kunde will: Zutaten, Mengen und Backstufe. Er zählt beim Belegen mit.
- **Zuordnung:** Es wartet immer ein Kunde. Kommt seine Pizza in den Ofen, bleibt der Wunsch an ihr, und der nächste Kunde bestellt.
- **Ergebnis:** Beim Abfertigen zeigt das Spiel, was fehlt, falsch oder zu viel ist und ob die Backstufe stimmt.
- **Pfeil:** Er blinkt, solange die Pizza die gewünschte Backstufe hat, statt immer bei „Fertig“ und „Gut gebräunt“.

**Nicht dabei:** Geld und Preisabzug (Issue #5), ungeduldige Kunden, Figuren, steigender Schwierigkeitsgrad, fertige Grafik, Sound.

## Capabilities

### New Capabilities

- `bestellung`: Was Kunden bestellen, zu welcher Pizza das gehört und wie sie bewertet wird

### Modified Capabilities

- `pizza-backen`: Der Pfeil richtet sich nach dem Wunsch des Kunden

## Impact

Neue Regeln in `src/core/`, Kopfzeile und Ofen in der Spielszene, Texte.

## Annahmen

- Eine Bestellung hat zwei oder drei verschiedene Zutaten, je 1 oder 2 Stück.
- Jedes fehlende, falsche oder überzählige Stück ist ein Fehler.
- Nach dem Überladen bleibt die Bestellung. Eine rohe oder verkohlte Pizza beendet sie.

## Offene Fragen

- Passt es, dass der Pfeil jetzt den besten Moment zeigt und danach verschwindet?

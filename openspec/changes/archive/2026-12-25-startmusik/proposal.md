# Proposal

## Why

Die Musik setzt erst mit dem Spiel ein. Der PO wünscht sie schon auf dem Startbildschirm, sobald das Spiel geöffnet wird (Issue #32).

Browser erlauben Ton aber erst nach einer Berührung. Heute startet genau diese Berührung schon das Spiel.

## What Changes

- **Erste Berührung öffnet, zweite startet:** Beim Öffnen steht unter dem Titel „Tippen zum Öffnen“. Danach läuft die Musik, und Schalter und Starthinweis erscheinen.
- **Kein Umweg, wo er nicht nötig ist:** Erlaubt der Browser den Ton sofort oder ist die Musik ausgeschaltet, erscheint gleich der gewohnte Startbildschirm.
- **Nahtlos ins Spiel:** Die Musik läuft beim Spielstart einfach weiter.
- **Schalter wirkt sofort:** Auf dem Startbildschirm ist gleich zu hören, ob die Musik an ist.

Am Spielende blendet sie weiterhin aus, das nächste Spiel beginnt mit dem Anfang des Stücks.

**Nicht dabei:** Musik auf dem Endbild, eigenes Stück für den Startbildschirm, weicherer Neubeginn der Schleife.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `ton`: Musik beginnt auf dem Startbildschirm, ihr Schalter wirkt dort sofort
- `pizza-belegen`: Vor dem Startbildschirm steht bei Bedarf eine Berührung zum Öffnen

## Impact

Startbildschirm, Musik, Texte, Browser-Tests.

## Annahmen

- Als App aus dem App Store kann die Musik später ohne Berührung beginnen, dann entfällt der Zwischenschritt.

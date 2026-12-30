# Proposal

## Why

Beim Durchspielen kam Langeweile auf, weil die Kunden zu langsam kommen. Die Wellen am Sonntag kündigt nichts an. An 1.1 bis 1.3 kostet die falsche Bräunung Geld, ohne dass das Spiel es erklärt (Issue #100).

## What Changes

- **Tempo:** 1.1 bleibt. Ab 1.2 kommen die Kunden schneller:

  | Tag | bisher | neu |
  |---|---|---|
  | 1.2 | alle 30 s | alle 24 s |
  | 1.3 | alle 27 s | alle 20 s |
  | 1.4 | ein Paar alle 48 s | ein Paar alle 34 s |
  | 1.5 | alle 22 s | alle 15 s |
  | 1.6 | alle 20 s | alle 14 s |
  | 1.7 | Wellen, im Schnitt alle 23 s | Wellen, im Schnitt alle 13 s |

- **Tageskarte:** 1.3, 1.4 und 1.7 bekommen ein Feld „Herausforderung“.
- **Bräunung ab 1.4:** An 1.1 bis 1.3 wünscht sie niemand. Zart, klassisch und kross sind gleich gut, nur roh und verbrannt nicht.

**Nicht dabei:** Hinweise und Spielstand zurücksetzen (#101), eilige Kunden (#94), Großbestellung (#95), Restaurantkritik (#96), Vorspulen (#98). Kundenzahl, Preise, Ziele für die Sterne und das endlose Spiel bleiben gleich.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `woche-1`: Tempo, Gruppen, Bräunung
- `karte`: Herausforderung auf der Tageskarte

## Impact

Tage, Bestellungen, Ofen, Bestellzettel, Tageskarte, Texte, Tests, `docs/spielidee.md`.

## Annahmen

- 1.2, 1.5 und 1.6 bekommen kein Feld. Freitag und Samstag bekommen ihre Besonderheit erst mit #94 und #95.
- Gespeicherte Sterne bleiben.

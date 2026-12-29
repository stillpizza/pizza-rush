# Proposal

## Why

Während einer Runde kann der Spieler weder unterbrechen noch den Ton umstellen (Issue #49). Wer kurz weg muss, verliert Kunden und Pizzen. Danach folgen die Arbeitstage, dort gehört eine Pause dazu.

## What Changes

- **Pause-Knopf:** Er steht oben links unter dem Konto, beim Schneiden unten links neben „Fertig“. Am Desktop geht auch die Esc-Taste.
- **Pause-Menü:** Das Spiel steht still. Zu sehen sind die Schalter für Geräusche und Musik und ein grüner Knopf „Weiter“.
- **Automatische Pause:** Wer die App oder den Tab wechselt oder angerufen wird, findet bei der Rückkehr das Pause-Menü vor. Bisher lief das Spiel sofort weiter.

**Nicht dabei:** „Feierabend“ und Neustart. Wie eine Runde endet, klären wir mit den Arbeitstagen (Issue #78).

## Capabilities

### New Capabilities

- `pause`: Spiel anhalten und fortsetzen

### Modified Capabilities

- `ton`: Schalter auch im Pause-Menü
- `zutaten-schneiden`: Nach einer Unterbrechung geht es erst mit „Weiter“ weiter

## Impact

Spielszene, Konto, Ansicht beim Schneiden, Schalter, Texte, Tests, `docs/spielidee.md`.

## Annahmen

- Die Musik läuft in der Pause weiter, damit man den Schalter sofort hört.
- Nach „Weiter“ geht es ohne Countdown weiter.
- Das Konto wird etwas flacher. Beträge wie „−1 $“ erscheinen kurz unter dem Pause-Knopf.

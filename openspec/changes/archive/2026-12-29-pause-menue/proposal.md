# Proposal

## Why

Während einer Runde kann der Spieler weder unterbrechen noch den Ton umstellen oder neu anfangen (Issue #49). Wer kurz weg muss, verliert Kunden und Pizzen.

## What Changes

- **Pause-Knopf:** Er steht auf jeder Station ganz oben links, beim Schneiden nicht. Am Desktop geht auch die Esc-Taste.
- **Pause-Menü:** Das Spiel steht still. Zur Wahl stehen die Schalter für Geräusche und Musik, „Neu starten“, „Spiel beenden“ und „Weiter“.
- **Rückfrage:** „Neu starten“ und „Spiel beenden“ fragen erst „Bist du dir sicher?“. Danach beginnt das Spiel von vorn oder der Startbildschirm erscheint, beides ohne Ergebnis.
- **Automatische Pause:** Wer die App wechselt oder angerufen wird, findet bei der Rückkehr das Pause-Menü vor, auch beim Schneiden.
- **Konto als Tablet:** Es steht am Tresen zwischen den Kunden und ist nur dort zu sehen. Fehlt beim Zubereiten Geld für einen Boden, erscheint „Zu wenig Geld“.

**Nicht dabei:** Feierabend mit Abrechnung. Das kommt mit den Arbeitstagen (Issue #78).

## Capabilities

### New Capabilities

- `pause`: Spiel anhalten, fortsetzen, neu starten und beenden

### Modified Capabilities

- `geld`: Ort des Kontos
- `teig-ausrollen`: Hinweis bei zu wenig Geld
- `ton`: Schalter auch im Pause-Menü
- `zutaten-schneiden`: Nach einer Unterbrechung geht es erst mit „Weiter“ weiter

## Impact

Spielszene, Konto, Tresen, Schalter, Texte, ein neues Bild, Tests, `docs/spielidee.md`.

## Annahmen

- Was Boden, Zutaten und Extras kosten, ist erst am Tresen am neuen Stand zu sehen.
- Die Musik läuft in der Pause weiter, und nach „Weiter“ gibt es keinen Countdown.

# Proposal

## Why

Der PO hat die Hinweise aus 0.25.0 auf dem iPhone geprüft. „Zu viel drauf“ kommt erst, wenn der Fehler schon passiert ist, und die Symbole bei „So schneidest du“ sind nicht eindeutig (Issue #109).

## What Changes

- **Zu viel:** Der Hinweis kommt, bevor die Portion landet. Sie geht zurück in die Schale und kostet nichts. Er heißt jetzt „Das wäre zu viel“.
- **Schneiden:** Statt drei ganzer Zutaten zeigt der Hinweis eine kurze Bewegung, die sich wiederholt: Ein Wisch zerteilt eine Tomate, „+1“. Ein zweiter, langer Wisch zerteilt Pilz und Zwiebel, „+1“ und „+2“.

**Nicht dabei:** Schutz nach dem ersten Mal, Herunternehmen von der Pizza, Änderungen an den übrigen fünf Hinweisen, am Schneiden selbst oder an den Preisen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `hinweise`: Zeitpunkt und Text bei „zu viel“, Bild beim Schneiden
- `pizza-belegen`: Beim ersten Mal bleibt eine Portion zu viel in der Schale

## Impact

Hinweise, Zubereiten, Texte, Tests.

## Annahmen

- Nur beim ersten Mal. Wer die Portion danach wieder auflegt, bekommt sie auf die Pizza.
- Beim langen Wisch steht am Pilz „+1“ und an der Zwiebel „+2“, weil im Spiel erst die zweite Zutat doppelt zählt.
- Wer einen Hinweis schon kennt, sieht ihn nicht noch einmal.

## Why

Wer Neues aus späteren Tagen testen will, muss heute erst alle Tage davor schaffen und warten, bis im Spiel etwas passiert. Ein Entwicklermodus macht beides schneller (#181).

## What Changes

- In den Einstellungen gibt es den Schalter „Entwicklermodus“, anfangs aus. Er gilt, bis der Spieler die App oder den Tab schließt.
- Ist er an, sind alle sieben Tage offen und zeigen mindestens einen Stern.
- Ist er an, steht auf allen vier Stationen rechts in der Mitte ein Knopf zum Vorspulen. Ein Tipp schaltet auf doppeltes Tempo, ein zweiter zurück.

Annahmen, der PO kann sie bei der Freigabe ändern:

- **Der echte Spielstand bleibt unberührt.** Im Entwicklermodus zählen weder Sterne noch Highscore noch „Letzte Spiele“. Nach dem Ausschalten ist alles wie vorher.
- **Beim Schneiden läuft das Spiel normal.** Dort gibt es den Knopf nicht, und die Zutaten flögen sonst doppelt so schnell.
- **Jedes Spiel beginnt mit normalem Tempo.**

Nicht dabei: Vorspulen für alle Spieler (#98), andere Geschwindigkeiten, weitere Werkzeuge zum Testen.

## Capabilities

### New Capabilities

- `entwicklermodus`: Schalter, freie Tage und Vorspulen

### Modified Capabilities

- `karte`: Im Entwicklermodus ist jeder Tag offen
- `highscore`: Spiele im Entwicklermodus zählen nicht

## Impact

Einstellungen, Karte, die vier Stationen und was auf dem Gerät gespeichert wird.

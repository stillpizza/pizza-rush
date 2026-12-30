# Proposal

## Why

Wer zum ersten Mal spielt, erfährt manches erst durch einen Fehler: was Schimmel anrichtet, dass Schnitte oder Extras fehlten, was die Bräunung bedeutet. Außerdem bleibt der Fortschritt für immer erhalten, neu anfangen geht nicht (Issue #101).

## What Changes

- **Vier Hinweise,** jeder nur einmal, nur an Arbeitstagen. Das Spiel hält an, mit „OK“ geht es weiter:

  | Hinweis | Wann |
  |---|---|
  | Schimmel | der erste fliegt ins Bild |
  | Bräunung | ab 1.4, die erste Pizza ist im Ofen zu sehen |
  | Schneiden | eine ganz ungeschnittene Pizza soll eingepackt werden |
  | Extras | alle bestellten Extras fehlen beim Einpacken, danach blinken sie |

- **Startbildschirm:** Aus „Story“ wird „Neues Spiel starten“. Mit Fortschritt steht darüber „Story fortsetzen“, und ein neues Spiel fragt vorher nach.
- **Neues Spiel:** Sterne und Hinweise sind wieder wie beim allerersten Mal.

**Nicht dabei:** mehrere Spielstände, Hinweise im endlosen Spiel oder wenn nur ein Teil fehlt. Tempo, Preise und Ziele bleiben gleich.

## Capabilities

### New Capabilities

- `hinweise`: kurze Erklärungen beim ersten Mal

### Modified Capabilities

- `pizza-belegen`: Knöpfe auf dem Startbildschirm
- `karte`: Fortschritt, neues Spiel
- `pizza-fertigmachen`: Einpacken mit Hinweis
- `pause`, `ton`: nur der Name des Knopfs

## Impact

Startbildschirm, Spielstand, Spielszene, Texte, Tests.

## Annahmen

- Fortschritt heißt: mindestens ein Stern.
- Wer schon Sterne hat, sieht jeden Hinweis beim nächsten Anlass einmal.
- Fehlen Schnitte und Extras, kommt zuerst der Hinweis zum Schneiden, beim nächsten „Einpacken“ der zu den Extras.

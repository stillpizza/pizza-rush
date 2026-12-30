# hinweise Specification

## Purpose

Vier Hinweise erklären dem Spieler etwas genau dann, wenn es ihm an einem Arbeitstag zum ersten Mal begegnet oder er es zum ersten Mal vergisst: Schimmel, Bräunung, Schneiden und Extras.

## Requirements

### Requirement: Hinweis hält das Spiel an
Ein Hinweis SHALL in der Mitte des Bildes stehen, mit Überschrift, Bild, kurzem Text und dem Knopf „OK“. Solange er zu sehen ist, SHALL das Spiel stillstehen. Nur „OK“ oder die Leertaste SHALL ihn schließen, frühestens nach 0,4 Sekunden. Danach SHALL das Spiel dort weitergehen, wo es stand.

#### Scenario: Nichts läuft weiter
- **WHEN** ein Hinweis 60 Sekunden lang zu sehen ist und der Spieler dann „OK“ antippt
- **THEN** sind Ofen, Kunden, Vorrat und Konto wie vorher, und niemand ist dazugekommen

#### Scenario: Daneben getippt
- **WHEN** ein Hinweis zu sehen ist und der Spieler daneben tippt oder die Taste 1 oder Esc drückt
- **THEN** bleibt er stehen, und dahinter ändert sich nichts

#### Scenario: Gerade erst erschienen
- **WHEN** der Spieler innerhalb von 0,4 Sekunden nach dem Erscheinen auf „OK“ tippt
- **THEN** bleibt der Hinweis stehen

#### Scenario: App gewechselt
- **WHEN** ein Hinweis zu sehen ist und der Spieler die App wechselt und zurückkommt
- **THEN** ist der Hinweis noch da, und ein Tipp auf „OK“ genügt

### Requirement: Jeder Hinweis kommt nur einmal
Jeder Hinweis SHALL je Spielstand nur einmal erscheinen, bis „OK“ gedrückt ist. Im endlosen Spiel SHALL es keine Hinweise geben.

#### Scenario: Neu geladen
- **WHEN** der Spieler den Hinweis zum Schimmel mit „OK“ geschlossen hat, die Seite neu lädt und am Tag 1.2 wieder Schimmel fliegt
- **THEN** erscheint kein Hinweis

#### Scenario: Tag neu gestartet
- **WHEN** der Spieler nach dem Hinweis zum Schneiden den Tag neu startet und wieder eine ungeschnittene Pizza einpackt
- **THEN** ist sie sofort eingepackt

#### Scenario: Endloses Spiel
- **WHEN** im endlosen Spiel zum ersten Mal Schimmel fliegt und der Spieler eine ungeschnittene Pizza ohne bestelltes Extra einpackt
- **THEN** erscheint kein Hinweis

#### Scenario: Schon weiter in der Story
- **WHEN** ein Spieler aus einer früheren Version schon alle sieben Tage geschafft hat und am Tag 1.5 zum ersten Mal wieder eine Pizza im Ofen sieht
- **THEN** erscheint der Hinweis zur Bräunung

### Requirement: Hinweis zum Schimmel
Fliegt an einem Arbeitstag zum ersten Mal Schimmel ins Bild, SHALL „Achtung, Schimmel!“ erscheinen, mit dem Text „Nicht treffen! Sonst verlierst du von jeder Zutat eine Portion.“

#### Scenario: Erster Schimmel
- **WHEN** am Tag 1.2 beim Schneiden der erste Schimmel ins Bild fliegt
- **THEN** erscheint der Hinweis, bevor der Spieler ihn treffen kann, und nach „OK“ fliegt der Schimmel weiter

#### Scenario: Mitten im Wisch
- **WHEN** der Spieler gerade wischt und der Hinweis erscheint
- **THEN** endet der Wisch, und nach „OK“ schneidet erst ein neuer

### Requirement: Hinweis zur Bräunung
Sieht der Spieler ab Tag 1.4 zum ersten Mal den Ofen mit einer Pizza darin, SHALL „Bräunung nach Wunsch“ erscheinen. Der Hinweis SHALL die Zeichen für zart, klassisch und kross mit Namen zeigen und erklären, dass der Wunsch auf dem Tacho grün ist und die Pizza heraus soll, wenn der Zeiger dort steht.

#### Scenario: Erste Pizza am Donnerstag
- **WHEN** der Spieler am Tag 1.4 die erste Pizza in den Ofen schiebt und zum Ofen wechselt
- **THEN** erscheint der Hinweis, und die Pizza backt erst nach „OK“ weiter

#### Scenario: Vorher nicht
- **WHEN** der Spieler am Tag 1.3 eine Pizza im Ofen ansieht
- **THEN** erscheint kein Hinweis

### Requirement: Hinweis zum Schneiden
Will der Spieler an einem Arbeitstag zum ersten Mal eine Pizza ohne einen einzigen Schnitt einpacken, SHALL „Noch nicht geschnitten“ erscheinen. Der Hinweis SHALL nennen, wie viele Stücke der Kunde möchte und wie man schneidet. Nach „OK“ SHALL die Pizza noch daliegen.

#### Scenario: Ungeschnitten
- **WHEN** am Tag 1.1 4 Stücke bestellt sind und der Spieler die ungeschnittene Pizza einpacken will
- **THEN** erscheint der Hinweis mit „4 Stücke“, und nach „OK“ liegt die Pizza noch da

#### Scenario: Trotzdem einpacken
- **WHEN** der Spieler nach „OK“ noch einmal „Einpacken“ antippt, ohne zu schneiden
- **THEN** ist die Pizza ungeschnitten eingepackt

#### Scenario: Ein Schnitt fehlt
- **WHEN** 6 Stücke bestellt sind, zwei Schnitte gesetzt sind und der Spieler zum ersten Mal „Einpacken“ antippt
- **THEN** ist die Pizza sofort eingepackt

### Requirement: Hinweis zu den Extras
Will der Spieler an einem Arbeitstag zum ersten Mal eine Pizza einpacken, auf der alle bestellten Extras fehlen, SHALL „Da fehlt noch etwas“ erscheinen, mit Bild und Namen der bestellten Extras. Nach „OK“ SHALL die Pizza noch daliegen, und die bestellten Extras SHALL etwa 2 Sekunden lang blinken. Fehlen auch alle Schnitte, SHALL zuerst nur der Hinweis zum Schneiden kommen.

#### Scenario: Basilikum vergessen
- **WHEN** am Tag 1.3 Basilikum bestellt ist und der Spieler die geschnittene Pizza ohne Extra einpacken will
- **THEN** erscheint der Hinweis mit Basilikum, und nach „OK“ blinkt nur das Basilikum, und die Pizza liegt noch da

#### Scenario: Falsches Extra
- **WHEN** Basilikum bestellt ist, nur Rucola auf der Pizza liegt und der Spieler sie zum ersten Mal einpacken will
- **THEN** erscheint der Hinweis mit Basilikum

#### Scenario: Eins von zwei
- **WHEN** Rucola und Knoblauchöl bestellt sind, nur der Rucola auf der Pizza liegt und der Spieler „Einpacken“ antippt
- **THEN** ist die Pizza sofort eingepackt, und der Hinweis kommt bei einer späteren Pizza

#### Scenario: Beides vergessen
- **WHEN** bei der ersten Pizza mit bestelltem Extra Schnitte und Extra fehlen und der Spieler „Einpacken“, „OK“ und noch einmal „Einpacken“ antippt
- **THEN** erscheint erst der Hinweis zum Schneiden und dann der zu den Extras

# hinweise Specification

## Purpose

Sieben Hinweise erklären dem Spieler etwas genau dann, wenn es ihm an einem Arbeitstag zum ersten Mal begegnet oder er es zum ersten Mal vergisst: überzählige und fehlende Zutaten, das Schneiden der Zutaten, Schimmel, Bräunung, das Schneiden der Pizza und Extras.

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

### Requirement: Hinweis zu fehlenden Zutaten
Will der Spieler an einem Arbeitstag zum ersten Mal eine Pizza in den Ofen bringen, auf der mindestens eine bestellte Portion fehlt, SHALL „Zu wenig drauf“ erscheinen. Der Hinweis SHALL jede fehlende Zutat mit Bild und Zahl zeigen, etwa „1 von 2“, und nennen, dass der Kunde für jede fehlende Portion 2 $ weniger zahlt, dass es weniger Trinkgeld gibt und dass man noch nachlegen kann. Nach „OK“ SHALL die Pizza unverändert auf der Arbeitsfläche liegen.

#### Scenario: Eine Tomate fehlt
- **WHEN** am Tag 1.1 2 Tomaten und 1 Käse bestellt sind, 1 Tomate und 1 Käse auf der Pizza liegen und der Spieler „In den Ofen“ antippt
- **THEN** erscheint der Hinweis mit der Tomate und „1 von 2“, und nach „OK“ liegt die Pizza noch da, und der Ofen ist leer

#### Scenario: Nachgelegt
- **WHEN** der Spieler nach „OK“ die zweite Tomate auflegt und „In den Ofen“ antippt
- **THEN** liegt die Pizza im Ofen

#### Scenario: Trotzdem backen
- **WHEN** der Spieler nach „OK“ gleich noch einmal „In den Ofen“ antippt
- **THEN** liegt die Pizza ohne die zweite Tomate im Ofen

#### Scenario: Zwei Zutaten fehlen
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, nur 1 Tomate auf der Pizza liegt und der Spieler sie zum ersten Mal in den Ofen bringen will
- **THEN** zeigt der Hinweis die Tomate mit „1 von 2“ und den Käse mit „0 von 1“

#### Scenario: Doppelt angetippt oder Leertaste
- **WHEN** eine Portion fehlt und der Spieler zum ersten Mal die Pizza doppelt antippt oder die Leertaste drückt
- **THEN** erscheint der Hinweis ebenso

#### Scenario: Noch nichts darauf
- **WHEN** auf der Pizza keine Zutat liegt und der Spieler „In den Ofen“ antippt
- **THEN** erscheint kein Hinweis

### Requirement: Hinweis zu überzähligen Zutaten
Landet an einem Arbeitstag zum ersten Mal eine Portion auf der Pizza, die nicht bestellt ist oder über die bestellte Menge hinausgeht, SHALL sofort „Zu viel drauf“ erscheinen. Der Hinweis SHALL diese Zutat mit Bild zeigen, dazu etwa „2 statt 1“ oder „nicht bestellt“, und nennen, dass der Kunde für jede Portion zu viel 2 $ weniger zahlt, dass es weniger Trinkgeld gibt und dass Herunternehmen nicht geht. Nach „OK“ SHALL die Portion auf der Pizza bleiben.

#### Scenario: Zweiter Käse
- **WHEN** am Tag 1.1 1 Käse bestellt ist und ein zweiter auf der Pizza landet
- **THEN** erscheint der Hinweis mit dem Käse und „2 statt 1“, und nach „OK“ steht auf dem Zettel „2/1“

#### Scenario: Nicht bestellt
- **WHEN** am Tag 1.1 kein Pilz bestellt ist und einer auf der Pizza landet
- **THEN** erscheint der Hinweis mit dem Pilz und „nicht bestellt“

#### Scenario: Genau richtig
- **WHEN** 2 Tomaten bestellt sind und die zweite landet
- **THEN** erscheint kein Hinweis

#### Scenario: Zu viel und zu wenig
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, der Spieler zwei Käse und keine Tomate auflegt, „OK“ antippt und dann „In den Ofen“
- **THEN** erscheint erst der Hinweis zum Käse und dann der zu den fehlenden Tomaten mit „0 von 2“

#### Scenario: Endloses Spiel
- **WHEN** der Spieler im endlosen Spiel zum ersten Mal eine nicht bestellte Zutat auflegt und die Pizza unvollständig in den Ofen bringt
- **THEN** erscheint kein Hinweis

### Requirement: Hinweis zum Schneiden der Zutaten
Öffnet der Spieler an einem Arbeitstag zum ersten Mal die Seite zum Schneiden, SHALL „So schneidest du“ erscheinen, bevor etwas fliegt. Der Hinweis SHALL drei Zutaten mit „+1“, „+2“ und „+2“ zeigen und erklären, dass man wischt oder doppelt antippt, dass mehrere in einem Wisch mehr bringen und dass nichts mehr kommt, wenn alle Schalen voll sind.

#### Scenario: Erstes Schneiden
- **WHEN** der Spieler am Tag 1.2 zum ersten Mal „Mehr Zutaten“ oder eine leere Schale antippt
- **THEN** erscheint der Hinweis, noch keine Zutat ist zu sehen, und nach „OK“ fliegen die ersten hoch

#### Scenario: Zweites Schneiden
- **WHEN** der Spieler den Hinweis mit „OK“ geschlossen hat, zum Zubereiten zurückkehrt und wieder schneidet
- **THEN** erscheint kein Hinweis, und sofort fliegen Zutaten hoch

#### Scenario: Schimmel danach
- **WHEN** der Spieler den Hinweis geschlossen hat und danach der erste Schimmel ins Bild fliegt
- **THEN** erscheint der Hinweis zum Schimmel

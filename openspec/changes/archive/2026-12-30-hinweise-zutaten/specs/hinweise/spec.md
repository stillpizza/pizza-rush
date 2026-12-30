## ADDED Requirements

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

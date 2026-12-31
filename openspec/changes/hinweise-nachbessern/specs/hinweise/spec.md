## MODIFIED Requirements

### Requirement: Hinweis zu überzähligen Zutaten
Will der Spieler an einem Arbeitstag zum ersten Mal eine Portion auflegen, die zu viel oder nicht bestellt ist, SHALL „Das wäre zu viel“ erscheinen, bevor sie landet. Der Hinweis SHALL die Zutat mit Bild zeigen und nennen, dass der Kunde für jede Portion zu viel 2 $ weniger zahlt, dass es weniger Trinkgeld gibt und dass diese Portion zurück in die Schale kommt. Pizza, Vorrat und Konto SHALL unverändert bleiben.

#### Scenario: Zweiter Käse
- **WHEN** am Tag 1.1 1 Käse bestellt ist, einer auf der Pizza liegt und der Spieler einen zweiten auflegen will
- **THEN** erscheint der Hinweis mit dem Käse und „nur 1 bestellt“, und nach „OK“ steht auf dem Zettel „1/1“

#### Scenario: Nicht bestellt
- **WHEN** am Tag 1.1 kein Pilz bestellt ist und der Spieler einen auf die Pizza zieht oder seine Schale doppelt antippt
- **THEN** erscheint der Hinweis mit dem Pilz und „nicht bestellt“, und nach „OK“ liegt kein Pilz auf der Pizza, und das Konto ist unverändert

#### Scenario: Trotzdem auflegen
- **WHEN** der Spieler nach „OK“ dieselbe Zutat noch einmal auflegt
- **THEN** landet sie auf der Pizza, und es erscheint kein Hinweis

#### Scenario: Genau richtig
- **WHEN** 2 Tomaten bestellt sind und der Spieler die zweite auflegt
- **THEN** landet sie auf der Pizza, und es erscheint kein Hinweis

#### Scenario: Zu viel und zu wenig
- **WHEN** 2 Tomaten und 1 Käse bestellt sind, der Spieler einen Käse auflegt, einen zweiten auflegen will, „OK“ antippt und dann „In den Ofen“
- **THEN** erscheint erst der Hinweis zum Käse und dann der zu den fehlenden Tomaten mit „0 von 2“

#### Scenario: Endloses Spiel
- **WHEN** der Spieler im endlosen Spiel zum ersten Mal eine nicht bestellte Zutat auflegt und die Pizza unvollständig in den Ofen bringt
- **THEN** landet die Zutat auf der Pizza, und es erscheint kein Hinweis

### Requirement: Hinweis zum Schneiden der Zutaten
Öffnet der Spieler an einem Arbeitstag zum ersten Mal die Seite zum Schneiden, SHALL „So schneidest du“ erscheinen, bevor etwas fliegt. Eine Bewegung SHALL zeigen, was ein kurzer und was ein langer Wisch bringt, und sich etwa alle 3 Sekunden wiederholen. Der Text SHALL erklären, dass man wischt oder doppelt antippt, dass mehrere in einem Wisch mehr bringen und dass bei vollen Schalen nichts mehr kommt.

#### Scenario: Erstes Schneiden
- **WHEN** der Spieler am Tag 1.2 zum ersten Mal „Mehr Zutaten“ oder eine leere Schale antippt
- **THEN** erscheint der Hinweis, noch keine Zutat fliegt, und nach „OK“ fliegen die ersten hoch

#### Scenario: Bewegung
- **WHEN** der Hinweis erscheint
- **THEN** zerteilt ein kurzer Wisch eine Tomate mit „+1“ und danach ein einziger langer Wisch einen Pilz mit „+1“ und eine Zwiebel mit „+2“
- **AND** nach 2 Sekunden sind alle drei zerteilt, und eine Spur verbindet Pilz und Zwiebel

#### Scenario: Gleiches Tempo auf jedem Gerät
- **WHEN** der Hinweis auf einem Gerät mit 60 Hz und auf einem mit 120 Hz zu sehen ist
- **THEN** dauert die Bewegung auf beiden gleich lang

#### Scenario: Zweites Schneiden
- **WHEN** der Spieler den Hinweis mit „OK“ geschlossen hat, zum Zubereiten zurückkehrt und wieder schneidet
- **THEN** erscheint kein Hinweis, und sofort fliegen Zutaten hoch

#### Scenario: Schimmel danach
- **WHEN** der Spieler den Hinweis geschlossen hat und danach der erste Schimmel ins Bild fliegt
- **THEN** erscheint der Hinweis zum Schimmel

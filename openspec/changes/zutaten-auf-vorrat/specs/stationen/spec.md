# Spec Delta

## MODIFIED Requirements

### Requirement: Station wechseln
Unten im Bild SHALL während des Spiels je ein großer Knopf für Tresen, Zubereiten und Ofen stehen, außer beim Schneiden. Eine Berührung SHALL sofort zu dieser Station wechseln, am Desktop auch die Tasten 1, 2 und 3.

#### Scenario: Antippen
- **WHEN** der Spieler am Tresen den Knopf „Ofen“ berührt
- **THEN** ist der Ofen zu sehen, noch bevor er loslässt, und der Knopf „Ofen“ ist hervorgehoben

#### Scenario: Taste
- **WHEN** der Spieler die Taste 2 drückt
- **THEN** ist die Station Zubereiten zu sehen

#### Scenario: Spielbeginn
- **WHEN** ein Spiel beginnt
- **THEN** ist der Tresen zu sehen

### Requirement: Andere Stationen laufen weiter
Pizzen im Ofen und die Geduld der Kunden SHALL auf jeder Station und beim Schneiden weiterlaufen. Zutaten SHALL nur fliegen, solange der Spieler schneidet.

#### Scenario: Backen geht weiter
- **WHEN** eine Pizza in den Ofen kommt und der Spieler 6 Sekunden am Tresen bleibt
- **THEN** ist sie eine Backstufe weiter

#### Scenario: Zutaten warten
- **WHEN** 6 Tomaten in der Schale liegen und der Spieler für 5 Sekunden zum Tresen wechselt
- **THEN** liegen nach seiner Rückkehr weiterhin 6 in der Schale

#### Scenario: Backen beim Schneiden
- **WHEN** eine Pizza in den Ofen kommt und der Spieler danach 6 Sekunden lang schneidet
- **THEN** ist sie eine Backstufe weiter, und die Kunden haben 6 Sekunden länger gewartet

#### Scenario: Teig bleibt liegen
- **WHEN** ein ausgerollter Teig mit Sauce und einer Zutat bereitliegt und der Spieler zum Ofen und zurück wechselt
- **THEN** liegt der Teig unverändert da

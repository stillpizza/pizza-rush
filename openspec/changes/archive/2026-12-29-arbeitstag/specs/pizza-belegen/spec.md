# Spec Delta

## MODIFIED Requirements

### Requirement: Spiel starten
Der Startbildschirm SHALL die Knöpfe „Story“ und „Endloses Spiel“ und die Versionsnummer zeigen. „Story“ oder die Leertaste SHALL einen Arbeitstag beginnen, „Endloses Spiel“ ein Spiel ohne festes Ende.

#### Scenario: Start per Tippen oder Taste
- **WHEN** der Spieler auf dem Startbildschirm „Story“ oder „Endloses Spiel“ antippt oder die Leertaste drückt
- **THEN** ist der Tresen mit dem ersten Kunden zu sehen, oben hängt noch kein Bestellzettel, und unten stehen die vier Stationen

#### Scenario: Daneben getippt
- **WHEN** der Spieler auf dem Startbildschirm neben die Knöpfe und Schalter tippt
- **THEN** beginnt kein Spiel

#### Scenario: Endloses Spiel
- **WHEN** der Spieler „Endloses Spiel“ antippt und 8 Pizzen verkauft
- **THEN** kommen weiter Kunden, und es erscheint kein Tagesabschluss

#### Scenario: Versionsnummer
- **WHEN** der Startbildschirm zu sehen ist
- **THEN** steht unten „Version“ mit einer Nummer und dahinter in Klammern der kurze Commit, aus dem das Spiel gebaut wurde

### Requirement: Spiel öffnen
Darf der Browser noch keinen Ton abspielen und ist die Musik an, SHALL das Spiel zuerst um eine Berührung zum Öffnen bitten.

#### Scenario: Erste Berührung
- **WHEN** „Tippen zum Öffnen“ zu sehen ist und der Spieler tippt oder die Leertaste drückt
- **THEN** erscheint der Startbildschirm mit seinen Knöpfen und Schaltern, und es beginnt noch kein Spiel

#### Scenario: Musik ausgeschaltet
- **WHEN** der Spieler die Musik früher ausgeschaltet hat und die Seite öffnet
- **THEN** erscheint gleich der Startbildschirm, und schon der erste Tipp auf „Story“ beginnt den Arbeitstag

#### Scenario: Ton schon erlaubt
- **WHEN** der Browser beim Öffnen sofort Ton erlaubt
- **THEN** erscheint gleich der Startbildschirm, und die Musik läuft ohne Berührung

#### Scenario: Kein Ton möglich
- **WHEN** der Browser gar keinen Ton abspielen kann
- **THEN** erscheint gleich der Startbildschirm

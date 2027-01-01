## MODIFIED Requirements

### Requirement: Spiel starten
Ohne Fortschritt SHALL der Startbildschirm die Knöpfe „Neues Spiel“ und „Endloses Spiel“ zeigen. Hat mindestens ein Tag einen Stern, SHALL darüber „Story fortsetzen“ stehen. „Story fortsetzen“ SHALL die Karte öffnen, „Neues Spiel“ die Karte eines neuen Spiels, „Endloses Spiel“ ein Spiel ohne festes Ende beginnen. Die Leertaste SHALL die Story fortsetzen oder, ohne Fortschritt, ein neues Spiel starten. Unten SHALL die Versionsnummer stehen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** noch kein Tag einen Stern hat und der Spieler „Neues Spiel“ antippt oder die Leertaste drückt
- **THEN** ist ohne Rückfrage die Karte von Woche 1 mit „0/21“ zu sehen

#### Scenario: Story fortsetzen
- **WHEN** 1.1 drei Sterne hat und der Spieler „Story fortsetzen“ antippt oder die Leertaste drückt
- **THEN** ist die Karte mit „3/21“ zu sehen, und 1.2 pulsiert

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Neues Spiel“ ohne Fortschritt oder „Story fortsetzen“ schnell zweimal antippt
- **THEN** ist die Karte zu sehen, und keine Tageskarte ist offen

#### Scenario: Daneben getippt
- **WHEN** der Spieler auf dem Startbildschirm neben die Knöpfe tippt
- **THEN** beginnt kein Spiel

#### Scenario: Endloses Spiel
- **WHEN** der Spieler „Endloses Spiel“ antippt und 8 Pizzen verkauft
- **THEN** beginnt es am Tresen mit dem ersten Kunden und ohne Bestellzettel, es kommen weiter Kunden, und es erscheint kein Tagesabschluss

#### Scenario: Versionsnummer
- **WHEN** der Startbildschirm zu sehen ist
- **THEN** steht unten „Version“ mit einer Nummer und dahinter in Klammern der kurze Commit, aus dem das Spiel gebaut wurde

### Requirement: Spiel öffnen
Darf der Browser noch keinen Ton abspielen und ist die Musik an, SHALL das Spiel zuerst um eine Berührung zum Öffnen bitten.

#### Scenario: Erste Berührung
- **WHEN** „Tippen zum Öffnen“ zu sehen ist und der Spieler tippt oder die Leertaste drückt
- **THEN** erscheint der Startbildschirm mit seinen Knöpfen, und es beginnt noch kein Spiel

#### Scenario: Musik ausgeschaltet
- **WHEN** der Spieler die Musik früher ausgeschaltet hat und die Seite öffnet
- **THEN** erscheint gleich der Startbildschirm, und schon der erste Tipp auf „Neues Spiel“ oder „Story fortsetzen“ öffnet die Karte

#### Scenario: Ton schon erlaubt
- **WHEN** der Browser beim Öffnen sofort Ton erlaubt
- **THEN** erscheint gleich der Startbildschirm, und die Musik läuft ohne Berührung

#### Scenario: Kein Ton möglich
- **WHEN** der Browser gar keinen Ton abspielen kann
- **THEN** erscheint gleich der Startbildschirm

### Requirement: Neues Spiel mit Rückfrage
Gibt es schon einen Stern, SHALL „Neues Spiel“ zuerst fragen: „Bist du dir sicher?“, mit dem Hinweis, dass alle Sterne und geschafften Tage verloren gehen. Erst nach „Ja, neues Spiel starten“ SHALL ein neues Spiel beginnen. „Nein, zurück“ oder die Esc-Taste SHALL zum Startbildschirm zurückführen.

#### Scenario: Neu anfangen
- **WHEN** 1.1 bis 1.3 geschafft sind und der Spieler „Neues Spiel“ und „Ja, neues Spiel starten“ antippt
- **THEN** ist die Karte wie beim ersten Mal zu sehen: „0/21“, 1.1 pulsiert, die übrigen Tage sind grau, und der Food Truck steht bei 1.1

#### Scenario: Doch nicht
- **WHEN** die Rückfrage zu sehen ist und der Spieler „Nein, zurück“ antippt oder Esc drückt
- **THEN** ist der Startbildschirm mit „Story fortsetzen“ zu sehen, und alle Sterne sind noch da

#### Scenario: Schnell getippt
- **WHEN** der Spieler „Neues Spiel“ schnell zweimal antippt oder bei der Rückfrage daneben tippt oder die Leertaste drückt
- **THEN** ist die Rückfrage zu sehen, und der Fortschritt ist unverändert

## ADDED Requirements

### Requirement: Freier Blick auf den Food Truck
Auf dem Startbildschirm SHALL nur der oberste Knopf grün sein, und kein Knopf SHALL den Food Truck oder die Kunden verdecken.

#### Scenario: Mit Fortschritt
- **WHEN** mindestens ein Tag einen Stern hat und der Startbildschirm zu sehen ist
- **THEN** ist „Story fortsetzen“ grün, „Neues Spiel“ und „Endloses Spiel“ stehen hell darunter, und alle Räder und Kunden sind ganz zu sehen

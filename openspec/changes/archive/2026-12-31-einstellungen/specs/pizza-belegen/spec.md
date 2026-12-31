## MODIFIED Requirements

### Requirement: Spiel starten
Ohne Fortschritt SHALL der Startbildschirm die Knöpfe „Neues Spiel starten“ und „Endloses Spiel“ zeigen. Hat mindestens ein Tag einen Stern, SHALL darüber „Story fortsetzen“ stehen. „Story fortsetzen“ SHALL die Karte öffnen, „Neues Spiel starten“ die Karte eines neuen Spiels, „Endloses Spiel“ ein Spiel ohne festes Ende beginnen. Die Leertaste SHALL die Story fortsetzen oder, ohne Fortschritt, ein neues Spiel starten. Unten SHALL die Versionsnummer stehen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** noch kein Tag einen Stern hat und der Spieler „Neues Spiel starten“ antippt oder die Leertaste drückt
- **THEN** ist ohne Rückfrage die Karte von Woche 1 mit „0/21“ zu sehen

#### Scenario: Story fortsetzen
- **WHEN** 1.1 drei Sterne hat und der Spieler „Story fortsetzen“ antippt oder die Leertaste drückt
- **THEN** ist die Karte mit „3/21“ zu sehen, und 1.2 pulsiert

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Neues Spiel starten“ ohne Fortschritt oder „Story fortsetzen“ schnell zweimal antippt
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
- **THEN** erscheint gleich der Startbildschirm, und schon der erste Tipp auf „Neues Spiel starten“ oder „Story fortsetzen“ öffnet die Karte

#### Scenario: Ton schon erlaubt
- **WHEN** der Browser beim Öffnen sofort Ton erlaubt
- **THEN** erscheint gleich der Startbildschirm, und die Musik läuft ohne Berührung

#### Scenario: Kein Ton möglich
- **WHEN** der Browser gar keinen Ton abspielen kann
- **THEN** erscheint gleich der Startbildschirm

### Requirement: Pizza aus den Schalen belegen
Liegt ein Boden mit Sauce bereit, SHALL der Spieler eine Portion auf die Pizza bringen, indem er sie aus ihrer Schale dorthin zieht oder die Schale innerhalb von 0,4 Sekunden zweimal antippt. Auf eine Pizza SHALL höchstens 8 Portionen passen. Kommt zu einer Portion, die zu viel oder nicht bestellt ist, ein Hinweis (siehe `hinweise`), SHALL sie dieses eine Mal in der Schale bleiben.

#### Scenario: Ziehen
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler aus einer Schale mit 4 Portionen Tomate eine auf die Pizza zieht und loslässt
- **THEN** verteilt sich eine Portion Tomatenscheiben auf der Pizza, und in der Schale sind noch 3

#### Scenario: Doppelt angetippt
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler die Schale mit dem Käse doppelt antippt
- **THEN** verteilt sich eine Portion geriebener Käse auf der Pizza, und in der Schale ist eine weniger

#### Scenario: Daneben losgelassen
- **WHEN** der Spieler eine Zutat neben der Pizza loslässt
- **THEN** kehrt sie in ihre Schale zurück, und der Vorrat bleibt gleich

#### Scenario: Boden noch nicht fertig
- **WHEN** kein Teig da ist, er noch nicht ausgerollt ist oder die Sauce fehlt
- **THEN** sind keine Schalen zu sehen, sondern Teigballenbox und Topf

#### Scenario: Pizza ist voll
- **WHEN** auf der Pizza 8 Portionen liegen und der Spieler noch eine auflegen will
- **THEN** bleibt sie in der Schale, kurz steht „Mehr passt nicht drauf“ da, und die Pizza bleibt, wie sie ist

#### Scenario: Zu viel, schon erklärt
- **WHEN** 1 Käse bestellt ist, der Spieler den Hinweis dazu schon kennt und er einen zweiten auflegt
- **THEN** landet er auf der Pizza, und in der Schale ist eine Portion weniger

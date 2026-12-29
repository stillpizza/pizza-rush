# pizza-belegen Specification

## Purpose

Beschreibt, wie der Spieler die Pizza aus dem Vorrat belegt, wie viel darauf passt und woran er erkennt, dass Zutaten fehlen.

## Requirements

### Requirement: Spiel starten
Der Startbildschirm SHALL die Knöpfe „Story“ und „Endloses Spiel“ und die Versionsnummer zeigen. „Story“ oder die Leertaste SHALL die Karte öffnen, „Endloses Spiel“ ein Spiel ohne festes Ende beginnen.

#### Scenario: Start per Tippen oder Taste
- **WHEN** der Spieler auf dem Startbildschirm „Story“ antippt oder die Leertaste drückt
- **THEN** ist die Karte von Woche 1 zu sehen

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Story“ schnell zweimal antippt
- **THEN** ist die Karte zu sehen, und keine Tageskarte ist offen

#### Scenario: Daneben getippt
- **WHEN** der Spieler auf dem Startbildschirm neben die Knöpfe und Schalter tippt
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
- **THEN** erscheint der Startbildschirm mit seinen Knöpfen und Schaltern, und es beginnt noch kein Spiel

#### Scenario: Musik ausgeschaltet
- **WHEN** der Spieler die Musik früher ausgeschaltet hat und die Seite öffnet
- **THEN** erscheint gleich der Startbildschirm, und schon der erste Tipp auf „Story“ öffnet die Karte

#### Scenario: Ton schon erlaubt
- **WHEN** der Browser beim Öffnen sofort Ton erlaubt
- **THEN** erscheint gleich der Startbildschirm, und die Musik läuft ohne Berührung

#### Scenario: Kein Ton möglich
- **WHEN** der Browser gar keinen Ton abspielen kann
- **THEN** erscheint gleich der Startbildschirm

### Requirement: Pizza aus den Schalen belegen
Liegt ein Boden mit Sauce bereit, SHALL der Spieler eine Portion auf die Pizza bringen, indem er sie aus ihrer Schale dorthin zieht oder die Schale innerhalb von 0,4 Sekunden zweimal antippt. Auf eine Pizza SHALL höchstens 8 Portionen passen.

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

### Requirement: Fehlende Zutaten fallen auf
Eine leere Schale SHALL statt der Zahl ein gelbes Schild „Schneiden“ tragen und die geschnittene Zutat blass zeigen. Reicht der Vorrat nicht für die Bestellung, die gerade an der Reihe ist, SHALL der Knopf „Mehr Zutaten“ gelb sein, sonst hell.

#### Scenario: Letzte Portion
- **WHEN** der Spieler die letzte Tomate auf die Pizza legt
- **THEN** steht an der leeren Schale „Schneiden“, und darin ist eine blasse Tomatenscheibe zu sehen

#### Scenario: Zu wenig für die Bestellung
- **WHEN** 2 Tomaten bestellt sind, noch keine auf der Pizza liegt und nur 1 in der Schale ist
- **THEN** ist „Mehr Zutaten“ gelb

#### Scenario: Genug für die Bestellung
- **WHEN** 2 Tomaten bestellt sind, eine auf der Pizza liegt, noch 1 in der Schale ist und auch sonst nichts fehlt
- **THEN** ist „Mehr Zutaten“ hell

## MODIFIED Requirements

### Requirement: Pizza aus den Schalen belegen
Liegt ein Boden mit Sauce bereit, SHALL der Spieler eine Portion auf die Pizza bringen, indem er sie aus ihrer Schale dorthin zieht oder die Schale innerhalb von 0,4 Sekunden zweimal antippt. Auf eine Pizza SHALL höchstens 8 Portionen passen. Nur beim ersten Mal an einem Arbeitstag SHALL eine Portion, die zu viel oder nicht bestellt ist, in der Schale bleiben und ein Hinweis kommen (siehe `hinweise`).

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

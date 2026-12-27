# Spec Delta

## ADDED Requirements

### Requirement: Pizza aus den Schalen belegen
Liegt ein Boden mit Sauce bereit, SHALL der Spieler eine Portion auf die Pizza bringen, indem er sie aus ihrer Schale dorthin zieht oder die Schale innerhalb von 0,4 Sekunden zweimal antippt. Auf eine Pizza SHALL höchstens 8 Portionen passen.

#### Scenario: Ziehen
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler aus einer Schale mit 4 Tomaten eine auf die Pizza zieht und loslässt
- **THEN** liegt dort eine Tomate, und in der Schale sind noch 3

#### Scenario: Doppelt angetippt
- **WHEN** ein Boden mit Sauce bereitliegt und der Spieler die Schale mit dem Käse doppelt antippt
- **THEN** liegt ein Käse auf der Pizza, und in der Schale ist einer weniger

#### Scenario: Daneben losgelassen
- **WHEN** der Spieler eine Zutat neben der Pizza loslässt
- **THEN** kehrt sie in ihre Schale zurück, und der Vorrat bleibt gleich

#### Scenario: Boden noch nicht fertig
- **WHEN** kein Teig da ist, er noch nicht ausgerollt ist oder die Sauce fehlt und der Spieler eine Zutat auflegen will
- **THEN** bleibt sie in der Schale, und kurz steht da, was zuerst kommt: „Erst der Teig“, „Erst ausrollen“ oder „Erst die Sauce“

#### Scenario: Pizza ist voll
- **WHEN** auf der Pizza 8 Portionen liegen und der Spieler noch eine auflegen will
- **THEN** bleibt sie in der Schale, kurz steht „Mehr passt nicht drauf“ da, und die Pizza bleibt, wie sie ist

### Requirement: Fehlende Zutaten fallen auf
Eine leere Schale SHALL statt der Zahl ein gelbes Schild „Schneiden“ tragen. Reicht der Vorrat nicht für die Bestellung, die gerade an der Reihe ist, SHALL der Knopf „Mehr Zutaten“ gelb sein, sonst hell.

#### Scenario: Letzte Portion
- **WHEN** der Spieler die letzte Tomate auf die Pizza legt
- **THEN** steht an der leeren Schale „Schneiden“

#### Scenario: Zu wenig für die Bestellung
- **WHEN** 2 Tomaten bestellt sind, noch keine auf der Pizza liegt und nur 1 in der Schale ist
- **THEN** ist „Mehr Zutaten“ gelb

#### Scenario: Genug für die Bestellung
- **WHEN** 2 Tomaten bestellt sind, eine auf der Pizza liegt, noch 1 in der Schale ist und auch sonst nichts fehlt
- **THEN** ist „Mehr Zutaten“ hell

## REMOVED Requirements

### Requirement: Pizza überladen
**Reason**: Zutaten landen nicht mehr aus Versehen auf der Pizza. Was nicht mehr passt, bleibt in der Schale.
**Migration**: Siehe „Pizza ist voll“ unter „Pizza aus den Schalen belegen“.

### Requirement: Zutaten fliegen in Bögen
**Reason**: Das Schneiden bekommt eine eigene Seite und damit eine eigene Spec.
**Migration**: Siehe „Zutaten fliegen in Bögen“ in `zutaten-schneiden`.

### Requirement: Zutat slicen
**Reason**: Ein Treffer füllt jetzt den Vorrat und landet nicht mehr auf der Pizza.
**Migration**: Siehe „Zutat slicen“ in `zutaten-schneiden`.

### Requirement: Schimmel vermeiden
**Reason**: Beim Schneiden liegt keine Pizza mehr da, die verderben könnte. Schimmel trifft jetzt den Vorrat.
**Migration**: Siehe „Schimmel vermeiden“ in `zutaten-schneiden`.

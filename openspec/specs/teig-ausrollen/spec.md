# teig-ausrollen Specification

## Purpose

Beschreibt, wie der Spieler auf der Arbeitsfläche aus einem Teigballen einen Pizzaboden mit Sauce macht.

## Requirements

### Requirement: Teigballen auf die Arbeitsfläche ziehen
Beim Zubereiten SHALL oben der Ausrollbereich liegen und im ersten Schritt links darunter eine Box mit sechs Teigballen stehen. Der Spieler zieht Teigballen mit dem Finger oder der Maus aus der Box in den Ausrollbereich oder tippt die Box innerhalb von 0,4 Sekunden zweimal an. Ablegen lässt er sich nur, wenn das Konto mindestens 2 $ zeigt.

#### Scenario: Ballen ablegen
- **WHEN** der Ausrollbereich leer ist und der Spieler einen Teigballen aus der Box dorthin zieht und loslässt
- **THEN** liegt dort ein Teigballen, und die Box enthält weiter Teigballen

#### Scenario: Daneben losgelassen
- **WHEN** der Spieler den Teigballen außerhalb des Ausrollbereichs loslässt
- **THEN** kehrt er in die Box zurück, und der Ausrollbereich bleibt leer

#### Scenario: Bereich belegt
- **WHEN** im Ausrollbereich schon ein Teig liegt und der Spieler einen weiteren Ballen dorthin zieht
- **THEN** kehrt der neue Ballen in die Box zurück, und der vorhandene Teig bleibt unverändert

#### Scenario: Zu wenig Geld
- **WHEN** das Konto unter 2 $ liegt und der Spieler einen Teigballen in den leeren Ausrollbereich zieht
- **THEN** kehrt der Ballen in die Box zurück, und kurz erscheint „Zu wenig Geld“

#### Scenario: Doppelt angetippt
- **WHEN** der Ausrollbereich leer ist, das Konto mindestens 2 $ zeigt und der Spieler die Teigballenbox doppelt antippt
- **THEN** liegt ein Teigballen im Ausrollbereich, und er kostet 2 $

#### Scenario: Doppeltipp geht nicht
- **WHEN** im Ausrollbereich schon ein Teig liegt oder das Konto unter 2 $ liegt und der Spieler die Box doppelt antippt
- **THEN** passiert dasselbe wie beim Ziehen: Es kommt kein neuer Ballen, und bei zu wenig Geld erscheint der Hinweis

### Requirement: Sauce mit der Kelle verteilen
Rechts neben der Teigballenbox SHALL ein Topf Tomatensauce mit einer gefüllten Kelle stehen. Erreicht der Spieler mit der gezogenen Kelle den vollständig ausgerollten Teig, SHALL die Sauce sofort fertig darauf verteilt sein. Dasselbe SHALL passieren, wenn der Spieler den Topf innerhalb von 0,4 Sekunden zweimal antippt.

#### Scenario: Kelle erreicht den Teig
- **WHEN** der Spieler die Kelle aus dem Topf zieht und sie den vollständig ausgerollten Teig berührt
- **THEN** ist der Teig sofort bis zum Rand mit Sauce bedeckt, noch bevor der Spieler loslässt

#### Scenario: Kelle loslassen
- **WHEN** der Spieler die Kelle irgendwo loslässt
- **THEN** kehrt sie gefüllt in den Topf zurück, und Sauce auf dem Teig bleibt dort

#### Scenario: Teig noch nicht ausgerollt
- **WHEN** der Spieler die Kelle über einen leeren Ausrollbereich, einen Ballen oder halb ausgerollten Teig zieht
- **THEN** kommt keine Sauce darauf, und der Teig bleibt unverändert

#### Scenario: Topf doppelt angetippt
- **WHEN** ein vollständig ausgerollter Teig bereitliegt und der Spieler den Topf doppelt antippt
- **THEN** ist der Teig mit Sauce bedeckt, und die Kelle steht wieder im Topf

#### Scenario: Doppeltipp zu früh
- **WHEN** der Ausrollbereich leer oder der Teig noch nicht vollständig ausgerollt ist und der Spieler den Topf doppelt antippt
- **THEN** kommt keine Sauce darauf

### Requirement: Teig mit drei Tipps dehnen
Jedes Antippen SHALL den Teig im Ausrollbereich sichtbar weiter dehnen. Dabei SHALL er größer und flacher werden und auf jeder Stufe eine andere Form haben. Nach 3 Tipps SHALL er vollständig ausgerollt sein. Das Mehl auf der Arbeitsfläche SHALL sich mit jedem Tipp weiter verteilen.

#### Scenario: Ballen
- **WHEN** der Spieler einen Teigballen abgelegt und noch nicht angetippt hat
- **THEN** ist er rund, dick und glatt, und daneben liegt Mehl in kleinen Häufchen

#### Scenario: Erster Tipp
- **WHEN** der Spieler ihn einmal antippt
- **THEN** ist der Teig ein kleiner, schiefer Fladen mit dickem Wulst und einer eingedrückten Mitte

#### Scenario: Zweiter Tipp
- **WHEN** der Spieler ihn zum zweiten Mal antippt
- **THEN** ist der Teig größer, flacher und runder als vorher, aber noch ungleichmäßig und ohne klaren Rand

#### Scenario: Vollständig ausgerollt
- **WHEN** der Spieler ihn zum dritten Mal antippt
- **THEN** ist er so groß wie ein Pizzaboden, fast rund und hat einen klaren Rand, und weiteres Antippen ändert nichts

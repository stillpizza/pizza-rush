# Spec Delta

## ADDED Requirements

### Requirement: Teig mit drei Tipps ausrollen
Jedes Antippen SHALL den Teig im Ausrollbereich sichtbar weiter ausrollen. Nach 2 Tipps SHALL er halb und nach 3 Tipps vollständig ausgerollt sein.

#### Scenario: Noch ein Ballen
- **WHEN** der Spieler einen Teigballen einmal antippt
- **THEN** ist er noch ein Ballen, aber etwas flacher als vorher

#### Scenario: Halb ausgerollt
- **WHEN** der Spieler ihn zum zweiten Mal antippt
- **THEN** ist der Teig flach und rund, halb so groß wie ein fertiger Boden und hat keinen Rand

#### Scenario: Vollständig ausgerollt
- **WHEN** der Spieler ihn zum dritten Mal antippt
- **THEN** ist er so groß wie ein Pizzaboden und hat einen Rand, und weiteres Antippen ändert nichts

### Requirement: Sauce mit der Kelle verteilen
Links über dem Ausrollbereich SHALL ein Topf Tomatensauce mit einer gefüllten Kelle stehen. Erreicht der Spieler mit der gezogenen Kelle den vollständig ausgerollten Teig, SHALL die Sauce sofort fertig darauf verteilt sein. Dasselbe SHALL passieren, wenn der Spieler den Topf innerhalb von 0,4 Sekunden zweimal antippt.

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

## MODIFIED Requirements

### Requirement: Teigballen auf die Arbeitsfläche ziehen
Beim Zubereiten SHALL in der Mitte der Ausrollbereich liegen und rechts darüber eine Teigballenbox stehen. Der Spieler zieht Teigballen mit dem Finger oder der Maus aus der Box in den Ausrollbereich oder tippt die Box innerhalb von 0,4 Sekunden zweimal an. Ablegen lässt er sich nur, wenn das Konto mindestens 2 $ zeigt.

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
- **THEN** kehrt der Ballen in die Box zurück, und das Konto ist kurz rot hervorgehoben

#### Scenario: Doppelt angetippt
- **WHEN** der Ausrollbereich leer ist, das Konto mindestens 2 $ zeigt und der Spieler die Teigballenbox doppelt antippt
- **THEN** liegt ein Teigballen im Ausrollbereich, und er kostet 2 $

#### Scenario: Doppeltipp geht nicht
- **WHEN** im Ausrollbereich schon ein Teig liegt oder das Konto unter 2 $ liegt und der Spieler die Box doppelt antippt
- **THEN** passiert dasselbe wie beim Ziehen: Es kommt kein neuer Ballen, und bei zu wenig Geld ist das Konto kurz rot

## REMOVED Requirements

### Requirement: Teig durch Antippen ausrollen
**Reason**: Beim Zubereiten fliegen keine Zutaten mehr, damit entfällt das Szenario „Ausrollen beim Belegen“. Sonst bleibt alles gleich.
**Migration**: Siehe „Teig mit drei Tipps ausrollen“.

### Requirement: Sauce aus dem Topf verteilen
**Reason**: Beim Zubereiten fliegen keine Zutaten mehr, damit entfällt das Szenario „Sauce beim Belegen“. Der Topf steht jetzt über dem Ausrollbereich.
**Migration**: Siehe „Sauce mit der Kelle verteilen“.

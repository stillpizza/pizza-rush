# Spec Delta

## MODIFIED Requirements

### Requirement: Teig durch Antippen ausrollen
Jedes Antippen SHALL den Teig im Ausrollbereich sichtbar weiter ausrollen. Nach 3 Tipps SHALL er halb und nach 6 Tipps vollständig ausgerollt sein.

#### Scenario: Noch ein Ballen
- **WHEN** der Spieler einen Teigballen zweimal antippt
- **THEN** ist er noch ein Ballen, aber etwas flacher als vorher

#### Scenario: Halb ausgerollt
- **WHEN** der Spieler ihn zum dritten Mal antippt
- **THEN** ist der Teig flach und rund, halb so groß wie ein fertiger Boden und hat keinen Rand

#### Scenario: Vollständig ausgerollt
- **WHEN** der Spieler ihn zum sechsten Mal antippt
- **THEN** ist er so groß wie ein Pizzaboden und hat einen Rand, und weiteres Antippen ändert nichts

#### Scenario: Ausrollen beim Belegen
- **WHEN** Zutaten fliegen und der Spieler den Teig antippt
- **THEN** wird der Teig weiter ausgerollt, und die Zutaten fliegen weiter

### Requirement: Tomatensauce auftragen
Links auf der Arbeitsfläche SHALL eine geöffnete Dose Tomatensauce mit einer gefüllten Kelle stehen. Erreicht der Spieler mit der gezogenen Kelle den vollständig ausgerollten Teig, SHALL die Sauce sofort fertig darauf verteilt sein.

#### Scenario: Kelle erreicht den Teig
- **WHEN** der Spieler die Kelle aus der Dose zieht und sie den vollständig ausgerollten Teig berührt
- **THEN** ist der Teig sofort bis zum Rand mit Sauce bedeckt, noch bevor der Spieler loslässt

#### Scenario: Kelle loslassen
- **WHEN** der Spieler die Kelle irgendwo loslässt
- **THEN** kehrt sie gefüllt in die Dose zurück, und Sauce auf dem Teig bleibt dort

#### Scenario: Teig noch nicht ausgerollt
- **WHEN** der Spieler die Kelle über einen leeren Ausrollbereich, einen Ballen oder halb ausgerollten Teig zieht
- **THEN** kommt keine Sauce darauf, und der Teig bleibt unverändert

#### Scenario: Sauce beim Belegen
- **WHEN** Zutaten fliegen und der Spieler die Kelle zieht
- **THEN** fliegen die Zutaten weiter, und die Kelle trifft keine davon

## REMOVED Requirements

### Requirement: Boden auf die Spalten ziehen
**Reason**: Der fertige Boden bleibt im Ausrollbereich und wird dort belegt.
**Migration**: Entfällt. Der Ausrollbereich ist wieder frei, sobald die Pizza im Ofen ist.

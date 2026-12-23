# teig-ausrollen Specification

## Purpose

Beschreibt, wie der Spieler auf der Arbeitsfläche aus einem Teigballen einen Pizzaboden macht und ihn auf die Spalten bringt.

## Requirements

### Requirement: Teigballen auf die Arbeitsfläche ziehen
Unter den Spalten SHALL eine waagerechte Arbeitsfläche liegen, mit einem Ausrollbereich und daneben einer Teigballenbox. Der Spieler zieht Teigballen mit dem Finger oder der Maus aus der Box in den Ausrollbereich.

#### Scenario: Ballen ablegen
- **WHEN** der Ausrollbereich leer ist und der Spieler einen Teigballen aus der Box dorthin zieht und loslässt
- **THEN** liegt dort ein Teigballen, und die Box enthält weiter Teigballen

#### Scenario: Daneben losgelassen
- **WHEN** der Spieler den Teigballen außerhalb des Ausrollbereichs loslässt
- **THEN** kehrt er in die Box zurück, und der Ausrollbereich bleibt leer

#### Scenario: Bereich belegt
- **WHEN** im Ausrollbereich schon ein Teig liegt und der Spieler einen weiteren Ballen dorthin zieht
- **THEN** kehrt der neue Ballen in die Box zurück, und der vorhandene Teig bleibt unverändert

### Requirement: Teig ausrollen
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
- **WHEN** eine Pizza auf den Spalten liegt und der Spieler den Teig antippt
- **THEN** wird der Teig weiter ausgerollt, und die Pizza bleibt in ihrer Spalte und fängt dort weiter Zutaten

### Requirement: Boden auf die Spalten ziehen
Einen vollständig ausgerollten Boden SHALL der Spieler von der Arbeitsfläche auf die Spalten ziehen können, wenn dort keine Pizza liegt.

#### Scenario: Fertiger Boden
- **WHEN** der Boden vollständig ausgerollt ist, keine Pizza auf den Spalten liegt und der Spieler ihn in die linke Zutatenspalte zieht
- **THEN** liegt er dort als leerer Pizzaboden, folgt ohne Absetzen weiter dem Finger, und der Ausrollbereich ist leer

#### Scenario: Noch nicht fertig
- **WHEN** der Teig erst halb ausgerollt ist und der Spieler ihn nach oben zieht
- **THEN** bleibt er im Ausrollbereich

#### Scenario: Auf der Arbeitsfläche losgelassen
- **WHEN** der Spieler den fertigen Boden bewegt, ihn aber noch auf der Arbeitsfläche loslässt
- **THEN** liegt er wieder im Ausrollbereich

#### Scenario: Spalten belegt
- **WHEN** schon eine Pizza auf den Spalten liegt und der Spieler den fertigen Boden nach oben zieht und loslässt
- **THEN** kehrt er in den Ausrollbereich zurück, und die Pizza bleibt unverändert

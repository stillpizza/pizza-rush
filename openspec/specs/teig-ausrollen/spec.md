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

### Requirement: Boden auf die Spalten ziehen
Einen vollständig ausgerollten Boden mit Tomatensauce SHALL der Spieler von der Arbeitsfläche auf die Spalten ziehen können, wenn dort keine Pizza liegt.

#### Scenario: Fertiger Boden
- **WHEN** Sauce auf dem Boden ist, keine Pizza auf den Spalten liegt und der Spieler ihn in die linke Zutatenspalte zieht
- **THEN** liegt er dort als Pizzaboden ohne Zutaten, folgt ohne Absetzen weiter dem Finger, und der Ausrollbereich ist leer

#### Scenario: Noch nicht fertig
- **WHEN** der Teig erst halb ausgerollt ist und der Spieler ihn nach oben zieht
- **THEN** bleibt er im Ausrollbereich

#### Scenario: Zu wenig Sauce
- **WHEN** der Teig vollständig ausgerollt ist, aber noch keine Sauce hat, und der Spieler ihn nach oben zieht
- **THEN** bleibt er im Ausrollbereich

#### Scenario: Auf der Arbeitsfläche losgelassen
- **WHEN** der Spieler den fertigen Boden bewegt, ihn aber noch auf der Arbeitsfläche loslässt
- **THEN** liegt er wieder im Ausrollbereich

#### Scenario: Spalten belegt
- **WHEN** schon eine Pizza auf den Spalten liegt und der Spieler den fertigen Boden nach oben zieht und loslässt
- **THEN** kehrt er in den Ausrollbereich zurück, und die Pizza bleibt unverändert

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
- **WHEN** eine Pizza auf den Spalten liegt und der Spieler den Teig antippt
- **THEN** wird der Teig weiter ausgerollt, und die Pizza bleibt in ihrer Spalte und fängt dort weiter Zutaten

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
- **WHEN** eine Pizza auf den Spalten liegt und der Spieler die Kelle zieht
- **THEN** bleibt die Pizza in ihrer Spalte und fängt dort weiter Zutaten

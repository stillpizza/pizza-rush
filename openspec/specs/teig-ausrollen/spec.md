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
Kreisende Bewegungen auf dem Teig SHALL ihn sichtbar weiter ausrollen, egal in welche Richtung. Nach einem vollen Kreis SHALL er halb und nach zwei Kreisen vollständig ausgerollt sein.

#### Scenario: Noch ein Ballen
- **WHEN** der Spieler den Finger auf einen Teigballen legt und einen halben Kreis zieht
- **THEN** ist er noch ein Ballen, aber etwas flacher als vorher

#### Scenario: Halb ausgerollt
- **WHEN** der Spieler den ersten Kreis vollendet
- **THEN** ist der Teig flach und rund, halb so groß wie ein fertiger Boden und hat keinen Rand

#### Scenario: Vollständig ausgerollt
- **WHEN** der Spieler den zweiten Kreis vollendet
- **THEN** ist er so groß wie ein Pizzaboden und hat einen Rand, und weiteres Kreisen ändert nichts

#### Scenario: Ausrollen beim Belegen
- **WHEN** eine Pizza auf den Spalten liegt und der Spieler auf dem Teig kreist
- **THEN** wird der Teig weiter ausgerollt, und die Pizza bleibt in ihrer Spalte und fängt dort weiter Zutaten

#### Scenario: Absetzen
- **WHEN** der Spieler nach einem Kreis loslässt und später weiterkreist
- **THEN** geht es beim halb ausgerollten Teig weiter

#### Scenario: Kein Kreis
- **WHEN** der Spieler den Teig antippt oder fünfmal gerade hin und her wischt
- **THEN** ist er danach nicht weiter ausgerollt

### Requirement: Boden auf die Spalten ziehen
Einen vollständig ausgerollten Boden mit genug Tomatensauce SHALL der Spieler von der Arbeitsfläche auf die Spalten ziehen können, wenn dort keine Pizza liegt.

#### Scenario: Fertiger Boden
- **WHEN** genug Sauce auf dem Boden ist, keine Pizza auf den Spalten liegt und der Spieler ihn in die linke Zutatenspalte zieht
- **THEN** liegt er dort als Pizzaboden ohne Zutaten, folgt ohne Absetzen weiter dem Finger, und der Ausrollbereich ist leer

#### Scenario: Noch nicht fertig
- **WHEN** der Teig erst halb ausgerollt ist und der Spieler ihn nach oben zieht
- **THEN** bleibt er im Ausrollbereich

#### Scenario: Zu wenig Sauce
- **WHEN** der Teig vollständig ausgerollt ist, der Spieler erst zwei Kreise mit der Kelle gezogen hat und ihn nach oben zieht
- **THEN** bleibt er im Ausrollbereich

#### Scenario: Auf der Arbeitsfläche losgelassen
- **WHEN** der Spieler den fertigen Boden bewegt, ihn aber noch auf der Arbeitsfläche loslässt
- **THEN** liegt er wieder im Ausrollbereich

#### Scenario: Spalten belegt
- **WHEN** schon eine Pizza auf den Spalten liegt und der Spieler den fertigen Boden nach oben zieht und loslässt
- **THEN** kehrt er in den Ausrollbereich zurück, und die Pizza bleibt unverändert

### Requirement: Tomatensauce verteilen
Links auf der Arbeitsfläche SHALL eine geöffnete Dose Tomatensauce mit einer gefüllten Kelle stehen. Zieht der Spieler die Kelle über den vollständig ausgerollten Teig und kreist dort, SHALL mit jedem Kreis mehr Sauce auf den Teig kommen. Nach drei Kreisen SHALL es genug sein.

#### Scenario: Kelle nehmen
- **WHEN** der Spieler den Finger auf die Dose legt und zieht
- **THEN** folgt die gefüllte Kelle dem Finger, und beim Loslassen kehrt sie in die Dose zurück

#### Scenario: Erster und zweiter Kreis
- **WHEN** der Spieler mit der Kelle einen und dann einen zweiten Kreis über dem Teig zieht
- **THEN** ist nach jedem Kreis mehr Sauce auf dem Teig zu sehen

#### Scenario: Dritter Kreis
- **WHEN** der Spieler den dritten Kreis vollendet
- **THEN** ist der Teig bis zum Rand mit Sauce bedeckt, und weiteres Kreisen ändert nichts

#### Scenario: Kelle zwischendurch loslassen
- **WHEN** der Spieler die Kelle nach zwei Kreisen loslässt und wieder nimmt
- **THEN** ist die Sauce noch auf dem Teig, und ein weiterer Kreis genügt

#### Scenario: Teig noch nicht ausgerollt
- **WHEN** der Spieler mit der Kelle über einem leeren Ausrollbereich, einem Ballen oder halb ausgerolltem Teig kreist
- **THEN** kommt keine Sauce darauf, und der Teig bleibt unverändert

#### Scenario: Sauce beim Belegen
- **WHEN** eine Pizza auf den Spalten liegt und der Spieler die Kelle zieht
- **THEN** bleibt die Pizza in ihrer Spalte und fängt dort weiter Zutaten

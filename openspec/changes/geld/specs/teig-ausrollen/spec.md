# Spec Delta

## MODIFIED Requirements

### Requirement: Teigballen auf die Arbeitsfläche ziehen
Unter den Spalten SHALL eine waagerechte Arbeitsfläche liegen, mit einem Ausrollbereich und daneben einer Teigballenbox. Der Spieler zieht Teigballen mit dem Finger oder der Maus aus der Box in den Ausrollbereich. Ablegen lässt er sich nur, wenn das Konto mindestens 2 € zeigt.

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
- **WHEN** das Konto unter 2 € liegt und der Spieler einen Teigballen in den leeren Ausrollbereich zieht
- **THEN** kehrt der Ballen in die Box zurück, und das Konto ist kurz rot hervorgehoben

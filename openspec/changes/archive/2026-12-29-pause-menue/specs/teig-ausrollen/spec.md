## MODIFIED Requirements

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

## REMOVED Requirements

### Requirement: Teig mit drei Tipps ausrollen
**Reason**: Der Teig war auf jeder Stufe der fertige Boden in kleiner. Jetzt hat jede Stufe ihre eigene Form.
**Migration**: Ersetzt durch „Teig mit drei Tipps dehnen“. Es bleibt bei drei Tipps.

## ADDED Requirements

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

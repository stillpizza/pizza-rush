# Spec Delta

## MODIFIED Requirements

### Requirement: Pizza überladen
Mit der 9. Zutat SHALL die Pizza überladen sein und verloren gehen.

#### Scenario: Eine Zutat zu viel
- **WHEN** auf der Pizza 8 Zutaten liegen und eine weitere landet
- **THEN** erscheint „Überladen!“, die Pizza fällt aus dem Bild, und alle fallenden Zutaten verschwinden

#### Scenario: Neuer Boden
- **WHEN** seit dem Überladen 1,5 Sekunden vergangen sind
- **THEN** steht die Anzeige auf 0, Zutaten fallen wieder, auf den Spalten liegt kein Boden, und ein ausgerollter Boden mit genug Sauce lässt sich dorthin ziehen

#### Scenario: Teig bleibt liegen
- **WHEN** die Pizza überladen wird, während ein Teig im Ausrollbereich liegt
- **THEN** bleibt der Teig samt Sauce, wie er ist, und lässt sich weiter bearbeiten

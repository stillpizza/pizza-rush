# Spec Delta

## MODIFIED Requirements

### Requirement: Bestellung annehmen
Das Feld „Bestellen“ SHALL Zutaten, Mengen, gewünschte Backstufe, Stücke und Extras zeigen. Tippt der Spieler auf „Annehmen“, SHALL oben ein neuer Bestellzettel hängen und der nächste Kunde nach vorne rücken. Es SHALL höchstens vier Bestellzettel geben.

#### Scenario: Angenommen
- **WHEN** links zwei Kunden stehen und der Spieler „Annehmen“ antippt
- **THEN** hängt ein Bestellzettel mehr, und im Feld „Bestellen“ steht die Bestellung des zweiten Kunden

#### Scenario: Vier Bestellzettel
- **WHEN** schon vier Bestellzettel hängen
- **THEN** steht auf dem blassen Knopf „Erst ausliefern“, und ein Tipp darauf ändert nichts

#### Scenario: Zwei Extras
- **WHEN** der nächste Kunde Rucola und Knoblauchöl wünscht
- **THEN** zeigt das Feld „Bestellen“ ein Rucolablatt und eine Flasche Knoblauchöl

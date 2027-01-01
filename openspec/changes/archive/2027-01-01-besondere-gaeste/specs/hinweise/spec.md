## ADDED Requirements

### Requirement: Hinweis zu besonderen Gästen
Steht am Tresen zum ersten Mal ein eiliger Kunde vorne in der Schlange, SHALL „Da hat es jemand eilig“ erscheinen, mit der Stoppuhr, der kürzeren Geduld, dem doppelten Trinkgeld und dass seine Pizza als Nächstes dran ist. Steht dort zum ersten Mal die Restaurantkritik, SHALL „Besuch von der Zeitung“ erscheinen, mit dem Notizblock, den 20 $ Trinkgeld und dass ein Fehler alles kostet.

#### Scenario: Eiliger Kunde kommt nach vorn
- **WHEN** der Spieler am Tag 1.5 die Bestellung vor dem ersten eiligen Kunden annimmt
- **THEN** erscheint der Hinweis, und nach „OK“ lässt sich seine Bestellung annehmen

#### Scenario: An einer anderen Station
- **WHEN** ein eiliger Kunde vorne steht, während der Spieler beim Zubereiten ist
- **THEN** erscheint der Hinweis erst am Tresen

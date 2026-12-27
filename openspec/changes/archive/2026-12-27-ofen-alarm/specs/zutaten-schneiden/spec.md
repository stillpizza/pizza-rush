# zutaten-schneiden Specification Delta

## MODIFIED Requirements

### Requirement: Eigene Seite zum Schneiden
Zutaten SHALL der Spieler auf einer eigenen Seite schneiden, die er nur vom Zubereiten aus erreicht: über „Mehr Zutaten“ oder einen Tipp auf eine leere Schale. Dort SHALL er nur Bestellzettel, fliegende Zutaten, Schalen und den Knopf „Fertig“ sehen. „Fertig“ SHALL zum Zubereiten zurückführen.

#### Scenario: Mehr Zutaten
- **WHEN** der Spieler beim Zubereiten „Mehr Zutaten“ antippt
- **THEN** ist die Seite zum Schneiden zu sehen, Zutaten fliegen, und das Konto und die Knöpfe der Stationen sind ausgeblendet

#### Scenario: Leere Schale
- **WHEN** die Schale mit den Tomaten leer ist und der Spieler sie einmal antippt
- **THEN** ist die Seite zum Schneiden zu sehen

#### Scenario: Einmal zu viel getippt
- **WHEN** der Spieler mit einem Doppeltipp die letzte Tomate auflegt und innerhalb von 0,4 Sekunden noch einmal auf die Schale tippt
- **THEN** bleibt er beim Zubereiten

#### Scenario: Fertig
- **WHEN** ein Teig mit Sauce und einer Zutat bereitliegt, der Spieler schneidet und dann „Fertig“ berührt
- **THEN** ist sofort das Zubereiten zu sehen, und der Teig liegt unverändert da

#### Scenario: Tasten
- **WHEN** der Spieler beim Schneiden die Taste 1, 2 oder 3 drückt
- **THEN** ist diese Station zu sehen

#### Scenario: Nächster Besuch
- **WHEN** der Spieler die Seite verlässt, während Zutaten fliegen, und sie später wieder öffnet
- **THEN** sind die alten Zutaten weg, und sofort fliegen neue hoch

#### Scenario: Pizza muss aus dem Ofen
- **WHEN** eine Pizza im Ofen die gewünschte Backstufe erreicht, während der Spieler schneidet
- **THEN** steht an „Fertig“ eine Flamme auf Grün, bis der Alarm beginnt

#### Scenario: Pizza backt zu lange
- **WHEN** der Spieler schneidet und der Alarm für eine Pizza im Ofen beginnt
- **THEN** ist der Knopf „Fertig“ pulsierend rot und zeigt ein Ausrufezeichen, bis die Pizza verbrannt ist oder der Spieler das Schneiden verlässt

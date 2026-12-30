## MODIFIED Requirements

### Requirement: Zwei Schritte beim Zubereiten
Zubereiten SHALL aus zwei Schritten bestehen: erst Teig und Sauce, dann das Belegen. In beiden SHALL die Pizza oben liegen und darunter nur zu greifen sein, was der Schritt braucht. „Mehr Zutaten“ und „In den Ofen“ SHALL in beiden stehen, ein Knopf zum Wechseln in keinem. Am Tag 1.1 SHALL „Mehr Zutaten“ fehlen.

#### Scenario: Teig und Sauce
- **WHEN** eine Bestellung angenommen ist und der Spieler zum Zubereiten wechselt
- **THEN** stehen unter dem leeren Ausrollbereich links die Teigballenbox und rechts der Topf Sauce, Schalen sind nicht zu sehen, und „In den Ofen“ ist blass

#### Scenario: Belegen
- **WHEN** die Sauce auf dem Teig ist und die Theke weitergefahren ist
- **THEN** stehen unter der Pizza vier Schalen, Teigballenbox und Topf sind nicht mehr zu sehen, und „In den Ofen“ ist blass, bis die erste Zutat liegt

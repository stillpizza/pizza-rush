## ADDED Requirements

### Requirement: Wartende Pizzen beim Anrichten
Liegen mehrere Pizzen zum Anrichten bereit, SHALL oben rechts neben der Pizza unter „Danach“ stehen, welche folgen: ihre Bestellnummern untereinander, die nächste zuoberst.

#### Scenario: Zwei warten
- **WHEN** der Spieler die Pizzen 2, 1 und 3 in dieser Reihenfolge aus dem Ofen geholt hat und zum Anrichten geht
- **THEN** liegt Pizza 2 da, und unter „Danach“ stehen 1 und 3

#### Scenario: Die letzte
- **WHEN** nur noch eine Pizza da ist
- **THEN** ist „Danach“ nicht zu sehen

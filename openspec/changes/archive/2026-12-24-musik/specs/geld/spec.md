## MODIFIED Requirements

### Requirement: Spielende
Liegt das Konto unter 2 € und ist weder ein Teig im Ausrollbereich noch eine Pizza im Ofen, SHALL das Spiel vorbei sein und zeigen, wie viele Pizzen verkauft wurden.

#### Scenario: Kein Geld mehr
- **WHEN** das Konto 1 € zeigt und der Spieler die letzte Pizza roh abfertigt
- **THEN** fliegen keine Zutaten mehr, und es erscheinen „Spiel vorbei“ und die Zahl der verkauften Pizzen

#### Scenario: Noch eine Pizza im Ofen
- **WHEN** das Konto −2 € zeigt und noch eine Pizza im Ofen liegt
- **THEN** geht das Spiel weiter, bis sie abgefertigt ist

#### Scenario: Pizza verloren
- **WHEN** die letzte Pizza überladen wird oder verdirbt und das Konto danach unter 2 € liegt
- **THEN** ist das Spiel vorbei, sobald der Hinweis „Überladen!“ oder „Verdorben!“ verschwunden ist

#### Scenario: Neu starten
- **WHEN** das Spiel seit mindestens 1 Sekunde vorbei ist und der Spieler neben die Schalter für Geräusche und Musik tippt oder die Leertaste drückt
- **THEN** beginnt ein neues Spiel mit 20 €, leerem Ofen und einer neuen Bestellung

#### Scenario: Versehentlich getippt
- **WHEN** der Spieler in der ersten Sekunde nach dem Spielende tippt
- **THEN** bleibt das Ergebnis stehen

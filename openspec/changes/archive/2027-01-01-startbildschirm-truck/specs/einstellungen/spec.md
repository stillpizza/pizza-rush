## MODIFIED Requirements

### Requirement: Einstellungen öffnen und schließen
Der Startbildschirm SHALL oben rechts ein Zahnrad zeigen, mit und ohne Fortschritt. Es SHALL die Einstellungen öffnen, eine Tafel mit Geräuschen, Musik und Tutorials. „Schließen“ oder die Esc-Taste SHALL sie schließen. Jede Änderung SHALL sofort gelten und nach dem Neuladen noch da sein.

#### Scenario: Öffnen und schließen
- **WHEN** der Spieler das Zahnrad und danach „Schließen“ antippt
- **THEN** ist wieder der Startbildschirm zu sehen, und es hat kein Spiel begonnen

#### Scenario: Dahinter passiert nichts
- **WHEN** die Einstellungen offen sind und der Spieler neben die Tafel tippt oder die Leertaste drückt
- **THEN** bleiben sie offen, und es beginnt kein Spiel

#### Scenario: Neu geladen
- **WHEN** der Spieler die Musik auf die Hälfte stellt, die Tutorials im endlosen Spiel ausschaltet und die Seite neu lädt
- **THEN** steht beides in den Einstellungen wie zuvor

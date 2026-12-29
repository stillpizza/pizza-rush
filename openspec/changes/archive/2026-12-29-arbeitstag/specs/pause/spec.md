# Spec Delta

## MODIFIED Requirements

### Requirement: Neu starten und beenden
„Neu starten“ und „Spiel beenden“ SHALL zuerst fragen: „Bist du dir sicher?“. Erst nach „Ja“ SHALL das laufende Spiel verworfen werden, ohne Ergebnis und ohne Endbild. „Nein, zurück“ oder die Esc-Taste SHALL zum Pause-Menü zurückführen.

#### Scenario: Neu starten
- **WHEN** der Spieler zwei Bestellungen angenommen und Geld ausgegeben hat und „Neu starten“ und „Ja, neu starten“ antippt
- **THEN** ist der Tresen eines neuen Spiels zu sehen: 20 $ auf dem Konto, keine Zettel, leerer Ofen und der Vorrat vom Spielbeginn

#### Scenario: Beenden
- **WHEN** der Spieler „Spiel beenden“ und „Ja, Spiel beenden“ antippt
- **THEN** ist der Startbildschirm mit „Story“ und „Endloses Spiel“ zu sehen

#### Scenario: Am Arbeitstag
- **WHEN** der Spieler an einem Arbeitstag 3 Pizzen verkauft hat und „Neu starten“ und „Ja, neu starten“ antippt
- **THEN** beginnt der Arbeitstag von vorn, mit 20 $ und wieder 8 Kunden, ohne Tagesabschluss

#### Scenario: Doch nicht
- **WHEN** die Rückfrage zu sehen ist und der Spieler „Nein, zurück“ antippt oder Esc drückt
- **THEN** ist wieder das Pause-Menü zu sehen, und das Spiel ist unverändert

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Neu starten“ oder „Spiel beenden“ schnell zweimal antippt
- **THEN** ist die Rückfrage zu sehen, und das Spiel ist nicht verworfen

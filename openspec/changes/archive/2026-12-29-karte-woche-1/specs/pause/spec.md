# Spec Delta

## MODIFIED Requirements

### Requirement: Neu starten und beenden
„Neu starten“ und „Spiel beenden“ SHALL zuerst fragen: „Bist du dir sicher?“. Erst nach „Ja“ SHALL das laufende Spiel verworfen werden, ohne Ergebnis und ohne Endbild. Beenden SHALL am Arbeitstag zur Karte führen, sonst zum Startbildschirm. „Nein, zurück“ oder die Esc-Taste SHALL zum Pause-Menü zurückführen.

#### Scenario: Neu starten
- **WHEN** der Spieler zwei Bestellungen angenommen und Geld ausgegeben hat und „Neu starten“ und „Ja, neu starten“ antippt
- **THEN** ist der Tresen eines neuen Spiels zu sehen: 20 $ auf dem Konto, keine Zettel, leerer Ofen und der Vorrat vom Spielbeginn

#### Scenario: Beenden
- **WHEN** der Spieler im endlosen Spiel „Spiel beenden“ und „Ja, Spiel beenden“ antippt
- **THEN** ist der Startbildschirm mit „Story“ und „Endloses Spiel“ zu sehen

#### Scenario: Arbeitstag beenden
- **WHEN** der Spieler am Tag 1.2 „Spiel beenden“ und „Ja, Spiel beenden“ antippt
- **THEN** ist die Karte zu sehen, der Food Truck steht bei 1.2, und die Sterne sind unverändert

#### Scenario: Am Arbeitstag
- **WHEN** der Spieler am Tag 1.2 3 Pizzen verkauft hat und „Neu starten“ und „Ja, neu starten“ antippt
- **THEN** beginnt derselbe Tag von vorn, mit 20 $ und wieder 6 Kunden, ohne Tagesabschluss

#### Scenario: Doch nicht
- **WHEN** die Rückfrage zu sehen ist und der Spieler „Nein, zurück“ antippt oder Esc drückt
- **THEN** ist wieder das Pause-Menü zu sehen, und das Spiel ist unverändert

#### Scenario: Doppelt getippt
- **WHEN** der Spieler „Neu starten“ oder „Spiel beenden“ schnell zweimal antippt
- **THEN** ist die Rückfrage zu sehen, und das Spiel ist nicht verworfen

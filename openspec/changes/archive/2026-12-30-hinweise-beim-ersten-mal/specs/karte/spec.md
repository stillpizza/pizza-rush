## MODIFIED Requirements

### Requirement: Fortschritt bleibt erhalten
Das beste Ergebnis jedes Tages SHALL auf dem Gerät gespeichert sein, bis der Spieler ein neues Spiel startet. Ein schlechteres SHALL es nicht ersetzen. Kann der Browser nichts speichern, SHALL der Fortschritt bis zum Schließen gelten.

#### Scenario: Neu geladen
- **WHEN** 1.1 mit zwei Sternen geschafft ist und der Spieler die Seite neu lädt und „Story fortsetzen“ antippt
- **THEN** hat 1.1 zwei Sterne, 1.2 ist offen, und der Food Truck steht bei 1.1

#### Scenario: Schlechter gespielt
- **WHEN** 1.1 drei Sterne hat und der Spieler ihn noch einmal mit einem Stern beendet
- **THEN** bleiben es drei Sterne

#### Scenario: Kaputte Daten
- **WHEN** die gespeicherten Daten unlesbar sind
- **THEN** öffnet sich die Karte wie beim ersten Mal

#### Scenario: Neues Spiel
- **WHEN** der Spieler mit fünf Sternen ein neues Spiel startet und die Seite neu lädt
- **THEN** zeigt der Startbildschirm kein „Story fortsetzen“, und die Schalter für Geräusche und Musik stehen wie vorher

#### Scenario: Hinweise wieder da
- **WHEN** der Spieler alle Hinweise gesehen hat, ein neues Spiel startet und am Tag 1.1 eine ungeschnittene Pizza einpacken will
- **THEN** erscheint wieder der Hinweis zum Schneiden

#### Scenario: Zwei Tabs
- **WHEN** das Spiel in zwei Tabs offen ist, der Spieler im ersten ein neues Spiel startet und danach im zweiten einen Tag des alten Spiels beendet
- **THEN** sind die alten Sterne nach dem Neuladen nicht wieder da

### Requirement: Karte verlassen
Oben links SHALL ein Pfeil zur Startseite zurückführen.

#### Scenario: Zur Startseite
- **WHEN** der Spieler den Pfeil antippt
- **THEN** ist der Startbildschirm mit seinen Knöpfen zu sehen

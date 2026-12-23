# Spec Delta

## MODIFIED Requirements

### Requirement: Pizza in den Ofen schieben
Lässt der Spieler eine Pizza mit mindestens einer Zutat in der Ofenspalte los, SHALL sie im Ofen liegen und backen. Mit den Pfeiltasten genügt der Schritt in die Ofenspalte.

#### Scenario: Loslassen im Ofen
- **WHEN** auf der Pizza 3 Zutaten liegen und der Spieler sie in die Ofenspalte zieht und loslässt
- **THEN** liegt sie mit ihren Zutaten im Ofen, auf den Spalten liegt kein Boden mehr, die Anzeige steht auf 0, und die Zutaten fallen ohne Pause weiter

#### Scenario: Pfeiltaste
- **WHEN** die belegte Pizza in der rechten Zutatenspalte ist und der Spieler die rechte Pfeiltaste drückt
- **THEN** liegt sie im Ofen

#### Scenario: Noch nicht losgelassen
- **WHEN** der Spieler die Pizza über die Ofenspalte zieht und ohne loszulassen wieder zurück
- **THEN** ist sie nicht im Ofen und kann weiter belegt werden

#### Scenario: Leerer Boden
- **WHEN** der Spieler einen Boden ohne Zutaten in der Ofenspalte loslässt
- **THEN** rutscht er in die rechte Zutatenspalte zurück

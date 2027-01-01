# strasse Specification

## Purpose

Beschreibt, was sich auf der Straße im Hintergrund bewegt und was dabei nicht stören darf.

## Requirements

### Requirement: Die Straße lebt
Am Tresen und auf dem Startbildschirm SHALL sich der Hintergrund bewegen: Wolken ziehen, Taxis, ein Bus und Autos fahren in beide Richtungen, Passanten gehen auf der anderen Straßenseite, manche mit Hund, und aus einem Gulli dampft es. Fahrzeuge SHALL in der Mitte ihrer Spur fahren. An beiden Orten SHALL dieselbe Straße zu sehen sein, mit denselben Häusern und dem Gulli an derselben Stelle. Taxis SHALL am häufigsten sein. Der Verkehr SHALL keinen Ton haben und nichts am Spiel ändern.

#### Scenario: Beim ersten Blick
- **WHEN** der Spieler ein Spiel beginnt
- **THEN** sind am Tresen ein Taxi, eine Wolke und jemand mit Hund zu sehen

#### Scenario: Ein Taxi fährt
- **WHEN** ein Taxi zu sehen ist und eine Sekunde vergeht
- **THEN** ist es ein Stück weitergefahren oder aus dem Bild

#### Scenario: Startbildschirm
- **WHEN** der Startbildschirm eine Sekunde zu sehen ist
- **THEN** hat sich der Verkehr hinter dem Food Truck bewegt

### Requirement: Ruhiger Verkehr
Auf jeder der beiden Fahrspuren SHALL nie mehr als zwei Fahrzeuge zugleich sein, und sie SHALL sich nie berühren. Spätestens alle 12 Sekunden SHALL ein Taxi kommen.

#### Scenario: Nicht zu voll
- **WHEN** der Spieler 400 Sekunden lang zusieht
- **THEN** sind nie mehr als vier Fahrzeuge zugleich unterwegs

### Requirement: Stillstand
In der Pause und während eines Hinweises SHALL auch die Straße stillstehen. Ist am Gerät „Bewegung reduzieren“ eingestellt, SHALL sie immer stillstehen.

#### Scenario: Pause
- **WHEN** der Spieler die Pause öffnet und eine Sekunde vergeht
- **THEN** ist jedes Auto noch an derselben Stelle

#### Scenario: Bewegung reduzieren
- **WHEN** am Gerät „Bewegung reduzieren“ eingestellt ist und am Tresen eine Sekunde vergeht
- **THEN** ist jedes Auto noch an derselben Stelle, und ein Taxi ist zu sehen

### Requirement: Ladenschilder nur am Tresen
Die Namen der Läden SHALL am Tresen zu lesen sein. Auf dem Startbildschirm SHALL sie fehlen, damit sie nicht zum Schild „Pizza Rush“ zu gehören scheinen.

#### Scenario: Startbildschirm
- **WHEN** der Startbildschirm zu sehen ist
- **THEN** steht an keinem Laden ein Name

# karte Specification

## Purpose

Beschreibt die Karte der Story: welche Tage sie zeigt, wie der Spieler einen Tag beginnt und wie sein Fortschritt erhalten bleibt.

## Requirements

### Requirement: Karte zeigt die Woche
Die Karte SHALL eine Straße mit den sieben Tagen 1.1 bis 1.7 zeigen, alle ohne Wischen. Geschaffte Tage SHALL ihre Sterne zeigen, der nächste offene Tag SHALL gelb pulsieren, die übrigen SHALL grau sein. Oben SHALL „Woche 1“ und die Summe der Sterne von 21 stehen, am Ende der Straße der Hinweis, dass Woche 2 bald kommt.

#### Scenario: Zum ersten Mal
- **WHEN** der Spieler die Story zum ersten Mal öffnet
- **THEN** pulsiert 1.1, die Tage 1.2 bis 1.7 sind grau, oben steht „0/21“, und der Food Truck steht bei 1.1

#### Scenario: Mitten in der Woche
- **WHEN** 1.1 mit drei und 1.2 mit zwei Sternen geschafft ist
- **THEN** stehen dort drei und zwei goldene Sterne, 1.3 pulsiert, und oben steht „5/21“

### Requirement: Tag öffnen
Tag 1.1 SHALL immer offen sein, jeder weitere, sobald der Tag davor mindestens einen Stern hat. Offene Tage SHALL sich beliebig oft spielen lassen.

#### Scenario: Ein Stern genügt
- **WHEN** der Spieler 1.1 mit 8 $ Gewinn beendet und zur Karte geht
- **THEN** hat 1.1 einen Stern, und 1.2 pulsiert

#### Scenario: Nicht geschafft
- **WHEN** der Spieler 1.1 mit 7 $ Gewinn beendet und zur Karte geht
- **THEN** hat 1.1 keinen Stern und pulsiert, und 1.2 ist grau

#### Scenario: Noch zu
- **WHEN** 1.2 noch nicht geschafft ist und der Spieler 1.3 antippt
- **THEN** erscheint kurz „Erst 1.2 schaffen“, und keine Tageskarte öffnet sich

#### Scenario: Woche geschafft
- **WHEN** alle sieben Tage mindestens einen Stern haben
- **THEN** pulsiert kein Tag, und jeder lässt sich noch einmal spielen

### Requirement: Tageskarte
Ein Tipp auf einen offenen Tag SHALL seine Tageskarte öffnen. Sie SHALL Nummer, Wochentag, Ort, Kundenzahl und den nötigen Gewinn für ein, zwei und drei Sterne zeigen, bei geschafften Tagen auch das beste Ergebnis. Darunter SHALL „Zurück“ und „Losfahren“ stehen.

#### Scenario: Offener Tag
- **WHEN** 1.2 geschafft ist und der Spieler 1.3 antippt
- **THEN** stehen dort „Tag 1.3 · Mittwoch“, „Am Skatepark“, „6 Kunden“ und die Ziele 12 $, 21 $ und 30 $

#### Scenario: Geschaffter Tag
- **WHEN** der Spieler 1.1 antippt und dort schon zwei Sterne hat
- **THEN** steht auf der Tageskarte auch „Bisher 2 Sterne“

#### Scenario: Zurück
- **WHEN** der Spieler „Zurück“ antippt
- **THEN** ist die Karte unverändert zu sehen, und der Food Truck ist nicht gefahren

### Requirement: Food Truck fährt zum Tag
Nach „Losfahren“ SHALL der Food Truck auf der Straße zum gewählten Tag fahren, höchstens 3 Sekunden lang. Danach SHALL der Arbeitstag beginnen. Ein Tipp während der Fahrt SHALL sie abkürzen. Steht er schon dort, SHALL der Tag gleich beginnen.

#### Scenario: Zum nächsten Tag
- **WHEN** der Food Truck bei 1.1 steht und der Spieler für 1.2 „Losfahren“ antippt
- **THEN** fährt er die Straße entlang zu 1.2, und nach höchstens 3 Sekunden ist der Tresen zu sehen

#### Scenario: Fahrt abkürzen
- **WHEN** der Spieler während der Fahrt tippt
- **THEN** ist sofort der Tresen zu sehen, und der Tipp löst dort nichts aus

#### Scenario: Zurück auf der Karte
- **WHEN** der Spieler nach Tag 1.2 zur Karte geht
- **THEN** steht der Food Truck bei 1.2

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
- **THEN** zeigt der Startbildschirm kein „Story fortsetzen“, und in den Einstellungen steht alles wie vorher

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

### Requirement: Tageskarte zeigt Neues
Jede Tageskarte SHALL unter „Neu“ zeigen, was an keinem Tag davor vorkam: jede neue Zutat und jedes neue Extra mit Bild und Namen, und an allen Tagen außer 1.6 die neue Mechanik in einem kurzen Satz.

#### Scenario: Dienstag
- **WHEN** der Spieler 1.2 antippt
- **THEN** stehen unter „Neu“ der Satz „Zutaten selbst schneiden“ und Zwiebel, Paprika und Speck mit Bild

#### Scenario: Sonntag
- **WHEN** der Spieler 1.7 antippt
- **THEN** stehen unter „Neu“ der Satz „Zuletzt kommt die Zeitung“ und Mozzarella mit Bild

#### Scenario: Geschaffter Tag
- **WHEN** 1.3 schon zwei Sterne hat und der Spieler ihn antippt
- **THEN** stehen dort „Bisher 2 Sterne“ und unter „Neu“ Basilikum, Rucola und Parmesan

#### Scenario: Freitag
- **WHEN** der Spieler 1.5 antippt
- **THEN** stehen unter „Neu“ der Satz „Manche haben es eilig“ und die vier neuen Öle und Gewürze mit Bild

### Requirement: Tageskarte zeigt die Herausforderung
Die Tageskarten von 1.3, 1.4 und 1.7 SHALL unter „Neu“ ein Feld „Herausforderung“ zeigen: am 1.3 „Viele Kunden essen kein Fleisch“, am 1.4 „Kunden kommen zu zweit“ und am 1.7 „Kunden kommen in Wellen“. An den anderen Tagen SHALL es das Feld nicht geben.

#### Scenario: Sonntag
- **WHEN** der Spieler 1.7 antippt
- **THEN** steht dort „Herausforderung“ und darunter „Kunden kommen in Wellen“

#### Scenario: Tag ohne Herausforderung
- **WHEN** der Spieler 1.2 antippt
- **THEN** steht dort kein Feld „Herausforderung“

#### Scenario: Geschaffter Tag
- **WHEN** 1.4 schon einen Stern hat und der Spieler ihn antippt
- **THEN** stehen dort „Bisher 1 Stern“ und „Kunden kommen zu zweit“

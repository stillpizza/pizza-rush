## ADDED Requirements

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

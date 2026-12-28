# Design

## Context

Drei Handgriffe waren spielbar (Pull Request 69): selbst träufeln, loslassen genügt, Spritzer tippen. Runde 2 zeigt den gewählten für alle sieben Extras, siehe [uebersicht.jpg](uebersicht.jpg).

## Goals / Non-Goals

**Goals:** ein Handgriff für die ganze Station, der auf der Pizza zeigt, was man selbst gemacht hat.
**Non-Goals:** Geschicklichkeit bewerten, neue Preise.

## Decisions

- **Selbst träufeln.** Wahl des PO. Bedingung: Basilikum, Rucola und Parmesan gehen genauso. Zwei Handgriffe an einer Station müsste man sich merken.
- **Eine Portion reicht für etwa zwei Züge quer über die Pizza.** Beim Ausprobieren deckte weniger nur die halbe Pizza, mehr dauert zu lange. Wer still hält, bekommt auch etwas heraus.
- **Erst die ganze Portion zählt.** Sonst wären ein paar Krümel aus Versehen schon ein Fehler. Der Balken am Schild macht das sichtbar.
- **Drei passende Extras statt sieben.** Sieben Plätze passen nur kleiner nebeneinander, das hat der PO abgelehnt. Beim Belegen gilt dieselbe Regel mit vier Schalen.
- **Zwei Extras sind immer verschieden, sonst ist jede Mischung erlaubt.** Auch zwei Öle: Sie sind die spannendste Verwechslung.

## Risks / Trade-offs

- Jede Pizza sieht jetzt anders aus und wird neu gemalt → Frisches liegt sofort lose auf, das Bild folgt. Im Prototyp am PC stockt nichts stärker als beim Schneiden, auf dem iPhone prüft es der PO.
- Wer sehr schnell einpackt, sah im Prototyp kurz ein leeres Blech → die nächste Pizza früher malen und nachmessen.
- Klänge dürfen zusammen 1 MB groß sein, 61 kB sind frei → die drei neuen brauchen 34 kB.
- Oregano und Basilikum sind beide grün → Krümel gegen große Blätter, Dose gegen Schale.

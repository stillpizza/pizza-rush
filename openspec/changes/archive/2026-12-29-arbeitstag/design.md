# Design

## Context

Das Gesamtkonzept für die Story ist mit dem PO anhand von Skizzen abgestimmt (Issue #78). Dieser Schritt baut den Tag selbst, noch ohne Karte.

## Goals / Non-Goals

**Goals:** Ein Tag mit klarem Ende und einem Ergebnis, das man verbessern will.
**Non-Goals:** Karte, Belege, neue Schwierigkeit.

## Decisions

- **Feste Zahl Kunden statt Uhr.** Niemand wird mitten in der Arbeit unterbrochen, und jeder Tag hat dieselben Chancen.
- **Keine Anzeige der restlichen Kunden.** Wunsch des PO.
- **Sterne nur nach Gewinn.** Jede perfekte Pizza bringt 6 $, egal was bestellt ist. Fehler und Wartezeiten senken den Gewinn schon, ein zweites Maß würde sie doppelt zählen.
- **Grenzen:** 3 Sterne erlauben höchstens zwei Pizzen mit je einem Fehler (40 von 48 $). 1 Stern gibt es bei einem Fehler je Pizza (16 $), 2 Sterne liegen in der Mitte.
- **Verpasste Kunden senken die Grenzen nicht.** Wer zu langsam ist, soll das an den Sternen merken. Mit einem verpassten Kunden sind drei Sterne noch möglich, mit zweien nicht mehr (36 $).
- **Erst Summen, dann Einzelheiten.** Der PO will zuerst eine Zusammenfassung. „Details“ erscheint erst, wenn es Belege gibt, ein Knopf ohne Wirkung würde stören.
- **Der letzte Betrag bleibt kurz zu sehen,** bevor der Tagesabschluss erscheint.
- **Farben nach `docs/stil.md`:** „Story“ und „Endloses Spiel“ grün, die Schalter darunter bleiben gelb.

## Risks / Trade-offs

- Vier Zettel und vier Plätze reichen für 8 Kunden. Verpasst wird hier also nur, wer Bestellungen liegen lässt → Tage mit mehr Kunden oder Stoßzeiten machen es später schwerer.
- Die Grenzen sind gerechnet, nicht erspielt → der PO prüft sie auf dem iPhone. Danach sind es nur drei Zahlen.
- Ohne Karte ist jeder Arbeitstag gleich → der nächste Schritt bringt Abwechslung.

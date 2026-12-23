# Design

## Context

Der Teig zählt Tipps, der Ofen erkennt Doppeltipps. Berührungen gehören schon heute dem Bereich, in dem sie beginnen: Spalten, Ofen oder Arbeitsfläche.

## Goals / Non-Goals

**Goals:** Jede Handlung im Spiel ist ein Ziehen. Ausrollen und Sauce fühlen sich gleich an.

**Non-Goals:** Genauigkeit der Kreise bewerten, Menge der Sauce als Teil der Bestellung.

## Decisions

- **Ein Kreis zählt über den Winkel um die Teigmitte.** Hin- und Herwischen hebt sich dadurch auf, und Größe, Form und Tempo sind egal. Alternative wäre, die gezogene Strecke zu messen. Das ist einfacher, belohnt aber auch wildes Wischen.
- **Der Finger darf beim Kreisen über den Teig hinausgeraten.** Alternative wäre, nur direkt auf dem Teig zu zählen. Ein Ballen ist aber kleiner als eine Fingerkuppe.
- **Teig und Sauce nutzen dieselbe Kreiserkennung** in `src/core/`, ohne Browser testbar. So bleibt das Gefühl gleich, wenn wir es nachstellen.
- **Der Fortschritt wächst fließend,** nicht erst am Ende eines Kreises. Der Spieler sieht sofort, dass seine Bewegung wirkt.
- **Die Pizza verlässt den Ofen beim Loslassen,** nicht schon beim Schieben. So lässt sich ein Versehen noch zurückziehen.
- **Der Pfeil blinkt ruhig, etwa einmal pro Sekunde.** Schnelleres Blinken lenkt vom Belegen ab und kann empfindlichen Menschen schaden.

## Risks / Trade-offs

- [Der Ofen liegt am rechten Rand, zum Schieben bleibt wenig Platz] → Ein Drittel der Pizzabreite genügt, der Product Owner prüft es auf dem iPhone.
- [Der Finger verdeckt beim Kreisen den Teig] → Sauce und Teig sind in der Fläche sichtbar, auch das prüft der Product Owner.
- [Fünf Kreise pro Pizza können lang werden] → Die Anzahl steht an einer Stelle und lässt sich leicht ändern.

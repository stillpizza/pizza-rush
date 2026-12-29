# Design

## Context

Mit Skizzen im echten Spiel ausprobiert. Erste Fassung: Pause-Knopf unter dem Konto und beim Schneiden neben „Fertig“. Der PO wollte das Konto auf dem Tresen und beim Schneiden keinen Knopf, weil es ein Unterschritt ist.

## Goals / Non-Goals

**Goals:** Anhalten, neu starten und beenden, ohne dass Zettel oder Kunden Platz verlieren.
**Non-Goals:** Abrechnung, Einstellungen über den Ton hinaus.

## Decisions

- **Tablet in der Mitte des Tresens.** Nur dort ist Platz zwischen den beiden Schlangen und neben dem Karton. Es bleibt so klein, dass alle Bestellnummern zu lesen sind.
- **Hinweis als Text beim Zubereiten.** Ohne Konto im Bild wäre sonst unklar, warum der Teigballen zurückkehrt.
- **Der Knopf wirkt erst beim Loslassen,** wie die Zettel daneben.
- **Automatische Pause statt sofort weiterspielen.** Nach einem Anruf braucht man einen Moment, bis man wieder im Spiel ist.
- **Farben nach `docs/stil.md`:** „Weiter“ grün, die Schalter gelb, „Neu starten“ und „Spiel beenden“ unauffällig hell, die Bestätigung rot.
- **Die Rückfrage nimmt erst nach einem Moment Tipps an.** „Ja“ liegt dort, wo vorher „Neu starten“ und „Spiel beenden“ standen. Ein doppelter Tipp soll nie ein Spiel verwerfen.
- **Die ganze Szene hält an, nicht nur die Spielregeln.** Auch Meldungen und Bewegungen sollen stillstehen.

## Risks / Trade-offs

- Unterwegs sieht man nicht, wie viel Geld übrig ist → Kosten sind klein, und vor der Pleite warnt der Hinweis. Beim Test besonders darauf achten.

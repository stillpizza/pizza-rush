# Design

## Context

Eine Pizza kennt heute nur ihre Zutaten und ihre Backzeit. Die Kopfzeile zeigt „Beladen: 3/8“.

## Goals / Non-Goals

**Goals:** Auf einen Blick sehen, was noch fehlt, ohne das Fallen aus den Augen zu verlieren.

**Non-Goals:** Fertige Optik. Der Zettel ist ein Platzhalter, bis der Grafikstil über Varianten feststeht.

## Decisions

- **Ein wartender Kunde statt mehrerer.** Mehrere Zettel gleichzeitig wären spannender, aber der Spieler müsste Pizzen zuordnen, und auf dem Handy fehlt der Platz. Mehr Kunden können später den Schwierigkeitsgrad erhöhen.
- **Die Bestellung wechselt beim Einschieben, nicht beim Abfertigen.** Sonst stünde der Spieler während des Backens ohne Ziel da.
- **An der Pizza im Ofen steht nur die gewünschte Backstufe.** An den Zutaten lässt sich dort nichts mehr ändern, der ganze Zettel wäre zu klein zum Lesen.
- **Der Pfeil folgt dem Wunsch.** Bliebe er wie bisher, würde er bei „Halbfertig“ zu spät und bei „Gut gebräunt“ zu früh auffordern.
- **Fehler werden schon beim Belegen sichtbar,** nicht erst am Ende. So kann der Spieler reagieren.
- **Falsche Zutaten verhindern den Verkauf nicht.** Der Abzug folgt mit dem Geld, hier werden Fehler nur gezeigt.

## Risks / Trade-offs

- [Zettel und Fallen gleichzeitig zu beobachten, überfordert] → Große Symbole und Zahlen, der Product Owner prüft es auf dem iPhone.
- [Bestellte Zutaten fallen zufällig lange nicht] → Erst beobachten. Falls es stört, fallen bestellte Zutaten häufiger.

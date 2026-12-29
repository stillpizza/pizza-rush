# Design

## Context

Oben sind Konto und bis zu vier Zettel untergebracht, beim Schneiden füllen die Zettel die ganze Zeile. Mit einer Skizze im echten Spiel ausprobiert.

## Goals / Non-Goals

**Goals:** Jederzeit anhalten, ohne dass Zettel, Schalen oder Knöpfe kleiner werden.
**Non-Goals:** Runde beenden, Einstellungen über den Ton hinaus.

## Decisions

- **Knopf unter dem Konto statt daneben.** Daneben ginge Platz für die Zettel verloren. Beim Schneiden ist oben nichts frei, dafür unten links neben „Fertig“.
- **Der Knopf wirkt erst beim Loslassen.** Beim Schneiden beginnt oder endet dort leicht ein Wisch, der soll nicht anhalten.
- **Automatische Pause statt sofort weiterspielen.** Nach einem Anruf braucht man einen Moment, bis man wieder im Spiel ist. Beim Schneiden wären sonst die ersten Zutaten verloren.
- **„Weiter“ ist grün, die Schalter sind gelb.** Grün heißt laut `docs/stil.md` „jetzt richtig“. So ist auf einen Blick klar, was zurück ins Spiel führt.
- **Die ganze Szene hält an, nicht nur die Spielregeln.** Auch laufende Bewegungen wie Meldungen und fallende Zutaten sollen stillstehen.

## Risks / Trade-offs

- In der Pause kann man in Ruhe auf die Zettel schauen → Das Bild dahinter ist stark abgedunkelt, und es gibt keine Bestenliste.

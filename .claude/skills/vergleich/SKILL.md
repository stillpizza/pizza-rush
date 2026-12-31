---
name: vergleich
description: Macht Bilder aller Ansichten des Spiels, links der alte und rechts der neue Stand, und zeigt dem PO die Unterschiede. Nutzen bei „/vergleich“ und bei jeder Änderung an Schrift, Farben, Abständen, Texten oder Bildern, die mehr als eine Ansicht treffen kann.
---

# /vergleich

1. `npm run vergleich` ausführen, für einzelne Ansichten `npm run vergleich -- tresen karte`. Verglichen wird mit `origin/main`, anders mit `--basis=<Commit>`. Der eigene Stand muss nicht committet sein.
2. Die Bilder in `vergleich/` selbst ansehen: Ragt Text über den Rand, stößt etwas an, ist etwas ungewollt anders? Zufälliges wie Kunden oder Rauch zählt nicht.
3. Dem PO nur die Ansichten schicken, in denen sich etwas ändert, und in einem Satz sagen, worauf er achten soll.
4. Kommt eine neue Ansicht ins Spiel, sie in `tests/ansichten/ansichten.spec.ts` ergänzen. Steht bei „vorher“ „nicht erreicht“, liegen Knöpfe inzwischen woanders.

Die Bilder ersetzen weder Tests noch den Blick des PO auf sein iPhone.

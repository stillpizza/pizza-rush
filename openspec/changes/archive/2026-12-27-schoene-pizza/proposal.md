# Proposal

## Why

Die Pizza ist das Herzstück des Spiels, sieht aber noch nicht so aus: Ganze Tomaten und Pilze liegen verstreut herum, und am Ende ist immer Käse zu sehen, auch wenn keiner drauf ist (Issue #45).

## What Changes

- **Geschnitten:** Zutaten liegen als Scheiben, Streifen und Raspel auf der Pizza und in den Schalen. Eine Portion verteilt sich von selbst.
- **Käse zählt:** keiner, einer, zwei oder drei sehen klar verschieden aus. Er schmilzt und läuft über die Zutaten.
- **Backen:** Teig, Sauce, Käse und Zutaten bräunen mit jeder Stufe.
- **Fertig:** echte Spalte nach dem Schneiden, neu gezeichnete Extras. Basilikum und Rucola sind klar zu unterscheiden (#58).

So sieht es aus: [uebersicht.jpg](uebersicht.jpg)

**Nicht dabei:** neue Zutaten (#46), Öle und Gewürze (#47), Knöpfe und Wege (#56, #57). Regeln, Preise und Bedienung bleiben gleich.

## Capabilities

### New Capabilities

- `pizza-aussehen`: wie die Pizza roh, gebacken und fertig aussieht

### Modified Capabilities

- `pizza-belegen`: aufgelegt wird eine Portion in Stücken

## Impact

Neuer Pizza-Maler, Ansichten Zubereiten, Ofen und Fertig, Schalen, kleine Pizza-Bilder, Tests, `docs/stil.md`, `docs/quellen.md`.

## Annahmen

- Speck liegt in kurzen Streifen statt in Würfeln. So passt er zum Speck auf dem Zettel.
- Mehr als drei Käse sehen fast aus wie drei.
- Im Flug und auf dem Zettel bleiben Zutaten ganz.
- Beim Zubereiten schaut man etwas steiler auf die Pizza.

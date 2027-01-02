## Context

Die Spielzeit läuft in `PlayScene.update` über `round.advance(ms)`. Ein Schritt ist dort in der Länge begrenzt, damit nach einer Pause nichts springt. Sterne und Highscore werden in `src/story.ts` und `src/highscores.ts` gespeichert.

## Goals / Non-Goals

**Goals:** Der PO kann jeden Tag sofort und schneller testen, ohne seinen Spielstand zu verändern.

**Non-Goals:** eine Spielfunktion für alle (#98).

## Decisions

- **Schalter in `sessionStorage`.** Er übersteht Neuladen und das Laden einer neuen Version, aber nicht das Schließen der App. `localStorage` würde ihn für immer behalten.
- **Die geschenkten Sterne werden nur angezeigt**, nie gespeichert. So kann das Ausschalten nichts verlieren.
- **Vorspulen heißt zwei Schritte je Bild** statt eines doppelt so langen. So greift die Begrenzung nicht, und Backstufen werden nicht übersprungen. Bewegungen, die auf den Finger antworten, behalten ihr Tempo.
- **Platz des Knopfs:** Mitte bei x 370, y 333, 38 Punkte groß, Tastfläche 44. Dort ist auf allen vier Stationen frei, am Tresen liegt er auf dem Ärmel des abholenden Gasts. Pizzen im Ofen gehen beim Antippen vor.

## Risks / Trade-offs

- Beim Anrichten liegt der Knopf dicht an einer Schnittmarke → Ein Schnitt darf auch auf dem Knopf beginnen, nur ein Tipp schaltet um.
- Doppeltes Tempo braucht mehr Rechenzeit → nur die Spielregeln rechnen doppelt, gemalt wird gleich viel.

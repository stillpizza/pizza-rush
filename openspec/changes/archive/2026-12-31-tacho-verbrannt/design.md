# Design

## Context

Der Ring hat fünf gleich große Abschnitte. Verbrannt ist die Pizza nach 24 Sekunden, am Anfang des fünften. Der PO hat am 31.12.2026 zwei spielbare Entwürfe mit dem echten Ofen verglichen (PR #119).

## Goals / Non-Goals

**Goals:** Auf einen Blick sehen, wie viel Zeit bis zum Verbrennen bleibt.

**Non-Goals:** andere Backzeiten, ein neuer Tacho, neue Texte.

## Decisions

- **Gewählt: gestreifter Bereich am Ende des Rings.** Nicht gewählt: ein Ring, der beim Verbrennen voll ist und an einer Flamme endet. So bleiben Aufteilung und Lage des grünen Bereichs, wie der Spieler sie kennt.
- **Streifen statt einer roten Fläche.** Rot ist auf dem Ring schon der Fortschritt nach Grün. Die Streifen unterscheiden den Bereich davon, bis die Pizza verbrannt ist. Dann ist beides rot, weil es nichts mehr zu retten gibt.
- **Streifen in den Bilddateien des Tachos, nicht im Code gezeichnet.** Der Ring selbst liegt schon dort, und die Bilder sind auf jedem Gerät scharf. Den roten Abschnitt nach dem Verbrennen zeigt ein eigenes Bild je Wunsch.

## Risks / Trade-offs

- Die Streifen sind auf dem iPhone nur wenige Punkte breit → wie im Entwurf vier breite Streifen statt vieler schmaler.
- Bei „Kross“ grenzt Grün direkt an die Streifen → ein schmaler dunkler Spalt trennt sie.

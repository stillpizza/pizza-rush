# Proposal

## Why

Im endlosen Spiel steigt das Tempo nur bis Pizza 20, und verpasste Kunden haben keine Folge. Gute Spieler können ewig weiterspielen, und ihr Ergebnis ist danach vergessen (Issues 108 und 115).

## What Changes

- **Tempo:** Jede verkaufte Pizza macht das endlose Spiel schneller, bis 10 sanft, bis 40 mittel, danach kaum noch.
- **Ende:** Nach 10 verpassten Kunden oder mit der Pleite ist Schluss. Am Tresen steht, wie viele schon verpasst sind.
- **Kassenbon:** Jedes Ergebnis kommt als Bon mit Stempel, auch der Tagesabschluss in der Story.
- **Highscore:** Die fünf besten Spiele bleiben gespeichert. Auf dem Startbildschirm hängt ein Neonschild, ein Tipp darauf zeigt Einzelheiten und die Top 5.
- Die Schalter für Geräusche und Musik fallen auf dem Endbild weg. Es gibt sie weiter in den Einstellungen und im Pause-Menü.

**Nicht dabei:** andere Tage und Sternziele, Schwierigkeitsgrade (Issue 111), mehr Schimmel, Klingel, mehr Extras (Issues 151 bis 153), Online-Rangliste, ein Geräusch zum Stempel.

## Capabilities

### New Capabilities

- `highscore`: die fünf besten Spiele, Schild und Einzelheiten.

### Modified Capabilities

- `tresen`: Tempo und verpasste Kunden im endlosen Spiel.
- `geld`: Spielende und was der Bon zeigt.
- `arbeitstag`: Tagesabschluss als Bon.
- `ton`: keine Schalter auf dem Endbild.

## Impact

Spielregeln, Endbild, Tagesabschluss, Startbildschirm, Speicher auf dem Gerät, Simulator, `docs/stil.md`, `docs/spielidee.md`.

## Annahmen

- Abgebrochene Spiele und Spiele ohne verkaufte Pizza zählen nicht.
- „Neues Spiel“ löscht nur die Story, nie den Highscore.

## Why

Verpasste Kunden gehen ungesehen weiter, wenn der Spieler gerade an einer anderen Station ist (#85). Beim Anrichten ist nicht zu sehen, welche Pizzen noch folgen (#114).

## What Changes

- Ist die Schlange voll, wird die Sprechblase am Knopf „Tresen“ rot. So bleibt Zeit, noch zu reagieren.
- Geht jemand weiter, steht das kurz rot auf jeder Station.
- Am Tresen kommt der Kunde hinter der Schlange vorbei und geht verärgert weiter.
- Beim Anrichten stehen unter „Danach“ die Nummern der Pizzen, die noch warten.

Nicht dabei: ein Geräusch dazu (#27), die Reihenfolge selbst wählen (#84, abgelehnt), weniger Trinkgeld oder andere Folgen.

Annahmen, weil der PO das Paket vom 01.01.2027 ohne Rückfrage freigegeben hat: Aussehen und Platz der Meldung, 2,5 Sekunden Dauer, am Arbeitstag ohne Zahl.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `tresen`: Meldung auf jeder Station, Kunde geht sichtbar weiter
- `stationen`: rote Sprechblase bei voller Schlange
- `pizza-fertigmachen`: „Danach“ mit den wartenden Pizzen

## Impact

Tresen, Leiste unten, Anrichten. Tempo und Schwierigkeit bleiben gleich.

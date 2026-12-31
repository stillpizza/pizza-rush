# Proposal

## Why

Wer einen Hinweis schon gelesen hat, sieht ihn erst wieder, wenn er seinen Fortschritt löscht. Außerdem lässt sich Ton bisher nur ganz ein- oder ausschalten (Issue #112).

## What Changes

- **Einstellungen:** Neue Seite, erreichbar von der Startseite. Die Schalter für Geräusche und Musik ziehen dorthin um.
- **Lautstärke:** Je ein Regler für Geräusche und Musik.
- **Tutorials:** Je ein Schalter für Story und endloses Spiel, beide anfangs an. Damit gibt es Hinweise erstmals auch im endlosen Spiel.
- **Zurücksetzen:** Alle Hinweise kommen in beiden Modi noch einmal. Sterne und Tage bleiben.

**Nicht dabei:** Einstellungen im laufenden Spiel, neue Hinweise, Schwierigkeitsgrade (#111).

## Capabilities

### New Capabilities

- `einstellungen`: Seite mit Ton, Lautstärke und Tutorials

### Modified Capabilities

- `hinweise`: gelten auch im endlosen Spiel und lassen sich abschalten
- `ton`: Schalter in den Einstellungen statt auf dem Startbildschirm
- `pizza-belegen`: Startbildschirm mit „Einstellungen“
- `karte`: Ein neues Spiel lässt die Einstellungen, wie sie sind

## Impact

Startbildschirm, Ton, Hinweise, Speicherung, Texte, Tests.

## Annahmen

- Pause-Menü und Endbild behalten ihre Schalter für Geräusche und Musik.
- Ganz rechts ist es so laut wie heute, die Regler machen nur leiser.
- Ganz links heißt aus. Wieder eingeschaltet gilt die letzte Lautstärke.
- „Neues Spiel starten“ setzt die Hinweise nur zurück, wenn es schon Sterne gibt. Sonst kämen im endlosen Spiel gelesene Hinweise doppelt.
- Zurücksetzen fragt nicht nach, denn es geht nichts verloren.

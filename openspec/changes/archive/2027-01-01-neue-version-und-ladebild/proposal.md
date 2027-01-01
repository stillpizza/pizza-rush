## Why

War die App noch offen, läuft nach einem Update die alte Version einfach weiter (#149). Beim Start ist der Bildschirm 2 bis 3 Sekunden schwarz (#139).

## What Changes

- Das Spiel fragt beim Öffnen und bei jeder Rückkehr in die App, ob es eine neue Version gibt, und lädt sie von selbst.
- Neu geladen wird nur auf dem Startbildschirm und der Karte, nie in einem laufenden Spiel.
- Bis der Startbildschirm steht, dreht sich eine Pizza.

Nicht dabei: ein Knopf zum Neuladen, Spielen ganz ohne Netz, Ton ohne ersten Tipp (#140).

Annahmen, weil der PO das Paket vom 01.01.2027 ohne Rückfrage freigegeben hat: Neu geladen wird von selbst statt über einen Knopf. Das Ladebild ist eine sich drehende Pizza.

## Capabilities

### New Capabilities

- `app-start`: was vom Öffnen der App bis zum Startbildschirm passiert

### Modified Capabilities

Keine.

## Impact

`index.html`, `vite.config.ts`, neue Datei `src/newVersion.ts`, Startbildschirm und Karte.

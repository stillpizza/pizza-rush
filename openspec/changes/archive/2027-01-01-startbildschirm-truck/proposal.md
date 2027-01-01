# Proposal

## Why

Auf dem Startbildschirm war keine Pizza zu sehen, obwohl sich alles um sie dreht. „Story fortsetzen“ verdeckte Räder und Kunden, „Einstellungen“ war so groß wie der Hauptknopf, und der Food Truck verschwand vor dem ebenfalls schwarzen Schild. Der PO hat in drei Runden Varianten gewählt (Pull Request 144) und die Umsetzung freigegeben.

## What Changes

- **Food Truck in Türkis**, frei auf der Straße. Der Koch hält einen Pizzakarton, im Ofen sind zwei Pizzen angedeutet, der Schornstein sitzt über dem Ofen. Links steht ein Kunde, rechts stehen drei an.
- **Weniger Knöpfe:** ein grüner Hauptknopf, darunter klein der Rest. Die Einstellungen öffnet ein Zahnrad oben rechts.
- **„Neues Spiel“** statt „Neues Spiel starten“, damit beide kleinen Knöpfe nebeneinander passen.
- **Ladenschilder** sind auf dem Startbildschirm nicht zu sehen, am Tresen schon.

**Nicht dabei:** Ablauf beim Öffnen, Rückfrage vor einem neuen Spiel, Inhalt der Einstellungen, Nutzung des ganzen Bildschirms (Issue 138), Ladeanimation (Issue 139).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `pizza-belegen`: Anordnung und Namen der Knöpfe auf dem Startbildschirm.
- `einstellungen`: Zahnrad statt Knopf.
- `strasse`: Ladenschilder nur am Tresen.

## Impact

Startbildschirm, Bilder von Straße und Food Truck, `docs/stil.md`, `docs/spielidee.md`, Browser-Tests.

## Annahmen

- Der Food Truck ist überall derselbe, also auch auf der Karte und als Symbol der Station Tresen türkis.
- Die Versionsnummer bleibt unten stehen.

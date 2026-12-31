# Proposal

## Why

Holt der Spieler eine Pizza zu früh oder zu spät heraus, steht nur kurz „Etwas früh“ oder „Etwas spät“ da. Was das kostet, erfährt er nicht. Bei einer verbrannten Pizza sieht er weder die Folgen, noch wie es weitergeht (Issue #116).

## What Changes

Drei neue Hinweise am Ofen, jeder nur beim ersten Mal:

- **„Noch zu früh“:** kommt, bevor die Pizza herausgeht. Sie bleibt im Ofen und backt nach „OK“ weiter.
- **„Zu lange gebacken“:** kommt beim Herausholen. Die Pizza liegt danach an der Station Fertig und lässt sich mit Abzug verkaufen.
- **„Verbrannt!“:** kommt, sobald der Spieler am Ofen eine verbrannte Pizza sieht. Er nennt die Folgen und den nächsten Schritt: antippen, wegwerfen, neu zubereiten.

**Nicht dabei:** Backzeiten, Preise und Alarm ändern sich nicht. Welche Bestellung nach dem Wegwerfen zuerst dran ist, bleibt Issue #84.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `hinweise`: drei neue Hinweise
- `pizza-backen`: Beim ersten Mal bleibt eine zu früh angetippte Pizza im Ofen

## Impact

Hinweise, Ofen, Texte, Tests.

## Annahmen

- Eine rohe Pizza löst keinen Hinweis aus. Sie bleibt wie bisher liegen, mit „Noch roh“.
- „Zu früh“ und „zu spät“ gibt es erst ab Tag 1.4 und im endlosen Spiel, denn vorher wünscht niemand eine Bräunung. Verbrennen kann eine Pizza ab Tag 1.1.
- Verbrennt eine Pizza, während der Spieler woanders ist, kommt der Hinweis erst am Ofen.
- Auch wer schon alle Tage geschafft hat, sieht die drei Hinweise einmal.

# Proposal

## Why

Wer zu wenig oder zu viel auf die Pizza legt, bekommt beim Abkassieren weniger Geld, ohne zu wissen warum. Auch das Schneiden der Zutaten erklärt das Spiel heute nicht (Issue #106).

## What Changes

Drei neue Hinweise, wie die bisherigen vier: jeder nur einmal, nur an Arbeitstagen, das Spiel hält an, mit „OK“ geht es weiter.

| Hinweis | Wann | Was der Spieler lernt |
|---|---|---|
| Zu wenig drauf | „In den Ofen“, obwohl etwas fehlt | 2 $ weniger je fehlender Portion, weniger Trinkgeld, nachlegen geht noch |
| Zu viel drauf | sobald die erste Portion zu viel oder eine nicht bestellte Zutat landet | 2 $ weniger je Portion, weniger Trinkgeld, herunternehmen geht nicht |
| So schneidest du | die Seite zum Schneiden öffnet sich zum ersten Mal | wischen oder doppelt antippen, mehrere in einem Wisch bringen mehr, bei vollen Schalen kommt nichts mehr |

**Nicht dabei:** Zutaten wieder herunternehmen, andere Preise oder Abzüge, Änderungen an den bisherigen Hinweisen, Hinweise im endlosen Spiel, die Pizza im Ofen drehen (Issue #105).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `hinweise`: drei neue Hinweise
- `pizza-backen`: Beim ersten Mal kommt vor dem Ofen der Hinweis, wenn etwas fehlt

## Impact

Hinweise, Zubereiten, Texte, Tests.

## Annahmen

- „Zu wenig“ heißt: Schon eine fehlende Portion genügt, anders als bei Schnitten und Extras.
- Nach „OK“ liegt die Pizza noch da. Beim nächsten „In den Ofen“ geht sie auch unvollständig hinein.
- Auch wer schon Sterne hat, sieht die drei Hinweise beim nächsten Anlass einmal.

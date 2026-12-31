# Design

## Context

Der Entwurf zeigt alle drei Hinweise im echten Spielbild.

## Goals / Non-Goals

**Goals:** Der Spieler versteht beim ersten Fehler am Ofen, was er kostet und was er jetzt tun kann.
**Non-Goals:** ein dauerhafter Schutz vor zu frühem Herausholen.

## Decisions

- **„Zu früh“ kommt vor dem Herausholen, nicht danach.** So lässt sich der Fehler noch vermeiden, wie bei „Das wäre zu viel“, das der PO bestätigt hat.
- **„Zu spät“ kommt beim Herausholen, nicht schon beim Alarm.** Beim Alarm zählt jede Sekunde, und wer dann schnell tippt, soll nicht gestört werden. Zurückdrehen lässt sich das Backen ohnehin nicht.
- **„Verbrannt!“ kommt am Ofen, nicht auf jeder Station.** Dort sieht der Spieler die Pizza und kann sie gleich wegwerfen. Auf anderen Stationen würde der Hinweis ihn mitten in der Arbeit unterbrechen.
- **Zu früh und zu spät zeigen den Tacho, verbrannt die Pizza selbst.** Den Tacho kennt der Spieler aus dem Ofen. Bei der verbrannten Pizza sagt ihr Aussehen mehr.

## Risks / Trade-offs

- „OK“ liegt über der ersten Pizza im Ofen → ein Doppeltipp auf „OK“ darf sie weder herausholen noch wegwerfen.

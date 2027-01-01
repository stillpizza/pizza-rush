---
name: rueckmeldung
description: Nimmt Eindrücke vom Testen auf, sortiert sie in Fehler, Wünsche und Fragen und geht sie mit dem PO einzeln durch. Nutzen bei „/rueckmeldung“ und wenn der PO nach dem Spielen mehrere Beobachtungen schickt, seine eigenen oder die anderer Testspieler.
---

# /rueckmeldung

Ziel: Nichts geht verloren, und der PO bestimmt das Tempo.

1. **Nachsehen.** Zu jedem Punkt prüfen, wie es heute ist (`openspec/specs/`, Code) und ob es schon ein Issue gibt. Verworfenes steht unten in der Merkliste (Issue #150).
2. **Sortieren** und dem PO kurz zeigen:
   - Fehler: Das Spiel weicht von den Specs ab oder geht kaputt.
   - Wunsch: Es soll anders sein als heute.
   - Frage: Hier genügt eine Antwort.
3. **Backlog.** Was er „fürs Backlog“ nennt, wird ein Issue mit Wunsch, heutigem Stand und offenen Fragen und kommt in die Merkliste. Nicht umsetzen und keine Lösung festlegen. Das Repo ist öffentlich: Testspieler nie mit Namen oder Beziehung zum PO nennen.
4. **Den Rest einzeln durchgehen.** Immer nur einen Punkt nennen und seine Antwort abwarten. Hat sie zu einer Änderung geführt, erst diese live bringen und von ihm bestätigen lassen, dann den nächsten Punkt nennen.
   - Fehler ohne neues Verhalten: Branch und Pull Request.
   - Neues oder geändertes Verhalten: `/feature`. Optik, Spielgefühl, Texte und Ton: erst `/varianten`. Zu leicht, zu schwer, zu langsam: `/balancing`.
5. **Festhalten.** Nach jeder Antwort Merkliste und offene Testliste aktualisieren. Bestätigt ist nur, was der PO selbst bestätigt hat. Was nur auf dem echten iPhone zu prüfen ist, bleibt bis dahin ein Testauftrag.

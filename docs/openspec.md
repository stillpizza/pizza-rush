# OpenSpec in fünf Minuten

OpenSpec trennt zwei Dinge:

- **Specs** (`openspec/specs/`): was das Spiel heute kann.
- **Changes** (`openspec/changes/<name>/`): was sich ändern soll. Nach der Umsetzung wandert der Change ins Archiv, und die Specs sind auf dem neuen Stand.

## Die vier Dateien eines Changes

| Datei | Frage | Worauf du achtest |
| --- | --- | --- |
| `proposal.md` | Warum und was? | Ist das mein Problem? Fehlt etwas, ist etwas zu viel? |
| `specs/…/spec.md` | Wie verhält sich das Spiel? | Jedes Scenario im Kopf durchspielen. Würde ich es genau so testen? |
| `design.md` | Wie wird es gebaut? | Nur die Entscheidungen, überfliegen reicht. |
| `tasks.md` | In welchen Schritten? | Ist es klein genug? |

Die Spec ist die wichtigste Datei: Aus jedem Scenario wird ein Test. `ADDED`, `MODIFIED` und `REMOVED` zeigen, was sich gegenüber heute ändert.

## Ablauf

1. `/openspec-explore`: laut nachdenken, wenn die Idee noch unklar ist
2. `/openspec-propose`: Vorschlag schreiben lassen, **du prüfst und gibst frei**
3. `/openspec-update-change`: Vorschlag nachbessern, falls etwas nicht passt
4. `/openspec-apply-change`: umsetzen
5. `/openspec-archive-change`: abschließen, Specs aktualisieren

`/feature` führt durch dieselben Schritte und ergänzt Issue, Review und Veröffentlichung. Zum Üben kannst du jeden Schritt auch einzeln aufrufen. Eine Übersicht im Terminal zeigt `npx openspec view`.

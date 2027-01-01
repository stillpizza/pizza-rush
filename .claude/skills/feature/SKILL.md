---
name: feature
description: Führt ein Feature für Pizza Rush von der Idee bis live - Issue, OpenSpec-Vorschlag zur Freigabe, Umsetzung, Review, Archiv, Auto-Merge. Nutzen bei „/feature <Idee oder Issue-Nummer>“ und wenn der PO ein neues Feature oder geändertes Spielverhalten beschreibt.
---

# /feature

Ziel: Der PO entscheidet genau einmal, beim Vorschlag. Alles andere läuft durch.

## 1. Idee klären
- Gibt es mehrere sinnvolle Wege und hat der PO seinen noch nicht beschrieben? Zuerst eine offene Frage: „Wie stellst du es dir vor?“ Keine Liste eigener Lösungen. Aus der Antwort entsteht ein spielbarer Prototyp (`/varianten`) oder gleich der Vorschlag.
- Nur fragen, was Umfang oder sichtbares Verhalten ändert. Kleinigkeiten als Annahme festhalten.
- Issue suchen oder anlegen (`gh issue create`): Wunsch und Nutzen in wenigen Sätzen.
- Zu groß für einen Pull Request? In mehrere Issues teilen und mit dem kleinsten spielbaren Teil beginnen.
- Hängt das Ergebnis am Geschmack (Optik, Spielgefühl, Texte, Sound)? Erst `/varianten`. Geht es um Tempo, Geld oder Schwierigkeit? Erst `/balancing`.

## 2. Vorschlag
- Branch `feature/<change-name>` von aktuellem `main`.
- Skill `openspec-propose` ausführen, danach `npx openspec validate <change-name> --strict`.
- Dem PO zeigen: Ziel, Verhalten (die Scenarios in Alltagssprache), was nicht dazugehört, offene Fragen, Links zu den Dateien. Dazu ein bis zwei Sätze, was an diesem Vorschlag für OpenSpec lehrreich ist.
- **Hier anhalten, bis der PO freigibt.** Änderungswünsche mit `openspec-update-change` einarbeiten.

## 3. Umsetzung
- Skill `openspec-apply-change`. Jedes Scenario bekommt einen Test: Spielregeln als Unit-Test in `tests/unit/`, Bedienung in `tests/e2e/`.
- Selbst spielen: im eingebauten Browser in Handygröße und am Desktop, Screenshot ansehen, Konsole prüfen.
- `npm run check` und die betroffenen Browser-Tests müssen lokal grün sein. Den vollen Lauf macht GitHub: Pull Request früh anlegen, Review währenddessen.
- Ändert sich die Optik an mehreren Stellen, `/vergleich` ansehen und dem PO zeigen.

## 4. Review
- `/code-review medium` auf den Branch. Echte Fehler beheben, Stilfragen ignorieren.

## 5. Abschluss
- Skill `openspec-archive-change` auf demselben Branch, damit Specs und Code zusammen landen.
- Version in `package.json` erhöhen (`npm version minor --no-git-tag-version`, bei Korrekturen `patch`). Sie steht auf dem Startbildschirm.
- Pull Request mit `Closes #<Issue>`, Annahmen und Testauftrag fürs iPhone. Dann `gh pr merge --auto --squash`.
- Bei roten Checks Ursache beheben, nie Checks abschwächen.
- Nach dem Merge dem PO den Live-Link mit `?v=<kurzer Commit>` nennen und was er auf dem iPhone prüfen soll. Seine Rückmeldung läuft über `/rueckmeldung`.

## 6. Übergabe
- Hat der PO die Version bestätigt, beginnt der nächste größere Schritt in einer neuen Session. Korrekturen an der gerade gelieferten Version bleiben hier.
- Vorher festhalten, was die neue Session braucht und was weder Code noch Specs verraten: Entscheidungen und Ablehnungen des PO im Issue, Dauerhaftes in der Memory.
- Die neue Session dem PO als Karte vorschlagen, mit Issue, Ziel, offenen Entscheidungen und dem Hinweis auf `/feature`. Er startet sie.

# Design

## Context

Den Aufbau hat der PO beschrieben. Der Entwurf zeigt ihn im echten Spiel.

## Goals / Non-Goals

**Goals:** Ton und Tutorials an einer Stelle, ohne den Fortschritt anzufassen.
**Non-Goals:** ein zweiter Weg zu den Einstellungen aus dem laufenden Spiel.

## Decisions

- **Schalter und Regler nebeneinander, nicht nur ein Regler.** Ein Tipp schaltet stumm, und die gewählte Lautstärke bleibt erhalten.
- **Der Regler macht nur leiser.** Geräusche lauter als heute würden verzerren. Wer mehr Musik möchte, stellt die Geräusche leiser und das Gerät lauter.
- **Was gelesen ist, gilt für beide Modi gemeinsam.** Nur an oder aus ist getrennt. So kommt nichts doppelt.
- **Die Einstellungen gehören zum Gerät, die gelesenen Hinweise zum Spielstand.** Ein neues Spiel ändert deshalb nichts an Ton und Schaltern.
- **Das Zurücksetzen hat eine eigene Nummer im Spielstand.** Sonst brächte ein zweiter offener Tab die gelesenen Hinweise sofort zurück.

## Risks / Trade-offs

- Wer die Story noch nicht kennt, bekommt im endlosen Spiel mehrere Hinweise kurz nacheinander → jeder kommt erst, wenn er gebraucht wird, und lässt sich abschalten.
- Zwei Tipps mehr bis zum Tonschalter auf der Startseite → im Pause-Menü bleibt er direkt erreichbar.

# Design

## Context

Selbst berechnete Musik gefiel in der Hörrunde nicht (Pull Request #25). Das neue Stück stammt aus ElevenLabs, Tarif Starter: 90 Sekunden, 125 Schläge pro Minute.

## Goals / Non-Goals

**Goals:** Musik ohne Lücke, die Geräusche nicht überdeckt. Das Stück lässt sich später austauschen.

**Non-Goals:** Musik, die auf das Spielgeschehen reagiert.

## Decisions

- **Schleife aus 36 Takten** (69,12 Sekunden) statt des ganzen Stücks: Dort passen Ende und Anfang fast genau zusammen. 90 Sekunden enden mitten im Takt.
- **MP3 mit 128 kbit/s** statt WAV: 1,1 statt 12 MB, und jeder Browser spielt es ab. MP3 fügt am Anfang eine kurze Pause ein. Deshalb liegt vor und hinter der Schleife je eine halbe Sekunde Reserve.
- **Gemeinsame Tonausgabe, getrennte Regler** statt eines eigenen Musikspielers: So gelten Freigabe durch Safari und Stille beim App-Wechsel für beides.
- **Musik nur im Spiel** statt auch auf dem Startbildschirm: Browser erlauben Ton erst nach einer Berührung, und die startet meist schon das Spiel.
- **Nur die bearbeitete Schleife ins öffentliche Repo.** Die Bedingungen erlauben das Spiel, regeln öffentliche Repos aber nicht. `docs/quellen.md` vermerkt, dass die Datei nicht zur Weiterverwendung freigegeben ist.

## Risks / Trade-offs

- [Musik stört auf Dauer] → Eigener Schalter, Lautstärke wählt der PO in der Hörfassung.
- [Nach dem Laden braucht die Musik rund 25 MB Arbeitsspeicher] → Für ein einzelnes Stück vertretbar.

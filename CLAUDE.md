# Pizza Rush

Browser-Spiel (Phaser 4, TypeScript, Vite). Spielidee: `docs/spielidee.md`. Gültiges Verhalten: `openspec/specs/`. Optik und Ton: `docs/stil.md`.

## Arbeitsweise

- Neue Features und Änderungen am Spielverhalten laufen über `/feature`. Der Product Owner (PO) gibt den OpenSpec-Vorschlag frei, vorher wird nichts umgesetzt. Danach läuft alles ohne Rückfrage bis live.
- Bei Optik, Spielgefühl, Texten und Sound nicht raten: erst `/varianten`, dann der PO wählt.
- Rückmeldungen vom Testen laufen über `/rueckmeldung`, immer ein Punkt nach dem anderen. Zu leicht, zu schwer, zu langsam: erst `/balancing`, dann der PO wählt.
- Bei einer neuen Idee zuerst fragen, wie der PO sie sich vorstellt, dann einen Prototyp zeigen statt einer Liste von Lösungen.
- Je größerem Schritt eine neue Session. Was sie wissen muss, steht im Issue.
- Kleine Korrekturen ohne neues Verhalten brauchen keinen OpenSpec-Change, aber immer Branch und Pull Request.
- `main` ist geschützt. Gemergt wird nur per Auto-Merge (Squash) mit grünen Pflicht-Checks. Nach dem Merge laufen die Browser-Tests nur noch einmal, wenn der Inhalt vom geprüften Pull Request abweicht.
- Der PO lernt OpenSpec: Fachbegriffe beim ersten Auftreten kurz erklären.

## Befehle

- `npm run check`: Format, Lint, Typen, Unit-Tests, Specs. Läuft auch als Stop-Hook.
- `npm run test:e2e`: spielt im Browser (Projekte `iphone` und `desktop`), einzeln: `npx playwright test tests/e2e/start.spec.ts --project=iphone`. Lokal nur die betroffenen Dateien, der volle Lauf ist auf GitHub Pflicht und dort dreimal so schnell. Zwei Arbeitsordner gleichzeitig: im zweiten `E2E_PORT` setzen, etwa auf 4183.
- `npm run vergleich`: Bilder aller Ansichten vorher und nachher, siehe `/vergleich`
- `openspec` ist nur im Projekt installiert: immer `npx openspec …` aufrufen.
- In einem neuen Worktree zuerst `npm ci`.

## Regeln, die der Code nicht verrät

- Kommunikation, Specs, Commits und Kommentare auf Deutsch, Bezeichner auf Englisch.
- Sichtbare Texte nur über `t()` aus `src/texts/de.json`.
- Zeitmessung im Spiel über die vergangene Zeit, nie über gezählte Frames: iPhones laufen mit 60 oder 120 Hz.
- Verzögerung, Ton und Touch-Gefühl kann nur der PO auf dem echten iPhone prüfen. Nie als geprüft melden, sondern als Testauftrag mit Link nennen.
- Das Repo ist öffentlich: keine persönlichen Daten und keine gekauften oder lizenzierten Rohdateien einchecken. Herkunft jeder Grafik und jedes Sounds steht in `docs/quellen.md`.

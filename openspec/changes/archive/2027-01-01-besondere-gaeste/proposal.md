## Why

Jeder Tag der ersten Woche soll eine neue Mechanik bringen (Konzept in #88). Freitag und Sonntag brachten bisher nur neue Zutaten. Am Freitag sollen Kunden kommen, die es eilig haben (#94), und am Sonntag zum Abschluss die Restaurantkritik (#96).

## What Changes

- Am 1.5 und 1.6 hat es in jeder Hälfte des Tages ein Kunde eilig, am 1.7 kommen zwei. Sie warten nur 120 statt 180 Sekunden und geben doppelt so viel Trinkgeld. Ihre Pizza ist beim Zubereiten als Nächstes dran.
- Der letzte Gast am 1.7 ist von der Zeitung. Stimmt alles, gibt er 20 $ Trinkgeld, bei einem einzigen Fehler zahlt er nichts.
- Eine Stoppuhr und ein Notizblock zeigen diese Gäste am Tresen, auf dem Zettel und in den Einzelheiten. Beim ersten Mal erklärt sie ein Hinweis, die Tageskarten nennen sie unter „Neu“.
- Die Ziele für zwei und drei Sterne steigen an diesen Tagen mit dem möglichen Gewinn.

Nicht dabei: besondere Gäste im endlosen Spiel und die Großbestellung (#95).

Annahmen, weil der PO das Paket vom 01.01.2027 ohne Rückfrage freigegeben hat:

- Die Eile entscheidet selbst über die Reihenfolge, der Spieler stellt nichts um. Entscheiden muss er, ob er vorher noch eine Pizza anfängt.
- „Perfekt“ heißt für die Kritik dasselbe wie im Tagesabschluss: Belag, Extras, Bräunung, Schnitt und Wartezeit stimmen.
- Wer Eilige oder die Kritik ist, steht schon in der Schlange fest und ist von Anfang an zu sehen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `woche-1`: wer wann kommt
- `tresen`: Geduld eiliger Kunden, Abzeichen
- `geld`: was diese Gäste zahlen
- `bestellung`: Reihenfolge und Abzeichen auf dem Zettel
- `hinweise`: zwei neue Hinweise
- `karte`: neue Sätze auf den Tageskarten
- `arbeitstag`: Ziele für die Sterne

## Impact

Kunden, Rechnung, Zettel, Tageskarte und Simulator.

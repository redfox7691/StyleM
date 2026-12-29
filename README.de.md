# StyleM

[English](README.md) · [Italiano](README.it.md) · [Français](README.fr.md) · **Deutsch** · [Español](README.es.md)

**Macht aus einer MIDI-Datei eine KST-Datei, die auf Ketron-Arrangern der Event-Serie sofort einsatzbereit ist.** Style + MIDI = StyleM.

**[Jetzt ausprobieren](https://redfox7691.github.io/StyleM/)** im Browser: nichts zu installieren, und Ihre MIDI-Dateien bleiben auf Ihrem Computer.

**Keine Zauberei: Sie wählen aus.** Die vollautomatische Umwandlung gelingt nur bei besonders einfachen Songs gut. Bei allen anderen ist sie ein
erster Vorschlag: Hören Sie sich die Abschnitte an und wählen Sie von Hand die für A, B, C und D. Das dauert ein paar Minuten, und genau
da entsteht ein guter Style.

Sie geben einen Song hinein und bekommen einen kompletten Style: Arranger A-D, Fills, Breaks, drei Intros und drei Endings.
Dann passen Sie ihn mit wenigen Klicks an, hören das Ergebnis sofort und machen ihn am Instrument fertig: Klänge, Mix und Real Chord.

Die Idee: Ein Style passt zu vielen Songs, gerade weil er die Harmonie seines Ursprungs vergessen hat. StyleM übernimmt Rhythmus,
Lage und Verlauf der Stimmen und führt die Noten auf die Stufen eines C-Akkords zurück. Der Song bleibt in Intro 3 und End 3
erkennbar.

**Sprachen.** Programm, Meldungen und Akkordnamen gibt es auf **Deutsch, Italienisch, Englisch, Französisch und Spanisch**. Die Seite
startet in der Sprache des Browsers; im Menü oben lässt sie sich wechseln, auch während ein Style spielt. Die Übersetzungen wurden noch nicht
von Muttersprachlern geprüft: Wenn etwas seltsam klingt, [sagen Sie es uns](https://github.com/redfox7691/StyleM/issues).
In den Akkordnamen bleibt H ein H, das deutsche B steht als Bb: So gibt es keine Verwechslung.

**Version.** Sie steht unten auf der Seite (oder `python3 m2s.py --version`): Bitte geben Sie sie an, wenn Sie etwas melden.
[Was sich in jeder Version geändert hat](https://redfox7691.github.io/StyleM/web/#novita).

**Instrumente.** Auf einem EVM und auf einem Event 61 mit mehreren Songs ausprobiert. Event X und Globe gehören zur selben Familie und
sollten genauso funktionieren, aber das hat noch niemand getestet: Wenn Sie eines davon haben, [berichten Sie uns](https://github.com/redfox7691/StyleM/issues).

Die Lautstärken brauchen am Instrument oft etwas Nacharbeit. Das Projekt ist jung: Kritik, Ideen und misslungene Songs sind willkommen.

## So geht's

Vorab zwei Minuten Lektüre: **[zehn Tipps für einen guten Style](https://redfox7691.github.io/StyleM/web/guida.html?lang=de)**.

1. Öffnen Sie die [Seite](https://redfox7691.github.io/StyleM/) und ziehen Sie eine MIDI-Datei hinein.
2. Drücken Sie „Abspielen“. Die Akkorde kommen von den Tasten der Seite, aus dem Song oder von einem MIDI-Keyboard.
3. Gefällt Ihnen ein Abschnitt nicht, tippen Sie auf einen anderen: Der Style ändert sich, während er spielt. Auch Spuren, Schlagzeug,
   Fill, Länge, Retrigger und Close wählen Sie selbst; alles lässt sich rückgängig machen.
4. Manche Songs *sind* ihre Akkordfolge: Wählen Sie „Originalfolge (Riff)“, dann bleibt sie in der Datei; am Instrument halten Sie
   nur einen Akkord.
5. „Style herunterladen“ und die Datei zu den User Styles des Instruments kopieren.

Tasten: 1-4 für die Arranger, F für Fill, B für Break, Leertaste für Start und Stopp.

Die Wiedergabe hilft bei der Auswahl: Die Akkorde berechnet die Seite, am Instrument können sie anders klingen.

## Auf dem eigenen Computer

Mit Python 3.9 oder neuer, sonst nichts:

```
python3 web.py                       # öffnet die Seite im Browser
python3 m2s.py song.mid              # erzeugt den Style auf der Kommandozeile
python3 m2s.py --help                # alle Optionen, auf Deutsch
```

## Bekannte Grenzen

- Die Tonart von Intro 3 und Ending 3 wird geschätzt: Klingen sie in einer anderen Tonart, wählen Sie die richtige in den Menüs unter dem Titel.
- Enthält die MIDI-Datei keinen Liedtext, wird die Melodie geraten: Landet der Gesang im Style, geben Sie seiner Spur die Rolle „Melodie“.
- MIDI-Dateien mit unregelmäßigen Takten können aus dem Raster laufen.
- Ein Style hat nur ein Tempo: das, das für den größten Teil des Songs gilt. Die Taktart ist die vom Anfang.

## Lizenz

[GPL 3.0](LICENSE) oder neuer: Sie dürfen StyleM benutzen, untersuchen, verändern und weitergeben; eine veränderte Version, die Sie
weitergeben, muss ebenfalls frei bleiben. Ihre Styles gehören Ihnen: Die Lizenz betrifft das Programm, nicht seine Ergebnisse.
Die Rechte der Urheber des Songs und der MIDI-Datei bleiben bestehen.

Wie das Programm vorgeht, das KST-Format und die Optionen des Blatts stehen im [englischen README](README.md).

Ein persönliches, unabhängiges Projekt: Ketron, Event, EVM und Globe sind Namen von Ketron; Ketron hat mit StyleM nichts zu tun.

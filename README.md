# StyleM

**English** · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md)

**Turns a MIDI file into a KST file ready to use on Ketron Event series arrangers.** Style + MIDI = StyleM.

**[Try it now](https://redfox7691.github.io/StyleM/)** in your browser: nothing to install, and your MIDI files stay on your computer.

**It is not magic: you choose.** Fully automatic conversion works well only with particularly simple songs. With all the others it is a first
proposal: listen to the sections of the song and pick by hand the ones for A, B, C and D. It takes a couple of minutes, and that is
where a good style comes from.
Before you start, a two-minute read: **[ten tips for a good style](https://redfox7691.github.io/StyleM/web/guida.html?lang=en)**.

Give it a song and get a complete style: Arrangers A-D, Fills, Breaks, three Intros and three Endings. Then adjust it with a few
clicks, hearing the result straight away, and finish it on the instrument with sounds, mix and Real Chord.

The idea: a style works for many songs precisely because it has forgotten the harmony of the one it came from. StyleM takes
rhythm, register and the shape of the parts from the MIDI file, and reduces the notes to the degrees of a C chord. The song
itself stays recognisable in Intro 3 and End 3.

**Languages.** The program, its messages and the chord names are available in **English, Italian, French, German and Spanish**. The page
starts in your browser's language and you can change it from the menu at the top, even while a style is playing. The translations have not been
checked by native speakers yet: if something sounds odd in your language, [tell us](https://github.com/redfox7691/StyleM/issues).

**Version.** It is written at the bottom of the page (or `python3 m2s.py --version`): please mention it when you report something.
[What changed in each version](https://redfox7691.github.io/StyleM/web/#novita).

**Instruments.** Tried on an EVM and on an Event 61, with several songs. Event X and Globe belong to the same family and should work
the same way, but nobody has tried them yet: if you have one, [tell us how it went](https://github.com/redfox7691/StyleM/issues).

Volumes often need a touch-up on the instrument. The project is young: criticism, ideas and songs that come out badly are all welcome.

## With the interface

The [online page](https://redfox7691.github.io/StyleM/) is the whole program. To run it on your own computer, with Python 3.9 or later:

```
python3 web.py                       # opens http://127.0.0.1:8765/web/ in the browser
python3 web.py --sounds my.sf2       # with a SoundFont of your choice for listening
```

The song is a strip of 4-bar sections: tap one to give it to A, B, C or D, and the style is worked out again while it plays.
You choose tracks, drums, fill, length, Retrigger and Close; every choice can be undone.
Chords come from the buttons, from the song or from a MIDI keyboard; you listen on the computer or through a MIDI port.
Keys: 1-4 for the Arrangers, F fill, B break, space to start and stop.

StyleM runs **inside the browser** (Pyodide): no song is uploaded anywhere. `web.py` only serves the files in this folder,
is only reachable from this computer and saves to `stili/`. The first time it needs the network to download Pyodide
(about 13 MB); to do without, put a copy of the `pyodide` npm package in `web/vendor/pyodide/`.
Only the online page counts visits, with [GoatCounter](https://www.goatcounter.com/help/privacy): no cookies, and nothing about your songs.

Playback is there to help you choose: the page works out the chords, and the instrument may voice them differently.

## From the command line

It needs Python 3.9 or later and nothing else.

```
python3 m2s.py song.mid                        # chooses everything by itself
python3 m2s.py song.mid --A 1:24 --D 57        # hints: a time or a bar
python3 m2s.py song.mid --B "words sung"       # hint: a line of the lyrics
python3 m2s.py song.mid --riff ABCD            # A-D keep the song's chord sequence
python3 m2s.py song.mid --close                # chords to the nearest notes
python3 m2s.py song.mid --from-scratch         # forgets the saved hints
python3 m2s.py song.mid --lang it              # messages and chords in Italian
```

The language is the system's if it is one of the five (`it`, `en`, `fr`, `de`, `es`), otherwise English. The same goes for `web.py`.

It writes to `stili/` ("styles"), or to the folder given with `-o`:

- `90#%TITLE-auto.KST`: the style, to be copied among the User Styles;
- `TITLE-mappa.txt`: a map of the song in 4-bar lines, to pick a section by eye;
- `TITLE.json`: a sheet with the choices made.

Hints live in the `indicazioni` block of the sheet and apply next time too. You can write them by hand (bars count from 0,
channels from 1). Keys and values are Italian words, the same in every language; chords can be written any way, `Am`, `Lam`, `H` or `Ré`:

| Key | Meaning | Example |
| --- | --- | --- |
| `arranger` | first bar of each Arranger | `{"A": 25}` |
| `accordi` | chords | `{"26": "D", "26.5": "Am"}` (`.5` = second half of the bar) |
| `ruoli` | track roles | `{"13": "escluso"}` (`basso` bass, `melodia` melody, `accompagnamento` accompaniment, `escluso` left out) |
| `fase` | which bar the 4-bar sections start from (0-3) | `1` |
| `fill`, `stop` | bars with a fill or a stop | `[20, 24, 28]` |
| `fill_scelti` | fill for each Arranger | `{"D": 60}` |
| `intro`, `finale` | first and last bar of intro and ending | `[1, 4]` |
| `tracce` | tracks in each Arranger | `{"A": [3], "D": [3, 6, 11]}` |
| `batteria` | drums | `{"A": "stick"}` (`stick` side stick, `leggera` light, `piena` full, `canzone` from the song) |
| `battute` | length in bars | `{"A": 8}` |
| `tonalita` | key of Intro 3 and Ending 3, if the guess is wrong | `{"intro": "D"}` (`finale` ending) |
| `riff` | Arrangers that keep the song's chord sequence | `{"D": true}` |
| `mezzo_fill` | small break at bar four | `{"C": true}` |
| `retrigger` | held notes restart on the new chord | `{"11": true}` |
| `close` | chords to the nearest notes | `true` |

## How it thinks

1. **Roles.** The melody is the track whose note starts match the syllables of the lyrics; without lyrics, the track
   named as the vocal or the one that moves most like a voice. Effects, solos (many pitch
   bends), backing vocals that follow the melody and tracks that rarely play are left out.
2. **Chords.** One per half bar: major, minor, diminished or sus, with a strong weight on the bass (Viterbi).
3. **Form.** Fills and stops come from the drums; from there, the grid of 4-bar phrases.
4. **Arrangers A-D.** Tracks build up. A has side stick and hi-hat, B and C the snare, D the song's own drums.
   Eight bars if the phrase carries on well, otherwise four.
   With **Riff** (Ketron's own name for it) an Arranger keeps the song's chord sequence instead of reducing it to C: for songs that
   *are* their chord sequence. On the instrument you hold a single chord.
5. **Breaks.** Four different ones, with endings taken from the song's fills.

## The KST format (MIDI-only styles)

Worked out from existing styles and from Ketron's guide
[Creating a new style](https://shop.ketron.it/en/f-a-q-2/come-creare-un-nuovo-style).

- Standard MIDI File, format 0, 480 ticks per quarter note.
- First marker `Audya Style 1.0`; from the second bar `ARRA_MAJ`, `ARRA_MIN`, `ARRA_SEV`, `FILA_MAJ`, `BRKA_MAJ`…
  `INT1`-`INT3`, `END1`-`END3`. MIN and SEV sections may stay empty: one bar with no events.
- Channels: 5 bass, 6-7-8-11-12 chords, 9 groove, 10 drums, 13 commands for the audio guitar's long chord (notes 2, 3, 4).
- After the track comes a 65544-byte tail (signature `KSHP`) with the style's parameters: section positions, volumes,
  Modeling, **Retrigger** and **Close**. Without a tail the EVM creates one, but with Retrigger and Close off: long notes
  break off when the chord changes. `coda.py` writes it, and documents the structure field by field.

## Measured on Ketron MIDI-only styles

- 85% of major Arrangers stay on a single chord; C-E-G make up 89% of the accompaniment notes.
- About one Arranger in four has a written minor version; the others only have the major one.
- Across 103 styles in 4/4, A is led by the side stick in 31 and by the snare in 36; the ride leads in 3 As and in 48 Ds.

## Known limits

- Without lyrics in the MIDI file the melody is a guess: if the vocal line ends up in the style, set its track to "melody".
- The key of Intro 3 and Ending 3 is a guess: if they play in another key, choose the right one from the menus under the title.
- MIDI files with irregular bars may slip off the grid.
- A style has a single tempo: the one that holds for most of the song. The time signature is the one at the start.

## Licence

[GPL 3.0](LICENSE) or later: you may use, study, change and redistribute StyleM; if you distribute a modified version, it must stay
free too. The styles you make are yours: the licence covers the program, not what it produces. The rights of whoever wrote the
song and the original MIDI file still apply.

## Files

- `m2s.py`: the program. `coda.py`: the Ketron parameters at the end of the file.
- `testi.py` and `web/testi.js`: all the texts, one column per language.
- `web.py` and `web/`: the interface. `web/vendor/` holds SpessaSynth (Apache 2.0), the Barlow typeface (OFL) and
  the GeneralUser GS SoundFont by S. Christian Collins ([its licence](web/vendor/LICENSE-generaluser.txt)).
- `real_chord.txt`: names of the factory Real Chord families of the Event series, to suggest those close to the song's tempo.
- `m2s_prova.py`: the first experiment, with choices written by hand for one song.

Names and comments in the code are in Italian. Songs, lyrics and styles are not part of the repository.
A personal, independent project: Ketron, Event, EVM and Globe are
Ketron's names, and Ketron has nothing to do with StyleM.

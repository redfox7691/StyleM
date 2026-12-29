# StyleM

[English](README.md) · **Italiano** · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md)

**Trasforma un file MIDI in un file KST pronto da usare negli arranger Ketron della serie Event.** Style + MIDI = StyleM.

**[Provalo subito](https://redfox7691.github.io/StyleM/)** nel browser: niente da installare, e i tuoi MIDI restano sul tuo computer.

**Non è una magia: scegli tu.** La conversione tutta automatica funziona bene solo con brani particolarmente semplici. Con tutti gli altri è
una prima proposta: ascolta i pezzi della canzone e scegli a mano quelli per A, B, C e D. Bastano un paio di minuti, ed è da lì
che nasce un buono stile.
Prima di cominciare, due minuti di lettura: **[dieci consigli per un buono stile](https://redfox7691.github.io/StyleM/web/guida.html?lang=it)**.

Dai una canzone, ricevi uno stile completo: Arranger A-D, Fill, Break, tre Intro e tre Ending. Poi lo aggiusti con pochi clic,
ascoltando subito il risultato, e lo finisci sullo strumento con suoni, mix e Real Chord.

L'idea: uno stile vale per tante canzoni proprio perché ha dimenticato l'armonia di quella da cui nasce. Dal MIDI si prendono
ritmo, registro e disegno delle parti; le note si riducono ai gradi dell'accordo di Do. La canzone resta riconoscibile in
Intro 3 ed End 3.

**Lingue.** Il programma, i messaggi e i nomi degli accordi sono in **italiano, inglese, francese, tedesco e spagnolo**. La pagina parte
nella lingua del browser e si cambia dal menu in alto, anche mentre uno stile suona. Le traduzioni non sono ancora state riviste da
madrelingua: se qualcosa suona strano nella tua lingua, [diccelo](https://github.com/redfox7691/StyleM/issues).

**Versione.** È scritta in fondo alla pagina (oppure `python3 m2s.py --version`): indicala quando segnali qualcosa.
[Che cosa è cambiato nelle versioni](https://redfox7691.github.io/StyleM/web/#novita).

**Strumenti.** Provato su un EVM e su una Event 61, con diverse canzoni. Event X e Globe sono della stessa famiglia e dovrebbero
andare allo stesso modo, ma nessuno li ha ancora provati: se ne hai uno, [racconta com'è andata](https://github.com/redfox7691/StyleM/issues).

I volumi spesso vanno ritoccati sullo strumento. Il progetto è giovane: critiche, idee e canzoni che vengono male sono benvenute.

## Con l'interfaccia

La [pagina online](https://redfox7691.github.io/StyleM/) è il programma completo. Per usarlo sul proprio computer, con Python 3.9 o successivo:

```
python3 web.py                       # apre http://127.0.0.1:8765/web/ nel browser
python3 web.py --suoni mio.sf2       # con un SoundFont a scelta per l'ascolto
```

La canzone è un nastro di pezzi da 4 battute: si tocca un pezzo per darlo ad A, B, C o D e lo stile si ricalcola
mentre suona. Si scelgono tracce, batteria, fill, lunghezza, Retrigger e Close; ogni scelta si può annullare.
Accordi dai pulsanti, dal giro della canzone o da una tastiera MIDI; ascolto sul computer o su una porta MIDI.
Tasti: 1-4 per gli Arranger, F fill, B break, spazio per avviare e fermare.

StyleM gira **dentro il browser** (Pyodide): nessuna canzone viene caricata altrove. `web.py` serve solo i file della
cartella, ascolta solo su questo computer e salva in `stili/`. La prima volta serve la rete per scaricare Pyodide
(circa 13 MB); per farne a meno si mette una copia del pacchetto npm `pyodide` in `web/vendor/pyodide/`.
Solo la pagina online conta le visite, con [GoatCounter](https://www.goatcounter.com/help/privacy): niente cookie, e nessun dato sulle canzoni.

L'ascolto serve a scegliere: gli accordi li calcola la pagina e possono differire da quelli dello strumento.

## Da riga di comando

Serve solo Python 3.9 o successivo, nessuna dipendenza.

```
python3 m2s.py canzone.mid                        # sceglie tutto da solo
python3 m2s.py canzone.mid --A 1:24 --D 57        # consigli: tempo o battuta
python3 m2s.py canzone.mid --B "parole cantate"   # consiglio: un verso del testo
python3 m2s.py canzone.mid --riff ABCD         # A-D tengono il giro di accordi della canzone
python3 m2s.py canzone.mid --close                # accordi alle note più vicine
python3 m2s.py canzone.mid --da-zero              # dimentica i consigli salvati
python3 m2s.py canzone.mid --lang en              # messaggi e accordi in inglese
```

La lingua è quella del sistema se è una delle cinque (`it`, `en`, `fr`, `de`, `es`), altrimenti inglese. Vale anche per `web.py`.

In `stili/` (o nella cartella data con `-o`) scrive:

- `90#%TITOLO-auto.KST`: lo stile, da copiare fra gli User Style;
- `TITOLO-mappa.txt`: la canzone in righe di 4 battute, per scegliere a occhio il pezzo da consigliare;
- `TITOLO.json`: la scheda con le scelte fatte.

I consigli stanno nel blocco `indicazioni` della scheda e valgono anche le volte dopo. Si possono scrivere a mano
(battute contate da 0, canali da 1). I nomi delle chiavi e dei valori sono gli stessi in tutte le lingue; gli accordi si
possono scrivere in ogni modo, `Lam`, `Am`, `H` o `Ré`:

| Chiave | Esempio |
| --- | --- |
| `arranger` | `{"A": 25}` |
| `accordi` | `{"26": "Re", "26.5": "Lam"}` (`.5` = seconda metà della battuta) |
| `ruoli` | `{"13": "escluso"}` (`basso`, `melodia`, `accompagnamento`, `escluso`) |
| `fase` | `1`: da quale battuta partono i pezzi di 4 (0-3) |
| `fill`, `stop` | `[20, 24, 28]` |
| `fill_scelti` | `{"D": 60}` |
| `intro`, `finale` | `[1, 4]` |
| `tracce` | `{"A": [3], "D": [3, 6, 11]}` |
| `batteria` | `{"A": "stick"}` (`stick`, `leggera`, `piena`, `canzone`) |
| `tonalita` | `{"intro": "Re", "finale": "Re"}`: tonalità di Intro 3 ed Ending 3, se la stima sbaglia |
| `riff` | `{"D": true}`: Arranger che tengono il giro di accordi della canzone |
| `battute`, `mezzo_fill` | `{"A": 8}`, `{"C": true}` |
| `retrigger` | `{"11": true}` |
| `close` | `true` |

## Come ragiona

1. **Ruoli.** La melodia è la traccia i cui attacchi coincidono con le sillabe del testo; senza testo,
   quella che ha il nome del canto o che si muove di più come una voce. Fuori effetti, assoli
   (molti pitch bend), cori che seguono la melodia e tracce rare.
2. **Accordi.** Uno per mezza battuta: maggiore, minore, diminuito, sus, con peso forte al basso (Viterbi).
3. **Forma.** Fill e stop dalla batteria; da lì la griglia delle frasi di 4 battute.
4. **Arranger A-D.** Tracce per accumulo. In A stick e charleston, in B e C il rullante, in D la batteria della canzone.
   Otto battute se la frase continua bene, altrimenti quattro.
   Con **Riff** (il nome è di Ketron) un Arranger tiene il giro di accordi della canzone invece di ridurlo a Do: serve per le canzoni
   che *sono* il loro giro. Sullo strumento si tiene premuto un solo accordo.
5. **Break.** Quattro diversi, con le code prese dai fill della canzone.

## Formato KST (stili solo MIDI)

Ricavato da stili esistenti e dalla guida Ketron
[Creating a new style](https://shop.ketron.it/en/f-a-q-2/come-creare-un-nuovo-style).

- Standard MIDI File formato 0, 480 tick per quarto.
- Primo marker `Audya Style 1.0`; dalla seconda battuta `ARRA_MAJ`, `ARRA_MIN`, `ARRA_SEV`, `FILA_MAJ`, `BRKA_MAJ`…
  `INT1`-`INT3`, `END1`-`END3`. Le sezioni MIN e SEV possono restare vuote: una battuta senza eventi.
- Canali: 5 basso, 6-7-8-11-12 accordi, 9 groove, 10 batteria, 13 comandi per l'accordo lungo della chitarra audio
  (note 2, 3, 4).
- Dopo la traccia c'è una coda di 65544 byte (firma `KSHP`) con i parametri dello stile: posizioni delle sezioni,
  volumi, Modeling, **Retrigger** e **Close**. Senza coda l'EVM se la crea, ma con Retrigger e Close spenti: le note
  lunghe si interrompono al cambio di accordo. La scrive `coda.py`, dove la struttura è documentata campo per campo.

## Misure su stili Ketron solo MIDI

- L'85% degli Arranger maggiori sta su un accordo solo; Do-Mi-Sol sono l'89% delle note di accompagnamento.
- La versione minore è scritta in circa un Arranger su quattro; negli altri casi c'è solo la maggiore.
- Su 103 stili in 4/4, in A prevale lo stick in 31 e il rullante in 36; il ride prevale in 3 A e in 48 D.

## Limiti noti

- La tonalità di Intro 3 ed Ending 3 è una stima: se suonano in un'altra tonalità, si sceglie quella giusta dai menu sotto il titolo.
- Se il MIDI non ha il testo, la melodia si indovina: se il canto finisce nello stile, basta dare alla sua traccia il ruolo "melodia".
- Le basi con battute irregolari possono andare fuori griglia.
- Uno stile ha un tempo solo: quello che vale per la maggior parte della canzone. Il metro è quello iniziale.

## Licenza

[GPL 3.0](LICENSE) o successiva: puoi usare, studiare, modificare e ridistribuire StyleM; se distribuisci una versione modificata,
deve restare libera anche quella. Gli stili che crei sono tuoi: la licenza riguarda il programma, non quello che produce.
Restano i diritti di chi ha scritto la canzone e il file MIDI di partenza.

## File

- `m2s.py`: il programma. `coda.py`: i parametri Ketron in fondo al file.
- `testi.py` e `web/testi.js`: tutti i testi, una colonna per lingua.
- `web.py` e `web/`: l'interfaccia. In `web/vendor/` ci sono SpessaSynth (Apache 2.0), il carattere Barlow (OFL) e il
  SoundFont GeneralUser GS di S. Christian Collins ([la sua licenza](web/vendor/LICENSE-generaluser.txt)).
- `real_chord.txt`: nomi delle famiglie Real Chord di fabbrica della serie Event, per suggerire quelle vicine al tempo della canzone.
- `m2s_prova.py`: la prima prova, con le scelte scritte a mano per una canzone.

Canzoni, testi e stili non fanno parte del repository. Progetto personale e indipendente: Ketron, Event, EVM e Globe sono
nomi di Ketron, che non ha a che fare con StyleM.

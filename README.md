# m2s-ketron

Da un file MIDI di canzone a uno stile per **Ketron EVM / Event** (`.KST`, solo MIDI).

L'idea: uno stile vale per tante canzoni proprio perché ha dimenticato l'armonia di quella da cui nasce.
Dal MIDI si prendono ritmo, registro e disegno delle parti; le note si riducono ai gradi dell'accordo di Do.
La canzone resta riconoscibile in Intro 3 ed End 3. Suoni, mix e Real Chord si rifiniscono sullo strumento.

Stato: funziona, ma è giovane. Provato su un EVM con una canzone; il resto è in collaudo.

## Uso

Serve solo Python 3.9 o successivo, nessuna dipendenza.

```
python3 m2s.py canzone.mid                        # sceglie tutto da solo
python3 m2s.py canzone.mid --A 1:24 --D 57        # consigli: tempo o battuta
python3 m2s.py canzone.mid --B "parole cantate"   # consiglio: un verso del testo
python3 m2s.py canzone.mid --da-zero              # dimentica i consigli salvati
```

In `stili/` (o nella cartella data con `-o`) scrive:

- `90#%TITOLO-auto.KST`: lo stile, da copiare fra gli User Style;
- `TITOLO-mappa.txt`: la canzone in righe di 4 battute, per scegliere a occhio il pezzo da consigliare;
- `TITOLO.json`: la scheda con le scelte fatte.

I consigli stanno nel blocco `indicazioni` della scheda e valgono anche le volte dopo. Si possono scrivere a mano
(battute contate da 0, canali da 1):

| Chiave | Esempio |
| --- | --- |
| `arranger` | `{"A": 25}` |
| `accordi` | `{"26": "Re", "26.5": "Lam"}` (`.5` = seconda metà della battuta) |
| `ruoli` | `{"13": "escluso"}` (`basso`, `melodia`, `accompagnamento`, `escluso`) |
| `fill`, `stop` | `[20, 24, 28]` |
| `fill_scelti` | `{"D": 60}` |
| `intro`, `finale` | `[1, 4]` |

## Come ragiona

1. **Ruoli.** La melodia è la traccia i cui attacchi coincidono con le sillabe del testo. Fuori effetti, assoli
   (molti pitch bend), cori che seguono la melodia e tracce rare.
2. **Accordi.** Uno per mezza battuta: maggiore, minore, diminuito, sus, con peso forte al basso (Viterbi).
3. **Forma.** Fill e stop dalla batteria; da lì la griglia delle frasi di 4 battute.
4. **Arranger A-D.** Tracce per accumulo. In A stick e charleston, in B e C il rullante, in D la batteria della canzone.
5. **Break.** Quattro diversi, con le code prese dai fill della canzone.

## Formato KST (stili solo MIDI)

Ricavato da stili esistenti e dalla guida Ketron
[Creating a new style](https://shop.ketron.it/en/f-a-q-2/come-creare-un-nuovo-style).

- Standard MIDI File formato 0, 480 tick per quarto.
- Primo marker `Audya Style 1.0`; dalla seconda battuta `ARRA_MAJ`, `ARRA_MIN`, `ARRA_SEV`, `FILA_MAJ`, `BRKA_MAJ`…
  `INT1`-`INT3`, `END1`-`END3`. Le sezioni MIN e SEV possono restare vuote: una battuta senza eventi.
- Canali: 5 basso, 6-7-8-11-12 accordi, 9 groove, 10 batteria, 13 comandi per l'accordo lungo della chitarra audio
  (note 2, 3, 4).
- Dopo la traccia lo strumento aggiunge una coda propria (firma `KSH`) con posizioni delle sezioni e Modeling.
  Non va scritta né copiata: la crea l'EVM quando si salva lo stile.

## Misure su stili Ketron solo MIDI

- L'85% degli Arranger maggiori sta su un accordo solo; Do-Mi-Sol sono l'89% delle note di accompagnamento.
- La versione minore è scritta in circa un Arranger su quattro; negli altri casi c'è solo la maggiore.
- Su 103 stili in 4/4, in A prevale lo stick in 31 e il rullante in 36; il ride prevale in 3 A e in 48 D.

## Limiti noti

- Le basi con battute irregolari possono andare fuori griglia.
- Tempo e metro sono quelli iniziali della canzone.

## File

- `m2s.py`: il programma.
- `real_chord.txt`: nomi delle famiglie Real Chord, per suggerire quelle vicine al tempo della canzone.
- `m2s_prova.py`: la prima prova, con le scelte scritte a mano per una canzone.

Canzoni, testi e stili non fanno parte del repository. Progetto personale, non legato a Ketron.

# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""Tutti i testi di StyleM, in italiano e in inglese. Per una lingua nuova basta un'altra colonna.

I nomi dentro la scheda (ruoli, indicazioni) non si traducono: sono dati, uguali in ogni lingua.
"""
import os

LINGUE = ("it", "en")
lingua = "it"

NOTE = {
    "it": "Do Do# Re Mib Mi Fa Fa# Sol Sol# La Sib Si".split(),
    "en": "C C# D Eb E F F# G G# A Bb B".split(),
}
TIPI = {
    "it": {"M": "", "m": "m", "dim": "dim", "sus": "4"},
    "en": {"M": "", "m": "m", "dim": "dim", "sus": "sus4"},
}

TESTI = {
    # errori
    "non_midi": ("non è un file MIDI", "this is not a MIDI file"),
    "niente_finestre": ("nessun pezzo di 4 battute ha sia la batteria sia il basso",
                        "no 4-bar section has both drums and bass"),
    "serve_basso": ("serve una traccia di basso: assegnala nei ruoli", "a bass track is needed: assign one in the roles"),
    "testo_assente": ("nel testo della canzone non trovo: %s", "not found in the lyrics: %s"),
    "accordo_ignoto": ("accordo non capito: %s", "chord not understood: %s"),
    # perche' una traccia ha quel ruolo
    "p_testo": ("coincide col testo (%.2f)", "matches the lyrics (%.2f)"),
    "p_nome": ("la traccia ha il nome del canto", "the track is named as the vocal"),
    "p_canta": ("si muove come una voce", "moves like a vocal line"),
    "p_effetto": ("effetto o percussione", "effect or percussion"),
    "p_raddoppia": ("raddoppia la melodia", "doubles the melody"),
    "p_cori": ("segue il ritmo della melodia (cori)", "follows the melody's rhythm (backing vocals)"),
    "p_assolo": ("assolo (molti pitch bend)", "solo (many pitch bends)"),
    "p_rara": ("suona solo in %d battute", "plays in only %d bars"),
    "p_presente": ("%d battute su %d", "%d bars out of %d"),
    "p_scelta": ("scelta a mano", "chosen by hand"),
    # mappa
    "m_guida": ("adatta: quanto il pezzo si presta (note dell'accordo, basso, tracce). usata: dove finisce ora.",
                "fit: how well the section works (chord notes, bass, tracks). used: where it goes now."),
    "m_tracce": ("tracce di accompagnamento: ", "accompaniment tracks: "),
    "m_colonne": ("tempo batt. usata adatta forza tracce accordi testo", "time bar used fit energy tracks chords lyrics"),
    # riga di comando
    "c_m2s": ("""StyleM: da MIDI di canzone a stile Ketron (.KST, solo MIDI).

    python3 m2s.py canzone.mid                      proposta automatica
    python3 m2s.py canzone.mid --A 1:24 --D 57      consigli: dove prendere A, B, C, D
    python3 m2s.py canzone.mid --A "parole cantate" come sopra, cercando nel testo

Scrive lo stile, la mappa della canzone (.txt, per scegliere i pezzi) e la scheda .json.
I consigli restano nel blocco "indicazioni" della scheda e valgono anche le volte dopo
(--da-zero li dimentica). Un consiglio è una battuta, un tempo m:ss o un pezzo di testo.
Battute contate da 0, canali da 1.""", """StyleM: from a song's MIDI file to a Ketron style (.KST, MIDI only).

    python3 m2s.py song.mid                         automatic proposal
    python3 m2s.py song.mid --A 1:24 --D 57         hints: where to take A, B, C, D from
    python3 m2s.py song.mid --A "words sung"        same, searching the lyrics

Writes the style, a map of the song (.txt, to pick sections) and a .json sheet.
Hints are kept in the "indicazioni" block of the sheet and apply next time too
(--from-scratch forgets them). A hint is a bar number, a time m:ss or some lyrics.
Bars count from 0, channels from 1."""),
    "c_midi": ("file MIDI della canzone", "the song's MIDI file"),
    "c_cartella": ("cartella dove scrivere (stili)", "folder to write to (stili)"),
    "c_consiglio": ("dove prendere l'Arranger %s", "where to take Arranger %s from"),
    "c_close": ("accordi portati alle note più vicine (modo Close)", "chords moved to the nearest notes (Close mode)"),
    "c_da_zero": ("dimentica le indicazioni salvate", "forget the saved hints"),
    "c_lingua": ("lingua: it o en", "language: it or en"),
    "c_scritto": ("scritto", "written"),
    "c_web": ("""Apre l'interfaccia di StyleM nel browser.

    python3 web.py                       http://127.0.0.1:8765/web/ (o la prima porta libera)
    python3 web.py --suoni mio.sf2       SoundFont per l'ascolto

Serve i file della cartella, l'elenco di basi_midi/ e salva in stili/. Ascolta solo su questo computer.""",
              """Opens the StyleM interface in the browser.

    python3 web.py                       http://127.0.0.1:8765/web/ (or the first free port)
    python3 web.py --sounds my.sf2       SoundFont for listening

Serves this folder's files, lists basi_midi/ and saves to stili/. Only reachable from this computer."""),
    "c_porta": ("porta precisa (altrimenti la prima libera da 8765)", "exact port (otherwise the first free one from 8765)"),
    "c_suoni": ("SoundFont .sf2 o .sf3 per l'ascolto", "SoundFont (.sf2 or .sf3) for listening"),
    "c_non_aprire": ("non aprire il browser da solo", "do not open the browser"),
    "c_non_trovo": ("non trovo %s", "cannot find %s"),
    "c_occupata": ("porta occupata: provane un'altra con --porta", "port in use: try another one with --port"),
    "c_attivo": ("StyleM su %s   suoni: %s   Ctrl+C per chiudere", "StyleM at %s   sounds: %s   Ctrl+C to quit"),
    "c_niente_suoni": ("GeneralUser GS (incluso)", "GeneralUser GS (included)"),
}


def t(chiave, *valori):
    """Il testo nella lingua corrente."""
    x = TESTI[chiave][LINGUE.index(lingua)]
    return x % valori if valori else x


def scegli(nuova=None):
    """Imposta la lingua: quella chiesta, o quella del sistema (inglese se non e' italiano)."""
    global lingua
    if not nuova:
        sistema = next((os.environ[v] for v in ("M2S_LINGUA", "LC_ALL", "LC_MESSAGES", "LANG") if os.environ.get(v)), "")
        nuova = "it" if sistema.lower().startswith("it") else "en"
    if nuova not in LINGUE:
        raise ValueError(nuova)
    lingua = nuova


def scegli_da_comando(argomenti):
    """La lingua serve prima di leggere gli argomenti: anche l'aiuto va tradotto."""
    for i, x in enumerate(argomenti):
        for nome in ("--lingua", "--lang"):
            v = x[len(nome) + 1:] if x.startswith(nome + "=") else argomenti[i + 1] if x == nome and i + 1 < len(argomenti) else None
            if v in LINGUE:
                return scegli(v)
    scegli()


def nome_accordo(fondamentale, tipo="M"):
    return NOTE[lingua][fondamentale] + TIPI[lingua][tipo]


def leggi_accordo(testo):
    """"Lam", "Am", "Re4", "Dsus4" -> (fondamentale, tipo); None se non si capisce. Vale in ogni lingua."""
    import re
    m = re.match(r"(Do|Re|Mi|Fa|Sol|La|Si|[A-G])(#|b)?(m|dim|sus4|sus|4)?$", testo.strip())
    if not m:
        return None
    base = {"Do": 0, "Re": 2, "Mi": 4, "Fa": 5, "Sol": 7, "La": 9, "Si": 11, "C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11}
    return ((base[m[1]] + {"#": 1, "b": -1, None: 0}[m[2]]) % 12, {None: "M", "sus4": "sus", "4": "sus"}.get(m[3], m[3]))

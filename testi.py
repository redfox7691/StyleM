# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""Tutti i testi di StyleM, in italiano, inglese, francese, tedesco e spagnolo. Per una lingua nuova basta un'altra colonna.

I nomi dentro la scheda (ruoli, indicazioni) non si traducono: sono dati, uguali in ogni lingua.
"""
import os

VERSIONE = "0.9.14"      # unico posto: la leggono pagina, riga di comando, scheda e mappa
LINGUE = ("it", "en", "fr", "de", "es")
lingua = "it"

NOTE = {
    "it": "Do Do# Re Mib Mi Fa Fa# Sol Sol# La Sib Si".split(),
    "en": "C C# D Eb E F F# G G# A Bb B".split(),
    "fr": "Do Do# Ré Mib Mi Fa Fa# Sol Sol# La Sib Si".split(),
    "de": "C C# D Eb E F F# G G# A Bb H".split(),         # H e Bb: "B" da solo sarebbe ambiguo
    "es": "Do Do# Re Mib Mi Fa Fa# Sol Sol# La Sib Si".split(),
}
TIPI = {
    "it": {"M": "", "m": "m", "dim": "dim", "sus": "4"},
    "en": {"M": "", "m": "m", "dim": "dim", "sus": "sus4"},
    "fr": {"M": "", "m": "m", "dim": "dim", "sus": "sus4"},
    "de": {"M": "", "m": "m", "dim": "dim", "sus": "sus4"},
    "es": {"M": "", "m": "m", "dim": "dim", "sus": "sus4"},
}

TESTI = {
    # errori
    "non_midi": ("non è un file MIDI", "this is not a MIDI file",
        "ce n'est pas un fichier MIDI",
        "das ist keine MIDI-Datei",
        "no es un archivo MIDI"),
    "niente_finestre": ("nessun pezzo di 4 battute ha sia la batteria sia il basso",
                        "no 4-bar section has both drums and bass",
        "aucun passage de 4 mesures n'a à la fois batterie et basse",
        "kein 4-Takt-Abschnitt enthält Schlagzeug und Bass",
        "ningún fragmento de 4 compases tiene batería y bajo"),
    "serve_basso": ("serve una traccia di basso: assegnala nei ruoli", "a bass track is needed: assign one in the roles",
        "il faut une piste de basse : attribuez-la dans les rôles",
        "eine Bass-Spur wird gebraucht: Weisen Sie sie bei den Rollen zu",
        "hace falta una pista de bajo: asígnala en los papeles"),
    "testo_assente": ("nel testo della canzone non trovo: %s", "not found in the lyrics: %s",
        "introuvable dans les paroles : %s",
        "im Liedtext nicht gefunden: %s",
        "no se encuentra en la letra: %s"),
    "accordo_ignoto": ("accordo non capito: %s", "chord not understood: %s",
        "accord non reconnu : %s",
        "Akkord nicht erkannt: %s",
        "acorde no reconocido: %s"),
    # perche' una traccia ha quel ruolo
    "p_testo": ("coincide col testo (%.2f)", "matches the lyrics (%.2f)",
        "correspond aux paroles (%.2f)",
        "passt zum Liedtext (%.2f)",
        "coincide con la letra (%.2f)"),
    "p_nome": ("la traccia ha il nome del canto", "the track is named as the vocal",
        "la piste porte le nom du chant",
        "die Spur ist als Gesang benannt",
        "la pista lleva el nombre de la voz"),
    "p_canta": ("si muove come una voce", "moves like a vocal line",
        "évolue comme une voix",
        "bewegt sich wie eine Gesangslinie",
        "se mueve como una voz"),
    "p_effetto": ("effetto o percussione", "effect or percussion",
        "effet ou percussion",
        "Effekt oder Percussion",
        "efecto o percusión"),
    "p_raddoppia": ("raddoppia la melodia", "doubles the melody",
        "double la mélodie",
        "verdoppelt die Melodie",
        "dobla la melodía"),
    "p_cori": ("segue il ritmo della melodia (cori)", "follows the melody's rhythm (backing vocals)",
        "suit le rythme de la mélodie (chœurs)",
        "folgt dem Rhythmus der Melodie (Begleitgesang)",
        "sigue el ritmo de la melodía (coros)"),
    "p_assolo": ("assolo (molti pitch bend)", "solo (many pitch bends)",
        "solo (nombreux pitch bends)",
        "Solo (viele Pitch-Bends)",
        "solo (muchos pitch bend)"),
    "p_rara": ("suona solo in %d battute", "plays in only %d bars",
        "ne joue que dans %d mesures",
        "spielt nur in %d Takten",
        "solo toca en %d compases"),
    "p_presente": ("%d battute su %d", "%d bars out of %d",
        "%d mesures sur %d",
        "%d von %d Takten",
        "%d compases de %d"),
    "p_scelta": ("scelta a mano", "chosen by hand",
        "choisi à la main",
        "von Hand gewählt",
        "elegido a mano"),
    # mappa
    "m_guida": ("adatta: quanto il pezzo si presta (note dell'accordo, basso, tracce). usata: dove finisce ora.",
                "fit: how well the section works (chord notes, bass, tracks). used: where it goes now.",
        "valeur : à quel point le passage se prête (notes de l'accord, basse, pistes). usage : où il va maintenant.",
        "Wert: wie gut der Abschnitt passt (Akkordtöne, Bass, Spuren). Platz: wohin er jetzt kommt.",
        "valor: cuánto se presta el fragmento (notas del acorde, bajo, pistas). uso: dónde va ahora."),
    "m_tracce": ("tracce di accompagnamento: ", "accompaniment tracks: ",
        "pistes d'accompagnement : ",
        "Begleitspuren: ",
        "pistas de acompañamiento: "),
    "m_colonne": ("tempo batt. usata adatta forza tracce accordi testo", "time bar used fit energy tracks chords lyrics",
        "temps mes. usage valeur force pistes accords paroles",
        "Zeit Takt Platz Wert Kraft Spuren Akkorde Text",
        "hora comp. uso valor fuerza pistas acordes letra"),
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
Bars count from 0, channels from 1.""",
        """StyleM : du MIDI d'un morceau au style Ketron (.KST, MIDI uniquement).

    python3 m2s.py morceau.mid                      proposition automatique
    python3 m2s.py morceau.mid --A 1:24 --D 57      conseils : où prendre A, B, C, D
    python3 m2s.py morceau.mid --A "paroles"        idem, en cherchant dans les paroles

Écrit le style, le plan du morceau (.txt, pour choisir les passages) et la fiche .json.
Les conseils restent dans le bloc "indicazioni" de la fiche et valent aussi les fois suivantes
(--from-scratch les oublie). Un conseil est une mesure, un temps m:ss ou des paroles.
Mesures comptées à partir de 0, canaux à partir de 1.""",
        """StyleM: von der MIDI-Datei eines Songs zum Ketron-Style (.KST, nur MIDI).

    python3 m2s.py song.mid                         automatischer Vorschlag
    python3 m2s.py song.mid --A 1:24 --D 57         Hinweise: woher A, B, C, D kommen
    python3 m2s.py song.mid --A "gesungener Text"   ebenso, mit Suche im Liedtext

Schreibt den Style, eine Übersicht des Songs (.txt, zum Auswählen) und ein .json-Blatt.
Hinweise bleiben im Block "indicazioni" des Blatts und gelten auch beim nächsten Mal
(--from-scratch vergisst sie). Ein Hinweis ist ein Takt, eine Zeit m:ss oder ein Stück Text.
Takte zählen ab 0, Kanäle ab 1.""",
        """StyleM: del MIDI de una canción al estilo Ketron (.KST, solo MIDI).

    python3 m2s.py cancion.mid                      propuesta automática
    python3 m2s.py cancion.mid --A 1:24 --D 57      consejos: de dónde tomar A, B, C, D
    python3 m2s.py cancion.mid --A "letra cantada"  lo mismo, buscando en la letra

Escribe el estilo, el mapa de la canción (.txt, para elegir los fragmentos) y la ficha .json.
Los consejos quedan en el bloque "indicazioni" de la ficha y valen también las próximas veces
(--from-scratch los olvida). Un consejo es un compás, un tiempo m:ss o un trozo de letra.
Compases contados desde 0, canales desde 1."""),
    "c_midi": ("file MIDI della canzone", "the song's MIDI file",
        "fichier MIDI du morceau",
        "MIDI-Datei des Songs",
        "archivo MIDI de la canción"),
    "c_cartella": ("cartella dove scrivere (stili)", "folder to write to (stili)",
        "dossier de sortie (stili)",
        "Zielordner (stili)",
        "carpeta de destino (stili)"),
    "c_consiglio": ("dove prendere l'Arranger %s", "where to take Arranger %s from",
        "où prendre l'Arranger %s",
        "woher Arranger %s kommt",
        "de dónde tomar el Arranger %s"),
    "c_riff": ("Arranger che tengono il giro di accordi della canzone, es. ABCD oppure D", "Arrangers that keep the song's chord sequence, e.g. ABCD or D",
               "Arrangers qui gardent la suite d'accords du morceau, p. ex. ABCD ou D", "Arranger, die die Akkordfolge des Songs behalten, z. B. ABCD oder D",
               "Arrangers que conservan la secuencia de acordes de la canción, p. ej. ABCD o D"),
    "c_close": ("accordi portati alle note più vicine (modo Close)", "chords moved to the nearest notes (Close mode)",
        "accords vers les notes les plus proches (mode Close)",
        "Akkorde zu den nächstliegenden Noten (Close-Modus)",
        "acordes a las notas más cercanas (modo Close)"),
    "c_da_zero": ("dimentica le indicazioni salvate", "forget the saved hints",
        "oublie les conseils enregistrés",
        "gespeicherte Hinweise vergessen",
        "olvidar los consejos guardados"),
    "c_lingua": ("lingua: it, en, fr, de o es", "language: it, en, fr, de or es",
        "langue : it, en, fr, de ou es",
        "Sprache: it, en, fr, de oder es",
        "idioma: it, en, fr, de o es"),
    "c_versione": ("mostra la versione", "show the version", "affiche la version", "Version anzeigen", "muestra la versión"),
    "c_scritto": ("scritto", "written",
        "écrit",
        "geschrieben:",
        "escrito"),
    "c_web": ("""Apre l'interfaccia di StyleM nel browser.

    python3 web.py                       http://127.0.0.1:8765/web/ (o la prima porta libera)
    python3 web.py --suoni mio.sf2       SoundFont per l'ascolto

Serve i file della cartella, l'elenco di basi_midi/ e salva in stili/. Ascolta solo su questo computer.""",
              """Opens the StyleM interface in the browser.

    python3 web.py                       http://127.0.0.1:8765/web/ (or the first free port)
    python3 web.py --sounds my.sf2       SoundFont for listening

Serves this folder's files, lists basi_midi/ and saves to stili/. Only reachable from this computer.""",
        """Ouvre l'interface de StyleM dans le navigateur.

    python3 web.py                       http://127.0.0.1:8765/web/ (ou le premier port libre)
    python3 web.py --sounds mon.sf2      SoundFont pour l'écoute

Sert les fichiers de ce dossier, la liste de basi_midi/ et enregistre dans stili/. Accessible seulement depuis cet ordinateur.""",
        """Öffnet die StyleM-Oberfläche im Browser.

    python3 web.py                       http://127.0.0.1:8765/web/ (oder der erste freie Port)
    python3 web.py --sounds mein.sf2     SoundFont zum Anhören

Stellt die Dateien dieses Ordners bereit, listet basi_midi/ auf und speichert in stili/. Nur von diesem Computer erreichbar.""",
        """Abre la interfaz de StyleM en el navegador.

    python3 web.py                       http://127.0.0.1:8765/web/ (o el primer puerto libre)
    python3 web.py --sounds mio.sf2      SoundFont para la escucha

Sirve los archivos de esta carpeta, la lista de basi_midi/ y guarda en stili/. Solo accesible desde este ordenador."""),
    "c_porta": ("porta precisa (altrimenti la prima libera da 8765)", "exact port (otherwise the first free one from 8765)",
        "port précis (sinon le premier libre à partir de 8765)",
        "fester Port (sonst der erste freie ab 8765)",
        "puerto exacto (si no, el primero libre desde 8765)"),
    "c_suoni": ("SoundFont .sf2 o .sf3 per l'ascolto", "SoundFont (.sf2 or .sf3) for listening",
        "SoundFont .sf2 ou .sf3 pour l'écoute",
        "SoundFont (.sf2 oder .sf3) zum Anhören",
        "SoundFont .sf2 o .sf3 para la escucha"),
    "c_non_aprire": ("non aprire il browser da solo", "do not open the browser",
        "ne pas ouvrir le navigateur",
        "Browser nicht öffnen",
        "no abrir el navegador"),
    "c_non_trovo": ("non trovo %s", "cannot find %s",
        "introuvable : %s",
        "nicht gefunden: %s",
        "no se encuentra %s"),
    "c_occupata": ("porta occupata: provane un'altra con --porta", "port in use: try another one with --port",
        "port occupé : essayez-en un autre avec --port",
        "Port belegt: Versuchen Sie einen anderen mit --port",
        "puerto ocupado: prueba otro con --port"),
    "c_attivo": ("StyleM %s su %s   suoni: %s   Ctrl+C per chiudere", "StyleM %s at %s   sounds: %s   Ctrl+C to quit",
        "StyleM %s sur %s   sons : %s   Ctrl+C pour quitter",
        "StyleM %s auf %s   Klänge: %s   Strg+C zum Beenden",
        "StyleM %s en %s   sonidos: %s   Ctrl+C para salir"),
    "c_niente_suoni": ("GeneralUser GS (incluso)", "GeneralUser GS (included)",
        "GeneralUser GS (inclus)",
        "GeneralUser GS (enthalten)",
        "GeneralUser GS (incluido)"),
}


def t(chiave, *valori):
    """Il testo nella lingua corrente."""
    x = TESTI[chiave][LINGUE.index(lingua)]
    return x % valori if valori else x


def scegli(nuova=None):
    """Imposta la lingua: quella chiesta, o quella del sistema (inglese se non c'e')."""
    global lingua
    if not nuova:
        sistema = next((os.environ[v] for v in ("M2S_LINGUA", "LC_ALL", "LC_MESSAGES", "LANG") if os.environ.get(v)), "")
        nuova = sistema[:2].lower() if sistema[:2].lower() in LINGUE else "en"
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
    m = re.match(r"(Do|R[eé]|Mi|Fa|Sol|La|Si|[A-H])(#|b)?(m|dim|sus4|sus|4)?$", testo.strip())
    if not m:
        return None
    base = {"Do": 0, "Re": 2, "Ré": 2, "Mi": 4, "Fa": 5, "Sol": 7, "La": 9, "Si": 11, "C": 0, "D": 2, "E": 4, "F": 5, "G": 7, "A": 9, "B": 11, "H": 11}
    return ((base[m[1]] + {"#": 1, "b": -1, None: 0}[m[2]]) % 12, {None: "M", "sus4": "sus", "4": "sus"}.get(m[3], m[3]))

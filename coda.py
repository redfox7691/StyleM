# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""La coda Ketron dei file .KST ("KSH"): i parametri dello stile, dopo la traccia MIDI.

Senza coda l'EVM carica lo stile e se la crea da solo, ma con Retrigger e Close spenti:
le note lunghe si interrompono quando si cambia accordo a meta' battuta. Qui la scriviamo noi.

Struttura (verificata su 847 stili e sulla coda creata dall'EVM per un nostro file):
8 byte "KSHP" + dimensione, poi 65536 byte: etichetta "KETR. PARAM VER.40" e lunghezza (26 byte),
parametri dello stile (38376 byte) e una parte finale che puo' restare a zero.
Gli offset qui sotto partono dall'inizio dei parametri.
"""
import re
import struct

SEZIONI = [a + x for x in "ABCD" for a in ("ARR", "FIL", "BRK")] + ["INT1", "INT2", "INT3", "END1", "END2", "END3"]
PARTI = [6, 7, 8, 11, 12]                      # canali di CHORD 1-5
ASSENTE = 0x01562574                           # segnaposto per le versioni MIN e SEV che non ci sono
SEZ, L_SEZ = 20628, 980

# (offset, quante volte, byte in esadecimale, campo): i valori che l'EVM mette da solo
BASE = [
    (4, 1, "00000002", "versione"), (372, 1, "0500", "bassInversion"),
    (1210, 10, "64", "longChordVol"), (1220, 10, "32", "longChordRev"), (1240, 10, "40", "longChordPan"),
    (3060, 4, "64", "longChordVolBreak"), (3064, 4, "32", "longChordRevBreak"), (3068, 4, "7f", "voiceABCDSingleVol"),
    (3078, 128, "40", "drumsetRemapPan"), (3654, 1, "3214", "efxInsertGain"), (3656, 54, "7f", "volumi drum, bass, chord"),
    (4253, 3, "01", "lowerVeloInf"), (4256, 3, "7f", "lowerVeloSup"), (4387, 384, "40", "drumsetRemap decay, reso, cutoff"),
    (4774, 1, "40", "drumsetRemapGlobalRev"), (5678, 2304, "40", "cutoff, inviluppo, vibrato"),
    (8558, 576, "40", "filtVelo"), (9433, 1, "78", "realDrumSensitivity"), (11098, 54, "40", "realBandPan"),
    (11218, 1, "3c", "countInLevel"), (11270, 1, "2c", "countInNoteDrum"),
    (11544, 8, "7e", "fillAutocrashKey"), (11552, 8, "70", "fillAutocrashVelo"),
    (11560, 8, "7e", "introAutocrashKey"), (11568, 8, "70", "introAutocrashVelo"),
    (14236, 288, "20", "portamentoTime"), (14524, 288, "40", "reso"), (14812, 288, "02", "pitchRange"),
    (17894, 18, "646464000000", "realBandVol"), (18002, 18, "323232000000", "realBandRev"),
    (19798, 18, "0c00000040001400 0000000000000000", "lower3"),
    (38273, 1, "28fa", "tempo minimo e massimo"), (38276, 1, "7f90", "balance, smfMode"), (38298, 1, "64", "insert2Level"),
    (38302, 1, "50f432", "manualBass"), (38328, 1, "1027112712271327", "voiceABCD"), (38336, 1, "08", "drumRamBankChan"),
    (38338, 1, "10", "lower3HoldStart"), (38347, 4, "3f", "voiceABCDVol"), (38351, 1, "0528fa", "passo e limiti del tempo"),
    (38359, 1, "04", "chordInversion"), (38365, 1, "c0", "realBass e realChord solo in ABCD"),
]
# effetti in insert: valori iniziali e in quali dei 36 blocchi l'EVM li scrive
EFFETTI = [
    ("404040407f40000000000000000000001840517f400064407341280040000020131c40007f00004040404078606a3200",
     [0, 3, 6, 9, 12, 13, 14, 15, 16, 17]),
    ("404040404040000000000000000000001840517f400064407341280040000020131c40007f00004040404078606a3200",
     [18, 21, 24, 27, 30, 31, 32, 33, 34, 35]),
]
# gruppo dei rumori di corda per i suoni GM di chitarra (100 = nessuno), dagli stili Ketron
RUMORI = {24: 3, 25: 1, 26: 4, 27: 4, 28: 4, 29: 5, 30: 5}


def _fine_marker(b, nome):
    i = b.find(b"\xff\x06\x08" + nome.encode())
    if i < 0:
        raise ValueError("manca il marker " + nome)
    return i + 11


def _modi(h, i, retrigger=None, close=None):
    """Accende Retrigger e Close della sezione i per i canali dati (None = lascia com'e')."""
    o = SEZ + L_SEZ * i + 971
    w = struct.unpack("<H", h[o:o + 2])[0]
    for quali, da in ((close, 0), (retrigger, 5)):
        if quali is not None:
            for j, c in enumerate(PARTI):
                w = w & ~(1 << (da + j)) | (c in quali) << (da + j)
    h[o:o + 2] = struct.pack("<H", w)


def imposta(b, retrigger=None, close=None):
    """Un .KST gia' salvato dall'EVM, con Retrigger e Close cambiati; ogni altro ritocco resta.

    retrigger, close: {sezione: [canali]}
    """
    if b[-65544:-65540] != b"KSHP":
        raise ValueError("il file non ha la coda Ketron")
    da = len(b) - 65536 + 26
    h = bytearray(b[da:])
    for i, s in enumerate(SEZIONI):
        _modi(h, i, (retrigger or {}).get(s), (close or {}).get(s))
    return b[:da] + bytes(h)


def crea(b, bpm, metro, battute, parti, retrigger=(), close=()):
    """Coda per il file MIDI `b`.

    battute: {sezione: numero}; parti: {canale: (banco, programma, volume, pan, chorus, riverbero)}
    retrigger, close: insiemi di (sezione, canale)
    """
    h = bytearray(38376)
    for o, n, x, _ in BASE:
        x = bytes.fromhex(x.replace(" ", ""))
        h[o:o + n * len(x)] = x * n
    for x, blocchi in EFFETTI:
        for i in blocchi:
            h[1300 + 48 * i:1348 + 48 * i] = bytes.fromhex(x)
    num, den = metro[0], {1: 0, 2: 0, 4: 1, 8: 2, 16: 3}[metro[1]]
    t = min(250, max(40, round(bpm)))
    h[15388:15406], h[15406:15424] = bytes([num]) * 18, bytes([den]) * 18
    h[15424:15442] = h[20098:20116] = bytes([t]) * 18
    h[38272], h[38299], h[38300] = t, num, den
    for i, s in enumerate(SEZIONI):
        abcd = s[:3] in ("ARR", "FIL", "BRK")
        h[12 + 20 * i:32 + 20 * i] = struct.pack("<iBBBBIII", 0, abcd, 0, 0, 1, _fine_marker(b, s + "_MAJ"), ASSENTE, ASSENTE)
        o = SEZ + L_SEZ * i
        h[o] = battute[s]
        for c in range(16):
            bk, pg, vol, pan, cho, rev = parti.get(c + 1, (0, 0, 100, 64, 0, 50))
            tr = 12 if c in (2, 3) else 0
            suona = c + 1 in parti
            gr = RUMORI.get(pg, 100) if c + 1 in PARTI and suona and bk == 0 else 100
            h[o + 1 + 13 * c:o + 14 + 13 * c] = bytes(
                [tr, bk, pg, vol, pan, cho, rev, 0, pg if suona else 0, bk if suona else 0, gr,
                 cho if suona else 0, rev if suona else 0])
        h[o + 209:o + 311] = bytes.fromhex("0000000000000f00080080400f0a08008040") + bytes.fromhex("0f0808008040") * 14
        _modi(h, i, [c for x, c in retrigger if x == s], [c for x, c in close if x == s])
    testa = b"KSHP" + b"\x00\x01\x00\x00" + b"\x00\xff\x03\x12KETR. PARAM VER.40" + struct.pack(">I", len(h))
    return testa + bytes(h) + bytes(65544 - len(testa) - len(h))


def leggi(b):
    """Quello che ci interessa della coda di un .KST (None se non c'e')."""
    if b[-65544:-65540] != b"KSHP":
        return None
    h = b[-65536 + 26:]
    out = {}
    for i, s in enumerate(SEZIONI):
        w = struct.unpack("<H", h[SEZ + L_SEZ * i + 971:SEZ + L_SEZ * i + 973])[0]
        out[s] = dict(close=[c for j, c in enumerate(PARTI) if w >> j & 1],
                      retrigger=[c for j, c in enumerate(PARTI) if w >> (5 + j) & 1])
    nomi = [h[16838 + 80 * j:16918 + 80 * j].split(b"\0")[0].decode("latin1") for j in range(6)]
    return dict(bpm=h[38272], sezioni=out, real_chord=[re.sub(r"[^ -~]", "", x) for x in nomi if x])

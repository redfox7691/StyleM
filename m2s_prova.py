#!/usr/bin/env python3
# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""Prima prova m2s: "Una vita da mediano" -> stile Ketron .KST (solo MIDI).

Uso: python3 m2s_prova.py canzone.mid uscita.KST
Le scelte sulla canzone (battute, accordi, tracce) sono scritte a mano qui sotto:
serve a provare il metodo, non e' ancora il creatore automatico.
"""
import struct
import sys
from collections import Counter, defaultdict

TPQ = 480
BAR = TPQ * 4
GIRO = [(7, "M"), (2, "M"), (9, "m"), (0, "M")]       # Sol Re Lam Do, da battuta 17/21/25...
# canale canzone -> canale Ketron
MAPPA = {2: 5, 6: 6, 3: 7, 11: 8, 8: 11, 10: 10}
PIATTI = {49, 55, 57, 52}
RIDOTTE = Counter()


def vl(b, i):
    v = 0
    while True:
        x = b[i]
        i += 1
        v = v << 7 | x & 127
        if x < 128:
            return v, i


def leggi(path):
    """-> (tempo, note{canale:[(tick,durata,nota,vel)]}, prog{canale}, cc{canale:{n:v}}) a 480 tpq."""
    b = open(path, "rb").read()
    nt, div = struct.unpack(">HH", b[10:14])
    p = 14
    note, prog, cc, tempo = defaultdict(list), {}, defaultdict(dict), None
    for _ in range(nt):
        n = struct.unpack(">I", b[p + 4:p + 8])[0]
        t = b[p + 8:p + 8 + n]
        p += 8 + n
        i = tk = rs = 0
        on = {}
        while i < len(t):
            d, i = vl(t, i)
            tk += d
            s = t[i]
            if s == 255:
                ty = t[i + 1]
                l, j = vl(t, i + 2)
                if ty == 0x51 and tempo is None:
                    tempo = t[j:j + l]
                i = j + l
            elif s in (240, 247):
                l, j = vl(t, i + 1)
                i = j + l
            else:
                if s & 128:
                    rs = s
                    i += 1
                k = 1 if rs >> 4 in (12, 13) else 2
                a = t[i:i + k]
                i += k
                c, h = (rs & 15) + 1, rs >> 4
                now = round(tk * TPQ / div)
                if h == 9 and a[1]:
                    on.setdefault((c, a[0]), []).append((now, a[1]))
                elif h in (8, 9):
                    if on.get((c, a[0])):
                        s0, v = on[c, a[0]].pop(0)
                        note[c].append((s0, max(10, now - s0), a[0], v))
                elif h == 12:
                    prog.setdefault(c, a[0])
                elif h == 11:
                    cc[c].setdefault(a[0], a[1])
    for c in note:
        note[c].sort()
    return tempo, note, prog, cc


def riduci(iv, basso):
    """Grado (0-11) rispetto alla fondamentale -> nota dell'accordo di Do maggiore."""
    if basso:
        return {0: 0, 1: 0, 2: 0, 3: 4, 4: 4, 5: 4, 6: 7, 7: 7, 8: 7, 9: 7, 10: 12, 11: 12}[iv]
    return {0: 0, 1: 0, 2: 4, 3: 4, 4: 4, 5: 4, 6: 7, 7: 7, 8: 7, 9: 7, 10: 12, 11: 12}[iv]


def in_do(note, c, prima, nb, anticipo=TPQ // 5):
    """Battute [prima, prima+nb) riportate su Do; l'anticipo prende l'accordo della battuta dopo."""
    out = []
    for s, d, p, v in note[c]:
        rel = s - prima * BAR
        if not -anticipo <= rel < nb * BAR - anticipo:
            continue
        b = (rel + anticipo) // BAR
        r, q = GIRO[(prima + b - 17) % 4]
        iv = (p - r) % 12
        g = riduci(iv, c == 2)
        RIDOTTE["accordo" if iv in ((0, 4, 7) if q == "M" else (0, 3, 7)) else "ridotte"] += 1
        sh = {7: 5, 2: -2, 9: 3, 0: 0}[r]               # Sol+5 Re-2 La+3: stesso registro
        out.append((max(0, rel), d, p + sh + (g - iv), v))
    return out


def batteria(note, battute, piatti=False):
    out = []
    for k, b in enumerate(battute):
        w = [(s - b * BAR, d, p, v) for s, d, p, v in note[10] if -40 <= s - b * BAR < BAR - 40]
        ride = any(p == 51 for _, _, p, _ in w)
        for s, d, p, v in w:
            if p in PIATTI and not piatti:
                if not ride:
                    continue
                p, v = 51, min(v, 80)                    # il crash torna colpo di ride
            out.append((max(0, s) + k * BAR, d, p, v))
    return out


def copia(note, c, prima, nb, sh):
    return [(max(0, s - prima * BAR), d, p + sh, v) for s, d, p, v in note[c]
            if -TPQ // 5 <= s - prima * BAR < nb * BAR - TPQ // 5]


def sezioni(n):
    S = {}

    def arr(nome, prima, tracce, dr):
        S["ARR" + nome] = (4, {MAPPA[c]: in_do(n, c, prima, 4) for c in tracce} | {10: batteria(n, dr)})

    arr("A", 25, [2, 3], [17, 18, 17, 18])
    arr("B", 45, [2, 3, 6], [45, 46, 45, 46])
    arr("C", 49, [2, 3, 6, 11], [53, 51, 53, 51])
    arr("D", 57, [2, 3, 6, 11, 8], [57, 59, 57, 59])
    for nome, b, tracce in (("A", 28, [2, 3]), ("B", 48, [2, 3, 6]),
                            ("C", 52, [2, 3, 6, 11]), ("D", 60, [2, 3, 6, 11, 8])):
        dr = {"A": 20, "B": 24, "C": 28, "D": 60}[nome]
        S["FIL" + nome] = (1, {MAPPA[c]: in_do(n, c, b, 1) for c in tracce} | {10: batteria(n, [dr], True)})
    stop = {10: [(0, 200, 36, 110), (0, 200, 40, 100), (0, 900, 57, 90)],
            5: [(0, 700, 36, 100)], 7: [(0, 900, p, 85) for p in (48, 55, 60, 64, 67)]}
    for x in "ABCD":
        S["BRK" + x] = (1, stop)
    S["INT1"] = (1, {10: [(i * TPQ, 100, 37, 100) for i in range(4)]})
    S["INT2"] = (2, {7: in_do(n, 3, 27, 2), 10: batteria(n, [17, 20])})
    S["INT3"] = (4, {7: copia(n, 3, 1, 4, 5)})           # introduzione originale, Sol -> Do
    fine = {10: [(0, 300, 36, 110), (0, 1500, 57, 90)], 5: [(0, 1700, 36, 100)],
            7: [(i * 12, 1700, p, 85) for i, p in enumerate((48, 55, 60, 64, 67))]}
    S["END1"] = (1, fine)
    due = {c: [(s + BAR, d, p, v) for s, d, p, v in w] for c, w in fine.items()}
    f = S["FILC"][1]
    S["END2"] = (2, {c: f.get(c, []) + due.get(c, []) for c in set(f) | set(due)})
    S["END3"] = (5, {7: copia(n, 3, 65, 5, 5)})          # finale originale, Sol -> Do
    return S


def pulisci(w, lung):
    """Niente note doppie, niente code oltre la sezione, attacchi dopo i controlli."""
    fin, uso = [], {}
    for s, d, p, v in sorted(w):
        s = max(s, 4)
        e = min(s + d, lung - 2)
        if e - s < 5:
            continue
        if p in uso:
            q = fin[uso[p]]
            if s - q[0] < 12:
                continue
            if q[1] >= s:
                fin[uso[p]] = (q[0], s - 1, p, q[3])
        uso[p] = len(fin)
        fin.append((s, e, p, v))
    return fin


def vq(v):
    o = [v & 127]
    v >>= 7
    while v:
        o.append(v & 127 | 128)
        v >>= 7
    return bytes(reversed(o))


def scrivi(path, nome, tempo, S, prog, cc):
    inv = {k: c for c, k in MAPPA.items()}
    ev = [(0, 0, b"\xff\x03" + vq(len(nome)) + nome.encode()), (0, 1, b"\xff\x51\x03" + tempo),
          (0, 2, b"\xff\x58\x04\x04\x02\x18\x08"), (0, 3, b"\xff\x06\x0fAudya Style 1.0")]
    t0 = BAR
    ordine = [a + x for x in "ABCD" for a in ("ARR", "FIL", "BRK")] + ["INT1", "INT2", "INT3", "END1", "END2", "END3"]
    for sez in ordine:
        nb, tr = S[sez]
        for q in ("MAJ", "MIN", "SEV"):
            m = f"{sez}_{q}".encode()
            ev.append((t0, 0, b"\xff\x06" + bytes([len(m)]) + m))
            if q != "MAJ":                               # vuota, 1 battuta: come negli stili Ketron
                t0 += BAR
                continue
            for k in sorted(inv):
                c = inv[k]
                w = pulisci(tr.get(k, []), nb * BAR)
                for a, b in ((7, cc[c].get(7, 100)), (10, cc[c].get(10, 64)), (91, cc[c].get(91, 40)), (93, 0), (0, 0)):
                    ev.append((t0, 1, bytes([0xB0 | k - 1, a, b])))
                ev.append((t0 + 1, 1, bytes([0xC0 | k - 1, 0 if k == 10 else prog[c]])))
                for s, e, p, v in w:
                    ev.append((t0 + s, 3, bytes([0x90 | k - 1, p, v])))
                    ev.append((t0 + e, 2, bytes([0x80 | k - 1, p, 64])))
            t0 += nb * BAR
    ev.sort(key=lambda x: x[:2])
    o, last = b"", 0
    for t, _, d in ev:
        o += vq(t - last) + d
        last = t
    o += vq(t0 - last) + b"\xff\x2f\x00"
    open(path, "wb").write(b"MThd" + struct.pack(">IHHH", 6, 0, 1, TPQ) + b"MTrk" + struct.pack(">I", len(o)) + o)


if __name__ == "__main__":
    tempo, note, prog, cc = leggi(sys.argv[1])
    scrivi(sys.argv[2], "VITA_DA_MEDIANO", tempo, sezioni(note), prog, cc)
    print("note riportate su Do:", dict(RIDOTTE))
    print("volumi", {c: cc[c].get(7) for c in MAPPA}, "programmi", {c: prog.get(c) for c in MAPPA})

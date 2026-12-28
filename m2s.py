#!/usr/bin/env python3
# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""StyleM: da MIDI di canzone a stile Ketron (.KST, solo MIDI).

Uso: python3 m2s.py --help. Principi, misure e formato KST: README.it.md. Testi: testi.py.
Battute contate da 0, canali da 1.
"""
import argparse
import json
import os
import re
import struct
import sys
from collections import Counter, defaultdict

import coda
import testi

TPQ = 480
CRASH, RIDE, HAT = {49, 52, 55, 57}, {51, 53, 59}, {42, 44, 46}
CASSA, RULLO, TOM = {35, 36}, {38, 40}, {41, 43, 45, 47, 48, 50}


# ---------------------------------------------------------------- lettura
def vl(b, i):
    v = 0
    while True:
        x = b[i]
        i += 1
        v = v << 7 | x & 127
        if x < 128:
            return v, i


VOCE = re.compile(r"m[eé]lod|voice|voce|vocal|voix|\bvoz|\bcant[oae]|\bchant|gesang|stimme|\bsing|solista|\bvox\b", re.I)


class Errore(Exception):
    """Qualcosa che chi usa il programma puo' capire e correggere: chiave di testi.py e valori."""

    def __str__(self):
        return testi.t(*self.args)


class Canzone:
    def __init__(self, sorgente, titolo=""):
        """sorgente: percorso del file oppure i suoi byte."""
        b = bytes(sorgente) if isinstance(sorgente, (bytes, bytearray, memoryview)) else open(sorgente, "rb").read()
        if b[:4] != b"MThd":
            raise Errore("non_midi")
        self.titolo = re.sub(r"[^A-Z0-9]+", "_", titolo.upper()).strip("_")
        self.memoria = {}
        nt, div = struct.unpack(">HH", b[10:14])
        p = 8 + struct.unpack(">I", b[4:8])[0]
        self.note, self.prog = defaultdict(list), {}
        self.cc, self.bend = defaultdict(lambda: defaultdict(Counter)), Counter()
        self.testo, self.tempi = [], []
        self.sillabe, self.tempo, self.metro, self.nomi = [], None, None, defaultdict(str)
        for _ in range(nt):
            n = struct.unpack(">I", b[p + 4:p + 8])[0]
            self._traccia(b[p + 8:p + 8 + n], div)
            p += 8 + n
        # alcuni file mettono le sigle degli accordi fra le parole ("D sus4", "A min_7th"): non sono testo
        sigla = re.compile(r"[A-G][#b]?(?: *(?:[Mm]in|[Mm]aj|m|sus|dim|aug|add|_|th|\d))*$")
        sicure = sum(1 for _, x in self.testo if len(x.strip()) > 2 and sigla.match(x.strip()) and re.search(r"sus|_|7", x))
        if sicure >= 5:
            fuori = {q for q, x in self.testo if sigla.match(x.strip())}
            self.testo = [(q, x) for q, x in self.testo if not sigla.match(x.strip())]
            self.sillabe = [q for q in self.sillabe if q not in fuori or any(q == y for y, _ in self.testo)]
        self.metro = self.metro or (4, 4)
        self.bar = TPQ * 4 * self.metro[0] // self.metro[1]
        for w in self.note.values():
            w.sort()
        self.nb = max(s + d for w in self.note.values() for s, d, _, _ in w) // self.bar + 1
        self.tempo = self._tempo().to_bytes(3, "big")
        self.bpm = 60e6 / int.from_bytes(self.tempo, "big")

    def _tempo(self):
        """Il tempo che regge la canzone (mediana sulle battute suonate): spesso la prima battuta e' solo preparazione, con un tempo suo."""
        inizio = min(s for w in self.note.values() for s, *_ in w)
        cambi = [(0, 500000)] + sorted(self.tempi, key=lambda x: x[0]) + [(max(inizio + 1, self.nb * self.bar), 0)]
        durate = sorted((v, z - max(q, inizio)) for (q, v), (z, _) in zip(cambi, cambi[1:]) if z > max(q, inizio))
        meta, tot = sum(d for _, d in durate) / 2, 0
        for v, d in durate:
            tot += d
            if tot >= meta:
                return max(1, v)

    def _traccia(self, t, div):
        i = tk = rs = 0
        on, nome, canali = {}, "", set()
        while i < len(t):
            d, i = vl(t, i)
            tk += d
            now, s = round(tk * TPQ / div), t[i]
            if s == 255:
                ty = t[i + 1]
                l, j = vl(t, i + 2)
                x = t[j:j + l]
                i = j + l
                if ty == 0x51:
                    self.tempi.append((now, int.from_bytes(x, "big")))
                elif ty == 0x58 and self.metro is None:
                    self.metro = (x[0], 1 << x[1])
                elif ty == 3:
                    nome = x.decode("latin1")
                elif ty in (1, 5) and x.strip() and x[:1] not in b"@%{" and now > 0:
                    self.sillabe.append(now)
                    self.testo.append((now, x.decode("latin1")))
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
                canali.add(c)
                if h == 9 and a[1]:
                    on.setdefault((c, a[0]), []).append((now, a[1]))
                elif h in (8, 9):
                    if on.get((c, a[0])):
                        s0, v = on[c, a[0]].pop(0)
                        self.note[c].append((s0, max(10, now - s0), a[0], v))
                elif h == 12:
                    self.prog.setdefault(c, a[0])
                elif h == 11:
                    self.cc[c][a[0]][a[1]] += 1
                elif h == 14:
                    self.bend[c] += 1
        for c in canali:
            self.nomi[c] += " " + nome

    def valore(self, c, n, base):
        w = self.cc[c][n]
        return w.most_common(1)[0][0] if w else base

    def secondi(self, b):
        t, tot, prec, us = b * self.bar, 0.0, 0, 500000
        for q, v in sorted(self.tempi):
            if q >= t:
                break
            tot += (q - prec) * us
            prec, us = q, v
        return (tot + (t - prec) * us) / TPQ / 1e6

    def ora(self, b):
        x = int(self.secondi(b))
        return "%d:%02d" % (x // 60, x % 60)

    def parole(self, a, z, n=99):
        """Il testo cantato fra due battute (primi n caratteri)."""
        w = "".join(x for q, x in sorted(self.testo, key=lambda y: y[0]) if a * self.bar - 240 <= q < z * self.bar - 240)
        return re.sub(r"\s+", " ", re.sub(r"[/\\\r\n]", " ", w)).strip()[:n]

    def battuta(self, c, b, prima=40):
        """Note del canale nella battuta b, con posizione relativa (anticipi minimi compresi)."""
        o = b * self.bar
        return [(s - o, d, p, v) for s, d, p, v in self.note.get(c, ()) if -prima <= s - o < self.bar - prima]


# ---------------------------------------------------------------- ruoli
def senza_testo(k, resto, basso, mono, media):
    """Melodia quando il MIDI non ha il testo: il nome della traccia, altrimenti chi si muove come una voce."""
    altre = [c for c in resto if c != basso and len(k.note[c]) > 30 and k.prog.get(c, 0) < 112]
    voci = [c for c in altre if VOCE.search(k.nomi[c])]
    if voci:
        return max(voci, key=lambda c: len(k.note[c])), ("p_nome",)
    punti = {}
    for c in altre:
        w = k.note[c]
        presente = len({s // k.bar for s, *_ in w}) / k.nb
        if mono[c] < .85 or presente < .35 or not 55 <= media[c] <= 86:
            continue
        salti = [abs(b[2] - a[2]) for a, b in zip(w, w[1:])]
        gradi = sum(1 for x in salti if 1 <= x <= 4) / max(1, len(salti))      # una voce va per gradi vicini
        altezze = len({p for _, _, p, _ in w})
        punti[c] = presente + gradi + min(altezze, 16) / 32 + .4 * (c == 4)      # canale 4: uso delle basi italiane
    return (max(punti, key=punti.get), ("p_canta",)) if punti else (None, None)


def ruoli(k, ind):
    r, perche = {}, {}
    mono = {}
    for c, w in k.note.items():
        at = Counter(s // 30 for s, *_ in w)
        mono[c] = sum(1 for x in at.values() if x == 1) / len(at)
    if 10 in k.note:
        r[10] = "batteria"
    resto = [c for c in k.note if c != 10]
    media = {c: sum(p for _, _, p, _ in k.note[c]) / len(k.note[c]) for c in resto}
    bassi = [c for c in resto if 32 <= k.prog.get(c, 0) < 40 and len(k.note[c]) > 20]
    basso = max(bassi, key=lambda c: len(k.note[c])) if bassi else min(resto, key=media.get)
    r[basso] = "basso"
    # melodia: coincidenza fra sillabe e attacchi (F1), altrimenti nome della traccia o canale 4
    sil, punti = sorted(set(k.sillabe)), {}
    for c in resto:
        if c == basso or mono[c] < .5:
            continue
        att = sorted({s for s, *_ in k.note[c]})
        a, t = set(x // 60 for x in att), set(x // 60 for x in sil)
        pr = sum(1 for x in a if {x - 1, x, x + 1} & t) / len(a)
        rc = sum(1 for x in t if {x - 1, x, x + 1} & a) / len(t) if t else 0
        punti[c] = 2 * pr * rc / (pr + rc) if pr + rc else 0
        if re.search(r"melod|voice|voce|vocal|canto|lead voc", k.nomi[c], re.I):
            punti[c] += .3
        punti[c] += .1 * (c == 4)
    mel = max(punti, key=punti.get) if punti and max(punti.values()) >= .35 else None
    if mel:
        perche[mel] = ("p_testo", min(1, punti[mel]))
    elif not sil:
        mel, perche_mel = senza_testo(k, resto, basso, mono, media)
        if mel:
            perche[mel] = perche_mel
    if mel:
        r[mel] = "melodia"
        mm = {(s // 60 + e, p % 12) for s, _, p, _ in k.note[mel] for e in (-1, 0, 1)}
        mt = {x for x, _ in mm}
    groove = battute_groove(k)
    for c in resto:
        if c in r:
            continue
        w = k.note[c]
        attive = sum(1 for b in groove if k.battuta(c, b))
        if k.prog.get(c, 0) >= 112:
            r[c], perche[c] = "escluso", ("p_effetto",)
        elif mel and sum((s // 60, p % 12) in mm for s, _, p, _ in w) > .5 * len(w):
            r[c], perche[c] = "escluso", ("p_raddoppia",)
        elif mel and mono[c] > .5 and len(w) < 400 and sum(s // 60 in mt for s, *_ in w) > .7 * len(w):
            r[c], perche[c] = "escluso", ("p_cori",)
        elif mono[c] > .75 and k.bend[c] > 4 * len(w):
            r[c], perche[c] = "escluso", ("p_assolo",)
        elif attive < max(6, .15 * len(groove)):
            r[c], perche[c] = "escluso", ("p_rara", attive)
        else:
            r[c], perche[c] = "accompagnamento", ("p_presente", attive, len(groove))
    for c, x in ind.get("ruoli", {}).items():
        r[int(c)], perche[int(c)] = x, ("p_scelta",)
    return r, perche


def battute_groove(k):
    if 10 not in k.note:
        return list(range(k.nb))
    out = []
    for b in range(k.nb):
        w = k.battuta(10, b)
        if len(w) >= 6 and any(p in CASSA | RULLO for _, _, p, _ in w):
            out.append(b)
    return out


# ---------------------------------------------------------------- accordi
TIPI = {"M": (0, 4, 7), "m": (0, 3, 7), "dim": (0, 3, 6), "sus": (0, 5, 7)}


def accordi(k, r, ind):
    """Un accordo per ogni mezza battuta (battuta intera nei metri dispari), con Viterbi."""
    parti = 2 if k.metro[0] % 2 == 0 else 1
    seg = k.bar // parti
    n = k.nb * parti
    peso, bas = [[0.0] * 12 for _ in range(n)], [[0.0] * 12 for _ in range(n)]
    for c, w in k.note.items():
        if r.get(c) in ("batteria", None) or k.prog.get(c, 0) >= 112 or k.prog.get(c) == 47:
            continue
        for s, d, p, v in w:
            d = min(d, 2 * k.bar)
            q = (s + 60) // seg
            while q < n and q * seg < s + d - 60 or q == (s + 60) // seg and q < n:
                x = (min(s + d, (q + 1) * seg) - max(s, q * seg)) / seg
                x = max(x, .08) * v / 100
                (bas if r[c] == "basso" else peso)[q][p % 12] += x * (.5 if r[c] == "melodia" else 1)
                q += 1
    stati = [(f, t) for f in range(12) for t in TIPI]

    def voto(q, f, t):
        tot = sum(peso[q]) + .01
        nota = {(f + i) % 12 for i in TIPI[t]}
        dentro = sum(peso[q][x] for x in nota) / tot
        x = dentro * 1.5 - (1 - dentro) + .5 * peso[q][(f + TIPI[t][1]) % 12] / tot
        tb = sum(bas[q])
        if tb:
            x += .9 * bas[q][f] / tb + .25 * sum(bas[q][y] for y in nota if y != f) / tb
        return x - {"M": 0, "m": 0, "dim": .35, "sus": .45}[t]

    V, giu = [], []
    for q in range(n):
        e = {z: voto(q, *z) if sum(peso[q]) + sum(bas[q]) > .05 else 0 for z in stati}
        if not V:
            V.append(e)
            giu.append({})
            continue
        top = max(V[-1], key=V[-1].get)
        costo = .25 if parti == 1 or q % parti == 0 else .45
        w, g = {}, {}
        for z in stati:
            resta, cambia = V[-1][z], V[-1][top] - costo
            w[z] = e[z] + max(resta, cambia)
            g[z] = z if resta >= cambia else top
        V.append(w)
        giu.append(g)
    z = max(V[-1], key=V[-1].get)
    out = [z]
    for q in range(n - 1, 0, -1):
        z = giu[q][z]
        out.append(z)
    out.reverse()
    for pos, scritto in ind.get("accordi", {}).items():    # "25": "Sol", "25.5": "Am"
        letto = testi.leggi_accordo(scritto)
        if not letto:
            raise Errore("accordo_ignoto", scritto)
        b, _, mezza = pos.partition(".")
        q = int(b) * parti
        for j in ([q + 1] if mezza else range(q, q + parti)):
            out[j] = letto
    return out, seg


def nome(a):
    return testi.nome_accordo(*a)


def tonalita(k, r, acc, seg, *tratti):
    """Tonalita' (fondamentale, minore) da uno o piu' tratti (da, a, peso).

    Poche battute ingannano (Sol-Do-Sol-Do e' Sol o Do?): intro e finale si giudicano insieme a cio' che li circonda.
    """
    tot = voti_tonalita(k, r, acc, seg, *tratti)
    return max(tot, key=tot.get)


def voti_tonalita(k, r, acc, seg, *tratti):
    tot = Counter()
    for da, a, peso in tratti:
        if a > da:
            for t, x in punti_tonalita(k, r, acc, seg, da, a).items():
                tot[t] += peso * x
    return tot


# quanto un accordo parla a favore di una tonalita': grado (semitoni dalla tonica) e tipo
FUNZIONI = {
    0: {(0, "M"): 1, (7, "M"): .6, (5, "M"): .5, (9, "m"): .5, (2, "m"): .4, (4, "m"): .35, (11, "dim"): .3, (10, "M"): .1, (4, "M"): .1, (2, "M"): 0},
    1: {(0, "m"): 1, (7, "M"): .6, (7, "m"): .5, (5, "m"): .5, (8, "M"): .5, (3, "M"): .5, (10, "M"): .5, (2, "dim"): .3, (5, "M"): .2},
}


MARGINE = .3        # quanto deve vincere un'altra tonalita' per credere a un cambio di tono


def punti_tonalita(k, r, acc, seg, da, a):
    h = Counter()
    for c, w in k.note.items():
        if r.get(c) in ("batteria", None) or k.prog.get(c, 0) >= 112:
            continue
        for s, d, p, v in w:
            if da * k.bar <= s < a * k.bar:
                h[p % 12] += min(d, k.bar) * v
    tot = sum(h.values()) or 1
    mz = k.bar // seg
    ac = Counter(acc[da * mz:a * mz])
    na = sum(ac.values()) or 1
    ris = {}
    for f in range(12):
        for mi, scala in ((0, (0, 2, 4, 5, 7, 9, 11)), (1, (0, 2, 3, 5, 7, 8, 10))):
            x = sum(h[(f + i) % 12] for i in scala) / tot
            casa = sum(n * FUNZIONI[mi].get(((q - f) % 12, "M" if t == "sus" else t), -.3) for (q, t), n in ac.items()) / na
            ris[f, mi] = x + casa
    for q, w in ((da * mz, .08), (a * mz - 1, .12)):
        if 0 <= q < len(acc) and acc[q][1] in "Mm":
            ris[acc[q][0], int(acc[q][1] == "m")] += w
    return ris


# ---------------------------------------------------------------- forma
def forma(k, r, ind):
    """Fill, stop e fase della griglia di 4 battute, dalla batteria."""
    G = battute_groove(k)
    gs = set(G)

    def disegno(b, classi):
        return {(round(s / (TPQ / 4)), "C" if p in CASSA else "R" if p in RULLO else "T")
                for s, _, p, _ in k.battuta(10, b) if p in classi}

    X = {b: disegno(b, CASSA | RULLO | TOM) for b in G}
    nov = {}
    for b in G:
        vic = [X[x] for x in range(b - 6, b + 7) if x in gs and x != b]
        if len(vic) < 3:
            continue
        c = Counter(y for v in vic for y in v)
        tipico = {y for y, m in c.items() if m > len(vic) / 2}
        meta = k.bar / (TPQ / 4) / 2
        piu = [y for y in X[b] - tipico if y[0] >= meta]
        nov[b] = sum(2 if y[1] == "T" else 1.5 if y[1] == "R" else .7 for y in piu) + .3 * len(tipico - X[b])
        dopo = k.battuta(10, b + 1)
        if any(p in CRASH and s < 60 for s, _, p, _ in dopo):
            nov[b] += .8
    fill = sorted(b for b, x in nov.items() if x >= 2.3)
    fase = max(range(4), key=lambda f: sum(nov[b] for b in fill if b % 4 == (f + 3) % 4) - .01 * f)
    stop = []
    for b in range(1, k.nb - 1):
        if b in gs or not {b - 1, b - 2} <= gs or not {b + 1, b + 2} & gs:
            continue
        w = k.battuta(10, b)
        if w and all(s < TPQ for s, *_ in w):
            stop.append(b)
    if "fill" in ind:
        fill = ind["fill"]
    if "stop" in ind:
        stop = ind["stop"]
    if not fill and G:                                     # nessun fill su cui orientarsi: si parte da dove entra il groove
        fase = G[0] % 4
    if "fase" in ind:
        fase = int(ind["fase"]) % 4
    return G, fill, nov, fase, stop


# ---------------------------------------------------------------- riduzione a Do
RID = {0: 0, 1: 0, 2: 4, 3: 4, 4: 4, 5: 4, 6: 7, 7: 7, 8: 7, 9: 7, 10: 12, 11: 12}
RID_B = {**RID, 2: 0, 3: 4, 5: 4}


def in_do(k, c, b, acc, seg, basso, conta=None):
    """La battuta b del canale c, riportata sull'accordo di Do maggiore nello stesso registro."""
    o, out = b * k.bar, []
    for s, d, p, v in k.battuta(c, b, prima=96):
        t = o + s
        q = max(0, min(len(acc) - 1, (t + 40) // seg))
        dentro = (t + 40) % seg
        if seg - dentro < 150 and q + 1 < len(acc) and acc[q + 1] != acc[q]:   # anticipo dell'accordo dopo
            su = lambda a: (p - a[0]) % 12 in TIPI[a[1]]
            if seg - dentro < 90 or su(acc[q + 1]) and not su(acc[q]):
                q += 1
        f, ti = acc[q]
        iv = (p - f) % 12
        if conta is not None:
            conta["accordo" if iv in TIPI[ti] else "ridotte"] += 1
        g = (RID_B if basso else RID)[iv]
        x = p + (6 - f) % 12 - 6 + g - iv
        if basso:
            while x < 28:
                x += 12
            while x > 50:
                x -= 12
        out.append((max(0, s), d, x, v))
    return out


def batteria(k, b, piatti):
    w = k.battuta(10, b)
    ride = any(p in RIDE for _, _, p, _ in w)
    out = []
    for s, d, p, v in w:
        if p in CRASH and not piatti:
            if not ride:
                continue
            p, v = 51, min(v, 80)
        out.append((max(0, s), min(d, 240), p, v))
    return out


BATTERIE = ("stick", "leggera", "piena", "canzone")


def batteria_arr(k, b, livello):
    """Batteria graduata come negli stili Ketron: A stick e charleston, B-C rullante e charleston, D come la canzone."""
    w = batteria(k, b, False)
    if livello == 3:
        return w
    out, passo = [], k.bar // k.metro[0]
    for s, d, p, v in w:
        if p in RIDE:
            p = 42
        if livello == 0:
            if p in TOM:
                continue
            if p in RULLO:
                forte = min(s % passo, passo - s % passo) < 50      # solo i colpi sui tempi
                if not forte:
                    continue
                p, v = 37, min(v, 95)
            elif p == 46:
                p = 42
            v = round(v * (.8 if p == 42 else .9))
        elif livello == 1:
            v = round(v * .93)
        out.append((s, d, p, max(1, v)))
    return out


def break_ketron(k, i, code, gt):
    """Quattro Break diversi (A-D), dal piu' vuoto al piu' mosso; in coda i colpi di un fill della canzone."""
    q, n = k.bar // k.metro[0], k.metro[0]
    P = defaultdict(list)
    P[13] = [(0, k.bar - 100, 2, 100)]
    hat = lambda da, a, v: [(j * q, 100, 42, v) for j in range(da, a)]
    coda = lambda b, tempi: [z for z in batteria(k, b, False) if z[0] >= k.bar - tempi * q - 30 and z[2] not in RIDE] \
        if b is not None else [(k.bar - q + j * q // 4, 100, 38, 70 + 12 * j) for j in range(4)]
    b = code[(i - 1) % len(code)] if code else None
    if i == 0:                                # charleston sui quarti, due colpetti in fondo
        P[10] = [(0, 200, 36, 95)] + hat(1, n, 70) + [(k.bar - q // 2, 100, 37, 75), (k.bar - q // 4, 100, 37, 85)]
        durata = k.bar - 60
    elif i == 1:                              # charleston, poi l'ultimo movimento di un fill
        P[10] = [(0, 200, 36, 105)] + hat(1, n - 1, 80) + coda(b, 1)
        durata = 2 * q
    elif i == 2:                              # stop vero, rientro di mezza battuta
        P[10] = [(0, 200, 36, 110), (0, 200, 38, 100)] + coda(b, max(1, n // 2))
        durata = q
    else:                                     # colpi sui quarti e fill pieno
        P[10] = [(0, 200, 36, 115), (0, 900, 49, 95)] + [(j * q, 200, 36, 105) for j in range(1, max(2, n - 2))] \
            + hat(1, max(2, n - 2), 90) + coda(b, max(1, n // 2))
        durata = q // 2
    P[5] = [(0, durata, 36, 100)]
    colpi = [0] if i < 3 else [j * q for j in range(max(2, n - 2))]
    if i == 3:
        P[5] = [(t, durata, 36, 100) for t in colpi]
    if gt:
        P[gt] = [(t, durata, p, 82) for t in colpi for p in (48, 55, 60, 64)]
    return dict(P)


def sposta(w, t):
    return [(s + t, d, p, v) for s, d, p, v in w]


# ---------------------------------------------------------------- costruzione
def canali_ketron(k, acc_ch):
    """Accompagnamenti -> canali 6 (tasti) 7 (chitarra) 8 (archi/pad) 11 12, senza conflitti."""
    liberi, m = [6, 7, 8, 11, 12], {}
    for c in acc_ch:
        g = k.prog.get(c, 0)
        voglio = 6 if g < 24 else 7 if g < 32 else 8 if 40 <= g < 56 or 88 <= g < 96 else 11
        x = voglio if voglio in liberi else next(y for y in (11, 12, 6, 8, 7) if y in liberi)
        liberi.remove(x)
        m[c] = x
    return m


def in_memoria(k, nome, chiavi, ind, fai):
    """Ricalcola un'analisi solo se sono cambiate le indicazioni da cui dipende."""
    firma = json.dumps([ind.get(c) for c in chiavi], sort_keys=True)
    if k.memoria.get(nome, (None,))[0] != firma:
        k.memoria[nome] = (firma, fai())
    return k.memoria[nome][1]


def finestre(k, basso, accomp, acc, seg, gs, stop, fase):
    """I pezzi di 4 battute utilizzabili, con quanto si prestano."""
    F = []
    for b in range(fase, k.nb - 3, 4):
        w = range(b, b + 4)
        if sum(x in gs for x in w) < 4 or sum(1 for x in w if k.battuta(basso, x)) < 4 or set(w) & set(stop):
            continue
        cn = Counter()
        for c in [basso] + accomp:
            for x in w:
                in_do(k, c, x, acc, seg, c == basso, cn)
        ok = cn["accordo"] / max(1, sum(cn.values()))
        att = {c for c in accomp if sum(1 for x in w if k.battuta(c, x)) >= 3}
        ene = sum(len(k.battuta(c, x)) for c in [10, basso] + accomp for x in w)
        # regola Ketron: il basso apre la battuta sulla fondamentale
        apre = [min(z)[2] % 12 for z in (in_do(k, basso, x, acc, seg, True) for x in w) if z and min(z)[0] < 60]
        F.append(dict(b=b, ok=ok, att=att, ene=ene, rad=apre.count(0) / 4))
    if not F:
        raise Errore("niente_finestre")
    F.sort(key=lambda f: f["ene"])
    for i, f in enumerate(F):
        f["rango"] = i / max(1, len(F) - 1)
    return F


def crea(k, ind):
    """Le 18 sezioni dello stile, la corrispondenza dei canali, la scheda e le righe della mappa."""
    r, perche = in_memoria(k, "ruoli", ["ruoli"], ind, lambda: ruoli(k, ind))
    acc, seg = in_memoria(k, "accordi", ["ruoli", "accordi"], ind, lambda: accordi(k, r, ind))
    G, fill, nov, fase, stop = in_memoria(k, "forma", ["ruoli", "fill", "stop", "fase"], ind, lambda: forma(k, r, ind))
    bassi = [c for c, x in r.items() if x == "basso"]
    if not bassi:
        raise Errore("serve_basso")
    basso = bassi[0]
    mel = next((c for c, x in r.items() if x == "melodia"), None)
    gs, fs = set(G), set(fill)
    # accompagnamenti: al massimo 5, prima quelli chiesti, poi chi suona sempre (a parita' piano e chitarre)
    chieste = {x: [int(c) for c in w] for x, w in ind.get("tracce", {}).items()}
    volute = {c for w in chieste.values() for c in w} | {int(c) for c, x in ind.get("ruoli", {}).items()
                                                         if x == "accompagnamento"}

    def peso(c):
        g = k.prog.get(c, 0)
        return sum(1 for b in G if k.battuta(c, b)) / max(1, len(G)) + (.15 if g < 8 or 24 <= g < 29 else -.1 if g in (29, 30) else 0)
    tutti = sorted((c for c, x in r.items() if x == "accompagnamento"), key=lambda c: -peso(c))
    accomp = sorted(sorted(tutti, key=lambda c: c not in volute)[:5], key=lambda c: -peso(c))
    M = {basso: 5, 10: 10, **canali_ketron(k, accomp)}
    F = in_memoria(k, "finestre", ["ruoli", "accordi", "fill", "stop", "tracce", "fase"], ind,
                   lambda: finestre(k, basso, accomp, acc, seg, gs, stop, fase))
    dove = {f["b"]: f for f in F}
    n = len(accomp)
    liv = {0: (0,) * 4, 1: (1,) * 4, 2: (1, 1, 2, 2), 3: (1, 2, 3, 3), 4: (1, 2, 3, 4), 5: (1, 2, 3, 5)}[n]
    scelte, conta, S = {}, Counter(), {}
    # fill buoni: in mezzo al groove, abbastanza pieni, meglio se in fondo alla frase di 4 battute
    pieni = [b for b in fill if b in gs and b - 1 in gs and len(k.battuta(10, b)) >= 8]
    in_frase = [b for b in pieni if b % 4 == (fase + 3) % 4]
    mosso = lambda b: sum(1 for t, _, p, _ in k.battuta(10, b) if t >= k.bar / 2 - 30 and p in CASSA | RULLO | TOM)
    ordine_f = sorted(in_frase if len(in_frase) >= 4 else pieni, key=lambda b: (mosso(b), nov.get(b, 0)))
    passo = k.bar // k.metro[0]
    coda_f = lambda b: sum(1 for t, _, p, _ in k.battuta(10, b) if t >= k.bar - passo - 30 and p in CASSA | RULLO | TOM)
    leggeri = sorted((b for b in pieni if coda_f(b) >= 2), key=coda_f)
    presi, usate = set(), set()

    def base_tamburi(b):
        """Le battute di batteria senza fill del pezzo; se non ne ha, quelle del groove piu' vicino."""
        w = [y for y in range(b, b + 4) if y not in fs and y in gs]
        return w or sorted((y for y in G if y not in fs), key=lambda y: abs(y - b))[:2] or G[:1]

    def fonte(c, b, rango):
        """Da dove prendere la traccia c: dal pezzo scelto, o da un altro se li' non suona."""
        if sum(1 for y in range(b, b + 4) if k.battuta(c, y)) >= 3:
            return b
        alt = [g for g in F if c in g["att"]]
        if alt:
            return min(alt, key=lambda g: abs(g["rango"] - rango))["b"]
        return max(F, key=lambda g: sum(len(k.battuta(c, g["b"] + j)) for j in range(4)))["b"]

    riff = ind.get("riff", {})
    def scelta(dove):
        """Tonalita' scritta a mano nelle indicazioni."""
        x = ind.get("tonalita", {}).get(dove)
        t = testi.leggi_accordo(x) if x else None
        if x and not t:
            raise Errore("accordo_ignoto", x)
        return t and (t[0], int(t[1] == "m"))

    casa = scelta("intro") or tonalita(k, r, acc, seg, (0, k.nb, 1))

    def tono(b, n):
        """Tonalita' di un tratto: quella della canzone, salvo un cambio di tono evidente. Conta soprattutto l'inizio."""
        v = Counter()
        for da, a, peso in ((b, b + 4, .5), (b, b + n, .3), (b - 4, b + n + 4, .2)):
            for t, y in punti_tonalita(k, r, acc, seg, max(0, da), min(k.nb, a)).items():
                v[t] += peso * y
        qui = set(acc[b * (k.bar // seg):(b + n) * (k.bar // seg)])
        # l'altro modo vale solo se il suo accordo di casa si sente davvero
        voto = lambda f: max(v[f, casa[1]], v[f, 1 - casa[1]] - (0 if f == casa[0] else .3) if (f, "Mm"[1 - casa[1]]) in qui else 0)
        f = max(range(12), key=voto)
        return (f if voto(f) - voto(casa[0]) > MARGINE else casa[0]), casa[1]

    def originale(c, b, f):
        """La battuta com'e' nella canzone, con la tonica f portata a Do: gli accordi restano."""
        sh = (6 - f) % 12 - 6
        w = [(max(0, s), d, p + sh, v) for s, d, p, v in k.battuta(c, b)]
        return [(s, d, p + 12 if p < 28 else p, v) for s, d, p, v in w] if c == basso else w

    for i, x in enumerate("ABCD"):
        tr = [c for c in accomp if c in chieste[x]] if x in chieste else accomp[:liv[i]]
        meta = (.15, .45, .7, .95)[i]

        def voto(f):
            return (2 * len(set(tr) & f["att"]) / max(1, len(tr)) + 1.5 * f["ok"] + f["rad"] - abs(f["rango"] - meta)
                    - .5 * (f["b"] in usate) - (.4 * f["b"] / k.nb if i == 0 else 0) + .2 * (f["b"] + 4 in dove))
        f = max(F, key=voto)
        b = ind.get("arranger", {}).get(x, f["b"])
        f = dove.get(b, f)
        # 8 battute se la frase dopo e' buona quanto questa, altrimenti 4
        dopo = dove.get(b + 4)
        continua = bool(dopo and dopo["ok"] >= f["ok"] - .15 and dopo["rad"] >= .75 and set(tr) & f["att"] <= dopo["att"])
        nb = ind.get("battute", {}).get(x) or (8 if continua else 4)
        pezzi = [b] if nb == 4 else [b, b + 4 if continua else b]
        usate.update(pezzi)
        tipo = ind.get("batteria", {}).get(x, BATTERIE[i])
        livello = BATTERIE.index(tipo) if tipo in BATTERIE else i
        mezzo = ind.get("mezzo_fill", {}).get(x, i >= 2) and nb == 8 and bool(leggeri)
        P = defaultdict(list)
        for h, bh in enumerate(pezzi):
            buone, t0 = base_tamburi(bh), h * 4 * k.bar
            for j in range(4):
                y = bh + j if bh + j in buone else buone[j % len(buone)] if j % 2 == 0 or len(buone) < 2 else buone[1]
                w = batteria_arr(k, y, livello)
                if mezzo and h == 0 and j == 3:          # respiro a meta' delle 8 battute
                    w = [z for z in w if z[0] < k.bar - passo - 30] + [
                        (s, d, 37 if livello == 0 and p in RULLO else p, round(v * .8))
                        for s, d, p, v in batteria(k, leggeri[i % len(leggeri)], False)
                        if s >= k.bar - passo - 30 and p not in RIDE]
                P[10] += sposta(w, t0 + j * k.bar)
            tn = tono(b, nb if continua else 4)
            for c in [basso] + tr:
                da = fonte(c, bh, f["rango"])
                for j in range(4):
                    if riff.get(x):                       # tutte le tracce dalle stesse battute, o gli accordi non combaciano
                        P[c] += [(s, d, p, round(v * (.9, .95, 1, 1)[i])) for s, d, p, v in
                                 sposta(originale(c, bh + j, tn[0]), t0 + j * k.bar)]
                        continue
                    P[c] += [(s, d, p, round(v * (.9, .95, 1, 1)[i])) for s, d, p, v in
                             sposta(in_do(k, c, da + j, acc, seg, c == basso, conta), t0 + j * k.bar)]
        S["ARR" + x] = (nb, {M[c]: w for c, w in P.items()})
        scelte[x] = dict(battute=[b, b + (nb if continua else 4) - 1], lunghezza=nb, canali=[basso] + tr, batteria=BATTERIE[livello],
                         riff=bool(riff.get(x)), tonalita=testi.nome_accordo(tn[0], "m" if tn[1] else "M"), mezzo_fill=mezzo, note_accordo=round(f["ok"], 2), basso_su_fondamentale=f["rad"])
        # fill: dal meno al piu' mosso
        fb = ind.get("fill_scelti", {}).get(x)
        if fb is None and ordine_f:
            fb = min(ordine_f, key=lambda y: abs(ordine_f.index(y) / max(1, len(ordine_f) - 1) - (0, .4, .7, 1)[i])
                     + .6 * (y in presi))
            presi.add(fb)
        if fb is None:
            fb = b + 3
        P = {10: batteria(k, fb, livello > 1)}
        if livello < 3:                        # chi sta sul charleston ci resta anche nel fill
            P[10] = [(s, d, 42 if p in RIDE else p, round(v * (.85, .95, 1)[livello])) for s, d, p, v in P[10]]
        for c in [basso] + tr:
            if riff.get(x):
                P[M[c]] = originale(c, fb, tono(fb - 3, 4)[0])
            else:
                P[M[c]] = in_do(k, c, fb if k.battuta(c, fb) else b + 3, acc, seg, c == basso)
        P[10] = [z for z in P[10] if not (z[2] in CRASH and z[0] < 60)]      # il crash d'attacco non e' del fill
        S["FIL" + x] = (1, P)
        scelte[x]["fill"] = fb
    # break
    gt = next((M[c] for c in accomp if M[c] == 7), next(iter(M[c] for c in accomp), None))
    code = []                                  # fill con le code piu' ricche e diverse fra loro
    for b in sorted(pieni, key=lambda b: -coda_f(b)):
        d = {(round(t / 120), p) for t, _, p, _ in k.battuta(10, b) if t >= k.bar / 2}
        if coda_f(b) and all(d != x for _, x in code):
            code.append((b, d))
    code = [b for b, _ in code[:3]][::-1]
    for i, x in enumerate("ABCD"):
        S["BRK" + x] = (1, break_ketron(k, i, code, gt))
    # intro e finali semplici; corona di 2 battute, 3 se la canzone corre (manuale Audya)
    q = k.metro[0]
    S["INT1"] = (1, {10: [(i * k.bar // q, 100, 37, 100) for i in range(q)]})
    a = S["ARRA"][1]
    S["INT2"] = (2, {c: [z for z in w if z[0] < 2 * k.bar] for c, w in a.items() if c not in (5,)})
    corona = 2 if k.bpm < 110 else 3
    lunga = corona * k.bar - 60
    fine = {10: [(0, 300, 36, 110), (0, 1500, 49, 90)], 5: [(0, lunga, 36, 100)], 13: [(0, lunga, 3, 100)]}
    if gt:
        fine[gt] = [(i * 12, lunga, p, 85) for i, p in enumerate((48, 55, 60, 64, 67))]
    pad = next((M[c] for c in accomp if suono_tenuto(k.prog.get(c, 0)) and M[c] != gt), None)
    if pad:                                    # la corona la reggono archi, organo o pad: la chitarra si spegne
        fine[pad] = [(0, lunga, p, 70) for p in (60, 64, 67)]
    S["END1"] = (corona, fine)
    f = S["FILC"][1]
    S["END2"] = (1 + corona, {c: list(f.get(c, [])) + sposta(fine.get(c, []), k.bar) for c in set(f) | set(fine)})
    # introduzione e finale originali
    attive = [b for b in range(k.nb) if sum(len(k.battuta(c, b)) for c in [basso] + accomp) >= 4]
    if mel:
        conta_m = Counter(s // k.bar for s, *_ in k.note[mel])
        canta = sorted(b for b in conta_m if conta_m[b] >= 2 and (not k.sillabe or b >= min(k.sillabe) // k.bar - 1))
    else:
        canta = []
    primo, ultimo = (canta[0], canta[-1]) if canta else (F[0]["b"], max(G))
    i0 = min(attive)
    if i0 + 1 in attive and all(s >= k.bar / 2 for c in [basso] + accomp for s, *_ in k.battuta(c, i0)):
        i0 += 1                                            # solo un attacco in levare: la musica comincia alla battuta dopo
    tratto = lambda x: [max(0, min(x)), min(k.nb - 1, max(x))]
    # tutta l'introduzione, fino al canto; Ketron arriva a 25 battute
    intro = tratto(ind["intro"]) if "intro" in ind else [max(i0, primo - 24), primo - 1] if primo > i0 else [i0, i0 + 3]
    chi = {b: {c for c in [basso] + accomp if k.battuta(c, b)} for b in range(-1, k.nb)}
    ult = max(b for b in range(k.nb) if basso in chi[b] or len(chi[b]) > 1 or chi[b] and chi[b] == chi[b - 1])
    f0 = ultimo + 1
    if ult - f0 + 1 > 8:                                   # coda lunga: da dove tace la batteria, o dall'ultima frase
        f0 = max(G) + 1
        if not 3 <= ult - f0 + 1 <= 8:
            f0 = ult - 3
            while (f0 - fase) % 4:
                f0 -= 1
    finale = tratto(ind["finale"]) if "finale" in ind else ([f0, ult] if ult >= f0 else [max(0, ult - 3), ult])
    ton = {}
    for sez, (x, y) in (("INT3", intro), ("END3", finale)):
        if sez == "INT3":
            t, mi = scelta("intro") or tonalita(k, r, acc, seg, (x, y + 1, .6), (y + 1, min(k.nb, y + 17), .6), (0, k.nb, .8))
            inizio = t, mi
        else:                                  # la tonalita' dell'introduzione, salvo che la canzone finisca chiaramente in un'altra
            v = voti_tonalita(k, r, acc, seg, (x, y + 1, .5), (max(0, x - 8), x, .5))
            m = max(v, key=v.get)
            t, mi = scelta("finale") or (m if v[m] - v[inizio] > MARGINE else inizio)
        sh = (6 - t) % 12 - 6
        ton[sez] = testi.nome_accordo(t, "m" if mi else "M")
        P = defaultdict(list)
        for c in [basso] + accomp + [10]:
            for b in range(x, y + 1):
                w = k.battuta(c, b)
                w = [(max(0, s), d, p if c == 10 else p + sh, v) for s, d, p, v in w]
                if c == basso:
                    w = [(s, d, p + 12 if p < 28 else p, v) for s, d, p, v in w]
                P[M[c]] += sposta(w, (b - x) * k.bar)
        S[sez] = (y - x + 1, dict(P))
    scheda = dict(
        versione=testi.VERSIONE,
        titolo=k.titolo, bpm=round(k.bpm, 1), metro="%d/%d" % k.metro,
        tracce={str(c): dict(ruolo=r[c], programma=k.prog.get(c, 0) + 1, ketron=M.get(c), nome=k.nomi[c].strip()[:24],
                             perche=testi.t(*perche[c]) if c in perche else "", a_mano=perche.get(c) == ("p_scelta",)) for c in sorted(r)},
        accordi=righe_accordi(k, acc, seg), fase_griglia=fase, fill_trovati=fill, fill_buoni=ordine_f, stop_trovati=stop,
        arranger=scelte, intro=dict(battute=intro, tonalita=ton["INT3"]), finale=dict(battute=finale, tonalita=ton["END3"]),
        note_ridotte="%d su %d" % (conta["ridotte"], sum(conta.values())),
        code_dei_break=code, real_chord_vicini=real_chord(k.bpm, k.metro), indicazioni=ind)
    return S, M, scheda, righe_mappa(k, accomp, acc, seg, dove, set(stop), fase)


def righe_mappa(k, accomp, acc, seg, dove, stop, fase):
    """La canzone in righe di 4 battute: quello che serve per scegliere un pezzo."""
    out, mz = [], k.bar // seg
    for b in range(fase - 4 if fase else 0, k.nb, 4):
        w = range(max(0, b), min(k.nb, b + 4))
        if not w:
            continue
        f = dove.get(b)
        voto = max(1, min(5, round(2.5 * f["ok"] + 1.5 * f["rad"] + len(f["att"]) / max(1, len(accomp)) - .01))) if f else 0
        out.append(dict(
            battuta=w[0], quante=len(w), ora=k.ora(w[0]), adatta=voto, forza=1 + round(4 * f["rango"]) if f else 0,
            tracce=[c for c in accomp if any(k.battuta(c, x) for x in w)],
            accordi=["-".join(dict.fromkeys(nome(a) for a in acc[x * mz:(x + 1) * mz])) for x in w],
            testo=k.parole(w[0], w[-1] + 1), stop=bool(set(w) & stop)))
    return out


def mappa(scheda, righe):
    """La mappa da leggere come testo."""
    prese = defaultdict(str)
    for x, w in scheda["arranger"].items():
        prese[w["battute"][0]] += x
    acc = [(int(c), t["programma"]) for c, t in scheda["tracce"].items() if t["ruolo"] == "accompagnamento" and t["ketron"]]
    out = ["%s  %.0f bpm  %s  (StyleM %s)" % (scheda["titolo"], scheda["bpm"], scheda["metro"], scheda["versione"]),
           testi.t("m_guida"),
           testi.t("m_tracce") + ", ".join("%d (GM %d)" % x for x in acc), "",
           "%-6s%-7s%-7s%-8s%-7s%-14s%-32s%s" % tuple(testi.t("m_colonne").split())]
    for w in righe:
        out.append("%-6s%-7d%-7s%-8s%-7s%-14s%-32s%s%s" % (
            w["ora"], w["battuta"], prese.get(w["battuta"], ""), "*" * w["adatta"] or "-", "#" * w["forza"],
            ",".join(map(str, w["tracce"])), " ".join(w["accordi"])[:31], w["testo"][:34], "  [stop]" if w["stop"] else ""))
    return "\n".join(out) + "\n"


def battuta_da(k, testo, fase):
    """Consiglio -> battuta: numero, m:ss oppure parole del testo (agganciate alla griglia)."""
    x = str(testo).strip()
    if x.isdigit():
        return int(x)
    m = re.match(r"(\d+):(\d\d)$", x)
    if m:
        t = int(m[1]) * 60 + int(m[2])
        b = min(range(k.nb), key=lambda y: abs(k.secondi(y) - t))
    else:
        puro = lambda y: re.sub(r"[^a-z0-9]", "", y.lower())
        tutto, pos = "", []
        for q, y in sorted(k.testo, key=lambda z: z[0]):
            y = puro(y)
            tutto += y
            pos += [q] * len(y)
        dove = [m.start() for m in re.finditer(re.escape(puro(x)), tutto)] if puro(x) else []
        if not dove:
            raise Errore("testo_assente", x)
        gs = set(battute_groove(k))            # se il verso si ripete, la prima volta in cui suona la band
        cand = [aggancia((pos[i] + 240) // k.bar, fase) for i in dove]
        return next((b for b in cand if all(y in gs for y in range(b, b + 4))), cand[0])
    return aggancia(b, fase)


def aggancia(b, fase):
    """Inizio della frase di 4 battute (tollera l'attacco in levare)."""
    return max(0, b - (b - fase + 1) % 4 + 1)


def real_chord(bpm, metro=(4, 4), scarto=5):
    """Real Chord di fabbrica (serie Event) con velocita' vicina a quella della canzone; i ritmi in tre solo per i metri in tre."""
    p = os.path.join(os.path.dirname(os.path.abspath(__file__)), "real_chord.txt")
    if not os.path.exists(p):
        return []
    w = []
    for n in open(p).read().split("\n"):
        m = re.search(r"_(\d{2,3})$", n.strip())
        in_tre = bool(re.search("WALT?Z|MAZURKA|TARANTELLA", n))
        if m and abs(int(m[1]) - bpm) <= scarto and in_tre == (metro[0] % 3 == 0):
            w.append((abs(int(m[1]) - bpm), n.strip()))
    return [n for _, n in sorted(w)]


def righe_accordi(k, acc, seg):
    mz, out = k.bar // seg, []
    for b in range(0, k.nb, 4):
        riga = []
        for x in range(b, min(k.nb, b + 4)):
            w = [nome(a) for a in acc[x * mz:(x + 1) * mz]]
            riga.append(w[0] if len(set(w)) == 1 else "-".join(w))
        out.append("%d: %s" % (b, " | ".join(riga)))
    return out


# ---------------------------------------------------------------- scrittura
def vq(v):
    o = [v & 127]
    v >>= 7
    while v:
        o.append(v & 127 | 128)
        v >>= 7
    return bytes(reversed(o))


def pulisci(w, lung):
    fin, uso = [], {}
    for s, d, p, v in sorted(w):
        s = max(s, 4)
        e = min(s + d, lung - 2)
        if e - s < 5 or not 0 <= p < 128:
            continue
        if p in uso:
            x = fin[uso[p]]
            if s - x[0] < 12:
                continue
            if x[1] >= s:
                fin[uso[p]] = (x[0], s - 1, p, x[3])
        uso[p] = len(fin)
        fin.append((s, e, p, v))
    return fin


def suono_tenuto(g):
    return 16 <= g < 24 or 40 <= g < 104 and g not in (45, 46, 47)


def tenute(k, S, M, ind):
    """Dove serve il Retrigger: archi, fiati, organi e pad fatti soprattutto di note lunghe (come negli stili Ketron)."""
    out = set()
    scelte = {int(c): v for c, v in ind.get("retrigger", {}).items()}
    for c, x in M.items():
        g = k.prog.get(c, 0)
        if x not in coda.PARTI:
            continue
        for a in "ABCD":
            d = [d for _, d, _, _ in S["ARR" + a][1].get(x, ())]
            lunghe = sum(y for y in d if y >= .9 * TPQ) > .5 * sum(d) if d else False
            tiene = suono_tenuto(g)
            if scelte.get(c, tiene and lunghe) and d:
                out.add(("ARR" + a, x))
    return out


def parti(k, M):
    """Canale Ketron -> (banco, programma, volume, pan, chorus, riverbero)."""
    return {x: (0, 0 if x == 10 else k.prog.get(c, 0), max(40, k.valore(c, 7, 100)), k.valore(c, 10, 64), 0,
                k.valore(c, 91, 40)) for c, x in M.items()}


def componi(k, S, M, retrigger=(), close=()):
    """Il file .KST, come byte."""
    inv = {x: c for c, x in M.items()}
    titolo = k.titolo.encode("ascii", "replace")[:30]
    den = {1: 0, 2: 1, 4: 2, 8: 3, 16: 4}[k.metro[1]]
    ev = [(0, 0, b"\xff\x03" + vq(len(titolo)) + titolo), (0, 1, b"\xff\x51\x03" + k.tempo),
          (0, 2, bytes([255, 0x58, 4, k.metro[0], den, 24, 8])), (0, 3, b"\xff\x06\x0fAudya Style 1.0")]
    t0 = k.bar
    ordine = [a + x for x in "ABCD" for a in ("ARR", "FIL", "BRK")] + ["INT1", "INT2", "INT3", "END1", "END2", "END3"]
    for sez in ordine:
        nb, tr = S[sez]
        for q in ("MAJ", "MIN", "SEV"):
            m = f"{sez}_{q}".encode()
            ev.append((t0, 0, b"\xff\x06" + bytes([len(m)]) + m))
            if q != "MAJ":
                t0 += k.bar
                continue
            for x in sorted(set(inv) | set(tr)):
                if x in inv:
                    c = inv[x]
                    for a, b in ((7, max(40, k.valore(c, 7, 100))), (10, k.valore(c, 10, 64)),
                                 (91, k.valore(c, 91, 40)), (93, 0), (0, 0)):
                        ev.append((t0, 1, bytes([0xB0 | x - 1, a, b])))
                    ev.append((t0 + 1, 1, bytes([0xC0 | x - 1, 0 if x == 10 else k.prog.get(c, 0)])))
                for s, e, p, v in pulisci(tr.get(x, []), nb * k.bar):
                    ev.append((t0 + s, 3, bytes([0x90 | x - 1, p, v])))
                    ev.append((t0 + e, 2, bytes([0x80 | x - 1, p, 64])))
            t0 += nb * k.bar
    ev.sort(key=lambda x: x[:2])
    o, last = b"", 0
    for t, _, d in ev:
        o += vq(t - last) + d
        last = t
    o += vq(t0 - last) + b"\xff\x2f\x00"
    b = b"MThd" + struct.pack(">IHHH", 6, 0, 1, TPQ) + b"MTrk" + struct.pack(">I", len(o)) + o
    return b + coda.crea(b, k.bpm, k.metro, {q: S[q][0] for q in ordine}, parti(k, M), retrigger, close)


def stile(k, ind):
    """Dalla canzone e dalle indicazioni a tutto quello che serve: sezioni, scheda, mappa, modi e file."""
    S, M, scheda, righe = crea(k, ind)
    retr = tenute(k, S, M, ind)
    close = {("ARR" + a, x) for a in "ABCD" if not ind.get("riff", {}).get(a) for x in M.values() if x in coda.PARTI} if ind.get("close") else set()
    scheda["retrigger"] = {a: sorted(c for c, y in M.items() if ("ARR" + a, y) in retr) for a in "ABCD"}
    return dict(S=S, M=M, scheda=scheda, righe=righe, retrigger=retr, close=close, kst=componi(k, S, M, retr, close))


def main():
    testi.scegli_da_comando(sys.argv[1:])
    t = testi.t
    a = argparse.ArgumentParser(description=t("c_m2s"), formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("midi", help=t("c_midi"))
    a.add_argument("-o", help=t("c_cartella"), default=os.path.join(os.path.dirname(os.path.abspath(__file__)), "stili"))
    for y in "ABCD":
        a.add_argument("--" + y, metavar="m:ss", help=t("c_consiglio", y))
    a.add_argument("--riff", metavar="ABCD", help=t("c_riff"))
    a.add_argument("--close", action=argparse.BooleanOptionalAction, help=t("c_close"))
    a.add_argument("--da-zero", "--from-scratch", action="store_true", help=t("c_da_zero"))
    a.add_argument("--lingua", "--lang", choices=testi.LINGUE, help=t("c_lingua"))
    a.add_argument("--versione", "--version", action="version", version="StyleM " + testi.VERSIONE, help=t("c_versione"))
    x = a.parse_args()
    try:
        k = Canzone(x.midi, os.path.splitext(os.path.basename(x.midi))[0])
        os.makedirs(x.o, exist_ok=True)
        via = os.path.join(x.o, k.titolo)
        ind = {}
        if os.path.exists(via + ".json") and not x.da_zero:
            ind = json.load(open(via + ".json")).get("indicazioni", {})
        fase = forma(k, ruoli(k, ind)[0], ind)[3]
        for y in "ABCD":
            if getattr(x, y):
                ind.setdefault("arranger", {})[y] = battuta_da(k, getattr(x, y), fase)
        if x.riff is not None:
            ind["riff"] = {y: True for y in "ABCD" if y in x.riff.upper()}
        if x.close is not None:
            ind["close"] = x.close
        e = stile(k, ind)
    except Errore as err:
        raise SystemExit(str(err))
    kst = os.path.join(x.o, "90#%" + k.titolo + "-auto.KST")
    with open(kst, "wb") as f:
        f.write(e["kst"])
    with open(via + ".json", "w") as f:
        json.dump(e["scheda"], f, ensure_ascii=False, indent=1)
    with open(via + "-mappa.txt", "w") as f:
        f.write(mappa(e["scheda"], e["righe"]))
    print(json.dumps(e["scheda"], ensure_ascii=False, indent=1))
    print(t("c_scritto"), os.path.normpath(kst))


if __name__ == "__main__":
    main()

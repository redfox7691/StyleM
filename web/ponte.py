# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""Fra la pagina e m2s: riceve i byte della canzone e le indicazioni, restituisce JSON."""
import json

import m2s
import testi

canzone = None
ultimo = None


def apri(dati, titolo, lingua="it"):
    """Carica la canzone e restituisce quello che non cambia: note, testo, tempi."""
    global canzone, ultimo
    testi.scegli(lingua)
    canzone, ultimo = m2s.Canzone(dati.to_bytes() if hasattr(dati, "to_bytes") else dati, titolo), None
    k = canzone
    return json.dumps(dict(
        titolo=k.titolo, bpm=k.bpm, metro=k.metro, barra=k.bar, battute=k.nb,
        ore=[k.ora(b) for b in range(k.nb)],
        note={str(c): [x for n in w for x in n] for c, w in k.note.items()},
        programmi={str(c): k.prog.get(c, 0) for c in k.note},
        miscela={str(c): [k.valore(c, 7, 100), k.valore(c, 10, 64), k.valore(c, 91, 40)] for c in k.note},
    ))


def aggiorna(indicazioni, lingua="it"):
    """Ricalcola lo stile con queste indicazioni; accordi e motivi nella lingua chiesta."""
    global ultimo
    testi.scegli(lingua)
    k = canzone
    ultimo = e = m2s.stile(k, json.loads(indicazioni))
    acc, seg = k.memoria["accordi"][1]
    mz = k.bar // seg
    sezioni = {s: dict(battute=nb, parti={str(c): [x for n in m2s.pulisci(w, nb * k.bar) for x in n]
                                          for c, w in tr.items()}) for s, (nb, tr) in e["S"].items()}
    giri, usati = {}, {}
    for a, x in e["scheda"]["arranger"].items():       # gli accordi veri della canzone sotto ogni Arranger
        b, z = x["battute"]
        n = z - b + 1
        veri = [[j * seg, *acc[min(len(acc) - 1, b * mz + j % (n * mz))]] for j in range(x["lunghezza"] * mz)]
        for _, *z in veri:
            usati[tuple(z)] = usati.get(tuple(z), 0) + 1
        giri[a] = [[0, *testi.leggi_accordo(x["tonalita"])]] if x["riff"] else veri      # nel Riff si tiene un accordo solo
    return json.dumps(dict(
        scheda=e["scheda"], righe=e["righe"], sezioni=sezioni, giri=giri,
        tonica=testi.leggi_accordo(e["scheda"]["intro"]["tonalita"]),
        accordi=[list(z) for z in sorted(usati, key=lambda z: -usati[z])[:8]],
        parti={str(c): x for c, x in m2s.parti(k, e["M"]).items()},
        canali={str(c): x for c, x in e["M"].items()},
        retrigger=[list(z) for z in e["retrigger"]], close=bool(e["close"])))


def file_stile():
    return ultimo["kst"]


def testo_mappa():
    return m2s.mappa(ultimo["scheda"], ultimo["righe"])


def testo_scheda():
    return json.dumps(ultimo["scheda"], ensure_ascii=False, indent=1)

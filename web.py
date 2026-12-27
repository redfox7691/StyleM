#!/usr/bin/env python3
# Copyright (C) 2026 Claudio Bizzarri
# SPDX-License-Identifier: GPL-3.0-or-later
"""Apre l'interfaccia di StyleM nel browser. Uso: python3 web.py --help. Testi: testi.py."""
import argparse
import glob
import http.server
import json
import os
import re
import sys
import urllib.parse
import webbrowser

import testi

QUI = os.path.dirname(os.path.abspath(__file__))
TIPI = {".js": "text/javascript", ".mjs": "text/javascript", ".wasm": "application/wasm", ".py": "text/plain; charset=utf-8",
        ".css": "text/css; charset=utf-8", ".html": "text/html; charset=utf-8", ".json": "application/json; charset=utf-8",
        ".txt": "text/plain; charset=utf-8", ".woff2": "font/woff2"}
APERTI = ("web/", "m2s.py", "coda.py", "testi.py", "real_chord.txt")     # il resto della cartella non si serve


def trova_suoni(scelto):
    for x in [scelto] + sorted(glob.glob(os.path.join(QUI, "suoni", "*.sf[23]"))) + [
            os.path.join(QUI, "..", "mini_arranger", "sf", "GeneralUser-GS.sf2"),
            "/usr/share/sounds/sf2/default-GM.sf2", "/usr/share/sounds/sf2/TimGM6mb.sf2"]:
        if x and os.path.isfile(x):
            return os.path.realpath(x)
    return None


class Servizio(http.server.BaseHTTPRequestHandler):
    suoni = None
    porta = 8765

    def _di_casa(self):
        """Solo richieste nate da questa pagina: niente altri siti, niente altri nomi per questo computer."""
        case = {"127.0.0.1:%d" % self.porta, "localhost:%d" % self.porta}
        origine = self.headers.get("Origin")
        return self.headers.get("Host") in case and (origine is None or origine.split("//")[-1] in case)

    def _manda(self, dati, tipo="application/json; charset=utf-8", stato=200):
        if not isinstance(dati, bytes):
            dati = json.dumps(dati, ensure_ascii=False).encode()
        self.send_response(stato)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(dati)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(dati)

    def _file(self, p, tipo=None):
        if not os.path.isfile(p):
            return self._manda({"errore": "assente"}, stato=404)
        with open(p, "rb") as f:
            self._manda(f.read(), tipo or TIPI.get(os.path.splitext(p)[1].lower(), "application/octet-stream"))

    def do_GET(self):
        if not self._di_casa():
            return self._manda({"errore": "vietato"}, stato=403)
        p = urllib.parse.unquote(urllib.parse.urlsplit(self.path).path).lstrip("/")
        if p in ("", "web"):
            self.send_response(302)
            self.send_header("Location", "/web/")
            self.end_headers()
        elif p == "casa/basi":
            w = [os.path.basename(x) for x in glob.glob(os.path.join(QUI, "basi_midi", "*")) if re.search(r"\.(mid|midi|kar)$", x, re.I)]
            self._manda({"basi": sorted(w, key=str.lower), "suoni": os.path.basename(self.suoni) if self.suoni else None})
        elif p == "casa/suoni" and self.suoni:
            self._file(self.suoni, "application/octet-stream")
        elif p.startswith("casa/base/"):
            self._file(os.path.join(QUI, "basi_midi", os.path.basename(p)), "audio/midi")
        elif p.startswith("casa/scheda/"):
            self._file(os.path.join(QUI, "stili", os.path.basename(p) + ".json"))
        else:
            pieno = os.path.realpath(os.path.join(QUI, p + ("index.html" if p.endswith("/") else "")))
            dentro = os.path.relpath(pieno, os.path.realpath(QUI)).replace(os.sep, "/")
            if dentro.startswith(APERTI):
                self._file(pieno)
            else:
                self._manda({"errore": "assente"}, stato=404)

    do_HEAD = do_GET

    def do_POST(self):
        if not self._di_casa() or self.headers.get("X-M2S") != "1":
            return self._manda({"errore": "vietato"}, stato=403)
        n = int(self.headers.get("Content-Length") or 0)
        nome = urllib.parse.unquote(self.path[len("/casa/salva/"):]) if self.path.startswith("/casa/salva/") else ""
        if not re.fullmatch(r"(90#%[A-Z0-9_]+-auto\.KST|[A-Z0-9_]+\.json|[A-Z0-9_]+-mappa\.txt)", nome) or n > 2_000_000:
            return self._manda({"errore": "non valido"}, stato=400)
        os.makedirs(os.path.join(QUI, "stili"), exist_ok=True)
        with open(os.path.join(QUI, "stili", nome), "wb") as f:
            f.write(self.rfile.read(n))
        self._manda({"salvato": "stili/" + nome})

    def log_message(self, *_):
        pass


def main():
    testi.scegli_da_comando(sys.argv[1:])
    t = testi.t
    a = argparse.ArgumentParser(description=t("c_web"), formatter_class=argparse.RawDescriptionHelpFormatter)
    a.add_argument("--porta", "--port", type=int, help=t("c_porta"))
    a.add_argument("--suoni", "--sounds", help=t("c_suoni"))
    a.add_argument("--non-aprire", "--no-open", action="store_true", help=t("c_non_aprire"))
    a.add_argument("--lingua", "--lang", choices=testi.LINGUE, help=t("c_lingua"))
    a.add_argument("--versione", "--version", action="version", version="StyleM " + testi.VERSIONE, help=t("c_versione"))
    x = a.parse_args()
    if x.suoni and not os.path.isfile(x.suoni):
        raise SystemExit(t("c_non_trovo", x.suoni))
    Servizio.suoni = trova_suoni(x.suoni)
    for porta in [x.porta] if x.porta else range(8765, 8795):
        try:
            s = http.server.ThreadingHTTPServer(("127.0.0.1", porta), Servizio)
            break
        except OSError:
            continue
    else:
        raise SystemExit(t("c_occupata"))
    Servizio.porta = porta
    casa = "http://127.0.0.1:%d/web/" % porta
    print(t("c_attivo", testi.VERSIONE, casa, Servizio.suoni or t("c_niente_suoni")), flush=True)
    if not x.non_aprire:
        webbrowser.open(casa)
    try:
        s.serve_forever()
    except KeyboardInterrupt:
        print()


if __name__ == "__main__":
    main()

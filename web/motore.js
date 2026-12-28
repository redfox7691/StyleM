// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
// Python nel browser: m2s gira qui, fuori dalla pagina, cosi' la musica non si ferma mentre calcola.
const VERSIONE = "314.0.8";
const CDN = `https://cdn.jsdelivr.net/npm/pyodide@${VERSIONE}/`;
const LOCALE = new URL("vendor/pyodide/", import.meta.url).href;

let ponte;

async function avvia() {
  let base = CDN;
  try {
    const r = await fetch(LOCALE + "pyodide.mjs", { method: "HEAD" });
    if (r.ok) base = LOCALE;
  } catch { /* senza copia locale si usa la rete */ }
  const { loadPyodide } = await import(base + "pyodide.mjs");
  const py = await loadPyodide({ indexURL: base });
  for (const [da, a] of [["../testi.py", "testi.py"], ["../coda.py", "coda.py"], ["../m2s.py", "m2s.py"], ["../real_chord.txt", "real_chord.txt"], ["ponte.py", "ponte.py"]]) {
    const r = await fetch(new URL(da, import.meta.url), { cache: "no-cache" });      // chiede se e' cambiato
    if (!r.ok) throw new Error(a);
    py.FS.writeFile(`/home/pyodide/${a}`, await r.text());
  }
  ponte = py.pyimport("ponte");
}

let pronto = avvia();

const lavori = {
  pronto: () => true,
  apri: ({ dati, titolo, lingua }) => JSON.parse(ponte.apri(dati, titolo, lingua)),
  aggiorna: ({ indicazioni, lingua }) => JSON.parse(ponte.aggiorna(JSON.stringify(indicazioni), lingua)),
  file: () => {
    const p = ponte.file_stile();
    const kst = p.toJs();
    p.destroy();
    return { kst, mappa: ponte.testo_mappa(), scheda: ponte.testo_scheda() };
  },
};

self.onmessage = async ({ data: { id, lavoro, ...x } }) => {
  try {
    await (pronto ??= avvia());
  } catch (e) {
    pronto = null;                               // alla prossima richiesta si riprova
    return self.postMessage({ id, errore: String(e.message || e).trim().split("\n").pop(), motore: true });
  }
  try {
    self.postMessage({ id, esito: lavori[lavoro](x) });
  } catch (e) {
    // di un errore Python interessa l'ultima riga: "m2s.Errore: ..."
    const riga = String(e.message || e).trim().split("\n").pop();
    self.postMessage({ id, errore: riga.replace(/^m2s\.Errore:\s*/, ""), atteso: riga.startsWith("m2s.Errore") });
  }
};

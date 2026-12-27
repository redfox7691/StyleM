// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
// Il piccolo arranger della pagina: suona le sezioni dello stile seguendo l'accordo.
// Imita quello che fa lo strumento (Retrigger, Close), non ne copia l'algoritmo.

const TPQ = 480, ANTICIPO = 0.09, OGNI = 25;
export const TIPI = { M: [0, 4, 7], m: [0, 3, 7], sus: [0, 5, 7], dim: [0, 3, 6] };
const ACCORDI = new Set([6, 7, 8, 11, 12]);

/** Nota scritta in Do -> nota dell'accordo. */
export function trasponi(p, canale, sezione, acc, close, giro = false) {
  // punto di inversione che l'EVM scrive negli stili: accordi fino a Mi e basso fino a Fa verso l'alto, poi un'ottava sotto
  const sposta = acc.f <= (canale === 5 ? 5 : 4) ? acc.f : acc.f - 12;
  if (giro || sezione === "INT3" || sezione === "END3") return p + sposta;         // giro originale: solo cambio di tonalita'
  const g = p % 12, t = TIPI[acc.t] || TIPI.M;
  const grado = g === 0 ? t[0] : g === 4 ? t[1] : g === 7 ? t[2] : g;
  let q = p - g + grado + sposta;
  if (close && ACCORDI.has(canale) && sezione.startsWith("ARR")) {
    let meglio = 99;                                                       // la nota dell'accordo piu' vicina all'originale
    for (let d = -6; d <= 6; d++) if (t.includes((((p + d - acc.f) % 12) + 12) % 12) && Math.abs(d) < meglio) { meglio = Math.abs(d); q = p + d; }
  }
  return Math.max(0, Math.min(127, q));
}

export class Suonatore {
  constructor(ora) {
    this.ora = ora;                 // orologio in secondi
    this.uscita = null;             // {on, off, programma, controllo, zitto}
    this.stile = null; this.canzone = null;
    this.suona = false; this.sez = null; this.arr = "A";
    this.acc = { f: 0, t: "M" }; this.giro = false; this.autoFill = true;
    this.vive = []; this.attesa = null;
    this.quando = () => {};         // avvisa la pagina
    this.bpm = 100;
  }

  get tick() { return 60 / this.bpm / TPQ; }

  metti(stile) {
    this.stile = stile;
    stile.eventi = {};
    for (const [s, x] of Object.entries(stile.sezioni)) {
      const w = [];
      for (const [c, n] of Object.entries(x.parti)) {
        if (+c === 13) continue;                                          // comandi per la chitarra audio
        for (let i = 0; i < n.length; i += 4) w.push({ s: n[i], e: n[i + 1], p: n[i + 2], v: n[i + 3], c: +c });
      }
      stile.eventi[s] = w.sort((a, b) => a.s - b.s);
    }
    stile.retr = new Set(stile.retrigger.map(([s, c]) => s + c));
    if (this.suona && this.sez !== "CANZONE") {                            // cambia lo stile mentre suona
      this.strumenti(stile.parti);
      const lungo = this.lunghezza(this.sez);
      let fatto = (this.ora() + ANTICIPO - this.inizio) / this.tick;
      while (fatto >= lungo) { this.inizio += lungo * this.tick; fatto -= lungo; }
      this.cursore = this.eventi().findIndex((e) => e.s >= fatto);
      if (this.cursore < 0) this.cursore = this.eventi().length;
    }
  }

  metti_canzone(x) {
    const w = [];
    for (const [c, n] of Object.entries(x.note)) for (let i = 0; i < n.length; i += 4) w.push({ s: n[i], e: n[i] + n[i + 1], p: n[i + 2], v: n[i + 3], c: +c });
    this.canzone = { barra: x.barra, battute: x.battute, eventi: w.sort((a, b) => a.s - b.s), parti: Object.fromEntries(Object.keys(x.note).map((c) => [c, [0, x.programmi[c], x.miscela[c][0], x.miscela[c][1], 0, x.miscela[c][2]]])) };
    this.bpm = x.bpm;
  }

  strumenti(parti) {
    if (!this.uscita) return;
    for (const [c, [, pg, vol, pan, , riv]] of Object.entries(parti)) {
      this.uscita.programma(+c, pg);
      this.uscita.controllo(+c, 7, vol); this.uscita.controllo(+c, 10, pan); this.uscita.controllo(+c, 91, riv);
    }
  }

  lunghezza(s) { return s === "CANZONE" ? this.canzone.battute * this.canzone.barra : this.stile.sezioni[s].battute * this.canzone.barra; }
  eventi() { return this.sez === "CANZONE" ? this.canzone.eventi : this.stile.eventi[this.sez]; }

  parti(sezione, daTick = 0) {
    this.ferma(false);
    this.strumenti(sezione === "CANZONE" ? this.canzone.parti : this.stile.parti);
    this.suona = true;
    this.entra(sezione, this.ora() + 0.12 - daTick * this.tick, daTick);
    this.orologio = setInterval(() => this.avanza(), OGNI);
    this.avanza();
  }

  ferma(avvisa = true) {
    clearInterval(this.orologio);
    this.uscita?.zitto();
    this.taglia(this.ora());                                               // anche le note gia' in viaggio, che partono dopo lo stop
    this.suona = false; this.attesa = null;
    if (avvisa) { this.sez = null; this.quando(); }
  }

  entra(sezione, inizio, daTick = 0) {
    this.sez = sezione; this.inizio = inizio; this.attesa = null;
    const w = this.eventi();
    this.cursore = w.findIndex((e) => e.s >= daTick);
    if (this.cursore < 0) this.cursore = w.length;
    this.accGiro = -1;
    if (this.giro && /^(INT|END)/.test(sezione)) { const [f, t] = this.stile.tonica; this.acc = { f, t }; }
    this.quando();
  }

  /** Pulsante di una sezione: "ARRB", "FIL", "BRK", "INT3", "END1". */
  chiedi(s) {
    if (s.startsWith("ARR")) {
      const nuovo = s[3], prima = this.arr;
      this.arr = nuovo;
      if (!this.suona || this.sez === "CANZONE") return this.suona ? this.parti(s) : this.quando();
      if (this.sez === s) { this.attesa = null; return this.quando(); }
      if (this.sez.startsWith("INT")) return this.quando();               // dopo l'intro si entra comunque nell'Arranger scelto
      // il Fill e' quello dell'Arranger che si lascia
      if (this.autoFill && this.sez.startsWith("ARR") && nuovo !== prima) return this.subito("FIL" + prima);
      this.attesa = s;
      return this.quando();
    }
    if (s === "FIL" || s === "BRK") s += this.arr;
    if (!this.suona || this.sez === "CANZONE") return this.parti(s);
    if (s.startsWith("FIL") || s.startsWith("BRK")) return this.subito(s);
    this.attesa = s;
    this.quando();
  }

  /** Fill e Break: nei primi tre quarti di battuta partono subito, dalla parte che resta; dopo, alla battuta seguente. */
  subito(s) {
    const barra = this.canzone.barra, pos = (this.ora() - this.inizio) / this.tick, nella = ((pos % barra) + barra) % barra;
    if (nella < barra * 0.75 && !this.sez.startsWith("INT")) {
      this.taglia(this.ora());
      this.entra(s, this.ora() - nella * this.tick, nella);
    } else { this.attesa = s; this.quando(); }
  }

  /** Una nota gia' prenotata non si puo' spegnere prima che parta: lo spegnimento arriverebbe a vuoto e resterebbe appesa. */
  spegni(n, t) { this.uscita?.off(n.c, n.q, Math.max(t, n.da + 0.004)); }

  taglia(t) { for (const n of this.vive) this.spegni(n, t); this.vive = []; }

  cambia(acc) {
    if (acc.f === this.acc.f && acc.t === this.acc.t) return;
    this.acc = acc;
    if (this.suona && this.sez !== "CANZONE") this.segui(this.ora());
    this.quando();
  }

  /** Le note che stanno suonando quando arriva l'accordo nuovo. */
  segui(t) {
    const restano = [];
    for (const n of this.vive) {
      if (n.c === 10 || n.c === 9) { restano.push(n); continue; }
      const q = trasponi(n.p, n.c, n.sez, this.acc, this.stile.close, this.riff(n.sez));
      if (q === n.q) { restano.push(n); continue; }
      this.spegni(n, t);
      if ((n.c === 5 || this.stile.retr.has(n.sez + n.c)) && n.fine - t > 0.06) {
        const da = Math.max(t, n.da + 0.005);
        this.uscita.on(n.c, q, n.v, da);
        restano.push({ ...n, q, da });
      }                                                                    // senza Retrigger la parte tace fino alla nota dopo
    }
    this.vive = restano;
  }

  dopo() {
    const s = this.sez;
    if (this.attesa) return this.attesa;
    if (s.startsWith("END")) return null;
    return s.startsWith("ARR") ? s : "ARR" + this.arr;
  }

  avanza() {
    if (!this.suona) return;
    const fin = this.ora() + ANTICIPO, barra = this.canzone.barra;
    for (let giri = 0; giri < 40; giri++) {
      const lungo = this.lunghezza(this.sez);
      let limite = lungo;
      if (this.attesa) {                                                   // il cambio avviene alla prossima battuta
        const pos = (this.ora() - this.inizio) / this.tick;
        limite = Math.min(lungo, Math.max(1, Math.ceil(pos / barra - 0.02)) * barra);
      }
      this.fino(Math.min(fin, this.inizio + limite * this.tick), limite);
      const bordo = this.inizio + limite * this.tick;
      if (fin < bordo) break;
      const s = this.sez === "CANZONE" ? null : this.dopo();
      this.taglia(bordo);
      if (!s) { this.vive = []; clearInterval(this.orologio); setTimeout(() => this.ferma(), Math.max(0, (bordo - this.ora()) * 1000) + 400); this.suona = false; return; }
      this.entra(s, bordo);
    }
    this.vive = this.vive.filter((n) => { if (n.fine <= fin) { this.uscita.off(n.c, n.q, n.fine); return false; } return true; });
  }

  fino(tempo, limite) {
    const w = this.eventi(), fino = Math.min(limite, (tempo - this.inizio) / this.tick), giro = this.giro && this.sez.startsWith("ARR") ? this.stile.giri[this.sez[3]] : null;
    for (;;) {
      const e = w[this.cursore], g = giro?.[this.accGiro + 1];
      if (g && g[0] < fino && (!e || g[0] <= e.s)) {
        this.accGiro++;
        const t = this.inizio + g[0] * this.tick, acc = { f: g[1], t: g[2] };
        if (t > this.ora() - 0.05 && (acc.f !== this.acc.f || acc.t !== this.acc.t)) { this.acc = acc; this.segui(Math.max(t, this.ora())); this.quando(); }
        continue;
      }
      if (!e || e.s >= fino) break;
      this.cursore++;
      const t = this.inizio + e.s * this.tick, fine = this.inizio + e.e * this.tick;
      if (t < this.ora() - 0.05) continue;
      const intera = this.sez === "CANZONE", q = intera || e.c === 10 || e.c === 9 ? e.p : trasponi(e.p, e.c, this.sez, this.acc, this.stile.close, this.riff(this.sez));
      const doppia = this.vive.findIndex((n) => n.c === e.c && n.q === q);
      if (doppia >= 0) { this.uscita.off(e.c, q, t - 0.002); this.vive.splice(doppia, 1); }
      this.uscita.on(e.c, q, e.v, t);
      this.vive.push({ c: e.c, p: e.p, q, v: e.v, da: t, fine, sez: this.sez });
    }
  }

  /** Sezioni che tengono il giro di accordi della canzone: l'Arranger in Riff e il suo Fill. */
  riff(sez) { return /^(ARR|FIL)/.test(sez) && this.stile.scheda.arranger[sez[3]].riff; }

  /** Battuta corrente (da 0) dentro la sezione. */
  battuta() { return this.suona ? Math.max(0, Math.floor((this.ora() - this.inizio) / this.tick / this.canzone.barra)) : 0; }
}

/** Riconosce l'accordo dalle note tenute sulla tastiera; il basso conta solo per le seste. */
export function riconosci(note) {
  const pc = [...new Set(note.map((n) => n % 12))];
  if (pc.length === 1) return { f: pc[0], t: "M" };
  if (pc.length < 3) return null;
  const basso = Math.min(...note) % 12;
  let meglio = null, punti = -1;
  for (const f of pc) for (const [t, w] of Object.entries(TIPI)) {
    if (!w.every((i) => pc.includes((f + i) % 12))) continue;
    // Sol-La-Do-Mi e' La minore settima: la sesta vale solo in posizione fondamentale
    const settima = pc.includes((f + 10) % 12) || pc.includes((f + 11) % 12), sesta = pc.includes((f + 9) % 12);
    const p = 10 + (settima ? 3 : 0) + (f === basso ? (sesta && pc.length > 3 ? 4 : 2) : 0) - (t === "sus" ? 3 : 0);
    if (p > punti) { punti = p; meglio = { f, t }; }
  }
  return meglio;
}

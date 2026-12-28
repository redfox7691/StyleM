// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
import { Suonatore, riconosci } from "./suonatore.js";
import { NOVITA } from "./novita.js";
import { LINGUE, cambiaLingua, colonna, nomeAccordo, note, quale, scrivi, strumento, t as T, traduci } from "./testi.js";

const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const ABCD = ["A", "B", "C", "D"];
const TIPI = ["M", "m", "sus", "dim"], BATTERIE = ["stick", "leggera", "piena", "canzone"];
const el = (tag, attr = {}, ...figli) => {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attr)) k === "class" ? (e.className = v) : k.startsWith("on") ? e.addEventListener(k.slice(2), v) : k.startsWith("aria-") ? v != null && e.setAttribute(k, v) : v === true ? e.setAttribute(k, "") : v !== false && v != null && e.setAttribute(k, v);
  e.append(...figli.filter((x) => x != null));
  return e;
};

// ---------------------------------------------------------------- motore Python
const motore = new Worker(new URL("motore.js", import.meta.url), { type: "module" });
const attese = new Map();
let conto = 0;
motore.onmessage = ({ data }) => {
  const a = attese.get(data.id);
  attese.delete(data.id);
  data.errore ? a[1](Object.assign(new Error(data.errore), { atteso: data.atteso, motore: data.motore })) : a[0](data.esito);
};
motore.onerror = (e) => { for (const a of attese.values()) a[1](new Error(e.message || "worker")); attese.clear(); };
const chiedi = (lavoro, x = {}) => new Promise((si, no) => { attese.set(++conto, [si, no]); motore.postMessage({ id: conto, lavoro, ...x }); });

// ---------------------------------------------------------------- stato
let canzone = null, esito = null, ind = {}, scelto = "A", posa = null, casa = null, nomeFile = "";
let storia = [], futuro = [], tipoAcc = "M";
const copia = (x) => JSON.parse(JSON.stringify(x));
const grande = (s) => s && s[0].toUpperCase() + s.slice(1);

let avvisoT;
function avviso(testo, guaio = false) {
  const a = $("#avviso");
  a.textContent = testo; a.className = guaio ? "guaio" : ""; a.hidden = false;
  clearTimeout(avvisoT); avvisoT = setTimeout(() => (a.hidden = true), guaio ? 9000 : 4000);
}

/** Ogni scelta passa di qui: si puo' annullare e lo stile si ricalcola mentre suona. */
async function scegli(cambia) {
  const prima = copia(richiesta), nuovo = copia(richiesta);
  cambia(nuovo);
  for (const k of Object.keys(nuovo)) if (nuovo[k] && typeof nuovo[k] === "object" && !Object.keys(nuovo[k]).length) delete nuovo[k];
  if (JSON.stringify(prima) === JSON.stringify(nuovo)) return;
  if (await ricalcola(nuovo)) { storia.push(prima); futuro = []; disegnaStoria(); }
}

let ultima = 0, richiesta = ind;                 // l'ultima richiesta puo' essere ancora in calcolo
async function ricalcola(nuovo) {
  const n = ++ultima;
  richiesta = nuovo;
  try {
    const e = await chiedi("aggiorna", { indicazioni: nuovo, lingua: quale() });
    if (n !== ultima) return true;               // nel frattempo e' arrivata un'altra scelta
    ind = nuovo; esito = e;
    sorgente.metti(e);
    disegna();
    return true;
  } catch (err) {
    if (n === ultima) richiesta = ind;
    avviso(T("come_prima", { perche: grande(err.message) }), true);
    disegna();
    return false;
  }
}

function disegnaStoria() { $("#annulla").disabled = !storia.length; $("#rifai").disabled = !futuro.length; }
$("#annulla").onclick = async () => { const p = storia.pop(); futuro.push(copia(ind)); await ricalcola(p); disegnaStoria(); };
$("#rifai").onclick = async () => { const p = futuro.pop(); storia.push(copia(ind)); await ricalcola(p); disegnaStoria(); };
$("#da-zero").onclick = () => scegli((x) => Object.keys(x).forEach((k) => delete x[k]));

// ---------------------------------------------------------------- suono
let ctx, sint, volume, suoniPronti = false;
const sorgente = new Suonatore(() => (ctx ? ctx.currentTime : performance.now() / 1000));
let portaMidi = null;

const browserOut = {
  on: (c, p, v, t) => sint.noteOn(c - 1, p, v, { time: t }),
  off: (c, p, t) => sint.noteOff(c - 1, p, { time: t }),
  programma: (c, n) => sint.programChange(c - 1, n),
  controllo: (c, n, v) => sint.controllerChange(c - 1, n, v),
  zitto: () => sint.stopAll(true),
};
const quandoMidi = (t) => performance.now() + Math.max(0, (t - ctx.currentTime) * 1000);
const midiOut = {
  on: (c, p, v, t) => portaMidi.send([0x90 | (c - 1), p, v], quandoMidi(t)),
  off: (c, p, t) => portaMidi.send([0x80 | (c - 1), p, 64], quandoMidi(t)),
  programma: (c, n) => portaMidi.send([0xc0 | (c - 1), n]),
  controllo: (c, n, v) => portaMidi.send([0xb0 | (c - 1), n, v]),
  zitto: () => { portaMidi.clear?.(); for (let c = 0; c < 16; c++) portaMidi.send([0xb0 | c, 123, 0]); },
};

async function accendi() {
  if (!ctx) { ctx = new AudioContext({ latencyHint: "interactive" }); volume = ctx.createGain(); volume.connect(ctx.destination); livello(); }
  await ctx.resume();
  if (portaMidi) { sorgente.uscita = midiOut; return true; }
  if (!sint) {
    const { WorkletSynthesizer } = await import("./vendor/spessasynth.js");
    await ctx.audioWorklet.addModule(new URL("vendor/spessasynth_processor.min.js", import.meta.url));
    sint = new WorkletSynthesizer(ctx);
    sint.connect(volume);
  }
  if (!suoniPronti) {
    scrivi("#suono", "carico_suoni");
    const b = await prendiSuoni();
    if (!b) { scrivi("#suono", "serve_sf"); avviso(T("serve_sf"), true); return false; }
    await montaSuoni(b);
  }
  sorgente.uscita = browserOut;
  return true;
}
async function montaSuoni({ dati, nome }) {
  scrivi("#suono", "carico_suoni");
  await sint.soundBankManager.addSoundBank(dati, "principale");
  await sint.isReady;
  suoniPronti = true;
  scrivi("#suono", "suoni", { nome });
}
// il SoundFont scelto a mano resta in questo browser
const deposito = () => new Promise((si, no) => { const r = indexedDB.open("m2s", 1); r.onupgradeneeded = () => r.result.createObjectStore("suoni"); r.onsuccess = () => si(r.result); r.onerror = () => no(r.error); });
async function ricorda(x) { try { (await deposito()).transaction("suoni", "readwrite").objectStore("suoni").put(x, "mio"); } catch { /* si sceglie di nuovo la prossima volta */ } }
async function prendiSuoni() {
  try {
    const db = await deposito();
    const x = await new Promise((si) => { const r = db.transaction("suoni").objectStore("suoni").get("mio"); r.onsuccess = () => si(r.result); r.onerror = () => si(null); });
    if (x) return x;
  } catch { /* niente memoria: si prova il server di casa */ }
  if (casa?.suoni) { const r = await fetch("/casa/suoni"); if (r.ok) return { dati: await r.arrayBuffer(), nome: casa.suoni }; }
  const r = await fetch(new URL("vendor/GeneralUserGS.sf3", import.meta.url)).catch(() => null);
  return r?.ok ? { dati: await r.arrayBuffer(), nome: "GeneralUser GS" } : null;
}
$("#scegli-sf").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  const x = { dati: await f.arrayBuffer(), nome: f.name };
  await ricorda({ dati: x.dati.slice(0), nome: x.nome });
  sorgente.ferma();
  if (sint) { try { await montaSuoni(x); } catch { avviso(T("sf_illeggibile", { nome: f.name }), true); } } else scrivi("#suono", "suoni", { nome: f.name });
};
function livello() { if (volume) volume.gain.value = ($("#volume").value / 100) ** 2 * 1.6; }
$("#volume").oninput = livello;
$("#bpm").onchange = (e) => { const v = +e.target.value; if (v >= 40 && v <= 250) cambiaTempo(v); else e.target.value = Math.round(sorgente.bpm); };
function cambiaTempo(v) {
  if (sorgente.suona) { const p = (sorgente.ora() - sorgente.inizio) / sorgente.tick; sorgente.bpm = v; sorgente.inizio = sorgente.ora() - p * sorgente.tick; } else sorgente.bpm = v;
}

async function premi(s) {
  try { if (!(await accendi())) return; } catch (e) { return avviso(T("no_audio", { perche: e.message }), true); }
  sorgente.chiedi(s);
}

// ---------------------------------------------------------------- MIDI
$("#midi").onclick = async () => {
  if (!navigator.requestMIDIAccess) return avviso(T("no_midi"), true);
  try {
    const m = await navigator.requestMIDIAccess();
    const riempi = () => {
      for (const [sel, porte] of [["#uscita", m.outputs], ["#entrata", m.inputs]]) {
        const s = $(sel), v = s.value;
        s.replaceChildren(s.options[0], ...[...porte.values()].map((p) => el("option", { value: p.id }, p.name)));
        s.value = [...s.options].some((o) => o.value === v) ? v : "";
      }
    };
    riempi(); m.onstatechange = riempi;
    $("#uscita").onchange = async (e) => { sorgente.ferma(); portaMidi = m.outputs.get(e.target.value) || null; await accendi(); };
    const tenute = new Set();
    $("#entrata").onchange = (e) => {
      for (const p of m.inputs.values()) p.onmidimessage = null;
      const p = m.inputs.get(e.target.value);
      if (p) p.onmidimessage = ({ data: [st, n, v] }) => {
        const q = st >> 4;
        if (q === 9 && v) tenute.add(n); else if (q === 8 || q === 9) return void tenute.delete(n); else return;
        const a = riconosci([...tenute]);
        if (a) mettiAccordo(a);
      };
    };
    avviso(m.outputs.size + m.inputs.size ? T("midi_ok") : T("midi_vuoto"));
  } catch { avviso(T("midi_negato"), true); }
};

// ---------------------------------------------------------------- disegno
const GIALLO = "#f0d98a", TINTE = { melodia: GIALLO, basso: "#e88a45", accompagnamento: "#7cc4b4", escluso: "#4d7682" };
function disegnaNote(tela, b, n) {
  const dpr = Math.min(2, devicePixelRatio || 1), L = tela.clientWidth || 170, H = 62;
  tela.width = L * dpr; tela.height = H * dpr;
  const g = tela.getContext("2d"), da = b * canzone.barra, a = da + 4 * canzone.barra, x = (t) => ((t - da) / (a - da)) * L;
  g.scale(dpr, dpr);
  g.fillStyle = "#1b4450";
  for (let i = 1; i < n; i++) g.fillRect(x(da + i * canzone.barra), 0, 1, H);
  const ordine = Object.entries(canzone.note).sort(([c], [d]) => (ruolo(c) === "melodia") - (ruolo(d) === "melodia"));
  for (const [c, w] of ordine) {
    const batteria = ruolo(c) === "batteria";
    g.fillStyle = batteria ? "#6f97a1" : TINTE[ruolo(c)];
    for (let i = 0; i < w.length; i += 4) {
      const s = w[i], e = s + w[i + 1];
      if (e <= da || s >= a) continue;
      const x0 = x(Math.max(s, da));
      if (batteria) { const p = w[i + 2]; g.fillRect(x0, p < 37 ? 58 : p < 41 ? 55 : 52, 1.5, 3); }
      else g.fillRect(x0, 49 - ((w[i + 2] - 26) / 70) * 47, Math.max(1.5, x(Math.min(e, a)) - x0 - 0.5), 1.8);
    }
  }
}
const ruolo = (c) => esito?.scheda.tracce[c]?.ruolo;
const nomeTraccia = (c) => (+c === 10 ? T("batteria") : strumento(esito.scheda.tracce[c].programma));
const arrDi = (b, n) => ABCD.filter((a) => { const [x, y] = esito.scheda.arranger[a].battute; return x < b + n && y >= b; });

/** Le sezioni che possono essere lunghe quanto si vuole: si scelgono con un tocco solo, dove finisce l'intro o dove comincia il finale. */
const LUNGHI = { INT3: { nome: "Intro 3", sigla: "I3", dove: "intro", aiuto: "aiuto_int" }, END3: { nome: "Ending 3", sigla: "E3", dove: "finale", aiuto: "aiuto_end" } };
function mira(x) {
  if (LUNGHI[x]) { posa = x; return disegna(); }
  posa = null;
  $(`.pad[data-arr=${x}]`).click();
  disegna();
}
function usa(w) {
  const ultima = w.battuta + w.quante - 1;
  if (posa === "INT3") return scegli((x) => { const da = esito.scheda.intro.battute[0]; x.intro = [da <= ultima ? da : w.battuta, ultima]; });
  if (posa === "END3") return scegli((x) => { x.finale = [w.battuta, Math.max(ultima, esito.scheda.finale.battute[1])]; });
  return scegli((x) => ((x.arranger ??= {})[scelto] = w.battuta));
}
/** Tutti i pezzi una battuta prima o dopo; quelli gia' scelti a mano si spostano insieme. */
function sposta(d) {
  scegli((x) => {
    x.fase = (esito.scheda.fase_griglia + d + 4) % 4;
    for (const a in x.arranger ?? {}) x.arranger[a] = Math.max(0, x.arranger[a] + d);
  });
}
$("#indietro").onclick = () => sposta(-1);
$("#avanti").onclick = () => sposta(1);
$("#tutta").onclick = () => (sorgente.suona && sorgente.sez === "CANZONE" ? sorgente.ferma() : senti(0, true));

const PRIMA = { basso: 0, batteria: 1 };
let ruoliDisegnati = "";
function disegna() {
  const s = esito.scheda, a = s.arranger[scelto], mio = ind.arranger?.[scelto] != null;
  // la tonalita' di Intro 3 ed Ending 3 e' una stima: se non torna, si corregge qui
  const tono = (dove, nome) => el("select", { "aria-label": nome, title: T("tono_cosa"), onchange: (e) => scegli((x) => ((x.tonalita ??= {})[dove] = e.target.value)) },
    ...["M", "m"].flatMap((t) => note().map((_, f) => el("option", { value: nomeAccordo(f, t, "en"), selected: nomeAccordo(f, t) === s[dove].tonalita }, nomeAccordo(f, t)))));
  $("#dati").replaceChildren(...T("dati", { bpm: Math.round(s.bpm), metro: s.metro, intro: "\u0001", finale: "\u0002" }).split(/([\u0001\u0002])/)
    .map((x) => (x === "\u0001" ? tono("intro", "Intro 3") : x === "\u0002" ? tono("finale", "Ending 3") : x)));
  const tratto = posa && s[LUNGHI[posa].dove].battute;                       // Intro 3 o Ending 3: [prima, ultima battuta]
  for (const t of ["#chi", "#chi2"]) { $(t).textContent = posa ? LUNGHI[posa].nome : scelto; $(t).className = "targa " + (posa ? "lungo" : scelto); }
  $("#bersagli").replaceChildren(...ABCD.map((x) => [x, x]).concat(Object.entries(LUNGHI).map(([x, l]) => [x, l.nome]))
    .map(([x, n]) => el("button", { "aria-pressed": x === (posa || scelto), onclick: () => mira(x) }, n)));
  $("#aiuto-nastro").textContent = T(posa ? LUNGHI[posa].aiuto : "aiuto_nastro");

  // nastro
  const firma = quale() + s.fase_griglia + Object.values(s.tracce).map((t) => t.ruolo).join();
  if (!$("#pezzi").children.length || firma !== ruoliDisegnati) {
    $("#pezzi").replaceChildren(...esito.righe.map((w, i) => {
      const tela = el("canvas", { "aria-hidden": "true" });
      const p = el("div", { class: "pezzo", "data-b": w.battuta },
        el("button", { class: "usa", onclick: () => usa(w) },
          tela, el("span", { class: "capo" }, el("b", {}, w.ora), el("span", { class: "adatta" })),
          el("div", { class: "giro" }), el("div", { class: "parole" })),
        el("div", { class: "bandiere" }),
        el("button", { class: "senti", "aria-label": T("ascolta_da", { ora: w.ora }), title: T("ascolta_qui"), onclick: () => senti(w.battuta) }));
      p.querySelector(".senti").innerHTML = '<svg viewBox="0 0 10 10"><path d="M1 0l9 5-9 5z"/></svg>';
      return p;
    }));
    esito.righe.forEach((w, i) => disegnaNote($("#pezzi").children[i].querySelector("canvas"), w.battuta, w.quante));
    ruoliDisegnati = firma;
  }
  esito.righe.forEach((w, i) => {
    const p = $("#pezzi").children[i], chi = arrDi(w.battuta, w.quante), dentro = (z) => z[0] < w.battuta + w.quante && z[1] >= w.battuta, qui = posa ? dentro(tratto) : chi.includes(scelto);
    p.className = "pezzo" + (w.adatta ? "" : " monco") + (posa ? (qui ? " preso lungo" : "") : chi.length ? " preso " + (qui ? scelto : chi[0]) : "");
    p.querySelector(".bandiere").replaceChildren(...chi.map((x) => el("span", { class: x }, x)), ...Object.values(LUNGHI).filter((l) => dentro(s[l.dove].battute)).map((l) => el("span", { class: "lungo" }, l.sigla)));
    p.querySelector(".giro").textContent = w.accordi.join("  ");
    p.querySelector(".parole").textContent = w.stop ? `${w.testo} (stop)` : w.testo;
    const ad = p.querySelector(".adatta");
    ad.title = w.adatta ? T("si_presta", { n: w.adatta }) : T("manca_base");
    ad.replaceChildren(...[1, 2, 3, 4, 5].map((n) => el("i", { class: n <= w.adatta ? "si" : "" })));
    const usa = p.querySelector(".usa");
    usa.setAttribute("aria-pressed", qui);
    usa.setAttribute("aria-label", T("usa_per", { a: posa ? LUNGHI[posa].nome : scelto, ora: w.ora, n: w.adatta }));
  });

  // come suona la sezione scelta
  const barra = (voci, ora, fai) => el("div", { class: "barra" }, ...voci.map(([v, n]) => el("button", { "aria-pressed": v === ora, onclick: () => fai(v) }, n)));
  const voce = (n, ...x) => el("div", { class: "voce" }, el("span", {}, n), ...x);
  const metti = (dove, v) => scegli((x) => ((x[dove] ??= {})[scelto] = v));
  const fill = el("select", { "aria-label": "Fill", onchange: (e) => metti("fill_scelti", +e.target.value) },
    ...[...new Set([...s.fill_buoni, a.fill])].sort((p, q) => p - q).map((b) => el("option", { value: b, selected: b === a.fill }, T("quello_a", { ora: canzone.ore[b] }))));
  const [da, al] = a.battute, tutte = ["arranger", "riff", "battute", "batteria", "mezzo_fill", "fill_scelti", "tracce"];
  if (posa) {
    const { dove } = LUNGHI[posa], [x0, x1] = tratto, muovi = (i, d) => scegli((x) => { x[dove] = [...tratto]; x[dove][i] += d; });
    const passo = (n, i, meno, piu) => voce(n, el("div", { class: "barra passo" },
      el("button", { disabled: !meno, "aria-label": T("prima"), title: T("prima"), onclick: () => muovi(i, -1) }, "\u2039"), el("output", {}, String(tratto[i])),
      el("button", { disabled: !piu, "aria-label": T("dopo"), title: T("dopo"), onclick: () => muovi(i, 1) }, "\u203a")));
    $("#regola-corpo").replaceChildren(...[
      el("p", {}, T("prende_da", { ora: canzone.ore[x0], da: x0, al: x1 }), el("span", { class: "mio" }, T(ind[dove] ? "scelto_tu" : "automatico"))),
      passo(T("da_battuta"), 0, x0 > 0, x0 < x1), passo(T("a_battuta"), 1, x1 > x0, x1 < canzone.battute - 1),
      el("p", {}, T("lunga", { n: x1 - x0 + 1 })),
      voce(T("tonalita"), tono(dove, T("tonalita"))),
      ind[dove] || ind.tonalita?.[dove] ? el("div", {}, el("button", { onclick: () => scegli((x) => { delete x[dove]; if (x.tonalita) delete x.tonalita[dove]; }) }, T("rimetti", { a: LUNGHI[posa].nome }))) : null].filter(Boolean));
  } else $("#regola-corpo").replaceChildren(...[
    el("p", {}, T("prende_da", { ora: canzone.ore[da], da, al }), el("span", { class: "mio" }, T(mio ? "scelto_tu" : "automatico"))),
    voce(T("accordi"), barra([[false, T("dai_tasti")], [true, T("riff")]], a.riff, (v) => metti("riff", v))),
    a.riff ? el("p", {}, T("riff_cosa", { a: a.tonalita })) : null,
    ABCD.some((x) => s.arranger[x].riff !== a.riff) ? el("div", {}, el("button", { onclick: () => scegli((x) => (x.riff = Object.fromEntries(ABCD.map((y) => [y, a.riff])))) }, T("riff_tutti"))) : null,
    voce(T("batteria"), barra(BATTERIE.map((x) => [x, T(x)]), a.batteria, (v) => metti("batteria", v))),
    voce(T("lunghezza"), barra([4, 8].map((n) => [n, T("n_battute", { n })]), a.lunghezza, (v) => metti("battute", v))),
    voce("Fill", fill),
    a.lunghezza === 8 ? el("label", { class: "spunta" }, el("input", { type: "checkbox", ...(a.mezzo_fill ? { checked: true } : {}), onchange: (e) => metti("mezzo_fill", e.target.checked) }), T("mezzo_fill")) : null,
    el("label", { class: "spunta", title: T("per_tutti") }, el("input", { type: "checkbox", ...(esito.close ? { checked: true } : {}), onchange: (e) => scegli((x) => (x.close = e.target.checked)) }), T("close")),
    tutte.some((k) => ind[k]?.[scelto] != null) ? el("div", {}, el("button", { onclick: () => scegli((x) => tutte.forEach((k) => x[k] && delete x[k][scelto])) }, T("rimetti", { a: scelto }))) : null].filter(Boolean));

  // tracce
  const righe = Object.entries(s.tracce), dentro = righe.filter(([, t]) => t.ketron).sort(([, p], [, q]) => (PRIMA[p.ruolo] ?? 9) - (PRIMA[q.ruolo] ?? 9)), fuori = righe.filter(([, t]) => !t.ketron);
  const cambiaRuolo = (c, v) => scegli((x) => {
    x.ruoli ??= {};
    if (v === "basso" || v === "melodia") for (const [d, t] of righe) if (t.ruolo === v && d !== c) x.ruoli[d] = "escluso";
    x.ruoli[c] = v;
  });
  const comune = righe.every(([, t]) => t.nome === righe[0][1].nome) ? righe[0][1].nome : "";
  const menu = (c, t) => (+c === 10 ? T("r_batteria") : el("select", { "aria-label": T("ruolo_di", { nome: nomeTraccia(c) }), onchange: (e) => cambiaRuolo(c, e.target.value) },
    ...["accompagnamento", "basso", "melodia", "escluso"].map((v) => el("option", { value: v, selected: v === t.ruolo }, T("r_" + v)))));
  const chi = (c, t) => el("td", {}, nomeTraccia(c), el("small", {}, T("canale", { c }) + (t.nome && t.nome !== comune ? ", " + t.nome : "")));
  $("#tracce tbody").replaceChildren(...dentro.map(([c, t]) => {
    const acc = t.ruolo === "accompagnamento";
    const retr = ABCD.some((x) => s.retrigger[x].includes(+c));
    return el("tr", {}, chi(c, t), el("td", {}, menu(c, t)),
      ...ABCD.map((x) => el("td", { class: "c " + x }, el("input", {
        type: "checkbox", class: "casella", "aria-label": T("traccia_in", { nome: nomeTraccia(c), a: x }), disabled: !acc,
        ...(!acc || s.arranger[x].canali.includes(+c) ? { checked: true } : {}),
        onchange: (e) => scegli((y) => {
          const w = new Set(s.arranger[x].canali.filter((d) => ruolo(d) === "accompagnamento"));
          e.target.checked ? w.add(+c) : w.delete(+c);
          (y.tracce ??= {})[x] = [...w];
        }) }))),
      el("td", { class: "c" }, acc ? el("input", { type: "checkbox", class: "casella", "aria-label": T("retrigger_per", { nome: nomeTraccia(c) }), ...(retr ? { checked: true } : {}), onchange: (e) => scegli((y) => ((y.retrigger ??= {})[c] = e.target.checked)) }) : ""));
  }));
  $("#quante-fuori").textContent = fuori.length;
  $("#fuori tbody").replaceChildren(...fuori.map(([c, t]) => el("tr", {}, chi(c, t), el("td", {}, menu(c, t)), el("td", {}, t.ruolo === "accompagnamento" ? T("oltre_cinque") : grande(t.perche)))));

  $("#real-chord").textContent = s.real_chord_vicini.length ? T("real_chord", { bpm: Math.round(s.bpm), nomi: s.real_chord_vicini.slice(0, 10).join(", ") }) : "";
  $("#accordi-canzone").replaceChildren(el("span", {}, T("nella_canzone")), ...esito.accordi.map(([f, t]) => el("button", { "data-acc": f + t, onclick: () => mettiAccordo({ f, t }) }, nomeAccordo(f, t))));
  disegnaStoria();
  segna();
}

/** Quello che cambia mentre si suona: pulsanti accesi, accordo, posizione. */
function segna() {
  const s = sorgente.sez, at = sorgente.attesa;
  scelto === sorgente.arr || (scelto = sorgente.arr);
  for (const p of $$(".pad[data-arr]")) {
    const k = "ARR" + p.dataset.arr;
    p.classList.toggle("scelto", p.dataset.arr === scelto); p.classList.toggle("ora", s === k);
    p.classList.toggle("attesa", at === k || (s !== k && p.dataset.arr === sorgente.arr && !!s && /^(FIL|INT|BRK)/.test(s)));
  }
  for (const p of $$(".pad[data-sez]")) { const k = p.dataset.sez; p.classList.toggle("ora", !!s && s.startsWith(k)); p.classList.toggle("attesa", !!at && at.startsWith(k)); }
  $("#play").textContent = T(s ? "ferma" : "suona");
  $("#tutta").textContent = T(s && sorgente.sez === "CANZONE" ? "ferma_canzone" : "ascolta_canzone");
  const { f, t } = sorgente.acc;
  $("#accordo").textContent = nomeAccordo(f, t);
  for (const b of $$("#fondamentali button")) b.setAttribute("aria-pressed", +b.dataset.f === f);
  for (const b of $$("#tipi button")) b.setAttribute("aria-checked", b.dataset.tipo === t);
  for (const b of $$("#accordi-canzone button")) b.setAttribute("aria-pressed", b.dataset.acc === f + t);
  if (!s) { $("#posizione").textContent = T("fermo"); for (const p of $$(".pezzo.suona")) p.classList.remove("suona"); }
}
sorgente.quando = () => { const prima = scelto; segna(); if (esito && prima !== scelto) disegna(); };

const NOMI_SEZ = { ARR: "Arranger ", FIL: "Fill ", BRK: "Break ", INT: "Intro ", END: "Ending " };
setInterval(() => {
  if (!sorgente.suona || !esito) return;
  const s = sorgente.sez, b = sorgente.battuta();
  if (s === "CANZONE") {
    $("#posizione").textContent = T("pos_canzone", { ora: canzone.ore[Math.min(b, canzone.battute - 1)] });
    esito.righe.forEach((w, i) => $("#pezzi").children[i].classList.toggle("suona", b >= w.battuta && b < w.battuta + w.quante));
  } else {
    $("#posizione").textContent = T("posizione", { sezione: NOMI_SEZ[s.slice(0, 3)] + s.slice(3), n: b + 1, quante: esito.sezioni[s].battute });
    for (const p of $$(".pezzo.suona")) p.classList.remove("suona");
  }
}, 90);

async function senti(b, tutta = false) {
  try { if (!(await accendi())) return; } catch (e) { return avviso(T("no_audio", { perche: e.message }), true); }
  if (!tutta && sorgente.suona && sorgente.sez === "CANZONE") { const ora = sorgente.battuta(); if (ora >= b && ora < b + 4) return sorgente.ferma(); }
  sorgente.parti("CANZONE", b * canzone.barra);
}

// ---------------------------------------------------------------- comandi
for (const p of $$(".pad[data-arr]")) p.onclick = () => { const a = p.dataset.arr; if (posa) { posa = null; if (sorgente.suona) disegna(); } if (!sorgente.suona) { sorgente.arr = scelto = a; disegna(); } else sorgente.chiedi("ARR" + a); };
for (const p of $$(".pad[data-sez]")) p.onclick = () => premi(p.dataset.sez);
$("#play").onclick = () => (sorgente.suona ? sorgente.ferma() : premi1());
async function premi1() { try { if (await accendi()) sorgente.parti("ARR" + scelto); } catch (e) { avviso(T("no_audio", { perche: e.message }), true); } }
$("#giro").onchange = (e) => { sorgente.giro = e.target.checked; };
$("#auto-fill").onchange = (e) => { sorgente.autoFill = e.target.checked; };
function mettiAccordo(a) { tipoAcc = a.t; sorgente.giro = $("#giro").checked = false; sorgente.cambia(a); segna(); }
function disegnaTasti() {
  $("#fondamentali").replaceChildren(...note().map((n, f) => el("button", { "data-f": f, onclick: () => mettiAccordo({ f, t: tipoAcc }) }, n)));
  $("#tipi").replaceChildren(...TIPI.map((t) => el("button", { role: "radio", "data-tipo": t, onclick: () => mettiAccordo({ f: sorgente.acc.f, t }) }, T(t))));
  for (const m of $$(".lingua select")) m.value = quale();
  document.title = canzone ? `${nomeFile}, StyleM` : T("titolo_pagina");
  disegnaVersione();
}
/** La versione sta in testi.py: si legge anche se il motore non parte, e finisce gia' scritta nella segnalazione. */
let versione = "";
function disegnaVersione() {
  $("#versione").textContent = `StyleM ${versione}`;
  $("#segnala").href = "https://github.com/redfox7691/StyleM/issues/new?body=" + encodeURIComponent(`\n\n---\nStyleM ${versione}, ${quale()}\n${navigator.userAgent}`);
  const giorno = new Intl.DateTimeFormat(quale(), { dateStyle: "long", timeZone: "UTC" });
  $("#novita dl").replaceChildren(...NOVITA.flatMap(([v, g, cose]) => [
    el("dt", {}, el("b", {}, v), " ", el("time", { datetime: g }, giorno.format(new Date(g)))),
    el("dd", {}, ...cose.map((c) => el("p", {}, colonna(c)))),
  ]));
}
/**
 * Contatore delle visite, solo sulla pagina pubblica: chi usa web.py non contatta nessuno.
 * Percorso e titolo sono fissi: il titolo vero contiene il nome della canzone e non deve uscire dal computer.
 */
const PUBBLICA = "https://redfox7691.github.io/StyleM/";
let da = document.referrer.startsWith(location.origin) ? "" : document.referrer;
try { da = decodeURIComponent(location.hash.match(/^#da=(https?%3A.*)/)?.[1] ?? "") || da; } catch { /* link rovinato: la provenienza non conta */ }
if (location.hash.startsWith("#da=")) history.replaceState(null, "", location.pathname);
if (location.hostname === "redfox7691.github.io") {
  window.goatcounter = { path: "/StyleM/web/", title: "StyleM", referrer: da };
  document.head.append(el("script", { src: "https://gc.zgo.at/count.v5.js", crossorigin: "anonymous", integrity: "sha384-atnOLvQb9t+jTSipvd75X2yginT4PjVbqDdlJAmxMm+wYElFmeR6EmLP5bYeoRVQ", "data-goatcounter": "https://redfox7691.goatcounter.com/count" }));
  $("#visite").hidden = false;
}
/** Solo sul telefono (lo decide lo stile): condivide il link; dove non si puo' lo copia, e se neppure quello prepara una email. */
$("#manda").onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: "StyleM", url: PUBBLICA });
    else { await navigator.clipboard.writeText(PUBBLICA); avviso(T("copiato")); }
  } catch (e) { if (e.name !== "AbortError") location.href = `mailto:?subject=StyleM&body=${encodeURIComponent(PUBBLICA)}`; }
};
/** Un link a .../web/#novita apre la storia: comodo da mettere in un messaggio. */
function apriNovita() { if (location.hash === "#novita") { $("#novita").open = true; $("#novita").scrollIntoView(); } }
addEventListener("hashchange", apriNovita);
fetch(new URL("../testi.py", import.meta.url), { cache: "no-cache" }).then((r) => r.text()).then((s) => { versione = s.match(/^VERSIONE = "([^"]+)"/m)?.[1] ?? ""; disegnaVersione(); return rinfresca(); }).catch(() => { });
/** GitHub fa conservare i file per 10 minuti: se la pagina in memoria e' piu' vecchia del motore la si riprende, una volta sola e mai a canzone aperta. */
async function rinfresca() {
  if (!versione || versione === NOVITA[0][0] || canzone || sessionStorage.getItem("stylem-rinfresco") === versione) return;
  sessionStorage.setItem("stylem-rinfresco", versione);
  await Promise.all(["./", "app.js", "testi.js", "novita.js", "suonatore.js", "motore.js", "ponte.py", "stile.css"].map((f) => fetch(new URL(f, import.meta.url), { cache: "reload" })));
  if (!canzone) location.reload();
}
/** Cambia lingua senza fermare la musica: il motore ridice gli stessi risultati nella lingua nuova. */
async function parla(l) {
  if (l === quale()) return;
  cambiaLingua(l);
  disegnaTasti();
  segna();
  if (esito) await ricalcola(richiesta);
}
for (const m of $$(".lingua select")) {
  m.append(...Object.entries(LINGUE).map(([l, n]) => el("option", { value: l, lang: l }, n)));
  m.onchange = () => parla(m.value);
}
traduci(); scrivi("#stato-motore", "preparo"); disegnaTasti(); apriNovita();
addEventListener("keydown", (e) => {
  if ($("#lavoro").hidden || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(e.target.tagName) && e.target.type !== "checkbox") return;
  if (e.key === " " && !/^(BUTTON|SUMMARY)$/.test(e.target.tagName) && e.target.type !== "checkbox") { e.preventDefault(); $("#play").click(); }
  const n = "1234".indexOf(e.key);
  if (n >= 0) $(`.pad[data-arr=${ABCD[n]}]`).click();
  if (e.key === "f") premi("FIL");
  if (e.key === "b") premi("BRK");
});

// ---------------------------------------------------------------- aprire e salvare
async function apri(dati, nome) {
  nomeFile = nome.replace(/\.[^.]+$/, "");
  scrivi("#stato-motore", "leggo", { nome });
  try {
    canzone = await chiedi("apri", { dati: new Uint8Array(dati), titolo: nomeFile, lingua: quale() });
    let salvate = {};
    if (casa) { const r = await fetch("/casa/scheda/" + encodeURIComponent(canzone.titolo)); if (r.ok) salvate = (await r.json()).indicazioni || {}; }
    esito = null; ind = {}; storia = []; futuro = []; scelto = sorgente.arr = "A"; posa = null; ruoliDisegnati = "";
    $("#pezzi").replaceChildren();
    sorgente.metti_canzone(canzone);
    $("#titolo").textContent = nomeFile.replace(/_/g, " ");
    document.title = `${nomeFile}, StyleM`;
    $("#bpm").value = Math.round(canzone.bpm);
    const e = await chiedi("aggiorna", { indicazioni: salvate, lingua: quale() });
    ind = richiesta = salvate; esito = e; sorgente.metti(e);
    const [f, t] = e.tonica;                      // con la tonica le Intro suonano nella tonalita' della canzone
    sorgente.acc = { f, t }; tipoAcc = t;
    $("#inizio").hidden = true; $("#lavoro").hidden = false;
    disegna(); scrollTo(0, 0);
    if (Object.keys(salvate).length) avviso(T("riprese"));
  } catch (e) {
    $("#inizio").hidden = false; $("#lavoro").hidden = true;
    e.motore ? scrivi("#stato-motore", "motore_fermo", { perche: e.message }) : scrivi("#stato-motore", "non_uso", { nome, perche: e.message });
  }
}
$("#scegli-midi").onchange = async (e) => { const f = e.target.files[0]; if (f) apri(await f.arrayBuffer(), f.name); e.target.value = ""; };
$("#altra").onclick = () => { sorgente.ferma(); $("#lavoro").hidden = true; $("#inizio").hidden = false; scrivi("#stato-motore", "pronto"); };
addEventListener("dragover", (e) => { e.preventDefault(); $("#deposito").classList.add("sopra"); });
addEventListener("dragleave", () => $("#deposito").classList.remove("sopra"));
addEventListener("drop", async (e) => { e.preventDefault(); $("#deposito").classList.remove("sopra"); const f = e.dataTransfer.files[0]; if (f) { sorgente.ferma(); apri(await f.arrayBuffer(), f.name); } });

$("#scarica").onclick = async () => {
  const { kst } = await chiedi("file");
  const a = el("a", { href: URL.createObjectURL(new Blob([kst])), download: `90#%${canzone.titolo}-auto.KST` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
$("#salva").onclick = async () => {
  try {
    const x = await chiedi("file"), t = canzone.titolo;
    for (const [n, d] of [[`90#%${t}-auto.KST`, x.kst], [`${t}.json`, x.scheda], [`${t}-mappa.txt`, x.mappa]]) {
      const r = await fetch("/casa/salva/" + encodeURIComponent(n), { method: "POST", headers: { "X-M2S": "1" }, body: d });
      if (!r.ok) throw new Error(r.status);
    }
    avviso(T("salvato", { nome: `90#%${t}-auto.KST` }));
  } catch (e) { avviso(T("non_salvo", { perche: e.message }), true); }
};

(async () => {
  try { const r = await fetch("/casa/basi"); if (r.ok && r.headers.get("Content-Type")?.includes("json")) casa = await r.json(); } catch { /* pagina pubblicata senza server di casa */ }
  if (casa) {
    $("#salva").hidden = false; $("#scarica").classList.remove("forte");
    if (casa.basi.length) {
      $("#basi").hidden = false;
      $("#basi ul").append(...casa.basi.map((n) => el("li", {}, el("button", { onclick: async () => apri(await (await fetch("/casa/base/" + encodeURIComponent(n))).arrayBuffer(), n) }, n.replace(/\.[^.]+$/, "").replace(/_/g, " ")))));
    }
  } else $("#scarica").classList.add("forte");
  try { await chiedi("pronto"); if (!$("#inizio").hidden && !canzone) scrivi("#stato-motore", "pronto"); }
  catch (e) { scrivi("#stato-motore", "motore_fermo", { perche: e.message }); }
})();
globalThis.m2s = { sorgente, stato: () => ({ ind, esito, canzone }), uscitaAudio: () => volume }; // per le prove dalla console

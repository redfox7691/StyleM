// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
// Tutti i testi della pagina: [italiano, inglese]. Per una lingua nuova basta un'altra colonna (e una in ../testi.py).
// {} e' il posto dell'elemento gia' presente nella pagina, {nome} quello di un valore.
export const LINGUE = { it: "Italiano", en: "English" };
const QUALE = Object.keys(LINGUE);

const NOTE = {
  it: ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"],
  en: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"],
};
const SIGLE = { it: { M: "", m: "m", sus: "4", dim: " dim" }, en: { M: "", m: "m", sus: "sus4", dim: "dim" } };
const GM = {
  it: "Piano,Piano brillante,Piano elettrico a coda,Honky-tonk,Piano elettrico,Piano elettrico FM,Clavicembalo,Clavinet,Celesta,Glockenspiel,Carillon,Vibrafono,Marimba,Xilofono,Campane,Dulcimer,Organo drawbar,Organo percussivo,Organo rock,Organo da chiesa,Armonium,Fisarmonica,Armonica,Bandoneon,Chitarra classica,Chitarra acustica,Chitarra jazz,Chitarra pulita,Chitarra stoppata,Chitarra overdrive,Chitarra distorta,Armonici di chitarra,Contrabbasso,Basso con dita,Basso con plettro,Basso fretless,Basso slap 1,Basso slap 2,Basso synth 1,Basso synth 2,Violino,Viola,Violoncello,Contrabbasso ad arco,Archi tremolo,Archi pizzicato,Arpa,Timpani,Archi,Archi lenti,Archi synth 1,Archi synth 2,Coro aah,Voci ooh,Voce synth,Colpo d'orchestra,Tromba,Trombone,Tuba,Tromba con sordina,Corno,Ottoni,Ottoni synth 1,Ottoni synth 2,Sax soprano,Sax alto,Sax tenore,Sax baritono,Oboe,Corno inglese,Fagotto,Clarinetto,Ottavino,Flauto,Flauto dolce,Flauto di Pan,Bottiglia,Shakuhachi,Fischio,Ocarina,Lead quadra,Lead dente di sega,Lead calliope,Lead chiff,Lead charang,Lead voce,Lead quinte,Lead basso,Pad new age,Pad caldo,Pad polysynth,Pad coro,Pad archetto,Pad metallico,Pad halo,Pad sweep,Effetto pioggia,Effetto colonna sonora,Effetto cristallo,Effetto atmosfera,Effetto brillante,Effetto goblin,Effetto eco,Effetto sci-fi,Sitar,Banjo,Shamisen,Koto,Kalimba,Cornamusa,Fiddle,Shanai,Campanella,Agogo,Steel drum,Woodblock,Taiko,Tom melodico,Tamburo synth,Piatto rovesciato,Rumore di tasti,Respiro,Mare,Uccellini,Telefono,Elicottero,Applausi,Sparo".split(","),
  en: "Piano,Bright piano,Electric grand,Honky-tonk,Electric piano,FM electric piano,Harpsichord,Clavinet,Celesta,Glockenspiel,Music box,Vibraphone,Marimba,Xylophone,Tubular bells,Dulcimer,Drawbar organ,Percussive organ,Rock organ,Church organ,Reed organ,Accordion,Harmonica,Bandoneon,Nylon guitar,Steel guitar,Jazz guitar,Clean guitar,Muted guitar,Overdriven guitar,Distortion guitar,Guitar harmonics,Acoustic bass,Fingered bass,Picked bass,Fretless bass,Slap bass 1,Slap bass 2,Synth bass 1,Synth bass 2,Violin,Viola,Cello,Contrabass,Tremolo strings,Pizzicato strings,Harp,Timpani,Strings,Slow strings,Synth strings 1,Synth strings 2,Choir aahs,Voice oohs,Synth voice,Orchestra hit,Trumpet,Trombone,Tuba,Muted trumpet,French horn,Brass section,Synth brass 1,Synth brass 2,Soprano sax,Alto sax,Tenor sax,Baritone sax,Oboe,English horn,Bassoon,Clarinet,Piccolo,Flute,Recorder,Pan flute,Blown bottle,Shakuhachi,Whistle,Ocarina,Square lead,Sawtooth lead,Calliope lead,Chiff lead,Charang lead,Voice lead,Fifths lead,Bass lead,New age pad,Warm pad,Polysynth pad,Choir pad,Bowed pad,Metallic pad,Halo pad,Sweep pad,Rain FX,Soundtrack FX,Crystal FX,Atmosphere FX,Brightness FX,Goblins FX,Echoes FX,Sci-fi FX,Sitar,Banjo,Shamisen,Koto,Kalimba,Bagpipe,Fiddle,Shanai,Tinkle bell,Agogo,Steel drums,Woodblock,Taiko,Melodic tom,Synth drum,Reverse cymbal,Fret noise,Breath noise,Seashore,Bird tweet,Telephone,Helicopter,Applause,Gunshot".split(","),
};

const TESTI = {
  // apertura
  titolo_pagina: ["StyleM: da MIDI a stile Ketron", "StyleM: from MIDI to Ketron style"],
  che_canzone: ["Che canzone diventa uno stile?", "Which song becomes a style?"],
  preparo: ["Preparo il motore: la prima volta scarica circa 13 MB.", "Getting the engine ready: the first time it downloads about 13 MB."],
  pronto: ["Il motore è pronto.", "The engine is ready."],
  motore_fermo: ["Il motore non è partito ({perche}). Se hai aggiornato StyleM, chiudi e rilancia web.py; la prima volta serve anche Internet. Poi ricarica la pagina.", "The engine did not start ({perche}). If you have updated StyleM, close web.py and start it again; the first time you also need an internet connection. Then reload the page."],
  trascina: ["Trascina qui un file MIDI, oppure", "Drop a MIDI file here, or"],
  scegli_file: ["Scegli il file", "Choose a file"],
  tue_basi: ["Le tue basi", "Your MIDI files"],
  leggo: ["Leggo {nome}…", "Reading {nome}…"],
  non_uso: ["Non riesco a usare {nome}: {perche}.", "Cannot use {nome}: {perche}."],
  lingua: ["Lingua", "Language"],
  // testata
  annulla: ["Annulla", "Undo"],
  rifai: ["Rifai", "Redo"],
  da_zero: ["Riparti da zero", "Start over"],
  altra: ["Cambia canzone", "Change song"],
  scarica: ["Scarica lo stile", "Download the style"],
  salva: ["Salva in stili", "Save to stili"],
  dati: ["{bpm} bpm, {metro}. Intro in {intro}, finale in {finale}.", "{bpm} bpm, {metro}. Intro in {intro}, ending in {finale}."],
  // nastro
  da_dove: ["Da dove prendo {}", "Where {} comes from"],
  aiuto_nastro: ["Tocca un pezzo di 4 battute per usarlo. Il triangolo lo fa sentire com'è nella canzone.", "Tap a 4-bar section to use it. The triangle plays it as it is in the song."],
  ascolta_da: ["Ascolta la canzone da {ora}", "Listen to the song from {ora}"],
  ascolta_qui: ["Ascolta la canzone da qui", "Listen to the song from here"],
  si_presta: ["Si presta {n} su 5", "Fit: {n} out of 5"],
  manca_base: ["Qui manca la batteria o il basso: li prendo dal pezzo più vicino", "No drums or no bass here: they are taken from the nearest section"],
  usa_per: ["Usa per {a} il pezzo da {ora}, si presta {n} su 5", "Use the section at {ora} for {a}, fit {n} out of 5"],
  // pannello
  fermo: ["Fermo", "Stopped"],
  suona: ["Suona", "Play"],
  ferma: ["Ferma", "Stop"],
  posizione: ["{sezione}, {n} di {quante}", "{sezione}, {n} of {quante}"],
  pos_canzone: ["Canzone, {ora}", "Song, {ora}"],
  accordo: ["Accordo {}", "Chord {}"],
  segui_giro: ["{} Segui il giro della canzone", "{} Follow the song's chords"],
  auto_fill: ["{} Fill quando cambio Arranger", "{} Fill when changing Arranger"],
  tipo_accordo: ["Tipo di accordo", "Chord type"],
  M: ["maggiore", "major"], m: ["minore", "minor"], sus: ["quarta", "sus4"], dim: ["diminuito", "diminished"],
  nella_canzone: ["Nella canzone:", "In the song:"],
  // come suona
  come_suona: ["Come suona {}", "How {} plays"],
  prende_da: ["Prende da {ora}, battute {da}-{al}. ", "Taken from {ora}, bars {da}-{al}. "],
  scelto_tu: ["L'hai scelto tu.", "Your choice."],
  automatico: ["Scelta automatica.", "Automatic choice."],
  batteria: ["Batteria", "Drums"],
  stick: ["Stick", "Side stick"], leggera: ["Leggera", "Light"], piena: ["Piena", "Full"], canzone: ["Della canzone", "From the song"],
  lunghezza: ["Lunghezza", "Length"],
  n_battute: ["{n} battute", "{n} bars"],
  quello_a: ["quello a {ora}", "the one at {ora}"],
  mezzo_fill: ["Piccolo stacco alla quarta battuta", "Small break at bar four"],
  per_tutti: ["Vale per tutti gli Arranger", "Applies to all Arrangers"],
  close: ["Accordi alle note più vicine (Close), in A, B, C e D", "Chords to the nearest notes (Close), in A, B, C and D"],
  rimetti: ["Rimetti {a} in automatico", "Set {a} back to automatic"],
  // tracce
  chi_suona: ["Chi suona e dove", "Who plays, and where"],
  traccia: ["Traccia", "Track"],
  ruolo: ["Ruolo", "Role"],
  ruolo_di: ["Ruolo di {nome}", "Role of {nome}"],
  r_accompagnamento: ["accompagnamento", "accompaniment"], r_basso: ["basso", "bass"], r_melodia: ["melodia", "melody"], r_escluso: ["lasciata fuori", "left out"], r_batteria: ["batteria", "drums"],
  canale: ["canale {c}", "channel {c}"],
  traccia_in: ["{nome} in {a}", "{nome} in {a}"],
  retrigger_per: ["Retrigger per {nome}", "Retrigger for {nome}"],
  retrigger_cosa: ["Al cambio di accordo la nota lunga riparte sul nuovo accordo", "When the chord changes, a held note restarts on the new chord"],
  fuori: ["Tracce lasciate fuori ({})", "Tracks left out ({})"],
  oltre_cinque: ["Oltre le cinque parti disponibili", "Beyond the five available parts"],
  real_chord: ["Sull'EVM puoi aggiungere un Real Chord vicino a {bpm} bpm: {nomi}.", "On the EVM you can add a Real Chord close to {bpm} bpm: {nomi}."],
  // suono e MIDI
  suono_midi: ["Suono e MIDI", "Sound and MIDI"],
  suona_su: ["Suona su {}", "Play on {}"],
  questo_computer: ["questo computer", "this computer"],
  accordi_da: ["Accordi da {}", "Chords from {}"],
  i_pulsanti: ["i pulsanti qui sopra", "the buttons above"],
  collega: ["Collega il MIDI", "Connect MIDI"],
  cambia_sf: ["Cambia SoundFont", "Change SoundFont"],
  volume: ["Volume {}", "Volume {}"],
  tempo: ["Tempo {}", "Tempo {}"],
  ascolto: ["L'ascolto serve a scegliere: gli accordi li calcola questa pagina e possono differire da quelli dell'EVM.", "Playback is here to help you choose: this page works out the chords, and the EVM may voice them differently."],
  serve_sf: ["Per ascoltare serve un SoundFont (.sf2 o .sf3): sceglilo in fondo alla pagina con «Cambia SoundFont».", "To listen you need a SoundFont (.sf2 or .sf3): choose one at the bottom of the page with “Change SoundFont”."],
  carico_suoni: ["Carico i suoni…", "Loading sounds…"],
  suoni: ["Suoni: {nome}", "Sounds: {nome}"],
  sf_illeggibile: ["{nome} non è un SoundFont che so leggere.", "{nome} is not a SoundFont this page can read."],
  no_audio: ["Non riesco ad accendere l'audio: {perche}", "Cannot start the audio: {perche}"],
  no_midi: ["Questo browser non parla MIDI: usa Chrome o Edge.", "This browser has no MIDI support: use Chrome or Edge."],
  midi_ok: ["MIDI collegato: scegli le porte.", "MIDI connected: choose the ports."],
  midi_vuoto: ["Nessuna porta MIDI trovata.", "No MIDI ports found."],
  midi_negato: ["Il browser non ha dato il permesso per il MIDI.", "The browser did not allow MIDI access."],
  // esiti
  come_prima: ["{perche}. Ho lasciato tutto com'era.", "{perche}. Nothing was changed."],
  riprese: ["Ho ripreso le scelte che avevi salvato per questa canzone.", "Your saved choices for this song are back."],
  salvato: ["Salvato in stili: {nome}", "Saved to stili: {nome}"],
  non_salvo: ["Non riesco a salvare ({perche}). Prova con «Scarica lo stile».", "Cannot save ({perche}). Try “Download the style”."],
};

let lingua = "it";
try { lingua = localStorage.getItem("m2s-lingua"); } catch { /* si decide dal browser */ }
if (!QUALE.includes(lingua)) lingua = navigator.language.toLowerCase().startsWith("it") ? "it" : "en";

export const quale = () => lingua;
export function t(chiave, valori = {}) {
  return TESTI[chiave][QUALE.indexOf(lingua)].replace(/\{(\w+)\}/g, (_, k) => valori[k]);
}
export const note = () => NOTE[lingua];
export const strumento = (programma) => GM[lingua][programma - 1];
export const nomeAccordo = (f, tipo) => NOTE[lingua][f] + SIGLE[lingua][tipo];

/** Righe di stato che cambiano nel tempo: si ricordano, cosi' cambiando lingua si riscrivono. */
const scritte = new Map();
export function scrivi(selettore, chiave, valori) {
  scritte.set(selettore, [chiave, valori]);
  document.querySelector(selettore).textContent = t(chiave, valori);
}

/** Traduce la pagina: data-t per il testo, data-t-title e data-t-aria per gli attributi. */
export function traduci() {
  document.documentElement.lang = lingua;
  for (const e of document.querySelectorAll("[data-t]")) {
    const [prima, dopo] = t(e.dataset.t).split("{}");
    if (dopo === undefined) e.textContent = prima;
    else e.replaceChildren(prima, e.firstElementChild, dopo);
  }
  for (const e of document.querySelectorAll("[data-t-title]")) e.title = t(e.dataset.tTitle);
  for (const e of document.querySelectorAll("[data-t-aria]")) e.setAttribute("aria-label", t(e.dataset.tAria));
  for (const [s, [k, v]] of scritte) document.querySelector(s).textContent = t(k, v);
}
export function cambiaLingua(nuova) {
  lingua = nuova;
  try { localStorage.setItem("m2s-lingua", nuova); } catch { /* vale per questa visita */ }
  traduci();
}

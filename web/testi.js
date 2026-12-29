// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
// Tutti i testi della pagina: [italiano, inglese, francese, tedesco, spagnolo]. Per una lingua nuova basta un'altra colonna (e una in ../testi.py).
// {} e' il posto dell'elemento gia' presente nella pagina, {nome} quello di un valore.
export const LINGUE = { it: "Italiano", en: "English", fr: "Français", de: "Deutsch", es: "Español" };
const QUALE = Object.keys(LINGUE);

const NOTE = {
  it: ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"],
  en: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B"],
  fr: ["Do", "Do#", "Ré", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"],
  de: ["C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "H"],            // H e Bb: "B" da solo sarebbe ambiguo
  es: ["Do", "Do#", "Re", "Mib", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "Sib", "Si"],
};
const SIGLE = { it: { M: "", m: "m", sus: "4", dim: " dim" }, en: { M: "", m: "m", sus: "sus4", dim: "dim" }, fr: { M: "", m: "m", sus: "sus4", dim: " dim" }, de: { M: "", m: "m", sus: "sus4", dim: "dim" }, es: { M: "", m: "m", sus: "sus4", dim: " dim" } };
const GM = {
  it: "Piano,Piano brillante,Piano elettrico a coda,Honky-tonk,Piano elettrico,Piano elettrico FM,Clavicembalo,Clavinet,Celesta,Glockenspiel,Carillon,Vibrafono,Marimba,Xilofono,Campane,Dulcimer,Organo drawbar,Organo percussivo,Organo rock,Organo da chiesa,Armonium,Fisarmonica,Armonica,Bandoneon,Chitarra classica,Chitarra acustica,Chitarra jazz,Chitarra pulita,Chitarra stoppata,Chitarra overdrive,Chitarra distorta,Armonici di chitarra,Contrabbasso,Basso con dita,Basso con plettro,Basso fretless,Basso slap 1,Basso slap 2,Basso synth 1,Basso synth 2,Violino,Viola,Violoncello,Contrabbasso ad arco,Archi tremolo,Archi pizzicato,Arpa,Timpani,Archi,Archi lenti,Archi synth 1,Archi synth 2,Coro aah,Voci ooh,Voce synth,Colpo d'orchestra,Tromba,Trombone,Tuba,Tromba con sordina,Corno,Ottoni,Ottoni synth 1,Ottoni synth 2,Sax soprano,Sax alto,Sax tenore,Sax baritono,Oboe,Corno inglese,Fagotto,Clarinetto,Ottavino,Flauto,Flauto dolce,Flauto di Pan,Bottiglia,Shakuhachi,Fischio,Ocarina,Lead quadra,Lead dente di sega,Lead calliope,Lead chiff,Lead charang,Lead voce,Lead quinte,Lead basso,Pad new age,Pad caldo,Pad polysynth,Pad coro,Pad archetto,Pad metallico,Pad halo,Pad sweep,Effetto pioggia,Effetto colonna sonora,Effetto cristallo,Effetto atmosfera,Effetto brillante,Effetto goblin,Effetto eco,Effetto sci-fi,Sitar,Banjo,Shamisen,Koto,Kalimba,Cornamusa,Fiddle,Shanai,Campanella,Agogo,Steel drum,Woodblock,Taiko,Tom melodico,Tamburo synth,Piatto rovesciato,Rumore di tasti,Respiro,Mare,Uccellini,Telefono,Elicottero,Applausi,Sparo".split(","),
  en: "Piano,Bright piano,Electric grand,Honky-tonk,Electric piano,FM electric piano,Harpsichord,Clavinet,Celesta,Glockenspiel,Music box,Vibraphone,Marimba,Xylophone,Tubular bells,Dulcimer,Drawbar organ,Percussive organ,Rock organ,Church organ,Reed organ,Accordion,Harmonica,Bandoneon,Nylon guitar,Steel guitar,Jazz guitar,Clean guitar,Muted guitar,Overdriven guitar,Distortion guitar,Guitar harmonics,Acoustic bass,Fingered bass,Picked bass,Fretless bass,Slap bass 1,Slap bass 2,Synth bass 1,Synth bass 2,Violin,Viola,Cello,Contrabass,Tremolo strings,Pizzicato strings,Harp,Timpani,Strings,Slow strings,Synth strings 1,Synth strings 2,Choir aahs,Voice oohs,Synth voice,Orchestra hit,Trumpet,Trombone,Tuba,Muted trumpet,French horn,Brass section,Synth brass 1,Synth brass 2,Soprano sax,Alto sax,Tenor sax,Baritone sax,Oboe,English horn,Bassoon,Clarinet,Piccolo,Flute,Recorder,Pan flute,Blown bottle,Shakuhachi,Whistle,Ocarina,Square lead,Sawtooth lead,Calliope lead,Chiff lead,Charang lead,Voice lead,Fifths lead,Bass lead,New age pad,Warm pad,Polysynth pad,Choir pad,Bowed pad,Metallic pad,Halo pad,Sweep pad,Rain FX,Soundtrack FX,Crystal FX,Atmosphere FX,Brightness FX,Goblins FX,Echoes FX,Sci-fi FX,Sitar,Banjo,Shamisen,Koto,Kalimba,Bagpipe,Fiddle,Shanai,Tinkle bell,Agogo,Steel drums,Woodblock,Taiko,Melodic tom,Synth drum,Reverse cymbal,Fret noise,Breath noise,Seashore,Bird tweet,Telephone,Helicopter,Applause,Gunshot".split(","),
  fr: "Piano,Piano brillant,Piano électrique à queue,Honky-tonk,Piano électrique,Piano électrique FM,Clavecin,Clavinet,Célesta,Glockenspiel,Boîte à musique,Vibraphone,Marimba,Xylophone,Cloches tubulaires,Dulcimer,Orgue drawbar,Orgue percussif,Orgue rock,Orgue d'église,Harmonium,Accordéon,Harmonica,Bandonéon,Guitare classique,Guitare acoustique,Guitare jazz,Guitare claire,Guitare étouffée,Guitare overdrive,Guitare saturée,Harmoniques de guitare,Contrebasse,Basse aux doigts,Basse au médiator,Basse fretless,Basse slap 1,Basse slap 2,Basse synthé 1,Basse synthé 2,Violon,Alto,Violoncelle,Contrebasse à l'archet,Cordes trémolo,Cordes pizzicato,Harpe,Timbales,Cordes,Cordes lentes,Cordes synthé 1,Cordes synthé 2,Chœur aah,Voix ooh,Voix synthé,Coup d'orchestre,Trompette,Trombone,Tuba,Trompette bouchée,Cor,Cuivres,Cuivres synthé 1,Cuivres synthé 2,Sax soprano,Sax alto,Sax ténor,Sax baryton,Hautbois,Cor anglais,Basson,Clarinette,Piccolo,Flûte,Flûte à bec,Flûte de Pan,Bouteille soufflée,Shakuhachi,Sifflement,Ocarina,Lead carré,Lead dent de scie,Lead calliope,Lead chiff,Lead charang,Lead voix,Lead quintes,Lead basse,Pad new age,Pad chaud,Pad polysynth,Pad chœur,Pad archet,Pad métallique,Pad halo,Pad sweep,Effet pluie,Effet bande sonore,Effet cristal,Effet atmosphère,Effet brillance,Effet gobelins,Effet échos,Effet science-fiction,Sitar,Banjo,Shamisen,Koto,Kalimba,Cornemuse,Fiddle,Shanai,Clochette,Agogo,Steel drums,Woodblock,Taiko,Tom mélodique,Percussion synthé,Cymbale inversée,Bruit de frettes,Bruit de souffle,Mer,Oiseaux,Téléphone,Hélicoptère,Applaudissements,Coup de feu".split(","),
  de: "Klavier,Helles Klavier,E-Flügel,Honky-Tonk,E-Piano,FM-E-Piano,Cembalo,Clavinet,Celesta,Glockenspiel,Spieluhr,Vibraphon,Marimba,Xylophon,Röhrenglocken,Hackbrett,Drawbar-Orgel,Perkussive Orgel,Rock-Orgel,Kirchenorgel,Harmonium,Akkordeon,Mundharmonika,Bandoneon,Konzertgitarre,Westerngitarre,Jazzgitarre,Cleane Gitarre,Gedämpfte Gitarre,Overdrive-Gitarre,Verzerrte Gitarre,Gitarren-Obertöne,Kontrabass,Fingerbass,Plektrumbass,Fretless-Bass,Slap-Bass 1,Slap-Bass 2,Synth-Bass 1,Synth-Bass 2,Violine,Bratsche,Cello,Kontrabass gestrichen,Tremolo-Streicher,Pizzicato-Streicher,Harfe,Pauken,Streicher,Langsame Streicher,Synth-Streicher 1,Synth-Streicher 2,Chor Aah,Stimmen Ooh,Synth-Stimme,Orchester-Hit,Trompete,Posaune,Tuba,Gedämpfte Trompete,Horn,Bläsersatz,Synth-Brass 1,Synth-Brass 2,Sopransax,Altsax,Tenorsax,Baritonsax,Oboe,Englischhorn,Fagott,Klarinette,Piccoloflöte,Flöte,Blockflöte,Panflöte,Flaschenton,Shakuhachi,Pfeifen,Okarina,Rechteck-Lead,Sägezahn-Lead,Calliope-Lead,Chiff-Lead,Charang-Lead,Stimmen-Lead,Quinten-Lead,Bass-Lead,New-Age-Pad,Warmes Pad,Polysynth-Pad,Chor-Pad,Streich-Pad,Metallisches Pad,Halo-Pad,Sweep-Pad,Effekt Regen,Effekt Soundtrack,Effekt Kristall,Effekt Atmosphäre,Effekt Helligkeit,Effekt Kobolde,Effekt Echos,Effekt Sci-Fi,Sitar,Banjo,Shamisen,Koto,Kalimba,Dudelsack,Fiddle,Shanai,Glöckchen,Agogo,Steel Drums,Woodblock,Taiko,Melodisches Tom,Synth-Drum,Umgekehrtes Becken,Bundgeräusch,Atemgeräusch,Meeresrauschen,Vogelgezwitscher,Telefon,Hubschrauber,Applaus,Schuss".split(","),
  es: "Piano,Piano brillante,Piano de cola eléctrico,Honky-tonk,Piano eléctrico,Piano eléctrico FM,Clavecín,Clavinet,Celesta,Glockenspiel,Caja de música,Vibráfono,Marimba,Xilófono,Campanas tubulares,Dulcémele,Órgano drawbar,Órgano percusivo,Órgano rock,Órgano de iglesia,Armonio,Acordeón,Armónica,Bandoneón,Guitarra clásica,Guitarra acústica,Guitarra jazz,Guitarra limpia,Guitarra apagada,Guitarra overdrive,Guitarra distorsionada,Armónicos de guitarra,Contrabajo,Bajo con dedos,Bajo con púa,Bajo fretless,Bajo slap 1,Bajo slap 2,Bajo sinte 1,Bajo sinte 2,Violín,Viola,Violonchelo,Contrabajo con arco,Cuerdas trémolo,Cuerdas pizzicato,Arpa,Timbales,Cuerdas,Cuerdas lentas,Cuerdas sinte 1,Cuerdas sinte 2,Coro aah,Voces ooh,Voz sinte,Golpe de orquesta,Trompeta,Trombón,Tuba,Trompeta con sordina,Trompa,Metales,Metales sinte 1,Metales sinte 2,Saxo soprano,Saxo alto,Saxo tenor,Saxo barítono,Oboe,Corno inglés,Fagot,Clarinete,Flautín,Flauta,Flauta dulce,Flauta de Pan,Botella soplada,Shakuhachi,Silbido,Ocarina,Lead cuadrado,Lead diente de sierra,Lead calliope,Lead chiff,Lead charang,Lead voz,Lead quintas,Lead bajo,Pad new age,Pad cálido,Pad polysynth,Pad coro,Pad arco,Pad metálico,Pad halo,Pad sweep,Efecto lluvia,Efecto banda sonora,Efecto cristal,Efecto atmósfera,Efecto brillo,Efecto duendes,Efecto ecos,Efecto ciencia ficción,Sitar,Banjo,Shamisen,Koto,Kalimba,Gaita,Fiddle,Shanai,Campanilla,Agogó,Steel drums,Caja china,Taiko,Tom melódico,Tambor sinte,Platillo invertido,Ruido de trastes,Ruido de aire,Mar,Pájaros,Teléfono,Helicóptero,Aplausos,Disparo".split(","),
};

const TESTI = {
  // apertura
  titolo_pagina: ["StyleM: da MIDI a stile Ketron", "StyleM: from MIDI to Ketron style", "StyleM : du MIDI au style Ketron", "StyleM: von MIDI zum Ketron-Style", "StyleM: de MIDI a estilo Ketron"],
  che_canzone: ["Che canzone diventa uno stile?", "Which song becomes a style?", "Quel morceau devient un style ?", "Welcher Song wird zum Style?", "¿Qué canción se convierte en estilo?"],
  preparo: ["Preparo il motore: la prima volta scarica circa 13 MB.", "Getting the engine ready: the first time it downloads about 13 MB.", "Préparation du moteur : la première fois, il télécharge environ 13 Mo.", "Das Programm wird vorbereitet: Beim ersten Mal werden etwa 13 MB geladen.", "Preparando el motor: la primera vez descarga unos 13 MB."],
  pronto: ["Il motore è pronto.", "The engine is ready.", "Le moteur est prêt.", "Das Programm ist bereit.", "El motor está listo."],
  motore_fermo: ["Il motore non è partito ({perche}). Se hai aggiornato StyleM, chiudi e rilancia web.py; la prima volta serve anche Internet. Poi ricarica la pagina.", "The engine did not start ({perche}). If you have updated StyleM, close web.py and start it again; the first time you also need an internet connection. Then reload the page.", "Le moteur n'a pas démarré ({perche}). Si vous avez mis StyleM à jour, fermez web.py et relancez-le ; la première fois, il faut aussi une connexion Internet. Rechargez ensuite la page.", "Das Programm ist nicht gestartet ({perche}). Wenn Sie StyleM aktualisiert haben, beenden Sie web.py und starten Sie es neu; beim ersten Mal ist auch eine Internetverbindung nötig. Laden Sie danach die Seite neu.", "El motor no ha arrancado ({perche}). Si has actualizado StyleM, cierra web.py y vuelve a abrirlo; la primera vez también hace falta conexión a Internet. Después recarga la página."],
  trascina: ["Trascina qui un file MIDI, oppure", "Drop a MIDI file here, or", "Déposez ici un fichier MIDI, ou", "MIDI-Datei hierher ziehen oder", "Arrastra aquí un archivo MIDI, o"],
  scegli_file: ["Scegli il file", "Choose a file", "Choisir un fichier", "Datei auswählen", "Elige un archivo"],
  tue_basi: ["Le tue basi", "Your MIDI files", "Vos fichiers MIDI", "Ihre MIDI-Dateien", "Tus archivos MIDI"],
  leggo: ["Leggo {nome}…", "Reading {nome}…", "Lecture de {nome}…", "{nome} wird gelesen…", "Leyendo {nome}…"],
  non_uso: ["Non riesco a usare {nome}: {perche}.", "Cannot use {nome}: {perche}.", "Impossible d'utiliser {nome} : {perche}.", "{nome} kann nicht verwendet werden: {perche}.", "No se puede usar {nome}: {perche}."],
  lingua: ["Lingua", "Language", "Langue", "Sprache", "Idioma"],
  dal_telefono: ["Sei al telefono? I MIDI e la chiavetta per l'arranger di solito stanno al computer. {}", "On your phone? MIDI files and the USB stick for the arranger are usually at the computer. {}", "Sur votre téléphone ? Les fichiers MIDI et la clé USB pour l'arrangeur sont souvent du côté de l'ordinateur. {}", "Am Handy? MIDI-Dateien und der USB-Stick fürs Keyboard sind meist beim Computer. {}", "¿Estás en el móvil? Los MIDI y la memoria USB para el arranger suelen estar junto al ordenador. {}"],
  manda: ["Mandati il link", "Send yourself the link", "Envoyez-vous le lien", "Link an mich senden", "Envíate el enlace"],
  copiato: ["Link copiato: incollalo in un messaggio per te.", "Link copied: paste it into a message to yourself.", "Lien copié : collez-le dans un message pour vous.", "Link kopiert: Fügen Sie ihn in eine Nachricht an sich selbst ein.", "Enlace copiado: pégalo en un mensaje para ti."],
  che_cosa: ["StyleM trasforma un file MIDI in uno stile KST per gli arranger Ketron della serie Event. È gratuito e funziona nel browser.", "StyleM turns a MIDI file into a KST style for Ketron arrangers of the Event series. It is free and runs in the browser.", "StyleM transforme un fichier MIDI en style KST pour les arrangeurs Ketron de la série Event. C'est gratuit et cela fonctionne dans le navigateur.", "StyleM macht aus einer MIDI-Datei einen KST-Style für Ketron-Arranger der Event-Serie. Es ist kostenlos und läuft im Browser.", "StyleM convierte un archivo MIDI en un estilo KST para los arrangers Ketron de la serie Event. Es gratis y funciona en el navegador."],
  guida: ["Dieci consigli per un buono stile", "Ten tips for a good style", "Dix conseils pour un bon style", "Zehn Tipps für einen guten Style", "Diez consejos para un buen estilo"],
  novita: ["Che cosa è cambiato nelle versioni", "What changed in each version", "Ce qui a changé dans chaque version", "Was sich in jeder Version geändert hat", "Qué ha cambiado en cada versión"],
  visite: ["Questa pagina conta le visite con {}, senza cookie e senza conservare gli indirizzi IP. Le canzoni che apri restano nel tuo computer.", "This page counts visits with {}, without cookies and without storing IP addresses. The songs you open stay on your computer.", "Cette page compte les visites avec {}, sans cookies et sans conserver les adresses IP. Les morceaux que vous ouvrez restent sur votre ordinateur.", "Diese Seite zählt Besuche mit {}, ohne Cookies und ohne IP-Adressen zu speichern. Die Songs, die Sie öffnen, bleiben auf Ihrem Computer.", "Esta página cuenta las visitas con {}, sin cookies y sin guardar las direcciones IP. Las canciones que abres se quedan en tu ordenador."],
  segnala: ["Segnala un problema", "Report a problem", "Signaler un problème", "Problem melden", "Informar de un problema"],
  // testata
  annulla: ["Annulla", "Undo", "Annuler", "Rückgängig", "Deshacer"],
  rifai: ["Rifai", "Redo", "Rétablir", "Wiederholen", "Rehacer"],
  da_zero: ["Riparti da zero", "Start over", "Tout recommencer", "Neu beginnen", "Empezar de cero"],
  altra: ["Cambia canzone", "Change song", "Changer de morceau", "Anderer Song", "Cambiar de canción"],
  scarica: ["Scarica lo stile", "Download the style", "Télécharger le style", "Style herunterladen", "Descargar el estilo"],
  salva: ["Salva in stili", "Save to stili", "Enregistrer dans stili", "In stili speichern", "Guardar en stili"],
  dati: ["{bpm} bpm, {metro}. Intro 3 in {intro}, Ending 3 in {finale}", "{bpm} bpm, {metro}. Intro 3 in {intro}, Ending 3 in {finale}", "{bpm} bpm, {metro}. Intro 3 en {intro}, Ending 3 en {finale}", "{bpm} bpm, {metro}. Intro 3 in {intro}, Ending 3 in {finale}", "{bpm} bpm, {metro}. Intro 3 en {intro}, Ending 3 en {finale}"],
  tono_cosa: ["Se Intro 3 o Ending 3 suonano in un'altra tonalità, scegli quella giusta", "If Intro 3 or Ending 3 play in another key, choose the right one", "Si l'Intro 3 ou l'Ending 3 jouent dans une autre tonalité, choisissez la bonne", "Wenn Intro 3 oder Ending 3 in einer anderen Tonart klingen, wählen Sie die richtige", "Si la Intro 3 o el Ending 3 suenan en otra tonalidad, elige la correcta"],
  // nastro
  da_dove: ["Da dove prendo {}", "Where {} comes from", "D'où vient {}", "Woher {} kommt", "De dónde sale {}"],
  proposta: ["Questa è solo una prima proposta: da sola basta per i brani più semplici. Negli altri scegli tu i pezzi, ascoltandoli.", "This is only a first proposal: on its own it is enough for the simplest songs. For the others, listen and choose the sections yourself.", "Ce n'est qu'une première proposition : seule, elle suffit pour les morceaux les plus simples. Pour les autres, écoutez et choisissez vous-même les passages.", "Das ist nur ein erster Vorschlag: Allein reicht er für die einfachsten Songs. Bei den anderen hören Sie hinein und wählen die Abschnitte selbst.", "Esto es solo una primera propuesta: por sí sola basta para las canciones más sencillas. En las demás, escucha y elige tú los fragmentos."],
  passo_ascolta: ["{} Se la base non suona bene così com'è, nemmeno lo stile potrà farlo.", "{} If the MIDI file does not sound good as it is, the style will not either.", "{} Si le fichier MIDI ne sonne pas bien tel quel, le style ne sonnera pas mieux.", "{} Klingt die MIDI-Datei schon so nicht gut, wird es auch der Style nicht.", "{} Si el MIDI no suena bien tal como está, el estilo tampoco lo hará."],
  ascolta_canzone: ["Ascolta la canzone", "Listen to the song", "Écouter le morceau", "Song anhören", "Escuchar la canción"],
  ferma_canzone: ["Ferma la canzone", "Stop the song", "Arrêter le morceau", "Song stoppen", "Parar la canción"],
  passo_griglia: ["I pezzi cominciano a metà di una frase? Spostali tutti di una battuta {}", "Do the sections start in the middle of a phrase? Move them all by one bar {}", "Les passages commencent au milieu d'une phrase ? Décalez-les tous d'une mesure {}", "Beginnen die Abschnitte mitten in einer Phrase? Alle um einen Takt verschieben {}", "¿Los fragmentos empiezan a mitad de una frase? Muévelos todos un compás {}"],
  prima: ["Una battuta prima", "One bar earlier", "Une mesure plus tôt", "Einen Takt früher", "Un compás antes"],
  dopo: ["Una battuta dopo", "One bar later", "Une mesure plus tard", "Einen Takt später", "Un compás después"],
  passo_scegli: ["Scegli che cosa riempire {}", "Choose what to fill {}", "Choisissez quoi remplir {}", "Wählen Sie, was gefüllt wird {}", "Elige qué rellenar {}"],
  aiuto_int: ["Tocca il pezzo dove finisce l'introduzione: Intro 3 la prende tutta, dall'inizio fino a lì.", "Tap the section where the introduction ends: Intro 3 takes all of it, from the start up to there.", "Touchez le passage où finit l'introduction : l'Intro 3 la prend en entier, du début jusque-là.", "Tippen Sie auf den Abschnitt, in dem die Einleitung endet: Intro 3 nimmt sie ganz, vom Anfang bis dorthin.", "Toca el fragmento donde termina la introducción: la Intro 3 la toma entera, desde el principio hasta ahí."],
  aiuto_end: ["Tocca il pezzo dove comincia il finale: Ending 3 va da lì alla fine della canzone.", "Tap the section where the ending begins: Ending 3 goes from there to the end of the song.", "Touchez le passage où commence la fin : l'Ending 3 va de là jusqu'à la fin du morceau.", "Tippen Sie auf den Abschnitt, in dem der Schluss beginnt: Ending 3 geht von dort bis zum Ende des Songs.", "Toca el fragmento donde empieza el final: el Ending 3 va desde ahí hasta el final de la canción."],
  da_battuta: ["Comincia alla battuta", "Starts at bar", "Commence à la mesure", "Beginnt bei Takt", "Empieza en el compás"],
  a_battuta: ["Finisce alla battuta", "Ends at bar", "Finit à la mesure", "Endet bei Takt", "Termina en el compás"],
  tonalita: ["Tonalità nella canzone", "Key in the song", "Tonalité dans le morceau", "Tonart im Song", "Tonalidad en la canción"],
  lunga: ["In tutto {n} battute, tante quante ne suonerà lo strumento.", "{n} bars in all, as many as the instrument will play.", "{n} mesures en tout, autant que l'instrument en jouera.", "Insgesamt {n} Takte, so viele spielt auch das Instrument.", "{n} compases en total, los mismos que tocará el instrumento."],
  aiuto_nastro: ["Tocca un pezzo di 4 battute per usarlo. Il triangolo lo fa sentire com'è nella canzone.", "Tap a 4-bar section to use it. The triangle plays it as it is in the song.", "Touchez un passage de 4 mesures pour l'utiliser. Le triangle le joue tel qu'il est dans le morceau.", "Tippen Sie auf einen 4-Takt-Abschnitt, um ihn zu verwenden. Das Dreieck spielt ihn so, wie er im Song klingt.", "Toca un fragmento de 4 compases para usarlo. El triángulo lo reproduce tal como está en la canción."],
  ascolta_da: ["Ascolta la canzone da {ora}", "Listen to the song from {ora}", "Écouter le morceau à partir de {ora}", "Song ab {ora} anhören", "Escuchar la canción desde {ora}"],
  ascolta_qui: ["Ascolta la canzone da qui", "Listen to the song from here", "Écouter le morceau à partir d'ici", "Song ab hier anhören", "Escuchar la canción desde aquí"],
  si_presta: ["Si presta {n} su 5", "Fit: {n} out of 5", "Convient : {n} sur 5", "Eignung: {n} von 5", "Se presta: {n} de 5"],
  manca_base: ["Qui manca la batteria o il basso: li prendo dal pezzo più vicino", "No drums or no bass here: they are taken from the nearest section", "Ici, il manque la batterie ou la basse : elles viennent du passage le plus proche", "Hier fehlt Schlagzeug oder Bass: Sie kommen aus dem nächstgelegenen Abschnitt", "Aquí falta la batería o el bajo: se toman del fragmento más cercano"],
  usa_per: ["Usa per {a} il pezzo da {ora}, si presta {n} su 5", "Use the section at {ora} for {a}, fit {n} out of 5", "Utiliser pour {a} le passage à {ora}, convient {n} sur 5", "Abschnitt bei {ora} für {a} verwenden, Eignung {n} von 5", "Usar para {a} el fragmento de {ora}, se presta {n} de 5"],
  // pannello
  fermo: ["Fermo", "Stopped", "Arrêté", "Gestoppt", "Parado"],
  suona: ["Suona", "Play", "Jouer", "Abspielen", "Tocar"],
  ferma: ["Ferma", "Stop", "Arrêter", "Stopp", "Parar"],
  posizione: ["{sezione}, {n} di {quante}", "{sezione}, {n} of {quante}", "{sezione}, {n} sur {quante}", "{sezione}, {n} von {quante}", "{sezione}, {n} de {quante}"],
  pos_canzone: ["Canzone, {ora}", "Song, {ora}", "Morceau, {ora}", "Song, {ora}", "Canción, {ora}"],
  accordo: ["Accordo {}", "Chord {}", "Accord {}", "Akkord {}", "Acorde {}"],
  segui_giro: ["{} Segui il giro della canzone (solo ascolto)", "{} Follow the song's chords (listening only)", "{} Suivre les accords du morceau (écoute seulement)", "{} Akkorden des Songs folgen (nur zum Anhören)", "{} Seguir los acordes de la canción (solo escucha)"],
  auto_fill: ["{} Fill quando cambio Arranger", "{} Fill when changing Arranger", "{} Fill au changement d'Arranger", "{} Fill beim Arranger-Wechsel", "{} Fill al cambiar de Arranger"],
  tipo_accordo: ["Tipo di accordo", "Chord type", "Type d'accord", "Akkordtyp", "Tipo de acorde"],
  M: ["maggiore", "major", "majeur", "Dur", "mayor"], m: ["minore", "minor", "mineur", "Moll", "menor"], sus: ["quarta", "sus4", "sus4", "sus4", "sus4"], dim: ["diminuito", "diminished", "diminué", "vermindert", "disminuido"],
  nella_canzone: ["Nella canzone:", "In the song:", "Dans le morceau :", "Im Song:", "En la canción:"],
  // come suona
  come_suona: ["Come suona {}", "How {} plays", "Comment joue {}", "So spielt {}", "Cómo suena {}"],
  prende_da: ["Prende da {ora}, battute {da}-{al}. ", "Taken from {ora}, bars {da}-{al}. ", "Pris à {ora}, mesures {da}-{al}. ", "Aus {ora}, Takte {da}-{al}. ", "Sale de {ora}, compases {da}-{al}. "],
  scelto_tu: ["L'hai scelto tu.", "Your choice.", "Votre choix.", "Ihre Wahl.", "Lo has elegido tú."],
  automatico: ["Scelta automatica.", "Automatic choice.", "Choix automatique.", "Automatisch gewählt.", "Elección automática."],
  batteria: ["Batteria", "Drums", "Batterie", "Schlagzeug", "Batería"],
  stick: ["Stick", "Side stick", "Cross-stick", "Sidestick", "Golpe de aro"], leggera: ["Leggera", "Light", "Légère", "Leicht", "Ligera"], piena: ["Piena", "Full", "Pleine", "Voll", "Completa"], canzone: ["Della canzone", "From the song", "Du morceau", "Wie im Song", "De la canción"],
  lunghezza: ["Lunghezza", "Length", "Longueur", "Länge", "Duración"],
  n_battute: ["{n} battute", "{n} bars", "{n} mesures", "{n} Takte", "{n} compases"],
  quello_a: ["quello a {ora}", "the one at {ora}", "celui à {ora}", "der bei {ora}", "el de {ora}"],
  accordi: ["Accordi", "Chords", "Accords", "Akkorde", "Acordes"],
  dai_tasti: ["Quelli che suoni", "The ones you play", "Ceux que vous jouez", "Die Sie spielen", "Los que tocas"],
  riff: ["Giro originale (Riff)", "Original sequence (Riff)", "Suite d'origine (Riff)", "Originalfolge (Riff)", "Secuencia original (Riff)"],
  riff_cosa: ["Il giro della canzone resta nel file. Sullo strumento tieni un solo accordo: con {a} suona nella tonalità originale.", "The song's chord sequence stays in the file. On the instrument hold a single chord: with {a} it plays in the original key.", "La suite d'accords du morceau reste dans le fichier. Sur l'instrument, tenez un seul accord : avec {a}, il joue dans la tonalité d'origine.", "Die Akkordfolge des Songs bleibt in der Datei. Halten Sie am Instrument nur einen Akkord: Mit {a} klingt er in der Originaltonart.", "La secuencia de acordes de la canción se queda en el archivo. En el instrumento mantén un solo acorde: con {a} suena en la tonalidad original."],
  riff_tutti: ["Fai così per A, B, C e D", "Do this for A, B, C and D", "Faire de même pour A, B, C et D", "Für A, B, C und D übernehmen", "Hacer lo mismo en A, B, C y D"],
  mezzo_fill: ["Piccolo stacco alla quarta battuta", "Small break at bar four", "Petit break à la quatrième mesure", "Kleiner Break im vierten Takt", "Pequeño corte en el cuarto compás"],
  per_tutti: ["Vale per tutti gli Arranger", "Applies to all Arrangers", "Vaut pour tous les Arrangers", "Gilt für alle Arranger", "Vale para todos los Arranger"],
  close: ["Accordi alle note più vicine (Close), in A, B, C e D", "Chords to the nearest notes (Close), in A, B, C and D", "Accords vers les notes les plus proches (Close), dans A, B, C et D", "Akkorde zu den nächstliegenden Noten (Close), in A, B, C und D", "Acordes a las notas más cercanas (Close), en A, B, C y D"],
  rimetti: ["Rimetti {a} in automatico", "Set {a} back to automatic", "Remettre {a} en automatique", "{a} wieder automatisch wählen", "Volver a poner {a} en automático"],
  // tracce
  chi_suona: ["Chi suona e dove", "Who plays, and where", "Qui joue, et où", "Wer spielt wo", "Quién toca y dónde"],
  traccia: ["Traccia", "Track", "Piste", "Spur", "Pista"],
  ruolo: ["Ruolo", "Role", "Rôle", "Rolle", "Papel"],
  ruolo_di: ["Ruolo di {nome}", "Role of {nome}", "Rôle de {nome}", "Rolle von {nome}", "Papel de {nome}"],
  r_accompagnamento: ["accompagnamento", "accompaniment", "accompagnement", "Begleitung", "acompañamiento"], r_basso: ["basso", "bass", "basse", "Bass", "bajo"], r_melodia: ["melodia", "melody", "mélodie", "Melodie", "melodía"], r_escluso: ["lasciata fuori", "left out", "laissée de côté", "weggelassen", "excluida"], r_batteria: ["batteria", "drums", "batterie", "Schlagzeug", "batería"],
  canale: ["canale {c}", "channel {c}", "canal {c}", "Kanal {c}", "canal {c}"],
  traccia_in: ["{nome} in {a}", "{nome} in {a}", "{nome} dans {a}", "{nome} in {a}", "{nome} en {a}"],
  retrigger_per: ["Retrigger per {nome}", "Retrigger for {nome}", "Retrigger pour {nome}", "Retrigger für {nome}", "Retrigger para {nome}"],
  retrigger_cosa: ["Al cambio di accordo la nota lunga riparte sul nuovo accordo", "When the chord changes, a held note restarts on the new chord", "Au changement d'accord, la note tenue repart sur le nouvel accord", "Beim Akkordwechsel setzt eine gehaltene Note auf dem neuen Akkord neu an", "Al cambiar de acorde, la nota larga vuelve a sonar sobre el nuevo acorde"],
  fuori: ["Tracce lasciate fuori ({})", "Tracks left out ({})", "Pistes laissées de côté ({})", "Weggelassene Spuren ({})", "Pistas excluidas ({})"],
  oltre_cinque: ["Oltre le cinque parti disponibili", "Beyond the five available parts", "Au-delà des cinq parties disponibles", "Mehr als die fünf verfügbaren Parts", "Más allá de las cinco partes disponibles"],
  real_chord: ["Sullo strumento puoi aggiungere un Real Chord di fabbrica vicino a {bpm} bpm: {nomi}.", "On the instrument you can add a factory Real Chord close to {bpm} bpm: {nomi}.", "Sur l'instrument, vous pouvez ajouter un Real Chord d'usine proche de {bpm} bpm : {nomi}.", "Am Instrument können Sie einen werkseitigen Real Chord nahe {bpm} bpm hinzufügen: {nomi}.", "En el instrumento puedes añadir un Real Chord de fábrica cercano a {bpm} bpm: {nomi}."],
  // suono e MIDI
  suono_midi: ["Suono e MIDI", "Sound and MIDI", "Son et MIDI", "Klang und MIDI", "Sonido y MIDI"],
  suona_su: ["Suona su {}", "Play on {}", "Jouer sur {}", "Wiedergabe über {}", "Tocar en {}"],
  questo_computer: ["questo computer", "this computer", "cet ordinateur", "diesen Computer", "este ordenador"],
  accordi_da: ["Accordi da {}", "Chords from {}", "Accords depuis {}", "Akkorde von {}", "Acordes desde {}"],
  i_pulsanti: ["i pulsanti qui sopra", "the buttons above", "les boutons ci-dessus", "den Tasten oben", "los botones de arriba"],
  collega: ["Collega il MIDI", "Connect MIDI", "Connecter le MIDI", "MIDI verbinden", "Conectar MIDI"],
  cambia_sf: ["Cambia SoundFont", "Change SoundFont", "Changer de SoundFont", "SoundFont wechseln", "Cambiar SoundFont"],
  volume: ["Volume {}", "Volume {}", "Volume {}", "Lautstärke {}", "Volumen {}"],
  tempo: ["Tempo {}", "Tempo {}", "Tempo {}", "Tempo {}", "Tempo {}"],
  ascolto: ["L'ascolto serve a scegliere: gli accordi li calcola questa pagina e possono differire da quelli dell'EVM.", "Playback is here to help you choose: this page works out the chords, and the EVM may voice them differently.", "L'écoute sert à choisir : c'est cette page qui calcule les accords, et l'EVM peut les jouer autrement.", "Die Wiedergabe hilft bei der Auswahl: Die Akkorde berechnet diese Seite, am EVM können sie anders klingen.", "La escucha sirve para elegir: los acordes los calcula esta página y pueden sonar distintos en el EVM."],
  serve_sf: ["Per ascoltare serve un SoundFont (.sf2 o .sf3): sceglilo in fondo alla pagina con «Cambia SoundFont».", "To listen you need a SoundFont (.sf2 or .sf3): choose one at the bottom of the page with “Change SoundFont”.", "Pour écouter, il faut une SoundFont (.sf2 ou .sf3) : choisissez-la en bas de la page avec « Changer de SoundFont ».", "Zum Anhören brauchen Sie eine SoundFont (.sf2 oder .sf3): Wählen Sie sie unten auf der Seite mit „SoundFont wechseln“.", "Para escuchar hace falta un SoundFont (.sf2 o .sf3): elígelo al final de la página con «Cambiar SoundFont»."],
  carico_suoni: ["Carico i suoni…", "Loading sounds…", "Chargement des sons…", "Klänge werden geladen…", "Cargando sonidos…"],
  suoni: ["Suoni: {nome}", "Sounds: {nome}", "Sons : {nome}", "Klänge: {nome}", "Sonidos: {nome}"],
  sf_illeggibile: ["{nome} non è un SoundFont che so leggere.", "{nome} is not a SoundFont this page can read.", "{nome} n'est pas une SoundFont lisible par cette page.", "{nome} ist keine SoundFont, die diese Seite lesen kann.", "{nome} no es un SoundFont que esta página pueda leer."],
  no_audio: ["Non riesco ad accendere l'audio: {perche}", "Cannot start the audio: {perche}", "Impossible de démarrer l'audio : {perche}", "Audio lässt sich nicht starten: {perche}", "No se puede iniciar el audio: {perche}"],
  no_midi: ["Questo browser non parla MIDI: usa Chrome o Edge.", "This browser has no MIDI support: use Chrome or Edge.", "Ce navigateur ne gère pas le MIDI : utilisez Chrome ou Edge.", "Dieser Browser unterstützt kein MIDI: Verwenden Sie Chrome oder Edge.", "Este navegador no admite MIDI: usa Chrome o Edge."],
  midi_ok: ["MIDI collegato: scegli le porte.", "MIDI connected: choose the ports.", "MIDI connecté : choisissez les ports.", "MIDI verbunden: Wählen Sie die Ports.", "MIDI conectado: elige los puertos."],
  midi_vuoto: ["Nessuna porta MIDI trovata.", "No MIDI ports found.", "Aucun port MIDI trouvé.", "Keine MIDI-Ports gefunden.", "No se ha encontrado ningún puerto MIDI."],
  midi_negato: ["Il browser non ha dato il permesso per il MIDI.", "The browser did not allow MIDI access.", "Le navigateur n'a pas autorisé l'accès au MIDI.", "Der Browser hat den MIDI-Zugriff nicht erlaubt.", "El navegador no ha dado permiso para usar MIDI."],
  // esiti
  come_prima: ["{perche}. Ho lasciato tutto com'era.", "{perche}. Nothing was changed.", "{perche}. Rien n'a été modifié.", "{perche}. Es wurde nichts geändert.", "{perche}. No se ha cambiado nada."],
  riprese: ["Ho ripreso le scelte che avevi salvato per questa canzone.", "Your saved choices for this song are back.", "Vos choix enregistrés pour ce morceau sont de retour.", "Ihre gespeicherten Einstellungen für diesen Song sind wieder da.", "Se han recuperado las opciones que guardaste para esta canción."],
  salvato: ["Salvato in stili: {nome}", "Saved to stili: {nome}", "Enregistré dans stili : {nome}", "In stili gespeichert: {nome}", "Guardado en stili: {nome}"],
  non_salvo: ["Non riesco a salvare ({perche}). Prova con «Scarica lo stile».", "Cannot save ({perche}). Try “Download the style”.", "Impossible d'enregistrer ({perche}). Essayez « Télécharger le style ».", "Speichern nicht möglich ({perche}). Versuchen Sie „Style herunterladen“.", "No se puede guardar ({perche}). Prueba con «Descargar el estilo»."],
};

let lingua = "it";
try { lingua = localStorage.getItem("m2s-lingua"); } catch { /* si decide dal browser */ }
const chiesta = new URLSearchParams(location.search).get("lang");      // un link puo' portare la sua lingua, senza cambiare quella scelta
if (QUALE.includes(chiesta)) lingua = chiesta;
if (!QUALE.includes(lingua)) lingua = (navigator.languages ?? [navigator.language]).map((l) => l.slice(0, 2).toLowerCase()).find((l) => QUALE.includes(l)) ?? "en";

export const quale = () => lingua;
export function t(chiave, valori = {}) {
  return TESTI[chiave][QUALE.indexOf(lingua)].replace(/\{(\w+)\}/g, (_, k) => valori[k]);
}
export const note = () => NOTE[lingua];
/** Un testo scritto altrove, nelle stesse colonne di TESTI. */
export const colonna = (testi) => testi[QUALE.indexOf(lingua)];
export const strumento = (programma) => GM[lingua][programma - 1];
export const nomeAccordo = (f, tipo, in_ = lingua) => NOTE[in_][f] + SIGLE[in_][tipo];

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
  if (chiesta) history.replaceState(null, "", location.pathname + location.hash);
  traduci();
}

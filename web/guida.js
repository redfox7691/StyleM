// Copyright (C) 2026 Claudio Bizzarri
// SPDX-License-Identifier: GPL-3.0-or-later
// Dieci consigli per un buono stile. Ogni testo in [italiano, inglese, francese, tedesco, spagnolo]; {nome} e' una scritta della pagina, presa da testi.js.
import { conta } from "./conta.js";
import { LINGUE, cambiaLingua, colonna, quale, t, traduci } from "./testi.js";

const TITOLO = ["Dieci consigli per un buono stile", "Ten tips for a good style", "Dix conseils pour un bon style", "Zehn Tipps für einen guten Style", "Diez consejos para un buen estilo"];
const SCOPO = ["A che cosa serve StyleM?", "What is StyleM for?", "À quoi sert StyleM ?", "Wozu dient StyleM?", "¿Para qué sirve StyleM?"];
const SPIEGA = [
  "Trasforma una canzone in formato MIDI in uno stile per gli arranger Ketron della serie Event: Arranger A, B, C e D, Fill, Break, Intro ed Ending, tutto in un file KST. Così l'accompagnamento di una canzone che ti piace diventa tuo, e ci suoni quello che vuoi. È gratuito, funziona nel browser e i tuoi MIDI restano sul tuo computer.",
  "It turns a song in MIDI format into a style for Ketron arrangers of the Event series: Arrangers A, B, C and D, Fills, Breaks, Intros and Endings, all in one KST file. The accompaniment of a song you like becomes yours, and you can play whatever you want over it. It is free, it runs in the browser and your MIDI files stay on your computer.",
  "Il transforme un morceau au format MIDI en style pour les arrangeurs Ketron de la série Event : Arrangers A, B, C et D, Fills, Breaks, Intros et Endings, le tout dans un fichier KST. L'accompagnement d'un morceau que vous aimez devient le vôtre, et vous jouez dessus ce que vous voulez. C'est gratuit, cela fonctionne dans le navigateur et vos fichiers MIDI restent sur votre ordinateur.",
  "Es macht aus einem Song im MIDI-Format einen Style für Ketron-Arranger der Event-Serie: Arranger A, B, C und D, Fills, Breaks, Intros und Endings, alles in einer KST-Datei. So wird die Begleitung eines Songs, der Ihnen gefällt, zu Ihrer eigenen, und Sie spielen dazu, was Sie wollen. Es ist kostenlos, läuft im Browser, und Ihre MIDI-Dateien bleiben auf Ihrem Computer.",
  "Convierte una canción en formato MIDI en un estilo para los arrangers Ketron de la serie Event: Arrangers A, B, C y D, Fills, Breaks, Intros y Endings, todo en un archivo KST. Así el acompañamiento de una canción que te gusta pasa a ser tuyo, y tocas encima lo que quieras. Es gratis, funciona en el navegador y tus MIDI se quedan en tu ordenador.",
];
const PREMESSA = [
  "La prima proposta arriva in pochi secondi. Per farne uno stile da usare davvero bastano qualche minuto e dieci accorgimenti.",
  "The first proposal takes a few seconds. To turn it into a style you will really use, all it takes is a few minutes and ten tips.",
  "La première proposition arrive en quelques secondes. Pour en faire un style que vous utiliserez vraiment, il suffit de quelques minutes et de dix conseils.",
  "Der erste Vorschlag ist in wenigen Sekunden da. Damit daraus ein Style wird, den Sie wirklich benutzen, brauchen Sie nur ein paar Minuten und zehn Tipps.",
  "La primera propuesta llega en unos segundos. Para convertirla en un estilo que uses de verdad bastan unos minutos y diez consejos.",
];
const APRI = ["Apri StyleM", "Open StyleM", "Ouvrir StyleM", "StyleM öffnen", "Abrir StyleM"];
const CONSIGLI = [
  [["Ruba l'arrangiamento, non la canzone", "Steal the arrangement, not the song", "Volez l'arrangement, pas le morceau", "Stehlen Sie das Arrangement, nicht den Song", "Roba el arreglo, no la canción"],
    ["Lo scopo è un accompagnamento che ricordi una canzone e vada bene per tante altre. Per suonare proprio quella canzone non serve uno stile: usa la base.",
      "The goal is an accompaniment that recalls one song and suits many others. To play exactly that song you don't need a style: use the MIDI file.",
      "Le but est un accompagnement qui rappelle un morceau et convient à beaucoup d'autres. Pour jouer exactement ce morceau, pas besoin d'un style : utilisez le fichier MIDI.",
      "Das Ziel ist eine Begleitung, die an einen Song erinnert und zu vielen anderen passt. Um genau diesen Song zu spielen, brauchen Sie keinen Style: Nehmen Sie die MIDI-Datei.",
      "El objetivo es un acompañamiento que recuerde a una canción y sirva para muchas otras. Para tocar justo esa canción no hace falta un estilo: usa el MIDI."]],
  [["Parti da una base adatta", "Start from a suitable file", "Partez d'un fichier adapté", "Beginnen Sie mit einer passenden Datei", "Parte de un MIDI adecuado"],
    ["Non tutti i file MIDI possono diventare uno stile. Cercane uno con basso e batteria per quasi tutto il brano, un ritmo regolare e un tempo che non cambia. Un brano senza batteria, o suonato a tempo libero, non è il punto di partenza giusto.",
      "Not every MIDI file can become a style. Look for one with bass and drums through most of the song, a regular rhythm and a steady tempo. A song without drums, or played in free time, is not the right starting point.",
      "Tous les fichiers MIDI ne peuvent pas devenir un style. Cherchez-en un avec basse et batterie pendant presque tout le morceau, un rythme régulier et un tempo stable. Un morceau sans batterie, ou joué librement, n'est pas le bon point de départ.",
      "Nicht jede MIDI-Datei kann ein Style werden. Suchen Sie eine mit Bass und Schlagzeug fast im ganzen Song, gleichmäßigem Rhythmus und festem Tempo. Ein Song ohne Schlagzeug oder in freiem Tempo ist nicht der richtige Ausgangspunkt.",
      "No todos los MIDI pueden convertirse en estilo. Busca uno con bajo y batería en casi toda la canción, un ritmo regular y un tempo estable. Una canción sin batería, o tocada a tempo libre, no es el punto de partida adecuado."]],
  [["Prima di tutto, ascolta", "First of all, listen", "Avant tout, écoutez", "Hören Sie zuerst hin", "Antes que nada, escucha"],
    ["Premi «{ascolta}». Se la base non suona bene così com'è, nemmeno lo stile potrà farlo. Cercane un'altra versione: della stessa canzone spesso ce n'è più d'una.",
      "Press “{ascolta}”. If the file does not sound good as it is, the style will not either. Look for another version: there is often more than one of the same song.",
      "Appuyez sur « {ascolta} ». Si le fichier ne sonne pas bien tel quel, le style ne sonnera pas mieux. Cherchez une autre version : il en existe souvent plusieurs du même morceau.",
      "Drücken Sie „{ascolta}“. Klingt die Datei schon so nicht gut, wird es auch der Style nicht. Suchen Sie eine andere Version: Vom selben Song gibt es oft mehrere.",
      "Pulsa «{ascolta}». Si el MIDI no suena bien tal como está, el estilo tampoco lo hará. Busca otra versión: de la misma canción suele haber más de una."]],
  [["Metti la base in battuta", "Line up the bars", "Calez les mesures", "Richten Sie die Takte aus", "Alinea los compases"],
    ["Molti MIDI cominciano con qualche battuta di preparazione, e allora i pezzi da 4 battute partono a metà di una frase. Con le frecce ‹ e › li sposti tutti insieme, una battuta alla volta, finché un pezzo comincia dove comincia una frase.",
      "Many MIDI files start with a few bars of preparation, so the 4-bar sections begin in the middle of a phrase. The ‹ and › arrows move them all together, one bar at a time, until a section starts where a phrase starts.",
      "Beaucoup de fichiers MIDI commencent par quelques mesures de préparation, et les passages de 4 mesures démarrent alors au milieu d'une phrase. Les flèches ‹ et › les décalent tous ensemble, une mesure à la fois, jusqu'à ce qu'un passage commence où commence une phrase.",
      "Viele MIDI-Dateien beginnen mit einigen Takten Vorlauf, dann starten die 4-Takt-Abschnitte mitten in einer Phrase. Mit den Pfeilen ‹ und › verschieben Sie alle zusammen, Takt für Takt, bis ein Abschnitt dort beginnt, wo eine Phrase beginnt.",
      "Muchos MIDI empiezan con algunos compases de preparación, y entonces los fragmentos de 4 compases arrancan a mitad de una frase. Con las flechas ‹ y › los mueves todos juntos, compás a compás, hasta que un fragmento empiece donde empieza una frase."]],
  [["Scegli tu i pezzi", "Choose the sections yourself", "Choisissez vous-même les passages", "Wählen Sie die Abschnitte selbst", "Elige tú los fragmentos"],
    ["La proposta automatica basta solo per i brani più semplici. Negli altri ascolta i pezzi e assegnali: in A il più leggero, in D il più pieno, B e C in mezzo. Così, passando da uno all'altro, la musica cresce.",
      "The automatic proposal is enough only for the simplest songs. For the others, listen to the sections and assign them: the lightest to A, the fullest to D, B and C in between. That way the music builds as you move from one to the next.",
      "La proposition automatique ne suffit que pour les morceaux les plus simples. Pour les autres, écoutez les passages et attribuez-les : le plus léger en A, le plus fourni en D, B et C entre les deux. Ainsi, de l'un à l'autre, la musique monte.",
      "Der automatische Vorschlag reicht nur für die einfachsten Songs. Bei den anderen hören Sie die Abschnitte an und verteilen sie: den leichtesten auf A, den vollsten auf D, B und C dazwischen. So steigert sich die Musik von einem zum nächsten.",
      "La propuesta automática solo basta para las canciones más sencillas. En las demás, escucha los fragmentos y asígnalos: en A el más ligero, en D el más lleno, B y C en medio. Así, al pasar de uno a otro, la música crece."]],
  [["Dai spazio a Intro 3 ed Ending 3", "Give Intro 3 and Ending 3 room", "Laissez de la place à Intro 3 et Ending 3", "Geben Sie Intro 3 und Ending 3 Raum", "Da espacio a Intro 3 y Ending 3"],
    ["È lì che si riconosce la canzone, e possono durare quanto serve. Tocca il pezzo dove finisce l'introduzione e quello dove comincia il finale. Se suonano nella tonalità sbagliata, correggila nei menu sotto il titolo.",
      "This is where the song is recognised, and they can last as long as needed. Tap the section where the introduction ends and the one where the ending begins. If they play in the wrong key, correct it in the menus below the title.",
      "C'est là qu'on reconnaît le morceau, et ils peuvent durer le temps qu'il faut. Touchez le passage où finit l'introduction et celui où commence la fin. S'ils jouent dans la mauvaise tonalité, corrigez-la dans les menus sous le titre.",
      "Hier erkennt man den Song, und sie dürfen so lang sein wie nötig. Tippen Sie auf den Abschnitt, in dem die Einleitung endet, und auf den, in dem der Schluss beginnt. Klingen sie in der falschen Tonart, korrigieren Sie diese in den Menüs unter dem Titel.",
      "Es ahí donde se reconoce la canción, y pueden durar lo que haga falta. Toca el fragmento donde acaba la introducción y aquel donde empieza el final. Si suenan en la tonalidad equivocada, corrígela en los menús bajo el título."]],
  [["Togli quello che disturba", "Remove what gets in the way", "Enlevez ce qui gêne", "Nehmen Sie heraus, was stört", "Quita lo que estorba"],
    ["In «{chi}» decidi quali strumenti suonano in A, B, C e D. Un assolo o un effetto che ritorna ogni 4 battute stanca presto. Se nello stile è rimasto il canto, dai alla sua traccia il ruolo «{melodia}».",
      "In “{chi}” you decide which instruments play in A, B, C and D. A solo or an effect that comes back every 4 bars soon gets tiring. If the vocal line is still in the style, give its track the role “{melodia}”.",
      "Dans « {chi} », vous décidez quels instruments jouent en A, B, C et D. Un solo ou un effet qui revient toutes les 4 mesures lasse vite. Si le chant est resté dans le style, donnez à sa piste le rôle « {melodia} ».",
      "Unter „{chi}“ legen Sie fest, welche Instrumente in A, B, C und D spielen. Ein Solo oder ein Effekt, der alle 4 Takte wiederkehrt, ermüdet schnell. Ist die Gesangslinie noch im Style, geben Sie ihrer Spur die Rolle „{melodia}“.",
      "En «{chi}» decides qué instrumentos suenan en A, B, C y D. Un solo o un efecto que vuelve cada 4 compases cansa pronto. Si la voz se ha quedado en el estilo, dale a su pista el papel «{melodia}»."]],
  [["Provalo con un'altra canzone", "Try it with another song", "Essayez-le avec un autre morceau", "Probieren Sie ihn mit einem anderen Song", "Pruébalo con otra canción"],
    ["Ascoltalo con accordi diversi da quelli di partenza, anche minori. Se regge, hai uno stile. Se invece il bello sta proprio nella sequenza di accordi, scegli «{riff}» per quella sezione: la sequenza resta nel file.",
      "Listen to it with chords other than the original ones, minor chords too. If it holds up, you have a style. If the beauty lies in the chord sequence itself, choose “{riff}” for that Arranger: the sequence stays in the file.",
      "Écoutez-le avec d'autres accords que ceux d'origine, mineurs compris. S'il tient la route, vous avez un style. Si tout le charme est dans la suite d'accords, choisissez « {riff} » pour cet Arranger : la suite reste dans le fichier.",
      "Hören Sie ihn mit anderen Akkorden als den ursprünglichen, auch mit Mollakkorden. Klingt er dann noch gut, haben Sie einen Style. Liegt der Reiz gerade in der Akkordfolge, wählen Sie für diesen Arranger „{riff}“: Die Folge bleibt in der Datei.",
      "Escúchalo con acordes distintos de los originales, también menores. Si aguanta, tienes un estilo. Si la gracia está justo en la secuencia de acordes, elige «{riff}» para ese Arranger: la secuencia se queda en el archivo."]],
  [["Finiscilo sull'arranger", "Finish it on the arranger", "Finissez-le sur l'arrangeur", "Machen Sie ihn am Keyboard fertig", "Termínalo en el arranger"],
    ["Carica il KST e sistema prima i volumi, poi i suoni. Aggiungere un Real Chord può migliorare molto il risultato: StyleM suggerisce quelli di fabbrica vicini al tempo della canzone.",
      "Load the KST file and set the volumes first, then the sounds. Adding a Real Chord can improve the result a lot: StyleM suggests the factory ones close to the tempo of the song.",
      "Chargez le fichier KST et réglez d'abord les volumes, puis les sons. Ajouter un Real Chord peut beaucoup améliorer le résultat : StyleM propose ceux d'usine proches du tempo du morceau.",
      "Laden Sie die KST-Datei und stellen Sie erst die Lautstärken ein, dann die Klänge. Ein zusätzlicher Real Chord kann das Ergebnis deutlich verbessern: StyleM schlägt die werkseitigen vor, die zum Tempo des Songs passen.",
      "Carga el KST y ajusta primero los volúmenes y después los sonidos. Añadir un Real Chord puede mejorar mucho el resultado: StyleM sugiere los de fábrica cercanos al tempo de la canción."]],
  [["Tieni solo i migliori", "Keep only the best", "Ne gardez que les meilleurs", "Behalten Sie nur die besten", "Quédate solo con los mejores"],
    ["Non tutte le prove riescono, ed è normale. Lo stile riuscito è quello che fra un mese usi ancora, per canzoni che con quella di partenza non c'entrano niente.",
      "Not every attempt works, and that is normal. A successful style is one you still use a month from now, for songs that have nothing to do with the original.",
      "Tous les essais ne réussissent pas, et c'est normal. Un style réussi, c'est celui que vous utilisez encore dans un mois, pour des morceaux qui n'ont rien à voir avec celui de départ.",
      "Nicht jeder Versuch gelingt, und das ist normal. Gelungen ist der Style, den Sie in einem Monat noch benutzen, für Songs, die mit dem ursprünglichen nichts zu tun haben.",
      "No todas las pruebas salen bien, y es normal. Un estilo logrado es el que sigues usando dentro de un mes, para canciones que no tienen nada que ver con la original."]],
];
const FIGURA = {
  battute: ["La canzone: due battute di preparazione, poi le frasi", "The song: two bars of preparation, then the phrases", "Le morceau : deux mesures de préparation, puis les phrases", "Der Song: zwei Takte Vorlauf, dann die Phrasen", "La canción: dos compases de preparación y luego las frases"],
  frase: ["frase", "phrase", "phrase", "Phrase", "frase"],
  prima: ["Prima: i pezzi tagliano le frasi", "Before: the sections cut across the phrases", "Avant : les passages coupent les phrases", "Vorher: Die Abschnitte zerschneiden die Phrasen", "Antes: los fragmentos cortan las frases"],
  dopo: ["Dopo due tocchi su ›: ogni pezzo è una frase", "After two taps on ›: each section is a phrase", "Après deux pressions sur › : chaque passage est une phrase", "Nach zweimal ›: Jeder Abschnitt ist eine Phrase", "Tras dos toques en ›: cada fragmento es una frase"],
};

const $ = (s) => document.querySelector(s);
function el(nome, classe, ...figli) { const e = document.createElement(nome); if (classe) e.className = classe; e.append(...figli); return e; }

/** Quattordici battute: due di preparazione e tre frasi da quattro, con i pezzi prima e dopo lo spostamento. */
function figura() {
  const f = Object.fromEntries(Object.entries(FIGURA).map(([k, v]) => [k, colonna(v)]));
  const riga = (...pezzi) => el("div", "battute", ...pezzi.map(([da, quante, classe, testo]) => { const p = el("span", classe, testo); p.style.gridColumn = `${da} / span ${quante}`; return p; }));
  return el("figure", "",
    el("figcaption", "", f.battute),
    riga([1, 2, "vuota", ""], ...[3, 7, 11].map((b, i) => [b, 4, "frase", `${f.frase} ${i + 1}`])),
    el("figcaption", "", f.prima), riga(...[1, 5, 9].map((b) => [b, 4, "tratto storto", ""]), [13, 2, "tratto storto", ""]),
    el("figcaption", "", f.dopo), riga([1, 2, "tratto resto", ""], [3, 4, "tratto A", "A"], [7, 4, "tratto B", "B"], [11, 4, "tratto C", "C"]));
}

function disegna() {
  traduci();
  document.title = `StyleM: ${colonna(TITOLO)}`;
  $("h1").textContent = colonna(TITOLO); $("#scopo").textContent = colonna(SCOPO); $("#spiega").textContent = colonna(SPIEGA); $("#premessa").textContent = colonna(PREMESSA); $("#apri").textContent = colonna(APRI);
  const scritte = { ascolta: t("ascolta_canzone"), chi: t("chi_suona"), melodia: t("r_melodia"), riff: t("riff") };
  $("#guida ol").replaceChildren(...CONSIGLI.map(([titolo, testo], i) => {
    const li = el("li", "", el("h2", "", colonna(titolo)), el("p", "", colonna(testo).replace(/\{(\w+)\}/g, (_, k) => scritte[k])));
    if (i === 3) li.append(figura());
    return li;
  }));
}
const scelta = $(".lingua select");
scelta.append(...Object.entries(LINGUE).map(([l, n]) => { const o = el("option", "", n); o.value = l; o.lang = l; return o; }));
scelta.value = quale();
scelta.onchange = () => { cambiaLingua(scelta.value); disegna(); };
conta("/StyleM/web/guida.html", "StyleM: dieci consigli");
disegna();

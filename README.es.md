# StyleM

[English](README.md) · [Italiano](README.it.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · **Español**

**Convierte un archivo MIDI en un archivo KST listo para usar en los arrangers Ketron de la serie Event.** Style + MIDI = StyleM.

**[Pruébalo ahora](https://redfox7691.github.io/StyleM/)** en el navegador: no hay que instalar nada y tus archivos MIDI se quedan en tu ordenador.

**No es magia: eliges tú.** La conversión totalmente automática solo funciona bien con canciones especialmente sencillas. En todas las demás es
una primera propuesta: escucha los fragmentos de la canción y elige a mano los de A, B, C y D. Bastan un par de minutos, y de ahí
sale un buen estilo.

Le das una canción y te devuelve un estilo completo: Arrangers A-D, Fills, Breaks, tres Intros y tres Endings. Después lo ajustas
con unos clics, oyendo el resultado al momento, y lo terminas en el instrumento con sonidos, mezcla y Real Chord.

La idea: un estilo sirve para muchas canciones precisamente porque ha olvidado la armonía de aquella de la que sale. StyleM conserva
el ritmo, el registro y el dibujo de las partes, y reduce las notas a los grados de un acorde de Do. La canción sigue siendo
reconocible en la Intro 3 y el End 3.

**Idiomas.** El programa, los mensajes y los nombres de los acordes están en **español, italiano, inglés, francés y alemán**. La página
empieza en el idioma del navegador y se cambia en el menú de arriba, incluso mientras suena un estilo. Las traducciones todavía no las ha revisado
ningún nativo: si algo te suena raro, [dínoslo](https://github.com/redfox7691/StyleM/issues).

**Versión.** Está escrita al final de la página (o `python3 m2s.py --version`): indícala cuando informes de algo.
[Qué ha cambiado en cada versión](https://redfox7691.github.io/StyleM/web/#novita).

**Instrumentos.** Probado en un EVM y en un Event 61, con varias canciones. Event X y Globe son de la misma familia y deberían funcionar
igual, pero nadie los ha probado todavía: si tienes uno, [cuéntanos qué tal](https://github.com/redfox7691/StyleM/issues).

Los volúmenes suelen necesitar un retoque en el instrumento. El proyecto es joven: críticas, ideas y canciones que salgan mal son bienvenidas.

## Cómo se usa

Antes de empezar, dos minutos de lectura: **[diez consejos para un buen estilo](https://redfox7691.github.io/StyleM/web/guida.html?lang=es)**.

1. Abre la [página](https://redfox7691.github.io/StyleM/) y arrastra un archivo MIDI.
2. Pulsa «Tocar». Los acordes salen de los botones, de la canción o de un teclado MIDI.
3. Si un fragmento no te convence, toca otro: el estilo cambia mientras suena. También eliges pistas, batería, fill, duración,
   Retrigger y Close; todo se puede deshacer.
4. Algunas canciones *son* su secuencia de acordes: elige «Secuencia original (Riff)» y se queda en el archivo; en el instrumento
   mantén un solo acorde.
5. «Descargar el estilo» y copia el archivo entre los User Styles del instrumento.

Teclas: 1-4 para los Arrangers, F para el fill, B para el break, espacio para empezar y parar.

La escucha sirve para elegir: los acordes los calcula la página y en el instrumento pueden sonar distintos.

## En tu ordenador

Con Python 3.9 o posterior, sin nada más:

```
python3 web.py                       # abre la página en el navegador
python3 m2s.py cancion.mid           # crea el estilo desde la línea de comandos
python3 m2s.py --help                # todas las opciones, en español
```

## Límites conocidos

- La tonalidad de la Intro 3 y del Ending 3 es una estimación: si suenan en otra, elige la correcta en los menús bajo el título.
- Si el MIDI no lleva letra, la melodía se adivina: si la voz acaba en el estilo, dale a su pista el papel «melodía».
- Los archivos MIDI con compases irregulares pueden salirse de la cuadrícula.
- Un estilo tiene un solo tempo: el que vale para la mayor parte de la canción. El compás es el del principio.

## Licencia

[GPL 3.0](LICENSE) o posterior: puedes usar, estudiar, modificar y redistribuir StyleM; si distribuyes una versión modificada, también
debe seguir siendo libre. Los estilos que creas son tuyos: la licencia es del programa, no de lo que produce. Siguen vigentes los
derechos de los autores de la canción y del archivo MIDI original.

Cómo razona el programa, el formato KST y las opciones de la ficha se explican en el [README en inglés](README.md).

Proyecto personal e independiente: Ketron, Event, EVM y Globe son nombres de Ketron, que no tiene nada que ver con StyleM.

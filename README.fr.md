# StyleM

[English](README.md) · [Italiano](README.it.md) · **Français** · [Deutsch](README.de.md) · [Español](README.es.md)

**Transforme un fichier MIDI en un fichier KST prêt à l'emploi sur les arrangeurs Ketron de la série Event.** Style + MIDI = StyleM.

**[Essayez-le tout de suite](https://redfox7691.github.io/StyleM/)** dans le navigateur : rien à installer, et vos fichiers MIDI restent sur votre ordinateur.

**Ce n'est pas magique : c'est vous qui choisissez.** La conversion entièrement automatique ne marche bien qu'avec des morceaux particulièrement
simples. Pour tous les autres, c'est une première proposition : écoutez les passages du morceau et choisissez à la main ceux de A, B, C
et D. Quelques minutes suffisent, et c'est de là que naît un bon style.

Donnez-lui un morceau, il vous rend un style complet : Arrangers A-D, Fills, Breaks, trois Intros et trois Endings. Ajustez-le
ensuite en quelques clics, en écoutant aussitôt le résultat, puis terminez-le sur l'instrument : sons, mixage et Real Chord.

L'idée : un style convient à beaucoup de morceaux justement parce qu'il a oublié l'harmonie de celui dont il vient. StyleM garde
le rythme, le registre et le dessin des parties, et ramène les notes aux degrés d'un accord de Do. Le morceau reste
reconnaissable dans l'Intro 3 et l'End 3.

**Langues.** Le programme, ses messages et les noms des accords existent en **français, italien, anglais, allemand et espagnol**. La page
démarre dans la langue du navigateur et on en change avec le menu en haut, même pendant qu'un style joue. Les traductions n'ont pas encore été
relues par des natifs : si une formulation vous paraît étrange, [dites-le-nous](https://github.com/redfox7691/StyleM/issues).

**Version.** Elle est indiquée en bas de la page (ou `python3 m2s.py --version`) : précisez-la quand vous signalez un problème.
[Ce qui a changé dans chaque version](https://redfox7691.github.io/StyleM/web/#novita).

**Instruments.** Essayé sur un EVM et sur un Event 61, avec plusieurs morceaux. Event X et Globe sont de la même famille et devraient
fonctionner de la même façon, mais personne ne les a encore essayés : si vous en avez un, [racontez-nous](https://github.com/redfox7691/StyleM/issues).

Les volumes demandent souvent une retouche sur l'instrument. Le projet est jeune : critiques, idées et morceaux ratés sont les bienvenus.

## Mode d'emploi

Avant de commencer, deux minutes de lecture : **[dix conseils pour un bon style](https://redfox7691.github.io/StyleM/web/guida.html?lang=fr)**.

1. Ouvrez la [page](https://redfox7691.github.io/StyleM/) et déposez un fichier MIDI.
2. Appuyez sur « Jouer ». Les accords viennent des boutons, du morceau ou d'un clavier MIDI.
3. Si un passage ne vous convainc pas, touchez-en un autre : le style change pendant qu'il joue. Vous choisissez aussi les pistes,
   la batterie, le fill, la longueur, Retrigger et Close ; tout peut être annulé.
4. Certains morceaux *sont* leur suite d'accords : choisissez « Suite d'origine (Riff) » et elle reste dans le fichier ; sur l'instrument,
   tenez un seul accord.
5. « Télécharger le style », puis copiez le fichier parmi les User Styles de l'instrument.

Touches : 1-4 pour les Arrangers, F pour le fill, B pour le break, espace pour démarrer et arrêter.

L'écoute sert à choisir : c'est la page qui calcule les accords, et l'instrument peut les jouer autrement.

## Sur votre ordinateur

Avec Python 3.9 ou plus récent, sans rien d'autre :

```
python3 web.py                       # ouvre la page dans le navigateur
python3 m2s.py morceau.mid           # crée le style en ligne de commande
python3 m2s.py --help                # toutes les options, en français
```

## Limites connues

- La tonalité de l'Intro 3 et de l'Ending 3 est estimée : si elles jouent dans une autre tonalité, choisissez la bonne dans les menus sous le titre.
- Si le MIDI n'a pas de paroles, la mélodie est devinée : si le chant se retrouve dans le style, donnez à sa piste le rôle « mélodie ».
- Les fichiers MIDI aux mesures irrégulières peuvent sortir de la grille.
- Un style n'a qu'un seul tempo : celui qui vaut pour la plus grande partie du morceau. La mesure est celle du début.

## Licence

[GPL 3.0](LICENSE) ou ultérieure : vous pouvez utiliser, étudier, modifier et redistribuer StyleM ; une version modifiée que vous
distribuez doit rester libre elle aussi. Les styles que vous créez sont à vous : la licence concerne le programme, pas ce qu'il
produit. Les droits des auteurs du morceau et du fichier MIDI d'origine restent valables.

Le raisonnement du programme, le format KST et les options de la fiche sont décrits dans le [README en anglais](README.md).

Projet personnel et indépendant : Ketron, Event, EVM et Globe sont des noms de Ketron, qui n'a aucun lien avec StyleM.

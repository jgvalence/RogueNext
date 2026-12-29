# La règle A et B pour toutes les cartes

29 décembre 2026 · Règles `2026-12-29.3` · [Première étape](README.md) · [Avant et après, carte par carte](ameliorations.md)

Les cartes de départ suivaient déjà une règle simple pour leurs deux améliorations. Elle vaut maintenant pour toutes les cartes.

## La règle

- **A** augmente les chiffres et n'ajoute rien.
- **B** garde environ la moitié de ce gain et ajoute un effet propre à la carte.
- **48 cartes à 2 Énergie ou plus** ont un autre choix : une amélioration coûte 1 Énergie de moins et ne change rien d'autre, la seconde garde le coût et renforce nettement la carte. La liste est `CHEAPER_UPGRADE` dans `src/game/engine/card-upgrades.ts`.

Une carte améliorée ne donne jamais moins que la carte de base, avec ou sans Encre. Un test le vérifie pour toutes les cartes.

Deux cartes s'écartent volontairement du plan d'origine :

- Offrande de sang, B : 2 Énergie si l'Encre est à 0, au lieu de 1. Avec 1, B aurait toujours valu moins que A.
- Mot maudit, B : ses 2 Encre arrivent après l'attaque, pour ne pas payer la carte elle-même.

Deux autres changements partent avec cette étape :

- Transe Vaudou applique 1 Poison avant de doubler celui de la cible.
- L'histoire « Traité de l'Énergie », qui donne de l'Encre, s'appelle maintenant « Traité de l'Encre ».

## Victoires

Deux pilotes automatiques jouent les mêmes parties avec les deux versions. Le premier joue une carte à la fois, le second prépare son tour entier. Ils comparent deux versions ; ils ne prévoient pas le taux de victoire d'une personne.

Pilote qui prépare ses tours, 4 séries, 1 600 parties par version :

|                | Règles `.2` | Règle A et B | Parties par version |
| -------------- | :---------: | :----------: | :-----------------: |
| **Ensemble**   |     80      |    **77**    |        1 600        |
| D0             |     90      |      88      |         320         |
| D1             |     78      |      75      |         640         |
| D2             |     77      |      72      |         640         |
| Scribe         |     68      |    **60**    |         400         |
| Bibliothécaire |     76      |      73      |         400         |
| Griot          |     87      |      88      |         400         |
| Fou            |     88      |      87      |         400         |

Pilote qui joue une carte à la fois, 2 séries, 800 parties par version :

|                | Règles `.2` | Règle A et B | Parties par version |
| -------------- | :---------: | :----------: | :-----------------: |
| **Ensemble**   |     60      |      59      |         800         |
| D0             |     83      |      75      |         160         |
| D1             |     59      |      58      |         320         |
| D2             |     50      |      51      |         320         |
| Scribe         |     48      |      44      |         200         |
| Bibliothécaire |     56      |      59      |         200         |
| Griot          |     68      |      70      |         200         |
| Fou            |     71      |      64      |         200         |

- Le jeu devient un peu plus dur, d'environ 3 points quand le pilote prépare ses tours. La courbe reste régulière : 88, 75, 72.
- Le Scribe perd 8 points, dont 11 en D2 (66 puis 55). C'était déjà le héros le plus faible. Il est remesuré à chaque étape, et son réglage viendra après les retraits et les nouveaux coûts.
- Les autres écarts par héros restent dans la marge d'erreur.

## Part de A et de B

Améliorations présentes dans les decks de fin de partie, règle A et B :

| Cartes                       | Une carte à la fois | Tour entier  |
| ---------------------------- | :-----------------: | :----------: |
| Cartes de départ             |      B : 100 %      |   B : 29 %   |
| Autres cartes                |      B : 50 %       | **B : 57 %** |
| Cartes avec un choix de coût |      B : 66 %       |   B : 18 %   |

- Pour les cartes ordinaires, l'objectif d'une part de B entre 35 et 65 % est atteint avec les deux pilotes.
- Pour les cartes avec un choix de coût, chaque pilote prend toujours le même : l'un la version moins chère, l'autre la plus forte. Aucun des deux ne juge ce choix comme une personne ; il faudra regarder les vraies parties.

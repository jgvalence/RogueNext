# Réserve d'Encre par héros et premières améliorations revues

29 décembre 2026 · Règles `2026-12-29.2`

Quatre changements : la réserve d'Encre dépend du héros, les améliorations des cartes de départ suivent une règle simple, cinq cartes à risque sont revues, et trois pouvoirs changent (Chhhut, Calligraphie, Venin). C'est le début d'un plan plus long sur les cartes, mené une étape à la fois.

Les chiffres viennent de deux pilotes automatiques. Le premier joue une carte à la fois, le second prépare son tour entier. Ils comparent deux versions ; ils ne prévoient pas le taux de victoire d'une personne.

## La réserve d'Encre

| Héros          | Avant | Maintenant |
| -------------- | :---: | :--------: |
| Scribe         |   5   |     5      |
| Bibliothécaire |   5   |     3      |
| Griot          |   5   |     3      |
| Fou            |   5   |     3      |

- But : donner de la valeur aux histoires et aux reliques qui ajoutent de l'Encre.
- La valeur est `startingInkMax` dans `src/game/data/characters.ts`.
- 3 est le minimum : « Réécrire » coûte 3 Encre. Changer la cible d'une attaque en coûte 4, et la fenêtre le dit quand la réserve est trop petite.
- « Chhhut », troisième pouvoir de la Bibliothécaire, passe de 6 à 4 Encre. Avec 3 de réserve, il restait hors de portée même avec le Papyrus d'Ani (+1). Aucun effet mesuré en D3 : 41 % de victoires avant comme après sur 80 parties pour le pilote qui joue une carte à la fois, 60 puis 58 % sur 40 parties pour l'autre.

### Victoires

D0 : 160 parties par case. D1 et D2 : 320 (marge de 5 points environ).

| Réserve                              | Pilote              | D0  | D1  | D2  |
| ------------------------------------ | ------------------- | :-: | :-: | :-: |
| 5 pour tous                          | une carte à la fois | 79  | 64  | 52  |
| 3, et 5 pour le Scribe (**retenue**) | une carte à la fois | 78  | 63  | 52  |
| 3 pour tous                          | une carte à la fois | 78  | 64  | 49  |
| 5 pour tous                          | tour entier         | 92  | 82  | 83  |
| 3, et 5 pour le Scribe (**retenue**) | tour entier         | 92  | 80  | 80  |
| 3 pour tous                          | tour entier         | 89  | 77  | 74  |

Par héros, de D0 à D2, en passant de 5 à 3 (200 parties par case, marge de 7 points environ) :

| Héros          | Une carte à la fois | Tour entier |
| -------------- | :-----------------: | :---------: |
| Scribe         |       49 → 45       |   70 → 54   |
| Bibliothécaire |       63 → 59       |   81 → 79   |
| Griot          |       73 → 68       |   94 → 93   |
| Fou            |       66 → 71       |   94 → 87   |

Le Scribe vit de son Encre et reste le héros le plus faible : il garde 5. Avec 3, la réserve est pleine pendant un quart à un tiers des tours, contre 4 à 10 % avec 5.

### Les histoires qui ajoutent de l'Encre

Papyrus d'Ani (+1 de réserve), D2, Bibliothécaire, Griot et Fou, 240 parties par case (marge de 5 à 6 points) :

| Réserve | Pilote              | Sans l'histoire | Avec l'histoire |
| :-----: | ------------------- | :-------------: | :-------------: |
|    5    | une carte à la fois |       57        |       55        |
|    3    | une carte à la fois |       54        |       54        |
|    5    | tour entier         |       84        |       83        |
|    3    | tour entier         |       79        |       82        |

- Avec 5, l'histoire n'apporte rien de visible. Avec 3, elle est vraiment utilisée : la Bibliothécaire dépense un quart d'Encre en plus par combat (4,0 puis 5,1, une carte à la fois) et joue plus de cartes encrées (0,97 puis 1,36).
- L'effet sur les victoires reste dans la marge d'erreur. C'est la Bibliothécaire qui en profite le plus quand elle prépare ses tours : 73 puis 80 %.

## Les améliorations des cartes de départ

La règle, pour les 15 cartes :

- **A** augmente les chiffres ou baisse le coût, et n'ajoute rien.
- **B** prend la moitié de ce gain, arrondie vers le bas, et ajoute un effet propre à la carte.

Avant, A augmentait les chiffres **et** ajoutait un bonus passe-partout (Encre, pioche ou retour de la défausse). B laissait la carte telle quelle et ajoutait un effet : A gagnait presque toujours. Sur les choix enregistrés, les joueurs ont pris 27 fois A et 4 fois B en 7 parties.

| Carte             | A avant                                        | A maintenant           | B maintenant                                                      |
| ----------------- | ---------------------------------------------- | ---------------------- | ----------------------------------------------------------------- |
| Frappe            | 12 dégâts, 1 Encre                             | 12 dégâts              | 10 dégâts, améliore une carte en main                             |
| Défense           | 9 Armure, reprend une carte défaussée          | 9 Armure               | 7 Armure, améliore une carte en main                              |
| Tracé Tranchant   | 10 dégâts (+6), 1 Encre                        | 11 dégâts (+6)         | 9 dégâts (+5), améliore une carte en main                         |
| Parchemin de Soin | 6 Armure, 2 Encre, reprend une carte défaussée | 7 Armure, 3 Encre      | 5 Armure, 2 Encre, conserve une carte                             |
| Annotation        | Coût 0, pioche 1                               | Coût 0                 | Coût 1, copie en main la dernière carte jouée                     |
| Catalogue         | Pioche 4, défausse 1, 2 Encre                  | Pioche 4, défausse 1   | Pioche 3, défausse 1, remet une carte sur la pioche               |
| Chuchotement      | 3 Faible, pioche 1                             | 3 Faible               | 2 Faible, 1 Armure par Faible sur les ennemis                     |
| Marque-Page       | Archive et pioche 2, 2 Encre                   | Archive et pioche 2    | Archive et pioche 1, reprend une carte défaussée                  |
| Piqûre            | 8 dégâts, 4 Poison, pioche 1                   | 9 dégâts, 4 Poison     | 7 dégâts, 3 Poison, étend Poison et Saignement aux autres ennemis |
| Rythme Mortel     | 5 dégâts, 4 Saignement, pioche 1               | 5 dégâts, 4 Saignement | 4 dégâts, 3 Saignement, 1 dégât par Poison et Saignement          |
| Masque de Bois    | 10 Armure, 2 Faible                            | 10 Armure, 2 Faible    | 9 Armure, 1 Faible, conserve une carte                            |
| Frappe Folle      | 3 dégâts par Encre, 4 si la cible est Faible   | 3 dégâts par Encre     | 2 dégâts par Encre, 6 Armure si l'Énergie tombe à 0               |
| Soif de Puissance | 3 Énergie, 2 Encre                             | 3 Énergie              | 2 Énergie, 2 de plus si l'Encre est à 0                           |
| Rage Aveugle      | 3 Force, 6 dégâts, 1 Encre                     | 3 Force, 6 dégâts      | 2 Force, 5 dégâts, 1 Énergie empruntée                            |
| Coup de Grâce     | 15 dégâts, 1 Encre                             | 15 dégâts              | 12 dégâts, 2 de plus par carte épuisée                            |

Soif de Puissance garde 2 Énergie en B : avec 1 seule, B aurait toujours valu moins que A.

## Cinq cartes à risque

Seule leur amélioration A change.

| Carte                | A avant                                                     | A maintenant                                       |
| -------------------- | ----------------------------------------------------------- | -------------------------------------------------- |
| Saga du sang         | Pioche 2, 2 Énergie, reprend une carte défaussée            | Pioche 3, 1 Énergie                                |
| Index des échos      | Pioche 3, 1 Énergie, remet une carte sur la pioche, 2 Encre | Pioche 3, 1 Énergie, remet une carte sur la pioche |
| Mot maudit           | Coût 1, pioche 1                                            | Coût 1                                             |
| Rituel Interdit      | 8 Poison, 5 Saignement, sans Épuisement                     | 11 Poison, 7 Saignement, avec Épuisement           |
| Concentration Totale | 3 Force, sans Épuisement                                    | 4 Force, avec Épuisement                           |

- Saga du sang et Index des échos ne sont pas passées en Épuisement. Une boucle sans fin demande un deck de 8 à 10 cartes et deux exemplaires de la même carte ; or une carte rare n'est pas proposée deux fois.
- Vers d'Arès ne change pas : les mesures sont dans [les retours du 27/12](../retours-d0-2026-12-27/README.md#vers-darès).

## Victoires après le changement de cartes

Même réserve d'Encre dans les deux versions ; seules les cartes changent. Scribe : 80, 160 et 160 parties par case ; autres héros : 40, 80 et 80 (marge de 8 à 15 points par case). La dernière colonne est la plus sûre : 400 parties pour le Scribe, 200 pour les autres.

| Héros          | Pilote              |   D0    |   D1    |   D2    | De D0 à D2  |
| -------------- | ------------------- | :-----: | :-----: | :-----: | :---------: |
| Scribe         | une carte à la fois | 71 → 68 | 48 → 44 | 37 → 41 |   48 → 48   |
| Bibliothécaire | une carte à la fois | 85 → 85 | 59 → 55 | 46 → 41 |   59 → 56   |
| Griot          | une carte à la fois | 75 → 83 | 68 → 78 | 64 → 74 |   68 → 77   |
| Fou            | une carte à la fois | 83 → 93 | 78 → 69 | 59 → 63 |   71 → 71   |
| Scribe         | tour entier         | 83 → 73 | 63 → 56 | 70 → 63 | **70 → 62** |
| Bibliothécaire | tour entier         | 95 → 93 | 79 → 74 | 71 → 75 |   79 → 78   |
| Griot          | tour entier         | 98 → 93 | 94 → 90 | 90 → 90 |   93 → 91   |
| Fou            | tour entier         | 88 → 90 | 86 → 88 | 88 → 85 |   87 → 87   |

- Pour les trois autres héros ensemble, les écarts restent dans la marge : 66 → 68 % et 86 → 85 % (600 parties par version).
- Le Scribe perd environ 7 points quand le pilote prépare ses tours. L'écart dépasse le hasard habituel (278 victoires contre 248 sur 400), mais de peu.

### Calligraphie à 2 Encre

Pour compenser, Calligraphie, le premier pouvoir du Scribe, passe de 3 à 2 Encre. Pilote qui prépare ses tours, D1 et D2, 320 parties par version :

| Version                                    | Victoires |
| ------------------------------------------ | :-------: |
| Anciennes cartes                           |   66 %    |
| Nouvelles cartes                           |   59 %    |
| Nouvelles cartes et Calligraphie à 2 Encre |   63 %    |

Le pouvoir sert trois fois plus souvent (0,12 puis 0,37 fois par combat). Le gain de 4 points reste dans la marge d'erreur. La cause de la baisse n'est pas établie : les cartes améliorées pendant un combat ne l'expliquent pas, la Bibliothécaire en a autant et n'a rien perdu.

### Part de A et de B

Améliorations présentes dans les decks de fin de partie, pilote qui prépare ses tours :

| Cartes                  |        Avant        |     Maintenant      |
| ----------------------- | :-----------------: | :-----------------: |
| Les 15 cartes de départ |   85 A, 0 B (0 %)   |  46 A, 18 B (28 %)  |
| Les autres cartes       | 689 A, 477 B (41 %) | 709 A, 468 B (40 %) |

- L'objectif d'une part de B entre 35 et 65 % n'est pas atteint sur les cartes de départ, et ces pilotes ne peuvent pas vraiment le juger : ils donnent une note fixe à chaque version, donc ils prennent toujours la même pour une carte donnée. Les 18 B sont tous des Rythme Mortel.
- Le pilote qui joue une carte à la fois n'améliore presque plus de carte de départ (323 avant, 3 maintenant). Il place ses améliorations sur les cartes trouvées en route, dont l'amélioration A garde encore son bonus passe-partout. Cet écart disparaîtra quand toutes les cartes suivront la règle.
- Seuls les choix de vraies personnes diront si B est devenu tentant.

## Venin, le premier pouvoir du Griot

Le Griot est loin devant les autres, surtout en D4 (80 parties par case, marge de 9 à 11 points) :

| Pilote, en D4       | Scribe | Bibliothécaire | Griot | Fou |
| ------------------- | :----: | :------------: | :---: | :-: |
| Une carte à la fois |   18   |       28       |  61   | 23  |
| Tour entier         |   38   |       35       |  78   | 63  |

Venin coûtait 2 Encre pour 4 Poison sur tous les ennemis, soit 10 dégâts par ennemi sans tenir compte de l'Armure. Encre Noire, au Scribe, coûte 4 Encre pour 10 dégâts au plus. Trois versions plus faibles ont été mesurées, 80 parties par case :

| Venin                               | Une carte, D1 | Une carte, D2 | Une carte, D4 | Tour, D2 | Tour, D4 |
| ----------------------------------- | :-----------: | :-----------: | :-----------: | :------: | :------: |
| 2 Encre, 4 Poison (avant)           |      78       |      74       |      61       |    90    |    78    |
| **2 Encre, 3 Poison** (**retenue**) |      70       |      57       |      55       |    86    |    71    |
| 3 Encre, 4 Poison                   |      76       |      61       |      30       |    84    |    59    |
| 3 Encre, 3 Poison                   |      70       |      73       |      38       |    90    |    64    |

- À 3 Encre, Venin prend toute la réserve : le Griot utilise ses pouvoirs deux fois moins, et perd 14 à 31 points en D4.
- La version retenue garde le pouvoir utile à chaque combat. Elle ne suffit pas à ramener le Griot au niveau des autres en D4 : le reste de ses cartes est à revoir.

### Reprise du 2 janvier 2027 (règles `2027-01-02.3`)

Retour d'un joueur : Venin reste trop fort. Dans sa partie de Griot en D0, il s'en est servi 14 fois et n'a jamais pris les deux autres pouvoirs, au même prix. Quatre versions remesurées, pilote qui prévoit le tour entier, 80 parties par case (marge de 7 à 11 points) :

| Venin                               | D0  | D2  | D4  |
| ----------------------------------- | :-: | :-: | :-: |
| 2 Encre, 3 Poison (avant)           | 90  | 59  | 41  |
| 2 Encre, 2 Poison                   | 89  | 58  | 43  |
| 3 Encre, 3 Poison                   | 81  | 51  | 40  |
| **3 Encre, 2 Poison** (**retenue**) | 80  | 55  | 40  |

Le prix compte plus que le nombre de Poison. La chute mesurée en D4 le 29 décembre à 3 Encre ne se reproduit pas : les cartes et les héros ont changé depuis. Les quatre héros avec ces règles :

| Victoires (%) | Scribe | Bibliothécaire | Griot | Fou |
| ------------- | :----: | :------------: | :---: | :-: |
| D0            |   81   |      100       |  80   | 84  |
| D2            |   53   |       63       |  55   | 68  |
| D4            |   39   |       61       |  40   | 41  |

## Contrôles automatiques

`src/game/__tests__/card-fairness.test.ts` signale :

- une carte battue sur tous les points par une autre, aussi courante ou plus courante. 21 cartes le sont aujourd'hui ; la liste ne peut que raccourcir ;
- une amélioration A qui augmente les chiffres **et** ajoute un bonus passe-partout. 203 cartes hors de ce lot le font encore ; le nombre ne peut que baisser.

## Suite prévue

1. La même règle pour toutes les autres cartes : faite, avec les règles `2026-12-29.3` ([mesures](regle-a-b.md)).
2. Le retrait des cartes battues ou en double, les Pouvoirs qui durent et les Dossiers refaits : faits, avec les règles `2026-12-29.4` ([mesures](cartes-refaites.md)).
3. Les cartes plus chères, le coût variable et la contrepartie des reliques d'Énergie : faits, avec les règles `2026-12-29.5` ([mesures](cartes-cheres.md)).
4. 17 nouvelles cartes et leurs illustrations : faites, avec les règles `2026-12-29.6` ([détail et mesures](nouvelles-cartes.md)).
5. L'équilibrage par héros, dix histoires, deux Pouvoirs rares et le réglage de la D3 à la D5 : faits, avec les règles `2026-12-30.1` ([mesures](heros.md), [histoires](histoires.md)).

Chaque étape est mesurée avant la suivante.

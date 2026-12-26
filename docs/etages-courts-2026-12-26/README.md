# Étages de 8 salles : quatre réglages comparés

26 décembre 2026 · 47 638 parties simulées · Toutes les valeurs, étage par étage : [detail.csv](detail.csv)

**Des quatre réglages, le 4 (progression réduite, boss allégés) est le meilleur compromis : c'est celui qui s'éloigne le moins des victoires du jeu actuel. Aucun des quatre n'atteint les trois objectifs.** Une retouche du 4 s'en approche davantage, à victoires presque égales (43 % et 42 % sur les mêmes départs, 50 % pour le jeu actuel) : boss à −25 % de PV à l'étage 1 mais −15 % seulement ensuite, et plafond des coups à 14 au lieu de 8 pour les trois boss qui en ont un.

Ce sont des parties jouées par un pilote automatique. Elles servent à comparer des réglages entre eux, pas à prévoir le taux de victoire d'une personne.

## Version codée

La 4 retouchée est codée depuis le 26 décembre 2026, avec le reste de l'étape C. Les mêmes 3 012 départs, rejoués avec le code final :

| Réglage                | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) | Boss en 4 à 6 tours (%) |
| ---------------------- | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: | :---------------------: |
| 4 retouchée, à l'essai |  82 / 65 / 42   | 3,3 / 3,2 / 3,2  | 40 / 43 / 50 | 5,9 / 5,0 / 4,6 |  94 / 93 / 90   |        7 / 9 / 10        |      49 / 53 / 54       |
| Version codée          |  83 / 67 / 46   | 3,3 / 3,2 / 3,2  | 40 / 41 / 50 | 5,8 / 5,1 / 4,6 |  94 / 92 / 89   |        7 / 9 / 9         |      49 / 53 / 54       |

Victoires par difficulté, deck encre / deck ordinaire, en % :

| Réglage                |   D0    |   D1    |   D2    |   D3    |   D4   |   D5   |
| ---------------------- | :-----: | :-----: | :-----: | :-----: | :----: | :----: |
| 4 retouchée, à l'essai | 83 / 92 | 52 / 74 | 51 / 60 | 19 / 37 | 6 / 20 | 2 / 9  |
| Version codée          | 88 / 95 | 56 / 79 | 54 / 67 | 25 / 40 | 8 / 21 | 2 / 13 |

La version codée gagne 46 % des parties au lieu de 42 %. Environ 2 points viennent de la relique garantie du premier étage : le simulateur la joue désormais, alors que la comparaison ci-dessous l'ignore. Un chemin sur deux environ la croisait avec 16 salles, deux sur trois avec 8.

## Ce qui est comparé

| Réglage     | Hausse des ennemis par étage      | Boss                                                                        |
| ----------- | --------------------------------- | --------------------------------------------------------------------------- |
| 1           | +15 % PV, +18 % dégâts (actuelle) | Actuels                                                                     |
| 2           | +15 % PV, +18 % dégâts (actuelle) | −25 % PV, −15 % dégâts                                                      |
| 3           | +9 % PV, +11 % dégâts (réduite)   | Actuels                                                                     |
| 4           | +9 % PV, +11 % dégâts (réduite)   | −25 % PV, −15 % dégâts                                                      |
| 4 retouchée | +9 % PV, +11 % dégâts (réduite)   | −25 % PV à l'étage 1, −15 % ensuite ; −15 % dégâts ; plafond des coups à 14 |

Les cinq partagent le reste de l'étape C : 3 étages de 8 salles, gardien de l'antichambre renforcé une fois sur deux (PV ×1,8, dégâts ×1,3) et seul à donner une relique, une seule relique achetée par visite chez le marchand. Ils incluent aussi deux corrections de l'étape B : Pierre d'encre résonante et Garde olympienne. Le « jeu actuel » a 16 salles par étage et aucun de ces changements.

Chaque réglage a joué 1 504 parties par difficulté : 500 avec le deck encre (Scribe), 500 avec un deck ordinaire (125 par héros) et 504 avec huit autres builds. La version retouchée et le jeu actuel en ont joué 502 (250 encre, 252 ordinaire). Les départs sont les mêmes pour tous.

## Résultats par étage

Decks encre et ordinaire, D0 à D5 réunis. Chaque case donne : étage 1 / étage 2 / étage 3.

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) | Boss en 4 à 6 tours (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: | :---------------------: |
| 1. Progression actuelle, boss actuels |   6 000 |  66 / 42 / 20   | 3,3 / 3,1 / 3,2  | 46 / 47 / 56 | 7,5 / 5,8 / 5,3 |  93 / 93 / 89   |        1 / 4 / 5         |      45 / 56 / 55       |
| 2. Progression actuelle, boss allégés |   6 000 |  80 / 58 / 32   | 3,3 / 3,2 / 3,3  | 41 / 45 / 56 | 6,6 / 5,1 / 4,6 |  94 / 92 / 88   |       5 / 10 / 10        |      46 / 50 / 51       |
| 3. Progression réduite, boss actuels  |   6 000 |  66 / 47 / 28   | 3,3 / 3,0 / 3,1  | 46 / 44 / 50 | 7,5 / 5,8 / 5,1 |  93 / 94 / 90   |        1 / 5 / 6         |      45 / 53 / 55       |
| 4. Progression réduite, boss allégés  |   6 000 |  80 / 63 / 44   | 3,3 / 3,1 / 3,2  | 41 / 40 / 50 | 6,6 / 4,9 / 4,5 |  94 / 91 / 88   |       5 / 12 / 12        |      46 / 48 / 49       |
| 4 retouchée                           |   3 012 |  82 / 65 / 42   | 3,3 / 3,2 / 3,2  | 40 / 43 / 50 | 5,9 / 5,0 / 4,6 |  94 / 93 / 90   |        7 / 9 / 10        |      49 / 53 / 54       |
| Jeu actuel, 16 salles                 |   3 012 |  86 / 70 / 50   | 2,6 / 2,6 / 2,7  | 47 / 50 / 67 | 5,7 / 4,5 / 4,2 |  94 / 91 / 89   |       7 / 11 / 11        |      53 / 50 / 53       |

- **Étage passé** : part de toutes les parties commencées. À l'étage 3, c'est la victoire.
- **PV perdus** : sur tout l'étage, boss compris, pour les parties qui le passent.
- **Tours par combat** : combats ordinaires et élites, sans le boss.
- **Phase 2 vue** : le boss a joué au moins un coup après être passé sous la moitié de ses PV.

## Victoires par difficulté

Deck encre / deck ordinaire, en %.

| Réglage                               |   D0    |   D1    |   D2    |   D3    |   D4    |   D5   |
| ------------------------------------- | :-----: | :-----: | :-----: | :-----: | :-----: | :----: |
| 1. Progression actuelle, boss actuels | 52 / 76 | 15 / 37 | 13 / 27 | 3 / 12  |  1 / 5  | 0 / 2  |
| 2. Progression actuelle, boss allégés | 70 / 86 | 37 / 62 | 30 / 44 | 11 / 23 | 3 / 11  | 2 / 6  |
| 3. Progression réduite, boss actuels  | 65 / 83 | 25 / 52 | 24 / 40 | 6 / 20  | 3 / 13  | 1 / 4  |
| 4. Progression réduite, boss allégés  | 83 / 92 | 51 / 76 | 50 / 60 | 25 / 38 | 9 / 26  | 2 / 11 |
| 4 retouchée                           | 83 / 92 | 52 / 74 | 51 / 60 | 19 / 37 | 6 / 20  | 2 / 9  |
| Jeu actuel, 16 salles                 | 92 / 97 | 78 / 82 | 55 / 64 | 37 / 45 | 18 / 22 | 5 / 10 |

Sur les 13 couples héros et build, le réglage 4 est toujours premier et le réglage 1 toujours dernier.

## Les trois objectifs

**Plus de PV perdus à l'étage 3 qu'à l'étage 2 : atteint partout.** Mesuré dans les mêmes parties gagnées :

| Réglage                               | Étage 2 | Étage 3 | Parties gagnées |
| ------------------------------------- | ------: | ------: | --------------: |
| 1. Progression actuelle, boss actuels |   32 PV |   56 PV |            1217 |
| 2. Progression actuelle, boss allégés |   30 PV |   56 PV |            1922 |
| 3. Progression réduite, boss actuels  |   32 PV |   50 PV |            1685 |
| 4. Progression réduite, boss allégés  |   30 PV |   50 PV |            2611 |
| 4 retouchée                           |   31 PV |   50 PV |            1267 |
| Jeu actuel, 16 salles                 |   35 PV |   67 PV |            1519 |

**Boss en 4 à 6 tours : atteint aux étages 2 et 3, pas à l'étage 1.** Trois boss y durent bien plus longtemps que les autres, et ce sont les trois qui limitent chaque coup à 8 dégâts. Leurs PV y sont pour peu : les alléger de 25 % ne retire qu'un ou deux tours. Tours moyens à l'étage 1 :

| Réglage                               | Gardien de chapitre | Ombre de Cernunnos | Quetzalcóatl | Les 15 autres |
| ------------------------------------- | :-----------------: | :----------------: | :----------: | :-----------: |
| 1. Progression actuelle, boss actuels |        10,3         |        12,0        |     10,1     |      6,6      |
| 2. Progression actuelle, boss allégés |         9,5         |        9,9         |     8,8      |      5,8      |
| 3. Progression réduite, boss actuels  |        10,3         |        12,0        |     10,1     |      6,6      |
| 4. Progression réduite, boss allégés  |         9,5         |        9,9         |     8,8      |      5,8      |
| 4 retouchée                           |         6,3         |        5,6         |     5,9      |      5,8      |
| Jeu actuel, 16 salles                 |         7,9         |        6,3         |     8,4      |      5,0      |

Les vraies parties confirment pour le Gardien de chapitre : 6, 9, 10, 18 et 20 tours.

Tous boss confondus, la moyenne de l'étage 1 passe de 6,6 tours avec le réglage 4 à 5,9 avec la version retouchée : le plafond à 14 ramène ces trois boss au niveau des autres.

**Phase 2 presque toujours vue : pas tout à fait.** Les quatre réglages donnent la même valeur, environ 92 %. La version retouchée monte à 93 %, et à 95 % sans le Fou.

## Le Fou, un cas à part

Deck ordinaire. Chaque case donne : tours par boss, phase 2 vue, boss tué au tour 1 ou 2.

| Réglage                               |        Scribe        |    Bibliothécaire    |        Griot         |          Fou          |
| ------------------------------------- | :------------------: | :------------------: | :------------------: | :-------------------: |
| 1. Progression actuelle, boss actuels | 7,0 tours, 94 %, 1 % | 7,9 tours, 96 %, 1 % | 4,7 tours, 95 %, 1 % | 4,3 tours, 85 %, 17 % |
| 2. Progression actuelle, boss allégés | 5,9 tours, 95 %, 3 % | 6,8 tours, 96 %, 3 % | 4,0 tours, 93 %, 5 % | 3,5 tours, 76 %, 37 % |
| 3. Progression réduite, boss actuels  | 6,8 tours, 95 %, 1 % | 7,8 tours, 96 %, 1 % | 4,7 tours, 96 %, 1 % | 4,2 tours, 84 %, 21 % |
| 4. Progression réduite, boss allégés  | 5,8 tours, 95 %, 4 % | 6,6 tours, 95 %, 5 % | 3,9 tours, 93 %, 6 % | 3,4 tours, 74 %, 40 % |
| 4 retouchée                           | 5,6 tours, 96 %, 2 % | 6,3 tours, 96 %, 4 % | 4,1 tours, 95 %, 5 % | 3,2 tours, 75 %, 41 % |
| Jeu actuel, 16 salles                 | 4,9 tours, 93 %, 8 % | 5,5 tours, 95 %, 5 % | 4,0 tours, 94 %, 6 % | 3,4 tours, 76 %, 36 % |

Le Fou double les dégâts de sa prochaine carte pour 1 Encre : il tue 40 % des boss au tour 1 ou 2 avec le réglage 4, contre 36 % aujourd'hui. Le format court ne crée donc pas ce problème. Aucune des vraies parties lues ne se joue avec lui.

Un verrou de phase (le boss ne peut pas descendre sous la moitié de ses PV avant d'avoir joué) a été essayé de D0 à D2, sur 1 506 mêmes départs et une version très proche (boss à −15 % de PV partout, plafond à 12) : phase 2 vue de 94 à 98 %, boss tués au tour 1 ou 2 de 8 à 2 %. Mais les boss de l'étage 1 passent de 6,6 à 8,5 tours, et les victoires de 69 à 61 %.

## Le deck encre

Il perd plus que les autres dans le format court, surtout en D1 : le boss de l'étage 1 y arrive après 7 salles au lieu de 15, face à un deck à peine construit. La correction de la Pierre d'encre et de la Garde olympienne n'y change rien. Victoires en %, D0 / D1 / D2 / D3 :

| Deck encre                             | D0 / D1 / D2 / D3 |
| -------------------------------------- | :---------------: |
| Jeu actuel, 16 salles                  | 92 / 78 / 55 / 37 |
| 4 retouchée, sans ces deux corrections | 83 / 53 / 50 / 18 |
| 4 retouchée                            | 83 / 52 / 51 / 19 |

## Limites

- Le pilote joue mieux qu'un débutant et choisit ses chemins au hasard.
- D0 est mesuré dans sa version douce, celle d'avant la première victoire. À partir de D1, le compte a les améliorations permanentes qu'il aurait à ce niveau.
- En D4 et D5, peu de parties arrivent à l'étage 3 : les valeurs y sont moins sûres. Un tiret remplace les cases de moins de 20 boss.
- La relique garantie du premier étage (3e salle) n'est simulée que dans la version codée.
- Les changements de l'étape A (PV exacts, royaume fini non reproposé) ne sont pas dans cette copie du jeu.

## Détail par difficulté

Chaque case donne : étage 1 / étage 2 / étage 3.

### D0

**Deck encre**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  93 / 84 / 52   | 1,9 / 2,8 / 3,4  | 20 / 34 / 52 | 9,6 / 6,3 / 5,9 |  97 / 96 / 95   |        0 / 1 / 2         |
| 2. Progression actuelle, boss allégés |     500 |  97 / 91 / 70   | 1,9 / 2,8 / 3,4  | 15 / 27 / 46 | 8,6 / 5,8 / 4,9 |  94 / 92 / 91   |        1 / 6 / 4         |
| 3. Progression réduite, boss actuels  |     500 |  93 / 85 / 65   | 1,9 / 2,7 / 3,2  | 20 / 30 / 43 | 9,6 / 6,2 / 5,7 |  97 / 95 / 96   |        0 / 1 / 2         |
| 4. Progression réduite, boss allégés  |     500 |  97 / 94 / 83   | 1,9 / 2,7 / 3,3  | 15 / 23 / 36 | 8,6 / 5,4 / 4,8 |  94 / 92 / 92   |        1 / 9 / 7         |
| 4 retouchée                           |     250 |  100 / 96 / 83  | 1,9 / 2,7 / 3,3  | 11 / 24 / 35 | 6,3 / 5,2 / 4,9 |  92 / 93 / 94   |        2 / 5 / 4         |
| Jeu actuel, 16 salles                 |     250 |  99 / 98 / 92   | 1,5 / 2,3 / 2,8  | 11 / 19 / 39 | 7,2 / 4,2 / 4,2 |  93 / 88 / 89   |       1 / 11 / 10        |

**Deck ordinaire**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  98 / 95 / 76   | 1,7 / 2,3 / 2,7  | 15 / 25 / 40 | 6,5 / 4,8 / 4,7 |  92 / 88 / 89   |       6 / 13 / 11        |
| 2. Progression actuelle, boss allégés |     500 |  99 / 97 / 86   | 1,7 / 2,3 / 2,6  | 10 / 22 / 35 | 5,4 / 4,1 / 3,9 |  86 / 82 / 83   |       13 / 22 / 18       |
| 3. Progression réduite, boss actuels  |     500 |  98 / 96 / 83   | 1,7 / 2,2 / 2,6  | 15 / 22 / 32 | 6,5 / 4,7 / 4,3 |  92 / 89 / 87   |       6 / 14 / 15        |
| 4. Progression réduite, boss allégés  |     500 |  99 / 98 / 92   | 1,7 / 2,2 / 2,5  | 10 / 19 / 30 | 5,4 / 4,1 / 3,9 |  86 / 81 / 80   |       13 / 25 / 25       |
| 4 retouchée                           |     252 |  100 / 99 / 92  | 1,7 / 2,3 / 2,5  | 9 / 19 / 29  | 4,6 / 3,7 / 3,7 |  83 / 84 / 82   |       16 / 21 / 23       |
| Jeu actuel, 16 salles                 |     252 | 100 / 100 / 97  | 1,3 / 1,9 / 2,2  | 9 / 20 / 37  | 4,6 / 3,6 / 3,5 |  85 / 84 / 84   |       9 / 17 / 16        |

**Autres builds**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     504 |  96 / 91 / 69   | 1,7 / 2,5 / 3,0  | 17 / 26 / 39 | 7,9 / 5,6 / 5,4 |  94 / 89 / 87   |       5 / 13 / 13        |
| 2. Progression actuelle, boss allégés |     504 |  99 / 97 / 84   | 1,7 / 2,5 / 2,9  | 12 / 20 / 37 | 6,6 / 4,4 / 4,4 |  85 / 81 / 80   |       11 / 22 / 19       |
| 3. Progression réduite, boss actuels  |     504 |  96 / 94 / 82   | 1,7 / 2,4 / 2,8  | 17 / 23 / 34 | 7,9 / 5,3 / 5,3 |  94 / 88 / 88   |       5 / 14 / 13        |
| 4. Progression réduite, boss allégés  |     504 |  99 / 97 / 92   | 1,7 / 2,4 / 2,8  | 12 / 17 / 31 | 6,6 / 4,3 / 4,4 |  85 / 81 / 82   |       11 / 24 / 21       |

### D1

**Deck encre**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  64 / 38 / 15   | 2,7 / 3,3 / 3,8  | 48 / 55 / 69 | 8,3 / 6,5 / 6,0 |  95 / 92 / 85   |        0 / 1 / 1         |
| 2. Progression actuelle, boss allégés |     500 |  82 / 65 / 37   | 2,7 / 3,3 / 3,8  | 38 / 48 / 64 | 7,6 / 6,1 / 5,3 |  98 / 97 / 94   |        1 / 1 / 1         |
| 3. Progression réduite, boss actuels  |     500 |  64 / 44 / 25   | 2,7 / 3,1 / 3,7  | 48 / 49 / 62 | 8,3 / 6,8 / 6,2 |  95 / 94 / 95   |        0 / 1 / 0         |
| 4. Progression réduite, boss allégés  |     500 |  82 / 71 / 51   | 2,7 / 3,2 / 3,8  | 38 / 40 / 58 | 7,6 / 5,9 / 5,5 |  98 / 97 / 94   |        1 / 2 / 4         |
| 4 retouchée                           |     250 |  86 / 74 / 52   | 2,7 / 3,1 / 3,6  | 36 / 41 / 57 | 6,8 / 5,8 / 5,6 |  98 / 98 / 96   |        2 / 1 / 2         |
| Jeu actuel, 16 salles                 |     250 |  94 / 88 / 78   | 1,8 / 2,5 / 2,9  | 33 / 40 / 62 | 6,2 / 5,3 / 4,9 |  99 / 97 / 97   |        2 / 5 / 2         |

**Deck ordinaire**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  80 / 62 / 37   | 2,2 / 2,7 / 3,0  | 37 / 44 / 61 | 6,7 / 5,8 / 5,4 |  98 / 94 / 92   |        2 / 3 / 4         |
| 2. Progression actuelle, boss allégés |     500 |  91 / 83 / 62   | 2,2 / 2,8 / 3,2  | 29 / 40 / 62 | 5,7 / 5,0 / 4,8 |  96 / 94 / 91   |        7 / 11 / 8        |
| 3. Progression réduite, boss actuels  |     500 |  80 / 69 / 52   | 2,2 / 2,6 / 3,0  | 37 / 40 / 51 | 6,7 / 5,8 / 5,2 |  98 / 95 / 92   |        2 / 4 / 4         |
| 4. Progression réduite, boss allégés  |     500 |  91 / 87 / 76   | 2,2 / 2,7 / 3,0  | 29 / 34 / 50 | 5,7 / 4,9 / 4,5 |  96 / 92 / 91   |       7 / 12 / 12        |
| 4 retouchée                           |     252 |  93 / 87 / 74   | 2,2 / 2,8 / 3,0  | 28 / 35 / 50 | 5,1 / 5,0 / 4,9 |  96 / 91 / 95   |       8 / 12 / 10        |
| Jeu actuel, 16 salles                 |     252 |  98 / 95 / 82   | 1,6 / 2,1 / 2,5  | 27 / 37 / 70 | 5,0 / 4,5 / 4,2 |  93 / 91 / 89   |       12 / 11 / 13       |

**Autres builds**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     504 |  79 / 56 / 25   | 2,4 / 3,1 / 3,5  | 42 / 47 / 60 | 7,7 / 6,5 / 6,0 |  97 / 95 / 87   |        2 / 3 / 5         |
| 2. Progression actuelle, boss allégés |     504 |  92 / 80 / 57   | 2,4 / 3,2 / 3,6  | 32 / 39 / 58 | 6,4 / 6,0 / 5,5 |  93 / 93 / 92   |        8 / 8 / 9         |
| 3. Progression réduite, boss actuels  |     504 |  79 / 59 / 41   | 2,4 / 3,0 / 3,3  | 42 / 41 / 52 | 7,7 / 6,5 / 6,2 |  97 / 94 / 95   |        2 / 4 / 5         |
| 4. Progression réduite, boss allégés  |     504 |  92 / 85 / 71   | 2,4 / 3,0 / 3,5  | 32 / 33 / 51 | 6,4 / 5,7 / 5,3 |  93 / 94 / 93   |        8 / 9 / 10        |

### D2

**Deck encre**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  65 / 35 / 13   | 3,3 / 3,7 / 3,9  | 45 / 55 / 73 | 8,5 / 6,6 / 6,4 |  96 / 93 / 93   |        0 / 0 / 1         |
| 2. Progression actuelle, boss allégés |     500 |  83 / 68 / 30   | 3,3 / 3,8 / 4,1  | 36 / 51 / 70 | 7,7 / 5,8 / 5,4 |  98 / 97 / 92   |        2 / 3 / 6         |
| 3. Progression réduite, boss actuels  |     500 |  65 / 44 / 24   | 3,3 / 3,6 / 3,8  | 45 / 52 / 63 | 8,5 / 6,6 / 6,2 |  96 / 97 / 97   |        0 / 0 / 1         |
| 4. Progression réduite, boss allégés  |     500 |  83 / 73 / 50   | 3,3 / 3,6 / 3,8  | 36 / 41 / 58 | 7,7 / 5,5 / 4,9 |  98 / 95 / 92   |        2 / 6 / 7         |
| 4 retouchée                           |     250 |  87 / 75 / 51   | 3,3 / 3,7 / 3,9  | 36 / 44 / 61 | 7,0 / 5,7 / 5,4 |  97 / 97 / 98   |        3 / 2 / 5         |
| Jeu actuel, 16 salles                 |     250 |  91 / 82 / 55   | 2,4 / 2,9 / 3,2  | 37 / 51 / 74 | 6,4 / 5,5 / 4,5 |  96 / 95 / 94   |        3 / 5 / 9         |

**Deck ordinaire**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  80 / 61 / 27   | 2,6 / 3,0 / 3,1  | 39 / 50 / 66 | 6,7 / 5,4 / 5,2 |  97 / 96 / 92   |        3 / 5 / 9         |
| 2. Progression actuelle, boss allégés |     500 |  91 / 79 / 44   | 2,6 / 3,0 / 3,1  | 30 / 44 / 66 | 5,7 / 4,7 / 4,5 |  93 / 91 / 88   |       10 / 14 / 16       |
| 3. Progression réduite, boss actuels  |     500 |  80 / 65 / 40   | 2,6 / 2,8 / 3,0  | 39 / 44 / 55 | 6,7 / 5,3 / 5,0 |  97 / 95 / 92   |        3 / 8 / 9         |
| 4. Progression réduite, boss allégés  |     500 |  91 / 82 / 60   | 2,6 / 2,9 / 3,0  | 30 / 38 / 52 | 5,7 / 4,5 / 4,2 |  93 / 90 / 89   |       10 / 17 / 18       |
| 4 retouchée                           |     252 |  95 / 85 / 60   | 2,6 / 2,9 / 2,9  | 30 / 42 / 52 | 5,1 / 4,7 / 4,2 |  91 / 93 / 90   |       15 / 14 / 15       |
| Jeu actuel, 16 salles                 |     252 |  97 / 88 / 64   | 2,0 / 2,3 / 2,6  | 32 / 47 / 75 | 5,0 / 4,2 / 4,0 |  93 / 87 / 91   |       12 / 17 / 18       |

**Autres builds**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     504 |  76 / 52 / 16   | 2,8 / 3,4 / 3,3  | 43 / 55 / 72 | 6,7 / 6,5 / 5,7 |  97 / 96 / 91   |        3 / 3 / 7         |
| 2. Progression actuelle, boss allégés |     504 |  91 / 79 / 41   | 2,8 / 3,4 / 3,5  | 33 / 47 / 69 | 5,7 / 5,3 / 4,9 |  96 / 91 / 92   |       10 / 10 / 13       |
| 3. Progression réduite, boss actuels  |     504 |  76 / 60 / 35   | 2,8 / 3,2 / 3,3  | 43 / 46 / 63 | 6,7 / 6,3 / 5,7 |  97 / 96 / 94   |        3 / 5 / 6         |
| 4. Progression réduite, boss allégés  |     504 |  91 / 84 / 60   | 2,8 / 3,2 / 3,3  | 33 / 40 / 56 | 5,7 / 5,2 / 4,6 |  96 / 92 / 91   |       10 / 13 / 16       |

### D3

**Deck encre**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |   50 / 19 / 3   | 4,0 / 3,8 / 3,8  | 59 / 69 / 85 | 8,0 / 6,2 / 4,5 |  90 / 91 / 78   |        0 / 1 / 3         |
| 2. Progression actuelle, boss allégés |     500 |  71 / 42 / 11   | 4,0 / 3,9 / 3,8  | 50 / 56 / 85 | 7,4 / 5,6 / 4,3 |  96 / 96 / 96   |        2 / 4 / 9         |
| 3. Progression réduite, boss actuels  |     500 |   50 / 25 / 6   | 4,0 / 3,8 / 3,7  | 59 / 59 / 66 | 8,0 / 6,1 / 4,3 |  90 / 94 / 80   |        0 / 2 / 1         |
| 4. Progression réduite, boss allégés  |     500 |  71 / 49 / 25   | 4,0 / 3,8 / 3,9  | 50 / 50 / 69 | 7,4 / 5,3 / 4,4 |  96 / 95 / 89   |        2 / 8 / 8         |
| 4 retouchée                           |     250 |  72 / 50 / 19   | 4,0 / 3,9 / 3,8  | 50 / 58 / 79 | 6,8 / 5,7 / 4,4 |  97 / 96 / 96   |        2 / 3 / 7         |
| Jeu actuel, 16 salles                 |     250 |  90 / 70 / 37   | 3,1 / 3,1 / 3,2  | 53 / 70 / 97 | 5,8 / 4,8 / 4,0 |  96 / 93 / 93   |        4 / 8 / 10        |

**Deck ordinaire**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |  71 / 45 / 12   | 3,1 / 3,1 / 3,1  | 52 / 59 / 78 | 6,6 / 5,4 / 4,4 |  93 / 94 / 87   |        2 / 6 / 6         |
| 2. Progression actuelle, boss allégés |     500 |  83 / 60 / 23   | 3,1 / 3,2 / 3,1  | 44 / 54 / 76 | 5,7 / 4,4 / 4,1 |  94 / 89 / 87   |       9 / 16 / 18        |
| 3. Progression réduite, boss actuels  |     500 |  71 / 51 / 20   | 3,1 / 3,1 / 3,0  | 52 / 53 / 67 | 6,6 / 5,5 / 4,5 |  93 / 93 / 88   |        2 / 5 / 12        |
| 4. Progression réduite, boss allégés  |     500 |  83 / 65 / 38   | 3,1 / 3,1 / 3,0  | 44 / 48 / 65 | 5,7 / 4,2 / 3,7 |  94 / 90 / 85   |       9 / 18 / 20        |
| 4 retouchée                           |     252 |  83 / 67 / 37   | 3,1 / 3,1 / 3,0  | 45 / 51 / 65 | 5,4 / 4,8 / 3,8 |  95 / 91 / 85   |       11 / 14 / 21       |
| Jeu actuel, 16 salles                 |     252 |  93 / 75 / 45   | 2,6 / 2,6 / 2,6  | 52 / 68 / 96 | 5,0 / 3,9 / 3,6 |  92 / 88 / 88   |       14 / 17 / 18       |

**Autres builds**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     504 |  63 / 34 / 10   | 3,6 / 3,5 / 3,0  | 57 / 60 / 62 | 7,4 / 6,1 / 4,8 |  93 / 94 / 87   |        2 / 4 / 4         |
| 2. Progression actuelle, boss allégés |     504 |  82 / 53 / 20   | 3,6 / 3,7 / 3,4  | 48 / 55 / 66 | 6,3 / 5,7 / 4,4 |  94 / 93 / 88   |        8 / 9 / 20        |
| 3. Progression réduite, boss actuels  |     504 |  63 / 40 / 17   | 3,6 / 3,4 / 3,2  | 57 / 52 / 66 | 7,4 / 6,4 / 5,1 |  93 / 93 / 87   |        2 / 5 / 6         |
| 4. Progression réduite, boss allégés  |     504 |  82 / 59 / 35   | 3,6 / 3,6 / 3,4  | 48 / 46 / 59 | 6,3 / 5,3 / 4,5 |  94 / 91 / 87   |       8 / 14 / 18        |

### D4

**Deck encre**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |   42 / 9 / 1    | 5,1 / 4,1 / 3,6  | 73 / 74 / 78 |  7,6 / 6,0 / –  |   89 / 87 / –   |        0 / 1 / –         |
| 2. Progression actuelle, boss allégés |     500 |   63 / 26 / 3   | 5,1 / 4,1 / 3,4  | 65 / 71 / 77 | 6,9 / 5,6 / 4,6 |  95 / 95 / 80   |        1 / 4 / 2         |
| 3. Progression réduite, boss actuels  |     500 |   42 / 16 / 3   | 5,1 / 4,0 / 3,5  | 73 / 63 / 75 | 7,6 / 6,1 / 4,7 |  89 / 94 / 78   |        0 / 2 / 0         |
| 4. Progression réduite, boss allégés  |     500 |   63 / 31 / 9   | 5,1 / 4,0 / 3,8  | 65 / 64 / 76 | 6,9 / 5,2 / 4,9 |  95 / 96 / 88   |        1 / 2 / 1         |
| 4 retouchée                           |     250 |   65 / 33 / 6   | 5,1 / 4,1 / 3,8  | 64 / 68 / 74 | 6,1 / 5,7 / 4,8 |  96 / 94 / 84   |        2 / 2 / 0         |
| Jeu actuel, 16 salles                 |     250 |  72 / 42 / 18   | 4,0 / 3,4 / 3,2  | 78 / 78 / 92 | 6,4 / 4,9 / 4,9 |  96 / 95 / 92   |        2 / 5 / 5         |

**Deck ordinaire**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |   PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :-----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |   63 / 27 / 5   | 3,9 / 3,3 / 2,9  | 64 / 68 / 75  | 6,8 / 5,4 / 4,5 |  94 / 95 / 76   |        1 / 4 / 2         |
| 2. Progression actuelle, boss allégés |     500 |  78 / 42 / 11   | 3,9 / 3,4 / 3,1  | 55 / 64 / 79  | 5,7 / 4,3 / 4,5 |  94 / 93 / 83   |        7 / 13 / 8        |
| 3. Progression réduite, boss actuels  |     500 |  63 / 35 / 13   | 3,9 / 3,3 / 2,9  | 64 / 62 / 71  | 6,8 / 5,4 / 5,1 |  94 / 95 / 85   |        1 / 5 / 5         |
| 4. Progression réduite, boss allégés  |     500 |  78 / 52 / 26   | 3,9 / 3,3 / 3,0  | 55 / 52 / 71  | 5,7 / 4,3 / 4,2 |  94 / 91 / 89   |       7 / 16 / 11        |
| 4 retouchée                           |     252 |  78 / 52 / 20   | 3,9 / 3,3 / 3,0  | 54 / 60 / 70  | 5,2 / 4,7 / 4,9 |  96 / 95 / 90   |        8 / 7 / 3         |
| Jeu actuel, 16 salles                 |     252 |  84 / 54 / 22   | 3,2 / 2,8 / 2,6  | 74 / 77 / 101 | 5,1 / 4,2 / 4,3 |  94 / 90 / 85   |       9 / 17 / 12        |

**Autres builds**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     504 |   54 / 22 / 3   | 4,4 / 3,5 / 3,2  | 71 / 65 / 78 | 7,0 / 6,3 / 4,9 |  93 / 94 / 65   |        1 / 2 / 2         |
| 2. Progression actuelle, boss allégés |     504 |   75 / 37 / 9   | 4,4 / 3,8 / 3,3  | 64 / 60 / 77 | 6,1 / 5,2 / 4,8 |  97 / 93 / 82   |        6 / 10 / 6        |
| 3. Progression réduite, boss actuels  |     504 |   54 / 26 / 8   | 4,4 / 3,5 / 3,3  | 71 / 59 / 81 | 7,0 / 6,2 / 5,3 |  93 / 92 / 77   |        1 / 3 / 4         |
| 4. Progression réduite, boss allégés  |     504 |  75 / 45 / 20   | 4,4 / 3,8 / 3,4  | 64 / 53 / 69 | 6,1 / 5,4 / 5,2 |  97 / 92 / 89   |        6 / 16 / 5        |

### D5

**Deck encre**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |   PV perdus    | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :------------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |   28 / 5 / 0    | 5,8 / 4,4 / 4,0  |  96 / 89 / –   |  7,9 / 6,0 / –  |   81 / 92 / –   |        0 / 0 / –         |
| 2. Progression actuelle, boss allégés |     500 |   46 / 13 / 2   | 5,8 / 4,4 / 4,1  |  88 / 84 / 82  | 7,3 / 6,1 / 4,2 |  94 / 93 / 45   |        1 / 4 / 0         |
| 3. Progression réduite, boss actuels  |     500 |   28 / 8 / 1    | 5,8 / 4,3 / 3,8  |  96 / 72 / 99  | 7,9 / 5,9 / 4,0 |  81 / 94 / 36   |        0 / 0 / 0         |
| 4. Progression réduite, boss allégés  |     500 |   46 / 18 / 2   | 5,8 / 4,5 / 3,9  |  88 / 80 / 90  | 7,3 / 5,7 / 4,2 |  94 / 96 / 63   |        1 / 4 / 0         |
| 4 retouchée                           |     250 |   50 / 18 / 2   | 5,8 / 4,4 / 3,8  |  91 / 75 / 83  | 6,8 / 5,7 / 4,2 |  96 / 96 / 55   |        2 / 2 / 0         |
| Jeu actuel, 16 salles                 |     250 |   52 / 24 / 5   | 4,7 / 3,5 / 3,1  | 112 / 99 / 103 | 5,9 / 5,2 / 3,9 |  94 / 94 / 68   |        3 / 6 / 3         |

**Deck ordinaire**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |   PV perdus    | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :------------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     500 |   58 / 20 / 2   | 4,5 / 3,4 / 2,9  | 82 / 80 / 103  | 6,5 / 5,7 / 4,2 |  94 / 90 / 45   |        2 / 5 / 0         |
| 2. Progression actuelle, boss allégés |     500 |   71 / 30 / 6   | 4,5 / 3,5 / 2,9  |  76 / 78 / 77  | 5,9 / 4,6 / 3,9 |  94 / 94 / 62   |        4 / 8 / 8         |
| 3. Progression réduite, boss actuels  |     500 |   58 / 25 / 4   | 4,5 / 3,6 / 3,1  |  82 / 79 / 89  | 6,5 / 5,4 / 4,5 |  94 / 97 / 61   |        2 / 2 / 3         |
| 4. Progression réduite, boss allégés  |     500 |  71 / 39 / 11   | 4,5 / 3,6 / 3,1  |  76 / 70 / 84  | 5,9 / 4,6 / 3,8 |  94 / 89 / 68   |        4 / 12 / 5        |
| 4 retouchée                           |     252 |   71 / 38 / 9   | 4,5 / 3,6 / 3,0  |  75 / 77 / 91  | 5,6 / 4,8 / 4,0 |  93 / 92 / 74   |        6 / 11 / 6        |
| Jeu actuel, 16 salles                 |     252 |  66 / 29 / 10   | 3,6 / 3,0 / 2,9  | 104 / 98 / 137 | 5,6 / 4,8 / 4,9 |  95 / 93 / 89   |        8 / 8 / 3         |

**Autres builds**

| Réglage                               | Parties | Étage passé (%) | Tours par combat |  PV perdus   | Tours par boss  | Phase 2 vue (%) | Boss tué au tour 1-2 (%) |
| ------------------------------------- | ------: | :-------------: | :--------------: | :----------: | :-------------: | :-------------: | :----------------------: |
| 1. Progression actuelle, boss actuels |     504 |   44 / 9 / 1    | 5,1 / 3,6 / 3,1  | 90 / 81 / 95 |  7,5 / 6,3 / –  |   89 / 90 / –   |        1 / 1 / –         |
| 2. Progression actuelle, boss allégés |     504 |   63 / 22 / 2   | 5,1 / 3,7 / 3,3  | 85 / 77 / 95 | 6,7 / 5,5 / 4,3 |  96 / 92 / 54   |        2 / 9 / 0         |
| 3. Progression réduite, boss actuels  |     504 |   44 / 14 / 2   | 5,1 / 3,7 / 3,1  | 90 / 78 / 93 | 7,5 / 6,3 / 4,4 |  89 / 92 / 52   |        1 / 5 / 3         |
| 4. Progression réduite, boss allégés  |     504 |   63 / 29 / 7   | 5,1 / 3,8 / 3,5  | 85 / 68 / 97 | 6,7 / 5,4 / 5,3 |  96 / 93 / 75   |        2 / 9 / 3         |

# Retours sur une partie D0 : défauts, carte et équilibrage

27 décembre 2026 · Règles `2026-12-27.3` · 3 012 parties simulées par version

Une partie complète en D0 sur les étages de 8 salles a donné 18 remarques. Huit défauts sont corrigés, la carte ne propose plus de faux choix, et trois réglages d'équilibrage sont repris. Les victoires restent proches de la version précédente (règles `2026-12-27.1`) ; les boss des étages 2 et 3 durent plus longtemps.

Ce sont des parties jouées par un pilote automatique : elles comparent deux versions, elles ne prévoient pas le taux de victoire d'une personne.

## La carte

Un embranchement sur deux menait à la même sorte de salle des deux côtés. Les règles de `short-floor.ts` interdisent maintenant deux salles identiques à un même choix. Mesuré sur 1 500 cartes et 9 000 trajets par version :

| Par trajet                                      | Avant | Nouvelle version |
| ----------------------------------------------- | :---: | :--------------: |
| Embranchements                                  |  2,2  |       2,1        |
| Embranchements entre salles identiques          | 58 %  |       0 %        |
| Vrais choix                                     |  0,9  |       2,1        |
| Trajets sans aucun vrai choix                   | 31 %  |       0 %        |
| Combats ordinaires avant l'antichambre          |  1,7  |       1,7        |
| Élites                                          |  0,6  |       0,6        |
| Événements, forges et repos                     |  1,6  |       1,6        |
| Trajets du premier étage par la relique scellée | 66 %  |       57 %       |

Un étage déjà commencé garde sa carte.

## L'équilibrage

Les valeurs sont dans `src/game/engine/floor-format.ts`. Elles ne touchent que les étages de 8 salles : une partie commencée sur 16 salles garde les siennes.

| Réglage                                   | Avant              | Nouvelle version                                                  |
| ----------------------------------------- | ------------------ | ----------------------------------------------------------------- |
| Boss des étages 2 et 3, part des PV       | 0,85               | 0,95 puis 1, avec un minimum en D0                                |
| Boss des étages 2 et 3, part des dégâts   | 0,85               | 0,80                                                              |
| Ennemis ordinaires                        | 56 % des PV en D0  | Jamais moins que leurs propres PV ; dégâts −5 % aux étages 1 et 2 |
| Élites en D0, part de leurs PV, par étage | 0,56 / 0,74 / 0,94 | 0,70 / 0,85 / 1,05 ; dégâts −5 % aux étages 2 et 3                |
| Gardien renforcé, PV                      | ×1,8               | ×1,4                                                              |
| Gardien renforcé, relique                 | Souvent commune    | Peu commune ou rare                                               |

Exemples en D0 : Baba Yaga passe de 77 à 100 PV, Tezcatlipoca de 122 à 160, le Slime d'encre de 10 à 18. En D3 : 134 à 150, 206 à 243, 18 à 18.

Ne changent pas : le boss du premier étage, les ennemis qui accompagnent un boss, et les deux premières salles de la toute première partie, réglées à la main.

### Résultats

| Version                              | Étage passé (%) | Tours par combat ordinaire | Tours par élite | Tours par boss  | Boss tué au tour 1-2 (%) | Phase 2 vue (%) | PV perdus    | Tours par partie gagnée |
| ------------------------------------ | --------------- | -------------------------- | --------------- | --------------- | ------------------------ | --------------- | ------------ | ----------------------- |
| Avant, toutes difficultés            | 83 / 67 / 46    | 2,9 / 3,0 / 3,2            | 3,8 / 3,1 / 2,9 | 5,8 / 5,1 / 4,6 | 7 / 9 / 9                | 94 / 92 / 89    | 40 / 41 / 50 | 50                      |
| Nouvelle version, toutes difficultés | 84 / 71 / 49    | 3,1 / 3,2 / 3,3            | 4,0 / 3,2 / 3,0 | 5,7 / 5,5 / 5,2 | 6 / 6 / 6                | 94 / 96 / 92    | 39 / 41 / 52 | 52                      |
| D0, avant                            | 100 / 98 / 91   | 1,2 / 2,3 / 2,9            | 2,3 / 2,5 / 2,6 | 5,3 / 4,5 / 4,6 | 10 / 14 / 13             | 87 / 89 / 87    | 10 / 21 / 36 | 44                      |
| D0, nouvelle version                 | 100 / 97 / 91   | 1,7 / 2,7 / 3,0            | 2,7 / 2,8 / 2,8 | 5,4 / 5,2 / 5,1 | 7 / 6 / 8                | 87 / 93 / 92    | 11 / 23 / 33 | 49                      |
| D1, avant                            | 91 / 84 / 67    | 1,5 / 2,5 / 3,2            | 3,7 / 3,2 / 3,2 | 5,9 / 5,3 / 5,0 | 5 / 5 / 7                | 98 / 94 / 93    | 33 / 35 / 50 | 51                      |
| D1, nouvelle version                 | 90 / 85 / 69    | 1,8 / 2,6 / 3,2            | 3,8 / 3,2 / 3,2 | 5,9 / 6,0 / 5,5 | 5 / 3 / 4                | 96 / 98 / 95    | 30 / 37 / 51 | 52                      |
| D2, avant                            | 89 / 81 / 60    | 2,3 / 3,1 / 3,5            | 3,6 / 3,2 / 2,9 | 6,1 / 5,3 / 4,6 | 8 / 10 / 8               | 95 / 95 / 93    | 32 / 40 / 56 | 54                      |
| D2, nouvelle version                 | 92 / 84 / 61    | 2,4 / 3,1 / 3,5            | 3,7 / 3,0 / 2,8 | 5,8 / 5,6 / 5,2 | 6 / 6 / 7                | 94 / 96 / 94    | 32 / 40 / 58 | 53                      |
| D3, avant                            | 81 / 61 / 33    | 3,1 / 3,4 / 3,4            | 4,1 / 3,2 / 3,1 | 5,8 / 5,1 / 4,4 | 6 / 10 / 13              | 93 / 93 / 91    | 45 / 52 / 65 | 54                      |
| D3, nouvelle version                 | 83 / 69 / 39    | 3,2 / 3,4 / 3,5            | 4,2 / 3,3 / 3,0 | 5,6 / 5,2 / 4,9 | 8 / 8 / 7                | 95 / 96 / 94    | 44 / 49 / 66 | 56                      |
| D4, avant                            | 74 / 45 / 15    | 4,4 / 3,7 / 3,4            | 4,4 / 3,5 / 2,8 | 5,7 / 5,0 / 4,7 | 8 / 9 / 5                | 94 / 93 / 88    | 59 / 57 / 71 | 59                      |
| D4, nouvelle version                 | 77 / 53 / 23    | 4,5 / 3,8 / 3,4            | 4,7 / 3,6 / 3,1 | 5,8 / 5,5 / 5,5 | 7 / 6 / 1                | 96 / 97 / 93    | 59 / 54 / 70 | 57                      |
| D5, avant                            | 64 / 33 / 8     | 5,1 / 3,8 / 3,3            | 4,8 / 3,6 / 3,3 | 5,9 / 5,4 / 4,0 | 5 / 7 / 1                | 94 / 94 / 70    | 77 / 71 / 82 | 54                      |
| D5, nouvelle version                 | 63 / 36 / 12    | 5,2 / 3,8 / 3,4            | 5,3 / 3,6 / 3,6 | 5,9 / 5,6 / 5,2 | 4 / 4 / 3                | 96 / 97 / 71    | 79 / 68 / 94 | 61                      |

Victoires par difficulté, deck encre / deck ordinaire, en % :

| Version          | D0      | D1      | D2      | D3      | D4      | D5     | Ensemble |
| ---------------- | ------- | ------- | ------- | ------- | ------- | ------ | -------- |
| Avant            | 88 / 95 | 56 / 79 | 54 / 67 | 25 / 40 | 8 / 21  | 2 / 13 | 46       |
| Nouvelle version | 86 / 95 | 61 / 77 | 54 / 68 | 30 / 48 | 12 / 35 | 4 / 19 | 49       |

Un premier essai donnait +30 % de PV aux boss à toutes les difficultés. Il allait bien en D0, mais les boss duraient environ 7 tours dès la D2 : l'augmentation est donc plus forte en D0 qu'ailleurs.

Avec ×1,8, le gardien renforcé avait plus de PV que le boss suivant dans 44 % des rencontres possibles des étages 2 et 3. Avec ×1,4, ce n'est presque plus le cas. Au premier étage, le Colosse du Tome renforcé dépasse encore le boss en D0 : 77 PV contre 60 ou 63.

## Les remarques, une par une

| Remarque                                                          | Suite                                                                                   |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------- |
| Boss trop courts                                                  | Réglé, étages 2 et 3                                                                    |
| Relique du gardien renforcé décevante                             | Réglé : jamais commune                                                                  |
| Élites du premier étage trop faibles                              | Réglé en D0 ; le Colosse de la première partie ne change pas                            |
| Recliquer une carte encrée retire l'Encre                         | Corrigé ; une carte qui touche tous les ennemis se joue aussi en choisissant l'un d'eux |
| En-tête trop large vers 1040 px                                   | Corrigé ; noms de ressources traduits et accordés                                       |
| Purge payée avant le choix de la carte                            | Corrigé, avec « Annuler »                                                               |
| Reflet de Tezcatlipoca, dégâts annoncés faux                      | Corrigé : le chiffre est celui que le joueur subira                                     |
| Or reçu différent de l'or annoncé                                 | Corrigé : la carte affiche une fourchette                                               |
| Boss annoncé avec « Allié » et « PV max »                         | Corrigé : carte rare et relique au choix                                                |
| Une seule carte rare proposée par le premier boss                 | Corrigé : toujours deux cartes                                                          |
| Pas de « Passer » après une élite ou un gardien                   | Corrigé                                                                                 |
| Salles identiques côte à côte                                     | Corrigé, voir la carte                                                                  |
| Plafonner l'armure du Scribe                                      | Pas fait : son deck encre gagne déjà le moins souvent                                   |
| Encensoir des Tombes                                              | Pas fait : il fait ce que son texte dit                                                 |
| Cinq combats au moins par chemin                                  | Pas fait : cela rallongerait la partie                                                  |
| Confirmer l'achat d'une relique, badges « +1 », bilan de victoire | À voir plus tard                                                                        |

### Trouvé en vérifiant

Sur ordinateur, la souris faisait disparaître le bouton « + Encre » : la carte survolée passait en version longue et le bouton glissait sous son bord. Mesuré sur 43 cartes et trois tailles de fenêtre : caché sur 31, coupé sur les 12 autres. Viser directement ce bouton faisait aussi monter et descendre la carte sans fin, et le clic choisissait la carte sans Encre. Le défaut datait de mars.

Le bouton reste maintenant au pied de la carte, et l'image cède la hauteur que le texte demande. Sur un grand écran, une seule des cartes mesurées demande encore de faire défiler son texte, « Prophétie Écrite ». Une carte survolée qui grandit, comme le propose l'audit, reste à faire.

## Suite : les premiers combats

Règles `2026-12-27.4`. Le joueur a donné les premières rencontres de Slay the Spire comme référence. Frappe y inflige 6 dégâts, contre 8 ici : la comparaison se fait donc en tours d'attaque pure, trois Frappes par tour.

| Premier combat         | PV des ennemis | Tours d'attaque pure | Dégâts annoncés au tour 1 |
| ---------------------- | :------------: | :------------------: | :-----------------------: |
| Slay the Spire         |    26 à 51     |      1,5 à 2,8       |          0 à 12           |
| D0, règles `.3` / `.4` |    19 / 30     |      0,8 / 1,3       |         3,7 / 5,4         |
| D1, règles `.3` / `.4` |    22 / 33     |      0,9 / 1,4       |         7,0 / 8,3         |
| D2, règles `.3` / `.4` |    33 / 42     |      1,4 / 1,8       |        11,5 / 12,6        |
| D3, inchangée          |       51       |         2,1          |           18,4            |

Les combats ordinaires du premier étage ont donc plus de PV (×1,6 en D0, ×1,5 en D1, ×1,25 en D2) et infligent plus de dégâts (×1,5, ×1,2, ×1,1). Les valeurs sont dans `tuningByDifficulty`, `src/game/engine/floor-format.ts`. Ne changent pas : le premier étage de la partie guidée, les élites, les boss, les étages 2 et 3, les parties à 16 salles.

Mêmes départs avant et après, quatre héros, deck libre. En D1 et D2, huit comptes reconstruits avec les gains permanents actuels :

| Niveau | Parties par version | Tours du premier combat | Premier combat fini au tour 1 (%) | PV perdus par combat ordinaire, étage 1 | Morts au premier boss (%) | Victoires (%) |
| ------ | :-----------------: | :---------------------: | :-------------------------------: | :-------------------------------------: | :-----------------------: | :-----------: |
| D0     |         240         |        1,3 → 1,9        |              69 → 23              |                0,3 → 1,3                |           0 → 0           |    97 → 95    |
| D1     |         160         |        1,5 → 2,0        |              53 → 22              |                0,6 → 1,8                |          16 → 15          |    51 → 56    |
| D2     |         160         |        1,9 → 2,5        |              27 → 14              |                1,3 → 2,8                |           9 → 9           |    56 → 54    |

Avec si peu de parties, les écarts de victoires ne prouvent rien.

Un cran de plus a été essayé et écarté (D1 : PV ×1,9, dégâts ×1,5 ; D2 : ×1,45 et ×1,3). Un combat ordinaire coûterait alors plus cher à l'étage 1 qu'à l'étage 2 : 4,4 PV contre 1,6 en D1, 5,8 contre 5,1 en D2.

### Le poids de la métaprogression

Les comptes du 22 décembre, utilisés jusqu'ici, datent d'avant la baisse des gains permanents. Ils sont trop riches en début de progression :

| Histoires à l'arrivée en | D1  | D2  | D3  | D4  | D5  |
| ------------------------ | :-: | :-: | :-: | :-: | :-: |
| Comptes du 22 décembre   | 13  | 21  | 27  | 32  | 35  |
| Gains actuels            |  2  | 11  | 19  | 27  | 34  |

Avec les gains actuels et les règles `.4`, victoires de la D0 à la D5 pour un compte qui vient d'arriver au niveau : 95, 56, 54, 46, 33 et 23 %. Un compte de 34 histoires qui rejoue en D1 gagne 94 % des parties, et 88 % en D2.

Dans une même partie, en D1 et D2, les élites et les gardiens coûtent de moins en moins de PV d'un étage à l'autre. C'est l'objet des règles `.5`, ci-dessous.

Refaire des comptes à jour prend une minute : `simulate.ts` avec `--save-climb`.

Les règles `.4` retirent aussi le durcissement de la D0 après sa première victoire. Les deux colonnes sont mesurées sans lui.

## Suite : une difficulté qui monte d'étage en étage

Règles `2026-12-27.5`, en D1 et D2 seulement. Un joueur trouvait le jeu de plus en plus facile. Multiplicateurs ajoutés, étages 1 / 2 / 3 :

| Niveau | Élites et gardiens, PV | Élites et gardiens, dégâts |   Boss, PV   |    Boss, dégâts    |
| ------ | :--------------------: | :------------------------: | :----------: | :----------------: |
| D1     |       1 / 1 / 1        |      0,9 / 1,1 / 1,15      | 0,95 / 1 / 1 |    0,85 / 1 / 1    |
| D2     |    1 / 1,05 / 1,08     |     0,95 / 1,1 / 1,12      | 1 / 1 / 1,05 | 0,95 / 1,05 / 1,08 |

Quatre réglages ont été essayés sur 160 parties chacun. Le retenu a été rejoué sur 480 départs neufs par niveau et par version, avec les comptes aux gains actuels. PV perdus, étages 1 / 2 / 3 :

| Version         | Élites et gardiens, par combat |        Boss        | Étage entier | Morts au boss (%) | Victoires (%) |
| --------------- | :----------------------------: | :----------------: | :----------: | :---------------: | :-----------: |
| D1, règles `.4` |        10,0 / 7,6 / 6,9        | 20,5 / 19,8 / 20,0 | 40 / 33 / 43 |    10 / 8 / 8     |     52,5      |
| D1, règles `.5` |        7,6 / 9,8 / 10,1        | 14,0 / 20,7 / 19,2 | 31 / 39 / 44 |    3 / 13 / 11    |     53,3      |
| D2, règles `.4` |        9,1 / 7,2 / 5,1         | 20,4 / 20,3 / 20,8 | 42 / 41 / 52 |     6 / 5 / 6     |     54,4      |
| D2, règles `.5` |        7,9 / 9,9 / 8,4         | 19,4 / 20,9 / 21,6 | 39 / 45 / 56 |    5 / 7 / 12     |     52,7      |

Les victoires ne changent pas de façon mesurable (± 5 points en D1, ± 4 en D2). Écartés, car ils coûtaient 14 à 23 points de victoires : +10 à 20 % de PV et +15 à 30 % de dégâts aux étages 2 et 3.

Reste : le Scribe gagne le moins souvent en D1 (30 %), et le passage de la D0 (95 %) à la D1 (53 %) est une grosse marche. Un compte très avancé qui reste en D1 la trouvera toujours facile.

## Suite : une première partie à la vraie force, et des choix jusqu'au boss

Règles `2026-12-27.6`, d'après une partie guidée complète en D0 : victoire en 28 minutes, 17 combats, 39 / 23 / 37 PV perdus aux étages 1 / 2 / 3.

| Sujet                                     | Avant                                           | Nouvelle version                                     |
| ----------------------------------------- | ----------------------------------------------- | ---------------------------------------------------- |
| Premier étage de la partie guidée         | Ennemis ordinaires à leur force de base         | Force normale de la D0 dès la salle 3                |
| Même élite deux fois à cet étage          | Possible                                        | Jamais                                               |
| Trajets sans aucun choix après la salle 3 | 38 à 42 %                                       | 0 %                                                  |
| « Dégâts doublés »                        | Perdus sur une carte sans dégâts                | Attendent une carte qui en inflige                   |
| Charge berserker A, améliorée et encrée   | 30 dégâts, 3 Force, prochain coup doublé        | 26 dégâts, 2 Force, prochain coup doublé             |
| Charge berserker B, sans Encre            | 14 dégâts, +1 par carte épuisée                 | 18 dégâts, 1 Force, +2 par carte épuisée             |
| Archonte d'encre, PV de base              | 52                                              | 58                                                   |
| « Bloque l'encre REWRITE » (Afrique)      | Sans effet : le pouvoir visé n'existe plus      | Bloque un tour les pouvoirs d'Encre et la réécriture |
| Vers de Soundiata interrompu              | L'interruption se perdait au passage en phase 2 | Conservée                                            |

Avant le durcissement de la D0 décrit plus bas, sur 240 départs identiques par version : 94,2 → 95,4 % de victoires (± 3,9), 60 → 56 PV perdus par partie. En D1 et D2, sur 160 départs : 51,9 → 49,4 % et 51,3 → 46,3 % (± 11). Aucun écart n'est prouvé. Ces parties ne suivent pas le script de la première partie. Le blocage d'Encre, mesuré à part en D1 sur trois étages africains : 49,4 → 50,0 % (± 4,4).

### Essayé, pas retenu ou pas décidé

Baba Yaga, trois étages russes, 80 parties par essai en D0 et 160 en D1 :

| Essai                                                   | Phase 2 vue, D0 / D1 | Finie en 2 tours, D0 / D1 | Tours, D0 / D1 | PV perdus, D0 / D1 |
| ------------------------------------------------------- | :------------------: | :-----------------------: | :------------: | :----------------: |
| Règles `.6`                                             |      85 / 85 %       |         17 / 16 %         |   3,7 / 4,4    |     3,6 / 6,0      |
| Le coup qui passe la moitié des PV s'arrête à la moitié |      83 / 87 %       |         16 / 11 %         |   4,0 / 4,6    |     3,7 / 6,4      |
| Plus aucun dégât sous la moitié avant son tour          |     100 / 100 %      |          3 / 2 %          |   4,5 / 5,1    |     5,2 / 8,0      |
| Une face par action dès la phase 1                      |      85 / 84 %       |         17 / 17 %         |   3,8 / 4,4    |     3,8 / 6,3      |

Élites et gardiens de l'étage 3 en D0, +30 % de PV : 3,0 → 3,5 tours, 5,0 → 5,7 PV perdus, 98,8 → 97,5 % de victoires (± 2,4), 80 parties par version.

Quarante améliorations de cartes ajoutent une pile de Faible ou de Vulnérable. Cette pile ne change rien à l'effet, seule la durée compte. Aucune de ces améliorations ne repose sur elle seule.

### Une D0 plus dure : cinq réglages essayés

Le joueur trouvait la D0 trop facile à 95 % de victoires pour le pilote. Quatre héros, 240 départs identiques par réglage, compte vierge, sans le script de la première partie. **Le réglage 4 est retenu et codé** dans les règles `.6`, avec l'accord du joueur.

| Réglage                            | Victoires (%) | Scribe / Bibliothécaire / Griot / Fou (%) | Défaites : ordinaires / élites / boss | PV perdus par boss, étages 1 / 2 / 3 |
| ---------------------------------- | :-----------: | :---------------------------------------: | :-----------------------------------: | :----------------------------------: |
| Avant réglage                      |    95 ± 3     |            88 / 100 / 97 / 97             |               7 / 1 / 3               |           4,7 / 7,1 / 9,2            |
| 1 : dégâts partout, un peu         |    85 ± 5     |             70 / 97 / 83 / 92             |              29 / 1 / 5               |          6,1 / 10,7 / 12,5           |
| 2 : dégâts partout, plus           |    73 ± 6     |             53 / 88 / 67 / 85             |              46 / 4 / 14              |          7,1 / 11,8 / 13,9           |
| 3 : dégâts et PV partout           |    53 ± 6     |             28 / 65 / 47 / 73             |              77 / 8 / 27              |          9,3 / 17,9 / 19,8           |
| 4 : surtout les élites et les boss |    81 ± 5     |             52 / 97 / 83 / 93             |              22 / 4 / 19              |          7,9 / 15,4 / 14,5           |
| 5 : comme 4, un cran plus haut     |    73 ± 6     |             48 / 87 / 63 / 92             |              26 / 6 / 34              |          9,6 / 18,1 / 21,7           |

Multiplicateurs du réglage 4, étages 1 / 2 / 3. Ordinaires : PV 1,6 / 1,1 / 1, dégâts 1,5 / 1,2 / 1,05. Élites et gardiens : PV 1,1 / 1,2 / 1,2, dégâts 1,15 / 1,25 / 1,2. Boss : PV 1,15 / 1,25 / 1,25, dégâts 1,2 / 1,3 / 1,25.

La courbe de D0 à D5, avec le moteur final et les comptes aux gains actuels. 240 parties en D0, 160 aux autres niveaux :

| Niveau                                         |      D0      |      D1      |      D2      |      D3      |      D4      |      D5      |
| ---------------------------------------------- | :----------: | :----------: | :----------: | :----------: | :----------: | :----------: |
| Victoires (%)                                  |    81 ± 5    |    49 ± 8    |    46 ± 8    |    41 ± 8    |    29 ± 7    |    18 ± 6    |
| PV perdus par étage, 1 / 2 / 3                 | 16 / 31 / 33 | 32 / 44 / 46 | 39 / 48 / 61 | 58 / 48 / 64 | 64 / 54 / 70 | 78 / 51 / 86 |
| Dégâts d'un élite, étages 1 / 2 / 3 (× base)   | 0,7/0,9/1,1  | 1,0/1,5/1,9  | 1,2/1,6/2,0  | 1,3/1,5/1,9  | 1,4/1,6/2,0  | 1,4/1,6/2,0  |
| Dégâts d'un boss, étages 1 / 2 / 3 (× base)    | 0,6/0,8/1,0  | 0,8/1,1/1,4  | 1,0/1,3/1,6  | 1,1/1,3/1,6  | 1,2/1,3/1,9  | 1,2/1,4/2,1  |
| PV du premier combat / dégâts annoncés, tour 1 |   30 / 5,3   |   34 / 8,3   |  43 / 12,7   |  51 / 18,7   |  74 / 25,2   |  94 / 30,1   |

En D0, les élites et les boss restent sous leur force de D1 à chaque étage, en PV comme en dégâts. Reste ouvert : au premier combat de la D0, aucun des quatre premiers tours ne dépasse une Défense (6 Armure). On peut donc tout bloquer avec une énergie et attaquer avec les deux autres.

En D0, le compte est toujours vierge : deux comptes du même héros rejouent les mêmes parties. Il faut changer de tirage, pas de compte.

## Suite : des premiers combats où il faut choisir

Règles `2026-12-27.7`. Le joueur ne se sentait jamais en danger en D0 : il pouvait tout bloquer et attaquer dans le même tour. C'était exact, une Défense (6 Armure, une énergie) arrêtait tous les coups du premier combat. Les ennemis ordinaires des étages 1 et 2 frappent donc plus fort, sans PV en plus : ×2,05 et ×1,4 en D0 (avant : ×1,5 et ×1,2), ×1,3 et ×1,1 en D1 (avant : ×1,2 et ×1). La D2 ne change pas : deux Défenses n'y suffisent déjà pas dans 39 % des tours du premier combat.

Dégâts annoncés au tour 1, et part des quatre premiers tours où une Défense ne suffit pas, à l'étage 1 :

| Combats ordinaires | D0, avant  | D0, nouveau |  D1, avant  | D1, nouveau | D2, inchangée |
| ------------------ | :--------: | :---------: | :---------: | :---------: | :-----------: |
| Premier combat     | 5,3 / 0 %  | 7,7 / 55 %  | 8,3 / 59 %  | 9,3 / 85 %  |  13,0 / 79 %  |
| Salles 2 et 3      | 7,0 / 34 % | 9,4 / 65 %  | 9,7 / 66 %  | 10,9 / 85 % |  15,0 / 82 %  |
| Salles 4 à 6       | 9,7 / 71 % | 13,3 / 85 % | 11,9 / 80 % | 13,3 / 88 % |  19,0 / 86 %  |

Mêmes départs avant et après, 240 parties en D0 et 320 en D1. PV perdus, étages 1 / 2 / 3 :

| Version     | Par combat ordinaire | Étage entier | Victoires (%) |
| ----------- | :------------------: | :----------: | :-----------: |
| D0, avant   |   1,4 / 2,6 / 5,0    | 16 / 31 / 33 |      81       |
| D0, nouveau |   2,7 / 3,9 / 4,8    | 20 / 34 / 34 |      81       |
| D1, avant   |   1,9 / 2,6 / 7,7    | 34 / 40 / 44 |      53       |
| D1, nouveau |   2,4 / 3,3 / 8,4    | 35 / 40 / 47 |      51       |

L'écart de victoires n'est pas prouvé (± 5 points). Essayé, pas retenu : ×2,3 en D0 et ×1,5 en D1. Une Défense n'y manquait pas plus souvent, et un même ennemi aurait frappé plus fort en D1 qu'en D2.

Restent ouverts : ces ennemis frappent presque pareil à chaque tour, sans tour calme ni gros coup ; en D0, un élite de l'étage 1 annonce moins de dégâts (9,3) que les groupes ordinaires des salles 4 à 6 (13,3).

## Suite : un premier étage qui résiste et de vrais choix de route

Règles `2026-12-27.8`. Trois réglages, mesurés avec les mêmes départs qu'avant :

- **Esprit de plume** : 17 PV au lieu de 14, attaque principale à 7 au lieu de 5. En D0, premier combat : 27 PV et 8 dégâts (avant : 22 et 6). Une Défense n'y suffit pas dans 76 % des quatre premiers tours (avant : 23 %).
- **Étage 1 en D0** : élites et gardien à ×1,2 PV et ×1,45 dégâts (avant : ×1,1 et ×1,15), boss à ×1,25 et ×1,4 (avant : ×1,15 et ×1,2). Les deux salles guidées gardent leur force de base.
- **Cartes** : chaque route offre au moins trois choix de salle (900 cartes sur 900). Avant, 99 % des cartes avaient une route à deux choix.

240 parties en D0, 320 en D1, 160 en D2. PV perdus, étages 1 / 2 / 3 :

| Version     | Étage entier | Élite de l'étage 1 | Boss de l'étage 1 | Victoires (%) |
| ----------- | :----------: | :----------------: | :---------------: | :-----------: |
| D0, avant   | 20 / 34 / 34 |        3,1         |        7,6        |      81       |
| D0, nouveau | 31 / 36 / 39 |        5,3         |       12,8        |      71       |
| D1, avant   | 35 / 40 / 47 |        8,6         |       15,0        |      51       |
| D1, nouveau | 38 / 39 / 47 |        9,1         |       17,3        |      51       |
| D2, avant   | 39 / 48 / 61 |        7,7         |       19,1        |      46       |
| D2, nouveau | 36 / 48 / 52 |        7,4         |       16,2        |      44       |

En D0, l'écart est réel (−10 ± 7 points). En D1 et en D2, il ne l'est pas.

## Suite : reprendre son souffle entre les étages

Règles `2026-12-27.9`. Deux parties en D1 arrivaient trop blessées à l'étage 2, sans halte avant la salle 5. Quatre réglages :

- **Repos entre deux étages** : 30 % des PV manquants (retiré en D4 et D5 par la version `.10`). Pas au choix du premier royaume, ni dans une partie sur 16 salles.
- **Halte garantie** : aux étages 2 et 3, une route passe par un repos en salle 3. Un marchand ou un repos reste joignable avant la salle 5 à tous les étages.
- **D0, étages 2 et 3** : dégâts ×1,5 et ×1,15 pour les ennemis ordinaires (avant : ×1,4 et ×1,05), ×1,35 et ×1,3 pour les élites (×1,25 et ×1,2), ×1,4 et ×1,35 pour les boss (×1,3 et ×1,25). Chaque combat reste sous sa force de D1.
- **D2** : dégâts ×1,06 pour les ennemis ordinaires aux étages 2 et 3, boss un peu plus forts, surtout à l'étage 1 (dégâts ×1,05, avant ×0,95).

Essais sur les mêmes départs, victoires (%) :

| Réglage                                   | D0  | D1  |  D2  |
| ----------------------------------------- | :-: | :-: | :--: |
| Règles `.8`                               | 71  | 51  | 44\* |
| Halte garantie seule                      | 78  | 48  |      |
| Halte et repos de 20 %                    | 81  | 52  |  53  |
| Halte et repos de 30 %                    | 82  | 56  |  53  |
| Retenu : repos de 30 %, D0 et D2 reprises | 75  | 56  |  48  |

\* 160 parties seulement ; 320 pour les autres essais de D2 et de D1, 240 en D0. Marge : 6 points environ.

Sans reprise, la D2 rejoignait la D1. Version retenue, de D0 à D5 :

|                                |      D0      |      D1      |      D2      |      D3      |      D4      |      D5      |
| ------------------------------ | :----------: | :----------: | :----------: | :----------: | :----------: | :----------: |
| Victoires (%)                  |      75      |      56      |      48      |      41      |      33      |      18      |
| Victoires du Scribe (%)        |      45      |      38      |      38      |      20      |      23      |      5       |
| PV perdus par étage, 1 / 2 / 3 | 31 / 42 / 45 | 38 / 45 / 54 | 45 / 52 / 66 | 59 / 55 / 73 | 62 / 64 / 88 | 85 / 66 / 93 |
| Parties simulées               |     240      |     320      |     320      |     320      |     160      |     160      |

En D1, 45 parties sur 320 s'arrêtent à l'étage 2, contre 59 avant.

### L'échange de ressources à la Bibliothèque

Une ressource manquante peut être payée avec deux ressources d'autres royaumes. 400 comptes simulés, 30 parties chacun, sans les reports d'une difficulté à l'autre. Premier achat guidé compris :

| Histoires possédées après 3 / 5 / 10 / 20 / 30 parties |         Sans échange          |          Avec échange          |
| ------------------------------------------------------ | :---------------------------: | :----------------------------: |
| D0                                                     | 1,0 / 2,1 / 3,6 / 9,2 / 13,4  | 2,1 / 3,2 / 5,9 / 10,3 / 14,3  |
| D1                                                     | 2,0 / 3,5 / 7,9 / 15,5 / 21,3 | 3,3 / 5,1 / 9,1 / 15,5 / 20,1  |
| D2                                                     | 2,4 / 4,4 / 9,4 / 17,6 / 23,8 | 4,0 / 6,2 / 11,0 / 18,1 / 23,1 |

En D0, le deuxième achat arrive après 2,4 parties au lieu de 4,8, et 51 % des dix premières parties se terminent sans achat possible, au lieu de 77 %. À la longue, le total est presque le même : l'échange avance les premiers achats, il ne rend pas les comptes beaucoup plus forts.

## Suite : des étages plus variés

Règles `2026-12-27.10`, d'après une victoire en D1 avec le Scribe (14 combats, 19 min).

- **Griffe d'ours** avec Encre : un seul bonus contre une cible Faible, 22 dégâts et 29 améliorée (avant : 31 et 39). La carte avait servi dans 8 des 14 combats.
- **Améliorations B** d'Offrande de sang, Soif de puissance et Adrénaline pure : 2 Énergie si l'Encre est vide (avant : 1, toujours moins bien que l'amélioration A).
- **Repos entre deux étages** : retiré en D4 et D5. Il reste à 30 % des PV manquants de D0 à D3.
- **Répétitions**, sur 300 cartes par cas, en D0 et D3 :

| Répétition                                        |   Avant   | Après |
| ------------------------------------------------- | :-------: | :---: |
| Même groupe ordinaire deux fois de suite, étage 1 |   24 %    |  0 %  |
| Même groupe ordinaire, étages 2 et 3              |    8 %    |  0 %  |
| Gardien déjà présent comme élite de l'étage       | 41 à 50 % |  0 %  |

Un même événement revenait dans 13 % des parties à trois événements. Il ne revient plus tant qu'il en reste d'autres.

Courbe mesurée sur les règles publiées, victoires (%) :

|                                |      D0      |      D1      |      D2      |      D3      |      D4      |      D5      |
| ------------------------------ | :----------: | :----------: | :----------: | :----------: | :----------: | :----------: |
| Règles `.9`                    |      75      |      56      |      49      |      41      |      37      |      19      |
| Règles `.10`                   |      73      |      56      |      48      |      42      |      30      |      17      |
| Scribe, règles `.10`           |      53      |      30      |      35      |      18      |      19      |      6       |
| PV perdus par étage, 1 / 2 / 3 | 30 / 44 / 46 | 34 / 43 / 53 | 47 / 51 / 62 | 57 / 55 / 69 | 71 / 51 / 73 | 83 / 59 / 76 |
| Parties simulées, règles `.10` |     240      |     320      |     320      |     320      |     320      |     320      |

Marge : 6 à 7 points. Seul l'écart de la D4 la dépasse, et il est voulu. Les chiffres `.9` de D4 et D5 portent ici sur 320 parties, contre 160 dans le tableau précédent.

## Suite : un pilote qui prépare ses tours

Règles `2026-12-28.1`, d'après une victoire en D1 avec le Scribe, sans Griffe d'ours (15 combats en 33 tours, 62 PV sur 68 à la fin).

### Le pilote

Le pilote automatique choisissait ses cartes une par une. Il ne voyait jamais « Vulnérable, puis Armure ou Force, puis grosse attaque avec Encre ». Le nouveau cherche le meilleur tour entier avant de jouer la première carte (`scripts/simulation-turn-planner.ts`, option `--pilot turn`). Il choisit aussi ses cartes et ses améliorations d'après leur effet réel, refuse celles qui ne valent pas une Frappe et paie pour retirer ses Frappes. Il ne lit ni les intentions cachées ni l'ordre de la pioche.

Victoires (%), sur les mêmes comptes et les mêmes départs :

| Pilote              | Règles | D0  | D1  | D2  | D3  | D4  | D5  |
| ------------------- | ------ | :-: | :-: | :-: | :-: | :-: | :-: |
| Une carte à la fois | `.10`  | 73  | 56  | 48  | 42  | 30  | 17  |
| Une carte à la fois | `28.1` | 72  | 54  | 49  | 40  | 24  | 15  |
| Tour entier         | `.10`  | 86  | 81  | 74  | 75  | 58  | 48  |
| Tour entier         | `28.1` | 89  | 80  | 74  | 75  | 56  | 45  |
| Tour entier, Scribe | `.10`  | 70  | 69  | 66  | 59  | 39  | 21  |
| Tour entier, Scribe | `28.1` | 78  | 56  | 65  | 68  | 38  | 11  |

240 parties par case en D0, 320 ensuite (marge de 6 à 7 points) ; 60 et 80 pour le Scribe (marge de 11 à 13 points). Un joueur qui prépare ses tours gagne donc trois parties sur quatre jusqu'en D3. Les règles `28.1` ne changent pas la courbe : elles corrigent des excès isolés.

### Ce qui change

**Coup de Pierre à Encre.** Trois réglages mesurés sur la version améliorée A, jouée avec Encre. Situation préparée : cible Vulnérable, 6 Force, 20 Armure, une autre carte améliorée en main.

| Réglage                                 | Une cible | Trois cibles | Victoires du Scribe en D1 avec deux copies au départ |
| --------------------------------------- | :-------: | :----------: | :--------------------------------------------------: |
| Avant : zone, 27, plus l'Armure         |    97     |     291      |                         70 %                         |
| **1. Zone, 22, sans l'Armure (retenu)** |    51     |     153      |                         63 %                         |
| 2. Une cible, 27, plus l'Armure         |    97     |      97      |                         64 %                         |
| 3. Zone, 22, plus la moitié de l'Armure |    75     |     225      |                         64 %                         |

Le réglage 1 place cette carte commune au niveau de la meilleure carte de zone peu commune (Tempête Runique, 159 sur trois cibles). Les trois réglages se valent en victoires ; seul le premier supprime les coups à plus de 90 dégâts.

**Autres cartes du même genre.** Une seule dépassait nettement les autres : Dossier : Guerrière au bouclier, amélioration A (90 dégâts pour 1 Énergie, sans Encre). Elle donne 8 Armure et inflige l'Armure une fois au lieu de deux : 51. Restent en tête des cartes rares à 3 Encre ou plus, comme Chapitre Légendaire (121).

**Gardiens**, avec le pilote qui prépare ses tours, en D1, environ 450 combats par case :

| Gardien | Changement                                                                                                          | PV perdus   | Défaites      |
| ------- | ------------------------------------------------------------------------------------------------------------------- | ----------- | ------------- |
| Osiris  | Son verdict suit l'écart : +5 à +14 dégâts (avant +8), +8 à +18 en phase 2 (avant +12). L'écart habituel est de 29. | 12,8 → 13,9 | 1,1 % → 1,9 % |
| Hydre   | La carte qui tranche une tête ne la cautérise plus : il faut toucher le corps ensuite, avec une autre carte.        | 11,2 → 15,2 | 2,2 % → 5,1 % |

Les autres gardiens coûtent 9, 17 puis 18 PV selon l'étage, avec 1 à 6 % de défaites.

**Œil de Maât.** Victoires en D1 quand la relique est donnée dès le départ, 160 parties par case (81 % sans relique) :

| Relique                                                    | Victoires  |
| ---------------------------------------------------------- | :--------: |
| Œil de Maât, avant : +1 Énergie par tour et Faible à tous  |    99 %    |
| Os de l'immortel, Disque solaire : +1 Énergie par tour     | 94 et 93 % |
| **Œil de Maât, maintenant : 5 Armure, ou 5 dégâts à tous** |    87 %    |
| Tambour Masqué, Aiguille de Kochtcheï (proposées avec lui) |    83 %    |

**Annonces.** Un ennemi de soutien resté seul (Apprenti druide, par exemple) attaquait même quand il annonçait une protection. Son intention est maintenant choisie parmi ses attaques, donc annoncée. Sa force ne change pas.

**Faible et Vulnérable.** Presque toutes les cartes posent 2 tours, quel que soit leur chiffre. La carte le dit quand le chiffre est différent. Deux potions duraient tout le combat sans le dire : 3 tours maintenant.

**Reliques de potions.** Bandoulière d'alchimiste demande 2 potions transportées pour être proposée, Prisme du distillateur 1. Le marchand, qui vend des potions, les garde.

### Faut-il durcir la D1 ?

Trois réglages mesurés, **aucun appliqué**. Victoires en D1 (%), 320 parties par case, 160 pour la dernière case du réglage C :

| Réglage                                              | Une carte à la fois | dont Scribe | Tour entier | dont Scribe |
| ---------------------------------------------------- | :-----------------: | :---------: | :---------: | :---------: |
| Règles `28.1`                                        |         54          |     28      |     80      |     56      |
| A. Élites et gardiens : PV +8 %, dégâts +15 %        |         36          |     11      |     64      |     35      |
| B. Tous les ennemis : PV +6 %, dégâts +10 %          |          —          |      —      |     65      |     31      |
| C. Tous les ennemis, de D1 à D5 : PV et dégâts +10 % |         38          |     13      |     57      |     35      |

Avec A ou B, la D1 passerait sous la D2 et la D3 (74 et 75 avec le pilote qui prépare ses tours) : il faudrait les durcir aussi. Avec C, elles tombent à 52 et 53. Dans tous les cas, un joueur moins précis perdrait deux parties de D1 sur trois, et presque neuf sur dix avec le Scribe.

## Suite : des cartes rares variées, un Griot lisible

Règles `2026-12-28.3`, d'après une défaite en D2 avec le Scribe et une victoire en D0 avec le Griot.

### Cartes rares

La même carte rare revenait d'une partie à l'autre : un compte neuf n'avait qu'une rare avec le Scribe et deux avec le Griot, alors qu'un boss en propose deux. Quand le royaume n'avait qu'une rare débloquée (Œil de Râ en Égypte), elle avait en plus une place réservée à chaque fois.

- Cinq rares au moins dès la première partie : Scribe 5, Griot 5, Bibliothécaire 6, Fou 13 (avant : 1, 2, 4 et 11).
- Une rare déjà proposée ne revient pas dans la même partie tant qu'il en reste d'autres.
- La place réservée au royaume demande au moins deux cartes de ce royaume.
- La Collection ne montre plus comme bloquées les cartes d'ouverture d'un héros.

Parties gagnées par le pilote qui prépare ses tours, 214 à 257 par case. Le dernier boss ne donne pas de carte, il est donc exclu :

| Par partie gagnée                               | D0 avant | D0 après | D1 avant | D1 après | D2 avant | D2 après |
| ----------------------------------------------- | :------: | :------: | :------: | :------: | :------: | :------: |
| Rares prises                                    |   2,5    |   2,0    |   2,2    |   2,0    |   1,9    |   1,9    |
| dont boss                                       |   1,6    |   1,3    |   1,5    |   1,4    |   1,3    |   1,3    |
| dont gardien d'antichambre                      |   0,7    |   0,5    |   0,4    |   0,4    |   0,4    |   0,3    |
| Parties où une même rare est proposée deux fois |   90 %   |   18 %   |   63 %   |   0 %    |   58 %   |   0 %    |

Le deck final compte 21 cartes : une sur dix est rare. Le passage aux étages de 8 salles n'a pas augmenté leur nombre (1,8 rare en 16 salles, 1,9 en 8, sur de vraies parties), mais il a raccourci le deck. Le gardien d'antichambre reste facultatif et coûte des PV : rien n'est retiré.

### Règles et annonces

- **Refrain** : le troisième temps donne 1 carte et 1 Énergie, avec une carte ou avec un pouvoir (avant : 1 Encre avec un pouvoir). Une carte Rythme sans rien à alterner est neutre ; elle remettait le compte à zéro.
- **Attaque Rythme** : proposée au Griot en dernière carte des récompenses ordinaires tant qu'il n'en a pas vu.
- **Attaque arrêtée en entier** : aucun de ses effets ne s'applique, quel que soit l'effet. Avant, seuls les états et la perte d'Encre étaient annulés, et seul le dernier coup comptait. Les pouvoirs de boss ne font pas partie de l'attaque.
- **Annonces** : voir plus bas, le nombre affiché est maintenant celui du coup.
- **Hydre** : une tête repoussée pendant la fin du tour n'agit qu'au tour suivant, comme à l'écran.

### Cartes et relique

| Élément                                            | Avant           | Après                             |
| -------------------------------------------------- | --------------- | --------------------------------- |
| Armure par Poison ou Saignement, toutes les cartes | sans limite     | 10 au plus, 15 avec Encre         |
| Écho de Mjolnir                                    | 10 dégâts       | 14 dégâts et 1 Vulnérable, à tous |
| Inscription Maudite                                | 5 et 3 Poison   | 9 dégâts et 5 Poison              |
| Registre du Skalde                                 | 1 or par ennemi | 4 or par ennemi, 12 au plus       |

Les dégâts par Poison ou Saignement restent sans limite (Invocation Ancestrale : 116 vus en partie). Une carte rare qui termine un combat préparé est une récompense ; une Armure sans limite supprimait le danger.

### Les annonces, comparées aux coups réels

`announced-damage.test.ts` compare les dégâts annoncés et infligés pour chaque capacité de chaque ennemi, dans neuf situations : seul, avec l'échelle d'une difficulté, héros qui saigne, héros Vulnérable, relique, deux alliés, changement de phase, Force, Refrain du Griot. Un dernier essai couvre les attaques qui comptent l'Armure. Le même contrôle a tourné sur environ 1 400 tours de parties simulées. Écarts corrigés :

- bonus de boss mal arrondi, ou absent du total quand l'Armure couvrait tout ;
- bonus de Chasse de Fenrir sur un héros que l'attaque vient de rendre Vulnérable (22 annoncés, 25 infligés) ;
- attaques « +1 par 2 Armure » d'un boss qui a aussi un bonus (22 annoncés, 25 infligés) ;
- « Représailles alliées » : 3 dégâts par allié et Vulnérable, jamais annoncés ; trois autres attaques frappent aussi les alliés ;
- boss qui passe en phase 2 : il frappe déjà avec ses bonus de phase 2.

Les quatre attaques liées aux alliés ont une seule définition (`counterplay.ts`), lue par le moteur et par l'affichage.

Reste un écart, sans effet sur les PV annoncés : quand l'Armure arrête tout le coup, Vulnérable ne passe pas et le bonus du boss est un peu plus faible que le nombre affiché (37 affichés, 34 infligés). La prévision de PV perdus est jouée par le moteur, elle est exacte.

### Victoires

Mêmes comptes et mêmes départs, 240 parties en D0, 320 ensuite (marge de 6 à 7 points par case) :

| Pilote (%)                 | Règles | D0  | D1  | D2  | D3  | D4  | D5  |
| -------------------------- | ------ | :-: | :-: | :-: | :-: | :-: | :-: |
| Une carte à la fois        | `28.1` | 72  | 54  | 49  | 40  | 24  | 15  |
| Une carte à la fois        | `28.3` | 77  | 56  | 55  | 44  | 31  | 14  |
| Tour entier                | `28.1` | 89  | 80  | 74  | 75  | 56  | 45  |
| Tour entier                | `28.3` | 90  | 81  | 76  | 74  | 59  | 45  |
| Une carte à la fois, Griot | `28.1` | 72  | 65  | 59  | 69  | 43  | 24  |
| Une carte à la fois, Griot | `28.3` | 82  | 73  | 68  | 64  | 51  | 28  |
| Tour entier, Griot         | `28.1` | 90  | 93  | 84  | 91  | 78  | 66  |
| Tour entier, Griot         | `28.3` | 97  | 90  | 89  | 89  | 76  | 64  |

La courbe ne bouge pas pour un joueur qui prépare ses tours. Elle monte d'environ 4 points en moyenne pour un joueur qui joue carte par carte : une attaque arrêtée ne laisse plus rien derrière elle, et le Refrain se casse moins souvent. Les cases du Griot portent sur 60 à 80 parties (marge de 11 à 13 points).

Ces séries datent d'avant les dernières corrections d'annonces, qui ne changent pas les coups. Elles datent aussi d'avant le réglage du premier tour en D2, décrit plus bas : avec lui, la D2 donne 53 % (une carte à la fois) et 80 % (tour entier).

### Le premier tour en D2

Le robot trouve que l'étage 3 de la D2 frappe trop fort dès le premier tour. C'était exact : il annonçait plus que la D3, car la règle « un ennemi se protège d'abord » dans les groupes de quatre ne commençait qu'en D3.

| Combats ordinaires de l'étage 3             | D0  | D1  | D2  | D3  | D4  |
| ------------------------------------------- | :-: | :-: | :-: | :-: | :-: |
| Dégâts annoncés au premier tour, en moyenne | 26  | 36  | 54  | 51  | 55  |

Trois réglages essayés en D2. **Le réglage B est appliqué**, en D2 seulement ; la D3 et la suite gardent leur règle :

| Réglage en D2                                              | Annoncés | PV perdus au tour 1 | Victoires, une carte à la fois | Victoires, tour entier |
| ---------------------------------------------------------- | :------: | :-----------------: | :----------------------------: | :--------------------: |
| Avant                                                      |    54    |        10,5         |              55 %              |          76 %          |
| A. Même règle qu'en D3 (groupes de quatre)                 |    50    |         9,1         |              55 %              |          75 %          |
| B. Groupes de trois et quatre, le plus faible se protège   |    41    |         5,4         |              53 %              |          80 %          |
| C. Groupes de trois et quatre, les plus forts se protègent |    38    |         4,4         |              56 %              |          85 %          |

Pourquoi B : la montée devient régulière (26, 36, 41, 51, 55) et les victoires restent dans la marge. C rend la D2 plus facile que la D1 pour un joueur qui prépare ses tours.

### Limites de cette version

- Aucune vraie personne n'a encore joué cette version. Depuis le 24 décembre, les vraies parties se comptent sur une main.
- Sur un écran de 1280 × 720, les longs textes de carte restent coupés dans la main ; le texte entier est dans la bulle.
- Non touchés : la force du Scribe, le combat de Hel et celui du Gardien du chapitre.

## Suite : des annonces complètes, des alliés expliqués

Règles `2026-12-28.4`, d'après deux victoires avec le Griot, en D1 (18 min) et en D2 (22 min).

### Annonces

- **Ligne cachée** : le reflet de Tezcatlipoca pouvait se retrouver derrière « +1 ». Une ligne qui ajoute des dégâts n'est plus jamais repliée, le titre donne les deux coups (« DÉG 14 + 10 ») et les effets barrés passent en dernier.
- **Hydre, « DÉG 11 » pour 2 PV perdus** : la formule était juste, l'Armure lue ne l'était pas. Les têtes, plus rapides, entament l'Armure avant que le corps frappe. L'annonce prend maintenant l'Armure restante au moment du coup, calculée par la prévision. Même calcul pour Déchire-armure de Fenrir.

### Règles

| Élément                              | Avant                                  | Après                                         |
| ------------------------------------ | -------------------------------------- | --------------------------------------------- |
| Mort d'un boss                       | ses créatures continuent le combat     | elles tombent avec lui, combat gagné          |
| Gardien du dernier étage, ressources | celles d'une élite (1, 2, 2, 3, 3, 4)  | en plus, celles d'un boss (3, 5, 6, 8, 9, 11) |
| Masque de Bois, amélioration A       | 10 Armure, 2 Faible, reprend une carte | 10 Armure, 2 Faible                           |
| Charme du guérisseur sans soin en %  | proposé, sans effet                    | jamais proposé                                |

Le gardien du dernier étage donnait de l'or, une carte ou une relique qui ne servaient plus qu'à un combat. Les ressources de Bibliothèque servent toujours, et ne rendent pas le boss suivant plus facile.

### Victoires

Mêmes comptes et mêmes départs, 320 parties par case (marge de 5 points environ) :

| Pilote (%)          | Règles | D1  | D2  |
| ------------------- | ------ | :-: | :-: |
| Une carte à la fois | `28.3` | 56  | 53  |
| Une carte à la fois | `28.4` | 58  | 55  |
| Tour entier         | `28.3` | 81  | 80  |
| Tour entier         | `28.4` | 83  | 84  |

Les autres difficultés n'ont pas été rejouées.

### Gardiens tués en un ou deux tours

Le constat est juste, et il ne concerne pas que la D1 : un joueur qui prépare ses tours tue le gardien d'antichambre en deux tours au plus dans 47 à 56 % des cas en D1, 43 à 52 % en D2, et 25 à 47 % en D5.

Réglage A essayé : gardiens de D1 à +25 % de PV et +10 % de dégâts ; à l'étage 1 de la D2, élites à +10 % de dégâts environ, boss à +6 % de PV et +10 % de dégâts environ. Le réglage B (gardiens à +50 % de PV et +20 % de dégâts) a été abandonné après 160 parties : la D1 tombait de 81 à 68 %.

| Réglage A                              | D1 avant | D1 après | D2 avant | D2 après |
| -------------------------------------- | :------: | :------: | :------: | :------: |
| Victoires, une carte à la fois         |   58 %   |   53 %   |   55 %   |   53 %   |
| Victoires, tour entier                 |   83 %   |   78 %   |   84 %   |   78 %   |
| Scribe, une carte à la fois            |   36 %   |   25 %   |   35 %   |   43 %   |
| PV perdus à l'étage 1, tour entier     |    24    |    28    |    32    |    39    |
| Morts à l'étage 1, une carte à la fois |   4 %    |   8 %    |   8 %    |   12 %   |

En D2 seulement, il redonne une pente régulière à un joueur qui prépare ses tours (D1 83, D2 78, D3 74 en règles `28.3`) ; sans lui, la D2 n'était pas plus dure que la D1. **Il est appliqué en D2 seulement.** Appliqué aussi en D1, il remettrait les deux difficultés au même niveau et pèserait surtout sur le Scribe.

## Suite : un chaudron plus solide, des reliques qui servent

Règles `2026-12-28.5`, d'après une victoire en D2 avec le Scribe (23 min 34, 10 histoires) et un rapport sur l'Ombre de Dagda.

### Le poids des histoires en D2

Mêmes comptes (cartes et reliques d'un joueur qui arrive en D2), seul le nombre d'histoires change. 320 parties par ligne (marge de 5 points environ), 80 par héros (marge de 10 points environ). Mesuré avec les règles `2026-12-28.4`.

| Histoires | Pilote              | Toutes | Scribe | Bibliothécaire | Griot | Fou |
| --------: | ------------------- | :----: | :----: | :------------: | :---: | :-: |
|         0 | une carte à la fois |   6    |   0    |       11       |   8   |  5  |
|         2 | une carte à la fois |   18   |   5    |       20       |  31   | 18  |
|        10 | une carte à la fois |   61   |   34   |       61       |  84   | 64  |
|        20 | une carte à la fois |   63   |   51   |       56       |  84   | 60  |
|         0 | tour entier         |   25   |   6    |       20       |  41   | 31  |
|         2 | tour entier         |   58   |   25   |       59       |  76   | 70  |
|        10 | tour entier         |   84   |   66   |       88       |  95   | 88  |
|        20 | tour entier         |   89   |   76   |       95       |  95   | 89  |

- Les dix premières histoires font presque tout. Les deux premières (Encyclopédie du Savoir, +1 carte par tour, et Traité de l'Énergie, 2 Encre au départ, 27 Pages en tout) comptent à elles seules pour la moitié de l'écart quand le pilote prépare ses tours.
- De 10 à 20 histoires, seul le Scribe progresse encore.
- Les comptes simulés arrivent en D2 avec 9 à 12 histoires.

Les histoires sont ajoutées dans l'ordre d'achat du compte testé, puis de la moins chère à la plus chère.

### Ombre de Dagda

95 ou 96 combats de boss d'étage 3 en D2 par pilote, rejoués à l'identique (même héros, même deck, mêmes PV au départ) :

| Combat d'étage 3 en D2                             |   Avant   | Proposition seule | Version retenue |
| -------------------------------------------------- | :-------: | :---------------: | :-------------: |
| Victoires, une carte à la fois                     |   96 %    |       98 %        |      98 %       |
| Victoires, tour entier                             |   98 %    |       99 %        |      99 %       |
| Tours, une carte à la fois / tour entier           | 4,6 / 3,8 |     4,6 / 3,8     |    4,4 / 3,7    |
| Festin ou Famine au moins une fois, une carte      |   88 %    |       92 %        |      81 %       |
| Festin ou Famine au moins une fois, tour           |   85 %    |       86 %        |      56 %       |
| dont servi au retour de la phase 2, tour           |   70 %    |       54 %        |       0 %       |
| Chaudrons détruits par une seule carte, par combat |   0,39    |         0         |        0        |

Le rapport disait que ni le Festin ni la Famine ne se déclenchaient. Ils se déclenchaient, mais le plus souvent au retour du chaudron en phase 2, dans la même action, sans annonce et sans réponse possible. Le joueur ne voyait donc qu'un chaudron inutile.

- Le chaudron arrive avec 8 Armure, au début et à chaque retour.
- Une carte lui retire au plus la moitié de ses PV max.
- Ses PV suivent ceux de Dagda : 20 au minimum, 32 à l'étage 3 de la D2. Ils étaient fixes.
- L'action qui lance la phase 2 ne sert plus de recette. Le joueur a un tour pour détruire le chaudron, puis une recette sort à chaque action.
- Si la recette d'un chaudron encore debout tombe sur cette action, l'annonce donne les valeurs de la phase 2 (18 PV et 3 Force au lieu de 14 et 2).
- Les dégâts de Dagda n'ont pas bougé.

Même contrôle en D0, sur des comptes sans aucune histoire (134 à 160 combats par case) : de 95 à 97 % de victoires à l'étage 1 et 99 % avant comme après à l'étage 3 pour le pilote qui joue une carte à la fois, 99 à 100 % partout pour l'autre. Les PV perdus baissent de 0,4 à 1,5 par combat gagné.

Les encriers de l'Archiviste et les têtes de l'Hydre n'ont pas ce défaut, et ne changent pas. Un quart environ tombe en une carte (24 à 29 % des encriers, 19 à 29 % des têtes), mais les encriers corrompent les cartes dès leur arrivée, et trancher plusieurs têtes d'un coup fait partie de la règle de l'Hydre.

### Vers d'Arès

Le rapport demandait de passer la version encrée de 3 à 2 Force, ou de retirer sa copie. Mesuré avec le Scribe en D2, 10 histoires, la carte ajoutée au deck de départ, 320 parties par case (marge de 5 points environ). Le pilote la joue encrée environ dix fois par partie.

| Vers d'Arès avec Encre                | Une carte à la fois | Tour entier |
| ------------------------------------- | :-----------------: | :---------: |
| 8 Armure, 3 Force, une copie (actuel) |        44 %         |    78 %     |
| 8 Armure, 2 Force, une copie          |        47 %         |    76 %     |
| 8 Armure, 3 Force, sans copie         |        52 %         |    78 %     |
| Carte non ajoutée au deck             |        46 %         |    64 %     |

La carte est bien forte pour un joueur qui prépare ses tours : 14 points de victoires en plus. Mais cette force ne vient ni de la troisième Force ni de la copie, et aucune des deux retouches ne la réduit. Le Scribe reste le héros le plus faible en D2. **La carte n'a pas été changée.**

### Reliques sans mécanisme

`relic-needs.ts` retire une relique des récompenses, des boutiques et des événements tant que le héros n'a rien pour la faire marcher (deck avec améliorations et versions encrées, reliques, alliés, pouvoirs d'Encre).

| Il faut                                         | Reliques                                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| des Épines                                      | Compas du Bosquet                                                                                            |
| du Poison                                       | Idole Scarabée, Grimoire Venimeux                                                                            |
| du Saignement                                   | Graine de Ronce, Codex Hémorragique                                                                          |
| de la Vulnérabilité                             | Œil de Méduse                                                                                                |
| un affaiblissement, quelle qu'en soit la source | Croc du Jaguar                                                                                               |
| une carte qui affaiblit                         | Ichor d'Hydre, Plume de la Morrigane                                                                         |
| une carte qui applique Vulnérable               | Étendard de l'Aigle                                                                                          |
| une carte qui donne de la Concentration         | Garde Ouchebti                                                                                               |
| de l'Épuisement                                 | Ichor de rejeton du Vide, Instruments du chirurgien Mi-Go (Pouvoirs compris), Lanterne Mi-Go (hors Pouvoirs) |

### Annonces et textes

- **Osiris et un allié** : la prévision ne comptait le bonus du verdict que contre le héros. L'allié visé voit maintenant le même total que l'annonce, même si le premier coup suffit à le tuer.
- **« dont +7 de bonus »** : le bonus d'un boss était écrit sans l'effet de la difficulté. En D2, il se lit maintenant +11, comme il frappe (24 + 11 = 35).
- **« Faible 1 tour » en double** : le coup et le verdict l'appliquent tous les deux, et cela ne s'additionne pas. Une seule ligne reste, la plus longue. Si le coup vise un allié, l'affaiblissement du héros porte « (vous) ».
- **La République** : le choix en plus vaut pour les combats ordinaires, les élites et les gardiens. Seuls les boss y échappent, comme pour la Drachme de l'Oracle. Le texte le dit.
- **Lentille de l'archiviste** : « la première carte Pouvoir ».
- **Antichambre du dernier étage** : le gain est sur la pastille du bouton, « Affronter le gardien (+6 Ambre) ».

### Contrôle

D2, 10 histoires, 320 parties par case : 61 % puis 66 % pour le pilote qui joue une carte à la fois, 84 % avant comme après pour celui qui prépare ses tours. Les autres difficultés n'ont pas été rejouées en entier.

## Limites

- Aucune personne n'a encore joué cette version.
- Le pilote automatique joue mal contre Tezcatlipoca quand il connaît les vrais dégâts du reflet : il se défend sans fin. Les deux versions ont donc été comparées avec l'ancienne estimation.
- Le pilote qui joue une carte à la fois ne cherche pas à jouer Griffe d'ours avec Encre sur une cible Faible ; celui qui prépare ses tours le fait.
- Le Boss Rush n'est pas simulé.

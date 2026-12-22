# Progression, points de vie et difficulté

21 décembre 2026 · Règles `2026-12-21.1` · [Comparaison par partie](evenements-et-difficulte.csv) · [Mesures précédentes](METAPROGRESSION.md)

**À progression maximale, le pilote gagne 83 parties sur 160 en D5 (51,9 %), contre 103 auparavant (64,4 %).** Les deux comptes qui montent en difficulté avec leurs déblocages gagnent 38 parties sur 120 en D5 (31,7 %). Le [contrôle sur de nouveaux tirages](#contrôle-sur-de-nouveaux-tirages) porte ensuite ces deux taux à 54,6 % et 34 % sur les séries cumulées. L’écart entre ces deux pourcentages combine des profils et des tirages différents. La progression maximale inclut 45 histoires et toutes les cartes et reliques éligibles.

## Les victoires baissent-elles avec les déblocages ?

Les deux comptes conservent leurs achats, leurs cartes, leurs reliques et leur bestiaire à chaque palier. Le [premier compte](profils-d1-d5.json) passe de 100 à 187 reliques débloquées. Selon le héros et le départ, il dispose de 63 à 72 cartes éligibles en D1 et de 82 à 90 en D5. Ces [comptages](DIFFICULTE.md) décrivent le contenu accessible avant les filtres propres à chaque récompense. Le [deuxième compte](profils-confirmation.json) a suivi un autre parcours. Les parties mesurées ne modifient pas les profils enregistrés.

| Difficulté | Histoires par compte | Compte 1 sur 80 | Compte 2 sur 40 | Avant sur 120 | Après sur 120 |
| ---------- | -------------------- | --------------: | --------------: | ------------: | ------------: |
| D1         | 15 et 14             |              72 |              38 |           115 |  110 (91,7 %) |
| D2         | 22 et 23             |              66 |              35 |           110 |  101 (84,2 %) |
| D3         | 30 et 27             |              63 |              32 |           103 |   95 (79,2 %) |
| D4         | 34 et 31             |              52 |              22 |            85 |   74 (61,7 %) |
| D5         | 36 et 33             |              26 |              12 |            48 |   38 (31,7 %) |

Sur ces départs, les victoires diminuent à chaque palier sur **chacun des deux comptes**. La D1 reste très accessible. Six victoires séparent la D2 de la D3. Ce faible écart peut varier d’une série à l’autre. Le saut le plus important se situe entre D4 et D5, avec 36 victoires de moins sur 120.

## D’où venaient les PV en finale ?

Sur les 80 premiers départs en D5 à progression maximale, le pilote commençait avec 83 PV max. Parmi les 53 parties qui atteignaient la finale, les événements ajoutaient en moyenne 63,5 PV max, les boutiques 0 et les autres sources 0,9. Les personnages arrivaient devant le boss avec 135,9 PV sur 147,4 en moyenne.

| Réglage sur les mêmes 80 départs | PV max gagnés en événement¹ | PV actuels en finale¹ | PV max en finale¹ | Finales atteintes | Victoires |
| -------------------------------- | --------------------------: | --------------------: | ----------------: | ----------------: | --------: |
| Règles du 20 décembre            |                        63,5 |                 135,9 |             147,4 |                53 |        50 |
| Seuls les événements changent    |                        30,7 |                 101,1 |             114,5 |                46 |        39 |
| Événements et Chardon Sanglant   |                        30,1 |                 101,5 |             114,4 |                47 |        38 |

¹ Moyennes sur les parties arrivées au boss. Le groupe de survivants varie selon les règles. Lors d’un événement, le pilote prend la première option disponible sans sélection de carte ou de relique supplémentaire. À défaut, il prend la dernière option disponible. Un joueur qui privilégie les soins ou les sacrifices peut donc obtenir d’autres résultats.

## Changements retenus

- **Événements.** Les 27 options qui augmentent les PV actuels et maximum donnent désormais 8 à 20 PV au lieu de 20 à 50. Les 12 options qui coûtent des PV donnent 12 à 30 PV max et laissent toujours au moins 1 PV. Au sarcophage, le joueur peut par exemple récupérer 8 PV et augmenter son maximum de 8, ou perdre 15 PV pour augmenter son maximum de 18. Les coûts en or, les malédictions et les purges sont conservés.
- **Chardon Sanglant.** La première Attaque du tour accorde 3 points d’Armure et 1 par ennemi vivant supplémentaire avant le coup. Face à trois ennemis, elle donne 5 au lieu de 7. Face à un seul, elle donne toujours 3. Le Saignement reste identique. Le Griot commence avec cette relique commune et les autres héros peuvent la trouver.
- **D1 à D3.** Les multiplicateurs de base des PV et des dégâts ennemis passent respectivement à 1,14 et 1,14 en D1, 1,16 et 1,21 en D2, 1,19 et 1,29 en D3. Une fois la réduction du premier étage appliquée, les ennemis de D1 ont environ 34 % de PV et 29,8 % de dégâts de plus qu’en D0 avant arrondi. En D3, la probabilité d’une escorte en combat d’élite passe de 30 % à 45 %. À réglage identique par ailleurs, ce dernier changement fait passer les victoires de 99 à 95 sur 120. Les probabilités de D4 et D5 restent à 55 % et 85 %.
- **Portée.** Les événements et le Chardon changent aussi en D0, D4 et D5. Ces trois niveaux gardent leurs multiplicateurs. Le contrôle de D0 figure plus bas.

## Stratégies en D5

La série complémentaire `dec20-conf` ajoute 80 parties avec 36 histoires et 80 avec la collection complète. Les totaux en progression englobent les 120 parties D5 du premier tableau. Chaque personnage suit une seule stratégie dans cette comparaison.

| Stratégie             | En progression avant sur 50 | Après sur 50 | Au maximum avant sur 40 | Après sur 40 |
| --------------------- | --------------------------: | -----------: | ----------------------: | -----------: |
| Scribe Encre          |                          20 |           17 |                      29 |           24 |
| Griot Rythme          |                          33 |           20 |                      31 |           21 |
| Bibliothécaire Armure |                          18 |           14 |                      19 |           14 |
| Fou Dette             |                          20 |           17 |                      24 |           24 |
| **Ensemble**          |                  **91/200** |   **68/200** |             **103/160** |   **83/160** |

Sur les 200 départs en progression de cette comparaison, 93 des 132 défaites ont lieu face à un groupe ordinaire d’au moins trois ennemis. Le pilote atteint la finale 84 fois et la remporte 68 fois. Au maximum, il atteint 102 finales et en remporte 83. Les PV à l’entrée de la finale passent en moyenne de 136,3 sur 148,1 à 102,3 sur 113,8. Les combats de groupe restent le principal point à observer en partie, surtout au passage de D4 à D5.

## Contrôle sur de nouveaux tirages

Le [lot de contrôle](controle-21.csv) comprend une série jouée après les réglages. Elle utilise les graines `dec21-test-0` à `dec21-test-19`. Les parties D1 à D5 reprennent le premier compte. Les mêmes graines servent à chaque niveau et en D5 avec la collection complète. Pour garder la même répartition des comptes à tous les paliers, le cumul ci-dessous exclut les 80 parties supplémentaires `dec20-conf` du compte à 36 histoires. Il inclut les deux séries précédentes à progression maximale.

| Niveau      | Nouveau lot |            Cumul | Scribe | Griot | Bibliothécaire | Fou |
| ----------- | ----------: | ---------------: | -----: | ----: | -------------: | --: |
| D1          |       74/80 |   184/200 (92 %) |     45 |    47 |             44 |  48 |
| D2          |       71/80 |   172/200 (86 %) |     45 |    37 |             45 |  45 |
| D3          |       56/80 | 151/200 (75,5 %) |     37 |    33 |             40 |  41 |
| D4          |       51/80 | 125/200 (62,5 %) |     33 |    32 |             29 |  31 |
| D5          |       30/80 |    68/200 (34 %) |     14 |    20 |             14 |  20 |
| D5 maximale |       48/80 | 131/240 (54,6 %) |     38 |    34 |             23 |  36 |

Chaque héros joue 50 parties dans le cumul par palier et 60 en D5 maximale. Dans ce contrôle, les résultats des héros pris séparément peuvent remonter d’un palier à l’autre. Les mêmes tirages initiaux peuvent aussi mener à des parcours différents après un choix, une récompense ou un tour supplémentaire.

**À tirages de départ identiques en D5**, le compte à 36 histoires gagne 86 parties sur 240 (35,8 %), contre 131 sur 240 (54,6 %) avec les 45 histoires et la collection complète. Cette comparaison reprend les trois séries de 80 départs du premier compte, sans le deuxième compte à 33 histoires. Le gain de 18,8 points combine l’accès aux cartes, aux reliques et aux bonus permanents.

Sur les 200 parties D5 du tableau, 81 des 132 défaites surviennent contre un groupe ordinaire d’au moins trois ennemis. Le pilote gagne 68 des 90 finales atteintes. Ce résultat suggère de vérifier d’abord si les joueurs peuvent anticiper les dégâts des groupes et y répondre.

Le contrôle comprend aussi 20 parties de découverte en D0 avec le Scribe Encre sans histoire achetée. Le pilote atteint 20 finales et en gagne 18. Ce petit échantillon ne mesure pas l’apprentissage des commandes par un débutant.

### Trois stratégies de la Bibliothécaire

Chaque case représente 60 départs en D5 avec les mêmes graines, sur les séries `bilan-1812`, `dec20-conf` et `dec21-test`. Seule la préférence du pilote change entre les colonnes. Les parties Pioche et Archives sont séparées des totaux précédents.

| Progression                         | Armure | Pioche | Archives |
| ----------------------------------- | -----: | -----: | -------: |
| 36 histoires                        |  17/60 |   7/60 |    13/60 |
| 45 histoires et collection complète |  23/60 |  11/60 |    13/60 |

**La différence apparaît surtout avant le boss final.** Au maximum, Armure atteint 31 finales et en gagne 23, Pioche en atteint 15 et en gagne 11, Archives en atteint 19 et en gagne 13. Les groupes ordinaires d’au moins trois ennemis infligent 27 défaites à Armure, 37 à Pioche et 36 à Archives.

La Bibliothécaire Armure obtient le meilleur résultat des trois voies de ce héros, tout en restant derrière les trois autres héros à progression maximale. L’écart justifie de regarder les tours de préparation de Pioche et Archives face aux groupes avant de réduire l’efficacité générale de l’Armure. Le pilote choisit ses récompenses selon sa voie, mais l’algorithme qui choisit la carte à jouer en combat est commun aux trois voies. Il peut donc sous-estimer les enchaînements qui exigent de préparer le tour suivant.

## Reproduire les mesures

Le pilote joue sans condition de départ. Le type de deck oriente ses choix de cartes, d’améliorations et de reliques. Une partie orientée Pioche ou Archives peut contenir des cartes d’Armure. Les préférences du pilote, sa façon de parcourir la carte et son usage des pouvoirs limitent ce que ces mesures disent du jeu humain.

Le [fichier de comparaison](evenements-et-difficulte.csv) reprend les 840 lignes du [fichier du 20 décembre](metaprogression.csv). La colonne `oldWin` donne le résultat du 20 décembre. Les autres mesures portent sur les règles du 21. Les PV en finale sont mesurés au début du combat et avant le soin de victoire. Les colonnes de finale restent vides si le personnage n’y arrive pas. La colonne `eventMaxHpGained` cumule les gains de PV max en événement jusqu’à la fin de chaque partie.

Le [second fichier](controle-21.csv) contient 480 parties de contrôle des quatre héros, 20 avec le Scribe en D0 et 240 pour les voies Pioche et Archives. Parmi ces 240 parties, 80 utilisent les nouveaux tirages et 160 reprennent les tirages antérieurs avec ces deux préférences. La taille du groupe indique les ennemis inscrits sur la carte, avant les éventuels renforts.

Exemples pour un compte en progression, la collection complète et le contrôle sur d’autres départs. L’option `--json` suivie d’un chemin de fichier exporte les résultats par partie.

```sh
npm run simulate -- 20 5 null scribe none bilan-1812 --build ink --climb docs/bilan-2026-12-18/profils-d1-d5.json
npm run simulate -- 10 3 null bibliothecaire none verif-1912 --build armor --climb docs/bilan-2026-12-18/profils-confirmation.json
npm run simulate -- 20 5 null griot max bilan-1812 --build rhythm --full-collection
npm run simulate -- 20 5 null fou max dec20-conf --build debt --full-collection
npm run simulate -- 20 5 null bibliothecaire none dec21-test --build draw --climb docs/bilan-2026-12-18/profils-d1-d5.json
```

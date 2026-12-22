# Bibliothécaire, Pioche et Archives

21 décembre 2026 · Règles `2026-12-21.2` · [Résultats des 1 080 parties](onglets.csv) · [Mesure précédente](EVENEMENTS-ET-DIFFICULTE.md)

**À 36 histoires, les trois stratégies gagnent entre 19 et 20 parties sur 60 en D5.** Avec les 45 histoires et la collection entière, Armure conserve une avance de 12 victoires sur Pioche et de 15 sur Archives. Le nouveau bonus aide aussi les decks Armure qui utilisent des cartes de pioche.

## Ce qui change en combat

Les **Onglets de Marge** donnent toujours 5 Armure en fin de tour si le joueur garde au moins trois cartes en main. Face à un groupe d’au moins trois ennemis, la relique porte ensuite l’Armure à 16 minimum si une carte jouée ce tour a fait piocher ou archiver une carte sans augmenter l’Armure. À 7 Armure, le joueur termine donc à 16. À 19, il termine à 24. La protection arrive après les actions du joueur, ce qui empêche de la convertir en dégâts pendant le même tour.

- Catalogue ou Marque-Page peuvent activer le minimum. Vision, la pioche de début de tour et les pioches d’autres reliques ne l’activent pas. Une carte qui donne de l’Armure en piochant conserve son effet habituel.
- Si une carte est effectivement archivée, le bonus peut se déclencher même si la pioche de remplacement échoue. Il faut encore avoir trois cartes en main à la fin du tour. Éliminer une cible qui reste dans son emplacement ne fait pas perdre le bénéfice du groupe.
- La règle suit la relique. D’autres héros peuvent en profiter s’ils la trouvent. L’état Pétrifié empêche désormais aussi le bonus de base des Onglets. Les cartes d’Armure et les caractéristiques des ennemis restent identiques.
- L’interface montre la condition à remplir et le total d’Armure prévu si le joueur termine son tour. Le jeu réévalue ce total après chaque action et conserve l’activation lors d’une sauvegarde.

## D5 à tirages identiques

Chaque ligne compare les mêmes 60 départs sur les deux versions. La dernière colonne indique les défaites contre un groupe ordinaire d’au moins trois ennemis. Les variantes d’un même départ peuvent diverger dès que les choix du pilote ou les récompenses changent.

| Histoires                 | Voie     | Victoires avant | Après | Finales atteintes avant | Après | Défaites en groupe avant → après |
| ------------------------- | -------- | --------------: | ----: | ----------------------: | ----: | -------------------------------: |
| 36                        | Pioche   |               7 |    19 |                       8 |    23 |                          38 → 26 |
| 36                        | Archives |              13 |    20 |                      14 |    24 |                          35 → 27 |
| 36                        | Armure   |              17 |    19 |                      24 |    25 |                          32 → 30 |
| 45 et collection complète | Pioche   |              11 |    22 |                      15 |    27 |                          37 → 24 |
| 45 et collection complète | Archives |              13 |    19 |                      19 |    24 |                          36 → 29 |
| 45 et collection complète | Armure   |              23 |    34 |                      31 |    38 |                          27 → 20 |

Le pilote choisit cartes et récompenses selon sa voie. Il garde la même logique pour jouer ses cartes en combat. Un deck orienté Armure peut donc profiter des Onglets lorsqu’il joue Catalogue, Marque-Page ou d’autres cartes de pioche. À progression maximale, Armure profite autant du changement que Pioche en nombre de victoires supplémentaires. Le retard des Archives reste marqué.

Les essais de réglage ont utilisé `bilan-1812` et `dec20-conf`. Sur les 20 autres départs par voie, `dec21-test`, les victoires à 36 histoires passent de 3 à 9 en Pioche, de 4 à 6 en Archives et restent à 6 en Armure. À progression maximale, elles passent respectivement de 3 à 2, de 8 à 8 et de 9 à 12. **Le gain des voies Pioche et Archives à progression maximale reste à confirmer** sur d’autres parties.

## Montée en difficulté

Ce tableau concerne uniquement la Bibliothécaire. Les déblocages reprennent le [compte de référence](profils-d1-d5.json) à chaque palier, avec son historique de cartes, de reliques et d’achats. Chaque colonne de stratégie compte 60 départs par ligne, soit 180 parties par niveau. Les parties mesurées ne modifient pas les profils.

| Palier      | Histoires | Pioche | Archives | Armure |         Ensemble |
| ----------- | --------: | -----: | -------: | -----: | ---------------: |
| D1          |        15 |     55 |       58 |     55 | 168/180 (93,3 %) |
| D2          |        22 |     49 |       47 |     54 | 150/180 (83,3 %) |
| D3          |        30 |     41 |       45 |     49 |   135/180 (75 %) |
| D4          |        34 |     34 |       36 |     43 | 113/180 (62,8 %) |
| D5          |        36 |     19 |       20 |     19 |  58/180 (32,2 %) |
| D5 complète |        45 |     22 |       19 |     34 |  75/180 (41,7 %) |

Les victoires diminuent à chaque palier pour chacune des trois voies sur les séries cumulées. Pendant cette montée, les cartes éligibles de la Bibliothécaire passent de 63–66 en D1 à 83–84 en D5 selon le départ, et les reliques débloquées de 100 à 187. Avec la collection entière, la Bibliothécaire dispose de 90 cartes éligibles et de 194 reliques débloquées avant les filtres propres à chaque récompense.

Le premier lot de 60 parties donnait 39 victoires aussi bien en D3 qu’en D4. Les deux autres lots donnent respectivement 49 contre 38 et 47 contre 36. La D1 reste très accessible. Le principal saut de difficulté se situe entre D4 et D5, avec 55 victoires de moins sur 180. La moyenne de D5 masque aussi une particularité des Archives, qui passent de 20 à 19 victoires avec tous les déblocages. Une partie d’écart sur 60 ne permet pas de conclure que la progression pénalise cette voie.

## Reproduire les séries

Les trois séries contiennent chacune 20 graines par profil et par voie. Le [CSV](onglets.csv) distingue le niveau, la collection, le nombre de cartes et de reliques ouvertes et le résultat de chaque départ. `oldWin` compare uniquement les parties D5 aux règles `2026-12-21.1`. Les autres colonnes décrivent les nouvelles parties. Les PV de fin de finale précèdent les soins de victoire.

```sh
npm run simulate -- 20 3 null bibliothecaire none bilan-1812 --build draw --climb docs/bilan-2026-12-18/profils-d1-d5.json
npm run simulate -- 20 5 null bibliothecaire none dec20-conf --build archive --climb docs/bilan-2026-12-18/profils-d1-d5.json
npm run simulate -- 20 5 null bibliothecaire max dec21-test --build armor --full-collection
```

En partie réelle, relever les moments où le joueur hésite entre jouer une dernière carte et conserver les trois nécessaires à la protection. Vérifier en particulier si les Archives améliorées au tour suivant compensent le coût de leur mise en place et si l’annonce de l’Armure de fin de tour aide à faire ce choix.

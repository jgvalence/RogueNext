# Pioche, Archives et transition D4–D5

21 décembre 2026 · Règles `2026-12-21.3` · [Tâches actives](../TODO.md) · [Version précédente](ONGLETS.md)

**La marche D4–D5 diminue. La capacité de Pioche et Archives à gagner la finale reste à démontrer.** Ces résultats viennent du pilote automatique. Ses décisions en combat évaluent surtout l’action immédiate. Il ne planifie pas les enchaînements sur plusieurs tours comme pourrait le faire un joueur.

## Changements en jeu

- **Histoire Orale** et **Malédiction d’Obsidienne** gagnent 2 dégâts par carte effectivement piochée via les cartes et pouvoirs du joueur ce tour, jusqu’à trois cartes. Vision compte. La main de départ, la pioche automatique et les cartes détournées vers la défausse ne comptent pas.
- **Archives d’Apollon** et **Page du Nécronomicon** gagnent 6 dégâts si une carte a été archivée, est revenue des archives en main ou a été récupérée depuis la défausse, en main ou au sommet de la pioche. Plusieurs déclenchements ne cumulent pas le bonus. Un retour envoyé dans la défausse faute de place ne le déclenche pas.
- Le calcul se fait avant les propres effets de l’attaque. Une carte ne peut donc pas s’activer elle-même. La main indique le supplément et la prévision sur les cibles emploie les effets préparés par le moteur. Les conditions figurent en français et en anglais.
- La D4 passe de 1,20 à 1,24 pour les PV ennemis et de 1,30 à 1,32 pour leurs dégâts, avant les coefficients d’étage. Les paramètres de D5 restent à 1,33 et 1,37. Au premier étage, l’écart de PV entre D4 et D5 passe de 13,75 % à 10,08 %. Les cartes modifiées peuvent apparaître à toutes les difficultés.

## Ce que mesure le passage de D4 à D5

Chaque case donne le nombre de victoires sur **60 départs**. Le [compte de référence](profils-d1-d5.json) passe de 34 à 36 histoires et de 173 à 187 reliques débloquées. Les listes de cartes évoluent aussi. Les trois autres héros servent à isoler l’effet du réglage de D4. Pour eux, la série D5 commune est réutilisée car ni leurs cartes ni les paramètres de D5 n’ont changé.

| Héros et stratégie        | D4 avant | D4 actuelle | D5 avant | D5 actuelle |
| ------------------------- | -------: | ----------: | -------: | ----------: |
| Bibliothécaire · Pioche   |       34 |          34 |       19 |          19 |
| Bibliothécaire · Archives |       36 |          39 |       20 |          20 |
| Bibliothécaire · Armure   |       43 |          38 |       19 |          24 |
| Scribe · Encre            |       37 |          28 |       18 |          18 |
| Griot · Rythme            |       44 |          37 |       29 |          29 |
| Fou · Dette               |       39 |          35 |       23 |          23 |
| Total sur 360             |      233 |         211 |      128 |         133 |

Les six stratégies réunies passent de **58,6 % en D4 à 36,9 % en D5**, contre 64,7 % à 35,6 % avant. L’écart passe de 29,2 à 21,7 points. La Bibliothécaire représente la moitié des parties. En donnant le même poids à chacun des quatre héros, la moyenne actuelle passe de 57,1 % à 37,9 %. La série ne couvre qu’une stratégie pour chacun des trois autres héros.

## Montée de la Bibliothécaire

Sur le lot commun `bilan-1812`, chaque ligne comprend 20 départs par voie, avec les déblocages du compte au palier concerné.

| Niveau | Histoires | Pioche | Archives | Armure | Ensemble sur 60 |
| ------ | --------: | -----: | -------: | -----: | --------------: |
| D1     |        15 |     20 |       19 |     19 |              58 |
| D2     |        22 |     16 |       14 |     18 |              48 |
| D3     |        30 |     13 |       15 |     16 |              44 |
| D4     |        34 |     10 |       12 |     10 |              32 |
| D5     |        36 |      2 |        9 |     11 |              22 |

Le total baisse à chaque niveau. Certaines voies remontent d’une victoire entre deux niveaux. La première série de Pioche en D5 illustre la fragilité des petits échantillons, avec 2, 6 puis 11 victoires par lot de 20. Sur les **trois lots cumulés** en D3, D4 et D5, la Bibliothécaire gagne respectivement 134, 111 et 63 parties sur 180. En Archives, le passage de 41 à 39 puis 20 victoires sur 60 reste irrégulier. La D1 paraît très accessible et mérite un essai humain.

## D5 avec 45 histoires et toute la collection

Chaque voie dispose de 90 cartes éligibles et de 194 reliques débloquées avant filtrage des offres. Les chiffres « avant » viennent des [parties enregistrées avec les Onglets](onglets.csv). La variante renforcée donne 3 dégâts par pioche, toujours limitée à trois, et 9 pour Archives.

| Sur 60 par voie | Victoires avant | Actuelles | Variante renforcée | Finales atteintes avant → actuelles | Défaites en groupe ordinaire de 3 ou plus avant → actuelles |
| --------------- | --------------: | --------: | -----------------: | ----------------------------------: | ----------------------------------------------------------: |
| Pioche          |              22 |        19 |                 17 |                             27 → 30 |                                                     24 → 20 |
| Archives        |              19 |        17 |                 20 |                             24 → 26 |                                                     29 → 23 |
| Armure          |              34 |        25 |                 32 |                             38 → 37 |                                                     20 → 21 |

Pioche et Archives atteignent ensemble 56 finales contre 51, et en remportent 36 contre 41. En D5 complète, les deux attaques de Pioche ont reçu leur bonus lors de 482 de leurs 1 043 utilisations en Pioche. Les deux attaques d’Archives ont reçu le leur lors de 515 de leurs 1 073 utilisations en Archives. En Armure, ces déclenchements ont aussi lieu, respectivement 197 fois sur 829 et 216 fois sur 604. Ce sont des utilisations cumulées, influencées par la durée des parties.

**Réglage retenu provisoirement** · La variante renforcée ajoute huit victoires par rapport aux valeurs actuelles, dont sept en Armure. Le gain recherché pour les deux autres voies ne se confirme pas. La réduction de l’écart à collection complète vient principalement du recul de l’Armure. Les choix du pilote et ses parcours divergent après une décision différente. Ces chiffres ne suffisent pas à attribuer les pertes à une carte ou à conclure que la progression maximale pénalise le joueur.

## Reproduire sans rejouer toute la matrice

Les trois préfixes sont `bilan-1812`, `dec20-conf` et `dec21-test`, avec les indices 0 à 19. Les lots D1 et D2 utilisent uniquement le premier. Ils ont servi à comparer les réglages. Prévoir des départs inédits pour la confirmation. Seuls les résultats agrégés de cette passe ont été récupérés après l’interruption. Le contrôle indépendant et les résultats individuels de la nouvelle version restent à archiver. Le simulateur sélectionne ses biomes différemment du jeu, notamment pour la Bibliothèque.

```powershell
npm.cmd run simulate -- 20 4 null bibliothecaire none bilan-1812 --build draw --climb docs/bilan-2026-12-18/profils-d1-d5.json
npm.cmd run simulate -- 20 5 null bibliothecaire none bilan-1812 --build archive --climb docs/bilan-2026-12-18/profils-d1-d5.json
npm.cmd run simulate -- 20 5 null bibliothecaire max bilan-1812 --build armor --full-collection
```

La prochaine mesure utile est le nombre de tours où une attaque pouvait être préparée puis jouée contre le dernier boss, avec le coût en énergie et la première occasion manquée. Voir **BAL-04** dans la [liste active](../TODO.md).

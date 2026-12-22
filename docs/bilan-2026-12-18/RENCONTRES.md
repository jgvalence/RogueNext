# Variété des rencontres en D3, D4 et D5

18 décembre 2026 · Règles des nouvelles expéditions `2026-12-18.2` · [Diagnostic initial](ARMURE.md) · [Données par partie](rencontres.csv)

Le [bilan des boss](BOSS.md) reprend ces départs avec les règles `2026-12-18.3` et compare les finales à decks identiques.

**La Pioche se rapproche de l’Armure sur les mêmes départs.** En D5, l’écart passe de 19 à 3 victoires sur 60. Le Scribe Encre et le Griot Rythme franchissent plus souvent le deuxième étage. Le Fou Dette reste à 41 victoires.

## Ce qui change

- En mode normal à partir de D3, le jeu remplace environ un tiers des groupes ordinaires de quatre par des trios ou des duos. Pour former un trio, il écarte en priorité un doublon, puis l’ennemi le plus faible en préservant un éventuel spécialiste isolé. Un duo associe un adversaire de rang 3 à un autre de rang 2 ou 3, d’une espèce différente.
- Si les quatre adversaires prévoient une attaque immédiate, celui qui peut se protéger en reportant la plus petite attaque commence par une capacité de garde existante. Il annonce ensuite sa frappe initiale. Les groupes sans capacité de garde restent capables d’attaquer ensemble.
- L’indication « Puis attaque » permet de choisir entre éliminer un attaquant immédiat ou interrompre la menace du prochain tour. Si le défenseur est étourdi, la garde et la frappe restent en attente. L’intention prévue survit à la sauvegarde.
- Les duels, les élites, les boss, le mode infini et les règles de D0 à D2 restent inchangés. Aucun bonus gratuit d’Armure. Les cartes et les reliques conservent leurs effets. L’or lié au nombre d’ennemis et la protection du Chardon Sanglant continuent de dépendre de la taille réelle du groupe.

## Victoires simulées en D5

| Stratégie               | Avant sur 60 | Après sur 60 | Tours par victoire après |
| ----------------------- | -----------: | -----------: | -----------------------: |
| Scribe · Encre          |            3 |       **26** |                       90 |
| Griot · Rythme          |            8 |       **27** |                       80 |
| Bibliothécaire · Pioche |           18 |       **38** |                      161 |
| Bibliothécaire · Armure |           37 |       **41** |                      200 |
| Fou · Dette             |           41 |       **41** |                       68 |

Le pilote a gagné **173 des 175 combats contre le boss final** auxquels il est parvenu. Les survivants ont déjà franchi une sélection sévère. Je vérifierais en jeu si le dernier combat donne l’impression de conclure l’expédition ou si toute la difficulté s’est jouée avant. Deux autres points restent à surveiller, la longueur des victoires en Armure et le risque que Pioche et Armure finissent par se jouer de façon similaire.

### Pertes nettes de PV dans les salles ordinaires de l’étage 3

| Stratégie      | Après le premier tour | Après deux tours, cumul | Fin du combat |
| -------------- | --------------------: | ----------------------: | ------------: |
| Scribe · Encre |           22,3 → 14,2 |             24,8 → 19,0 |   26,1 → 19,5 |
| Griot · Rythme |           20,8 → 14,3 |             24,3 → 19,5 |   25,5 → 20,0 |

La baisse est surtout visible au premier tour. Une partie du danger se reporte au tour suivant. Les pertes sont mesurées depuis les PV de départ, avec un minimum de zéro. Quand le combat se termine tôt, la mesure conserve les PV de fin du combat. Les soins réduisent donc la perte nette. Le nombre de combats observés évolue avec la survie des personnages.

## Vérification de la carte

Part des salles ordinaires proposées avec quatre ennemis, avant et après la modification.

| Difficulté |       Étage 1 |       Étage 2 |       Étage 3 |
| ---------- | ------------: | ------------: | ------------: |
| D3         |   2,9 → 1,9 % | 25,7 → 17,7 % | 78,1 → 53,1 % |
| D4         | 19,7 → 13,2 % | 51,1 → 34,5 % |  100 → 67,7 % |
| D5         | 49,5 → 33,7 % | 84,2 → 56,5 % |  100 → 67,6 % |

Sur les 9 711 salles ordinaires de l’étage 3 en D5, le générateur propose désormais 728 duos, 2 416 trios et 6 567 quatuors. Les 7 200 cartes d’étage du [protocole initial](ARMURE.md) ont été comparées à la génération antérieure. Les chemins, les types de salles, les élites, les boss et le prochain tirage aléatoire après génération sont identiques. Les compositions restent les mêmes de D0 à D2. Les tirages de la suite d’une partie peuvent diverger une fois le combat engagé.

## Reproduire et interpréter les mesures

Les cinq séries utilisent chacune 60 graines `bilan-1812-0` à `bilan-1812-59` avec le profil `strong` de 35 histoires. Le [simulateur](../../scripts/simulate.ts) choisit ses chemins au hasard et optimise à court terme. Il utilise un historique de déblocages partiel. Ces chiffres ne prédisent pas les taux de victoire des joueurs. Les résultats D3 et D4 du tableau des salles mesurent la composition des cartes. Les parties complètes de cette passe portent sur D5.

```sh
npm run simulate -- 60 5 null scribe strong bilan-1812 --build ink
npm run simulate -- 60 5 null griot strong bilan-1812 --build rhythm
npm run simulate -- 60 5 null bibliothecaire strong bilan-1812 --build draw
npm run simulate -- 60 5 null bibliothecaire strong bilan-1812 --build armor
npm run simulate -- 60 5 null fou strong bilan-1812 --build debt
```

Le CSV regroupe les 300 parties après correction et 120 relectures des règles précédentes pour les premiers tours du Scribe et du Griot. Les autres résultats de référence viennent du [comparatif Armure](ARMURE.md). Les colonnes par étage totalisent les combats ordinaires et les pertes de PV mesurées, à diviser par le nombre de combats pour obtenir les moyennes. Les défaites sont classées en combat ordinaire (`N`), élite (`E`) et boss (`B`).

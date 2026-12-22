# Armure et viabilité des autres stratégies

18 décembre 2026 · Règles `2026-12-18.1` · [Corrections précédentes](CORRECTIONS.md) · [Résultats par départ](armure.csv)

Le [bilan des nouvelles rencontres](RENCONTRES.md) compare les résultats de cette analyse aux règles `2026-12-18.2`.

**Ma recommandation est de garder l’Armure comme référence et de travailler en premier sur les combats de groupe.** L’Armure offre une marge de sécurité réelle chez la Bibliothécaire. La différence devient surtout gênante lorsque presque toutes les salles ordinaires exigent de tenir face à quatre ennemis. Le jeu finit alors par répéter la même épreuve pour des stratégies qui ont des forces différentes.

## Ce que rapporte la spécialisation

Victoires du pilote sur les mêmes départs avec la Bibliothécaire et 35 histoires. Les deux colonnes D5 sur 30 rejouent les 30 premiers départs de la série principale.

| Priorité de sélection | D3 sur 30 | D5 sur 60 | D5 sur 30 | D5 sur 30 avec toutes les cartes éligibles | Tours par victoire en D5 sur la série principale |
| --------------------- | --------: | --------: | --------: | -----------------------------------------: | -----------------------------------------------: |
| Armure                |        29 |    **37** |        19 |                                         17 |                                              200 |
| Généraliste           |         — |        33 |         — |                                          — |                                          **122** |
| Archives              |        26 |        22 |        14 |                                         11 |                                              128 |
| Pioche                |        22 |        18 |         8 |                                          5 |                                              157 |

Sur 60 départs, Armure gagne 26 fois quand Pioche perd, et l’inverse se produit 7 fois. Face au profil généraliste, cet écart se réduit à 16 contre 12. **L’Armure est fiable, mais le généraliste gagne presque aussi souvent en 78 tours de moins en moyenne.** La durée en minutes reste à mesurer.

Sur les 13 spécialisations de la campagne D5, voici les victoires sur 60 départs par spécialisation.

| Personnage     | Résultats en D5                               |
| -------------- | --------------------------------------------- |
| Fou            | Dette **41**, Force 17, Encre 14, Défausse 13 |
| Bibliothécaire | Armure **37**, Archives 22, Pioche 18         |
| Scribe         | Épuisement **26**, Amélioration 12, Encre 3   |
| Griot          | Saignement **23**, Poison 17, Rythme 8        |

Les résultats de Dette, Saignement et Rythme viennent de la [passe précédente](CORRECTIONS.md), avec les mêmes graines et le même profil. Les spécialisations indiquent ce que le pilote privilégie en récompense, lors des améliorations et pour certaines reliques. Elles ne garantissent pas des decks exclusivement dédiés à une seule mécanique.

## Où les parties basculent

Le [générateur de rencontres](../../src/game/engine/run.ts#L173) augmente le budget de danger avec l’étage et la difficulté. J’ai relevé la part des combats ordinaires à quatre ennemis sur 7 200 cartes d’étage générées, en comptant toutes les salles proposées avant le boss, hors élites et repos.

| Difficulté | Étage 1 | Étage 2 |   Étage 3 |
| ---------- | ------: | ------: | --------: |
| D0 et D1   |     0 % |   0,4 % |    17,0 % |
| D2         |     0 % |   6,6 % |    38,5 % |
| D3         |   2,9 % |  25,7 % |    78,1 % |
| D4         |  19,7 % |  51,1 % | **100 %** |
| D5         |  49,5 % |  84,2 % | **100 %** |

En D5, les 9 711 salles ordinaires du troisième étage comportaient toutes quatre ennemis. Une grande part des défaites contre des groupes est donc attendue vu leur fréquence. Pour évaluer le risque, il faut aussi regarder le coût de chaque rencontre.

| Bibliothécaire en D5 | PV perdus par combat ordinaire à l’étage 2 | PV perdus à l’étage 3 | Défaites / combats ordinaires à l’étage 3 | Boss finaux vaincus / rencontrés |
| -------------------- | -----------------------------------------: | --------------------: | ----------------------------------------: | -------------------------------: |
| Armure               |                                        6,3 |                  16,1 |                                    14/354 |                            37/37 |
| Généraliste          |                                       10,8 |                  19,0 |                                    15/329 |                            33/33 |
| Archives             |                                       12,0 |                  24,5 |                                    20/270 |                            22/23 |
| Pioche               |                                       11,5 |                  22,4 |                                    22/247 |                            18/19 |

L’Armure économise déjà environ 5 PV par combat ordinaire par rapport à Pioche à l’étage 2. À l’étage 3, le risque de perdre un combat ordinaire atteint 8,9 % pour Pioche contre 4,0 % pour Armure. Le pilote choisit des chemins différents et seuls les survivants arrivent au boss. Ces mesures décrivent l’usure au fil des parties, sans isoler la difficulté intrinsèque d’un boss.

## Le rôle des Épines

En D5, le pilote Armure a joué le **Codex du Baobab** dans 54 parties sur 60. Pour 1 Énergie, sa version de base donne 7 points d’Armure, soigne 2 PV et ajoute 1 Épine, avec un bonus lié aux cartes épuisées. Les [Épines ripostent même quand l’Armure absorbe le coup](../../src/game/engine/effects.ts#L2525). Plusieurs attaquants peuvent ainsi accélérer la victoire. Aucune carte infligeant directement les dégâts de l’Armure n’a été jouée par les trois spécialisations de la Bibliothécaire dans la série principale.

- En excluant les cartes offensives Armure ou Épines avec `--no-armor-payoffs`, Armure passe de 37 à 29 victoires, Pioche reste à 18 et Archives passe de 22 à 24 sur 60. Cette exclusion retire aussi les autres effets des cartes concernées. Les reliques et la défense classique restent disponibles.
- Un essai plus ciblé conserve le Codex, ses soins, sa défense et son score de sélection. Seules ses Épines disparaissent en combat. Sur 30 départs, Armure passe de 19 à 14 victoires. C’est une piste à surveiller. Ce petit échantillon ne suffit pas pour décider d’une baisse de puissance.

## Ce qu’un premier tour moins punitif change

Pour séparer le temps de préparation du reste du combat, j’ai ajouté en mémoire 8 points d’Armure après les effets de début de combat, uniquement face à au moins trois ennemis. Ce bonus n’est accordé qu’une fois par rencontre. Les valeurs des cartes et les règles du jeu sur disque restent intactes.

| D5 · 60 départs         | Actuel | Avec cette aide | Écart en victoires |
| ----------------------- | -----: | --------------: | -----------------: |
| Scribe · Encre          |      3 |              28 |            **+25** |
| Griot · Rythme          |      8 |              23 |            **+15** |
| Fou · Dette             |     41 |              48 |                 +7 |
| Bibliothécaire · Pioche |     18 |              23 |                 +5 |
| Bibliothécaire · Armure |     37 |              40 |                 +3 |

Le Scribe Encre perdait 52 parties sur 60 contre des groupes ordinaires d’au moins trois ennemis. Avec cette aide, il gagne 26 départs auparavant perdus et perd un départ auparavant gagné. **Le temps nécessaire pour se mettre en place paraît décisif pour le Scribe Encre et le Griot Rythme.** Pioche progresse beaucoup moins. L’expérience mesure l’effet cumulé d’une aide répétée dans chaque rencontre concernée. Elle ne démontre ni que les dégâts du premier tour expliquent seuls l’écart, ni que 8 soit la bonne valeur à adopter.

## Prochaine passe proposée

1. **Varier les groupes en D4 et D5.** Tester des salles à trois adversaires avec un rôle de soutien ou de contrôle, en alternance avec les quatuors. Sur les quatuors, comparer un premier tour où un ennemi prépare sa menace. Conserver les boss et les récompenses fixes pour mesurer les pertes de PV sur les deux premiers tours, la fréquence des choix de cible et les écarts entre stratégies.
2. **Faire payer la défense par le bon geste.** Si l’écart subsiste, tester un bénéfice immédiat sur la première carte encrée du Scribe et sur la première alternance réussie du Griot. En Pioche, observer combien de cartes supplémentaires peuvent vraiment être jouées et comment elles concluent le combat. Vérifier si piocher quand l’Énergie est presque épuisée sert encore le plan du joueur.
3. **Réexaminer le Codex après ces essais.** Vérifier avec des joueurs s’il est systématiquement choisi, même hors Armure. Si c’est le cas, tester un choix entre soin et Épines sur ses variantes. Garder le Fou Dette et l’Armure comme témoins et surveiller les tours par victoire.

## Données et limites

- Le [CSV](armure.csv) contient les **1 350 parties de cette analyse**. Chaque ligne représente un départ `bilan-1812-0` à `bilan-1812-59`. Une victoire vaut 1, une défaite 0. Une case vide indique un essai limité aux 30 premiers départs. Les séries se recoupent avec le bilan précédent et ne sont pas indépendantes.
- Les colonnes indiquent la difficulté, le personnage, la préférence de sélection et la variante. `ref` utilise le [simulateur du projet](../../scripts/simulate.ts), `nopay` son option `--no-armor-payoffs`. Les autres variantes expérimentales ont été appliquées localement en mémoire. `full` rend toute la collection de cartes disponible pour les récompenses et les marchands, `bare` retire les Épines du Codex en combat et `start8` teste la protection initiale.
- Exemple de reproduction de la référence depuis la racine du dépôt avec `npm run simulate -- 60 5 null bibliothecaire strong bilan-1812 --build armor`. Remplacer `armor` par `draw`, `archive` ou `mixed` pour les autres priorités. Le profil `strong` fournit 35 histoires et deux pouvoirs. Le simulateur commence sans historique de déblocage de cartes et avec un historique de reliques partiel. La Bibliothécaire a 23 cartes éligibles avant l’entrée dans le premier biome, contre 90 avec la collection complète. Il ne reproduit pas une carrière réelle.
- Pour chaque difficulté et étage, l’essai de génération utilise 50 graines par biome parmi les 8 biomes de `AVAILABLE_BIOMES`, sans condition de départ, avec `armure-carte-{biome}-{étage}-{0 à 49}`. Chaque ligne de difficulté compte donc 400 cartes par étage. Cette comparaison maintient les biomes constants, y compris en D0 où le joueur commence normalement à la Bibliothèque.
- Les pertes nettes de PV sont calculées entre l’entrée et la sortie du combat, avec un minimum de zéro. Les soins peuvent compenser les dégâts. Les moyennes de tours ne portent que sur les victoires. Le pilote choisit ses chemins au hasard et évalue ses actions à court terme, ce qui peut sous-estimer les enchaînements. Une décision différente peut modifier la suite des tirages. Les petits écarts restent incertains. Le plaisir et la facilité de prise en main demandent des essais humains.

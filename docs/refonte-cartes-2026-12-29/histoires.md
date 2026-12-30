# Dix histoires refaites et deux Pouvoirs renforcés

30 décembre 2026 · Règles `2026-12-30.1` · [Nouvelles cartes](nouvelles-cartes.md) · [Progression entre les parties](../META_PROGRESSION.md)

## Le problème

Neuf bonus de la Bibliothèque sont plafonnés. Vingt et une histoires se partageaient cinq d'entre eux (PV max, soin après combat, soin par tour, Force, dégâts d'Attaque) : une fois le plafond atteint, les suivantes n'apportaient rien. Avec les 45 histoires restaurées, 13 à 16 ne servaient à rien, dont deux des plus chères (90 et 86 ressources).

**Maintenant, chaque histoire apporte toujours quelque chose, dans n'importe quel ordre d'achat.** Un test le vérifie sur 60 ordres tirés au hasard (`story-choices.test.ts`).

## Les dix histoires refaites

Les six premières donnent un choix ou un petit plus au départ, pas de la force au combat.

| Histoire                | Palier | Avant                        | Maintenant                                                                      |
| ----------------------- | :----: | ---------------------------- | ------------------------------------------------------------------------------- |
| Le Poème de Beowulf     |  III   | +2 Force                     | Les élites proposent une relique de plus ; on en garde une                      |
| Le Sacrifice Cosmique   |  III   | +2 Force                     | Retirer une carte du deck au départ, si on le souhaite                          |
| Les Triades Galloises   |   II   | +1 dégât d'Attaque           | Trois mondes au choix au lieu de deux                                           |
| Rite du Soleil Noir     |   II   | +1 dégât d'Attaque           | Refuser une récompense de cartes rapporte 8 or                                  |
| Domovoi                 |   II   | 4 PV après chaque combat     | Une option de départ de plus                                                    |
| Contes de Baba Yaga     |   I    | 1 PV au début de chaque tour | Un objet au hasard au départ                                                    |
| Necronomicon (fragment) |   I    | +10 PV max                   | +1 Encre max                                                                    |
| Taliesin                |   II   | 1 PV au début de chaque tour | La première carte jouée avec de l'Encre à chaque combat coûte 1 Encre de moins  |
| Chant de Quetzalcoatl   |   II   | +10 PV max                   | La première carte à 3 Énergie ou plus de chaque combat coûte 1 Énergie de moins |
| Rites de Passage        |   II   | 1 PV au début de chaque tour | Vos alliés ont +6 PV max                                                        |

- Le retrait de carte s'ouvre après la préparation de l'expédition, avant l'amélioration gratuite. On peut garder tout son deck. Un clic à côté de la fenêtre ne fait pas perdre le choix.
- Le bouton « Passer » annonce l'or gagné. Le bouton « Continuer », quand aucune carte n'est proposée, ne rapporte rien.
- Les deux remises s'affichent sur le héros tant qu'elles n'ont pas servi, et le prix baissé se voit sur les cartes en main.
- La remise d'Énergie regarde le prix après la baisse propre à la carte : Invocation Ancestrale tombée à 2 Énergie ne la consomme pas.

## Le surplus devient de l'or

Restent sept histoires de PV max et de soin après combat, toutes de palier I et parmi les premières achetées. Leur bonus ne change pas. Ce qui dépasse le plafond devient de l'or de départ : 1 or pour 2 PV max, 2 or pour 1 PV de soin. Avec les 45 histoires, cela fait 26 or.

La tuile et la fiche le disent avant l'achat : « +5 PV max et +3 or de départ : plafond atteint ».

## Ce que perdent les comptes existants

Vérifié en lecture sur les comptes en ligne : un seul compte perd quelque chose, 1 dégât d'Attaque, parce qu'il avait le Rite du Soleil Noir sans le Chant de Skald. Il peut acheter cette histoire pour 24 Runes.

## Difficulté

Pilote « tour entier », mêmes graines et mêmes comptes. « Avant » contient déjà les réglages du Scribe et de la D3 à la D5 ([détail](heros.md#deux-réglages-de-plus)).

| Difficulté   | Parties | Avant | Après | Marge |
| ------------ | :-----: | :---: | :---: | :---: |
| D1           |   320   | 70 %  | 72 %  |  ± 3  |
| D2           |   320   | 68 %  | 70 %  |  ± 5  |
| D3           |   480   | 61 %  | 65 %  |  ± 4  |
| D4           |   480   | 45 %  | 45 %  |  ± 6  |
| D5           |   320   | 39 %  | 41 %  |  ± 6  |
| **Ensemble** |  1 920  | 56 %  | 58 %  |  ± 2  |

- Les six dernières histoires rendent le jeu plus facile de 2 points au plus, dans la marge.
- Le pilote « une carte à la fois » le confirme : 46 % avant et après (640 parties en D1 et D2, marge de 3 points).
- Le simulateur ne choisit pas d'option de départ : Domovoi n'est pas mesuré.

## Les deux Pouvoirs

Étude silencieuse et Sorcière de givre ne faisaient rien le tour où on les joue. C'étaient les deux Pouvoirs rares les plus faibles.

| Carte             | Ajout quand on la joue      | Ensuite, sans changement                                                                          |
| ----------------- | --------------------------- | ------------------------------------------------------------------------------------------------- |
| Étude silencieuse | Pioche 1 carte              | À chaque tour qui suit un tour de 3 cartes ou moins : pioche 1 carte et soigne 2 PV (3 améliorée) |
| Sorcière de givre | 1 Faible à tous les ennemis | À chaque tour : 1 Faible à tous, puis 1 Épines par ennemi Faible (2 améliorée)                    |

## Un défaut corrigé

Les bonus de l'option choisie au départ (par exemple l'Énergie et la pioche du Manuscrit fatal) disparaissaient quand on rechargeait la page : le jeu recalculait les bonus à partir des seules histoires. Ils sont maintenant gardés, une seule fois, à chaque reprise (`run-state.service.ts`).

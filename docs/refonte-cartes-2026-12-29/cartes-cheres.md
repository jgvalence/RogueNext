# Cartes plus chères, coût variable et reliques d'Énergie

29 décembre 2026 · Règles `2026-12-29.5` · [Retraits et cartes refaites](cartes-refaites.md) · [Règle A et B](regle-a-b.md)

Presque toutes les cartes coûtaient 1. Le tour se résumait à jouer trois cartes, quelle que soit la main. 22 cartes coûtent maintenant plus cher et frappent nettement plus fort.

## Les 22 cartes

| Coût  | Cartes                                                                                                                                                                                                             |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2 → 4 | Écho de Mjolnir, Invocation Ancestrale, Page du Nécronomicon, Trophée : Titan domovoi                                                                                                                              |
| 2 → 3 | Frappe de Koschei, Rituel Interdit, Malédiction d'Obsidienne, Frappe du Colibri, Chapitre final                                                                                                                    |
| 1 → 3 | Runes d'Odin                                                                                                                                                                                                       |
| 1 → 2 | Vers Ancestral, Enluminure Celtique, Mots Nécrotiques, Tome Embaumé, Vers du Blizzard, Plaie de Mots, Garde du Leshiy, Bouclier de Quetzal, Histoire Orale, Papyrus du Désert, Œil de Râ, Protection de pergélisol |

- Les 18 cartes à 2 ou 3 donnent le choix de coût : une amélioration coûte 1 de moins sans rien changer d'autre, la seconde garde le coût et renforce la carte.
- Écho de Mjolnir et Titan domovoi sont injouables avec 3 Énergie. C'est voulu : elles récompensent un deck qui a trouvé de l'Énergie.
- **Les 12 cartes passées de 1 à 2 ont un effet doublé** : dégâts, Armure, soins, Poison, Saignement, et presque l'Encre. La pioche, Faible et Vulnérable montent moins (3 cartes au lieu de 2). Le plan donnait environ 60 % de plus : elles auraient rapporté moins qu'avant par Énergie, alors que les cartes à 3 et 4 rapportaient plus. Voir les mesures.
- Deux cartes déjà à 2 Énergie étaient battues sur tous les points par une carte doublée. Tempête Runique passe de 10 à 18 dégâts (Mots Nécrotiques la battait), Venin du Serpent de 8 dégâts et 6 Poison à 12 et 7 (Plaie de Mots le battait).

## Un prix qui baisse

Deux cartes à 4 coûtent moins cher selon le combat, jamais moins de 1. La règle est `costReduction` dans la carte, lue par `src/game/engine/card-cost.ts`.

- **Invocation Ancestrale** : 1 de moins par tranche de 8 Poison et Saignement sur l'ennemi **le plus atteint**. Le plan disait « sur la cible » ; ainsi, la carte affiche un seul prix en main, quelle que soit la cible.
- **Page du Nécronomicon** : 1 de moins par carte archivée ou récupérée ce tour. Son ancien bonus de 6 dégâts après un archivage disparaît, le prix le remplace.

Le prix réduit s'affiche en vert sur la carte.

## Avant de choisir

- Un choix de récompense ne contient jamais deux cartes à 4 Énergie ou plus.
- « Vous avez 3 Énergie par tour » s'affiche sous une carte trop chère, dans les récompenses et chez le marchand. Le chiffre tient compte des reliques et de la Bibliothèque.

## Reliques d'Énergie

Trois reliques donnaient 1 Énergie par tour sans vraie contrepartie. Chacune est donnée ici dès le premier combat : pilote « tour entier », D1 et D2, 160 parties par ligne. « Gain » compare à une partie sans la relique, dans la même version.

| Relique                    | Contrepartie                                             | Victoires | Gain | Gain avant |
| -------------------------- | -------------------------------------------------------- | --------- | ---- | ---------- |
| Aucune                     |                                                          | 65 %      |      |            |
| Os de l'immortel           | Les ennemis commencent avec 1 Force (plus d'Hébété)      | 88 %      | +23  | +21        |
| Disque solaire             | 2 cartes de moins dans la première main de chaque combat | 83 %      | +18  | +21        |
| Cœur de la bête des marais | 1 PV perdu par tour dès le tour 2                        | 80 %      | +15  | +14        |

- Les écarts entre anciens et nouveaux gains tiennent dans le hasard (environ 7 points). Ces contreparties donnent un choix, elles n'affaiblissent pas la relique. Choix validé le 29 décembre.
- Repère : l'Idole de Shub, relique de boss sans Énergie, gagnait 18 points avant cette étape.
- Le plan proposait 1 Encre max de moins pour le Disque solaire. Avec 3 Encre de réserve, le Griot, le Fou et la Bibliothécaire n'auraient plus jamais pu utiliser « Réécrire ».
- L'Encensoir des Tombes passe d'inhabituelle à rare.

## Victoires

800 parties par ligne et par pilote : quatre héros, D0 (160 parties), D1 et D2 (320 chacune), mêmes graines d'une version à l'autre.

**Pilote « tour entier »**, qui prépare tout son tour :

| Version                              | Total    | D0   | D1   | D2   | Scribe | Bibliothécaire | Griot | Fou  |
| ------------------------------------ | -------- | ---- | ---- | ---- | ------ | -------------- | ----- | ---- |
| Règles `2026-12-29.2`                | 80 %     | 91 % | 77 % | 78 % | 67 %   | 78 %           | 90 %  | 87 % |
| Règles `2026-12-29.4` (retraits)     | 76 %     | 86 % | 75 % | 72 % | 62 %   | 73 %           | 89 %  | 81 % |
| Prix et effets du plan               | 73 %     | 81 % | 73 % | 69 % | 61 %   | 70 %           | 82 %  | 82 % |
| **Règles `2026-12-29.5` (retenues)** | **74 %** | 83 % | 73 % | 70 % | 63 %   | 68 %           | 84 %  | 82 % |

**Pilote « une carte à la fois »**, qui joue la meilleure carte du moment :

| Version                              | Total    | D0   | D1   | D2   | Scribe | Bibliothécaire | Griot | Fou  |
| ------------------------------------ | -------- | ---- | ---- | ---- | ------ | -------------- | ----- | ---- |
| Règles `2026-12-29.2`                | 60 %     | 83 % | 59 % | 50 % | 48 %   | 56 %           | 68 %  | 71 % |
| Règles `2026-12-29.4` (retraits)     | 58 %     | 77 % | 58 % | 47 % | 42 %   | 57 %           | 66 %  | 65 % |
| Prix et effets du plan               | 48 %     | 62 % | 48 % | 42 % | 34 %   | 49 %           | 57 %  | 54 % |
| Les 12 cartes à leur ancien prix     | 53 %     | 68 % | 52 % | 45 % | 45 %   | 51 %           | 63 %  | 53 % |
| **Règles `2026-12-29.5` (retenues)** | **51 %** | 66 % | 51 % | 44 % | 49 %   | 48 %           | 56 %  | 54 % |

- **Les trois étapes ensemble rendent le jeu plus dur** : 80 → 74 % et 60 → 51 %. L'écart dépasse le hasard. Il est le plus net en D0 pour un joueur qui ne prépare pas son tour (83 → 66 %).
- **Le doublement des 12 cartes rend une partie de la baisse** du pilote « une carte à la fois », et ne change rien pour l'autre. Le reste vient surtout des cartes à 3 et 4 Énergie, par élimination.
- **Écho de Mjolnir est devenu un pari** : il était dans 306 decks sur 800 à 2 Énergie (« tour entier »), il est dans 33 à 4 Énergie.
- **Titan domovoi n'est pas mesuré** : aucun deck final ne le contient, avant comme après.
- **À surveiller** : la Bibliothécaire (78 → 68 %), et le Fou quand le tour n'est pas préparé (71 → 54 %).

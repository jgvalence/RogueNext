# 17 nouvelles cartes

29 décembre 2026 · Règles `2026-12-29.6` · [Cartes plus chères](cartes-cheres.md) · [Retraits et cartes refaites](cartes-refaites.md) · [Règle A et B](regle-a-b.md)

29 cartes ont été retirées plus tôt dans la journée parce qu'elles en répétaient d'autres. Celles-ci ouvrent des façons de jouer qui manquaient : les alliés, l'Encre en trop, l'Encre à zéro, les paris du Fou.

Les 17 ont leur [illustration](../ILLUSTRATIONS_CARTES_2026-10-10.md). Les définitions sont dans `src/game/data/expansion-cards.ts`. Chaque case donne la carte de base, puis A, puis B. Un nombre seul remplace le premier.

## Alliés, pour tous les héros

| Carte              | Coût | Effet                                                                                      | A                | B                                          |
| ------------------ | :--: | ------------------------------------------------------------------------------------------ | ---------------- | ------------------------------------------ |
| Ordre écrit        |  1   | 3 Armure, un allié agit aussitôt. Sans allié : 4 Armure de plus                            | 6 Armure, puis 5 | 4 Armure, reprend une carte de la défausse |
| Serment du garde   |  1   | 5 Armure, un allié prend le prochain coup. Sans allié : 3 Armure de plus                   | 8 Armure         | 6 Armure, conserve une carte               |
| Renfort de papier  |  1   | Sans allié : appelle un Familier de 6 PV pour ce combat. Sinon, soigne un allié de 6       | 9                | 7, et un allié agit                        |
| Compagnon de route |  2   | Pouvoir. Un allié qui agit donne 1 Encre, 2 fois par tour. Sans allié : 1 un tour sur deux | Coûte 1          | L'allié qui agit gagne aussi 3 Armure      |
| Charge commune     |  3   | 26 dégâts, un allié agit. Coûte 1 de moins avec un allié                                   | Coûte 2          | 34 dégâts, et 2 par carte épuisée          |

- L'allié qui agit est le plus rapide. Il fait ce qu'il annonçait, puis prépare son action suivante : il agit encore à son tour normal.
- L'allié qui prend le coup est celui qui a le plus de PV. Un seul coup est détourné, même quand l'attaque en compte plusieurs, et l'annonce des dégâts le sait.
- Le Familier appelé ne rejoint pas l'expédition. S'il tombe, il ne compte pas comme un allié perdu.

## Scribe

| Carte          | Coût | Effet                                                                           | A         | B                                       |
| -------------- | :--: | ------------------------------------------------------------------------------- | --------- | --------------------------------------- |
| Palimpseste    |  1   | 3 Armure. La prochaine carte encrée du tour ne coûte pas d'Encre, mais s'épuise | 6 Armure  | 4 Armure, copie la dernière carte jouée |
| Débordement    |  2   | Pouvoir. Chaque Encre au-delà du maximum inflige 3 dégâts à tous les ennemis    | Coûte 1   | 5 dégâts, améliore une carte en main    |
| Le Grand Œuvre |  5   | 50 dégâts. Coûte 1 de moins par autre carte améliorée en main                   | 65 dégâts | 57 dégâts, améliore une carte en main   |

Tous les gains d'Encre passent maintenant par `src/game/engine/ink-gain.ts` : Débordement compte aussi l'Encre des reliques, des Pouvoirs et des alliés.

## Griot et Bibliothécaire

| Carte           | Coût | Effet                                                                                                       | A         | B                                              |
| --------------- | :--: | ----------------------------------------------------------------------------------------------------------- | --------- | ---------------------------------------------- |
| Chœur           |  2   | Pouvoir. Une fois par tour, le Refrain se ferme au 2ᵉ temps                                                 | Coûte 1   | Le premier Refrain du tour donne 1 Encre       |
| Dernier Couplet |  4   | 2 Poison à tous, puis double Poison et Saignement. Coûte 1 de moins par Refrain fermé ce combat. Épuisement | 4 Poison  | 3 Poison, et 1 dégât par Poison et Saignement  |
| Archive vivante |  4   | 25 Armure, pioche 3. Coûte 1 de moins par tour passé dans les archives                                      | 33 Armure | 29 Armure, et 1 par Vulnérable sur les ennemis |

## Fou

| Carte          | Coût | Effet                                                                                                | A                        | B                                 |
| -------------- | :--: | ---------------------------------------------------------------------------------------------------- | ------------------------ | --------------------------------- |
| Encre à crédit |  0   | 3 Encre. Au prochain tour, perd 2 Encre                                                              | 4 Encre, perd 1          | 6 Armure si l'Énergie est à 0     |
| Page blanche   |  1   | 5 Armure. 9 de plus si l'Encre est à 0                                                               | 7 et 12                  | 6 et 10, emprunte 1 Énergie       |
| Pile ou face   |  2   | Une chance sur deux : 24 dégâts, ou 8 dégâts et 2 Énergie                                            | 32, ou 11 et 2 Énergie   | Coûte 1                           |
| Tache          |  1   | Verse toute l'Encre. Dans 2 tours, la cible subit 4 dégâts par Encre versée                          | 6 par Encre              | 5 par Encre, emprunte 1 Énergie   |
| Dernière page  |  0   | Un allié quitte ce combat : 3 Énergie et 3 cartes. Sans allié : 6 PV perdus et 1 Énergie. Épuisement | 4 Énergie (2 sans allié) | 1 Énergie si l'Encre est à 0      |
| Tout ou rien   |  5   | 60 dégâts. L'Énergie manquante est due au prochain tour. Épuisement                                  | 78 dégâts                | 69 dégâts, et 2 par carte épuisée |

L'annonce des dégâts de Pile ou face donne toujours le plus petit des deux : elle ne promet que ce qui est sûr.

## Ce qui change par rapport au plan

- **Ordre écrit** donne un peu d'Armure même avec un allié. Sinon, l'amélioration A n'aurait rien apporté à un joueur qui a des alliés.
- **Serment du garde** donne 3 Armure de plus sans allié. Sinon, il faisait moins bien qu'une carte de départ.
- **Compagnon de route** est limité à 2 Encre par tour. Avec trois alliés, il remplissait la réserve à chaque tour.
- **Dernière page** renvoie l'allié pour ce combat seulement. Il revient au suivant, avec ses blessures.
- **Encre à crédit**, amélioration A : 4 Encre et une dette de 1. Le Fou a 3 Encre au maximum, un gain plus grand se perdait.

## Mesures

### Toutes les cartes ensemble

Règles `2026-12-29.5` puis `2026-12-29.6`, 800 parties par version et par pilote, de D0 à D2, quatre héros.

|                | Tour entier | Une carte à la fois |
| -------------- | :---------: | :-----------------: |
| Ensemble       |  74 → 72 %  |      51 → 48 %      |
| D0             |  83 → 86 %  |      66 → 64 %      |
| D1             |  73 → 71 %  |      51 → 47 %      |
| D2             |  70 → 67 %  |      44 → 41 %      |
| Scribe         |  63 → 61 %  |      49 → 39 %      |
| Bibliothécaire |  68 → 66 %  |      48 → 48 %      |
| Griot          |  84 → 84 %  |      56 → 56 %      |
| Fou            |  82 → 78 %  |      54 → 49 %      |

La marge est d'environ 5 points pour l'ensemble et de 10 points par héros.

La baisse du Scribe avec le pilote « une carte à la fois » a été rejouée sur 400 parties neuves par version : 35 → 43 %. Sur les 600 parties réunies, il passe de 40 à 42 %, avec une marge de 6 points. La baisse venait donc du hasard.

Les pilotes comptent Le Grand Œuvre à 3 Énergie quand ils choisissent une récompense, alors que leurs decks ont une seule carte améliorée en moyenne et le paient presque toujours 5. Ils le prennent donc trop souvent : ces chiffres ne disent rien de sa force dans un deck fait pour lui.

### Carte par carte

La carte est ajoutée d'office au deck de départ, en deux exemplaires sauf les rares. D2, pilote « tour entier », 80 parties par ligne. L'écart est en points de victoire, par rapport au même héros sans la carte.

| Carte              | Bibliothécaire (46 %) | Griot (70 %) |
| ------------------ | :-------------------: | :----------: |
| Serment du garde   |          +19          |      +6      |
| Renfort de papier  |          +12          |     +10      |
| Ordre écrit        |          +9           |      +6      |
| Compagnon de route |           0           |     +14      |
| Charge commune     |          +3           |      +6      |
| Archive vivante    |          +7           |              |
| Chœur              |                       |     +11      |
| Dernier Couplet    |                       |      +4      |

| Carte          | Fou (70 %) |     | Carte          | Scribe (60 %) |
| -------------- | :--------: | --- | -------------- | :-----------: |
| Encre à crédit |    +16     |     | Le Grand Œuvre |      −2       |
| Page blanche   |    +11     |     | Débordement    |      −5       |
| Tout ou rien   |     +9     |     | Palimpseste    |      −11      |
| Pile ou face   |     +4     |     |                |               |
| Dernière page  |     +3     |     |                |               |
| Tache          |     −9     |     |                |               |

Un écart doit dépasser 15 points environ pour ne pas être dû au hasard. Seuls Serment du garde chez la Bibliothécaire et Encre à crédit y arrivent, et avec 22 essais l'un des deux peut encore être un coup de chance. Aucune carte n'est donc prouvée trop forte ni trop faible. Palimpseste et Tache sont à surveiller.

## Déblocage

| Quand                               | Cartes                                                                     |
| ----------------------------------- | -------------------------------------------------------------------------- |
| Tout de suite                       | Renfort de papier, Palimpseste, Encre à crédit, Page blanche, Pile ou face |
| Histoire « Épopée de Soundiata »    | Ordre écrit, Serment du garde (l'histoire ouvre la première place d'allié) |
| Première élite des Savanes          | Compagnon de route, Chœur                                                  |
| Première élite des Contrées vikings | Charge commune                                                             |
| Première élite de la Bibliothèque   | Débordement, Tache                                                         |
| Deuxième élite de la Bibliothèque   | Dernière page                                                              |
| Premier boss de la Bibliothèque     | Le Grand Œuvre, Archive vivante, Tout ou rien                              |
| Premier boss des Savanes            | Dernier Couplet                                                            |

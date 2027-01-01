# Gardien de chapitre, élites en D0 et cartes à identité · 1er janvier 2027

Règles `2027-01-01.4`. Tout vient des notes d’une vraie partie : Scribe, D0, 24 minutes, perdue contre l’Hydre à l’étage 2. Les chiffres « avant » sont ceux des règles `2027-01-01.3`.

## Ce qui change

| Sujet               | Avant                                                     | Maintenant                                                                                                               |
| ------------------- | --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Gardien de chapitre | Il refait ses liens seulement quand les trois sont brisés | Chaque lien intact ajoute 2 dégâts à chacun de ses coups. À la fin des tours 3, 6, 9…, il refait aussi ceux qui manquent |
| Élites              | Leur règle propre commence en D1                          | Elle commence en D0, dans la même version légère qu’en D1. La version complète reste à partir de la D2                   |
| Samovar de fer      | Pas de version encrée                                     | 3 Encre : 4 Poison à tous, 8 Armure, 1 Armure par Poison, sans maximum                                                   |
| Enluminure Celtique | Encrée : 5 Poison sur un ennemi                           | Encrée : 5 Poison sur tous les ennemis                                                                                   |
| Buvard              | N’existait pas                                            | Pouvoir du Scribe, 1 Énergie : chaque Encre au-delà du maximum donne 3 Armure                                            |
| Cendres vénéneuses  | N’existait pas                                            | Pouvoir, 2 Énergie : chaque carte épuisée applique 2 Poison à tous les ennemis                                           |

La reliure du Gardien remplace son attaque et lui donne 12 Armure. Elle est annoncée dès le début du tour, ou dès qu’un lien se brise pendant ce tour-là. Si les trois liens sont brisés, il s’ouvre comme avant.

## Parties entières

300 parties par case, quatre héros, trois comptes qui progressent, pilote « tour entier », mêmes tirages avant et après.

| Difficulté | Victoires avant | Victoires après | Marge | PV perdus par élite | PV perdus contre le Gardien, étage 1 | Combats contre lui |
| ---------- | --------------- | --------------- | ----- | ------------------- | ------------------------------------ | ------------------ |
| D0         | 95 %            | 96 %            | 2     | 8,3 → 9,5 %         | 12 → 20 %                            | 168                |
| D1         | 73 %            | 71 %            | 5     | 15,5 → 15,8 %       | 24 → 29 %                            | 36                 |
| D3         | 54 %            | 58 %            | 6     | 18,2 → 18,1 %       | 35 → 34 %                            | 12                 |

- Aucun écart de victoires ne dépasse la marge.
- Le Gardien est surtout plus dur en D0, où il ne gênait personne. Il y fait tomber le héros dans 2 % des combats, contre 0 avant. Les combats ne s’allongent pas (4,1 tours).
- Une première mesure, avec 120 combats forcés par case, donnait la même chose en D0, D1 et D3. Il refait ses liens dans 69, 82 et 86 % des combats, contre 8, 15 et 43 % avant.

## Cartes

Carte ajoutée au deck de départ. Scribe en D1, 120 parties par ligne, marge de 6 à 9 points.

| Carte ajoutée                      | Seule     | Avec trois cartes qui la servent | Ces trois cartes sans elle |
| ---------------------------------- | --------- | -------------------------------- | -------------------------- |
| Frappe (repère)                    | 65 %      |                                  |                            |
| Buvard                             | 63 %      | 90 %                             | 88 %                       |
| Débordement (repère)               | 67 %      | 80 %                             | 88 %                       |
| Cendres vénéneuses                 | 60 %      | 85 %                             | 89 %                       |
| Vœu d’éclipse (repère)             | 58 %      | 89 %                             | 89 %                       |
| Samovar de fer, avant → après      | 68 → 74 % | 83 → 83 %                        |                            |
| Enluminure Celtique, avant → après | 67 → 59 % |                                  |                            |

- Encre : Flux d’encre, Plume d’Obsidienne, Pacte occulte. Épuisement : Pacte occulte, Élan d’Hermès, Résolution du Scribe. Poison : Mot maudit, Inscription de Sort, Entaille épineuse.
- Ces chiffres disent qu’aucune carte ne casse le jeu. Ils disent mal laquelle est amusante : le pilote ne construit pas un deck autour d’une carte.
- Sur les 225 parties du Scribe avec ces règles, le pilote n’a jamais pris Cendres vénéneuses, et il a gardé Buvard sept fois.

### Cendres vénéneuses : trois réglages, deux héros

La première mesure utilisait une estimation trop haute du pilote pour cette carte. Elle est corrigée dans `scripts/simulation-lasting-powers.ts`. Carte ajoutée seule au deck de départ, D1, 120 parties par ligne, marge de 9 points.

| Version                                      | Scribe | Fou  |
| -------------------------------------------- | ------ | ---- |
| Frappe (repère)                              | 65 %   | 72 % |
| 2 Énergie (gardée, Scribe)                   | 64 %   | 54 % |
| 1 Énergie                                    | 61 %   | 58 % |
| 2 Énergie, et 4 Poison à tous une fois jouée | 58 %   | 56 % |

- Chez le Scribe, aucun réglage ne se distingue d’une Frappe : la carte garde 2 Énergie. Treize cartes du Scribe s’épuisent.
- Chez le Fou, elle fait moins bien qu’une Frappe dans les trois versions. Le repère du Fou vient de 90 parties.
- Un combat de D1 dure 2 à 3 tours : un pouvoir à 2 Énergie y a peu de temps pour rapporter.

### Armure du Samovar sans maximum

Le maximum de 10 datait du 25 décembre : la carte pouvait donner 96 Armure. Armure tirée du Poison par la version encrée, en plus des 8 de base, coups envisagés par le pilote compris :

| Deck                                                     | Milieu | 9 fois sur 10, moins de | Le plus haut |
| -------------------------------------------------------- | ------ | ----------------------- | ------------ |
| Scribe Poison, D1, 80 parties                            | 9      | 18                      | 42           |
| Griot, deux Samovars et Venin du Serpent, D3, 80 parties | 12     | 26                      | 72           |

Chaque usage coûte 3 Encre, et le taux de victoires ne bouge pas (Griot D3 : 63 → 58 %, marge de 9). Si un vrai deck en abuse, faire consommer une partie du Poison serait le premier réglage à essayer.

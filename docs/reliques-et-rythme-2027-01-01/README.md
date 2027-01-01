# Tome du Philosophe, boss à plafond, deck Encre et Boss Rush · 1er janvier 2027

Règles `2027-01-01.1`. Deux pilotes : « tour entier » planifie son tour, « une carte à la fois » non. Chaque comparaison se fait sur les mêmes départs.

## Tome du Philosophe (REL-01)

Relique possédée dès le premier combat, D5, 160 parties par ligne, pilote « tour entier ». Marge : environ 8 points.

| Relique                                              | Victoires | Gain    |
| ---------------------------------------------------- | --------- | ------- |
| Aucune                                               | 34 %      |         |
| **Tome avant** : 1 Énergie, 2 Force, 1 Malédiction   | 74 %      | +40     |
| Tome, 1 Force                                        | 69 %      | +35     |
| Tome, 2 Malédictions                                 | 64 %      | +31     |
| **Tome retenu** : 1 Énergie, 1 Force, 2 Malédictions | 61 %      | **+27** |
| Tome, 1 carte piochée de moins                       | 57 %      | +23     |
| Tome, Énergie au premier tour seulement              | 51 %      | +18     |
| Diacritique maudit (rare)                            | 58 %      | +24     |
| Cristal d’énergie (rare)                             | 56 %      | +22     |
| Grimoire fané (rare, sans Énergie)                   | 49 %      | +15     |

- L’ancien Tome était le Diacritique maudit avec 2 Force en plus : même rareté, même contrepartie, toujours meilleur.
- Le pilote « une carte à la fois » donne le même ordre : Tome +31, Diacritique +21, Disque solaire +18, Cristal et Os de l’immortel +16, Flux Éternel et Médaille du Garde du tsar +13, Cœur de la bête des marais +9.
- Il reste la plus forte des reliques d’Énergie : elle demande une victoire en D4 avec le Fou.
- Non mesurés : les cumuls de Poison et de Saignement, et le choix entre deux reliques de boss.

## Gardien de chapitre (ID-01)

Les combats de 18 et 20 tours du 25 décembre datent d’un plafond de 8 dégâts par coup, passé à 14 le 27. Aujourd’hui, en D0, avec un compte neuf : 5,2 tours à l’étage 1, 6,9 à l’étage 2, et 12 tours ou plus dans 3 à 5 % des cas.

Il reste long avec un deck faible. Mesure sur le deck de cette partie-là (20 cartes, aucune carte encrée), 60 combats par ligne :

| Étage 2, D0            | Plafond 14 | Plafond 20     |
| ---------------------- | ---------- | -------------- |
| Gardien de chapitre    | 13,9 tours | **12,0 tours** |
| Colère de Quetzalcoatl | 13,2 tours | **10,8 tours** |
| Ombre de Cernunnos     | 16,2 tours | **11,0 tours** |

- Moyenne des 18 boss contre ce deck : environ 11,5 tours.
- Combats gagnés par ce deck : Quetzalcoatl 68 → 96 %, Cernunnos 83 → 93 %.
- Baisser le lien d’Armure (12 → 10 ou 8) ne change rien.
- Avec un deck ordinaire, le changement vaut 0 à 0,9 tour. Contre les 24 decks les plus forts, ni la durée ni la part de boss tués au tour 1 ou 2 ne bougent.

## Deck Encre (REJ-03)

Victoires, pilote « une carte à la fois » :

|                 | Deck ordinaire | Deck Encre |
| --------------- | -------------- | ---------- |
| D1, 320 parties | 44 %           | 48 %       |
| dont Scribe, 80 | 30 %           | 41 %       |
| D2, 160 parties | 18 %           | 28 %       |

Le retard du 26 décembre (61 % contre 78 %) a disparu avec la refonte des cartes. **Rien à régler.**

## Ruée vers les boss (REJ-03)

Jamais simulée jusqu’ici. Avec les règles d’avant : **1 victoire sur 240**. En D3, plus de la moitié des parties s’arrêtent à la première salle, face à un boss complet avec le deck de départ.

Les boss de passage ont maintenant une part de leur force (`PASSING_BOSS_HP` et `PASSING_BOSS_DAMAGE`, `floor-format.ts`) : 55, 60 puis 65 % des PV et 70, 80 puis 90 % des dégâts selon l’étage. Le dernier boss de l’étage ne change pas.

80 à 320 parties par case, marge de 5 à 11 points :

| Victoires                  | D1, partie normale | D1, Ruée | D3, partie normale | D3, Ruée |
| -------------------------- | ------------------ | -------- | ------------------ | -------- |
| Pilote « tour entier »     | 75 %               | 51 %     | 62 %               | 40 %     |
| Pilote « carte à la fois » | 44 %               | 18 %     | 19 %               | 16 %     |

Un réglage plus doux (45 à 55 % des PV) a été écarté : en D3, la Ruée devenait plus facile qu’une partie normale (68 contre 62 %) tout en doublant les récompenses. Pour remesurer : `CONDITION=boss_rush` devant le simulateur.

## Un défaut du pilote, pas du jeu

Le pilote « une carte à la fois » restait bloqué 60 tours devant un ennemi à 3 PV. Le Draugr se relève une fois avec plus de PV, et le pilote jugeait le coup inutile. Il compte maintenant cette chute comme un progrès et se défend moins après le tour 10. Les combats courts restent identiques (127 sur 127). Ses résultats du 31 décembre ont pu sous-estimer la Bibliothécaire, la plus touchée en D5.

## Courbe générale

Pilote « tour entier », mêmes départs, avant puis après ces réglages :

| Difficulté      | Avant | Après | Parties identiques |
| --------------- | ----- | ----- | ------------------ |
| D1, 80 parties  | 75 %  | 76 %  | 53                 |
| D3, 80 parties  | 62 %  | 62 %  | 61                 |
| D5, 160 parties | 34 %  | 33 %  | 109                |

Vérifications : 2 376 tests, types, lint et compilation.

## À refaire plus tard

Ces chiffres viennent de robots. Une vraie partie en Ruée vers les boss dirait si le mode est amusant, pas seulement possible.

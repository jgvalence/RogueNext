# Nuit du 22 au 23 décembre 2026

Règles `2026-12-23.1`. Publiées le 23 décembre au matin. [Travaux ouverts](../TODO.md)

## En bref

- **Des cartes et des reliques perdaient leur effet.** Elles sont réparées, et un test joue maintenant chaque effet de chaque carte pour que cela ne revienne pas.
- **L’histoire du Scribe Effacé peut enfin être suivie** : environ 12 parties pour ses dix scènes. Avant, presque personne ne dépassait la deuxième.
- **Le jeu devient un peu plus facile** : 73 → 78 % de victoires simulées en D3, 31 → 35 % en D5.
- **Décidé le 23/12 au matin** : le Rituel du Soleil passe à 40 Glyphes, le pouvoir 3 arrive deux fois plus tôt. Le Sceau, pouvoir 3 du Scribe, passe de 2 à 4 Encre (voir META-02).

## Effets de cartes qui ne servaient à rien (BAL-02b)

Méthode : jouer chaque carte dans 24 situations, avec puis sans chacun de ses effets. Si le résultat ne change jamais, l’effet est mort. Test permanent : `card-effects-alive.test.ts`. La même vérification, faite une fois sur les 101 ennemis, les alliés et les objets, n’a rien trouvé.

| Carte                                                                              | Défaut                                                                                | Correction                           |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- | ------------------------------------ |
| Sceau d’Archive encré (commune, Bibliothécaire)                                    | Coûte 2 Encre, annonce 14 Armure, n’en donnait aucune au joueur, seulement aux alliés | Le héros et les alliés sont protégés |
| Trophée : Rejeton de Jormungandr                                                   | Le Poison n’était pas doublé                                                          | Il l’est                             |
| Œil de Râ et Chapitre Légendaire encrés                                            | Bonus annulé par l’ordre des effets                                                   | Le bonus passe en premier            |
| Murmure interdit encré, Présage astral (amélioration B)                            | Ajoutaient une carte qui n’existe pas                                                 | Autre bonus                          |
| Carte des Étoiles, Héritage du griot, Trophée : Champion d’Anubis (amélioration B) | Bonus impossible à déclencher                                                         | Autre bonus                          |
| Catalogue, Malédiction Folklorique                                                 | La carte jouée pouvait se défausser elle-même                                         | Elle est exclue du tirage            |

**Constat laissé ouvert** : quatre bonus seulement couvrent 210 des 266 améliorations B. Pour un même héros, la branche B donne donc presque toujours la même chose.

## Reliques (REL-04) et effet sur la difficulté

Mêmes départs pour chaque colonne, 160 parties par ligne et par niveau, pilote automatique. Détail par lot : [victoires.csv](victoires.csv).

| Niveau · voie            | Avant | Reliques | + récompenses | + cartes |
| ------------------------ | ----: | -------: | ------------: | -------: |
| D3 Bibliothécaire Armure |   112 |      118 |           115 |      131 |
| D3 Bibliothécaire Pioche |   110 |      111 |           115 |      110 |
| D3 Fou Dette             |   124 |      146 |           142 |      143 |
| D3 Griot Rythme          |   116 |      119 |           117 |      110 |
| D3 Scribe Encre          |   124 |      132 |           132 |      132 |
| **D3, total sur 800**    |   586 |      626 |           621 |      626 |
| D5 Bibliothécaire Armure |    54 |       58 |            57 |       55 |
| D5 Bibliothécaire Pioche |    33 |       33 |            34 |       43 |
| D5 Fou Dette             |    47 |       68 |            67 |       67 |
| D5 Griot Rythme          |    58 |       64 |            62 |       61 |
| D5 Scribe Encre          |    53 |       57 |            54 |       56 |
| **D5, total sur 800**    |   245 |      280 |           274 |      282 |

- Le gain vient surtout des reliques et profite d’abord au Fou.
- **L’Armure ne redevient pas dominante** en D5 : 55 sur 160, derrière le Fou et le Griot. Le contrôle demandé par BAL-04d est donc fait.
- Un écart de moins de dix victoires sur une ligne peut venir du hasard.
- La dernière correction (une malédiction déjà piochée ne retourne plus dans la pioche avec le Cristal d’énergie) est postérieure aux séries. Elle est couverte par un test.

## Premières récompenses (REJ-01)

1 000 départs par héros sur un compte neuf, trois premières récompenses. Script : [premieres-offres.ts](premieres-offres.ts). Nombre moyen d’apparitions par départ de la carte la plus proposée :

| Héros          | Avant | Après |
| -------------- | ----: | ----: |
| Bibliothécaire |  2,10 |  0,88 |
| Scribe         |  1,46 |  0,58 |
| Griot          |  1,36 |  0,74 |
| Fou            |  1,34 |  1,59 |

Le Fou ne s’améliore pas : ses cartes des autres mondes sont surtout rares. Environ la moitié des cartes proposées ont déjà été vues à la tentative précédente, car un compte neuf n’a que 20 cartes possibles par héros.

## Scribe Effacé (NAR-02c)

100 comptes simulés, 30 parties chacun, chemins et réponses au hasard, chances de victoire reprises de la courbe du 22/12. Script : [scenes-scribe.ts](scenes-scribe.ts).

|                                     | Avant |                              Après |
| ----------------------------------- | ----: | ---------------------------------: |
| Comptes ayant vu la scène 4         |  12 % |                              100 % |
| Comptes ayant vu la scène 10        |   0 % |                              100 % |
| Partie où la scène 10 est vue       |     — | 12 en médiane, 16 neuf fois sur 10 |
| Part des salles d’événement occupée | 0,8 % |                              7,1 % |

Règle : la première salle d’événement de chaque partie revient à la scène suivante, si elle est accessible. La scène 2 peut avoir lieu hors de la Bibliothèque une fois la première rencontre mémorisée. Les niveaux de difficulté requis ne changent pas. Une scène ne donne ni gain ni perte, contrairement à un événement ordinaire.

## Pouvoirs 2 et 3 (META-02)

**Décidé par le joueur** : le Rituel du Soleil coûte 40 Glyphes au lieu de 86 et ne demande plus que les Textes des Pyramides. Total avec prérequis : 81 Glyphes au lieu de 169. Son coût de 14 Pages ne change pas.

500 comptes simulés, Glyphes dépensés seulement pour les pouvoirs. Script : [pouvoirs-egypte.ts](pouvoirs-egypte.ts).

| Route                             | Pouvoir 2 (41 Glyphes) | Pouvoir 3 avant (169) | Pouvoir 3 maintenant (81) |
| --------------------------------- | ---------------------: | --------------------: | ------------------------: |
| Destinations au hasard            |              partie 13 |             partie 56 |                 partie 28 |
| L’Égypte dès qu’elle est proposée |               partie 6 |             partie 28 |                 partie 13 |

Un étage en Égypte rapporte 11 à 15 Glyphes, et l’Égypte n’apparaît que dans 23 % des choix.

### Effet du pouvoir 3 sur les victoires

Mêmes comptes et mêmes départs, avec les pouvoirs 1 et 2, puis avec les trois. Victoires sur 160 parties.

| Héros · voie          | D3 sans | D3 avec | D5 sans | D5 avec |
| --------------------- | ------: | ------: | ------: | ------: |
| Scribe Encre          |     140 |     155 |      55 |     105 |
| Scribe Épuisement     |       — |       — |      75 |      92 |
| Griot Rythme          |     125 |     123 |      67 |      70 |
| Fou Dette             |     137 |     139 |      72 |      71 |
| Bibliothécaire Pioche |     117 |     117 |      36 |      36 |

Seul le Scribe change vraiment. Le Sceau donne 6 à 12 Armure pour 2 Encre, une fois par tour. Le pilote ne se sert jamais du pouvoir 3 du Bibliothécaire (6 Encre) : sa ligne ne dit donc rien de ce pouvoir.

Réglages du Sceau essayés, Scribe Encre en D5 :

| Sceau                     | Victoires sur 160 |
| ------------------------- | ----------------: |
| Pas débloqué              |                55 |
| 2 Encre, 6 Armure (avant) |               105 |
| 3 Encre, 6 Armure         |               107 |
| 2 Encre, 3 Armure         |                97 |
| 4 Encre, 6 Armure         |                83 |

**Décidé par le joueur** : 4 Encre. Le pouvoir reste un vrai gain pour le Scribe, plus proche du Fou et du Griot. Marge d’erreur : environ 8 points de pourcentage par ligne.

## Autres voies (BAL-01)

80 parties par case, règles du jour (pour les voies déjà mesurées : lots 1 à 4).

| Voie                    |    D2 |    D5 |
| ----------------------- | ----: | ----: |
| Scribe Épuisement       | 76/80 | 35/80 |
| Scribe Encre            |     — | 26/80 |
| Griot Saignement        | 74/80 | 32/80 |
| Griot Rythme            |     — | 32/80 |
| Griot Poison            | 68/80 | 26/80 |
| Fou Dette               |     — | 35/80 |
| Fou Force               | 59/80 | 17/80 |
| Bibliothécaire Archives | 71/80 | 19/80 |
| Bibliothécaire Armure   |     — | 30/80 |
| Bibliothécaire Pioche   |     — | 23/80 |

Aucune voie n’est en échec, aucun réglage. Le Fou en Force est le plus fragile : il perd 9 PV par combat au premier étage de D5, contre 3 à 5 pour les autres héros. Le pilote ne joue pas comme une personne ; ces chiffres comparent les voies entre elles.

## Fin de partie, sauvegardes, statistiques

- **REJ-05** : l’écran de défaite dit contre qui, à quel tour et avec combien de PV le combat a commencé, signale les objets non utilisés, et cite une histoire que le compte peut débloquer. Vérifié à 320, 390 et 1 280 px. [Capture](fin-de-partie-390-fr.png)
- **TECH-03** : une victoire mal enregistrée n’est plus transformée en abandon. Une sauvegarde de plus de 60 Ko part sans l’option du navigateur qui la refuserait. Taille mesurée hors combat : 14 à 20 Ko.
- **DATA-01** : la page d’administration lit les statistiques incomplètes au lieu de les ignorer, et montre les cartes et reliques proposées puis prises. Les cartes de départ ne comptent plus dans le type de deck.

## Vérifications

1 522 tests, types et lint sans erreur, compilation de production réussie. Relecture indépendante : aucun bug bloquant, trois petits défauts corrigés. **Non vérifié** : téléphone réel, page d’administration avec de vraies données.

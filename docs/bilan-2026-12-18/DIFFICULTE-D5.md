# D5 et progression permanente

19 décembre 2026 · Règles `2026-12-18.4` · [780 parties](difficulte-d5.csv) · [Montée de D1 à D5](DIFFICULTE.md)

**À progression complète, les quatre stratégies testées gagnent 111 parties sur 120 en D5.** Les 111 arrivées au dernier boss se soldent par une victoire. Dans 86 de ces finales, le héros commence à ses PV maximum. Dans 109, il termine le combat avec plus de la moitié de ses PV avant le soin de victoire. L’Armure est la moins victorieuse de ces quatre stratégies sur cette série.

| 45 histoires, collection complète | Victoires sur 30 | Entrées au boss final à tous les PV |
| --------------------------------- | ---------------: | ----------------------------------: |
| Scribe Encre                      |               29 |                                  25 |
| Griot Rythme                      |               30 |                                  23 |
| Bibliothécaire Armure             |               24 |                                  20 |
| Fou Dette                         |               28 |                                  18 |

## D’où venaient les 65 % ?

La [deuxième série du Griot Rythme](SURVIE.md) donnait 39 victoires sur 60. Les deux séries réunies donnaient 68 sur 120 pour le Griot (56,7 %) et 75 sur 120 pour le Scribe (62,5 %). Ces simulations utilisaient 35 histoires sur 45, un historique incomplet de déblocages et l’ancien marchand du simulateur.

Ce profil de 35 histoires accorde notamment 15 PV max supplémentaires, 5 Encre, une main initiale de 7 cartes, 1 Force, 1 Concentration, 1 régénération, 4 PV après chaque victoire, deux pouvoirs accessibles et une survie par partie. Le profil de 45 histoires accorde entre autres une deuxième Force, un troisième pouvoir, trois places d’alliés et un soin supplémentaire de 5 % des PV max. La liste des histoires compte autant que leur nombre. Une autre sélection de 35 histoires peut donner des bonus différents.

## Effet des histoires et des déblocages

Victoires sur 30, avec le marchand corrigé. Les départs vont de `bilan-1812-0` à `bilan-1812-29`.

| Histoires | Scribe Encre, partielle | Scribe Encre, complète | Griot Rythme, partielle | Griot Rythme, complète |
| --------- | ----------------------: | ---------------------: | ----------------------: | ---------------------: |
| 0         |                       0 |                      0 |                       0 |                      5 |
| 25        |                      14 |                     18 |                      15 |                     28 |
| 35        |                      24 |                     24 |                      17 |                     29 |
| 45        |                      30 |                     29 |                      21 |                     30 |

La collection partielle reproduit les profils historiques du simulateur. Elle démarre sans historique de biomes ni de victoires, avec 30 parties comptées pour les reliques, ou le minimum du personnage si aucune histoire n’est ouverte. Les déblocages de la partie restent actifs. La collection complète ouvre les offres de cartes et de reliques en conservant les restrictions du personnage et des récompenses. Elle ne donne aucun objet supplémentaire au départ. La D5 sans histoire sert uniquement de témoin.

À collection complète, retirer uniquement le **Chaudron de Dagda** fait passer le Scribe de 29 à 26 victoires et laisse le Griot à 30. Les entrées au boss final à tous les PV passent de 48 à 30 sur les 60 départs. Le soin de 5 % amortit l’usure, mais sa suppression seule laisse 56 victoires sur 60. Les 4 PV fixes et la régénération restent actifs.

## Autres voies à 35 histoires et collection partielle

| Personnage     | Première voie | Victoires sur 30 | Autre voie   | Victoires sur 30 |
| -------------- | ------------- | ---------------: | ------------ | ---------------: |
| Scribe         | Encre         |               24 | Amélioration |               24 |
| Griot          | Rythme        |               17 | Saignement   |               24 |
| Bibliothécaire | Armure        |               19 | Archives     |               21 |
| Fou            | Dette         |               23 | Défausse     |               13 |

La Défausse mérite une vérification sur une seconde série. Sur ses 17 défaites, 15 arrivent dans des combats hors élite et boss contre au moins trois adversaires. Les priorités d’achat et de jeu du pilote peuvent aussi favoriser certaines stratégies.

## Reproduire les mesures

Ces mesures précèdent la révision de difficulté `2026-12-19.1`. Les commandes reprennent les paramètres de l’étude avec les règles installées. [Le comparatif D1 à D5](DIFFICULTE.md) contient les résultats actualisés.

Le marchand simulé utilise désormais la réduction de prix, la liste des reliques débloquées et le filtre du personnage, comme dans la partie jouable. Cette correction peut changer les achats et toute la suite d’une partie. Les anciens résultats restent historiques.

```sh
npm run simulate -- 30 5 null scribe strong bilan-1812 --build ink
npm run simulate -- 30 5 null griot max bilan-1812 --build rhythm --full-collection
npm run simulate -- 30 5 null scribe max bilan-1812 --build ink --full-collection --without-story le_chaudron_de_dagda
```

Le CSV indique les arguments de chaque série. Les profils `none`, `average`, `strong` et `max` prennent respectivement 0, 25, 35 et 45 histoires par ordre de palier. Le champ `excludedStory` identifie le contrôle à 44 histoires. Le champ `lastEnemies` compte les adversaires prévus dans la salle avant les éventuels renforts. Les trois dernières colonnes sont vides quand le boss final n’est pas atteint. Le pilote choisit des chemins aléatoires sans condition de run, suit des priorités de cartes et n’exploite pas toutes les options de départ. Ces séries ne mesurent ni le taux de réussite des joueurs ni leur plaisir.

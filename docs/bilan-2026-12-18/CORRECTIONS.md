# Première passe de corrections du 18 décembre 2026

[État de départ et données](README.md) · Règles des nouvelles parties `2026-12-18.1`

Le [comparatif Armure, Pioche et autres stratégies](ARMURE.md) examine ensuite le rôle des Épines et des groupes de quatre ennemis.

**Le Griot survit mieux aux groupes.** Sur 60 départs identiques en Archiviste, il gagne 34 fois avec le seul changement de protection, contre 23 auparavant. Avec le nouveau tirage de cartes, il gagne 37 fois. La Bibliothécaire varie davantage ses choix et conserve ses chances de victoire sur cette série, mais ses victoires demandent près de 12 tours supplémentaires en moyenne.

## Ce qui change en jouant

- **Première carte du tutoriel.** Les trois chemins fonctionnent. Après sauvegarde et reprise, le joueur retrouve l’événement, le marchand ou le combat d’élite choisi. « Compris » ferme l’aide.
- **Deuxième combat de la première expédition guidée en D0.** Le joueur commence avec au moins 3 points d’Encre, dans la limite de sa capacité. Si nécessaire, une carte du deck ayant une variante encrée rejoint la main par échange. Le joueur reste libre de dépenser l’Encre ou de la conserver. Le jeu compte les combats, même après un détour chez le marchand.
- **Refrain.** Le compteur commun aux cartes Rythme et aux pouvoirs indique le prochain type de carte à jouer. Une carte Rythme qui rompt l’alternance remet le compteur à zéro. Au troisième temps, une carte fait piocher et donne 1 Énergie. Un pouvoir fait piocher et rend 1 Encre.
- **Chardon Sanglant.** La première attaque du tour donne 3 points de protection en duel, 5 contre deux ennemis, 7 contre trois et 9 contre quatre. Le décompte des ennemis vivants précède les dégâts, y compris si l’attaque achève une cible.
- **Cartes refusées.** Tenter une attaque sans l’énergie nécessaire déclenchait le Chardon et consommait son bonus de première attaque. Le moteur ignore désormais les effets de reliques et leurs compteurs quand il refuse de jouer la carte.
- **Récompenses ordinaires.** Quand le deck contient déjà deux exemplaires d’une carte, améliorés ou non, la deuxième proposition privilégie une autre carte si le tirage le permet. Les autres emplacements peuvent encore proposer un troisième exemplaire. Les récompenses d’élite et de boss gardent leurs règles.

Les dégâts ennemis, les boss et les coûts de déblocage des pouvoirs restent inchangés. La mention erronée d’une chance de 25 % de gagner une ressource d’un autre biome a été retirée de la [documentation](../META_PROGRESSION.md).

## Résultats du pilote automatique

Chaque ligne D0 compare 60 départs sans histoire avec le profil généraliste. La vérification utilise 30 autres départs par héros avec des choix de biomes et des récompenses plus proches du parcours de l’interface.

| D0             | Victoires avant → après sur 60 | Vérification avant → après sur 30 | Tours par victoire avant → après, série principale |
| -------------- | -----------------------------: | --------------------------------: | -------------------------------------------------: |
| Scribe         |                        43 → 46 |                           23 → 24 |                                        74,4 → 72,2 |
| Bibliothécaire |                        58 → 59 |                           28 → 29 |                                        67,4 → 79,2 |
| Griot          |                        23 → 37 |                           17 → 23 |                                        65,2 → 64,7 |
| Fou            |                        51 → 52 |                           26 → 28 |                                        55,0 → 54,1 |

**Griot en D0.** À l’étage 3, sa perte nette moyenne par combat ordinaire passe de 13,74 à 10,99 PV. Les défaites face à trois ou quatre ennemis ordinaires à cet étage reculent de 28 à 19. La perte nette correspond aux PV manquants à la fin du combat par rapport au début, avec un minimum de zéro.

**Bibliothécaire en D0.** À l’étage 1, les Archives d’Apollon passent de 309 choix sur 526 à 148 sur 527, soit de 58,7 % à 28,1 %. Le nombre moyen de cartes différentes choisies à cet étage passe de 4,08 à 5,55. Le deck final contient en moyenne 4,18 Archives contre 10,32. Le premier tirage reste inchangé pour cette carte. Il faudra vérifier si les tours supplémentaires donnent lieu à des décisions intéressantes.

| D5 Mythique avec 35 histoires | Victoires avant sur 60 | Chardon seul sur 60 | Ensemble des corrections sur 60 |
| ----------------------------- | ---------------------: | ------------------: | ------------------------------: |
| Griot · Rythme                |                      2 |                   8 |                               8 |
| Griot · Saignement            |                      5 |                  24 |                              23 |
| Fou · Dette                   |                     42 |                   — |                              41 |
| Bibliothécaire · Armure       |                     36 |                   — |                              37 |

**Rythme reste en difficulté.** Les défaites à l’étage 2 passent de 35 à 18, mais 33 des 41 expéditions qui atteignent l’étage 3 s’y arrêtent. Le pilote privilégie le bénéfice immédiat et planifie mal trois temps de suite. Avant d’augmenter encore la puissance du Griot, tester ces groupes avec des joueurs qui connaissent le Refrain.

## Comment lire et reproduire les essais

Les **600 simulations** avec les corrections comprennent 240 parties en D0, 240 en D5 et 120 vérifications en D0. **180 simulations de contrôle** rejouent les trois profils du Griot en chargeant le module de récompenses de `27d1eba` avec la protection actuelle. Les mêmes graines permettent de comparer les départs. Les trajectoires peuvent diverger dès le premier choix différent. Les petites variations de victoires sur 60 parties restent difficiles à interpréter.

Pour reproduire les séries principales du Griot depuis la racine du projet, utiliser le simulateur du dépôt.

```sh
npm run simulate -- 60 0 null griot none bilan-1812 --build mixed
npm run simulate -- 60 5 null griot strong bilan-1812 --build rhythm
npm run simulate -- 60 5 null griot strong bilan-1812 --build bleed
```

Les mesures détaillées de combat, les contrôles avec l’ancien tirage et la série `verif-1812` proviennent d’essais locaux complémentaires. Le [CSV initial](simulations.csv) conserve les données avant correction.

**Tutoriel et interface.** Dans 240 états préparés pour le deuxième combat, les deux héros de départ disposaient à la fois d’un pouvoir utilisable et d’une carte encrée jouable. Cette vérification varie les trois chemins et la première récompense. Les tests de reprise passent par une sérialisation JSON, le schéma de sauvegarde et la détermination de l’écran de reprise.

**Vérification finale.** Après les séries d’équilibrage, un test a reproduit le gain indu de 3 points de protection sur une attaque refusée en duel. Après correction, les 716 tests automatisés du projet passent, ainsi que TypeScript et ESLint sur les fichiers modifiés. Le rejeu des 60 départs du Griot en D0 avec le simulateur du dépôt confirme les 37 victoires.

Il reste à observer sur téléphone la lisibilité du Refrain, le premier usage libre de l’Encre et la durée ressentie des parties. Ces simulations ne mesurent ni le plaisir ni l’envie de relancer.

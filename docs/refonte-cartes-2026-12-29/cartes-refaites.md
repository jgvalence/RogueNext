# Retraits, Pouvoirs qui durent et Dossiers refaits

29 décembre 2026 · Règles `2026-12-29.4` · [Règle A et B](regle-a-b.md) · [Première étape](README.md)

## Les retraits

29 cartes ne sont plus proposées, dans les récompenses comme chez le marchand : une autre carte faisait la même chose, en mieux.

- Elles restent définies (`isCollectible: false`). Les parties en cours gardent donc leurs cartes.
- Il reste 209 cartes à trouver. Avec les cartes neutres, chaque héros en a 76 à 85.
- **Volumes Empilés** devait partir aussi. Elle reste pour l'instant : sans elle, la Bibliothécaire n'aurait qu'une seule carte commune de la Bibliothèque, Sceau d'Archive, proposée dans 62 % des premières récompenses. Elle partira avec les nouvelles cartes.
- Le test `card-fairness` ne trouve plus que 5 cartes battues par une autre, au lieu de 21.

Retirées, par héros :

| Héros          | Cartes                                                                                                                                                                                                                                              |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scribe         | Codex Solaire, Frappe Logos, Plume du Néant                                                                                                                                                                                                         |
| Bibliothécaire | Zhar-Ptitsa, Prophétie des Nornes, Maléfice de vulnérabilité, Récupération de l'Index, Hymne solaire                                                                                                                                                |
| Griot          | Vers Interdit, Horreur Bibliothécaire, Page Noire, Vers de Bylina, Plume du Philosophe, Comparaison Épique                                                                                                                                          |
| Fou            | Adrénaline Pure, Script de l'Oiseau Solaire, Codex du Valhalla, L'Arbre Monde, Archives du Folklore, Archive des Sagas, Manuscrit Ancien, Malédiction de la Morrigane, Serpent à Plumes, Bouclier d'Athéna, Index Interdit, Bibliothécaire du Néant |
| Tous           | Malédiction du pharaon, Feu féerique, Écho venimeux                                                                                                                                                                                                 |

## Huit Pouvoirs qui durent

Ces huit cartes étaient des Pouvoirs par leur couleur seulement : elles agissaient une fois, comme une Compétence. Elles agissent maintenant jusqu'à la fin du combat. Toutes coûtent 2 ; A baisse le coût à 1, B augmente le chiffre entre parenthèses et ajoute un effet.

| Pouvoir              | Effet                                                                                    | B       |
| -------------------- | ---------------------------------------------------------------------------------------- | ------- |
| Étude Silencieuse    | Début du tour, après un tour de 3 cartes ou moins : pioche 1, soigne 2 PV                | 3 PV    |
| Sorcière de Givre    | Chaque tour : 1 Faible à tous les ennemis, puis 1 Épine par ennemi Faible                | 2       |
| Archives Cosmiques   | Une fois par tour, archiver une carte : 4 Armure et 1 Concentration                      | 6       |
| Gardienne des Sagas  | Une fois par tour, épuiser une carte : 1 Force                                           | 2 fois  |
| Épopée               | Fin du tour : 4 dégâts à tous les ennemis                                                | 6       |
| Codex de Sang        | Perd 8 PV, puis chaque tour : 1 Force et 1 Encre                                         | 2 Force |
| Vers de l'Homme Vert | Jusqu'à 3 fois par tour, épuiser une carte : 1 Épine et 1 PV                             | 2       |
| Codex d'Anansi       | Une fois par tour, piocher ou recevoir un Statut ou une Malédiction : 1 Force et 1 Encre | 2 Force |

Le plan ne parlait que des Statuts pour le Codex d'Anansi. Les Malédictions comptent aussi : le jeu les traite ensemble partout ailleurs.

## Dix Dossiers et Trophées refaits

| Carte                          | Effet propre                                                                             |
| ------------------------------ | ---------------------------------------------------------------------------------------- |
| Prêtre du tombeau (Scribe)     | La prochaine carte jouée avec de l'Encre ce tour coûte 1 Encre de moins                  |
| Troll du givre (Griot)         | Garde jusqu'à 4 Armure au prochain tour                                                  |
| Satyre (Griot)                 | Pioche une carte de plus si la cible a déjà 8 Poison                                     |
| Feu-follet de Morrigan (Griot) | Chaque ennemi Faible qui attaque subit 3 Poison                                          |
| Gorgone (Bibliothécaire)       | Contre un ennemi Faible et Vulnérable, chaque coup de sa prochaine attaque perd 6 dégâts |
| Scribe cultiste (Bibl.)        | Défausse une carte au choix : un Statut ou une Malédiction rapporte 1 Encre et 1 Énergie |
| Draugr (Fou)                   | Revient en main au prochain tour si la cible survit, une fois par combat                 |
| Valkyrie (Fou)                 | 1 Énergie et 5 PV si un ennemi est mort ce tour                                          |
| Hybride ancestral (Fou)        | 5 dégâts par Statut ou Malédiction en défausse, puis les épuise                          |
| Loup d'hiver (Fou)             | 3 dégâts de plus si une Attaque a déjà été jouée ce tour                                 |

La Gorgone retire 6 dégâts à **chaque coup**, et non à l'attaque entière : l'annonce de l'ennemi donne un chiffre par coup, et ce chiffre baisse à l'écran.

## Quatre noms

Ces cartes portaient le nom d'un héros qui n'est pas le leur.

| Avant              | Maintenant            |
| ------------------ | --------------------- |
| Frappe du Griot    | Frappe du Conteur     |
| Épopée du Griot    | Épopée des Savanes    |
| Jugement du Scribe | Jugement de l'Ibis    |
| Héritage du griot  | Héritage des conteurs |

## Victoires

Mêmes parties avec les règles `.3` et `.4`, 2 séries, 800 parties par version et par pilote. Les pilotes ont été revus avant la mesure, pour les deux versions : un Pouvoir vaut ce qu'il rapporte par tour restant, au lieu d'une note fixe.

|                | Tour entier | Une carte à la fois | Parties par version |
| -------------- | :---------: | :-----------------: | :-----------------: |
| **Ensemble**   |   76 → 76   |       57 → 58       |         800         |
| D0             |   85 → 86   |       74 → 77       |         160         |
| D1             |   78 → 75   |       57 → 58       |         320         |
| D2             |   68 → 72   |       49 → 47       |         320         |
| Scribe         |   57 → 62   |       42 → 42       |         200         |
| Bibliothécaire |   75 → 73   |       59 → 57       |         200         |
| Griot          |   87 → 89   |       66 → 66       |         200         |
| Fou            |   84 → 81   |       64 → 65       |         200         |

- Tous les écarts restent dans la marge d'erreur (4 à 7 points). Retirer 29 cartes ne rend le jeu ni plus dur ni plus facile.
- Les pilotes prennent très rarement les Dossiers refaits et la plupart des nouveaux Pouvoirs : ces chiffres ne disent rien de leur force. Codex de Sang (129 decks sur 1 600) et Épopée (84) sont les plus joués.

## Les cartes placées d'office

Puisque les pilotes les choisissent peu, ces cartes ont été ajoutées au deck de départ, dans les deux versions. Pilote « tour entier », D1 et D2.

| Cartes ajoutées                                          | Avant | Après | Parties par version |
| -------------------------------------------------------- | :---: | :---: | :-----------------: |
| Dossiers et Trophées, les quatre héros                   |  65   |  67   |         320         |
| Fou : Vers de l'Homme Vert et Codex d'Anansi             |  96   |  70   |         80          |
| Fou : Épopée et Codex de Sang                            |  66   |  61   |         80          |
| Bibliothécaire : Étude Silencieuse, Sorcière de Givre    |  74   |  55   |         80          |
| Bibliothécaire : Archives Cosmiques, Gardienne des Sagas |  54   |  60   |         80          |

- Les Dossiers gardent leur force tout en ayant chacun leur effet.
- Avec 80 parties, la marge est d'environ 11 points. Deux écarts la dépassent.
- La baisse du Fou est saine : 96 % de victoires avec deux cartes ajoutées, c'était trop.
- **Étude Silencieuse et Sorcière de Givre** sont sans doute trop faibles aujourd'hui. À reprendre avec l'équilibrage par héros.

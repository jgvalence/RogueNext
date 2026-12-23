# Menus et Bibliothèque · 23 décembre 2026

Ticket UI-06. Règles du jeu inchangées (`2026-12-23.5`). Captures en navigateur émulé, sur le site compilé, avec une copie de la progression d’un compte à quatre histoires.

## Ce qui a changé

| Défaut constaté                                                          | Correction                                                                                                                                 |
| ------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Les menus s’affichaient sans mise en forme jusqu’à l’arrivée des scripts | Les styles d’Ant Design partent avec la page (`AntdStyleRegistry.tsx`)                                                                     |
| Collection haute de 137 000 px à 390 px de large, Bestiaire de 35 000 px | Listes par 24 avec « Afficher 24 de plus » : environ 11 500 px pour la Collection                                                          |
| Recherche vide sans issue, filtres gardés sans le dire                   | Nombre de résultats et « Effacer les filtres », au même endroit                                                                            |
| « epee » ne trouvait pas « Épée »                                        | Recherche sans accents, ligatures ni apostrophes courbes                                                                                   |
| Chercher le nom d’une créature inconnue la révélait                      | Les entrées « ??? » ne répondent plus à une recherche                                                                                      |
| Une fiche fermée disait « Prérequis manquants » sans le reste            | Elle donne aussi le montant manquant, par ressource                                                                                        |
| Lire un prérequis faisait perdre l’histoire de départ                    | Bouton de retour ; après l’achat du prérequis, retour automatique ; à la fermeture, le focus revient sur le premier tome                   |
| « À restaurer » comptait des histoires sans effet pour le compte         | Seules comptent celles qui ajoutent un bonus ou en ouvrent une qui en ajoute ; sinon le bouton dit « Débloquer sans bonus supplémentaire » |
| Pendant l’ouverture d’une fiche, Échap ne fermait rien                   | La fiche prend le focus tout de suite (`ModalAutoFocus.tsx`)                                                                               |
| La Bibliothèque revenait toujours au premier rayonnage                   | Le dernier rayonnage consulté est gardé pendant la visite                                                                                  |
| Sous 640 px de large, l’en-tête annulait la marge de la barre d’état iOS | Marges de l’encoche rétablies en haut et sur les côtés                                                                                     |
| Accueil : textes de 8 et 9,6 px, contraste de 1,8 et 3,5                 | 11 px au moins et contraste relevé, comme les étiquettes des fiches                                                                        |
| Boutons de langue de 24 px ; page nommée de deux façons selon le menu    | 36 px ; « Historique » et « Règles » partout                                                                                               |

## Captures

| Avant                                | Après                                |
| ------------------------------------ | ------------------------------------ |
| ![](avant-collection-chargement.png) | ![](apres-collection-chargement.png) |
| ![](avant-recherche-vide.png)        | ![](apres-recherche-vide.png)        |
| ![](avant-fiche-verrouillee.png)     | ![](apres-fiche-verrouillee.png)     |

## Ce qui n’est pas vérifié

- Les marges de l’encoche : le navigateur émulé n’en a pas. Un vrai iPhone est nécessaire.
- Le bouton Retour d’Android quitte la page au lieu de fermer la fiche ouverte. Non traité.

## Un but après la D4 (META-06)

Les bonus permanents ont un plafond. En retirant les histoires une à une tant que les bonus ne changent pas, **38 histoires sur 45 suffisent**. Les 7 dernières coûtent 271 ressources sur 1 460 et n’ajoutent rien. Lesquelles dépend de l’ordre d’achat : 21 histoires partagent un bonus plafonné.

| Bonus plafonné      | Plafond | Histoires qui le donnent |
| ------------------- | ------- | ------------------------ |
| PV max              | 15      | 6, pour 67 PV au total   |
| Soin après combat   | 4       | 4, pour 13 PV au total   |
| Régénération        | 1       | 4                        |
| Force de départ     | 2       | 4, pour 6 au total       |
| Dégâts des Attaques | 1       | 3                        |

Deux de ces histoires sont de palier III et coûtent 90 et 86 ressources : Le Poème de Beowulf et Le Sacrifice Cosmique.

Trois possibilités :

1. **Relever les plafonds.** Simple, mais un compte complet devient plus fort et la D5 plus facile.
2. **Donner un choix de départ** (recommandé). Une histoire dont le bonus est plafonné ouvre une option à prendre au début de l’expédition, une seule par partie : par exemple échanger des PV max contre une relique, ou partir avec une carte du monde de l’histoire. Le joueur gagne de la variété, pas de la puissance cumulée.
3. **Ne rien changer.** L’écran prévient maintenant avant l’achat.

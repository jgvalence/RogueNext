# Nuit du 23 au 24 décembre 2026

Travail fait seul, en suivant le [TODO](../TODO.md). Les corrections sont publiées le 24/12 (note `2026-12-24.2`). Le prototype du combat contre un livre n’est pas publié : il est sur la branche locale `prototype/livre-archiviste`.

## Corrigé dans le jeu

| Où                     | Avant                                                                                                  | Maintenant                                                                     |
| ---------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------ |
| Fin de partie          | Sans réseau au moment de la défaite, l’enregistrement n’était plus retenté. Défaut introduit la veille | Nouvel essai toutes les 5 secondes, un seul message                            |
| Combat, écran peu haut | Sous 760 px de haut (portables courants), le texte des cartes en main était coupé à une ligne          | L’image rétrécit, le texte reste. Les plus longs se lisent en entier au survol |
| Combat, boss           | La barre « Objectif et progression » couvrait le haut des fiches                                       | Elle est dans le coin, à droite                                                |
| Combat, ennemis        | « Dégâts entrants » débordait sous la fiche                                                            | Écrit sur l’image de l’ennemi                                                  |
| Attaques annoncées     | « DÉG 20 · +6 si… » laissait croire à 26                                                               | « DÉG 20 · dont +6 »                                                           |
| Aide à la réécriture   | Sur téléphone, elle cachait le nom des ennemis                                                         | Les noms restent visibles, la page défile                                      |
| Couleurs               | 230 couleurs ignorées en silence, d’où des bordures blanches                                           | Toutes appliquées                                                              |
| Textes                 | « Energy », « debuff Faible 1 », « retrigger », « non clog »                                           | En français                                                                    |
| Écran de fin           | Le numéro de salle avait un de moins que dans la partie (« 15/16 » après le dernier boss)              | Même numéro que l’en-tête                                                      |
| Page des règles        | Armure, Saignement et Épines absents, antichambre décrite comme un combat obligatoire                  | Relue contre le moteur, FR et EN                                               |

Ajout du 24/12 au matin, après l’essai du joueur contre un livre : Pétrifié, il jouait des cartes d’Armure sans effet qui annonçaient toujours « 6 (7) ». Elles affichent « 6 (0) ».

Les règles du jeu ne changent pas.

## Prototype : combattre un livre (ID-02)

Page locale `/dev/archiviste`. Le deck final d’une ancienne partie devient un adversaire. À chaque tour, il joue une main de son deck. Son attaque porte le nom des cartes posées, et la réécriture s’y applique.

Mesuré au pilote automatique, 96 combats par ligne, héros à 95 PV sans relique :

| Moment      | Livre             | Élite (48 combats) | Boss (48 combats) |
| ----------- | ----------------- | ------------------ | ----------------- |
| Étage 2, D2 | 91 gagnés, −15 PV | 48 gagnés, −8 PV   | 47 gagnés, −29 PV |
| Étage 3, D2 | 90 gagnés, −27 PV | 48 gagnés, −14 PV  | 45 gagnés, −48 PV |
| Étage 3, D4 | 84 gagnés, −50 PV | 44 gagnés, −30 PV  | 37 gagnés, −59 PV |

Limites : les decks viennent de parties simulées. Les effets propres aux héros (Encre, pioche, archives) ne sont pas joués par le livre. Pas de portrait dédié, pas de récompense spéciale.

## Difficulté (ID-01)

Règles publiées `2026-12-24.1`, 60 parties simulées par case. Victoires :

| Héros          | D2  | D3  | D4  | D5  |
| -------------- | --- | --- | --- | --- |
| Scribe         | 58  | 53  | 44  | 34  |
| Bibliothécaire | 54  | 48  | 31  | 20  |
| Griot          | 54  | 54  | 52  | 35  |
| Fou            | 55  | 44  | 46  | 24  |
| Total sur 240  | 221 | 199 | 173 | 113 |

La pente est régulière. Un écart de 6 victoires sur 60 peut venir du hasard. La Bibliothécaire décroche en D4, surtout dans les combats ordinaires de l’étage 3. Le pilote ne réécrit que dans un combat sur cinq environ et ne joue pas comme une personne. Rien n’a été réglé.

## Boucles sans fin (BAL-07)

Deux cartes en double, 60 cartes ou plus jouées dans un tour :

| Taille du deck | Paires qui bouclent |
| -------------- | ------------------- |
| 14 cartes      | 221 sur 7 381       |
| 18 cartes      | 34 sur 7 381        |
| 24 cartes      | 1 sur 7 503         |

Un deck de fin de partie compte 35 cartes. Une limite de cartes par tour n’est pas nécessaire.

## Cartes délaissées (BAL-02a)

Prises moins de 5 fois sur 100 par les quatre héros : Bouclier du vide, Charge berserker, Estoc d’obsidienne, Griffure Récursive, Protection canopique, Samovar de fer, Tambour ancestral, Défi du héros, Griffe de givre, Entaille olympienne, Rafale sauvage. Presque toujours prise : Œil de Râ.

C’est le goût du pilote automatique. À comparer avec vos propres choix avant de les renforcer.

## Diversité des stratégies (BAL-02c)

Mêmes 960 parties, D2 à D5. Une stratégie est « installée » quand le deck final contient au moins une carte qui pose l’effet et deux qui en profitent. Part des parties arrivées à l’étage 3 :

| Stratégie        | Scribe | Bibliothécaire | Griot | Fou  |
| ---------------- | ------ | -------------- | ----- | ---- |
| Poison           | 10 %   | 3 %            | 49 %  | 0 %  |
| Saignement       | 0 %    | 0 %            | 46 %  | 0 %  |
| Pioche           | 29 %   | 45 %           | 0 %   | 5 %  |
| Armure offensive | 32 %   | 34 %           | 24 %  | 2 %  |
| Épuisement       | 9 %    | 23 %           | 0 %   | 22 % |
| Défausse         | 58 %   | 10 %           | 0 %   | 9 %  |
| Archives         | 19 %   | 54 %           | 0 %   | 4 %  |
| Amélioration     | 33 %   | 1 %            | 28 %  | 3 %  |
| Rythme           | -      | -              | 48 %  | -    |
| Dette d’énergie  | -      | -              | -     | 47 % |

L’Encre et la Force sont installées dans presque toutes les parties, pour les quatre héros.

- **Les quatre héros jouent différemment.** Défausse et Encre pour le Scribe, Archives et Pioche pour la Bibliothécaire, Poison, Rythme et Saignement pour le Griot, Dette pour le Fou.
- **Poison et Saignement ne mènent nulle part hors du Griot.** Les trois autres héros voient 4 à 11 cartes par partie qui posent ces effets, mais moins d’une carte qui en profite. Dans 52 à 81 % des parties, le deck en pose sans aucune carte pour en profiter. Ces effets blessent quand même seuls.
- Adaptation réussie : le Scribe installe la Défausse dans 58 % des parties. Échec d’installation : le Saignement du Scribe, 0 partie sur 220.
- Piste, non faite : une ou deux cartes neutres qui profitent du Poison ou du Saignement.

## Reliques dominantes (REL-01)

Même départ, avec ou sans une relique possédée dès le premier combat. D5, 60 parties par héros, 240 par ligne. Référence : 113 victoires.

| Relique                                       | Rareté       | Victoires sur 240 | Écart |
| --------------------------------------------- | ------------ | ----------------- | ----- |
| Tome du Philosophe                            | Rare         | 211               | +98   |
| Cristal d’énergie                             | Rare         | 187               | +74   |
| Médaille du Garde du tsar (4 Armure par tour) | Commune      | 151               | +38   |
| Flux Éternel                                  | Rare         | 148               | +35   |
| Encrier spectral                              | Inhabituelle | 144               | +31   |
| Éperon du Cosaque de fer (1 Encre par tour)   | Commune      | 143               | +30   |
| Réservoir Arcanique                           | Commune      | 142               | +29   |
| Marque-page                                   | Inhabituelle | 137               | +24   |
| Lexique de bataille (1 Force)                 | Commune      | 133               | +20   |

- **L’énergie écrase tout.** Une relique ordinaire ajoute 20 à 38 victoires sur 240. Le Cristal et le Tome en ajoutent 74 et 98, pour les quatre héros.
- Le Tome n’a presque pas de contrepartie : 1 Énergie, 2 Force, contre une seule Malédiction en défausse.
- Marque-page, Encrier spectral, Réservoir et Flux Éternel ne dominent pas. Les écarts entre reliques ordinaires sont trop petits pour les classer.
- Le Tome ne s’ouvre qu’après une victoire en D4 avec le Fou. Le Cristal peut sortir plus tôt.
- Limite : relique donnée au départ, donc effet maximal. En vraie partie elle arrive plus tard.
- Piste, non faite : le Tome perd ses 2 Force, ou pose une Malédiction de plus.

## Mondes les plus durs

Part des passages à l’étage 3 qui se terminent par une victoire, D2 à D5 confondus, environ 100 passages par monde : Russe 76 %, Aztèque 77 %, Égyptien et Grec 82 %, Celtique et Viking 85 %, Africain 88 %, Abysses 91 %. L’écart entre les deux premiers et le dernier est net, les autres peuvent venir du hasard. Rien n’a été réglé.

## À décider

1. **Combat contre un livre** : décidé le 24/12, mis de côté jusqu’à ce que le reste du jeu soit fonctionnel.
2. **« Si une autre carte est améliorée »** : six cartes comptent leur propre amélioration, donc leur bonus est toujours actif. Avis : exiger une autre carte.
3. **BAL-07** : fermer sans limite de cartes par tour. Avis : oui.
4. **D3 à D5** : attendre votre D2, puis régler. Avis : ne toucher à rien avant.
5. **Tome du Philosophe** : beaucoup plus fort que les autres reliques en D5. Avis : lui retirer ses 2 Force, puis remesurer. Pas urgent, il s’ouvre après une D4 gagnée avec le Fou.
6. **Poison et Saignement hors du Griot** : ajouter une ou deux cartes neutres qui en profitent. Avis : oui, après votre D2.

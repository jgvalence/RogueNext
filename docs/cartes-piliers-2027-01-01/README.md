# Cartes piliers, règle des récompenses et cartes retravaillées · 1er janvier 2027

Codé en local, pas encore en ligne. Un pilier est une carte autour de laquelle on construit tout un deck. Aucune carte n’a été retirée.

## Ce qui change

- **12 cartes piliers** : deux à trois par héros et quatre pour tous. Fichier `src/game/data/pillar-cards.ts`.
- **Une règle des récompenses, jamais montrée au joueur** : un pilier du héros apparaît à l’étage 1, puis une carte qui le sert vient de temps en temps, au plus une par récompense. Fichier `src/game/engine/pillar-offers.ts`.
- **12 cartes trop simples reçoivent chacune une idée.** Fichier `src/game/engine/identity-effects.ts`. La deuxième amélioration de Protection de pergélisol ne baisse plus son coût.

## Pourquoi les piliers ont été renforcés

Un combat est court : 2,6 tours contre des ennemis ordinaires pour le pilote, 2,4 dans neuf vraies parties. Un pouvoir à 2 Énergie sans effet immédiat n’a pas le temps de se rembourser. Sept pouvoirs passent donc à 1 Énergie, et presque tous agissent dès qu’ils sont joués. Le Pupitre répond aux cartes à 2 Énergie ou plus, au lieu de 3.

Ajouter seulement un effet immédiat, sans baisser le coût, ne changeait rien : 53 % de victoires contre 51 %, avec le Scribe et le Bibliothécaire.

## Parties entières

Quatre héros, D0 à D5, quatre comptes qui progressent, pilote « tour entier » qui suit les piliers.

| Version                                              | Parties | Victoires | Marge |
| ---------------------------------------------------- | ------- | --------- | ----- |
| Règles en ligne, `2027-01-01.4`                      | 960     | 58,3 %    | 3     |
| Règle des récompenses seule                          | 480     | 61 %      | 4     |
| Premiers piliers seuls                               | 480     | 54 %      | 4     |
| Premiers piliers et règle                            | 480     | 53 %      | 4     |
| Cartes retravaillées seules                          | 480     | 58 %      | 4     |
| **Piliers renforcés, règle et cartes retravaillées** | 960     | 57,9 %    | 3     |

Les lignes à 480 parties viennent toutes du premier tirage. Dans ce tirage, les règles en ligne gagnaient 61 % des parties, et 55 % dans le second.

| Difficulté | En ligne | Nouvelle version |
| ---------- | -------- | ---------------- |
| D0         | 90 %     | 83 %             |
| D1         | 72 %     | 75 %             |
| D2         | 65 %     | 58 %             |
| D3         | 50 %     | 46 %             |
| D4         | 41 %     | 45 %             |
| D5         | 33 %     | 41 %             |

160 parties par case. Aucun écart ne dépasse la marge, de 7 points en D0 et d’environ 11 ailleurs. La D0 s’en approche : à surveiller.

| Héros          | En ligne | Nouvelle version |
| -------------- | -------- | ---------------- |
| Scribe         | 55 %     | 53 %             |
| Bibliothécaire | 65 %     | 68 %             |
| Griot          | 60 %     | 55 %             |
| Fou            | 53 %     | 55 %             |

240 parties par case, marge de 9 points sur un écart.

À l’étage 3, un deck avec un pilier contient 5 à 6 cartes qui le servent, contre 3 avant. Le deck fait toujours 21 à 22 cartes. Presque aucune victoire ne vient d’un deck sans pilier (10 % avant).

## Chaque pilier au banc d’essai

Étage 2, D1 : 30 combats ordinaires, 30 élites et 30 boss par deck et par héros. Le chiffre est la part des PV max gardée en plus grâce à la carte. Un nombre négatif veut dire que la carte coûte des PV.

| Carte                  | Seule dans un deck | Avec 5 cartes qui la servent | Avant le renfort |
| ---------------------- | ------------------ | ---------------------------- | ---------------- |
| Herbier                | +0,5 (±2,6)        | +4,4 (±5,0)                  | +7,3             |
| La Table du conteur    | +3,7 (±1,4)        | +4,0 (±1,9)                  | +1,2             |
| La Pile branlante      | −0,6 (±3,5)        | +3,3 (±3,5)                  | +0,6             |
| Le Pupitre             | −3,1 (±1,5)        | +1,6 (±1,8)                  | −4,0             |
| L’Alambic              | −0,7 (±2,0)        | +1,0 (±3,1)                  | inchangé         |
| Bûcher des livres      | −3,1 (±2,9)        | 0,0 (±3,6)                   | −1,6             |
| Le Scriptorium         | +0,6 (±2,3)        | −0,5 (±3,5)                  | −1,7             |
| Carnet de voyage       | −1,2 (±1,2)        | −0,7 (±1,8)                  | −0,3             |
| Collection de malheurs | −1,3 (±2,3)        | −0,8 (±3,5)                  | inchangé         |
| Roncier                | −1,9 (±1,5)        | −1,9 (±1,8)                  | inchangé         |
| Banqueroute            | −0,3 (±2,0)        | −3,4 (±3,7)                  | inchangé         |
| Tambour de sang        | −1,5 (±2,5)        | −3,6 (±3,0)                  | −4,0             |

- La Table du conteur aide les quatre héros. Le Pupitre aide le Bibliothécaire, le Griot et le Fou.
- Roncier et Tambour de sang restent faibles. Roncier, seul, coûte 5,8 points de PV au Fou.
- Le pilote joue sans plan à long terme et refuse souvent les cartes d’Armure. Ce banc dit surtout quelles cartes ne cassent rien.

## Tours sans fin

Recherche automatique : 12 cartes choisies une par une dans un deck de 20, 60 cartes jouées dans un tour comme limite. Le Tambour spirituel, Volumes Empilés et le Pupitre rendent plus fréquentes des boucles qui existent déjà avec deux « Offrande de sang », ou avec « Frisson du risque ». Sur 960 decks de parties simulées, aucun ne contient deux « Offrande de sang ». Rien n’est changé, voir BAL-09 dans le [TODO](../TODO.md).

## Limites

- Aucune vraie partie jouée avec ces cartes.
- Les 12 piliers n’ont pas encore d’illustration.

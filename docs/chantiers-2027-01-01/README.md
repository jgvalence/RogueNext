# Reliques, déblocages, Censeur, enchaînements et animations · 1er janvier 2027

Règles `2027-01-01.1`, non modifiées : tout ce qui suit est mesuré, rien n’est réglé. Deux pilotes : « tour entier » planifie son tour, « une carte à la fois » non. Les images ont leur [page à part](../character-art-2027-01-01/README.md).

## Écart entre héros face au Censeur (NAR-03d)

131 decks gagnants (72 en D4, 59 en D5) rejouent le dernier combat deux fois, pilote « tour entier ». Victoires en D4 et D5 réunies ; marge : environ 10 points par héros.

| Copies du Censeur                              | Scribe | Bibliothécaire | Griot | Fou  | Tous |
| ---------------------------------------------- | ------ | -------------- | ----- | ---- | ---- |
| **Actuelles**                                  | 14 %   | 44 %           | 43 %  | 16 % | 30 % |
| Encre à 2 au lieu de 3, Épuisement à 0,5       | 14 %   | 44 %           | 46 %  | 18 % | 32 % |
| Les mêmes, plus Force, Poison et Pioche revues | 14 %   | 41 %           | 42 %  | 22 % | 30 % |
| Aucune copie                                   | 31 %   | 57 %           | 78 %  | 33 % | 52 % |

- **Les copies ne créent pas l’écart.** Sans elles, il passe de 29 à 47 points : elles gênent surtout le Griot.
- La cause est la durée. En D4, un deck du Scribe fait 75 dégâts par tour et perd 15 PV ; celui du Griot en fait 100 et en perd 12. Contre un boss de 743 PV, un quart de dégâts en moins suffit.
- Dans les parties entières de D4 et D5, l’écart est bien plus petit : 41 % de victoires pour le Scribe, 47 % pour le Griot, 43 % pour le Bibliothécaire, 30 % pour le Fou (80 parties chacun, marge de 11 points).

Possibilité, non codée : le Censeur ne recopie pas le Scribe, dont il connaît déjà l’écriture. Le Scribe passerait de 14 à 31 %, les autres ne bougeraient pas. Le Fou resterait le dernier.

## Ordre des actions (BAL-04b)

Même état, même hasard, deux débuts de tour : attaquer tout de suite, ou employer un pouvoir d’Encre puis attaquer. Decks gagnants du Bibliothécaire en D4 et D5, 190 situations, marge entre parenthèses.

| Enchaînement                 | Dégâts du tour, groupe | Dégâts du tour, boss | PV perdus au tour suivant |
| ---------------------------- | ---------------------- | -------------------- | ------------------------- |
| Vision → Histoire Orale      | 77 → **91** (±6)       | 40 → 41 (±4)         | +0,8 (±1,3)               |
| Index → Archives d’Apollon   | 59 → 63 (±5)           | 65 → 68 (±5)         | −0,5 (±1,3)               |
| Index → Page du Nécronomicon | 71 → 75 (±4)           | 51 → 50 (±10)        | +0,8 (±1,9)               |

- Préparer coûte environ 1 Encre et laisse une à deux cartes de plus en main. L’Armure ne change pas.
- Le seul vrai gain : Vision avant Histoire Orale contre un groupe, et un combat plus court de 0,3 tour.
- La Page du Nécronomicon est jouable dans 98 % des cas après Index, contre 69 % sans : c’est le rôle de son coût réduit.
- Avec le défi du boss (52 situations de plus) : défi réussi 35 → 42 % et victoires 81 → 81 %, dans la marge.

**Rien à régler** : aucun ordre n’écrase l’autre, et attaquer tout de suite n’est pas une erreur.

## Rythme des déblocages (META-04)

24 comptes neufs, 20 parties chacun, les héros à tour de rôle, chacun à la plus haute difficulté qu’il a ouverte. Moyennes : « une carte à la fois » / « tour entier ».

| Après      | Histoires   | Cartes    | Reliques  | Héros | Options de départ |
| ---------- | ----------- | --------- | --------- | ----- | ----------------- |
| 0 partie   | 0           | 90        | 79        | 2     | 8                 |
| 3 parties  | 0,4 / 1,0   | 110 / 113 | 84 / 87   | 3     | 23 / 24           |
| 6 parties  | 2,8 / 5,0   | 124 / 129 | 101 / 106 | 4     | 33 / 34           |
| 10 parties | 7,4 / 9,8   | 148 / 153 | 118 / 124 | 4     | 39 / 40           |
| 20 parties | 18,1 / 21,5 | 184 / 190 | 153 / 162 | 4     | 45 / 46           |

- **Une partie apporte presque toujours du neuf** : 5 parties sur 480 n’ont rien ouvert.
- Le rythme baisse sans s’arrêter : 7 cartes par partie au début, 4 entre la 11e et la 20e. Après la 10e, aucun nouveau héros et moins d’une option par partie.
- **La première histoire, donc le premier bonus permanent, arrive à la partie 3 ou 4** (de 2 à 6). Une première partie donne 5 à 14 ressources, réparties entre deux ou trois mondes ; une histoire en demande au moins 11 du même monde.
- Après 20 parties, 84 à 100 ressources dorment, une dizaine par monde : jamais assez pour l’histoire suivante du même monde.
- Pouvoir 2 : ouvert sur 6 comptes sur 24, entre les parties 15 et 20. Pouvoir 3 : sur aucun. Le robot achète la première histoire abordable et ne vise pas l’Égypte.

Possibilité, non codée : une première histoire moins chère, pour que la première ou la deuxième partie en ouvre une.

## Animations (VIS-03)

Un combat préparé, enregistré quatre fois : vitesse normale, vitesse 2, mouvement réduit, téléphone. Il contient une double frappe, de l’Armure percée, des Épines, du Poison, du Saignement, un soin, une attaque de zone, de l’Encre et un tour ennemi.

- Les 21 effets sortent dans le **même ordre** les quatre fois, et l’état final est **identique**.
- Aucun texte ne se chevauche ni ne sort de l’écran, aucun effet ne reste affiché, aucune erreur.
- Deux sons identiques à moins de 45 millisecondes d’écart n’en font qu’un : rien ne sature en vitesse 2.
- **Corrigé, son après une interruption.** Sur iPhone, un appel met le son dans un état « interrompu » que le jeu ne relançait pas : les bruitages pouvaient rester muets, et la musique arrêtée jusqu’à la salle suivante. Les deux repartent au retour sur la page. Testé par le code, pas sur un vrai iPhone.
- Son coupé : aucun bruitage n’est même préparé (test existant).
- Reste au joueur : écouter le volume et la gêne.

## Anciens composants (TECH-02)

- Boutons d’erreur, « Compris » dans les règles du boss et liste des boss passés aux composants communs. Trois composants inutilisés supprimés.
- La croix du message d’installation sur iPhone fait maintenant 44 pixels.
- `npm run antd:first:check` est à jour : 22 éléments natifs, gardés exprès (cadres du champ de bataille, choix de cartes, liens, sommaire de la Bibliothèque, boutons de fin de partie, tableaux d’administration).

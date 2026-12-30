# Ennemis : attaques propres, groupes qui s'entraident, neuf nouveaux venus

30 décembre 2026 · Règles `2026-12-30.2`, puis `2026-12-30.3` pour les étapes 5 à 8 et `2026-12-30.4` pour l'étape 9

Un plan par étapes, un commit chacune :

1. **Attaques propres**, et des boss plus sérieux aux deux premiers étages.
2. **Groupes** : neuf combinaisons d'ennemis qui s'entraident, à partir de la D2.
3. **Progression de D3 à D5** : publiée avant, avec les histoires (règles `2026-12-30.1`), puis une D3 plus dure dans ce lot.
4. **Quatre nouveaux ennemis** à partir de la D3.
5. **Cinq autres**, un par monde restant.
6. **Cartes et reliques de Bestiaire** des neuf nouveaux ennemis.
7. **D4** : une attaque de plus pour dix élites.
8. **D5** : les boss passent en phase 2 plus tôt.
9. **Armure** : celle des ennemis suit la hausse de leurs PV.

Les chiffres viennent d'un pilote automatique qui prépare son tour entier. Ils comparent deux versions du jeu ; ils ne prévoient pas le taux de victoire d'une personne.

## Étape 1 · Ce qui change

| Avant                                                                                              | Maintenant                                                     |
| -------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| Les 18 boss partagent « Balayage de domination » et « Représailles alliées »                       | Deux attaques propres à chacun                                 |
| 9 élites sur 19 partagent « Formation de prédateurs »                                              | Une attaque propre à chacune                                   |
| Des ennemis ordinaires partagent aussi leurs attaques                                              | 12 d'entre eux ont la leur                                     |
| Neuf boss ont deux reliques, mais la première de la liste sort presque toujours                    | Tirage au sort entre celles que le joueur peut encore recevoir |
| Le boss de l'étage précédent ne revient pas, mais celui du premier étage peut revenir au troisième | Aucun boss rencontré ne revient                                |
| « Festin ancestral » de Dagda annonce un soin qui n'arrive jamais                                  | Le soin fonctionne                                             |
| « Alliés +6 Armure » sur un ennemi se lit comme « vos alliés »                                     | « Groupe +6 Armure »                                           |

## Règles à respecter dans le code

- Les attaques propres sont dans `src/game/data/signature-attacks.ts`. Chacune prend **la même place dans la liste** que l'ancienne : un combat sauvegardé en plein tour garde une intention valable.
- Une attaque propre répond aux alliés du joueur comme celle qu'elle remplace (`getReplacedAttack`, dans `counterplay.ts`).
- Le générateur de groupes choisit ses ennemis selon leurs capacités gênantes. Il ignore les attaques propres (`isOwnAttack`, dans `run.ts`), sinon ajouter un effet à une attaque changerait la composition des combats.
- Le Poison n'a pas de durée. La Faiblesse et la Vulnérabilité durent 2 tours, le Saignement 3.
- Les boss rencontrés sont dans `metBossIds` (`RunState`), du plus ancien au plus récent. Le champ est facultatif : une partie commencée avant retient les boss à partir de l'étage qu'elle quitte.
- Quand tous les boss d'un monde ont été rencontrés, en mode infini, seul le dernier est écarté. La Ruée vers les boss garde ses répétitions : il n'y a que deux boss par monde.

## Un monde peut-il revenir ?

Deux étages de suite se passent toujours dans deux mondes différents. Le monde du premier étage peut revenir au troisième : 33 parties simulées sur 272 (12 %). Avant la nouvelle règle, 12 de ces 272 parties affrontaient deux fois le même boss.

## Victoires avec les nouvelles attaques

160 parties par case, mêmes départs dans les deux versions. Chaque compte joue ses propres étages.

| Attaques  | D1  | D2  | D3  | D4  | D5  | Ensemble |
| --------- | :-: | :-: | :-: | :-: | :-: | :------: |
| Partagées | 76  | 74  | 63  | 44  | 39  |    59    |
| Propres   | 76  | 74  | 69  | 49  | 41  |    62    |

- Écart total : +2,5 points, marge de 2,7. Les PV perdus par combat sont les mêmes à 0,5 près.
- Par héros, de D1 à D5 : Scribe 50 → 50, Bibliothécaire 58 → 66, Griot 68 → 68, Fou 60 → 62. La Bibliothécaire est à surveiller.

## Des boss plus forts, une fin moins rude

Avant ce lot, les boss des étages 1 et 2 coûtaient 14 à 22 % des PV, contre 25 à 57 % à l'étage 3. En D4, les combats ordinaires de l'étage 3 causaient plus de la moitié des défaites (142 sur 264).

| Réglage (`tuningByDifficulty`, dans `floor-format.ts`) | À partir de | Changement                |
| ------------------------------------------------------ | :---------: | ------------------------- |
| Boss des étages 1 et 2                                 |     D1      | PV +10 %, dégâts +15 %    |
| Ennemis ordinaires de l'étage 3                        |     D3      | dégâts −10 %              |
| Koschei                                                |     D0      | n'appelle plus son Héraut |

- La D0 ne change pas, sauf pour Koschei.
- À l'étage 3, un ennemi ordinaire de D3 frappe donc un peu moins fort qu'en D2. Le combat entier coûte autant dans les deux difficultés : 12 % des PV.
- Koschei, sur 159 combats à l'étage 1 en D2 : 49 PV perdus et 31 % de défaites avec le Héraut, 38 et 17 % avec un Loup d'hiver, 30 et 8 % sans renfort (**retenu**).
- Un réglage plus fort (PV +20 %, dégâts +30 %) a été écarté : D2 de 74 à 62 %, D4 de 49 à 34 %.

## Étape 2 · Neuf groupes qui s'entraident

À partir de la D2. En D0 et D1, rien ne change. Code : `src/game/engine/pack-synergies.ts`.

| Monde        | Groupe                              | Ce que l'un apporte aux autres                                                      |
| ------------ | ----------------------------------- | ----------------------------------------------------------------------------------- |
| Bibliothèque | Golem de papier, 2 Esprits de plume | Le Bouclier de papier donne aussi 9 Armure aux autres                               |
| Vikings      | Chaman, Berserker, Einherjar        | Le Chant de glace donne aussi 2 Force aux autres                                    |
| Grèce        | Gorgone, Cyclope                    | Le Cyclope frappe 4 plus fort tant que vous êtes Vulnérable                         |
| Égypte       | Prêtre du tombeau, 2 Oushebtis      | Tant que le Prêtre vit, chaque Oushebti se relève une fois, à la moitié de ses PV   |
| Abysses      | Scribe cultiste, Vrille du vide     | À sa troisième action, le Scribe appelle un Profond                                 |
| Aztèques     | Prêtre d'obsidienne, 2 Cultistes    | Sous la moitié de ses PV, il sacrifie un Cultiste, récupère ses PV et gagne 2 Force |
| Celtes       | Apprenti druide, 2 Limiers          | Le Rempart de ronces donne aussi 2 Épines aux autres                                |
| Steppes      | 3 Loups d'hiver                     | Chaque coup fait 2 dégâts de plus par autre loup vivant                             |
| Savanes      | Oracle serpent, 2 Hyènes            | Les Hyènes frappent 2 plus fort tant que vous êtes empoisonné                       |

- L'effet marche dès que l'ennemi est là, même si son groupe n'est pas au complet.
- Quand le groupe entier tient dans le budget d'une salle, il est tiré 40 % du temps (`PACK_CHANCE`). Il n'est ensuite plus modifié.
- Une étiquette sur l'ennemi donne la règle, et l'annonce de son attaque dit ce que gagnent « les autres ». La prévision de dégâts en tient compte : elle joue le vrai tour des ennemis.
- Le sacrifice du Prêtre d'obsidienne est annoncé le tour même, avec les PV qu'il récupérera vraiment. Il change si vous blessez le Prêtre ou le Cultiste avant.

### Mesures

160 parties par case, règles de l'étape 1 à gauche de la flèche. Les étages tirés ne sont plus les mêmes d'une version à l'autre : une case seule bouge de 8 à 10 points par hasard, seul l'ensemble se compare.

|                             |   D2    |   D3    |   D4    |   D5    |    Ensemble     |
| --------------------------- | :-----: | :-----: | :-----: | :-----: | :-------------: |
| Sans, puis avec les groupes | 71 → 63 | 70 → 59 | 45 → 54 | 34 → 38 | −1 (marge de 5) |

Combats ordinaires des étages 2 et 3, de D2 à D5 :

| Groupe complet                 | Combats | PV perdus | Tours | Défaites |
| ------------------------------ | :-----: | :-------: | :---: | :------: |
| Gorgone, Cyclope               |   297   |   15 %    |  2,5  |  9,4 %   |
| Loups d'hiver                  |   152   |   15 %    |  2,6  |  5,9 %   |
| Oracle, Hyènes                 |   167   |   14 %    |  2,5  |  9,0 %   |
| Prêtre du tombeau, Oushebtis   |   176   |   11 %    |  3,0  |  5,7 %   |
| Scribe cultiste, Vrille        |   281   |   11 %    |  2,6  |  4,3 %   |
| Prêtre d'obsidienne, Cultistes |   164   |   10 %    |  2,6  |  8,5 %   |
| _Aucun groupe complet_         |  3 312  |   10 %    |  2,5  |  4,3 %   |
| Chaman, Berserker, Einherjar   |   212   |   10 %    |  2,5  |  2,4 %   |
| Druide, Limiers                |   116   |    9 %    |  2,5  |  4,3 %   |
| Golem, Esprits de plume        |   104   |    7 %    |  2,8  |  1,9 %   |

Gorgone et Cyclope étaient déjà le duo le plus dur avant leur synergie.

## Étape 3 · Une D3 entre la D2 et la D4

Avec les étapes 1, 2 et 4, la D3 n'était pas plus dure que la D2 (69 % de victoires contre 66 %), et la marche vers la D4 était haute : 23 % de PV et 21 % de dégâts en plus pour le boss de l'étage 3. Les réglages de D3 se placent maintenant à mi-chemin de ceux de D4 (`tuningByDifficulty[3]`).

| Ennemis de D3, étages 1, 2 et 3 |            PV avant → après             |          Dégâts avant → après           |
| ------------------------------- | :-------------------------------------: | :-------------------------------------: |
| Ordinaires                      | 1,25 / 1,02 / 1,02 → 1,25 / 1,05 / 1,06 | 1,03 / 1,03 / 0,93 → 1,05 / 1,05 / 0,95 |
| Élites                          | 1,02 / 1,02 / 1,05 → 1,07 / 1,06 / 1,08 | 1,02 / 1,05 / 1,07 → 1,04 / 1,07 / 1,08 |
| Boss                            | 1,13 / 1,13 / 1,03 → 1,17 / 1,17 / 1,14 | 1,25 / 1,18 / 1,03 → 1,26 / 1,21 / 1,13 |

480 parties par version en D3 :

|                   | Scribe  | Bibliothécaire |  Griot  |   Fou   |       Ensemble       | PV perdus contre le dernier boss |
| ----------------- | :-----: | :------------: | :-----: | :-----: | :------------------: | :------------------------------: |
| Avant, puis après | 60 → 44 |    68 → 59     | 78 → 76 | 68 → 61 | 69 → 60 (marge de 5) |             24 → 32              |

La courbe complète devient 73, 66, 60, 53 et 44 % de D1 à D5. Le Scribe paie le plus : à surveiller avant tout autre changement.

## Étape 4 · Quatre nouveaux ennemis

À partir de la D3, avec un poids de tirage divisé par deux pour ne pas envahir leur monde. Code : `src/game/data/late-enemies.ts` et `src/game/engine/late-enemies.ts`.

| Ennemi                      | PV de base | Règle                                                                                                             |
| --------------------------- | :--------: | ----------------------------------------------------------------------------------------------------------------- |
| Embaumeur (Égypte)          |     26     | « Embaumement » retire le Poison de l'ennemi le plus empoisonné et lui donne autant d'Armure, 12 au plus          |
| Matriochka de fer (Steppes) |     28     | Quand elle tombe, elle libère deux petites matriochkas (un tiers de ses PV), une seule s'il ne reste qu'une place |
| Changelin (Celtes)          |     24     | Son attaque copie le genre de votre dernière carte et change pendant votre tour                                   |
| Relieur (Bibliothèque)      |     30     | Il gagne 3 Armure par Encre dépensée, 9 au plus par tour                                                          |

- La Matriochka brisée quitte le combat. Sa première poupée la représente dans le compte du Bestiaire (`getDefeatedEnemyId`).
- Leur fiche dit qu'ils se montrent à partir de la difficulté 3. Leurs cartes et reliques sont à l'étape 6.
- Dix illustrations avec l'étape 5, méthode et consignes dans [enemy-art-2026-10-10](../enemy-art-2026-10-10/embalmer.json).

### Mesures

480 parties par version, de D3 à D5 : 50 % de victoires sans eux, 53 % avec (marge de 5). Combats ordinaires des étages 2 et 3 :

| Ennemi rencontré   | Combats | PV perdus | Tours | Défaites |
| ------------------ | :-----: | :-------: | :---: | :------: |
| Relieur            |   68    |   14 %    |  2,9  |  5,9 %   |
| Changelin          |   57    |   12 %    |  2,5  |  5,3 %   |
| Matriochka de fer  |   159   |   11 %    |  3,0  |  5,7 %   |
| _Aucun des quatre_ |  1 782  |   10 %    |  2,5  |  4,7 %   |
| Embaumeur          |   74    |    9 %    |  2,6  |  4,1 %   |

## Étape 5 · Cinq autres ennemis

Un par monde restant, à partir de la D3, même poids de tirage et mêmes fichiers que les quatre premiers.

| Ennemi                  | PV de base | Règle                                                                                                               |
| ----------------------- | :--------: | ------------------------------------------------------------------------------------------------------------------- |
| Valravn (Vikings)       |     24     | Quand un autre ennemi tombe, il récupère des PV et gagne 2 Force                                                    |
| Fille d'Arachné (Grèce) |     26     | À partir de votre 3e carte du tour, chaque carte lui donne 3 Armure, 9 au plus par tour                             |
| Chuchoteur des abysses  |     26     | Chaque carte gardée en main à la fin du tour ajoute 2 dégâts à son coup, 6 au plus                                  |
| Porte-soleil (Aztèques) |     32     | Il gagne 2 Force à son tour, sauf si vous lui avez retiré assez de PV depuis le précédent ; l'étiquette dit combien |
| Kishi (Savanes)         |     26     | Son coup fait 5 dégâts de plus quand vous n'avez pas d'Armure                                                       |

Deux défauts du tirage, trouvés en mesurant et corrigés dans `run.ts` :

- Le générateur prenait un nouvel ennemi pour un choix « peu gênant » et le rappelait sans cesse. Il ne compte plus comme tel.
- Le même nouvel ennemi pouvait venir deux fois dans un combat, qui coûtait alors 22 à 24 % des PV au lieu de 10 à 14 %. Ce n'est plus possible.

Chacun apparaît maintenant dans 22 à 32 % des combats ordinaires de son monde, le Relieur dans la moitié. La Matriochka de fer passe de 54 à 29 %.

### Mesures

480 parties en D3 : 60 % de victoires avant, 61 % après (marge de 5). Combats ordinaires des étages 2 et 3 :

| Ennemi                 | Combats | PV perdus | Le reste de son monde |
| ---------------------- | :-----: | :-------: | :-------------------: |
| Chuchoteur des abysses |   83    |   18 %    |         10 %          |
| Fille d'Arachné        |   83    |   17 %    |         12 %          |
| Porte-soleil           |   50    |   13 %    |         14 %          |
| Kishi                  |   80    |   11 %    |         11 %          |
| Valravn                |   79    |    8 %    |         10 %          |

En D4 et D5, 320 parties : 48 % de victoires avant les cinq ennemis, 43 % après (marge de 7).

La première version de la Fille d'Arachné (4 Armure par carte, 12 au plus) causait trois fois plus de défaites que le reste de la Grèce : elle a été réduite. Avec Gorgone et Cyclope, elle reste le trio le plus dur, 25 % des PV sur 27 combats.

## Étape 6 · Récompenses de Bestiaire des neuf ennemis

Chacune se débloque après cinq victoires sur l'ennemi. Quatre cartes, une par héros, et cinq reliques.

| Ennemi                 | Récompense                       | Effet                                                                                         |
| ---------------------- | -------------------------------- | --------------------------------------------------------------------------------------------- |
| Fille d'Arachné        | Carte du Scribe                  | 3 Armure par carte jouée ce tour, celle-ci comprise                                           |
| Chuchoteur des abysses | Carte de la Bibliothécaire       | 4 dégâts, plus 2 par autre carte en main                                                      |
| Valravn                | Carte du Griot                   | 10 dégâts, 2 Saignement, et 2 Force si un ennemi est tombé ce tour                            |
| Kishi                  | Carte du Fou                     | 13 dégâts sans Armure ; avec de l'Armure, 9 Armure                                            |
| Matriochka de fer      | Relique, Poupée gigogne          | Les deux premières fois qu'un coup brise toute votre Armure : 8, puis 4 Armure                |
| Changelin              | Relique, Visage d'emprunt        | Une carte d'un autre genre que la précédente : 2 Armure, trois fois par tour                  |
| Relieur                | Relique, Couverture cousue       | 2 Armure par Encre dépensée, 6 au plus par tour                                               |
| Embaumeur              | Relique, Bandelettes d'embaumeur | En fin de tour, 1 Armure pour 2 Poison sur l'ennemi le plus empoisonné, 6 au plus             |
| Porte-soleil           | Relique, Disque du zénith        | Dès le tour 2, 2 Force au début du tour si vous n'avez pas perdu de PV depuis le tour d'avant |

Code : `BESTIARY_NORMAL_CARD_OVERRIDES` dans `cards.ts`, `src/game/engine/late-relics.ts`, déblocages dans `relic-unlocks.ts`. `ENEMY_MASTERY_RELIC_UNLOCKS`, dans `enemy-mastery.ts`, n'est lu nulle part : ne pas s'y fier.

### Mesures

480 parties en D3, mêmes départs, comptes identiques sauf les neuf récompenses débloquées : 61 → 62 % de victoires (marge de 5). Scribe 44 → 45, Bibliothécaire 58 → 61, Griot 78 → 74, Fou 64 → 68. Le pilote choisit rarement les cartes de Bestiaire, anciennes ou nouvelles : cette série dit seulement que les débloquer ne rend pas le jeu plus facile.

Pour juger chaque récompense, elle est donnée dès le départ (deux exemplaires pour une carte), en D3, mêmes départs avec et sans. Marge de 9 à 12 points.

| Récompense                             | Parties | Victoires, sans puis avec | PV perdus par combat |
| -------------------------------------- | :-----: | :-----------------------: | :------------------: |
| Couverture cousue                      |   160   |          62 → 81          |      15 → 11 %       |
| Visage d'emprunt                       |   160   |          62 → 76          |      15 → 12 %       |
| Bandelettes (Griot)                    |   80    |          79 → 90          |       13 → 8 %       |
| Poupée gigogne                         |   160   |          62 → 69          |      15 → 14 %       |
| Disque du zénith                       |   320   |          61 → 67          |      15 → 15 %       |
| _Repère : Étendard de Soundiata_       |   160   |          62 → 79          |      15 → 11 %       |
| _Repère : Pignon de l'Automate_        |   160   |          62 → 74          |      15 → 11 %       |
| _Repère : Parchemin du chêne_          |   160   |          62 → 72          |      15 → 12 %       |
| Carte du Chuchoteur                    |   120   |          58 → 65          |      16 → 15 %       |
| Carte de la Fille d'Arachné            |   120   |          44 → 49          |      18 → 16 %       |
| Carte du Kishi                         |   120   |          64 → 58          |      16 → 16 %       |
| Carte du Valravn                       |   120   |          78 → 68          |      13 → 14 %       |
| _Repère : dossier de l'Oracle serpent_ |   120   |          78 → 69          |      13 → 14 %       |

Une relique donnée au départ vaut donc 10 à 17 points, les nouvelles 6 à 19 : elles sont dans la même gamme. La carte du Valravn faisait d'abord 6 dégâts et 1 Saignement (78 → 64 %) : elle a été renforcée. Avec 3 Force au lieu de 2, le Disque du zénith ne fait pas mieux (61 → 67 %) : il reste à 2.

## Étape 7 · Une attaque de plus pour dix élites, en D4 et D5

`EXTRA_ELITE_ATTACKS`, dans `signature-attacks.ts`. L'attaque est la dernière de la liste et porte `minDifficulty` : les combats sauvegardés et les difficultés plus basses ne changent pas.

| Élite                        | Attaque            | Effet                                                        | Plus fréquente si             |
| ---------------------------- | ------------------ | ------------------------------------------------------------ | ----------------------------- |
| Colosse du tome              | Avalanche de pages | 3 × 6 dégâts                                                 | il a moins de 50 % de PV      |
| Wyrm venimeux                | Étreinte venimeuse | 10 dégâts, 4 Poison, une carte de moins au tour suivant      | vous êtes empoisonné          |
| Rejeton de Jormungandr       | Marée du monde     | 12 dégâts, 6 Poison                                          |                               |
| Rejeton de Lerne             | Tête qui repousse  | 11 dégâts, récupère 10 PV                                    | il a moins de 50 % de PV      |
| Élu de Sekhmet               | Soif de la lionne  | 2 × 8 dégâts, 2 Saignement                                   | vous avez moins de 50 % de PV |
| Chirurgien Mi-Go             | Greffe             | 12 dégâts, une carte gelée, un Présage voilé dans votre deck |                               |
| Exécuteur de Huitzilopochtli | Cœur du soleil     | 12 dégâts, gagne 2 Force                                     |                               |
| Limier de la Chasse sauvage  | Hallali            | 3 × 6 dégâts                                                 | vous êtes Vulnérable          |
| Titan domovoi                | Maison qui gronde  | 12 dégâts, 10 Armure, une carte plus chère                   |                               |
| Messager d'Oya               | Œil du cyclone     | 4 × 4 dégâts, une carte de moins au tour suivant             | vous avez plus de 12 Armure   |

### Mesures

320 parties par case, mêmes départs, sans puis avec ces attaques : D4 48 → 48 %, D5 36 → 33 % (marges de 4 et 5). Un combat d'élite coûte 13 → 14 % des PV en D4 et 15 → 17 % en D5.

## Étape 8 · En D5, la phase 2 des boss commence plus tôt

Un boss passe en phase 2 à la moitié de ses PV. En D5, il y passe **aux deux tiers** (`getPhaseTwoHp`, dans `src/game/engine/boss-mechanics/phase-two.ts`). Le combat ne change que dans sa seconde partie, plus longue : aucun chiffre du boss n'est touché. Le panneau du boss dit à combien de PV elle commence, dans toutes les difficultés.

### Mesures

320 parties en D5, avec les attaques des élites dans les deux cas : 33 → 33 % de victoires (marge de 5). Un boss coûte 33 → 35 % des PV, avec autant de tours. La règle change le rythme du combat, pas la difficulté.

## Étape 9 · L'Armure des ennemis suit leurs PV

Les PV d'un ennemi montent avec l'étage et la difficulté, mais l'Armure que lui donnent ses actions gardait son chiffre de base : au dernier étage de la D5, un Golem de papier a 1,84 fois ses PV et gagnait toujours 8 Armure. Elle suit maintenant **la moitié de la hausse des PV**, dans toutes les difficultés (`strengthenAbilityBlock`, dans `src/game/engine/enemy-block.ts`).

| Armure gagnée à l'étage 3 | De base | D1  | D3  | D5  |
| ------------------------- | :-----: | :-: | :-: | :-: |
| Golem de papier           |    8    |  9  | 11  | 11  |
| Colosse du tome           |   14    | 17  | 19  | 20  |
| Avatar de Râ              |   18    | 22  | 25  | 26  |

- `readAbility`, dans `intent-rewrite.ts`, est la seule porte : l'intention affichée, la prévision et l'action jouée lisent le même chiffre.
- Un ennemi qui a moins de PV que sa base garde l'Armure écrite.
- L'Armure donnée par une règle propre (groupes, Relieur, Fille d'Arachné, Embaumeur, phases de boss) ne bouge pas : son étiquette dit le chiffre.

### Mesures

320 parties par version et par difficulté, mêmes départs :

|                                 |   D1    |   D2    |   D3    |   D4    |   D5    |
| ------------------------------- | :-----: | :-----: | :-----: | :-----: | :-----: |
| Victoires, sans puis avec (%)   | 75 → 77 | 66 → 64 | 57 → 61 | 48 → 49 | 33 → 31 |
| Marge                           |    2    |    4    |    4    |    5    |    4    |
| PV perdus contre un boss (%)    | 26 → 26 | 29 → 30 | 31 → 30 | 31 → 30 | 35 → 36 |
| PV perdus, combat ordinaire (%) |  6 → 6  |  8 → 8  |  9 → 9  | 10 → 10 | 12 → 12 |

La règle est là pour la cohérence, pas pour la difficulté : aucun écart ne sort nettement du hasard.

## Un défaut ancien corrigé

« Riposte du cobra » (Gardien de Wadjet) et « Choc épineux » (Bête de ronces) donnaient leurs 2 Épines à votre héros au lieu de l'ennemi. Un effet d'ennemi qui vise le camp du héros mais donne un bonus revient maintenant à l'ennemi (`strikesHeroSide`, dans `effects.ts`). Ces deux ennemis sont un peu plus durs, dans toutes les difficultés.

## Piège des mesures

Une première série donnait +10 points en D2. Deux causes, corrigées : les nouvelles attaques changeaient la composition des groupes, et les huit comptes simulés jouaient les vingt mêmes parties, donc un seul départ chanceux comptait huit fois. Les séries suivantes donnent des départs différents à chaque compte.

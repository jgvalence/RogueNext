# Ennemis : des attaques à eux, et des boss plus sérieux

30 décembre 2026 · Règles `2026-12-30.2`

Première étape d'un plan sur les ennemis, mené une étape à la fois. Elle retire les attaques que presque tous partageaient. Les groupes d'ennemis qui s'entraident et les nouveaux ennemis viendront ensuite.

Les chiffres viennent d'un pilote automatique qui prépare son tour entier. Ils comparent deux versions du jeu ; ils ne prévoient pas le taux de victoire d'une personne.

## Ce qui change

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
- À l'étage 3, un ennemi ordinaire de D3 frappe maintenant 5 % moins fort qu'en D2. Le combat entier coûte autant dans les deux difficultés : 12 % des PV.
- Koschei, sur 159 combats à l'étage 1 en D2 : 49 PV perdus et 31 % de défaites avec le Héraut, 38 et 17 % avec un Loup d'hiver, 30 et 8 % sans renfort (**retenu**).
- Un réglage plus fort (PV +20 %, dégâts +30 %) a été écarté : D2 de 74 à 62 %, D4 de 49 à 34 %.

## Piège des mesures

Une première série donnait +10 points en D2. Deux causes, corrigées : les nouvelles attaques changeaient la composition des groupes, et les huit comptes simulés jouaient les vingt mêmes parties, donc un seul départ chanceux comptait huit fois. Les séries suivantes donnent des départs différents à chaque compte.

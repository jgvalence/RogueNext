# Le Censeur, boss final · 31 décembre 2026

Règles `2026-12-31.3`. Code : `src/game/data/censor.ts`, `src/game/engine/elite-rules/the-censor.ts` (règle du combat), `src/game/engine/censor-fight.ts` (porte, fins, souvenir), `src/game/engine/scribe-memory.ts` (effet des réponses au Scribe).

## Le combat

- **Phase 1** : il a lu le deck et recopie son point fort à chaque tour.
- **Phase 2**, aux deux tiers de ses PV : il recopie aussi ce que le joueur a le plus fait pendant le combat.
- **Phase 3**, au dernier tiers : il ne recopie plus rien. Chaque carte jouée disparaît pour ce combat et ajoute 1 dégât à chacun de ses coups.

| Point fort recopié | Ce qu’il en tire                                    | Tours où cela joue (sur 10) | Valeur moyenne |
| ------------------ | --------------------------------------------------- | --------------------------- | -------------- |
| Armure             | 35 % de l’Armure gagnée pendant le tour, en dégâts  | 9,2                         | +5,5           |
| Force              | 40 % de la Force, en dégâts                         | 9,1                         | +4,0           |
| Poison             | 30 % du Poison qu’il porte, en dégâts               | 9,2                         | +8,8           |
| Saignement         | 40 % du Saignement qu’il porte, en dégâts           | 8,7                         | +6,3           |
| Encre              | 3 dégâts par Encre dépensée                         | 4,6                         | +10,5          |
| Pioche             | 6 Armure par carte piochée pendant le tour          | 5,8                         | 13,9 Armure    |
| Épuisement         | 1 dégât par carte épuisée depuis le début du combat | 9,3                         | +2,8           |

Les dégâts s’ajoutent à chacun de ses coups.

## Le Mal Relié, en D5 seulement

Idée du joueur, le 31 décembre : quand il perd tous ses PV, il revient à la vie sous la forme d’un amalgame des boss battus pendant la partie. Code : `src/game/data/misbound.ts`, `src/game/engine/elite-rules/the-misbound.ts`.

- **Pourquoi** : « Un Archiviste ne jette rien. » Il a gardé les trois histoires que le joueur a refermées, et elles se cousent à lui.
- **PV** : une nouvelle barre, 35 % de la première. Ses altérations tombent avec l’ancienne.
- **Actions** : il attaque comme l’un des trois boss, dans l’ordre de l’expédition. Chaque boss apporte une attaque à lui, sous son nom. Au quatrième tour, les trois frappent ensemble, puis il recommence. Rien n’est tiré au hasard : l’annonce dit toujours la suite.
- **Le joueur y gagne** : il a cassé sa plume. Il ne recopie plus, n’efface plus, et les cartes effacées reviennent dans la défausse.
- **Il se relève toujours**, qu’il tombe sous un coup, le Poison ou les Épines.
- **À l’écran** : une page raconte la scène, trois visages sur son portrait montrent qui frappe, et l’épilogue rend les trois histoires à leurs livres. Avant la D5, l’épilogue montre un tiroir plein d’histoires barrées.

Mesures, 118 combats par ligne, avec les decks qui ont gagné la D5 :

| Réglage essayé                                      | Voient la nouvelle phase | Gagnent |
| --------------------------------------------------- | :----------------------: | :-----: |
| Trois phases à +10 %, puis 35 % des PV              |           43 %           |  23 %   |
| Trois phases à +10 %, puis 30 % des PV              |           43 %           |  25 %   |
| Trois phases à +10 %, dégâts de la nouvelle à −10 % |           43 %           |  24 %   |
| **Trois phases comme en D4, puis 35 % (retenu)**    |           64 %           |  36 %   |

Avec le réglage retenu : Scribe 3 / 20, Bibliothécaire 11 / 34, Fou 7 / 26, Griot 22 / 38. Un combat gagné dure 12 tours. Sans cette phase, le robot gagnait 46 % en D5.

## Quand il se bat, et quand l’histoire avance

Demande du joueur, le 31 décembre : l’histoire s’étale sur les difficultés, et la condition de la porte appartient à l’histoire, sans numéro de difficulté. Chaque difficulté de la D0 à la D4 garde donc une clé, trouvée à sa première victoire, avec n’importe quel héros (`library-keys.ts`). La porte a cinq serrures et montre un indice de plus avec chaque clé. La première ouverture a lieu après une victoire en D4 ; ensuite, elle s’ouvre après chaque victoire, même en D0. Deux rencontres du Scribe Effacé s’ajoutent avec chaque clé (`getScribeSceneKeys`). Les clés se comptent sur les victoires déjà enregistrées : un ancien compte les a aussi. Avant ce choix, la porte s’ouvrait dès la D1, et le joueur battait un inconnu.

Une rencontre par partie, deux au dernier étage, et une de plus quand l’histoire est en retard sur les clés. Quarante comptes simulés, routes au hasard, chaque partie menée jusqu’au bout :

| Parties jouées de la D0 à la D3 | Première partie en D4 | Scène 9 (médiane) | Scène 10 (médiane) |
| ------------------------------- | :-------------------: | :---------------: | :----------------: |
| 1, 1, 1, 1                      |           5           |         8         |         10         |
| 2, 2, 2, 2                      |           9           |        10         |         12         |
| 3, 3, 4, 4                      |          15           |        16         |         18         |

Sans la rencontre de la scène 9, la fin reste « Celui qui écrivait », qui renvoie le joueur vers le Scribe. La page « Scribe Effacé » de la Bibliothèque garde les rencontres, les réponses et leur effet.

## Mesures

La première rencontre avec lui a toujours lieu en D4. Sur les 119 decks de la D4 et de la D5 :

| Réponses données          | Ensemble | Scribe | Bibliothécaire |   Fou   |  Griot  |
| ------------------------- | :------: | :----: | :------------: | :-----: | :-----: |
| Aucun souvenir            |   40 %   | 2 / 24 |    15 / 33     | 8 / 29  | 23 / 33 |
| Aidé dans les dix scènes  |   50 %   | 6 / 24 |    19 / 33     | 13 / 29 | 22 / 33 |
| Servi dans les dix scènes |   29 %   | 1 / 24 |    12 / 33     | 4 / 29  | 18 / 33 |

Toutes difficultés confondues :

Le robot a gagné 440 parties de la D1 à la D5. Le combat est rejoué avec 299 de ces decks, répartis entre les difficultés et les héros.

| Difficulté | PV du Censeur | Victoires du robot        |
| ---------- | ------------- | ------------------------- |
| D1         | 624           | 37 %                      |
| D2         | 651           | 42 %                      |
| D3         | 744           | 32 %                      |
| D4         | 758           | 35 %                      |
| D5         | 869           | 46 % (avant le Mal Relié) |
| Ensemble   |               | 38 %                      |

Par héros : Scribe 17 %, Bibliothécaire 33 %, Fou 38 %, Griot 63 %. Sans aucune copie, le robot gagnait 72 fois sur 100.

### Ce que changent les réponses au Scribe

| Réponses données          | PV du Censeur | Victoires du robot |
| ------------------------- | ------------- | ------------------ |
| Aidé dans les dix scènes  | −20 %         | 52 %               |
| Aucun souvenir            | inchangés     | 38 %               |
| Servi dans les dix scènes | +20 %         | 25 %               |

### Ce que coûte l’aide pendant une partie

Parties entières en D1, quatre scènes déjà connues, 200 parties par ligne. Le robot vit donc surtout les scènes 5 et 6.

| Réponses         | Premiers prix | Prix retenus |
| ---------------- | ------------- | ------------ |
| Aide toujours    | 55 %          | 62 %         |
| Ne donne rien    | 69 %          | inchangé     |
| Se sert toujours | 72 %          | inchangé     |

Dans les scènes 5 et 9, l’aide mettait une malédiction dans le deck. Elle coûtait 9 à 13 points à elle seule et restait là face au Censeur, donc elle desservait le combat qu’elle devait faciliter. Les deux scènes coûtent maintenant 6 PV max. Pour les scènes 9 et 10 (huit scènes connues), aider donne 62 % contre 63 % sans rien donner. La réponse de la scène 9 décide de la fin : son prix peut toujours être payé. Une différence de 5 points ou moins entre deux lignes peut venir du hasard.

## Limites

- L’écart entre le Scribe et le Griot est trop grand, surtout en D4 et D5 (2 victoires sur 24 contre 23 sur 33). Il existe déjà dans les parties entières, et un combat long l’agrandit. À reprendre avec l’équilibre des héros (NAR-03d).
- Un robot plus faible, qui choisit ses cartes une par une, gagne 18 fois sur 100.
- Seuls 15 des 299 decks ont un allié : les alliés face au Censeur sont peu mesurés.
- Aucun joueur ne l’a encore affronté.

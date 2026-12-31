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

## Mesures

Le robot a gagné 440 parties de la D1 à la D5. Le combat est rejoué avec 299 de ces decks, répartis entre les difficultés et les héros.

| Difficulté | PV du Censeur | Victoires du robot |
| ---------- | ------------- | ------------------ |
| D1         | 624           | 37 %               |
| D2         | 651           | 42 %               |
| D3         | 744           | 32 %               |
| D4         | 758           | 35 %               |
| D5         | 869           | 46 %               |
| Ensemble   |               | 38 %               |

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

- L’écart entre le Scribe et le Griot est trop grand. Il existe déjà dans les parties entières, et un combat long l’agrandit. À reprendre avec l’équilibre des héros (NAR-03d).
- Un robot plus faible, qui choisit ses cartes une par une, gagne 18 fois sur 100.
- Seuls 15 des 299 decks ont un allié : les alliés face au Censeur sont peu mesurés.
- Aucun joueur ne l’a encore affronté.

# BAL-04a · BAL-04b · BAL-04c — Comprendre la finale (passe de nuit du 22/12/2026)

Pilote automatique uniquement. Bibliothécaire, D5, méta `max`, `--full-collection`, préfixe `bilan-1812`. Voie Pioche (`--build draw`), puis voie Archives (`--build archive`) pour BAL-04c. Aucune donnée de jeu modifiée. `scripts/simulation-combat-policy.ts` n’a pas été modifié.

**Statut global : fait.** L’outil de trace et de rejeu est prêt et validé. Une défaite complète est décrite et rejouée (BAL-04a, BAL-04b). Le 22/12 au matin, la série de confirmation a tourné sur 60 départs par voie (BAL-04c). **L’hypothèse du pilote est écartée** : mieux préparer ses attaques ne change le bilan que d’une finale par voie. Les vrais leviers sont la survie avant la finale, puis la riposte du boss, Koschei en tête.

## Outils ajoutés

- `scripts/trace-finale.ts` reprend fidèlement la boucle de partie de `simulate.ts` (instantané md5 `b6a79ad6…`, 21/12). Le générateur aléatoire est enveloppé pour compter ses tirages, sans changer la séquence. À l’entrée de la finale, l’outil enregistre le RunState et la position du générateur. Pour chaque tour, il trace :
  - main, Énergie, Encre, PV, Armure ;
  - menace visible et intention de chaque ennemi, d’après l’état observé ;
  - défi du boss ;
  - enchaînements préparation → attaque possibles, avec leur coût ;
  - actions jouées, avec le bonus effectif des attaques Pioche/Archives et un éventuel enchaînement manqué.

  L’outil rejoue ensuite la finale depuis son entrée avec quatre pilotes. Il compare aussi les tours 1 à 3 au même état, sur des copies indépendantes.
  - `base` : pilote actuel, inchangé.
  - `attack` : joue d’abord une attaque à bonus jouable, dans la meilleure forme, normale ou encrée.
  - `prep` : joue d’abord la préparation visible qui augmente le bonus d’une attaque en main, puis l’attaque. Les préparations comprennent une carte, Vision et Index.
  - `defi` : identique à `base`, sauf au tour 1 de la finale. Il refuse l’action qui ferait échouer le défi visible du boss. Il joue alors une carte conforme ou passe en gardant 1 Énergie.

  Les pilotes ne lisent que `getObservedCombat` : aucune information cachée. Les aperçus d’enchaînement ne dépendent que du nombre de cartes de la pioche, pas de leur identité.

- `scripts/analyze-finales.mjs` attribue des marqueurs et une cause principale à chaque finale. Il produit un tableau des gagnées sur atteintes par marqueur et par boss. Avec `CSV=…`, il exporte aussi un CSV.

**Fidélité vérifiée.** Pour les départs 0 à 33, le pilote `base` du script donne la même issue, le même étage de défaite, le même boss, les mêmes PV d’entrée et le même nombre de tours de finale que la série de référence de `simulate.ts`. Comparer `bal04-trace-draw-d5max-bilan1812-interrompu-v1.txt` et `bal04-ref-draw-d5max-bilan1812.json`. La série BAL-04c du matin confirme la fidélité sur les 60 départs. **Limite** : `simulate.ts` a reçu l’option `--biomes` de BAL-03a, et `game` est sa valeur par défaut depuis le 22/12. `trace-finale.ts` garde l’ancien tirage. Une série de `simulate.ts` n’est comparable à `trace-finale.ts` qu’avec `--biomes legacy`.

Commandes :

```bash
npx tsx --no-cache scripts/simulate.ts 60 5 null bibliothecaire max bilan-1812 --build draw --full-collection --json docs/passe-nuit-2026-12-22/bal04-ref-draw-d5max-bilan1812.json
npx tsx --no-cache scripts/trace-finale.ts 4 5 null bibliothecaire max bilan-1812 --build draw --full-collection --snapshots --json docs/passe-nuit-2026-12-22/bal04-trace-draw-d5max-bilan1812-0a3.json
npx tsx --no-cache scripts/trace-finale.ts --replay docs/passe-nuit-2026-12-22/bal04-trace-draw-d5max-bilan1812-0a3.json --run 0 --json docs/passe-nuit-2026-12-22/bal04-replay-draw-run0.json
CSV=docs/passe-nuit-2026-12-22/bal04-finales-draw-0a3.csv node scripts/analyze-finales.mjs docs/passe-nuit-2026-12-22/bal04-trace-draw-d5max-bilan1812-0a3.json
```

Options utiles : `--first N` démarre à l’indice N, ce qui permet de découper une série. `--snapshots` conserve le RunState d’entrée de finale, nécessaire pour `--replay`.

## Série de référence (simulate.ts, Pioche, 60 départs)

`bal04-ref-draw-d5max-bilan1812.{json,txt}` : **20 victoires sur 60**, contre 19 au bilan du 21/12, qui portait sur d’autres départs (voir BAL-04c). 32 finales atteintes, **20 gagnées, 12 perdues**. Les 28 autres défaites se répartissent ainsi :

- 21 en combat ordinaire : 10 à l’étage 2, 9 à l’étage 3 et 2 à l’étage 1 ;
- 5 contre une élite ;
- 2 contre le boss de l’étage 1.

Finales perdues, avec boss, PV d’entrée et tours :

| Boss         | PV d’entrée | Tours |
| ------------ | ----------: | ----: |
| Koschei      |     113/113 |     7 |
| Koschei      |       60/95 |     4 |
| Koschei      |      43/103 |     5 |
| Shub         |      52/119 |     3 |
| Shub         |     115/119 |     7 |
| Ra           |      65/111 |     7 |
| Ra           |     100/111 |    15 |
| Dagda        |      72/113 |     6 |
| Fenrir       |      96/110 |     8 |
| Osiris       |      64/109 |     7 |
| Tezcatlipoca |      88/101 |     6 |
| Cernunnos    |      74/115 |    14 |

Six finales perdues sur douze commencent avec 65 % des PV ou moins.

## BAL-04a · Défaite décrite — statut : fait, sur un cas

Départ `bilan-1812-0`. Bibliothécaire D5, méta max, collection complète, Pioche. Finale contre **Koschei l’Immortel** (`koschei_deathless`, 320 PV, coffre-os 14 PV), défi : réponse **ATTAQUE**. Entrée à **113/113 PV** et 4 Énergie au tour 1. Position du générateur : `rngCalls` dans le JSON.

- **Deck de 41 cartes** : 5 Frappes et 2 Défenses, 2 `obsidian_ward` (Malédiction d’Obsidienne) et 2 `oral_history` (Histoire Orale), 4 `temple_archive`, 3 `wild_gale`, 2 `ink_surge`, 2 `matryoshka_lore`, plus `catalogue+A`, `chuchotement+A`, `marque_page+A`, `valkyries_dive+A`, `book_of_the_dead`, etc.
- **Reliques** : `bibliothecaire_margin_tabs`, `scribe_last_word`, `slime_ink_vial`, `apep_shadow_scale`, `obsidian_mirror`, `viking_skald_ledger`, `harbinger_storm_bell`, `golem_pulp_core`, `celtic_grove_compass`.
- **Objets et allié** : objets `potion_strength`, `potion_ink` et `potion_focus` ; allié `copyist_mummy`.

| Tour | PV, Énergie, Encre           | Menace visible            | Main utile                                                             | Jeu du pilote                                                                                                                                                 | Boss                   |
| ---- | ---------------------------- | ------------------------- | ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- |
| 1    | 113, É4, Encre 4 (+ potions) | 50 (« Deathless Blow »)   | Malédiction d’Obsidienne (bonus 0/6), Archives du Temple, Vision dispo | Potions, **Malédiction sans bonus**, Reliure de fourrure, Thèse annotée. **Défi raté** : dernière carte Compétence, 0 Énergie, donc **+8 Force pour le boss** | −22 → garde de 22 à 25 |
| 2    | 103, É3, Encre 1             | 65 (Bone Chain, garde 25) | Histoire Orale (0/6), Archives du Temple, Catalogue                    | Plongeon des Valkyries, Taillade d’épines, Défense+. Garde cassée, **riposte nulle**. Histoire Orale reste en main.                                           | −26                    |
| 3    | 86, É3, Encre 1              | 0                         | aucune attaque à bonus                                                 | Frappe, Marque-page, Index                                                                                                                                    | −19                    |

**Premier enchaînement possible** : tour 1, **Archives du Temple → Malédiction d’Obsidienne**. L’archivage d’une carte active le bonus de +6. Le coût est de 3 Énergie au total, soit 1 + 2, sans Encre, et l’enchaînement est abordable. Vision → Malédiction coûtait 2 Encre pour +4 et restait aussi possible. Le pilote a joué l’attaque sans bonus. Au tour 4, il refait de même avec Histoire Orale : il choisit Afflux d’encre, à +2, au lieu de Archives du Temple, à +6. Les deux enchaînements étaient abordables. Il meurt au tour 7, alors que le boss a encore **80/320 PV**.

## BAL-04b · Ordre des actions au même état — statut : fait sur un cas, à étendre

Les comparaisons partent du même état, avec la même position du générateur. Fichiers : `bal04-comparaison-tours-run0.txt` et `bal04-replay-draw-run0.{txt,json}`.

| Tour 1, même état | Séquence (hors potions)                              | Dégâts boss | Armure au passage | Cartes en main | Défi                | PV après la riposte |
| ----------------- | ---------------------------------------------------- | ----------: | ----------------: | -------------: | ------------------- | ------------------: |
| base              | Malédiction[0/6] > Reliure > Thèse                   |          22 |                45 |              5 | **raté (+8 Force)** |                 103 |
| attack            | identique à base                                     |          22 |                45 |              5 | raté                |                 103 |
| prep              | Archives du Temple > **Malédiction[6/6]** > Taillade |      **52** |          17 (−28) |              6 | **évité**           |                  75 |
| defi              | Malédiction[0/6] > Reliure, garde 1 Énergie          |          22 |           36 (−9) |              5 | **évité**           |                  94 |

Au tour 2, sur l’état réellement atteint par `base`, `prep` joue Archives du Temple puis **Histoire Orale à 6/6**. Il inflige 32 dégâts contre 26 et sacrifie 12 Armure. Il finit avec 67 PV contre 86.

**Rejeu complet depuis l’entrée de la finale :**

| Pilote   | Résultat                                    | PV restants du boss |
| -------- | ------------------------------------------- | ------------------- |
| base     | défaite en 7 tours                          | 80/320              |
| attack   | défaite en 7 tours                          | 89/320              |
| **prep** | **victoire en 9 tours, avec 7 PV restants** | —                   |
| defi     | défaite en 7 tours                          | 96/320              |

`prep` joue les attaques à bonus plein six fois, contre aucune pour `base`.

**Coût de la préparation** : plus de dégâts au tour 1 donne une garde plus élevée au tour 2. La garde passe de 22 à 52 et les dégâts du tour 2 sont absorbés. `prep` subit aussi davantage de dégâts : il arrive au tour 4 avec 45 PV contre 87. Il gagne de justesse, avec 2 PV au tour 8. Ce n’est pas un gain gratuit.

Pour les autres finales perdues du lot 0 à 3, Koschei au départ 3, entré à 60/95, aucun pilote ne gagne.

## BAL-04c · Localiser la cause — statut : fait

### Série de confirmation (22/12 au matin)

60 départs par voie, en trois lots de 20, avec rejeu de chaque finale par les quatre pilotes. Fichiers `bal04c-trace-{draw,archive}-{0,20,40}.{json,log}`, synthèses `bal04c-analyse-{draw,archive}.txt`.

**Fidélité.** En Pioche, la série donne 20 victoires sur 60, 32 finales atteintes et 20 gagnées. C’est exactement la série de référence de `simulate.ts`. Dans les deux voies, le rejeu `base` retrouve l’issue réelle de chaque finale.

| Voie     | Victoires | Morts avant la finale | Finales gagnées | base |     attack |       prep |       defi |
| -------- | --------: | --------------------: | --------------: | ---: | ---------: | ---------: | ---------: |
| Pioche   |     20/60 |                    28 |    20/32 (62 %) |   20 | 19 (+2 −3) | 21 (+3 −2) | 19 (+1 −2) |
| Archives |     24/60 |                    31 |    24/29 (83 %) |   24 | 24 (+1 −1) | 25 (+2 −1) | 26 (+2 −0) |

Les colonnes de pilotes donnent les finales gagnées en rejeu. Entre parenthèses : finales retournées en victoire (+) ou en défaite (−) par rapport à `base`, au même état et à la même position du générateur.

**À ne pas comparer au bilan du 21/12.** Ces 60 départs sont `bilan-1812` 0 à 59. Les totaux « sur 60 » du [bilan](../bilan-2026-12-18/OFFENSIVE.md) viennent de trois préfixes de 20 départs. Seuls les départs 0 à 19 sont communs : les écarts de victoires entre les deux séries ne mesurent pas l’effet de BAL-00.

Cause principale des finales perdues, selon l’analyseur :

| Cause                                            | Pioche (12) | Archives (5) |
| ------------------------------------------------ | ----------: | -----------: |
| Riposte impossible à absorber                    |           4 |            2 |
| Coût d’installation                              |           3 |            1 |
| Préparation non reconnue (le rejeu `prep` gagne) |           2 |            2 |
| PV perdus avant la finale                        |           2 |            0 |
| Offre écartée par le pilote                      |           1 |            0 |

Finales par boss : **Koschei n’est battu qu’une fois sur 6** (1/4 en Pioche, 0/2 en Archives). En Pioche, Ra et Shub sont battus 2 fois sur 4.

**Conclusions :**

- **Hypothèse du pilote écartée.** `prep` ne gagne qu’une finale nette par voie : il en retourne 3 et en perd 2 en Pioche, 2 et 1 en Archives. Corriger `simulation-combat-policy.ts` en priorité ne changerait presque rien.
- **Survie avant la finale.** Environ la moitié des départs meurent avant la finale : 28 en Pioche, 31 en Archives. C’est le premier levier.
- **Riposte du boss.** C’est la cause la plus fréquente des finales perdues, et Koschei concentre les échecs.
- **Défi du tour 1.** En Archives, `defi` retourne 2 finales sans en perdre. Le signal est faible, deux cas seulement, mais c’est le seul pilote sans perte.
- **Écart entre voies.** Il se joue en finale : 62 % de finales gagnées en Pioche contre 83 % en Archives, pour un nombre de finales comparable. Aucun pilote ne le comble.

**Correction de l’outil.** Avant le 22/12 au matin, la section « Rejeu » de `analyze-finales.mjs` ne lisait que le premier fichier de chaque voie. Elle couvre maintenant tous les lots. Les deux synthèses ont été régénérées ; seule cette ligne a changé.

### Résultats préliminaires de la nuit

- **Lot 0–3, version finale de l’outil** (`bal04-analyse-draw-0a3.txt`, `bal04-finales-draw-0a3.csv`) : 3 finales, 1 gagnée.
  - Défaite 0 : « préparation non reconnue par le pilote », car le rejeu `prep` gagne.
  - Défaite 3 : « riposte impossible à absorber ». Entrée à 60/95, défi raté au tour 1, mort au tour 4 avec 208/320 PV restants au boss.
- **Lot 0–33, première version interrompue** (`bal04-trace-draw-d5max-bilan1812-interrompu-v1.txt`) : 17 finales, 11 gagnées. Dans cette version, `prep` et `attack` jouaient toujours l’attaque en version normale. `prep` ne retournait aucune défaite. Il faisait perdre 2 victoires, aux départs 14 (Koschei) et 31 (Anansi). `attack` en faisait perdre 3. Cette version sous-estime `prep` : le départ 0 ne basculait qu’après correction. Ces chiffres ne permettent donc pas de conclure.
- **Marqueur « enchaînement manqué »** : il apparaît dans les trois finales du lot 0–3, y compris la finale gagnée. Il est fréquent et ne suffit pas comme cause. L’analyseur ne retient « préparation non reconnue » que si le rejeu `prep` gagne.
- **Marqueur « défi raté »** : `prevented=false` au tour 1. Il est présent dans les deux défaites du lot 0–3. Le pilote finit souvent son tour 1 par une Compétence avec 0 Énergie contre un boss qui demande une Attaque. Le boss gagne alors +8 Force pour tout le combat. La variante `defi` n’a pas suffi à retourner le départ 0. Sur ce cas, elle a coûté 9 Armure et l’effet de la dernière carte, sans gain visible.

Ordre de la cause principale dans l’analyseur, dans l’ordre chronologique :

1. PV ≤ 50 % à l’entrée ;
2. absence d’offre d’attaque à bonus, ou offre écartée ;
3. attaque jamais piochée ;
4. préparation non reconnue, si `prep` gagne ;
5. coût d’installation ;
6. combat trop long ;
7. riposte impossible à absorber.

Les dénominateurs sont les mêmes pour les finales atteintes et les finales gagnées, voie par voie.

**Hypothèse de la nuit, écartée le 22/12 au matin :** le pilote ne reconnaîtrait pas l’enchaînement préparation → attaque. Il joue Malédiction d’Obsidienne ou Histoire Orale sans le bonus de Pioche ou d’Archives, alors qu’une préparation visible et abordable était en main. Le cas existe, comme au départ 0, mais la série de confirmation montre qu’il pèse une finale nette par voie.

## Limites

- `prep` est une heuristique simple : il choisit le plus grand gain de bonus, sans évaluer le défi ni la défense. Il peut faire perdre des finales gagnées, et un meilleur pilote de préparation pourrait faire un peu mieux.
- Les rejeux partent du même état et de la même position du générateur. Les tirages divergent ensuite selon les actions, ce qui est normal.
- Un seul héros, une seule difficulté et une seule méta. Les signaux sur Koschei et sur `defi` reposent sur peu de finales.
- `trace-finale.ts` reprend la boucle de `simulate.ts` d’avant le 22/12, donc l’ancien tirage des biomes. Depuis le 22/12, `simulate.ts` tire les biomes comme le jeu par défaut. Pour comparer une nouvelle série de `simulate.ts` à BAL-04c, il faut lui passer `--biomes legacy`.

## Commandes de la série de confirmation

```bash
npx tsx --no-cache scripts/trace-finale.ts 20 5 null bibliothecaire max bilan-1812 --build draw --full-collection --first 0 --json docs/passe-nuit-2026-12-22/bal04c-trace-draw-0.json > docs/passe-nuit-2026-12-22/bal04c-trace-draw-0.log
```

Puis `--first 20` et `--first 40`, et la même chose avec `--build archive`. Les rejeux des quatre pilotes se font pendant le tracé ; `--snapshots` n’est utile que pour un `--replay` ultérieur. Synthèse d’une voie :

```bash
node scripts/analyze-finales.mjs docs/passe-nuit-2026-12-22/bal04c-trace-draw-0.json docs/passe-nuit-2026-12-22/bal04c-trace-draw-20.json docs/passe-nuit-2026-12-22/bal04c-trace-draw-40.json
```

## Prochaine action

Ne pas commencer par le pilote. Dans l’ordre :

1. Mesurer où meurent les départs qui n’atteignent pas la finale (étages 2 et 3, combats ordinaires et élites), avec le tirage des biomes du jeu.
2. Examiner la riposte de Koschei, battu une fois sur six en finale.
3. Si besoin, confirmer le signal `defi` en Archives sur une série plus large.

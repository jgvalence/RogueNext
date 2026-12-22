# BAL-03 · Passe de nuit du 22/12/2026

Règles du code au moment de la passe : `2026-12-21.3` (`DEFAULT_RUN_ANALYTICS.rulesVersion`), arbre de travail non commité. BAL-03c n’a pas été lancé, car l’utilisateur a demandé de terminer les travaux en cours sans en commencer de nouveaux.

| Ticket                           | Statut           | En bref                                                                                                                                                                                                                                                 |
| -------------------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| BAL-03a · Fidélité des parcours  | **fait**         | Le simulateur n’offrait jamais la Bibliothèque en D1–D5 ni à l’étage 2. Une nouvelle option `--biomes game` reproduit le jeu. Depuis le 22/12 au matin, `game` est la valeur par défaut. `legacy` rejoue les séries antérieures à l’identique. 9 tests. |
| BAL-03b · Comptes en progression | **fait** (audit) | Les chiffres publiés sont retrouvés avec le code actuel. Incohérences : **aucun pouvoir 2/3 de D1 à D5**, **Pages figées après D0** (conséquence de BAL-03a), héros verrouillés en D0, profils sans version de règles.                                  |
| BAL-03c · Comparaison par héros  | **non commencé** | Arrêté sur consigne.                                                                                                                                                                                                                                    |

## BAL-03a · Fidélité des parcours

### Comment le jeu choisit les biomes

| Moment                                 | Jeu (code actuel)                                                                                                                                                                                                                                                                                                       | Source                                                        |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| Création de la partie                  | La carte de l’étage 1 est générée en Bibliothèque. Le compte neuf (`totalRuns = 0`) n’a pas de choix d’ouverture et reçoit la partie guidée. Sinon, le serveur tire une paire de biomes distincts parmi les 9 de `ALL_BIOMES`, Bibliothèque incluse, avec `drawRandomBiomeChoices(createRNG(`${seed}-opening-biome`))`. | `run-state.service.ts` l. 101–104, `run.ts` l. 123–128 et 411 |
| Choix de D0                            | `applyDifficultyToRun` efface la paire. La partie reste en Bibliothèque sur la carte créée au départ, sans nouvel appel à `advanceFloor`.                                                                                                                                                                               | `run.ts` l. 1959–1971, `use-run-room-actions.ts` l. 180–188   |
| Choix de D1 à D5                       | Le joueur choisit l’un des deux biomes de la paire. La Bibliothèque est proposée dans 2 cas sur 9.                                                                                                                                                                                                                      | `BiomeSelectScreen`, `CHOOSE_BIOME` → `advanceFloor`          |
| Après le boss de l’étage 1             | `completeCombat` tire 2 biomes parmi les 9, **Bibliothèque comprise**, avec le RNG du réducteur. Le biome en cours peut revenir.                                                                                                                                                                                        | `run.ts` l. 2294–2296                                         |
| Après le boss de l’étage 2             | `completeCombat` tire 2 biomes parmi les 8 d’`AVAILABLE_BIOMES`, sans Bibliothèque.                                                                                                                                                                                                                                     | `run.ts` l. 2297–2304                                         |
| Atlas des Royaumes (`atlas_of_realms`) | L’écran affiche les 9 biomes à chaque choix. Les outils de développement font de même.                                                                                                                                                                                                                                  | `page.tsx` l. 316–317 et 909–915                              |

### Écarts du simulateur (comportement `legacy`, avant cette passe)

1. **Ouverture en D1–D5** : le simulateur tirait `rng.pick(AVAILABLE_BIOMES)`, donc jamais la Bibliothèque. Dans le jeu, elle est proposée 2 fois sur 9. Avec un choix au hasard dans la paire, elle est jouée 1 fois sur 9.
2. **Passage à l’étage 2** : même tirage sans Bibliothèque. Le jeu l’autorise.
3. Le simulateur **ignorait la paire tirée par `completeCombat`** (`pendingBiomeChoices`) et effectuait un tirage supplémentaire.
4. **Atlas des Royaumes** : son effet était ignoré.
5. **D0** : le simulateur rappelait `advanceFloor(LIBRARY)`, ce qui générait une seconde carte. La loi des cartes est la même, car la difficulté 0 est la valeur par défaut. Seul le tirage diffère. Le double `onEnterBiome` est sans effet, la fonction étant idempotente.
6. Le simulateur ne joue pas la partie guidée, les conditions de départ ni le marchand de départ. Ces limites étaient déjà documentées et restent inchangées.

**Conséquence mesurée** (voir BAL-03b) : dans les deux comptes de décembre, `biomeRunsCompleted.LIBRARY` reste égal à 7 de D1 à D5. Après la D0, le compte ne gagne donc plus aucune Page.

### Correctif

- Le nouveau fichier `scripts/simulation-biomes.ts` contient les fonctions pures `chooseOpeningBiome` et `chooseNextBiome`, ainsi que les règles `legacy | game`.
- `scripts/simulate.ts` :
  - nouvelle option `--biomes legacy|game` ;
  - champs `biomes`, soit le trajet réel, et `biomeOffers`, soit les biomes proposés, dans chaque partie du JSON ;
  - règle affichée dans l’en-tête et enregistrée dans `config.biomeRule`.
  - En mode `game` :
    - la D0 garde la carte créée au départ ;
    - en D1–D5, la paire est tirée comme sur le serveur ;
    - entre deux étages, le simulateur reprend la paire de `completeCombat` ;
    - l’Atlas ouvre les 9 biomes ;
    - le pilote choisit au hasard parmi les biomes proposés, avec le RNG de la partie.
- **Pendant la nuit, la valeur par défaut est restée `legacy`.** D’autres agents lançaient des séries avant/après. Changer la valeur par défaut aurait mélangé l’effet de leurs réglages et celui des trajets.
- **Décision du 22/12 au matin : `game` devient la valeur par défaut.** Les séries antérieures, dont `docs/bilan-2026-12-18`, se rejouent avec `--biomes legacy`. `trace-finale.ts` et `outils/sim-traces.ts` gardent l’ancien tirage.

### Vérifications

| Contrôle                           | Commande                                                                                                                   | Résultat                                                                                                                    |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| Graine rejouée, ancien code        | `npx tsx --no-cache scripts/simulate.ts 8 2 null scribe none bal03-rep --json …/bal03-a-avant-{1,2}.json`, lancé deux fois | Parties identiques, 1/8 victoire dans les deux cas                                                                          |
| Option `legacy` après modification | même commande → `bal03-a-apres-legacy.json`                                                                                | Parties identiques à l’ancien code, une fois `biomes` et `biomeOffers` retirés. Mêmes statistiques d’offres de cartes. 1/8. |
| Mode `game` rejoué deux fois       | `… 12 2 null scribe none bal03-rep --biomes game --json …/bal03-a-game-{1,2}.json`                                         | Identique. 2/12 victoires. La Bibliothèque est jouée à l’ouverture et à l’étage 2 sans erreur.                              |
| Mode `game` en D0                  | `… 6 0 null scribe none bal03-d0 --biomes game --json …/bal03-a-game-d0.json`                                              | 4/6, aucune erreur. Une partie avec l’Atlas propose les 9 biomes.                                                           |
| Tests                              | `npx vitest run src/game/__tests__/simulation-biomes.test.ts src/game/__tests__/simulation-progression.test.ts`            | 20/20 réussis                                                                                                               |

Le test `src/game/__tests__/simulation-biomes.test.ts` couvre :

- l’ancien tirage exact ;
- la D0 sur la carte de départ ;
- la paire d’ouverture du serveur, avec environ 1/9 de Bibliothèque ;
- la paire de `completeCombat` et l’Atlas ;
- **le même trajet rejoué avec la même graine**, en `legacy` et en `game` pour D0, D1 et D5, avec biomes, offres et salles et ennemis de chaque étage identiques ;
- l’absence de Bibliothèque parmi les biomes proposés à l’étage 3.

Les séries ci-dessus vérifient seulement la configuration. Elles ne permettent pas de conclure sur l’équilibrage.

### Observations côté jeu (`run.ts` non modifié)

- **Récupération incohérente** : `recoverPendingBiomeChoices` (`src/server/services/run/run-state-helpers.ts` l. 44–46) propose toujours `["LIBRARY", x]` après l’étage 1. Le tirage normal de `completeCombat` utilise une paire aléatoire parmi les 9. Une partie rechargée à ce moment ne reçoit donc pas les mêmes biomes. Les autres agents ne devaient pas modifier ce fichier serveur ; il n’a donc pas été changé non plus.
- **Graine non suffisante dans le jeu** : seuls le choix d’ouverture et la carte de l’étage 1 dépendent uniquement de la graine. Les paires des étages 2 et 3 et leurs cartes dépendent du RNG du réducteur. Ce RNG est initialisé avec `seed + "-" + currentRoom` au chargement (`game-provider.tsx` l. 43–46) et consommé par toutes les actions. Un même départ peut donc mener à d’autres biomes selon les actions et les rechargements. Si un rejeu exact est nécessaire, par exemple pour RANK-01 ou BAL-04, il faudra un sous-RNG dédié, comme `${seed}-biomes-floor-N`.
- **Choix de conception à confirmer** : le biome qui vient d’être joué peut revenir au choix suivant. Par exemple : Celtique > Celtique. La Bibliothèque peut aussi revenir à l’étage 2 après une ouverture en Bibliothèque.

**Prochaine action** : refaire une petite série de référence par héros (BAL-03c) avec les deux règles et les mêmes préfixes. `game` est désormais la valeur par défaut.

## BAL-03b · Comptes en progression

Commande : `npx tsx --no-cache docs/passe-nuit-2026-12-22/bal03-b-audit-profils.ts docs/passe-nuit-2026-12-22/bal03-b-audit.json`. Le script recalcule chaque palier avec le code actuel en appelant les mêmes fonctions que le simulateur et le serveur : `computeMetaBonuses`, `computeUnlockedRelicIds`, `computeUnlockedCardIds` et `getAvailableCharacters`. Sortie : `bal03-b-audit.json`.

### Compte 1 (`profils-d1-d5.json`) comparé aux chiffres publiés dans `DIFFICULTE.md`

| Niveau | Parties | Histoires (T1/T2/T3) | Pouvoirs | Alliés | Reliques (dont bestiaire) | Cartes éligibles (min–max selon le héros et le biome) | Publié                   |
| ------ | ------: | -------------------- | -------- | -----: | ------------------------- | ----------------------------------------------------- | ------------------------ |
| D0     |       0 | 0                    | 1        |      0 | 40 (0)                    | 20–24                                                 | —                        |
| D1     |       7 | 15 (13/2/0)          | **1**    |      1 | 100 (47)                  | 63–72                                                 | 7 · 15 · 100 · 63 à 72 ✔ |
| D2     |      11 | 22 (14/7/1)          | **1**    |      1 | 127 (67)                  | 73–79                                                 | ✔                        |
| D3     |      16 | 30 (18/11/1)         | **1**    |      1 | 161 (94)                  | 78–85                                                 | ✔                        |
| D4     |      20 | 34 (18/15/1)         | **1**    |      1 | 173 (99)                  | 81–88                                                 | ✔                        |
| D5     |      26 | 36 (18/17/1)         | **1**    |      1 | 187 (107)                 | 82–90                                                 | ✔                        |

### Compte 2 (`profils-confirmation.json`)

| Niveau | Parties | Histoires | Pouvoirs | Reliques | Cartes |
| ------ | ------: | --------- | -------- | -------: | ------ |
| D0     |       0 | 0         | 1        |       40 | 20–24  |
| D1     |       7 | 14        | **1**    |      105 | 63–72  |
| D2     |      12 | 23        | **1**    |      139 | 77–82  |
| D3     |      16 | 27        | **1**    |      161 | 80–83  |
| D4     |      20 | 31        | **1**    |      171 | 80–86  |
| D5     |      25 | 33        | **1**    |      180 | 81–86  |

### Groupes séparés

| Groupe                                | Histoires | Pouvoirs | Alliés | Reliques | Cartes par héros |
| ------------------------------------- | --------: | -------- | -----: | -------: | ---------------: |
| D0 sans méta (palier 0)               |         0 | 1        |      0 |       40 |            20–24 |
| D5 en progression (compte 1)          |        36 | 1        |      1 |      187 |            82–90 |
| D5 complète (`max --full-collection`) |        45 | 1, 2, 3  |      3 |      194 |               90 |

Ces trois groupes doivent rester distincts. Entre la D5 en progression et la D5 complète, il manque notamment **les pouvoirs 2 et 3** et 2 places d’alliés.

### Ce qui est cohérent

- Tous les identifiants d’histoires existent. Il n’y a ni doublon, ni prérequis manquant, ni ressource négative.
- Les compteurs du bestiaire désignent tous des ennemis connus.
- Les nombres de victoires concordent : total, détail par niveau et détail par héros.
- La progression ne recule jamais : histoires, reliques, cartes et compteurs d’ennemis.
- À chaque palier Dn de D1 à D5, les quatre héros ont gagné D(n−1), comme l’exige le déblocage par héros du jeu (`unlockNextDifficultyOnVictory`).
- Le simulateur, comme le serveur, multiplie toutes les ressources gagnées, y compris les compteurs `__RUN_CONDITION_CARD__`, lors d’une première victoire. Le comportement est le même des deux côtés.

### Incohérences et points de vigilance

1. **Aucun pouvoir 2 ou 3 de D1 à D5 dans les deux comptes.** Le pouvoir 2 demande `textes_des_pyramides` (30 Glyphes, prérequis `livre_des_morts`). Le pouvoir 3 demande `le_rituel_du_soleil`.
   - Le compte 1 dépense ses Glyphes dans `hymne_a_re` puis `papyrus_d_ani`. L’acheteur de `advanceHistory` prend la première histoire accessible et payable, par palier puis dans l’ordre du catalogue, sans économiser.
   - Le compte 2 reste bloqué à 15 Glyphes de D1 à D5. Il n’a visité l’Égypte que 2 fois en 25 parties.
   - Les courbes D1–D5 de décembre mesurent donc des héros sans pouvoirs 2 et 3. Les préréglages `strong` et `max`, eux, les possèdent. Ce point recoupe META-02.
2. **Pages figées après D0**, conséquence directe de l’écart BAL-03a. Le compte 1 garde 8 Pages et le compte 2 en garde 75 de D1 à D5. `LIBRARY` reste à 7 étages terminés. Le compte 2 ne peut donc jamais acheter `le_codex_infini` (84 Pages).
3. **D0 de la montée hors jeu** : le palier 0 est un compte neuf.
   - Le Griot et le Fou y sont verrouillés (3 et 6 parties requises).
   - Le jeu imposerait aussi la partie guidée.
   - Les séries `--climb` en D0 avec ces héros ne correspondent donc à aucun départ réel. Le simulateur l’indique maintenant (voir ci-dessous).
4. **Histoires dont l’effet a changé depuis HEAD** : les profils stockent seulement des identifiants. Leur effet est donc relu avec le code actuel.
   - `papyrus_d_ani` passe de `STARTING_INK 3` à `EXTRA_INK_MAX 1`. Il est présent dans le compte 1 à partir de D3. L’Encre de départ y vaut 2 au lieu de 5.
   - `le_chaudron_de_dagda` passe à `HEAL_AFTER_ELITE_OR_BOSS 10`. Il est absent des deux comptes.
   - Les séries du compte 1 en D3–D5 ne sont donc pas comparables d’une version à l’autre de ce bonus.
5. **Version des règles absente des profils.** Le compte 1 a été enregistré sous les règles `2026-12-19.1` (préfixe `montee-19`). Le compte 2 l’a été avant le dernier réglage de D2, selon `DIFFICULTE.md`. Les achats, les reliques obtenues par le bestiaire et les victoires reflètent les règles de cette époque. Les parties rejouées utilisent les règles actuelles.

### Modifications liées

- Avec `--climb`, `scripts/simulate.ts` affiche maintenant `⚠ Profil hors jeu` quand le héros est verrouillé ou n’a pas gagné le niveau précédent. Il affiche aussi `⚠ Compte neuf` quand le compte n’a joué aucune partie. Il n’y a ni blocage ni changement de tirage. Vérification : `npx tsx --no-cache scripts/simulate.ts 1 0 null griot none bal03-warn --build rhythm --climb docs/bilan-2026-12-18/profils-d1-d5.json` affiche les deux avertissements.
- `--save-climb` enregistre maintenant `provenance: { rulesVersion, seed, biomeRule }` à chaque palier. `historySchema` ignore ce champ au rejeu, comme le vérifie un test. Les anciens profils restent lisibles.

**Prochaines actions** :

- refaire une montée avec `--biomes game` et une politique d’achat qui économise pour `textes_des_pyramides`, à placer dans `advanceHistory` en option, puis comparer les pouvoirs, les Pages et les victoires D1–D5 ;
- dans les tableaux, ne mélanger ni D0 avec Griot ou Fou, ni D5 en progression avec D5 complète.

## Fichiers

- Modifiés :
  - `scripts/simulate.ts` : option `--biomes`, trajets enregistrés dans le JSON, avertissements de profil, provenance des montées.
- Créés :
  - `scripts/simulation-biomes.ts` ;
  - `src/game/__tests__/simulation-biomes.test.ts` ;
  - `docs/passe-nuit-2026-12-22/bal03-b-audit-profils.ts`.
- Preuves (`docs/passe-nuit-2026-12-22/`) :
  - `bal03-a-avant-1/2.{json,log}`, `bal03-a-apres-legacy.{json,log}`, `bal03-a-game-1/2.{json,log}`, `bal03-a-game-d0.{json,log}` ;
  - `bal03-b-audit.json`.
- Vérifications :
  - `npx tsc --noEmit -p .` : plus aucune erreur dans les fichiers BAL-03. Restent les erreurs d’autres agents : `scripts/tmp-nuit/apply-accents.ts` et `src/lib/i18n/card-names.test.ts` (TS6133).
  - Tests : 20/20 réussis.

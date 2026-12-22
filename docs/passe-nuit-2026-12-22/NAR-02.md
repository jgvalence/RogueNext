# NAR-02 · Continuité du Scribe Effacé — passe de nuit du 22 décembre 2026

Périmètre : NAR-02a, NAR-02b, NAR-02d. NAR-02c a été arrêté sur consigne en cours de nuit : seule l'analyse statique ci-dessous a été faite, sans mesure nouvelle.
Rien n'a été commité. `docs/TODO.md` n'a pas été modifié.

## Fichiers touchés

| Fichier                                                             | Changement                                                                                                                                                                                                                                                         |
| ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/game/engine/scribe-memory.ts` (nouveau)                        | Contrat de mémoire : identifiants des scènes, clés de compte, encodage 1/2/3, lecture et écriture des souvenirs (le premier enregistré fait foi), éligibilité dans l'ordre narratif, attitude du compte, rappel de la scène précédente.                            |
| `src/game/engine/run-events.ts`                                     | Conditions des 10 scènes via `canOfferScribeScene` (l. 1496–1844, paliers d'étage, de biome et de difficulté inchangés). Rappel appliqué par `pickEvent` (l. 1957–1962). `applyEventChoice` part de 0 si une vieille sauvegarde n'a pas d'attitude (l. 1974–1999). |
| `src/game/schemas/run-state.ts:152`                                 | Champ facultatif `scribeMemory` (souvenir figé au départ, -1/0/+1). Facultatif pour ne casser ni les anciennes sauvegardes ni les états construits à la main.                                                                                                      |
| `src/game/engine/run.ts:388, :505`                                  | `createNewRun` lit le souvenir dans un nouveau paramètre final `scribeMemoryResources`. Par défaut, il prend `startMerchantResourcePool`, qui reçoit déjà toutes les ressources du compte depuis `run-state.service.ts`. L'appelant n'a donc pas changé.           |
| `src/server/services/run/run-progression-sync.service.ts:220–224`   | `applyScribeChoices` délègue à `writeScribeChoicesToResources`. Le tableau des clés a été déplacé dans le moteur.                                                                                                                                                  |
| `src/lib/i18n/messages/fr.ts:3630`, `en.ts:3633`                    | Trois textes de rappel pour la scène 2 : `events.scribe_2_lost_words.recall.{compassionate,neutral,hostile}`. **Textes ajoutés, à relire.**                                                                                                                        |
| `src/game/__tests__/scribe-memory.test.ts` (nouveau)                | 19 tests sur le moteur (NAR-02a, 02b et deux suites de même attitude pour 02d).                                                                                                                                                                                    |
| `src/server/services/run/scribe-memory-lifecycle.test.ts` (nouveau) | 10 tests d'intégration. Ils utilisent le vrai cycle de vie, la persistance, la synchronisation et le départ de partie, avec une base simulée en mémoire et sans réseau.                                                                                            |
| `src/app/game/_hooks/use-auto-save.ts` (22/12 au matin)             | Une réponse au Scribe déclenche une sauvegarde immédiate (`scribeChoices` dans le point de reprise). Test « saves a Scribe answer immediately ».                                                                                                                   |
| `src/game/engine/run-events.ts`, `pickEvent` (22/12 au matin)       | Quand aucun événement n'est éligible, le tirage de repli exclut les scènes du Scribe.                                                                                                                                                                              |
| `src/lib/i18n/messages/fr.ts` (22/12 au matin)                      | Accents rétablis à la main dans les dix scènes du Scribe (78 corrections). Les rappels FR et EN de la scène 2 ont été relus.                                                                                                                                       |

## NAR-02a · Contrat de mémoire — **fait**

### Trajet d'une réponse (avant et après)

1. **Scène** (`run-events.ts`) : la réponse ajoute -1, 0 ou +1 à `scribeAttitude`. `applyEventChoice` enregistre l'écart dans `scribeChoices[sceneId]`. Une seconde validation de la même scène dans la partie est ignorée, car l'événement `once` est déjà dans `seenEventIds`.
2. **Sauvegarde** (`run-state.ts`) : `seenEventIds`, `scribeAttitude` et `scribeChoices` étaient déjà sauvegardés. J'ai ajouté `scribeMemory`, qui doit figurer dans le schéma, car `saveRunStateSchema` est `.strict()`.
3. **Clôture** (`run-progression-sync.service.ts`) : la clôture a lieu pour la victoire, la défaite et l'abandon, y compris l'abandon implicite au lancement d'une nouvelle partie (`createRunForUser`). Chaque réponse est écrite dans `__SCRIBE_<n>_ATT` sous la forme 1, 2 ou 3.
4. **Départ** (`run.ts`) : _avant_, la chaîne et l'attitude revenaient à zéro et rien ne relisait les clés. _Maintenant_, `createNewRun` relit les clés dans `scribeMemory`.

### Cas définis

| Cas                                                                       | Compte      | Partie                            | Effet                                                                                                                                                                                                                         |
| ------------------------------------------------------------------------- | ----------- | --------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Inconnu (jamais rencontré)                                                | clé absente | `getScribeSceneResponse` → `null` | La scène reste à découvrir. **Jamais traité comme neutre** (testé).                                                                                                                                                           |
| Ignoré (scène affichée, partie close sans réponse validée ou sauvegardée) | clé absente | rien n'est enregistré             | Identique à « inconnu ». La scène sera reproposée.                                                                                                                                                                            |
| Hostile                                                                   | 1           | -1                                | Souvenir hostile.                                                                                                                                                                                                             |
| Neutre                                                                    | 2           | 0                                 | Souvenir neutre, distinct d'une absence.                                                                                                                                                                                      |
| Compassionnel                                                             | 3           | +1                                | Souvenir compassionnel.                                                                                                                                                                                                       |
| Valeur illisible (0, 4, 2,5, texte…)                                      | —           | `null`                            | Traitée comme inconnue. Une réponse valide peut la remplacer.                                                                                                                                                                 |
| Répétition d'un choix                                                     | —           | —                                 | Dans la partie, la seconde validation est ignorée. Entre parties, une scène mémorisée n'est plus proposée. Si elle revient quand même (ancienne partie en cours, tirage de repli), **la première réponse enregistrée reste**. |
| Défaite                                                                   | —           | —                                 | Les réponses validées sont conservées.                                                                                                                                                                                        |
| Abandon (explicite ou par nouveau départ)                                 | —           | —                                 | Les réponses validées **sauvegardées sur le serveur** sont conservées.                                                                                                                                                        |

Attention : la réponse « L'ignorer et passer » de la scène 1 est une réponse **hostile** (-1). Elle n'a rien à voir avec le cas « ignoré » ci-dessus.

Attitudes :

- `scribeAttitude` contient **seulement** les réponses de la partie. Il n'est jamais initialisé à partir du souvenir, ce qui évite de compter deux fois.
- `getScribeAccountAttitude(state)` additionne une réponse par scène, en prenant d'abord le souvenir, puis la réponse de la partie. Elle n'est pas encore utilisée par le jeu et servira à une future finale.

### Problèmes corrigés

1. **La synchronisation écrasait la réponse précédente.** `{ ...resources, ...scribeDelta }` gardait la dernière réponse. Désormais la première fait foi. Toute valeur hors de -1, 0, +1 et tout identifiant inconnu sont ignorés : une ancienne valeur `NaN` donnait `null` ou une valeur hors bornes dans le compte.
2. **NaN dans les anciennes sauvegardes.** Sans `scribeAttitude`, l'action faisait `undefined + 1` → `NaN`, puis enregistrait `NaN`. `applyEventChoice` part maintenant de 0.
3. **Souvenir jamais relu** : c'est l'objet de NAR-02b.

Preuves : `scribe-memory.test.ts` › « NAR-02a · contrat de mémoire du Scribe » (10 tests : décodage, absence ≠ neutre, -1/0/+1 selon la réponse, NaN, priorité à la première réponse, valeurs inconnues, attitude de partie ou de compte, scène rejouée, couverture des 10 clés, schéma strict).

## NAR-02b · Premier lien entre deux parties — **fait** (vérifié par tests, pas en navigateur)

Mécanisme :

- Une scène est proposée si elle n'a **pas encore reçu de réponse**, ni dans la partie ni au compte, et si la **précédente a été rencontrée**, dans la partie ou dans une partie antérieure (`canOfferScribeScene`).
- Les paliers d'étage, de biome et de difficulté de chaque scène sont **inchangés**.
- La scène 2 remplace sa description par un rappel lorsque la réponse à la scène 1 est connue, que ce soit d'une partie précédente ou plus tôt dans la même partie (`withScribeRecall`, appelé dans `pickEvent`). Sans souvenir, l'événement d'origine est renvoyé tel quel.
- L'interface n'a pas changé : `SpecialRoomView` affiche déjà `t(event.description)`.

Tests (`scribe-memory.test.ts` › « NAR-02b ») :

- Pour chacune des trois réponses (aider, neutre, refuser) : partie 1 → clôture → partie 2.
  - La scène 1 n'est plus proposée, la scène 2 l'est, la scène 3 pas encore.
  - Le rappel correspond à la réponse donnée, en FR et en EN, et diffère de la description d'origine.
  - Après la partie 2, la valeur de la scène 1 au compte est inchangée : pas de double comptage.
- Les trois rappels sont distincts dans chaque langue.
- `pickEvent` présente la scène 2 avec le rappel et ne repropose jamais la scène 1.
- **Compte sans souvenir** : la scène 1 est proposée, pas la scène 2, et aucun rappel n'est appliqué.
- Rappel dans la même partie.
- Paliers conservés : avec les scènes 1 et 2 mémorisées, la scène 3 n'apparaît qu'à partir de l'étage 2.

Textes ajoutés (FR et EN, à relire) :

- Compassion : « Toi, tu m'as parlé. De ça au moins, je me souviens. »
- Neutre : « Tu regardais, la dernière fois. Tu regardes encore. »
- Hostile : « Tu as continué ton chemin, la dernière fois. »

Ils sont formulés sans accord de genre pour le héros. **Mes textes FR portent les accents.** Les textes du Scribe existants n'en avaient pas (« Les fragments ne correspondent a rien »). Ils ont été accentués à la main le 22/12 au matin : les deux styles ne se côtoient plus.

## NAR-02d · Reprise et intégrité — **fait** (par tests)

`scribe-memory-lifecycle.test.ts` exécute le vrai code de `run-lifecycle`, `run-persistence` (révision de sauvegarde, état attendu), `run-progression-sync` et `run-state.service`. Seuls Prisma et les statistiques sont simulés. Chaque sauvegarde passe par le schéma strict de l'action serveur.

| Scénario                                                                           | Résultat                                                                                                                                                                                                |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Sauvegarde avant choix, reprise, fermeture (abandon par nouveau départ)            | Pas de souvenir et rien d'écrit au compte.                                                                                                                                                              |
| Sauvegarde après choix, reprise                                                    | Réponse et salle suivante intactes. Rien n'est écrit au compte avant la clôture.                                                                                                                        |
| Deuxième validation de la scène + deuxième clôture                                 | Un seul souvenir. La progression est identique après le second appel et les statistiques ne comptent qu'une partie.                                                                                     |
| Synchronisation tardive (onglet resté ouvert avec une autre réponse) après clôture | Sauvegarde refusée. Le souvenir ne change pas.                                                                                                                                                          |
| Sauvegarde concurrente avec une autre réponse                                      | Refusée (révision). La première réponse reste.                                                                                                                                                          |
| Défaite avec état final                                                            | Souvenir conservé et relu au départ suivant : la scène 2 est proposée.                                                                                                                                  |
| Abandon implicite par nouvelle partie                                              | Le souvenir de la partie abandonnée est lu dans la même transaction par la nouvelle partie.                                                                                                             |
| Choix jamais sauvegardé puis nouvelle partie                                       | **Non retenu** (limite connue). La scène 1 est reproposée.                                                                                                                                              |
| Changement de héros (`CHOOSE_CHARACTER`)                                           | Souvenir conservé. Il appartient au compte, pas au héros.                                                                                                                                               |
| Ancien compte (clés de l'ancienne règle) + partie en cours sans `scribeMemory`     | Les clés sont lues. La partie en cours garde l'ancien comportement (chaîne depuis la scène 1). Une réponse différente à la scène 1 n'écrase pas le souvenir. La partie suivante lit les deux souvenirs. |
| Deux suites de même attitude totale (+1/-1 contre 0/0)                             | Mêmes attitudes de partie et de compte (0), mais souvenirs et rappels différents par scène (`scribe-memory.test.ts`).                                                                                   |

## NAR-02c · Continuité des dix scènes — **partiel (analyse statique seulement, arrêtée sur consigne)**

Paliers actuels (`run-events.ts`, `MAX_FLOORS = 3` donc `LATE_RUN_SCRIBE_FLOOR = 3`) :

| Scène | Condition               |
| ----- | ----------------------- |
| 1, 2  | Bibliothèque, étage ≤ 2 |
| 3, 4  | étage ≥ 2, tout biome   |
| 5     | étage 3, D ≥ 1          |
| 6, 7  | étage 3, D ≥ 2          |
| 8     | étage 3, D ≥ 3          |
| 9     | étage 3, D ≥ 4          |
| 10    | étage 3, D ≥ 5          |

Conséquence du changement NAR-02b :

- La contrainte « six rencontres au troisième étage d'une même partie » ne s'applique plus, puisque la chaîne avance d'une partie à l'autre.
- Chaque partie peut faire avancer la chaîne d'une ou plusieurs scènes, selon les salles d'événement et le tirage. Aucune place n'est réservée au Scribe dans le tirage.
- Les scènes 1 et 2 dépendent toujours de la Bibliothèque aux étages 1 et 2. Un joueur qui ne la choisit jamais ne commence pas la chaîne : c'est la question du rendez-vous de rattrapage.
- La scène 10 reste réservée à la D5.

Non fait : mesure des occasions réellement accessibles avec la mémoire entre parties (la méthode du [bilan](../bilan-2026-12-18/AVANT-CONTENU.md) avec `generateFloorMap` reste applicable), comparaison rattrapage / emplacement réservé, et proposition chiffrée de répartition.

Piste à arbitrer :

- Garantir au plus une scène du Scribe par partie dans une salle d'événement, par priorité de tirage quand une scène est éligible, plutôt que d'en enchaîner plusieurs.
- Assouplir le biome des scènes 1 et 2 lorsque le compte n'a aucun souvenir et que la Bibliothèque n'a pas été proposée.

## Décisions, tranchées le 22/12 au matin

L'utilisateur a délégué le choix (« fais ce qu'il y a de mieux »). Les règles de la nuit sont conservées :

1. **Une scène mémorisée n'est plus proposée**, et la chaîne progresse d'une partie à l'autre. C'est ce qui permet au Scribe de se souvenir. Reproposer une scène redonnerait le même texte, sans effet sur le compte. Conséquence assumée : un compte qui a déjà vu les scènes 1 et 2 sous l'ancienne règle passe à la scène 3 dès l'étage 2.
2. **La première réponse fait foi.** Elle correspond à la rencontre que le Scribe garde en mémoire, et on ne peut pas changer d'attitude en rejouant. La scène n'étant plus reproposée, le cas ne survient que pour une ancienne partie en cours. Pour revenir à la dernière réponse, il suffit d'enlever le test `decodeScribeMemoryValue(next[key]) !== null` dans `writeScribeChoicesToResources`.
3. **L'abandon conserve les réponses.** Une réponse donnée fait partie de l'histoire, même si l'expédition s'arrête. Une réponse est maintenant sauvegardée tout de suite, ce qui rend très rare la perte d'une réponse par un abandon.
4. **Le souvenir appartient au compte**, partagé par tous les héros. Le Scribe est un personnage du monde, pas d'un héros. Une mémoire par héros multiplierait la chaîne par quatre et rendrait ses rappels incohérents.
5. **Textes** : les trois rappels de la scène 2 ont été relus en FR et en EN, sans changement. Les accents des dix scènes ont été rétablis à la main.
6. Une partie en cours avant ce changement garde l'ancien comportement : pas de reprise rétroactive du souvenir, pour ne pas changer un événement affiché pendant une reprise.

## Limites et suites proposées

- **Corrigé le 22/12 au matin.** Un choix non sauvegardé était perdu si la partie était abandonnée par un nouveau départ, car l'abandon implicite utilise l'état serveur. Une réponse au Scribe déclenche maintenant une sauvegarde immédiate. Une fermeture dans la fraction de seconde qui suit reste possible.
- Le client peut modifier `scribeMemory` dans ses sauvegardes : `validateRunSnapshot` ne le fige pas. Ce n'est pas grave, puisque le compte garde la première réponse et que l'effet se limite à l'éligibilité narrative. Piste : vérifier dans `run-validation.ts` que `scribeMemory` ne change pas pendant une partie (non fait, hors périmètre).
- **Corrigé le 22/12 au matin.** Si aucun événement n'était éligible, `pickEvent` tirait dans **tous** les événements, conditions ignorées, et une scène mémorisée pouvait revenir. Le tirage de repli exclut maintenant les scènes du Scribe.
- Seule la scène 2 a un rappel. Les autres scènes ne reconnaissent pas encore la réponse précédente.
- Pas de vérification en navigateur.

## Vérifications

- `npx vitest run src/game/__tests__/scribe-memory.test.ts` → 19/19.
- `npx vitest run src/server/services/run/scribe-memory-lifecycle.test.ts` → 10/10.
- `npx vitest run src/game/__tests__/run-events.test.ts src/game/__tests__/scribe-memory.test.ts src/server/services/run src/game/__tests__/engine.test.ts src/game/__tests__/first-run-script.test.ts src/game/__tests__/schemas.test.ts src/game/__tests__/story-description-audit.test.ts src/app/game/_providers src/lib/i18n src/game/__tests__/final-boss.test.ts` → 18 fichiers, 533 tests réussis.
- `npx vitest run src/game src/app/game/_components/special` → 43 fichiers, 692 tests réussis.
- `npm.cmd run type-check` : aucune erreur dans mes fichiers. Les erreurs restantes viennent d'autres agents : `docs/passe-nuit-2026-12-22/bal03-b-audit-profils.ts`, `scripts/tmp-nuit/*.ts` et `src/lib/i18n/card-names.test.ts` (`locale` inutilisé).
- **22/12 au matin**, après les corrections : type-check sans erreur, **946 tests réussis dans 83 fichiers**.

## Prochaine action

Vérifier la chaîne en navigateur sur deux parties de suite, puis reprendre NAR-02c : mesurer les occasions par partie avec la mémoire entre parties et choisir entre rattrapage et emplacement réservé.

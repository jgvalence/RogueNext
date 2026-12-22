# Passe de nuit 22/12/2026 · TECH-03 (sauvegardes) et DATA-01 (mesures durables)

Rien n’a été commité. Les autres agents travaillaient en même temps dans le même arbre de travail. `docs/TODO.md` n’a pas été modifié.

## Vérifications

- `npx vitest run src/server/services/run src/app/game/_services src/game/__tests__/analytics-cohorts.test.ts src/game/__tests__/run-analytics.test.ts` : **9 fichiers, 99 tests réussis**.
- `npm.cmd run type-check` : une seule erreur, hors périmètre. `src/lib/i18n/card-names.test.ts(9,17)` contient une variable `locale` inutilisée. Ce fichier n’est pas suivi et vient d’un autre agent. Aucune erreur ne concerne les fichiers ci-dessous.
- **22/12 au matin**, après la correction de la double dépense et la revue : type-check sans erreur, **946 tests réussis dans 83 fichiers**.

## Fichiers modifiés ou créés

| Fichier                                                   | Nature                                                                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/server/services/run/run-persistence.service.ts`      | Correctif : le double envoi concurrent n’est plus signalé à tort comme un conflit                                                                 |
| `src/server/services/run/run-lifecycle.service.ts`        | Correctif DATA-01 : `damageMetric` n’est plus attribué à tort aux anciennes parties                                                               |
| `src/game/schemas/analytics.ts`                           | Ajout de `parseRunAnalyticsLenient`, une lecture tolérante. Le schéma strict n’est pas modifié.                                                   |
| `src/game/engine/analytics-cohorts.ts`                    | Aucune partie n’est plus écartée. Ajout du compteur `incompleteAnalytics`, de la catégorie « 1re partie » et de la source quand elle est fournie. |
| `src/server/services/run/run-snapshot-roundtrip.test.ts`  | Nouveau : 39 tests d’aller-retour de sauvegarde en plein combat                                                                                   |
| `src/server/services/run/run-persistence.service.test.ts` | +3 tests sur le double envoi                                                                                                                      |
| `src/server/services/run/run-lifecycle.service.test.ts`   | +5 tests : fin rejouée, fin concurrente, mesure des dégâts                                                                                        |
| `src/game/__tests__/analytics-cohorts.test.ts`            | +8 tests de lecture tolérante et de cohortes                                                                                                      |
| `src/game/__tests__/run-analytics.test.ts`                | Nouveau : 2 tests et 2 `it.fails` qui décrivent un biais connu                                                                                    |

---

## TECH-03 · Sauvegardes — statut : **partiel**

Le code a été relu, les scénarios ont été testés et un correctif a été apporté. La double dépense de Pages et l’absence de transaction de `unlockStoryAction` ont été corrigées le 22/12 au matin (voir plus bas). Le contrôle sur un appareil réel reste à faire.

### Ce qui a été vérifié (lecture du code et tests)

**Chaîne de sauvegarde.** `run-save-client.ts` envoie les écritures une par une et numérote chaque version (`saveRevision`). Le serveur `saveRunStateForUser` (`run-persistence.service.ts:88`) n’écrit que si la version stockée est encore celle attendue. Il accepte aussi le renvoi à l’identique du dernier instantané déjà enregistré. `endRunInTransaction` (`run-lifecycle.service.ts:90`) enregistre l’état final, clôt la partie puis crédite la progression dans **une seule transaction sérialisable**.

| Scénario                                                                                  | Résultat                                                                                                                                                                                                                                                                                                                                                                                                                                                                         | Preuve                                                                                                                                  |
| ----------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| Fermeture **avant** validation (combat gagné, `COMPLETE_COMBAT` pas encore sauvegardé)    | Au rechargement, l’état `COMBAT_WON` relance une seule fois la génération déterministe des récompenses. L’or est crédité une seule fois.                                                                                                                                                                                                                                                                                                                                         | `use-combat-outcome.ts`. Sauvegarde immédiate sur `combat.phase === COMBAT_WON` (`use-auto-save.ts:14-25`)                              |
| Fermeture **après** validation (récompenses affichées)                                    | `pendingRewards` contient les offres, les relances déjà consommées et les relances futures déjà tirées. La restauration ne recrédite ni l’or ni les ressources. Le choix de carte et la suppression du point de reprise partent dans le même instantané.                                                                                                                                                                                                                         | `reward-checkpoint.test.ts` (existant), `reward-checkpoint.ts:8-18`                                                                     |
| Accusé de réception perdu pendant une sauvegarde                                          | Le client renvoie d’abord à l’identique l’instantané incertain. Le serveur l’accepte sans réécrire, puis enregistre la suite.                                                                                                                                                                                                                                                                                                                                                    | `run-save-client.test.ts` (existant), `run-persistence.service.test.ts` « identical retry »                                             |
| **Double envoi concurrent** (renvoi parti alors que le premier envoi est encore en cours) | **Bug corrigé.** Avant, celui qui perdait la course recevait `false`. Le client se bloquait alors en « conflit » jusqu’au rechargement, alors que le même instantané avait bien été enregistré. Désormais le serveur relit la partie et répond `true` seulement si l’état stocké est exactement cet instantané. **Aucune seconde écriture.**                                                                                                                                     | `run-persistence.service.ts:130-139`. 3 tests : doublon accepté, gagnant différent toujours refusé, partie terminée entre-temps refusée |
| Second onglet ou ancien onglet                                                            | Une version périmée est refusée et l’écriture n’a pas lieu. Un achat de marchand ne peut donc pas être rejoué depuis un autre onglet.                                                                                                                                                                                                                                                                                                                                            | `run-persistence.service.test.ts` « another tab » (existant)                                                                            |
| Fin de partie rejouée (réponse perdue)                                                    | Une partie déjà terminée avec le même statut renvoie `true` sans nouveau crédit. Avec un **autre** statut (abandon après une victoire, victoire après un abandon automatique), la réponse est `false`, sans crédit ni résumé. Une fin concurrente qui gagne le changement de statut donne aussi `false` sans crédit.                                                                                                                                                             | `run-lifecycle.service.test.ts` : 2 cas paramétrés et « concurrent finish »                                                             |
| Pages ou méta créditées deux fois                                                         | La progression est créditée **uniquement** à partir de l’état final confirmé par le serveur. Les `earnedResources` envoyés par le client sont ignorés. Ce crédit n’a lieu qu’une fois, au passage de `IN_PROGRESS` à un état final dans la transaction.                                                                                                                                                                                                                          | `run-lifecycle.service.ts:122-138`, test existant « earnedResources undefined »                                                         |
| Ancienne sauvegarde (schéma antérieur)                                                    | Le rechargement complète les données d’analyse et les champs du marchand de départ. Un état sans `saveRevision` repart de la version 0. `runStartedAtMs = 0` est normalisé. La première sauvegarde suivante est acceptée.                                                                                                                                                                                                                                                        | `run-state.service.test.ts` et `run-persistence.service.test.ts` « legacy start time » (existants)                                      |
| **Comparer salle, main, archives, bonus du tour, état du boss**                           | **Aucune perte.** Des combats réels sont joués avec le réducteur contre **chaque boss**, contre chaque élite, puis avec toutes les reliques. Après chaque action, l’état passe par JSON puis `saveRunStateSchema`, la validation du serveur. Tous les chemins sont restitués à l’identique : main, pioche, défausse, archives, bonus et perturbations du tour, marqueurs des boss, compteurs des reliques. Zod aurait pu supprimer en silence des clés imbriquées non déclarées. | `run-snapshot-roundtrip.test.ts`, 39 tests                                                                                              |
| Achat chez le marchand puis rechargement                                                  | Le paiement (réducteur) et le point de reprise (`soldIds`) sont rassemblés au rendu suivant. Le changement de point de reprise déclenche une sauvegarde immédiate qui contient les deux. `ShopView` empêche aussi le double clic (`submittedPurchases`). Aucune faille trouvée. Il n’y a pas de test automatisé de ce composant.                                                                                                                                                 | `page.tsx:235-246`, `ShopView.tsx:154-163`                                                                                              |
| Événements, salles d’amélioration et de soin                                              | Chaque choix fait passer à la salle suivante dans la même action. Un rechargement ne propose donc pas le choix une seconde fois.                                                                                                                                                                                                                                                                                                                                                 | `run-events.ts` (`currentRoom + 1`), `run.ts:2645`                                                                                      |

### Corrigé le 22/12 au matin : double dépense de Pages

Option retenue : **(b), la Bibliothèque tient compte de la partie en cours.** Les achats restent débités en fin de partie, comme avant.

- **Réservation.** `getStartMerchantReservedResources` (`merchant.ts`) calcule ce que chaque partie `IN_PROGRESS` doit encore débiter :
  - tant que le marchand de départ est ouvert, tout son budget, car le joueur peut encore le dépenser ;
  - une fois le marchand quitté, uniquement les achats ;
  - pour une sauvegarde antérieure à ces champs, la même déduction que le chargeur de partie.
- **Bibliothèque.** `getProgressionAction` renvoie le solde dépensable et `reservedResources`. La Bibliothèque affiche « Réservé par l’expédition en cours : … », en FR et en EN. `unlockStoryAction` refuse un déblocage payé avec des ressources réservées, avec un message explicite.
- **Transaction.** `unlockStoryAction` lit la progression et les parties en cours, contrôle puis débite dans **une seule transaction sérialisable**, comme la création et la fin de partie. En cas de conflit, l’une des deux opérations échoue avec une erreur et le joueur peut réessayer. Il n’y a pas de nouvelle tentative automatique.
- **Sauvegardes.** `validateRunSnapshot` refuse un instantané qui :
  - modifie le budget du marchand ;
  - fait baisser une dépense ;
  - rouvre le marchand.

  Un champ absent de l’instantané précédent, comme dans une sauvegarde antérieure au marchand, accepte sa première valeur.

- **Fin de partie.** Le débit ne porte que sur les monnaies de biome. Avant, une clé de compte glissée dans les dépenses, par exemple un drapeau de condition de partie, était aussi décrémentée. `endRunForUser` ignore déjà la valeur envoyée par le client et ne lit que l’instantané confirmé. `mergeSpentResources` prend en plus le maximum des deux, par précaution.
- **Tests.** `start-merchant-double-spend.test.ts`, 11 tests :
  - marchand puis Bibliothèque refusés ;
  - budget entier réservé tant que le marchand est ouvert ;
  - reliquat autorisé, chaque achat débité une seule fois ;
  - instantanés falsifiés refusés ;
  - première sauvegarde d’une ancienne partie acceptée ;
  - débit limité aux monnaies de biome ;
  - aucune réservation sans partie ni après la fin.

  Chaque correctif a été désactivé une fois pour vérifier que ses tests échouent : réservation, débit de la sauvegarde confirmée, validation des instantanés, filtre des monnaies et transaction.

- **Non vérifié** : l’affichage de la mention dans la Bibliothèque sur un vrai compte, faute de base de test.

### Failles trouvées mais non corrigées (hors périmètre ou correctif risqué)

1. **Corrigé le 22/12 au matin, voir plus haut.** Double dépense possible des Pages du marchand de départ (gravité moyenne). Les achats du marchand de départ ne sont pas débités tout de suite. Ils sont retirés **en fin de partie** par `applySpentStartMerchantResources`, avec un plancher à 0 (`run-progression-sync.service.ts`, fonction `applySpentStartMerchantResources`). Pendant ce temps, `unlockStoryAction` (`src/server/actions/progression.ts:418`) ne tient pas compte de la partie en cours. Un joueur peut donc dépenser 100 Pages chez le marchand de départ, dépenser les **mêmes** 100 Pages dans la bibliothèque, puis terminer la partie. Le solde est ramené à `max(0, 0 − 100) = 0` et la seconde dépense est effacée.
   - Corrections possibles (décision humaine) : (a) débiter le marchand de départ au moment de l’achat, côté serveur ; (b) dans `unlockStoryAction`, retirer du solde disponible le `startMerchantSpentResources` de la partie `IN_PROGRESS` ; (c) refuser la fin de partie en cas de découvert.
   - L’accès à la bibliothèque pendant une partie active n’a pas été vérifié dans l’interface.
   - Fichiers : `run-progression-sync.service.ts`, qui appartient à un autre agent, et `progression.ts`, hors de mon périmètre.
2. **Corrigé le 22/12 au matin, voir plus haut.** **`unlockStoryAction` n’est pas transactionnelle (gravité faible à moyenne).** Elle lit, vérifie puis écrit sans comparaison préalable. Deux déblocages simultanés provoquent une écriture perdue : une histoire payée peut disparaître. Une fin de partie validée entre la lecture et l’écriture peut aussi être écrasée, avec perte des Pages gagnées. Ce n’est pas un double crédit, mais une perte. Correctif proposé : une transaction avec un `updateMany` conditionné à l’ancien état.
3. **Victoire non confirmée transformée en abandon.** Si la fin de partie après la victoire finale échoue (réseau) et que le joueur lance une nouvelle partie, `createRunForUser` termine l’ancienne en `ABANDONED` alors que l’état stocké est `VICTORY`. Le multiplicateur d’abandon s’applique et la difficulté suivante n’est pas débloquée. Il n’y a pas de double crédit, c’est une perte pour le joueur. Changement de règle à décider ; je ne l’ai pas modifié.
4. **Limite de 64 Ko de `fetch keepalive`.** Un état mesuré pèse environ 18 Ko au départ et 23 à 29 Ko après 12 combats au premier étage. En fin de partie, avec 3 étages, l’analyse, le point de reprise du marchand et ses `cardDef` complets, il pourrait approcher les 64 Ko. Au-delà, le navigateur refuse l’envoi lors de `pagehide` ou du passage en arrière-plan. Les 2 dernières secondes de jeu seraient alors perdues (retour en arrière cohérent, sans double crédit). **À mesurer sur une partie longue réelle.**
5. Remarque UI hors périmètre : dans un événement avec choix de carte, `PICK_CARD_REWARD` est envoyé avant `APPLY_EVENT` (`SpecialRoomView.tsx:1335`). Si `APPLY_EVENT` était refusé par `canApply`, la carte resterait acquise sans paiement. Ce cas n’a pas été observé.

### Prochaine action

Vérifier sur téléphone : fermeture pendant les récompenses, mode avion pendant un achat, deux onglets, et taille d’un état en fin de partie (point 4). Vérifier aussi la mention « Réservé par l’expédition en cours » dans la Bibliothèque, sur un compte de test.

---

## DATA-01 · Mesures durables — statut : **partiel**

Le code et les tests sont faits. L’écran d’administration n’est pas encore branché. La conservation des résultats de simulation n’a pas été traitée.

### Fait

- **Lecture tolérante** : `parseRunAnalyticsLenient` (`src/game/schemas/analytics.ts`) ne rejette jamais tout un résumé. Elle conserve chaque champ lisible ainsi que chaque entrée valide de `combats` et `rewardOffers`, puis complète le reste par les valeurs par défaut. Elle indique `complete` et `droppedFields`. Les cas `null`, `undefined`, texte, nombre et tableau sont testés.
- **Cohortes** (`analytics-cohorts.ts`) :
  - Avant, une ligne illisible ou `analytics: null` était **retirée en silence** du nombre de parties et du taux de victoire. Elle est maintenant comptée, avec un compteur `incompleteAnalytics`.
  - La première partie (`totalRunsAtStart === 0`, carte guidée et élite imposée) forme sa propre catégorie « 1re partie ». La catégorie suivante devient « 1–4 runs ».
  - La source (« sans condition », « avec condition », « mode infini ») est ajoutée **seulement si** la ligne fournit `runConditionId`. Le libellé actuel ne change pas pour les appels existants.
  - Les règles (`rulesVersion`), la difficulté, la progression (histoires et expérience) et le héros étaient déjà séparés.
- **Correctif de fin de partie** : le `RunSummary` d’une ancienne partie héritait de `damageMetric: "NET_HP_LOSS"` par `DEFAULT_RUN_ANALYTICS`, alors que ses compteurs ne suivaient pas cette mesure. La mesure de la partie elle-même est maintenant conservée (`run-lifecycle.service.ts:208`), sur le même principe que `rulesVersion`. Le cas est testé.
- **Biais documenté** : `deriveRunBuildArchetype` compte les cartes de départ. Un deck de départ seul est classé « draw » pour la Bibliothécaire et « armor » pour le Griot, ce qui fausse `buildArchetype` pour les défaites précoces. Deux `it.fails` dans `run-analytics.test.ts` décrivent ce comportement. Je ne l’ai pas corrigé : la colonne `buildArchetype` n’a pas de version, et changer le classement mélangerait anciennes et nouvelles étiquettes dans `/admin/stats`.

### Limites et prochaines actions (hors périmètre)

- `src/app/admin/stats/page.tsx` : ajouter `runConditionId: true` au `select` des lignes de télémétrie. Remplacer `RunAnalyticsSchema.safeParse` par `parseRunAnalyticsLenient` pour les totaux. Afficher `incompleteAnalytics` dans `CohortTable.tsx`.
- La « source » ne distingue pas les comptes de test ou d’administration des joueurs. Il faudrait le rôle de l’utilisateur dans la requête.
- `unlockedStoryCount` est mesuré en **fin** de partie, pas au début.
- Pour exclure les cartes de départ du classement d’archétype, il faut d’abord décider comment versionner la colonne.
- La conservation des résultats individuels des futures séries de simulation, avec un nom de fichier unique, n’a pas été traitée, conformément à la consigne d’arrêt.

# Passe de nuit du 22 décembre 2026 · Tickets traités directement

[Synthèse de la passe](README.md) · [Liste de travail](../TODO.md)

Référence de départ : `27d1eba` avec les 56 fichiers modifiés non commités de la session BAL-00. Avant toute modification, TypeScript et la suite complète passaient : **826 tests dans 75 fichiers**. Rien n'a été commité.

## TXT-01 · Textes FR/EN (partiel)

**Méthode.** Commande `npx tsx --no-cache scripts/audit-progress-and-text.ts text` ([sortie](txt01-audit-text.log)). Cet audit vérifie la parité des clés et des variables. Il ne voit pas les noms repris du catalogue. Un script ponctuel a donc listé les cartes sans nom dans chaque langue.

**Constats.**

- Clés FR/EN en parité (2 741), aucune variable incohérente ni texte corrompu.
- 32 cartes de héros (Scribe, Bibliothécaire, Griot, Fou) avaient un nom **français dans l'interface anglaise** : Tracé Tranchant, Marque-Page, Danse des Esprits, Pacte Final…
- 4 cartes avaient un nom **anglais dans l'interface française** : `recursive_scratch` et les trois cartes du Chevalier-Aigle.
- Les 40 cartes du bestiaire s'affichaient toujours en anglais (« Draugr Dossier », « Valkyrie Trophy »).
- Une partie des textes français est saisie sans accents : noms de cartes (« Defi du heros », « Malediction du pharaon »), descriptions de reliques, capacités ennemies, et une grande partie de `fr.ts` (« expedition » ×54, « degats » ×63, « a votre » ×18).
- L'historique des parties (`/runs`) contournait la traduction des cartes.

**Corrections.**

- `en.ts` : 28 noms anglais ajoutés. `marque_page` devient « Page Marker » pour ne pas se confondre avec la relique « Bookmark ».
- `fr.ts` : 27 noms de cartes accentués ou corrigés, 4 noms ajoutés. « Ward Ancestral » devient « Protection Ancestrale ». « Hexe de vulnérabilité » devient « Maléfice de vulnérabilité ».
- `card-text.ts` : le nom d'une carte du bestiaire est composé à partir du nom d'ennemi traduit, avec les clés `bestiary.cardDossier` et `bestiary.cardTrophy` en FR et en EN. Exemple : « Dossier : Draugr ».
- `RunHistoryClient.tsx` : l'historique utilise maintenant `localizeCardName`.
- Accents restaurés dans 95 descriptions de reliques (`relic-text-resources.ts`), 47 capacités ennemies et 2 capacités d'alliés. Pour `library_archivist_eye`, « Exhautee » devient « Épuisée » : l'étiquette de la relique est EXHAUST.
- Outil ponctuel `scripts/tmp-nuit/apply-accents.ts`, supprimé avant le commit du 22/12. Il ne modifiait que le contenu des chaînes : ni clés ni `{{variables}}`. Il n'utilisait que des mots dont la forme accentuée existe déjà dans les textes du jeu. Les cas ambigus ont été écartés à la main : a/à, ou/où, marche/marché, applique/appliqué, termine/terminé…
- Tests : nouveau fichier `src/lib/i18n/card-names.test.ts` (3 tests). Trois attentes de `entity-text.test.ts` qui figeaient l'ancien texte sans accent ont été mises à jour.

**Reste à faire.** La même passe d’accents sur `src/lib/i18n/messages/fr.ts` n’a pas été faite : d’autres agents modifiaient ce fichier et la passe a été arrêtée avant. Seules les dix scènes du Scribe ont été accentuées à la main le 22/12 au matin (78 corrections), car l’outil les aurait laissées à moitié accentuées. L’outil ayant été supprimé, il faudra le recréer sur le même principe ou corriger à la main, avec une relecture des cas ambigus. Une relecture humaine reste nécessaire pour les tournures, les coûts, les cibles et les durées. « Inhabituel », pour la rareté UNCOMMON, sonne faux. « Peu commune » serait plus naturel. Ce changement est laissé à décider.

## TECH-02 · Composants historiques (mesure actualisée)

- `npm.cmd run antd:first:check` **échouait déjà sur le commit `27d1eba`** : [journal](tech02-antd-check.log). La référence date de mars 2026. Le découpage du combat a déplacé les boutons de `CombatView.tsx` (26) vers `combat-desktop-grid`, `combat-mobile-grid`, `combat-overlays` et `combat-player-zone`. Le contrôle compte un fichier nouveau comme une régression.
- Mesure du 22/12 : **37 primitives brutes**, contre 109 dans la référence. On compte **33 primitives dans 21 fichiers de production**, plus 4 dans des fichiers de test.
- Correctif : `scripts/check-antd-first.mjs` ignore désormais les fichiers `*.test.tsx` et `*.spec.tsx`.
- Le contrôle reste en échec. Prochaine action : après revue, lancer `npm.cmd run antd:first:update-baseline` pour figer la mesure actuelle, puis migrer écran par écran.

## REJ-05 · Fin de partie (revue de code, partiel)

Fichier examiné : `src/app/game/_components/run-end/RunOutcomeScreen.tsx`.

- **Corrigé.** La rareté des cartes et reliques débloquées apparaissait en anglais brut (« UNCOMMON », « RARE ») dans les deux langues. Elle passe maintenant par `gameCard.rarity.*`, comme sur les autres écrans. Les reliques de boss affichent encore « BOSS » faute de clé. Ce problème est commun à tous les écrans qui utilisent la même clé.
- **Constaté, non modifié.** La cause d'une défaite se limite au type de rencontre (normale, élite ou boss) et à l'étage. Ni l'ennemi ni les PV d'entrée ne sont nommés. L'écran montre ce que le joueur conserve : ressources et déblocages. Il ne dit pas ce qu'il peut tenter ensuite, par exemple une histoire désormais achetable.
- **Piste à valider.** Afficher une seule ligne « Vous pouvez maintenant débloquer : X » si les ressources du compte le permettent. Il faudrait transmettre l'état méta depuis `page.tsx`. Cet ajout n'ouvre aucun écran obligatoire.
- Le titre apparaît deux fois (badge et titre) et l'étage figure à la fois en pastille et en carte. C'est sans gravité.

## META-01 / META-04 · Coûts des histoires (calcul statique)

Commande : `AUDIT_OUT=docs/passe-nuit-2026-12-22/meta-audit npx tsx --no-cache scripts/audit-progress-and-text.ts meta`. Résultat : 45 histoires, aucun cycle ni prérequis manquant ([meta.json](meta-audit/meta.json)). Le dossier de sortie est désormais réglable par `AUDIT_OUT` dans `audit-progress-and-text.ts` et `audit-assets.ts`. Les preuves datées d'octobre ne sont plus écrasées. Un fichier d'octobre réécrit par erreur pendant cette passe a été restauré.

Les coûts propres sont exprimés en combats ordinaires du premier étage, sans autre dépense.

| Palier | Bibliothèque                  | Autres biomes                                                                |
| ------ | ----------------------------- | ---------------------------------------------------------------------------- |
| 1      | 6 à 8 combats (11 à 16 Pages) | 11 à 16 combats                                                              |
| 2      | 13 à 15 combats               | 22 à 30 combats                                                              |
| 3      | 42 combats                    | 74 à 86 combats, plus les paliers 2 requis et une ressource d'un autre biome |

La première histoire, « Encyclopédie du savoir » (11 Pages), demande environ 6 combats. Le palier 3 d'un biome autre que la Bibliothèque demande de l'ordre de 130 à 140 combats ordinaires, prérequis compris. Les élites (×1,35), les boss (×2,2) et les étages supérieurs réduisent ce chiffre. **Ce calcul ne prédit pas des sessions humaines.** Il faut maintenant mesurer le rendement réel d'une partie, victoire puis défaite, pour META-01 et META-04.

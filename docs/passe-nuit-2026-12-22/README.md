# Passe autonome du 22 décembre 2026

[Liste de travail](../TODO.md) · Référence `27d1eba` avec les modifications non commitées de BAL-00 · **Rien n'est commité**

Six agents ont travaillé en parallèle sur des lots distincts, plus un coordinateur. La passe a été arrêtée sur demande après les tickets en cours. Les tickets optionnels n'ont pas été lancés. La machine s'est mise en veille pendant la nuit, ce qui fausse certaines durées dans les journaux.

Le 22/12 au matin, les décisions ont été tranchées, puis une revue de l'ensemble a été faite avant le commit (voir plus bas).

**Vérification finale (22/12 au matin) :** TypeScript sans erreur, **946 tests réussis dans 83 fichiers**, contre 826 dans 75 fichiers au départ. ESLint sans erreur. Le build de production n'a pas été lancé, par précaution : `.env` pointe vers la base distante. Les vérifications en navigateur sont émulées, pas faites sur appareil physique.

## Résultats par ticket

| Ticket                 | Statut           | Résultat principal                                                                                                                                                                                                                          | Compte rendu                                        |
| ---------------------- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| VIS-04a                | Fait             | À 390 × 844, 2 offres sur 3 lisibles, 0 variante encrée sur 2, troisième carte hors écran                                                                                                                                                   | [VIS](VIS.md)                                       |
| VIS-04b                | Fait             | Présentation compacte sur téléphone : 3/3 visibles en FR et EN, choix attribué une seule fois. La page d'aperçu des captures a été supprimée ensuite                                                                                        | [VIS](VIS.md)                                       |
| VIS-04c                | Partiel          | Bon à 390, 844 × 390 et 1 440. À 568 × 320, 2 offres sur 3 seulement                                                                                                                                                                        | [VIS](VIS.md)                                       |
| VIS-06a                | Analyse seule    | Plan de tests écrit, aucun code                                                                                                                                                                                                             | [VIS](VIS.md)                                       |
| BAL-03a                | Fait             | Le simulateur ne proposait jamais la Bibliothèque en D1–D5. Nouvelle option `--biomes` : `game` par défaut depuis le 22/12 au matin, `legacy` pour rejouer les anciennes séries                                                             | [BAL-03](BAL-03.md)                                 |
| BAL-03b                | Fait             | Comptes cohérents. Pouvoir 1 seulement de D1 à D5, Pages figées, profils sans version de règles                                                                                                                                             | [BAL-03](BAL-03.md)                                 |
| BAL-04a/b              | Faits sur un cas | Finale Koschei. Avec un pilote qui prépare son attaque, la défaite devient une victoire (7 PV)                                                                                                                                              | [BAL-04](BAL-04.md)                                 |
| BAL-04c                | Fait             | 60 départs par voie. Hypothèse du pilote écartée : une seule finale nette gagnée par voie. Les leviers sont la survie avant la finale, où meurt environ la moitié des départs, et la riposte du boss. Koschei n'est battu qu'une fois sur 6 | [BAL-04](BAL-04.md)                                 |
| NAR-02a/b/d            | Faits (tests)    | Mémoire du Scribe entre parties. La scène 2 rappelle la réponse à la scène 1. 3 bugs corrigés la nuit, 2 le matin. Règles confirmées                                                                                                        | [NAR-02](NAR-02.md)                                 |
| NAR-02c                | Partiel          | Analyse statique des paliers seulement                                                                                                                                                                                                      | [NAR-02](NAR-02.md)                                 |
| TECH-03                | Partiel          | Double envoi concurrent corrigé, 39 tests d'aller-retour de sauvegarde. Double dépense de Pages corrigée le matin. Reste le contrôle sur téléphone                                                                                          | [TECH-03](TECH-03_DATA-01.md)                       |
| DATA-01                | Partiel          | Lecture tolérante, parties illisibles comptées, mauvais `damageMetric` corrigé                                                                                                                                                              | [TECH-03](TECH-03_DATA-01.md)                       |
| REJ-02                 | Fait             | Le marchand est toujours en salle 8 : aucun embranchement n'y donne un accès exclusif. 85 % des embranchements changent quelque chose                                                                                                       | [Statistiques](STATS-RENCONTRES-ROUTES-RELIQUES.md) |
| BAL-05, REJ-03, REL-01 | Partiels         | Une seule série (D2, Scribe Encre). Combats ordinaires très courts et sûrs                                                                                                                                                                  | [Statistiques](STATS-RENCONTRES-ROUTES-RELIQUES.md) |
| TXT-01                 | Partiel          | Noms de cartes FR/EN, bestiaire, accents des reliques, des capacités et des dix scènes du Scribe. Le reste de `fr.ts` n'est pas traité                                                                                                      | [Coordination](COORDINATION.md)                     |
| TECH-02                | Mesure           | 33 primitives dans 21 fichiers de production. Le contrôle échouait déjà sur `27d1eba`                                                                                                                                                       | [Coordination](COORDINATION.md)                     |
| REJ-05                 | Partiel          | Rareté traduite sur l'écran de fin. Aucune piste « quoi tenter ensuite »                                                                                                                                                                    | [Coordination](COORDINATION.md)                     |
| META-01/04             | Calcul statique  | Palier 3 hors Bibliothèque : environ 130 à 140 combats ordinaires équivalents                                                                                                                                                               | [Coordination](COORDINATION.md)                     |

## Décisions tranchées le 22/12 au matin

1. **Double dépense de Pages (TECH-03) : corrigée.** La Bibliothèque ne peut plus dépenser ce que la partie en cours doit encore débiter. Tant que le marchand de départ est ouvert, tout son budget est réservé ; ensuite, seulement ses achats. La Bibliothèque affiche ces ressources comme réservées. Le déblocage d'une histoire se fait dans une transaction sérialisable. Le serveur refuse aussi une sauvegarde qui ferait reculer l'état du marchand. 11 tests.
2. **Mémoire du Scribe (NAR-02) : règles de la nuit conservées.** Leurs raisons sont dans [NAR-02](NAR-02.md). Une réponse au Scribe est maintenant sauvegardée tout de suite, et le tirage de repli ne repropose plus ses scènes. Les rappels ont été relus et les accents des dix scènes rétablis.
3. **Simulateur (BAL-03a) : `--biomes game` est la valeur par défaut.** Les séries antérieures au 22/12, dont `docs/bilan-2026-12-18`, se rejouent avec `--biomes legacy`.
4. **Pilote (BAL-04) : hypothèse vérifiée sur 60 départs par voie, puis écartée.** Aucune carte ni aucun pilote n'a été modifié.
5. **Page `/dev/rewards-preview` : supprimée**, car rien ne l'utilisait. Elle n'avait jamais été commitée.

**Reste à décider :** la rareté UNCOMMON. « Inhabituel » pourrait devenir « Peu commune ».

## Revue avant commit (22/12 au matin)

Toutes les modifications non commitées ont été relues, BAL-00 compris. Quatre points relevés, tous traités :

| Point                        | Constat                                                                                                                                                                                                                                                                | Suite                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| Force des ennemis            | Depuis BAL-00, la Force d'un ennemi s'ajoute à tous ses coups. C'est voulu, et documenté dans le bilan du 18/12. Effet de bord : en posture de Mort, Hel convertit le Saignement du joueur en dégâts et y ajoutait sa Force, alors que l'aperçu annonce Saignement × 3 | Corrigé : la conversion ignore la Force, comme les dégâts bonus. Un test vérifie que les dégâts infligés égalent l'aperçu |
| Onglets de Marge             | Le premier jeu d'une carte encrée donne au Scribe son Armure d'ouverture. La relique comptait alors la carte comme « donnant de l'Armure » et ne s'armait pas. Le cas est réel : la relique s'achète chez le marchand                                                  | Corrigé, avec un test                                                                                                     |
| Champs du marchand de départ | Une sauvegarde pouvait effacer les achats, changer le budget ou rouvrir le marchand, et contourner la réservation                                                                                                                                                      | Corrigé : ces champs n'avancent que dans un sens. Les anciennes sauvegardes restent acceptées                             |
| `unlockStoryAction`          | Lecture, contrôle et écriture sans transaction                                                                                                                                                                                                                         | Corrigé : transaction sérialisable                                                                                        |

Corrections annexes trouvées en vérifiant :

- le débit de fin de partie ne porte plus que sur les monnaies de biome ;
- `analyze-finales.mjs` ne comptait les rejeux que dans le premier lot de chaque voie. Les synthèses BAL-04c ont été régénérées ;
- ESLint prenait une fonction de `trace-finale.ts` pour un hook React. Elle a été renommée.

Les balayages ennemis contre les alliés comptent aussi la Force depuis BAL-00. Comme l'aperçu ne les affiche pas, aucune valeur affichée n'est contredite : ils restent tels quels.

## Anomalies relevées sans correction

- Après un rechargement en fin d'étage 1, `recoverPendingBiomeChoices` propose toujours `[LIBRARY, x]`. Le tirage normal choisit deux biomes au hasard parmi neuf ([BAL-03](BAL-03.md)).
- Les biomes des étages 2 et 3 dépendent du RNG du reducer, consommé par toutes les actions. Une même graine peut donc donner un autre trajet ([BAL-03](BAL-03.md)).
- Une victoire non confirmée devient un abandon dans `createRunForUser`. L'état de fin de partie est proche de la limite de 64 Ko de `fetch keepalive` ([TECH-03](TECH-03_DATA-01.md)).
- L'archétype de build compte les cartes de départ ([DATA-01](TECH-03_DATA-01.md)).
- Le pilote acheteur de la montée simulée dépense les Glyphes au lieu d'économiser pour le pouvoir 2 ([BAL-03](BAL-03.md)).

## Points techniques à connaître

- `scripts/simulate.ts` tire désormais les biomes comme le jeu. Les copies `scripts/trace-finale.ts` et `outils/sim-traces.ts` partent de la version précédente : elles ne se comparent qu'à `simulate.ts --biomes legacy`. La fidélité de `trace-finale.ts` a été revérifiée sur 60 départs.
- Les outils ponctuels de la passe de texte (`scripts/tmp-nuit/`) ont été supprimés avant le commit. Leur travail est appliqué, et leur méthode est décrite dans [Coordination](COORDINATION.md).
- Les captures VIS ont été prises avec un Chromium Playwright installé hors du dépôt.
- `AUDIT_OUT` permet de choisir le dossier de sortie de `audit-progress-and-text.ts` et `audit-assets.ts`.
- Le contrôle `antd:first:check` échoue toujours, comme sur `27d1eba`. Sa référence n'a pas été régénérée (TECH-02).

# Rencontres, itinéraires, rythme et reliques — passe de nuit du 22/12/2026

Tickets traités : **REJ-02** (fait), **BAL-05** (partiel), **REJ-03** (partiel), **REL-01** (partiel, non entamé au-delà de l'outillage). Aucun fichier de `src/` ni de `scripts/` n'a été modifié. Aucun appel réseau ni base de données.

La passe a été arrêtée à la demande de l'utilisateur après la première série simulée. Les dix autres séries prévues n'ont pas été lancées (voir « Reprise »).

## Outils créés

Tous les outils sont dans `docs/passe-nuit-2026-12-22/outils/`.

| Fichier                       | Rôle                                                                                                                                                       |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `analyse-itineraires.ts`      | REJ-02. Génère des cartes d'étage avec `generateFloorMap` (fonction pure). Pour chaque embranchement, il compare risque, récompense et accès des branches. |
| `analyse-rangees.ts`          | REJ-02. Composition de chaque rangée de la carte : 400 cartes, D2, étage 2.                                                                                |
| `analyse-histoires-biomes.ts` | REJ-02. Bonus permanents et coûts des histoires, par biome.                                                                                                |
| `sim-traces.ts`               | Copie instrumentée de `scripts/simulate.ts`, faite à partir de la version du 22/12 à 08 h 50, md5 `20d8916a…`, avec la règle `--biomes` d'un autre agent.  |
| `analyse-traces.ts`           | BAL-05, REJ-03 et REL-01. Lit les JSON de `sim-traces.ts` et imprime les tableaux avec leurs dénominateurs.                                                |
| `lancer-series.sh`            | Liste des onze séries prévues, interrompue après la première.                                                                                              |

Détail de `sim-traces.ts` :

- **Ce qu'il enregistre** : par combat, la taille du groupe, les intentions du tour 1, les dégâts annoncés, une recherche bornée des PV minimaux perdus au tour 1, et les pertes de PV et les PV ennemis à chaque tour. Par partie, il garde les embranchements, les offres et prises de cartes et de reliques, les retraits et l'état en fin d'étage.
- **Même tirage que l'original** : l'instrumentation n'utilise que des générateurs aléatoires isolés. Contrôle fait sur 3 parties en D5 : résultats identiques à `scripts/simulate.ts` (`IDENTIQUE`).

## REJ-02 · Itinéraires — **fait**

**Méthode.**

- **Corpus** : 7 200 cartes générées. Cela fait 400 graines par configuration, sur D0, D2 et D5, aux étages 1, 2 et 3, sans condition puis avec `eventful_routes` (condition sans marchand).
- **Embranchement** : une salle d'où partent au moins deux salles. Pour chaque branche, je calcule par programmation dynamique tout ce qui reste possible jusqu'au pré-boss : nombre minimal et maximal d'élites, de combats, d'événements et de repos ou ateliers, salles atteignables et salles garanties.
- **Les quatre différences mesurées** :
  - **risque** : les élites possibles diffèrent entre les branches, ou une seule branche mène directement à un élite ;
  - **récompense** : le nombre maximal d'élites ou d'événements diffère ;
  - **accès exclusif** : le marchand, le repos ou l'atelier n'est atteignable que par une partie des branches ;
  - **verrouillant** : l'accès exclusif ou les élites possibles diffèrent.
- **Embranchement cosmétique** : il ne présente aucune de ces différences, ni de type de salle immédiat.

```
npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/analyse-itineraires.ts 400 docs/passe-nuit-2026-12-22/stats-itineraires.json
npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/analyse-rangees.ts
npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/analyse-histoires-biomes.ts
```

Preuves : `stats-itineraires.json`, `stats-itineraires.txt` (une ligne par configuration) et `stats-itineraires-rangees.txt`.

**Résultats sans condition** : 3 600 cartes, aucune carte de repli, 43 277 embranchements.

| Mesure                                                                        |                                                                                  Valeur |
| ----------------------------------------------------------------------------- | --------------------------------------------------------------------------------------: |
| Embranchements par carte / chemins par carte / identités de chemin distinctes |                                                                      12,0 / 61,9 / 20,0 |
| Embranchements qui changent quelque chose                                     |                                                                  36 922/43 277 (85,3 %) |
| … dont risque (élites)                                                        |                                                                  20 558/43 277 (47,5 %) |
| … dont récompense (élites ou événements possibles)                            |                                                                  31 310/43 277 (72,3 %) |
| … dont accès exclusif au marchand, au repos ou à l'atelier                    |                                                                  17 709/43 277 (40,9 %) |
| Accès exclusif au **marchand**                                                |                                                                      **0/43 277 (0 %)** |
| Accès exclusif au repos / à l'atelier                                         |                                                        10 725 (24,8 %) / 9 009 (20,8 %) |
| Décisions verrouillantes                                                      |                                                                  29 733/43 277 (68,7 %) |
| Cosmétiques (aucune différence)                                               | 6 355/43 277 (14,7 %), dont 2 534 (5,9 %) combat contre combat à groupes de même taille |
| Branches qui reconvergent dès la salle suivante, même type de salle           |                                                                   5 644/43 277 (13,0 %) |
| Embranchements par chemin parcouru : total / utiles / risque / accès          |                                                               6,25 / 5,50 / 3,12 / 2,27 |
| Chemins avec 0 / 1 / ≥ 2 élites                                               |                                                  35,6 % / 45,1 % / 19,3 % (sur 222 795) |
| Chemins sans repos ni atelier                                                 |                                                                   5 431/222 795 (2,4 %) |

Les chiffres varient très peu entre D0, D2 et D5 ou d'un étage à l'autre : la part des embranchements utiles reste entre 84,7 % et 85,8 %. La difficulté ne change que les ennemis, pas la topologie.

**Constats.**

1. **Le marchand n'est jamais un choix de route.**
   - Sur 3 600 cartes, toute la profondeur 8 est occupée par des marchands (400/400 dans `analyse-rangees.ts` : `MMM` ou `MMMM`).
   - Les 222 795 chemins passent par **exactement un marchand, toujours en salle 8** : aucun chemin avec un marchand avant la salle 8, aucun avec deux marchands.
   - Origine dans le code : `assignGraphRoomTypes` place un marchand en profondeur 8 sur chacune des voies SAFE, BALANCED, GREEDY et WILD. De plus, `isValidFloorMapCandidate` exige un premier marchand au plus tard en salle 8.
   - Les embranchements ne changent donc jamais l'accès au marchand, seulement le moment où on y arrive avec plus ou moins d'or.
2. **Le cas « départ sans marchand » est la règle.**
   - Les salles 1 à 7 de chaque étage n'ont jamais de marchand. L'or des premiers combats ne peut pas être dépensé avant la mi-étage.
   - Avec `eventful_routes`, la rangée 8 devient atelier ou événement. Les 219 322 chemins n'ont alors aucun marchand. Les autres mesures sont presque inchangées : 87,5 % d'embranchements utiles et 22,2 identités de chemin par carte, contre 20,0 sans condition.
3. **Le risque se décide entre les salles 0 et 10.** Au-delà de la salle 10, aucun embranchement ne change les élites (0 sur 5 389 en salles 11 et 12). La fin d'étage ne départage que repos, atelier et événement.
4. **L'embranchement de départ est toujours utile** (3 598/3 600). Environ 13 % des embranchements reconvergent aussitôt avec le même type de salle. Pour le joueur, ce sont des choix sans enjeu.
5. **Ce que voit le pilote.** Dans la série D2 simulée, 331 des 833 embranchements rencontrés (39,7 %) n'offrent que des salles du même type, dont 251 combat contre combat. Les 180 marchands visités étaient tous en salle 8.
6. **Destinations choisies pour un seul déblocage** : lecture de `histoires.ts` par `analyse-histoires-biomes.ts`, sans mesure de comportement.
   - Les pouvoirs 2 et 3 (`UNLOCK_POWER_SLOT`) et `EXTRA_INK_MAX` n'existent qu'en Égypte, pour 30 puis 86 Glyphes et 14 Pages.
   - Autres bonus propres à un seul biome :
     - `STARTING_FOCUS` (Lovecraft) ;
     - `RELIC_DISCOUNT` et `EXTRA_CARD_REWARD_CHOICES` (Grèce) ;
     - `EXTRA_DRAW` et `FREE_UPGRADE_PER_RUN` (Bibliothèque) ;
     - `SURVIVAL_ONCE` (Viking) ;
     - `HEAL_AFTER_ELITE_OR_BOSS` (Celtique).
   - Pour viser les pouvoirs, l'Égypte devient de fait une destination obligatoire. Cela rejoint META-02.

**Limites.**

- La mesure porte sur la topologie et les types de salle, pas sur la valeur réelle d'un événement ou d'un groupe d'ennemis.
- L'écart entre deux combats ordinaires n'est compté que par la taille du groupe.
- Le « deck aléatoire » (`chaos_draft`) ne modifie pas la carte et n'a pas été testé. Les conditions à chemin unique (`single_path`, `merciless_routes`, etc.) n'ont par construction aucun embranchement.

**Recommandations.**

- Rendre l'accès au marchand dépendant de la route, par l'une de ces options :
  - un marchand sur deux ou trois voies seulement, entre les salles 5 et 10 ;
  - un marchand précoce, entre les salles 3 et 5, sur une seule voie.
- Supprimer ou différencier les embranchements qui reconvergent aussitôt avec le même type de salle.
- Si le choix du marchand est rendu possible, garder la contrainte « au moins un marchand par chemin » ou la remplacer par « au moins un marchand atteignable ».

**Prochaine action** : prototype hors du code de production, dans `analyse-itineraires.ts`, qui retire le marchand de la voie SAFE ou GREEDY. Mesurer ensuite l'accès exclusif au marchand et le taux de cartes valides.

## BAL-05 · Rencontres ordinaires — **partiel**

**Méthode.** Série de `sim-traces.ts` analysée avec `analyse-traces.ts`. Seule la série **D2 · Scribe · Encre · méta strong · 60 parties** a été produite. Les séries D5 et les trois autres héros n'ont pas été lancées après la demande d'arrêt.

```
npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/sim-traces.ts 60 2 null scribe strong nuit2212 --build ink --json docs/passe-nuit-2026-12-22/stats-sim-d2-scribe-ink.json
ANALYSE_OUT=docs/passe-nuit-2026-12-22/stats-analyse-traces.md npx tsx --no-cache docs/passe-nuit-2026-12-22/outils/analyse-traces.ts docs/passe-nuit-2026-12-22/stats-sim-d2-scribe-ink.json
```

Preuves : `stats-sim-d2-scribe-ink.json` (traces complètes, 4,4 Mo), `stats-sim-d2-scribe-ink.txt` (sortie console) et `stats-analyse-traces.md` (tableaux).

**Résultats en D2, Scribe Encre** : 59/60 victoires, une seule mort contre Koschei, boss de l'étage 3. 1 409 combats ordinaires et **0 mort en combat ordinaire**.

| Taille  | Rencontres | Morts | Perte PV moyenne (% PV max) | Perte réelle T1 | Dégâts bruts annoncés T1 | Tours |
| ------- | ---------: | ----: | --------------------------: | --------------: | -----------------------: | ----: |
| Solo    |        163 | 0/163 |                 0,1 (0,1 %) |             0,1 |                      8,0 |   1,1 |
| Duo     |        521 | 0/521 |                 1,2 (1,3 %) |             1,3 |                     16,9 |   1,7 |
| Trio    |        507 | 0/507 |                 2,4 (2,5 %) |             2,3 |                     34,0 |   2,2 |
| Quatuor |        218 | 0/218 |                 3,2 (3,3 %) |             2,2 |                     46,1 |   2,5 |

- **Répartition des tailles par étage.** Étage 1 : 163 solos, 263 duos, 30 trios, aucun quatuor. Étage 2 : 258 duos, 192 trios, 31 quatuors. Étage 3 : 285 trios, 187 quatuors, plus aucun solo ni duo.
- **Intentions du tour 1** : 95,6 % d'attaques (3 438/3 598 ennemis), 4,4 % de gardes. Tous les membres attaquent dès le tour 1 dans 89,6 % des duos, 85,8 % des trios et 87,2 % des quatuors.
- **Écart entre annonce et dégâts subis.** Au tour 1, un quatuor de l'étage 3 annonce 48,4 PV bruts. Le pilote n'en perd que 2,6, parce qu'il pare avec l'Armure, ses pouvoirs et des éliminations. En D2 avec méta strong, la menace annoncée est spectaculaire, mais presque entièrement parable.
- **Diversité des groupes.** Étage 1 : 115 compositions distinctes sur 456 rencontres. Étage 2 : 166 sur 481. Étage 3 : 150 sur 472. La composition la plus fréquente apparaît au plus 16 fois.
- **Autres combats** : élites 0 mort sur 161, pré-boss 0 sur 169, boss 1 sur 180.

**Limite importante sur les « dégâts inévitables ».**

- La série a été lancée avec une première version de la recherche, qui ignorait les pouvoirs d'Encre, les variantes encrées et les potions.
- Le « minimum inévitable » de cette série est donc une **borne haute inutilisable**. Il est supérieur à la perte réelle du pilote : 27,0 contre 2,2 pour les quatuors.
- `sim-traces.ts` a été corrigé ensuite (pouvoirs, variantes encrées et borne par le jeu du pilote), mais la version corrigée n'a tourné que sur une partie de contrôle.
- Ne pas citer la colonne « Min. inévitable » de `stats-analyse-traces.md` pour cette série.

**Autres limites.**

- Une seule série, en D2, sans aucune mort ordinaire. Le rapport entre morts et rencontres de chaque taille n'est pas informatif à ce niveau.
- Le pilote choisit ses routes au hasard et ne joue pas comme un humain.

**Recommandations et prochaine action.** Relancer avec la version corrigée de `sim-traces.ts` au moins D5 × quatre héros, puis D2 pour les trois autres héros. Les commandes sont dans `outils/lancer-series.sh` : 60 parties par série, environ 10 minutes chacune en D5. Vérifier ensuite la répartition des morts par taille et la présence de trios au premier étage.

## REJ-03 · Rythme et longueur (partie simulable) — **partiel**

Même série et mêmes preuves que BAL-05 (D2 · Scribe · Encre, 60 parties).

| Étage | Parties | Combats par partie | Tours par partie | Tours par combat ordinaire | Tours par boss | Deck en fin d'étage |
| ----- | ------: | -----------------: | ---------------: | -------------------------: | -------------: | ------------------: |
| 1     |      60 |               10,5 |             18,4 |                        1,4 |            3,7 |                19,8 |
| 2     |      60 |               10,8 |             23,1 |                        2,0 |            3,7 |                28,7 |
| 3     |      60 |               10,7 |             26,9 |                        2,4 |            3,7 |                   — |

- **Durée et taille du deck.** Une partie dure environ 32 combats et 68,5 tours. Le deck final atteint 37,7 cartes sur les 59 victoires. Les victoires durent 70 tours en médiane (p10 56, p90 82).
- **Cartes acceptées, refusées, retirées.**
  - Sur 1 918 offres de cartes, 1 588 ont été prises.
  - Les 330 refus correspondent tous à une relique d'élite ou de pré-boss préférée à la carte, car le pilote ne refuse jamais une carte autrement.
  - 37 retraits, tous de Statut ou Malédiction chez le marchand, sur 60 parties.
  - **Conséquence** : le pilote grossit son deck d'environ 26 cartes par partie. La taille finale reflète sa politique, pas un choix humain.
- **Combats gagnés d'avance qui s'éternisent : aucun.**
  - Aucun combat ordinaire gagné n'a duré 6 tours ou plus avec moins de 10 % de PV perdus (0/1 409).
  - En revanche, 846 des 2 759 tours ordinaires gagnés (30,7 %) sont des tours « sans enjeu » en fin de combat, sans aucune perte de PV avant le coup final.
  - En D2 avec méta strong, les combats ordinaires sont **trop courts et trop sûrs plutôt que trop longs** : 1,4 à 2,4 tours et 0,1 à 3,3 % des PV.
- **Trois parties types.**
  - **Victoire courte**, graine `nuit2212-21` : 50 tours sur 32 combats.
  - **Victoire longue**, graine `nuit2212-58` : 92 tours. L'étage 3 en compte 42, et le boss Ra Avatar est battu avec 3 PV restants.
  - **Défaite tardive**, graine `nuit2212-48` : 72 tours, puis mort contre Koschei, de 99 PV à 0 en 5 tours.
  - Toute la tension de cette série se concentre sur les boss.

**Limites.**

- La durée réelle et le temps de lecture ne sont pas mesurables par simulation. Il faut des parties humaines (QA-03 et DATA-01).
- Il n'y a ni série D5, ni autres héros, ni défaite précoce pour comparer.

**Prochaine action** : séries D5 avec la version corrigée, en cherchant les combats longs dans les voies Armure et Pioche, signalées à 161 et 200 tours par victoire dans `bilan-2026-12-18/RENCONTRES.md`.

## REL-01 · Reliques dominantes — **partiel (outillage seulement)**

Les séries dédiées n'ont pas été lancées : D5 avec méta strong, puis méta `none` avec `--full-collection`. Dans la seule série D2 Scribe :

- `bookmark`, `arcane_reservoir`, `philosophers_tome` et `eternal_flow` n'ont **jamais été proposées** (0 offre).
- `spectral_inkwell` a été offerte dans 44 parties sur 60 et prise 44 fois sur 44, surtout comme relique de boss (7 élites, 32 boss, 5 marchands).
- `energy_crystal` n'a été prise que 2 fois sur 7.
- Avec une seule défaite, la comparaison des victoires au même stade n'a aucune puissance. En fin d'étage 2, les détenteurs de `spectral_inkwell` gagnent 32/32, les autres 27/28.

`analyse-traces.ts` produit déjà le tableau voulu :

- offres par source (élite, boss, marchand), prises quand offerte, reliques abordables mais non achetées ;
- étage d'obtention ;
- victoires avec et sans la relique **parmi les parties encore vivantes en fin d'étage 1 et 2**, pour limiter le biais de survie ;
- pertes de PV à l'étage 3.

**Prochaine action** : lancer les séries D5 de `lancer-series.sh`, dont les deux séries sans méta avec collection complète, puis exécuter `analyse-traces.ts` sur tous les `stats-sim-*.json`.

## Reprise

- **Séries non lancées.** Les dix séries manquantes sont listées dans `outils/lancer-series.sh`, de la deuxième à la onzième ligne `run`. Elles doivent tourner l'une après l'autre.
- **Journal.** `stats-sim-journal.txt` ne contient que le début de la première série. Le lanceur a été interrompu volontairement après elle, puis la série s'est terminée normalement : 60/60 parties, JSON écrit à 09 h 01.
- **`scripts/simulate.ts` évolue.** Un autre agent le modifiait pendant la passe, avec la règle `--biomes`. La copie `sim-traces.ts` en est une photographie. Avant de la réutiliser, refaire le contrôle de parité : mêmes `runs` que `scripts/simulate.ts` pour les mêmes arguments.
- **`docs/TODO.md` n'a pas été modifié.** Ligne de journal proposée : « 22/12/2026 · REJ-02 fait (marchand toujours en salle 8, 0 % d'accès exclusif) · BAL-05, REJ-03 et REL-01 partiels (une série D2 Scribe) · preuves : `passe-nuit-2026-12-22/STATS-RENCONTRES-ROUTES-RELIQUES.md` ».

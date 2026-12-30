# Panlibrarium - Meta progression: La Bibliotheque

## Etat actuel (mis a jour)

Le [bilan du 20 décembre 2026](bilan-2026-12-18/METAPROGRESSION.md) compare les déblocages en cours de campagne et la collection complète. Pour les nouvelles parties, le Papyrus d’Ani augmente la capacité d’Encre de 1. Avec le Traité de l’Énergie, le personnage commence à 2 sur 6 avant reliques ou conditions de départ. Le Chaudron de Dagda rend 10 % des PV max après une victoire contre une élite ou un boss. Il ne modifie pas les soins fixes. Les bonus déjà enregistrés dans une sauvegarde de partie conservent leurs valeurs.

Suivi du 11 octobre 2026 : la **refonte visuelle de la Bibliothèque et de la méta-progression** est implémentée ; voir [le rapport et les vérifications](REFONTE_MENUS_2026-10-11.md), lot UI-02 de la [TODO centrale](TODO.md). Rayonnages illustrés, ressources nommées, tomes consultables, prérequis navigables, gains effectifs après plafonnement et feedback de déblocage sont intégrés. Les coûts et règles décrits ici sont conservés.

Ce document decrit l'etat reel implemente dans le code.

## Ressources

Règles du 23 décembre 2026 (`2026-12-23.3`). Seuls les élites et les boss donnent une ressource, celle du biome de la rencontre. Les combats ordinaires et le mode infini n'en donnent pas.

| Difficulté                          |  D0 |  D1 |  D2 |  D3 |  D4 |  D5 |
| ----------------------------------- | --: | --: | --: | --: | --: | --: |
| Par élite                           |   1 |   2 |   2 |   3 |   3 |   4 |
| Par boss                            |   4 |   6 |   8 |   9 |  11 |  13 |
| Partie gagnée, environ 5 à 6 élites |  18 |  29 |  35 |  43 |  51 |  60 |

- Première victoire de chaque héros sur une difficulté : +50 %, à partir de la D1.
- Rejouer une difficulté ne réduit jamais les gains.
- Les montants ne dépendent plus du biome ni de l'étage.
- La première partie guidée garantit toujours 11 Pages.

## Histoires et bonus

- 45 histoires (9 biomes x 5)
- Les couts ne suivent plus une matrice strictement fixe:
  - les noeuds les plus puissants ont ete remontes
  - certains tier 2 plus modestes ont ete legerement abaisses
  - les cross-cost `PAGES` les plus favorises ont ete augmentes
- Bonus permanents agreges via `computeMetaBonuses()`
- Application des bonus en debut de combat via `applyMetaBonusesToCombat()`

Bonus notables maintenant actifs:

- `HEAL_AFTER_ELITE_OR_BOSS` (Chaudron de Dagda, une seule fois après une élite ou un boss)
- `HEAL_AFTER_COMBAT` et `HEAL_AFTER_COMBAT_FLAT` (soins en pourcentage et soins fixes après chaque combat)
- `STARTING_REGEN` (regen en debut de tour)
- `STARTING_FOCUS`
- `FIRST_HIT_DAMAGE_REDUCTION` (reduction sur le premier hit subi du combat)
- `ALLY_SLOTS` (capes a 3 au total)
- `ALLY_HP` (PV max en plus pour chaque allié : Rites de Passage)
- `FIRST_INK_DISCOUNT` (la première carte jouée avec de l'Encre à chaque combat coûte 1 Encre de moins : Taliesin)
- `COSTLY_CARD_DISCOUNT` (la première carte à 3 Énergie ou plus de chaque combat coûte 1 de moins : Chant de Quetzalcoatl)
- `ELITE_RELIC_CHOICES` (les élites proposent une relique de plus, on en garde une : Le Poème de Beowulf)
- `STARTING_CARD_REMOVAL` (retirer une carte du deck avant la première carte du monde : Le Sacrifice Cosmique)
- `REALM_CHOICES` (un monde de plus au choix : Les Triades Galloises)
- `CARD_REFUSAL_GOLD` (or reçu quand on refuse une récompense de cartes : Rite du Soleil Noir)
- `START_OPTIONS` (une option de départ de plus : Domovoi)
- `STARTING_ITEMS` (un objet au hasard au départ : Contes de Baba Yaga)
- `LOOT_LUCK`
- Ink per card separe en:
  - `INK_PER_CARD_CHANCE`
  - `INK_PER_CARD_VALUE`

### Plafonds : aucune histoire sans effet

`computeMetaBonuses()` plafonne neuf bonus : 15 PV max, 2 Force, 5 Armure, 1 dégât d'Attaque, 1 PV par tour, 4 PV après chaque combat, 1 pioche, 1 carte de départ et 1 choix de carte. Depuis le 30 décembre 2026 (règles `2026-12-30.1`), plus aucune histoire n'est sans effet, dans n'importe quel ordre d'achat :

- dix histoires qui dépassaient presque toujours un plafond ont reçu un autre effet ;
- la Force, les dégâts d'Attaque et les PV par tour ne dépassent plus leur plafond, même avec les 45 histoires ;
- le surplus de PV max et de soin après combat devient de l'or de départ : 1 or pour 2 PV max, 2 or pour 1 PV de soin. La Bibliothèque l'annonce avant l'achat.

[Détail et mesures](refonte-cartes-2026-12-29/histoires.md)

## Difficulte de run (entre runs)

Systeme de difficulte progressif entre runs:

- 6 niveaux (0-5), niveau 0 toujours disponible
- Unlock progressif: gagner a la difficulte max actuelle debloque la suivante
- Deblocage suivi par personnage, avec retrocompat pour le Scribe
- Plus de gating cartes/reliques par difficulte
- Paliers gameplay notables:
  - finale de campagne en D4 et D5, respectivement +15 % et +25 % de PV pour le boss et de dégâts de base pour tous les ennemis du combat
  - diff 3: intents d'elite/boss caches tous les 3 tours, bosses avec block de depart par floor, debuffs boss qui bypass le block
  - diff 4: memes regles etendues aux elites, +1 stack sur les debuffs de boss
  - diff 5: plus de pression sur elites/packs/events, debuffs de tous les ennemis qui bypass le block, elites pouvant ne pas drop de relique
- Fichier: `src/game/engine/difficulty.ts`

## Run Conditions (modificateurs de run)

Etat reel au 15 mars 2026:

- `51` conditions definies au total, en comptant les variantes `boss_start_option_*`
- `8` conditions immediatement disponibles au tout debut
- progression ensuite par paliers de `1-7 runs`, `1-3 victoires`, loot de carte specifique, ou `2 kills` d'un boss pour les starts de boss
- cadence volontairement plus front-loaded qu'avant:
  - premiers nouveaux starts des `runs 1-3`
  - milieu de progression renforce entre `runs 3-5`
  - quelques conditions restent plus aspirationales (`boss_rush`, `fateful_manuscript`, starts de boss multiples)

Exemples de conditions de base toujours visibles tres tot:

- `quiet_pockets`
- `tempered_flesh`
- `open_grimoire`
- `inked_beginning`
- `battle_manual`
- `packed_supplies`

Exemples de conditions qui arrivent maintenant plus vite:

- `fractured_archive`: `3 runs + 1 win`
- `chaos_draft`: `3 runs + 1 win`
- `cursed_compendium`: `3 runs`
- `inkwell_bargain`: `4 runs + 1 win`
- `boss_start_option_*`: `2 kills` du boss correspondant

Fichier: `src/game/engine/run-conditions.ts`

## Floors et difficulte en combat

- 3 floors (`MAX_FLOORS = 3`)
- Difficulte croissante par floor:
  - HP ennemis scale avec le floor
  - chance elite augmente avec le floor
  - taille max des packs augmente avec le floor
  - selection ennemis ponderee par `tier` + floor

## Progression cartes lock/unlock

Systeme implemente pour ajouter de la progression entre runs.

Conditions supportees:

- Premiere entree dans un biome
- Kill d'elite du biome
- Kill du boss du biome
- Nombre de runs completes dans un biome
- Deblocage conditionne par certaines histoires (arbre meta)
- Kills d'ennemis specifiques pour les cartes bestiaire

Cadence de design actuelle:

- depuis le 23/12/2026, les cartes d'entree dans un biome et du premier elite sont ouvertes des la premiere partie ; les autres paliers d'elite baissent d'un cran (2 -> 1, 3 -> 2)
- les uncommons de build importants doivent plutot arriver a `elite 1-2`, pas `elite 3` par defaut
- les rares signatures de build doivent plutot etre visibles au `premier boss clear` du biome que tres tard dans le metagame
- seules quelques cartes Library / meta restent volontairement plus composees via `ALL_OF`

Ce principe a ete renforce dans le pass du `2026-03-15` pour eviter qu'un build reste injouable faute d'une seule carte marquee trop tardive.

Audit de cadence du `2026-08-04`:

- le Scribe et la Bibliothecaire sont disponibles des la premiere run, avec deux styles d'apprentissage differents;
- le Griot se debloque apres `3 runs` terminees;
- le Fou se debloque apres `6 runs` terminees;
- chaque personnage commence avec `11 cartes` dans son deck et `42 a 51 cartes` dans son pool de recompenses (20 avant le 23/12/2026);
- les victoires contre les elites ouvrent progressivement les cartes de liaison et de moteur;
- le premier boss ouvre l'essentiel des cartes signatures;
- les seconds boss, histoires et maitrises d'ennemis entretiennent la progression de long terme;
- `npm run audit:unlocks` affiche la taille du pool a chaque jalon pour detecter les deserts ou les vagues excessives.

## Progression reliques

Cadence actuelle:

- un compte neuf dispose de `79 reliques` (40 avant le 23/12/2026) ; un ennemi ordinaire ou une elite donne soit sa carte, soit sa relique, jamais les deux
- reliques de mastery ennemi: `5 kills` sur normal, `3 kills` sur elite, `2 kills` sur boss
- reliques purement "progression de compte": cadence resserree sur `5-8 runs` ou `3-5 wins` selon l'impact
- reliques vraiment endgame conservees:
  - milestones de difficulte
  - reliques globales type `global_codex_prime`
  - objectifs tres hauts type `global_labyrinth_spiral`

L'objectif est d'avoir quelques reliques debloquees des les premieres runs sans vider toute la collection trop tot.

Effet gameplay:

- Rewards cartes filtrees par cartes debloquees
- Shop cartes filtre par cartes debloquees

Persistance:

- Les compteurs d'unlock sont persistes entre runs (dans la progression utilisateur)
- Snapshot des unlocks stocke dans le `RunState` pour coherence pendant un run

## Couverture contenu biome

Etat actuel:

- Tous les biomes ont des cartes lootables
- Tous les biomes ont des ennemis (normaux + elite + boss)

## Fichiers techniques principaux

- Meta engine: `src/game/engine/meta.ts`
- Run flow: `src/game/engine/run.ts`
- Rewards: `src/game/engine/rewards.ts`
- Shop: `src/game/engine/merchant.ts`
- Unlock cartes: `src/game/engine/card-unlocks.ts`
- Difficulte: `src/game/engine/difficulty.ts`
- Run Conditions: `src/game/engine/run-conditions.ts`
- Schemas run/meta: `src/game/schemas/run-state.ts`, `src/game/schemas/meta.ts`
- Server actions progression/run: `src/server/actions/progression.ts`, `src/server/actions/run.ts`

## Prochaines etapes recommandees

- Equilibrer finement la vitesse de debloquage des cartes par biome
- Ajouter un UI de "pourquoi cette carte est lock" (condition manquante)
- Ajouter des unlocks cartes explicites achetables dans la Bibliotheque (si souhaite)

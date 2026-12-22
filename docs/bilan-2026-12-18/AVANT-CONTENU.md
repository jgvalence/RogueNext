# Panlibrarium avant l’ajout de contenu

21 décembre 2026 · État local des règles `2026-12-21.2` · [Travaux ouverts](../TODO.md) · [Projet narratif d’origine](../evolution-histoire.md)

**Je commencerais par rendre jouable l’histoire déjà écrite.** Le Scribe Effacé a dix rencontres et trente réponses. Le jeu garde une trace des choix, mais le joueur a peu de chances de voir la suite et aucune des réponses n’agit sur la finale actuelle. C’est le premier chantier qui peut donner envie de relancer une partie pour en découvrir une autre issue.

## Ordre de travail recommandé

| Priorité                   | Travail sur l’existant                                                                                                                                                                        | Comment savoir si c’est prêt                                                                                                                                                                       |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1. Scribe Effacé           | Rendre les rencontres accessibles au fil des parties, reprendre la bonne scène et faire reconnaître une décision passée.                                                                      | Un joueur qui choisit des biomes différents peut suivre le fil jusqu’au bout. Après fermeture et reprise, sa réponse est intacte et la scène suivante en tient compte.                             |
| 2. Difficulté              | Rejouer les quatre héros avec la même version, des déblocages progressifs, puis la collection complète. Examiner les deux premiers tours des groupes en D4 et D5 et les pertes avant le boss. | On distingue une erreur de jeu, un manque d’outils dans les offres et une attaque impossible à anticiper. La baisse des victoires se retrouve sur de nouveaux départs.                             |
| 3. Plaisir et rejouabilité | Observer une première partie puis une relance libre. Relever le premier choix qui oriente le deck, la première dépense d’Encre autonome et ce que le joueur voudrait tenter autrement.        | Le joueur peut expliquer son plan, citer une alternative qu’il a laissée de côté et comprendre le prochain déblocage. Vérifier si l’accès aux pouvoirs pousse à choisir l’Égypte systématiquement. |
| 4. Confort et reprise      | Essayer sur Android et iPhone, dans le navigateur et en PWA. Tester une main chargée, quatre ennemis, le ciblage, les Onglets, le Refrain, une rencontre, une récompense et la finale.        | Les informations restent lisibles. Un passage en arrière-plan, une coupure réseau ou une reprise ne changent ni la rencontre ni son résultat et ne doublent aucune récompense.                     |

Les essais sur téléphone et avec des joueurs peuvent commencer pendant les deux premiers chantiers. Les **813 tests**, le typage et le contrôle ESLint des fichiers modifiés sont passés lors de la dernière correction. L’audit ci-dessous porte sur le moteur local. Les taux de victoire humains, les préférences et la fluidité sur téléphone réel restent à mesurer.

## Ce qui existe pour le Scribe Effacé

Le [document de conception](../evolution-histoire.md) envisage des PNJ récurrents, des décisions qui influencent le Censeur et quatre fins possibles. Il décrit aussi des serments, des sceaux et des variables mythologiques. Son calendrier précède la campagne actuelle à trois étages et six niveaux de difficulté. Les 45 histoires achetées en Bibliothèque accordent des bonus de progression. La relation au Scribe relève d’un autre système.

| Élément           | Vérification locale                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Scènes            | Le [catalogue](../../src/game/engine/run-events.ts#L1478) contient 49 événements, dont 10 rencontres uniques et ordonnées du Scribe. Chaque rencontre a trois réponses avec texte de résultat en [français](../../src/lib/i18n/messages/fr.ts) et en [anglais](../../src/lib/i18n/messages/en.ts). Elles partagent une [illustration](../../public/images/rooms/painted-v1/erased_scribe.webp).                                                   |
| Dans la partie    | Le [schéma de sauvegarde](../../src/game/schemas/run-state.ts#L140) garde les rencontres vues, l’attitude cumulée et la valeur de chaque réponse. La suite exige la scène précédente. Le signe du choix ne sélectionne pas une branche différente.                                                                                                                                                                                                |
| Entre les parties | À la clôture, le [serveur](../../src/server/services/run/run-progression-sync.service.ts#L230) conserve la dernière réponse par scène dans les ressources du compte. Il code hostilité, neutralité et compassion par 1, 2 et 3. Le [départ suivant](../../src/game/engine/run.ts#L498) remet la chaîne et l’attitude à zéro. Aucune lecture des dix clés pour poursuivre la relation n’a été trouvée.                                             |
| Finale            | Une [illustration du Censeur](../../public/images/enemies/the_censor.svg) est référencée. Aucune définition jouable `the_censor` ne figure dans le catalogue. Le [dernier combat](../../src/game/engine/combat.ts#L209) utilise le boss du biome et, dès D3, un [défi lié à son attaque](../../src/game/engine/final-boss.ts). La [victoire de campagne](../../src/game/engine/run.ts#L2456) est déjà attribuée après le boss du troisième étage. |

### Pourquoi la révélation est si difficile à voir

Les deux premières scènes exigent la Bibliothèque à l’étage 1 ou 2. Les scènes 3 et 4 demandent au moins l’étage 2. **Les scènes 5 à 10 doivent donc toutes tenir au troisième étage** pour finir l’histoire en campagne. La dixième exige en plus la D5. Le [tirage des événements](../../src/game/engine/run-events.ts#L1925) ne réserve aucune place au Scribe.

J’ai généré 1 000 cartes du troisième étage en D5 par configuration et parcouru tous les chemins du départ au boss. Pour chaque carte, j’ai retenu le chemin offrant le plus de salles d’événement. Ce calcul suppose que le joueur survit et peut choisir le chemin idéal.

| Configuration            | Chemins examinés | Cartes proposant au moins un chemin avec six événements | Maximum observé |
| ------------------------ | ---------------: | ------------------------------------------------------: | --------------: |
| Sans condition de départ |           59 568 |                                             0 sur 1 000 |               5 |
| Avec `eventful_routes`   |           61 398 |                                           108 sur 1 000 |               7 |

Avec la condition spéciale, seuls 406 chemins offrent six occasions ou plus. **Ce sont des occasions de tirer un événement**, sans garantie que le Scribe apparaisse. Ces échantillons ne prouvent pas une impossibilité absolue. Faire dépendre la fin du récit de cette succession de tirages la rend toutefois impraticable en campagne standard.

Pour reproduire le contrôle, appeler [`generateFloorMap`](../../src/game/engine/run.ts#L1693) à l’étage 3 en D5 avec les graines `scribe-audit-0` à `scribe-audit-999`. Alterner les huit biomes de `AVAILABLE_BIOMES` dans l’ordre du [jeu](../../src/game/constants.ts). Suivre les liens `nextNodeIds` depuis le départ et compter les salles `SPECIAL` de sous-type `EVENT`. Refaire la série avec `eventful_routes`.

Autre limite du [simulateur de combat](../../scripts/simulate.ts#L632), il tire par défaut ses biomes de D1 à D5 dans une liste qui exclut la Bibliothèque. Le [jeu](../../src/game/engine/run.ts#L123) peut la proposer au début ou après le premier étage. Les séries d’équilibrage ne mesurent donc pas la fréquence de rencontre du Scribe en jeu.

### Ce que changent les réponses aujourd’hui

J’ai imposé les dix rencontres en D5 en respectant l’ordre et les conditions de biome et d’étage, sans dépendre des salles disponibles. Après chaque réponse, j’ai sérialisé la partie puis rechargé son schéma. Les trois parcours aboutissent à −10, 0 et +10 d’attitude, avec dix réponses distinctes enregistrées par parcours. Une seconde validation de la même scène est ignorée.

J’ai ensuite ouvert chacun des 18 boss de biome comme combat final, à état de départ équivalent et avec la même graine `scribe-finale`. Aucun changement dans les PV, l’Armure, les effets de départ, les intentions, les multiplicateurs de dégâts, le défi ou la main initiale. Ce test compare les ouvertures de combat. La lecture du moteur et de l’écran de fin n’a révélé aucune utilisation des réponses pour modifier la suite ou l’épilogue.

## Proposition pour relier les scènes à la finale

**Premier essai avec l’existant.** Utiliser les deux premières rencontres. Si le joueur aide le Scribe à rassembler ses pages, le Scribe doit s’en souvenir à la rencontre suivante, même si la partie précédente s’est terminée par une défaite. S’il refuse, la réaction doit être différente. Prévoir aussi le cas où le joueur n’a jamais rencontré le Scribe. Tester la reprise avant le choix, après le choix et sur une ancienne sauvegarde. Décider explicitement du sort d’un abandon.

Ensuite, répartir les dix scènes entre plusieurs parties en conservant les seuils de difficulté. Proposer un rendez-vous de rattrapage si la Bibliothèque n’apparaît pas. Distinguer une scène ignorée d’une réponse neutre. Conserver les décisions importantes par scène pour que deux parcours de même attitude puissent avoir des conséquences différentes.

**Premier ajout de contenu proposé.** Faire du Censeur une confrontation facultative après la victoire de D5, avec un accès rejouable. Préserver la victoire et ses récompenses si le joueur refuse ou perd ce combat. Cette place dans la campagne reste à choisir. Le document d’origine évoque aussi le Censeur comme finale principale.

La neuvième rencontre demande déjà ce que le joueur ferait des histoires dangereuses. Une possibilité serait de faire réagir le Censeur à cette réponse. Défendre les histoires permettrait de récupérer une carte censurée. Accepter l’effacement permettrait de choisir quelle carte mettre de côté pour interrompre une attaque. Ce sont deux façons de jouer qui donnent du poids au choix. Comparer les deux ouvertures avec un même deck et prévoir un combat viable sans souvenir enregistré.

Les autres PNJ, les quêtes de biome, les sceaux, les quatre fins et les extensions de cartes ou de personnages peuvent attendre que cette première relation fonctionne.

## Repères d’équilibrage

La [dernière série Bibliothécaire](ONGLETS.md) donne 93,3 %, 83,3 %, 75 %, 62,8 % puis 32,2 % de victoires entre D1 et D5, sur 180 parties par niveau avec une progression croissante. En D5 à 36 histoires, Pioche, Archives et Armure gagnent 19, 20 et 19 parties sur 60. À progression maximale, les mêmes voies gagnent 22, 19 et 34 parties sur 60. Sur la série gardée à part, le bénéfice des corrections pour Pioche et Archives au maximum reste incertain.

La [comparaison des quatre héros](EVENEMENTS-ET-DIFFICULTE.md) est antérieure aux derniers changements des Onglets. La D1 paraît accessible et le passage de D4 à D5 reste abrupt. Avant une nouvelle modification générale, examiner les défaites sur des groupes comparables et confronter le pilote à des joueurs capables de préparer le tour suivant. Les [achats des deuxième et troisième pouvoirs](../../src/game/data/histoires.ts#L235) dépendent toujours de l’Égypte. Relever les choix de destination et les délais de déblocage en parallèle.

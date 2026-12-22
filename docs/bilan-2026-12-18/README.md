# Panlibrarium · Bilan de jeu du 18 décembre 2026

Révision `27d1eba` · Règles `2026-10-12.2` · [1 080 simulations, une ligne par partie](simulations.csv)

Ce bilan décrit le jeu avant les corrections. Voir [les changements et la comparaison sur les mêmes départs](CORRECTIONS.md) pour les règles `2026-12-18.1`.

**Mon avis** — Panlibrarium mérite déjà une bêta ciblée. Son meilleur moment arrive quand une même main permet plusieurs plans et qu’il faut décider où dépenser son Encre. Le risque, c’est d’enchaîner de petites victoires faciles avant de découvrir très tard que le deck ne tient pas face à trois ennemis. Je consacrerais la prochaine version à la qualité de ces décisions, avant d’ajouter un biome ou un héros.

| Dimension    | Ce que je garderais                                                                      | Ce que je travaillerais en premier                                                         |
| ------------ | ---------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| Équilibre    | Des héros qui gagnent de façons différentes, des boss qui changent les priorités         | Les combats de groupe, surtout pour le Griot                                               |
| Plaisir      | Le dilemme entre pouvoir et carte encrée, les améliorations A/B, les intentions visibles | Un premier choix de route fiable, une raison de réutiliser l’Encre tôt, un Refrain lisible |
| Rejouabilité | Les mythologies, les conditions de départ, la progression par héros                      | Les mêmes cartes qui reviennent et le passage obligé par l’Égypte pour les pouvoirs        |

Les résultats décrivent **un pilote automatique**. Les appréciations de plaisir sont des hypothèses de conception fondées sur le moteur, les séquences reproduites et les captures du dépôt. Je n’ai ni chronométré de joueurs ni mesuré leur envie de relancer.

## 1. Où la difficulté se concentre

En Archiviste (D0), avec le même pilote généraliste et aucune histoire achetée, les quatre héros franchissent systématiquement le premier boss. Sur les **65 défaites**, 64 surviennent au troisième étage, dont **54 en combat ordinaire**, 3 face à une élite et 7 face au boss final. Une autre série de 120 parties avec des tirages plus proches de l’interface confirme la concentration des défaites.

| Héros          | Boss 1 vaincu | Boss 2 vaincu | Victoire | Vérification indépendante | Tours par victoire¹ |
| -------------- | ------------: | ------------: | -------: | ------------------------: | ------------------: |
| Scribe         |         60/60 |         60/60 |    43/60 |                     23/30 |                  74 |
| Bibliothécaire |         60/60 |         60/60 |    58/60 |                     28/30 |                  67 |
| Griot          |         60/60 |         59/60 |    23/60 |                     17/30 |                  65 |
| Fou            |         60/60 |         60/60 |    51/60 |                     26/30 |                  55 |

¹ Moyenne de la série principale. Les 23/60 puis 17/30 du Griot illustrent la variabilité. Seuls le Scribe et la Bibliothécaire sont disponibles immédiatement. Le Griot et le Fou demandent respectivement 3 et 6 parties. Ces essais isolent l’absence de bonus d’histoires, sans reproduire une carrière.

| D0, série principale | Combats | Finis en un tour | Sans perte nette de PV | Avec dépense d’Encre | PV perdus par combat |
| -------------------- | ------: | ---------------: | ---------------------: | -------------------: | -------------------: |
| Étage 1              |   2 602 |             62 % |                   80 % |                 32 % |                 1,14 |
| Étage 2              |   2 521 |             21 % |                   52 % |                 70 % |                 3,89 |
| Étage 3              |   2 140 |              9 % |                   32 % |                 89 % |                 9,33 |

Le problème le plus intéressant est **la valeur du risque sur la carte**. À l’étage 3, un combat ordinaire à deux ennemis coûte en moyenne 6,37 PV, à trois 10,05 PV, à quatre 12,74 PV. Une élite coûte 4,58 PV et offre une relique en D0. Il y a bien plus de combats ordinaires que d’élites. Les groupes et les élites arrivent aussi à des moments différents, avec des survivants différents. Ces résultats justifient un test à état de départ identique avant de changer les dégâts.

**Le Griot en est le meilleur révélateur.** Sur ses 36 défaites au dernier étage, 34 arrivent en combat ordinaire, dont 28 contre trois ou quatre ennemis. Il gagne 23 de ses 24 rencontres avec le boss final. Ses dégâts différés demandent du temps alors que plusieurs ennemis peuvent frapper dès le premier tour. À tester sur une même main et un même groupe, avec et sans une petite protection immédiate sur la première alternance réussie. Mesurer les PV perdus au premier tour, la survie et l’intérêt de cette alternance. Je garderais les boss inchangés pendant ce test.

### Difficulté élevée

Sur les [13 orientations testées en octobre](../validation-2026-10-12/RESULTATS.md), les victoires passent de 239/260 en D1 à 222/260 en D2, 169/260 en D3 et 130/260 en D4. Le profil de progression change en D2. À profil constant, le premier décrochage marqué apparaît en D3, où les élites et boss cachent leurs intentions tous les trois tours. Ces chiffres historiques ne permettent pas d’en isoler la cause.

| D5 Mythique, 35 histoires | Victoires sur 60 | Défaites aux étages 1 / 2 / 3 |
| ------------------------- | ---------------: | ----------------------------: |
| Fou · Dette               |               42 |                     2 / 7 / 9 |
| Bibliothécaire · Armure   |               36 |                    3 / 6 / 15 |
| Griot · Saignement        |                5 |                   3 / 29 / 23 |
| Griot · Rythme            |                2 |                   2 / 35 / 21 |

Les quatre orientations ont été choisies pour vérifier les écarts déjà signalés. Chez les deux Griots, 51 défaites ont lieu face à quatre ennemis ordinaires **dès l’étage 2**. Le pilote évalue surtout l’action immédiate, sans planifier une séquence de trois temps. Il peut donc sous-estimer Rythme. Ce test indique où chercher, sans fixer la puissance à ajouter.

## 2. Ce que le joueur peut ressentir

**L’Encre donne une identité au jeu.** Dépenser deux unités pour piocher avec Vision, ou les garder pour la version encrée d’une carte, change l’ordre des actions. Chez le Fou, doubler les dégâts maintenant coûte une énergie au prochain tour. Si le combat se termine tout de suite, la dette devient une récompense pour avoir bien calculé son coup. Ce sont les décisions que je chercherais à rendre fréquentes.

**La première heure risque de donner une image incomplète du jeu.** Le premier combat guidé donne 8 d’armure et limite la cible à 12 PV. L’aide prépare aussi une carte encrée. Hors tutoriel, le pilote ne dépense de l’Encre que dans 7 des 519 combats des trois premières salles. Il la dépense dans 89 % des combats du dernier étage. Je garderais l’ouverture accueillante, puis proposerais en salle 2 ou 3 un choix facultatif où deux usages de l’Encre sont immédiatement défendables. Vérifier si le joueur sait expliquer son choix sans rouvrir l’aide.

**Le premier embranchement peut trahir la promesse du tutoriel.** J’ai reproduit l’état `MAP_INTRO` dans le moteur. Les trois routes sont accessibles. Pour l’événement et le marchand, `SELECT_ROOM` renvoie l’état inchangé. Seule l’élite est marquée. L’interface change quand même d’écran. L’événement peut alors être remplacé par un tirage de salle spéciale, et une reprise sur l’état non marqué retourne à la carte. Cela ne démontre pas un blocage de toutes les parties. Le test actuel vérifie la liberté du choix, sans vérifier son enregistrement.

- [Carte guidée](../../src/game/engine/first-run-script.ts) et [traitement de SELECT_ROOM](../../src/app/game/_providers/game-reducer.ts#L536)
- [Navigation](../../src/app/game/_hooks/use-run-room-actions.ts#L48), [tirage par défaut](../../src/app/game/_components/special/SpecialRoomView.tsx#L91) et [reprise](../../src/app/game/_services/run-phase.ts#L56)

**Le Griot demande de compter une information que l’écran ne montre pas.** Les [pouvoirs](../../src/game/engine/ink.ts#L80) et les [cartes Rythme](../../src/game/engine/effects.ts#L2239) font avancer le même compteur. À deux temps, une carte Rythme mal alternée peut le remettre à zéro. Le troisième temps donne pioche et énergie via une carte, pioche et Encre via un pouvoir. Le texte français évoque « chaque 3e pouvoir ». Dans un combat préparé, j’ai reproduit les trois issues depuis deux temps. J’afficherais « Refrain 2/3 » et le résultat prévu sur la carte ou le pouvoir concerné.

**Sur téléphone, la comparaison demande un effort.** La [capture des récompenses](../mobile-2026-10-11/390x844-rewards.png) montre une carte entière et une partie de la deuxième. Dans le [combat chargé](../validation-2026-10-12/390x844-combat.png), il faut faire défiler les ennemis. Je testerais un résumé des trois options avant le détail et vérifierais que les dégâts annoncés restent compréhensibles quand une cible sort de l’écran. Ce sont des observations de captures, à confirmer en main.

## 3. Ce qui donne envie de recommencer

Le catalogue compte **4 héros, 9 biomes, 18 boss, 237 cartes à collectionner dont 138 avec variante encrée, 194 reliques et 45 histoires**. Le plaisir de redécouverte vient surtout des règles qui changent la façon de jouer. La cabane de Baba Yaga peut demander de dépenser l’Encre qu’on voulait conserver. Les conditions de départ peuvent remplacer le deck par dix cartes aléatoires ou supprimer les marchands. Le défi change alors dès la préparation.

### Une carte peut rendre deux expéditions très semblables

Chaque héros commence avec 20 cartes éligibles aux récompenses dans le scénario de départ étudié, contre 90 à collection complète. Chez la Bibliothécaire, **les Archives d’Apollon représentent 309 des 526 choix de cartes du premier étage**. La carte coûte une énergie, la rend, inflige 6 dégâts, donne une Encre et agit sur la pioche. En D0 sans histoire, le pilote termine avec 10,3 exemplaires en moyenne et joue la carte 6 506 fois sur 16 067 cartes jouées, soit 40,5 %.

J’ai séparé trois questions.

| Question                                                                 | Expérience                                                                             | Résultat                                                                                                      |
| ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| La carte est-elle souvent proposée avant même l’intervention du pilote ? | 2 000 premières récompenses ordinaires simulées, mêmes PV et deck de départ            | 1 434 offres sur 2 000, dont 1 369 en deuxième position. À collection complète, 38 sur 2 000                  |
| Les doublons sont-ils nécessaires pour gagner ?                          | Même pilote et mêmes 60 graines, refus des copies supplémentaires en récompense        | 59 victoires contre 58. Les victoires passent de 67 à 97 tours en moyenne                                     |
| Une règle de tirage plus souple suffit-elle ?                            | Une fois sur deux, tirer la deuxième carte hors biome sans exiger le contraste maximal | Apollon passe de 71,7 % à 46,1 % des offres. Chez le Fou, la carte la plus fréquente passe de 40,9 % à 47,3 % |

La [règle de contraste](../../src/game/engine/rewards.ts#L139) cherche à différencier les cartes d’une même offre. Pour 6 des 10 premières cartes possibles de la Bibliothécaire dans la Bibliothèque, Apollon est l’unique candidat au meilleur score pour la deuxième place. **La variété à l’intérieur d’une offre finit par réduire la variété entre les offres.**

Je testerais une baisse temporaire du poids des cartes proposées récemment, avec une place laissée aux doublons recherchés. Il faut agir dès la sélection des candidats si un seul peut gagner. Suivre la diversité des cinq premiers choix, la possibilité de monter une synergie et le nombre de tours. Une limite stricte d’un exemplaire risquerait surtout de rallonger les parties.

### Rythme d’une expédition

Sur les 175 victoires de référence, une partie représente en moyenne **31,7 combats, 65 tours, 215 cartes jouées et 26 choix de cartes acceptés**. Le deck passe de 11 à 37 cartes. Le pilote accepte presque tout. En le rendant plus sélectif à partir de 20 cartes, le Griot gagne 30/60 au lieu de 23/60, le Fou 43/60 au lieu de 51/60, le Scribe 42/60 et la Bibliothécaire 59/60. Un conseil universel de type « garde un petit deck » serait peu utile.

Sur 16 salles par étage, le pilote rencontre en moyenne **4,4 embranchements** dont **2,6 opposent des types de salles différents**. Deux combats peuvent néanmoins mener à des ennemis et à des routes très différents. Le calcul exclut les choix internes comme le repos avant un boss. En D0, le départ dans la Bibliothèque revient à chaque tentative. Pour les retours après une défaite, je testerais une décision qui oriente le deck avant le quatrième combat, par exemple un événement où conserver une carte en double et transformer l’autre sont deux choix intéressants.

### La progression peut orienter tout le monde vers le même livre

Le premier combat guidé garantit de quoi financer les 11 Pages de l’Encyclopédie du savoir, qui ajoute une pioche. Le bénéfice est facile à raconter après une défaite. La suite pose un problème de liberté.

- Les [histoires égyptiennes](../../src/game/data/histoires.ts#L205) demandent au total **41 Glyphes** pour le deuxième pouvoir et **169 Glyphes + 14 Pages** pour atteindre le troisième, prérequis compris. Ces déblocages sont communs aux héros.
- En appliquant le [barème de base](../../src/game/engine/meta.ts#L25) aux 60 étages égyptiens terminés de la série de référence, la médiane vaut 11 Glyphes à l’étage 2 et 14 à l’étage 3. Cela donne un ordre de grandeur de 3 à 4 étages égyptiens complets pour le deuxième pouvoir et de 13 à 16 au total pour le troisième. Les bonus, achats, défaites et difficultés changent le calendrier. Il s’agit d’étages visités, sans estimation du nombre de parties nécessaires.
- La [documentation](../META_PROGRESSION.md#L23) indique 25 % de chances de gagner une ressource d’un autre biome. Le [générateur actuel](../../src/game/engine/rewards.ts#L348) ne verse que la ressource locale dans le cas standard, confirmé sur 1 000 tirages de contrôle.
- Le profil de simulation à 35 histoires n’a toujours que deux pouvoirs. En lui ajoutant **Le Rituel du Soleil** seul, le Griot Rythme passe de 2/60 à 9/60 en D5. La série reste petite. L’accès à Gris-Gris mérite d’être étudié avec l’équilibre du héros.

L’Égypte risque ainsi de devenir la destination rationnelle même quand le joueur veut explorer une autre mythologie. Je testerais un deuxième chemin vers ces pouvoirs, lié à la maîtrise du héros, en gardant la voie égyptienne. Vérifier si les joueurs savent où trouver le prochain pouvoir et s’ils choisissent encore un biome par curiosité.

## 4. Ordre de travail proposé

| Priorité | Action                                                                                 | Critère pour décider                                                                                           |
| -------- | -------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| 1        | Corriger l’enregistrement des trois routes du tutoriel et afficher le Refrain          | Chaque route ouvre puis restaure la bonne salle. Le joueur peut prédire le troisième temps et la remise à zéro |
| 2        | Comparer les groupes ordinaires et les élites à deck, main et PV constants             | Le coût du risque devient prévisible. Le Griot dispose d’une réponse utilisable avant de subir tous les coups  |
| 3        | Tester la variété des premières récompenses et une seconde occasion d’utiliser l’Encre | Plusieurs plans émergent sur les mêmes cinq premières offres, sans allonger excessivement les victoires        |
| 4        | Examiner le coût des pouvoirs avec des profils réels de progression                    | Le joueur comprend son prochain déblocage et conserve une raison de visiter les autres livres                  |

**Essai humain proposé.** Faire découvrir le jeu sans explication orale à six personnes, dont trois sur téléphone. Observer le premier choix libre, la première dépense d’Encre sans aide et le moment où chacun décrit son plan. Proposer ensuite à quatre habitués les mêmes combats préparés, Griot puis Bibliothécaire pour la moitié, ordre inversé pour l’autre. Noter la menace qu’ils anticipent, le premier tour où ils se sentent condamnés et ce qu’ils changeraient. Après la partie, laisser le choix de relancer. Demander « Qu’as-tu envie d’essayer différemment ? » C’est la réponse la plus utile pour juger la rejouabilité.

## Méthode et limites

J’ai utilisé le [simulateur du projet](../../scripts/simulate.ts), sa [politique de combat](../../scripts/simulation-combat-policy.ts) et sa [sélection de cartes](../../scripts/simulation-policy.ts), avec une instrumentation locale des salles et combats. Les cinq premières parties du Scribe ont donné les mêmes résultats, y compris les decks, avec le simulateur d’origine. Aucune modification du jeu ou des sauvegardes. Aucun accès aux données des joueurs.

| Série du [CSV](simulations.csv) | Parties | Protocole                                                                                                                                                                                                                                                                       |
| ------------------------------- | ------: | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `reference`                     |     240 | 60 par héros, D0, `none`, `mixed`, aucune carte ajoutée au départ                                                                                                                                                                                                               |
| `selection`                     |     240 | Même série. Dès 20 cartes, accepter une récompense de carte seulement si le meilleur score du pilote atteint 13. Seuil exploratoire                                                                                                                                             |
| `progression`                   |     120 | 30 par héros, D0, `average` (25 histoires). 115 victoires contre 93 sur les 120 départs de référence correspondants. Le profil de reliques change aussi                                                                                                                         |
| `d5`                            |     240 | 60 par orientation ciblée, D5, `strong` (35 histoires), priorités `armor`, `debt`, `bleed`, `rhythm`                                                                                                                                                                            |
| `apollon`                       |      60 | D0, Bibliothécaire, refuser `apollos_archive` en récompense si le deck la contient déjà                                                                                                                                                                                         |
| `rituel`                        |      60 | D5, Griot Rythme, `strong` et `le_rituel_du_soleil`                                                                                                                                                                                                                             |
| `verification`                  |     120 | Nouvelles graines, D0 sans histoire. Carte initiale conservée, démarrage par `START_COMBAT`, biomes suivants tirés parmi les choix offerts, graine de récompense de l’interface et PV de fin de combat. 94 victoires. Sur 26 défaites, 25 à l’étage 3 et 24 en combat ordinaire |

Pour rejouer la référence du Griot avec les dépendances du projet installées, lancer `npm run simulate -- 60 0 null griot none bilan-1812 --build mixed --verbose`. Les graines vont de `bilan-1812-0` à `-59` ou `-29` selon la série. La vérification utilise `verif-1812`. Les essais d’offres utilisent `offre-0-rewards-0` à `offre-1999-rewards-0`, un ennemi, 68 PV et la relique initiale. Les variantes sont des expériences locales. Les mêmes graines peuvent produire des trajectoires différentes dès qu’une action change. Les 1 080 simulations comprennent des comparaisons sur les mêmes départs.

**Lecture du CSV.** Une case vide indique une mesure non collectée ou sans objet. Les salles sont numérotées à partir de 1. Les colonnes `e1`, `e2` et `e3` agrègent les combats par étage. La perte nette par combat est la différence positive entre PV au départ et à la fin, avant récupération de salle. Les soins pendant le combat peuvent masquer des dégâts. `choix_types` compte les embranchements avec plusieurs catégories de salles.

**Limites.** Le pilote choisit ses chemins au hasard, privilégie la relique d’élite et évalue ses actions à court terme. Il n’exécute pas le tutoriel, les achats de départ ni toutes les options de relance. Les profils d’histoires ne reproduisent pas une collection accumulée. Une victoire implique une sélection des survivants. Le temps par tour, la fatigue, la satisfaction et la fidélité des joueurs restent à mesurer.

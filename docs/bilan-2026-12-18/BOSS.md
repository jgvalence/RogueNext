# Le premier tour du boss final

18 décembre 2026 · Règles `2026-12-18.3` · [Rencontres précédentes](RENCONTRES.md) · [175 combats rejoués](boss.csv) · [Expéditions complètes](boss-runs.csv)

Le [bilan de survie du Scribe et du Griot](SURVIE.md) reprend les départs de la première série avec les règles `2026-12-18.4`.

**Au début de la finale en D3, D4 et D5, le boss annonce son action du tour 2.** Le premier tour laisse le choix de finir son enchaînement ou de faire un détour pour éviter un bonus de Force. Le boss conserve son attaque annoncée dans les deux cas. Ses PV et le seuil de sa deuxième phase restent les mêmes.

## Exemple de décision

Fenrir prépare la Morsure du Ragnarok. Avec une Attaque et une Compétence en main, jouer l’Attaque puis la Compétence empêche le bonus. Dans l’ordre inverse, à énergie épuisée, Fenrir gagne de la Force. Si le joueur peut le tuer ce tour-ci, il peut ignorer la menace.

- Selon le boss, la réponse demandée est de terminer sur une Attaque, de terminer sur une Compétence ou de dépenser au moins 2 points d’Encre pendant le tour, pouvoirs compris. Il suffit aussi de conserver au moins 1 point d’Énergie. Cette option reste accessible avec une mauvaise main.
- L’indication évolue avec chaque action. La fin du tour verrouille le résultat avant les reliques et la défausse. Au tour 2, le boss gagne une seule fois +4, +6 ou +8 de Force en D3, D4 ou D5 si le joueur a manqué la condition. Le bonus dure jusqu’à la fin du combat.
- Le mode infini, les boss intermédiaires et D0 à D2 conservent leurs ouvertures. Une malédiction qui masque l’intention cache également le nom de la capacité à venir. Les étourdissements restent efficaces.

Deux corrections s’appliquent à toutes les difficultés. Les coups des ennemis tiennent désormais compte de la Force déjà affichée, y compris lors du changement de phase des boss de la Bibliothèque. Les dégâts fixes supplémentaires d’une capacité ne la reçoivent pas une deuxième fois. Quand le dernier lien du Gardien du chapitre casse, il annonce et exécute sa reliure, gagne 12 de blocage et rétablit ses liens. Un indice de capacité périmé déclenchait une attaque qui punissait le blocage.

## Mêmes decks à l’entrée du boss en D5

La version précédente produisait 173 victoires sur 175 finales. Seuls 6 boss tombaient au premier tour et 156 atteignaient leur seconde phase. Les survivants arrivaient avec 129,6 PV en moyenne et ne perdaient que 18,65 PV. Ce constat a orienté le travail vers une décision en début de combat.

| Orientation             | Finales | Victoires avant → après | PV perdus avant → après | PV perdus en jouant prudemment | Tours avant → après |
| ----------------------- | ------: | ----------------------: | ----------------------: | -----------------------------: | ------------------: |
| Scribe · Encre          |      26 |                 26 → 26 |           18,62 → 30,62 |                          30,50 |         4,50 → 4,58 |
| Griot · Rythme          |      28 |                 27 → 26 |           26,89 → 32,39 |                          32,75 |         4,64 → 4,57 |
| Fou · Dette             |      41 |                 41 → 40 |           25,34 → 29,51 |                          31,44 |         3,44 → 3,44 |
| Bibliothécaire · Armure |      42 |                 41 → 41 |           16,48 → 31,81 |                          17,07 |       12,26 → 12,45 |
| Bibliothécaire · Pioche |      38 |                 38 → 38 |            7,76 → 13,66 |                           8,37 |        9,63 → 10,37 |
| **Ensemble**            | **175** |           **173 → 171** |       **18,65 → 27,25** |                      **23,05** |     **7,25 → 7,46** |

Le pilote habituel évite le bonus dans 118 des 169 combats qui atteignent le tour 2. Le pilote prudent s’arrête au premier tour s’il lui reste de l’énergie et que la simulation isolée de sa prochaine carte déclenche le bonus sans gagner le combat. Il évite le bonus 168 fois et gagne 173 finales. Le gain varie selon les stratégies. Parmi les 20 finales Armure où le pilote habituel laisse le bonus au boss, la prudence améliore les PV de sortie 18 fois. Sur les 5 cas correspondants du Fou, elle les améliore 2 fois et les dégrade 3 fois.

Le boss reste très souvent vaincu. La dépense supplémentaire de PV est mesurable, mais elle ne garantit pas que le combat paraît plus intéressant à un joueur. Le pilote prudent peut aussi renoncer trop vite à un enchaînement. Il sert à tester le coût du choix.

## Expéditions complètes en D5

| Orientation             | 60 départs initiaux, avant → après | 60 autres départs, avant → après | Total des victoires |
| ----------------------- | ---------------------------------: | -------------------------------: | ------------------: |
| Scribe · Encre          |                            26 → 26 |                                — |      26 → 26 sur 60 |
| Griot · Rythme          |                            27 → 26 |                                — |      27 → 26 sur 60 |
| Fou · Dette             |                            41 → 40 |                                — |      41 → 40 sur 60 |
| Bibliothécaire · Armure |                            41 → 45 |                          43 → 43 |     84 → 88 sur 120 |
| Bibliothécaire · Pioche |                            38 → 36 |                          42 → 38 |     80 → 74 sur 120 |

Les 300 expéditions de la première série donnent 173 victoires avant et après. Avec les nouvelles règles, 176 atteignent la finale et 173 la gagnent. Ce groupe diffère des 175 arrivées figées pour le premier tableau. La correction de Force peut déjà modifier les décisions du pilote et le déroulement des combats précédents.

**La Bibliothécaire gagne plus souvent en Armure sur les deux séries.** L’écart cumulé avec Pioche passe de 4 à 14 victoires sur 120. Armure atteint 89 finales et en gagne 88. Pioche atteint 75 finales et en gagne 74. Sur les huit départs que Pioche gagnait et perd désormais, sept s’arrêtent avant la finale. Deux autres départs basculent en sa faveur. L’écart se forme surtout en chemin, et le petit nombre de départs qui basculent invite à vérifier sur d’autres profils avant une modification des cartes.

## Méthode et limites

- Même [simulateur](../../scripts/simulate.ts), profil `strong` de 35 histoires, difficulté 5, historique partiel de cartes. La première série reprend les [cinq commandes du bilan des rencontres](RENCONTRES.md#reproduire-et-interpréter-les-mesures), avec `bilan-1812-0` à `bilan-1812-59`. La vérification utilise les deux commandes de la Bibliothécaire en remplaçant le préfixe par `verification-boss`. Les variantes avant et après diffèrent par la prise en compte de la Force ennemie et la règle de finale. La Bibliothèque est absente des huit biomes tirés dans ces séries.
- Pour les relectures seules, capture de l’état d’expédition, des identifiants ennemis et du nombre de tirages aléatoires juste avant l’entrée en combat. Reconstitution du générateur avec la même graine puis avance du même nombre de tirages. Les 175 trajectoires initiales ont été reproduites tour par tour avant modification. Les 16 boss tirés sont complétés par des tests moteur sur les 18 définitions.
- Dans [boss.csv](boss.csv), les PV perdus sont calculés par combat avec `max(0, PV d’entrée − PV de fin)`, défaite comprise. Un résultat vide pour le bonus signifie que le combat a pris fin avant le tour 2. Dans [boss-runs.csv](boss-runs.csv), les colonnes de défaite indiquent l’étage et le type de combat, ordinaire (`N`), élite (`E`) ou boss (`B`).
- Les départs communs permettent une comparaison, mais l’ordre des tirages diverge après une décision différente. Ces mesures décrivent un pilote à court terme et quelques combinaisons de personnages et de priorités de cartes. Elles ne mesurent ni le taux de victoire des joueurs ni leur plaisir.

## À vérifier en jeu

Sur un même boss, observer si le joueur comprend ce qui se passe en dépensant sa dernière énergie, puis s’il choisit parfois de laisser le bonus pour finir plus vite. Sur téléphone, vérifier que l’annonce laisse la main et les intentions lisibles, notamment avec le Refrain du Griot. Pour le prochain réglage, examiner les défaites avant la finale avec la Bibliothécaire et les mains de départ de l’Encre et du Rythme.

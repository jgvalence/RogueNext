# Courbe D1–D5, morts avant la finale et premiers achats

22 décembre 2026 · Règles `2026-12-22.1` · Une ligne par partie : [courbe](parties.csv), [variantes](variantes.csv) · [Liste de travail](../TODO.md)

**La difficulté monte régulièrement et les quatre héros restent jouables jusqu’en D5. Aucune règle n’est modifiée.** Les défaites viennent surtout de PV perdus au fil de l’étage, et le choix de la route compte beaucoup.

Ce sont des parties jouées par un pilote automatique. Elles servent à comparer des situations entre elles, pas à prévoir le taux de victoire d’une personne.

## Courbe par héros (BAL-03c)

Une voie par héros : Scribe Encre, Bibliothécaire Pioche, Griot Rythme, Fou Dette. Deux comptes simulés, avec les déblocages qu’ils avaient réellement à chaque niveau. 20 parties par héros, niveau et lot, mêmes départs pour tous.

| Victoires      | D1       | D2       | D3       | D4       | D5 (3 lots) |
| -------------- | -------- | -------- | -------- | -------- | ----------- |
| Scribe         | 38/40    | 37/40    | 32/40    | 20/40    | 11/60       |
| Bibliothécaire | 38/40    | 33/40    | 26/40    | 20/40    | 11/60       |
| Griot          | 39/40    | 39/40    | 26/40    | 20/40    | 20/60       |
| Fou            | 40/40    | 34/40    | 33/40    | 20/40    | 21/60       |
| **Moyenne**    | **97 %** | **89 %** | **73 %** | **50 %** | **26 %**    |

- En D5, le Griot et le Fou gagnent environ deux fois plus que le Scribe et la Bibliothécaire. L’écart repose sur 60 parties par héros et une seule voie chacun. Il indique où regarder (BAL-01), sans prouver qu’un héros est trop faible.
- Les finales atteintes sont presque toujours gagnées jusqu’en D4 (80 sur 85). En D5, 63 sur 87.

## Où meurent les parties (BAL-05)

Route choisie au hasard par le pilote, tous héros confondus.

| Niveau | Victoires | Combats ordinaires | Élites et pré-boss | Boss des étages 1 et 2 | Finale |
| ------ | --------: | -----------------: | -----------------: | ---------------------: | -----: |
| D1     |   155/160 |                  3 |                  0 |                      1 |      1 |
| D2     |   143/160 |                 10 |                  1 |                      5 |      1 |
| D3     |   117/160 |                 31 |                  4 |                      4 |      4 |
| D4     |    80/160 |                 57 |                 13 |                      5 |      5 |
| D5     |    63/240 |                115 |                 18 |                     20 |     24 |

- **C’est de l’usure.** En D5, 100 des 115 morts en combat ordinaire commencent ce combat sous 50 % des PV, et 78 surviennent au plus tard au deuxième tour. Même constat en D4 : 51 sur 57 et 40 sur 57.
- **Les groupes de quatre ne sont pas un mur.** À l’étage 3 en D5, routes au hasard et prudente réunies : 48 morts sur 578 quatuors (8,3 %), 10 sur 257 trios (3,9 %), 5 sur 81 duos (6,2 %). À l’étage 1, moins de 1 %.
- **La diversité des groupes est là** : l’étage 3 en D5 mêle duos, trios et quatuors, contre 100 % de quatuors avant les règles `2026-12-18.2`.

- **Le premier tour est rarement perdu d’avance.** Sur 440 combats ordinaires de D5 entièrement explorés (sur 734), les ennemis annoncent environ 29 PV de dégâts, et le pilote en perd 2 à 4. Une perte n’est inévitable que dans 43 cas. Les 294 autres combats ont trop de possibilités pour être explorés : ce sont sans doute les plus chargés, donc 10 % est un minimum prudent.

### Choisir sa route change le résultat

Mêmes départs, avec une route prudente : repos quand les PV sont bas, élites évitées quand c’est possible.

| Niveau | Au hasard | Prudente | Départs gagnés / perdus en plus | Test des signes |
| ------ | --------: | -------: | ------------------------------: | --------------: |
| D3     |     58/80 |    62/80 |                       +16 / −12 |        p = 0,57 |
| D4     |    80/160 |   99/160 |                       +50 / −31 |       p = 0,045 |
| D5     |    63/240 |   95/240 |                       +65 / −33 |       p = 0,002 |

**Décision** : aucune règle à changer. Il fallait surtout que le joueur voie ses PV, l’effet d’un repos et le coût de chaque salle au moment de choisir. C’est l’objet de VIS-07, livré dans la même passe.

## Marches D3 → D4 → D5 (BAL-03d)

Même compte figé aux deux niveaux, 40 parties par héros. On part du niveau bas, puis on relève une seule composante à la fois. Victoires sur 160.

| Variante                                       |      D3 → D4 |      D4 → D5 |
| ---------------------------------------------- | -----------: | -----------: |
| Niveau bas                                     |      **108** |       **87** |
| PV des ennemis                                 |          112 |           78 |
| Dégâts, perturbations et perforation d’Armure  |          106 |           66 |
| Taille des groupes, élites et escortes         |          100 |           66 |
| Finale : puissance, garde et riposte           |          103 |           81 |
| Économie : prix du marchand, repos, événements |          102 |           93 |
| Niveau haut, sauf l’économie                   |           65 |           38 |
| **Niveau haut complet**, deux tirages          | **65 et 81** | **40 et 39** |

- **La méta constante confirme les deux marches.** Pour chacun des quatre héros, le niveau du dessus est plus dur. Aucun cas où la difficulté monte et les victoires aussi : le précédent venait des déblocages ou du tirage.
- **D4 → D5 (−29 points)** vient surtout des dégâts (−21 victoires, p = 0,011) et des groupes (−21, p = 0,013). PV des ennemis et finale pèsent moins.
- **D3 → D4 (−22 points)** n’a pas de cause unique : aucune composante seule ne donne un écart significatif. C’est leur cumul qui use le joueur.
- **La riposte finale n’est pas ce qui rend D4 et D5 difficiles** : elle coûte 5 à 6 victoires sur 160. L’économie ne change rien de mesurable.
- **D5 reste gagnable avec plusieurs voies** : environ 25 %, et 9 à 14 victoires sur 40 pour trois héros. Le Scribe Encre est le plus bas (7 sur 40, dans les deux tirages).

**Décision** : aucun réglage. Si un jour D5 paraît trop dur, agir sur les dégâts ou les groupes plutôt que sur le boss.

Précaution de lecture : relever une composante peut décaler les tirages (premier biome, premiers groupes). Les départs ne sont donc pas toujours identiques, et un écart de moins de 15 victoires sur 160 ne veut rien dire.

## Contrôle Armure (BAL-04d)

Bibliothécaire, même compte et mêmes 80 départs par niveau. « Sans offensives » retire les cartes qui transforment l’Armure en dégâts ou donnent des Épines.

| Voie     |    D3 | D3 sans offensives |    D5 | D5 sans offensives | Tours par victoire, D3 / D5 | PV perdus par combat, étage 3, D3 / D5 |
| -------- | ----: | -----------------: | ----: | -----------------: | --------------------------: | -------------------------------------: |
| Pioche   | 45/80 |              47/80 | 20/80 |              14/80 |                   124 / 146 |                             9,8 / 13,9 |
| Archives | 50/80 |              48/80 | 26/80 |              18/80 |                   114 / 127 |                              9,5 / 9,8 |
| Armure   | 50/80 |              56/80 | 28/80 |              32/80 |                   146 / 170 |                             8,7 / 10,4 |

- **L’Armure ne domine plus.** Elle fait jeu égal avec Archives aux deux niveaux. Face à Pioche en D5, elle gagne 21 départs et en perd 13 (p = 0,23), un écart que le hasard peut expliquer. Le 18 décembre, elle gagnait 37 parties sur 60 quand Pioche en gagnait 18.
- **Sa force vient de la protection ordinaire**, pas de ses attaques : sans cartes offensives, elle gagne autant (+6 en D3, +4 en D5, non significatif).
- Le pilote n’a pris dans aucune des 160 parties Armure une carte qui transforme l’Armure en dégâts. La part offensive vient donc des Épines : Codex du Baobab dans 50 decks sur 80 à chaque niveau.
- **Elle se paie en temps** : 20 à 40 tours de plus par victoire.
- Restent actives sans cartes offensives : les Onglets de Marge (toutes les parties), les reliques d’Épines (Totem d’orage du chaman 22/80 en D3 et 13/80 en D5, Corne de Cernunnos, Gourdin du Dagda…) et les reliques d’Armure (Reliure réactive, Sceau du serpent, Œil de Wadjet).
- **Réserve** : les Épines de plusieurs sources ne s’additionnent pas dans le moteur (REL-04). Corriger ce défaut renforcera l’Armure ; refaire ce contrôle à ce moment-là.

**Décision** : aucun réglage de l’Armure.

## Premiers achats (META-01)

200 premières parties simulées en D0 sur un compte neuf, puis achats possibles.

| Issue    | Parties | Pages, médiane (min – max) | Histoires achetables tout de suite               |
| -------- | ------: | -------------------------: | ------------------------------------------------ |
| Victoire |     167 |               23 (19 – 63) | 3 dans 88 parties, 2 dans 76, 1 dans 2, 4 dans 1 |
| Défaite  |      33 |                         23 | 2 dans 21 parties, 1 dans 11, 3 dans 1           |

- **Une défaite tardive paie presque autant qu’une victoire.** Personne ne repart les mains vides, et la première défaite guidée garantit déjà les 11 Pages de l’Encyclopédie du savoir.
- **La récolte varie du simple au triple** (19 à 63 Pages), sans doute selon le nombre d’étages joués dans la Bibliothèque. La partie du joueur est dans le haut : 61 Pages, 15 Ambre, quatre histoires.
- **Sur un compte complet, environ 13 des 45 histoires n’ajoutent aucun bonus**, parce que le plafond de ce bonus est déjà atteint. Elles servent encore à ouvrir la suivante. L’écran affiche maintenant le bonus de chaque tome et prévient avant l’achat quand il est plafonné.
- Deux histoires, _Hymnes homériques_ et _Mondes sans nom_, n’affichaient que « Bonus permanent ». Leur effet est écrit.

**À décider par le joueur** : la générosité de D0 et le sort des histoires plafonnées. Rien n’est changé.

## Refaire les mesures

```bash
# Une série : niveau, héros, voie, compte, lot, nombre de parties
bash docs/courbe-2026-12-22/serie.sh 5 griot rhythm a courbe1 20 ""
# Même départ, route prudente
bash docs/courbe-2026-12-22/serie.sh 5 griot rhythm a courbe1 20 -prudent --routes careful
# Tableaux
PYTHONUTF8=1 python docs/courbe-2026-12-22/analyse.py courbe1.json courbe2.json courbe3.json
PYTHONUTF8=1 python docs/courbe-2026-12-22/routes.py
```

Les traces brutes (`series/`, plusieurs centaines de Mo) ne sont pas versionnées. Les marches et l’Armure ont été jouées dans une copie du moteur où chaque composante de difficulté se règle à part : [variantes.patch](variantes.patch), puis [marches.py](marches.py). Ce patch ne doit pas être appliqué au jeu.

## Limites

- Le pilote ne choisit ni ses cartes ni ses reliques comme une personne, et une seule voie par héros a été mesurée.
- Entre deux niveaux, la courbe mélange difficulté et nouveaux déblocages. La section sur les marches fige le compte pour les séparer.
- Avec 40 à 60 parties par case, un écart de quelques victoires ne veut rien dire.

# Panlibrarium · Liste de travail

**Mise à jour du 22 décembre 2026** · Règles `2026-12-21.3` · [État du jeu](ETAT_DU_JEU.md) · [Passe du 22/12](passe-nuit-2026-12-22/README.md) · [Derniers résultats](bilan-2026-12-18/OFFENSIVE.md) · [Ancien suivi](TODO-HISTORIQUE.md)

## Reprendre ici

**Prochaine étape proposée · écran de récompense compact sur un vrai téléphone (VIS-04c)** — Les décisions de la [passe du 22/12](passe-nuit-2026-12-22/README.md) ont été tranchées le matin, puis l’ensemble a été relu. Reste à choisir le libellé de la rareté UNCOMMON. Côté équilibrage, BAL-04c a écarté l’hypothèse du pilote : environ la moitié des départs meurent avant la finale (BAL-05), et la riposte du boss, Koschei en tête, cause le plus de finales perdues.

| Besoin                                   | Premier ticket | Où aller                           |
| ---------------------------------------- | -------------- | ---------------------------------- |
| Retouches graphiques, lisibilité, mobile | VIS-04c        | [Écrans et illustrations](#visuel) |
| Pioche, Archives, Armure et boss         | BAL-04d        | [Équilibrage](#equilibre)          |
| Courbe D1–D5 avec déblocages             | BAL-03c        | [Équilibrage](#equilibre)          |
| Envie de relancer, routes et variété     | REJ-01         | [Rejouabilité](#rejouabilite)      |
| Déblocages et liberté de progression     | META-01        | [Progression](#progression)        |
| Premières parties, ressenti et appareils | QA-02          | [Essais](#essais)                  |
| Scribe Effacé, décisions et super boss   | NAR-02c        | [Histoire](#histoire)              |
| Sauvegardes, performances et livraison   | TECH-03        | [Fiabilité](#fiabilite)            |
| Commandes et compte rendu                | SUIVI          | [Boîte à outils](#suivi)           |

### Consigne courte à copier pour une session

> Lis uniquement « Reprendre ici » et le ticket VIS-04c de docs/TODO.md. Réalise ce ticket, teste ce qui a changé et mets à jour la case, la preuve et la prochaine action. Si une validation humaine manque, laisse-la ouverte. Évite de refaire l’audit ou les simulations générales.

Remplacer l’identifiant selon le sujet. Pour retrouver un ticket, utiliser par exemple `rg -n -A 3 "^- .*VIS-04a " docs/TODO.md`. Les chemins sont relatifs à la racine du dépôt. Les dossiers indiqués au début d’une section s’appliquent aux noms de fichiers courts.

- **Session courte, effort faible** — Une vérification, une capture, un test, une retouche locale ou un texte FR/EN. Prendre une seule case et son contexte immédiat.
- **Session standard, effort moyen** — Une modification de règle ou d’interface avec tests. Conserver une comparaison avant/après. Réserver une analyse plus poussée aux écarts inexpliqués, aux sauvegardes et aux décisions qui touchent plusieurs systèmes.
- **En fin de session** — Cocher uniquement ce qui a une preuve. Si le travail est partiel, ajouter sous la case la dernière étape réussie, le blocage éventuel et le prochain geste. Reporter en haut l’identifiant suivant. Inscrire les mesures dans un compte rendu daté et conserver ici un lien court.

**Ordre proposé avant le prochain ajout de contenu** — D’abord rendre les décisions lisibles et vérifier la finale. Ensuite observer deux parties consécutives, les parcours de déblocage et la reprise sur téléphone. Préparer en parallèle la continuité du Scribe avec les scènes existantes. Décider du rôle du Censeur une fois les conséquences d’un premier choix jouables. Les priorités suivantes sont des recommandations de travail.

### Acquis à préserver

- [x] **VIS-01 et VIS-02** — Combat chargé et gestes vérifiés en navigateur, états du marchand et des événements harmonisés. [Preuves et limites](PASSE_AUTONOME_2026-10-12.md).
- [x] **UI-01 à UI-05** — Accueil, Bibliothèque, collection, bestiaire, historique, classement et règles harmonisés. [Menus](REFONTE_MENUS_2026-10-11.md).
- [x] **ART-00** — [275 illustrations de cartes](ILLUSTRATIONS_CARTES_2026-10-10.md), [101 illustrations d’ennemis dont 18 boss](ILLUSTRATIONS_ENNEMIS_BOSS_2026-10-10.md) et [lieux et événements](ILLUSTRATIONS_LIEUX_2026-10-10.md) intégrés. Garder la direction peinte, encre et laiton.
- [x] **TECH-01** — Contrats d’effets, reprise d’anciennes statistiques, récompenses, achats et purges déjà couverts sur les scénarios de [l’ancien suivi](TODO-HISTORIQUE.md). Maintenir ces tests.
- [x] **JEU-01** — [Premier embranchement, Encre au deuxième combat, Refrain et diversité des récompenses](bilan-2026-12-18/CORRECTIONS.md), [groupes](bilan-2026-12-18/RENCONTRES.md), [défi du boss](bilan-2026-12-18/BOSS.md) et [Onglets](bilan-2026-12-18/ONGLETS.md) en place. Vérifier leur usage en conditions réelles.
- [x] **BAL-00** — Quatre attaques de Pioche et Archives, bonus visible et D4 intermédiaire intégrés. [Bilan et variante écartée](bilan-2026-12-18/OFFENSIVE.md). Les tests ciblés passent. L’amélioration des chances de victoire reste à confirmer dans BAL-04.
- [x] **NAR-01** — Dix scènes du Scribe et trente réponses dans chaque langue inventoriées. [Diagnostic des tirages et de la finale](bilan-2026-12-18/AVANT-CONTENU.md).

<a id="visuel"></a>

## 1. Écrans et illustrations

**But** — Le joueur peut évaluer les options, prévoir les conséquences puis agir sans toucher la mauvaise cible. Commencer par une scène reproductible. Les anciennes captures servent à choisir le cas à retester. Les composants de jeu sont sous `src/app/game/_components/`. [Audit visuel](AUDIT_VISUEL_ET_TODO.md) · [Combat mobile](PASSE_COMBAT_MOBILE_2026-10-11.md).

### P1 · Comparer et décider sur téléphone

- [x] **VIS-04a · État initial des récompenses** — Ouvrir `rewards/RewardScreen.tsx` après un combat ordinaire. Prendre trois cartes dont une encrée et une à texte long. Noter à 390 × 844 combien de noms, coûts, effets et commandes sont visibles sans défilement. Joindre capture, langue et étapes de reproduction. [Ancienne capture](mobile-2026-10-11/390x844-rewards.png).
  - 22/12 · Fait en émulation, FR et EN : 2 noms, coûts et effets visibles sur 3, 0 variante encrée sur 2, troisième carte hors écran. [Compte rendu et captures](passe-nuit-2026-12-22/VIS.md).
- [x] **VIS-04b · Comparaison** — Si la lecture comparative échoue, essayer une ligne ou liste compacte par option avec nom, coût, effet déterminant et disponibilité de la variante encrée. Garder le détail accessible en un geste et l’option de passer. Valider que consulter, revenir ou glisser ne choisit aucune carte et que le choix final est attribué une seule fois.
  - 22/12 · Fait : ligne compacte sur téléphone et en paysage bas (`RewardCardOption.tsx`, `use-compact-reward-layout.ts`), 3 offres sur 3 lisibles à 390 × 844. Cinq tests dans `RewardScreen.test.tsx` : consulter, revenir ou glisser ne choisit rien, un double toucher ne choisit qu’une fois. La page `/dev/rewards-preview` qui a servi aux captures a été supprimée le 22/12 au matin. [Preuves](passe-nuit-2026-12-22/VIS.md).
- [ ] **VIS-04c · Formats extrêmes** — Rejouer avec 320 px de largeur, un paysage de faible hauteur et un bureau de 1 440 px. Vérifier FR/EN, clavier, focus, texte long, aucun bouton recouvert. Contrôler que les branches A/B ne sont proposées que lors d’une vraie amélioration. Archiver les mêmes scènes après correction.
  - 22/12 · Partiel : bon à 390 × 844, 844 × 390 et 1 440 × 900. À 320 × 568, un court défilement est nécessaire. **À 568 × 320, 2 offres sur 3 seulement.** Aucun bouton recouvert. Les branches A/B diffèrent toujours de la carte de base. Prochain geste : masquer la consigne ou passer à trois colonnes étroites en paysage bas, puis tester sur téléphone. [Détails](passe-nuit-2026-12-22/VIS.md).
- [ ] **VIS-05a · Menaces hors cadre** — Dans `combat/EnemyCard.tsx`, `combat-battlefield.tsx` et `combat-mobile-grid.tsx`, préparer cinq ennemis, deux alliés et dix cartes. Défiler jusqu’à masquer une attaque. Identifier les dégâts totaux, la cible sélectionnée et les intentions cachées. Si nécessaire, garder le total visible et signaler les menaces hors champ sans divulguer une intention masquée.
- [ ] **VIS-05b · Ciblage** — Avec la même scène, essayer inspection longue, glissement, sélection, annulation et changement de cible. Tuer la cible du milieu et rejouer une attaque de zone. Vérifier portrait, barre de vie, icônes et texte de chaque entité. Aucun geste de lecture ne doit jouer de carte.
- [ ] **VIS-06a · Lire les synergies** — Dans `combat/HandArea.tsx`, `GameCard.tsx`, `InkGauge.tsx`, comparer Histoire Orale avant/après Vision, puis Archives d’Apollon après Index et au tour suivant. Essayer une carte améliorée, une encrée et un ennemi avec Armure. Le bonus affiché, les dégâts après protection et les PV réellement perdus doivent s’expliquer. Vérifier le retour à zéro.
  - 22/12 · Pas encore de code. L’analyse et la liste des tests à écrire sont dans [VIS](passe-nuit-2026-12-22/VIS.md#vis-06a--analyse-préliminaire-sans-modification). La main et le moteur utilisent la même fonction de bonus.
- [ ] **VIS-06b · Anticiper la fin de tour** — Vérifier les Onglets avec deux puis trois cartes en main, le Refrain à 2/3 avant rupture et le défi du boss aux tours 1 et 2. Observer si le joueur sait annoncer la conséquence avant validation. Retoucher le libellé ou l’ordre des éléments qui l’induisent en erreur.
- [ ] **VIS-07 · Carte du monde et salles** — Vérifier `map/FloorMap.tsx`, `merchant/`, `special/` et `preboss/`. Distinguer route accessible, route passée et destination bloquée sans dépendre de la couleur. Montrer le prix, le coût en PV, la raison d’indisponibilité et le résultat d’un choix au toucher. Reprendre après achat ou événement et vérifier le coût unique.

### P2 · Finition graphique, son et textes

- [ ] **UI-06 · Menus et Bibliothèque** — Revoir l’accueil avec et sans partie, les prérequis, le gain après plafond, les fiches verrouillées, les listes longues, la recherche vide et le retour après fermeture. Vérifier les marges iOS, le contraste des petits chiffres, le clavier et le focus des modales. Conserver les captures des cas corrigés.
- [ ] **ART-01a · Inventaire des retouches** — Parcourir cartes en grand et en main, portraits de boss, invocations, lieux et choix. Pour chaque anomalie relever identifiant, fichier, écran, capture et défaut précis de cadrage, netteté, contraste ou cohérence. Essayer d’abord cadrage et fond du texte. Comparer à taille de jeu et contrôler le poids de l’image.
- [ ] **ART-01b · Manques réels** — Après ART-01a, isoler les besoins du prologue, des reliques, objets et décors. Pour chaque image retenue préciser usage, format, silhouette, zone masquée par l’interface, provenance et taille cible. Vérifier le chargement, l’image de secours et la cohérence avec la [direction des cartes](card-design-bible.md).
- [ ] **VIS-03 · Audio et mouvement** — Rejouer frappe multiple, Armure, Épines, poison, saignement, soin et Encre à vitesse normale puis rapide. Refaire en mouvement réduit et en muet après une interruption. Relever les volumes gênants, effets superposés ou animations qui cachent la cible. Vérifier que l’ordre des actions et le résultat restent identiques. [Animations existantes](ANIMATIONS_COMBAT_2026-10-12.md).
- [ ] **TXT-01 · Compréhension FR/EN** — Relire prologue, tutoriel, cartes complexes, reliques à compteur et bestiaire dans les deux langues. Demander une reformulation des coûts, cibles et durées avant usage. Corriger les ambiguïtés et vérifier accents, pluriels, variables et troncatures dans les deux formats.
  - 22/12 · Partiel : 28 noms anglais et 4 noms français de cartes ajoutés, 27 noms accentués, cartes du bestiaire nommées d’après l’ennemi traduit, historique `/runs` traduit. Accents restaurés dans les reliques et les capacités ennemies, puis à la main dans les dix scènes du Scribe le 22/12 au matin. **Le reste de `fr.ts` est à traiter**, avec une relecture. L’outil ponctuel de la nuit a été supprimé ; sa méthode est décrite dans la [coordination](passe-nuit-2026-12-22/COORDINATION.md#txt-01--textes-fren-partiel). [Détails](passe-nuit-2026-12-22/COORDINATION.md#txt-01--textes-fren-partiel).

<a id="equilibre"></a>

## 2. Équilibrage

**Objectif** — Une montée exigeante et gagnable malgré les déblocages. Aucun pourcentage cible humain n’est arrêté. Distinguer puissance des cartes, possibilité de les obtenir, décisions du pilote et habileté réelle. [Mesures actuelles et commandes](bilan-2026-12-18/OFFENSIVE.md) · [Comparaison Armure](bilan-2026-12-18/ARMURE.md).

| Repère du 21 décembre                  | Ce qui est mesuré                                                            | Conséquence pour la suite                                                                 |
| -------------------------------------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| D1 → D5 avec progression               | Bibliothécaire, mêmes 60 essais par niveau, 58 → 48 → 44 → 32 → 22 victoires | Courbe globale descendante. D1 très accessible. Vérifier les autres héros.                |
| D4 → D5, six stratégies                | 211/360 → 133/360. L’écart passe de 29,2 à 21,7 points                       | D4 plus dure. La Bibliothécaire pèse la moitié des essais. Vérifier le passage depuis D3. |
| D5 à 36 histoires                      | Pioche 19/60, Archives 20/60, Armure 24/60                                   | Analyser la préparation du tour et les pertes contre les groupes.                         |
| D5 à 45 histoires, collection complète | Pioche 19/60, Archives 17/60, Armure 25/60                                   | Le rapprochement vient surtout du recul d’Armure. Vérifier les finales perdues.           |

### P1 · Comprendre la finale avant une nouvelle modification

- [x] **BAL-04a · Décrire une défaite** — Avec `scripts/simulate.ts` et `simulation-combat-policy.ts`, retrouver une finale perdue en Pioche ou Archives à collection complète. Conserver graine, héros, deck, reliques, boss, PV d’entrée, main, énergie, Encre et menace visible aux tours 1 à 3. Identifier le premier enchaînement possible et son coût. Si le journal ne suffit pas, ajouter une trace locale optionnelle sans modifier le tirage.
  - 22/12 · Fait sur un cas : `bilan-1812-0`, Pioche, D5 max, finale Koschei. Le premier enchaînement possible au tour 1 est Archives du Temple → Malédiction d’Obsidienne (3 Énergie), non joué. Outil `scripts/trace-finale.ts`. Archives mesurées ensuite dans BAL-04c. [Rapport](passe-nuit-2026-12-22/BAL-04.md).
- [ ] **BAL-04b · Tester l’ordre des actions** — Rejouer le même état avec l’attaque immédiate puis avec préparation. Comparer Vision → Histoire Orale, récupération → Archives d’Apollon, retour d’archive → Page du Nécronomicon. Noter dégâts utiles, Armure sacrifiée, cartes restantes, défi du boss et survie au tour suivant. Ne donner au pilote aucune information cachée.
  - 22/12 · Fait sur le même cas : avec préparation, la défaite devient une victoire en 9 tours (7 PV restants). L’attaque immédiate et le respect du défi perdent. À étendre à d’autres départs. [Rapport](passe-nuit-2026-12-22/BAL-04.md).
  - 22/12 matin · Généralisé par les rejeux de BAL-04c sur 61 finales : la préparation ne gagne qu’une finale nette par voie, l’attaque immédiate aucune. Les trois enchaînements cités n’ont pas été comparés un par un.
- [x] **BAL-04c · Localiser la cause** — Sur plusieurs boss, classer les défaites par absence d’offre, attaque jamais piochée, coût d’installation, préparation non reconnue par le pilote, perte de PV avant la finale ou riposte impossible à absorber. Comparer les finales atteintes et les finales gagnées avec les mêmes dénominateurs. Retenir une seule hypothèse à corriger.
  - 22/12 · Fait sur 60 départs par voie, D5 max, collection complète. Pioche 20/60, finales 20/32. Archives 24/60, finales 24/29. **Hypothèse du pilote écartée** : la préparation ne gagne qu’une finale nette par voie (+3 −2 en Pioche, +2 −1 en Archives). Environ la moitié des départs meurent avant la finale (28 et 31). Première cause des finales perdues : la riposte du boss. Koschei n’est battu qu’une fois sur 6. Aucune carte ni aucun pilote modifié. Ces départs ne sont pas ceux du bilan du 21/12 : ne pas comparer les totaux. [Rapport](passe-nuit-2026-12-22/BAL-04.md).
- [ ] **BAL-04d · Contrôle Armure** — Comparer Pioche, Archives et Armure à départ et méta identiques. Distinguer protection ordinaire, conversion d’Armure en dégâts et Épines. Refaire un contrôle sans cartes offensives d’Armure, en recensant les reliques et objets qui restent actifs. Mesurer aussi le nombre de tours. Ne pas répéter le simple passage de +2/+6 à +3/+9, déjà testé.
- [ ] **BAL-04e · Confirmation indépendante** — Après une modification justifiée, garder une liste de graines inédites hors des réglages. Exporter les parties avant et après. Comparer résultats par voie, par boss et par lot, avec gains et pertes sur les mêmes départs. Si le gain change de signe selon le lot, indiquer l’incertitude et éviter de multiplier les ajustements.

### P1 · Vérifier toute la montée

- [x] **BAL-03a · Fidélité des parcours** — Comparer les biomes proposés par `src/game/engine/run.ts` à ceux de `scripts/simulate.ts`. Tester la Bibliothèque en D0 et D1–D5, au départ puis au changement d’étage. Préserver la possibilité de reproduire les anciennes séries. Documenter la règle de choix et vérifier qu’une graine rejouée produit le même trajet.
  - 22/12 · Fait. Le simulateur ne proposait jamais la Bibliothèque en D1–D5 et ignorait l’Atlas. Ajouts : `scripts/simulation-biomes.ts`, option `--biomes legacy|game` et test `simulation-biomes.test.ts`. **Depuis le 22/12 au matin, `game` est la valeur par défaut** ; `legacy` rejoue les anciennes séries à l’identique. Constats côté jeu : `recoverPendingBiomeChoices` propose toujours `[LIBRARY, x]`, et le trajet des étages 2–3 dépend du RNG du reducer. [Rapport](passe-nuit-2026-12-22/BAL-03.md).
- [x] **BAL-03b · Comptes en progression** — Reprendre [le premier compte](bilan-2026-12-18/profils-d1-d5.json) et [le second](bilan-2026-12-18/profils-confirmation.json). Vérifier par niveau histoires, pouvoirs, cartes et reliques réellement éligibles, bestiaire et versions de règles. Garder D0 sans méta et D5 complète dans des groupes séparés.
  - 22/12 · Fait. Comptes reproduits. Pouvoir 1 seulement de D1 à D5 : l’acheteur simulé dépense les Glyphes. Pages figées après D0, D0 hors jeu, `papyrus_d_ani` modifié depuis, profils sans version de règles. `--save-climb` enregistre désormais la version. [Rapport](passe-nuit-2026-12-22/BAL-03.md).
- [ ] **BAL-03c · Comparaison par héros** — Pour les quatre héros, employer les mêmes préfixes à chaque niveau et comparer D1 à D5 avec les déblocages du niveau. Commencer par une petite série reproductible et élargir les écarts douteux. Publier victoires/total, morts par étage, groupes, élites, finales atteintes, finales gagnées et tours. Donner aussi une moyenne où chaque héros pèse autant.
- [ ] **BAL-03d · Vérifier les deux marches** — Comparer D3 → D4 et D4 → D5 en séparant PV, dégâts, fréquence des élites et riposte finale. Rejouer les cas où la difficulté monte et les victoires augmentent. Distinguer variation de tirage et effet d’un déblocage en refaisant le cas à méta constante. Conserver une D5 gagnable avec plusieurs voies.
- [ ] **BAL-01 · Autres voies** — Contrôler Scribe Encre/Épuisement, Griot Rythme/Saignement/Poison et Fou Dette. Commencer en D2 et D5. Comparer temps d’installation, premiers dégâts reçus et capacité à finir un groupe ou une cible unique. Vérifier notamment les trois premiers tours et l’accès à Gris-Gris. Distinguer un héros difficile à apprendre d’une stratégie réellement en échec.
- [ ] **BAL-05 · Rencontres ordinaires** — Dans `run.ts`, `combat.ts` et `enemies.ts`, relever les duos, trios et quatuors rencontrés, l’intention du premier tour, les dégâts inévitables et le nombre d’actions avant défaite. Rapporter les morts au nombre de rencontres de chaque taille. Vérifier que la diversité des groupes ne disparaît pas après correction.
  - 22/12 · Partiel : une série D2 Scribe Encre, 59/60, aucune mort sur 1 409 combats ordinaires. Il manque D5 et les autres héros. Séries prêtes dans `passe-nuit-2026-12-22/outils/lancer-series.sh`. [Rapport](passe-nuit-2026-12-22/STATS-RENCONTRES-ROUTES-RELIQUES.md).

<a id="rejouabilite"></a>

## 3. Rejouabilité et plaisir de jeu

**Question à trancher** — Après une partie, quelle décision le joueur voudrait-il prendre autrement à la suivante ? Consigner un exemple précis et le comportement de la deuxième partie. [Observations de décembre](bilan-2026-12-18/README.md) · [Cartes](AUDIT_CARTES_ET_TODO.md) · [Reliques](AUDIT_RELIQUES_ET_TODO.md).

### P1 · Changer de plan d’une expédition à l’autre

- [ ] **REJ-01 · Première vraie décision** — Rejouer le départ guidé puis une nouvelle tentative en D0. Relever avant le quatrième combat la première carte, route ou dépense d’Encre qui oriente le deck. Si deux tentatives se jouent à l’identique, essayer une alternative dans une récompense ou un événement existant. Vérifier que les deux options ont une raison d’être et que le tutoriel reste compréhensible.
- [x] **REJ-02 · Itinéraires** — Dans `src/game/engine/run.ts` et `run-conditions.ts`, comparer deux routes disponibles au même embranchement. Compter les bifurcations qui changent réellement risque, récompense ou accès au marchand, repos et atelier. Tester un départ sans marchand et un deck aléatoire. Documenter les situations où la destination est systématiquement choisie pour un seul déblocage.
  - 22/12 · Fait sur 7 200 cartes générées. Le marchand est toujours seul en salle 8 : aucun embranchement n’y donne un accès exclusif, et un départ sans marchand est la règle. 85,3 % des embranchements changent le risque, le repos/atelier ou le contenu. Plus d’écart d’élites après la salle 10. Piste : marchand sur certaines voies seulement. [Rapport](passe-nuit-2026-12-22/STATS-RENCONTRES-ROUTES-RELIQUES.md).
- [ ] **REJ-03 · Rythme et longueur** — Mesurer durée réelle, combats et tours par étage, taille finale du deck, cartes acceptées, refusées, retirées et temps passé à lire. Comparer une victoire courte, une victoire longue et une défaite tardive. Localiser les combats gagnés d’avance qui s’éternisent et les choix répétés sans enjeu. Tester un changement local à la fois.
  - 22/12 · Partiel, simulation D2 : environ 32 combats et 68 tours par partie, deck final de 38 cartes. Les combats ordinaires durent 1,4 à 2,4 tours, et environ 31 % des tours sont sans enjeu. Durée réelle non mesurée.
- [ ] **REJ-04 · Deuxième partie libre** — Exploiter QA-03. Comparer intention annoncée et choix effectifs du héros, de la première destination, du premier pouvoir et des trois premières récompenses. Identifier une envie de tester une synergie, un objectif de progression ou un frein précis. Si la personne s’arrête, consigner sa raison sans l’inciter à relancer.
- [ ] **REJ-05 · Fin de partie** — Examiner `run-end/RunOutcomeScreen.tsx` et `/runs` après victoire, défaite et abandon. Vérifier que le joueur identifie la cause du résultat, ce qu’il conserve et ce qu’il peut tenter ensuite. Si nécessaire, proposer une indication fondée sur sa partie, sans ajouter d’écran obligatoire. Tester la reprise et la navigation vers la Bibliothèque.
  - 22/12 · Partiel : la rareté des déblocages est maintenant traduite. La cause d’une défaite se limite au type de rencontre. Aucune indication sur ce qu’on peut tenter ensuite : piste d’une ligne « vous pouvez débloquer X ». [Détails](passe-nuit-2026-12-22/COORDINATION.md#rej-05--fin-de-partie-revue-de-code-partiel).

### P2 · Variété des cartes, améliorations et reliques

- [ ] **BAL-02a · Offres et doublons** — Séparer cartes éligibles, proposées, prises, jouées et retirées, par héros, étage et niveau de collection. Examiner particulièrement Archives d’Apollon après son bonus offensif. Mesurer copies par deck, part des cartes jouées, position dans l’offre et durée des combats. Comparer à l’[ajustement des offres](bilan-2026-12-18/CORRECTIONS.md).
- [ ] **BAL-02b · Branches A/B** — Dans `card-upgrades.ts` et `card-offers.ts`, lister les branches systématiquement ignorées, contrôler la variante encrée et les effets qu’elle conserve. Demander au joueur dans quel deck il choisirait chaque branche. Pour chaque anomalie distinguer texte, disponibilité et puissance. Vérifier effet, coût et aperçu après correction.
- [ ] **BAL-02c · Diversité des stratégies** — Croiser les treize orientations du simulateur avec les cartes disponibles au premier étage et au dernier. Vérifier qu’un déclencheur et une récompense accessibles se rencontrent dans la même partie. Examiner Griot, Fou, puis biomes africain et aztèque. Consigner au moins un exemple d’adaptation réussie et un échec d’installation.
- [ ] **REL-01 · Reliques dominantes** — Comparer offres, achats, refus et usages au même stade. Examiner `bookmark`, `spectral_inkwell`, `arcane_reservoir`, `energy_crystal`, puis `philosophers_tome` et `eternal_flow` avec et sans bonus permanents. Contrôler les cumuls Poison/Saignement. Comparer les choix de boss à rareté et biome comparables. Éviter de confondre l’effet d’une relique tardive et la survie nécessaire pour l’obtenir.
  - 22/12 · Outil prêt, une seule série D2 : `spectral_inkwell` prise 44 fois sur 44 offres. `bookmark`, `arcane_reservoir`, `philosophers_tome` et `eternal_flow` jamais proposées. Rien de concluant.
- [ ] **REL-02 · Compréhension et mémoire** — Faire choisir une relique avant de donner une explication, puis demander son effet après un combat. Comparer description FR/EN, compteur visible et déclenchement réel. Vérifier les contreparties sur téléphone et la concordance avec `relics.ts`. Reprendre l’audit statistique lorsque le volume de parties humaines le permet.

<a id="progression"></a>

## 4. Progression permanente

Repères dans [META_PROGRESSION.md](META_PROGRESSION.md), `src/game/data/histoires.ts`, `src/game/engine/meta.ts`, `rewards.ts` et `src/app/library/_components/HistoireModal.tsx`. Distinguer les **45 histoires achetables** de la relation avec un PNJ.

- [ ] **META-01 · Premiers achats** — Sur un compte neuf, terminer le premier combat puis perdre ou gagner. Relever Pages gagnées, premier achat possible, prérequis, bonus promis et effet au départ suivant. Vérifier le plafonnement, les places d’alliés et l’intérêt du deuxième palier russe. Noter les achats que personne ne comprend ou n’envisage.
  - 22/12 · Calcul statique seulement. Première histoire en environ 6 combats. Palier 3 hors Bibliothèque : environ 130 à 140 combats ordinaires équivalents, prérequis compris. [Table](passe-nuit-2026-12-22/COORDINATION.md#meta-01--meta-04--coûts-des-histoires-calcul-statique).
- [ ] **META-02 · Dépendance à l’Égypte** — Mesurer le délai réel jusqu’aux pouvoirs 2 et 3, destinations proposées et choisies, Glyphes obtenus après victoire ou défaite, achats concurrents. Comparer à une route où l’Égypte apparaît rarement. Si elle devient obligatoire dans les faits, comparer une source alternative et un coût ajusté, puis vérifier Griot et D5 complète.
- [ ] **META-03 · Effet des déblocages** — Séparer acquisition de cartes et reliques, bonus des histoires, alliés et pouvoirs. Comparer des départs identiques en changeant une famille à la fois. Noter capacité d’Encre, soins, PV maximaux, énergie et survie au dernier boss. Vérifier les gains de PV des événements répétés et les prérequis des histoires retirées.
- [ ] **META-04 · Objectifs après victoire** — Relever la fréquence de nouveaux déblocages après 0, 3, 6, 10 et 20 parties. Vérifier doublons de seuils du bestiaire, ressources devenues inutiles, premier gain de difficulté et répétition. Demander quel déblocage le joueur vise ensuite et quelle décision ce but modifie.

<a id="essais"></a>

## 5. Essais humains et appareils

Une simulation vérifie une tendance, un navigateur émulé vérifie une interface, un essai humain renseigne sur le plaisir et la compréhension. Conserver les trois types de résultats séparément. Ces cases restent ouvertes tant que leurs observations manquent.

- [ ] **QA-02 · Première découverte** — Compte sans progression. Observer la première utilisation volontaire d’Encre, la lecture d’une intention, le choix événement/marchand/élite et le premier achat. Laisser jouer sans conseiller une stratégie. Tester les quatre héros dès leur disponibilité, en particulier le premier essai du Griot. Relever les morts précoces et la première incompréhension.
- [ ] **QA-03 · Envie de relancer** — Après victoire ou défaite, laisser le joueur libre de quitter. Demander « Qu’as-tu envie d’essayer différemment ? » puis « À quel moment pensais-tu avoir gagné ou perdu ? ». Noter la réponse exacte, la relance spontanée et la première décision différente. Lier le résultat à REJ-04.
- [ ] **QA-04 · Compréhension avancée** — Sur une partie D4 ou D5, proposer un combat de groupe et un boss. Demander à la personne de prévoir sa protection, les dégâts et le résultat d’un pouvoir. Observer un arbitrage Encre contre attaque encrée et un tour de préparation. Comparer avec BAL-04 sans assimiler le comportement humain à celui du pilote.
- [ ] **QA-01a · Android physique** — Priorité au Redmi Note 11 Pro 5G indiqué par le joueur. Noter version Android, navigateur et mode installé. Tester portrait et paysage, main chargée, ciblage, marchand, événement, récompense et boss. Mettre en veille, rouvrir, passer hors ligne puis revenir. Comparer la salle, les PV et les achats avant/après.
- [ ] **QA-01b · iPhone physique** — Refaire QA-01a dans Safari puis depuis l’écran d’accueil. Vérifier encoches, barre inférieure, clavier, modales, audio après verrouillage et reprise après fermeture. Documenter séparément les résultats du navigateur et de la PWA.

### Fiche rapide à compléter par essai

| Informations | À renseigner                                                                          |
| ------------ | ------------------------------------------------------------------------------------- |
| Contexte     | Date, règles, personne anonymisée ou pilote, expérience, appareil, langue et durée    |
| Départ       | Héros, difficulté, graine si disponible, histoires, pouvoirs, condition et biome      |
| Décisions    | Première orientation, hésitation, pivot, Encre, carte ou relique marquante            |
| Friction     | Salle, action, résultat attendu, résultat obtenu, reproduction et capture si possible |
| Issue        | Étage, groupe ou boss, victoire/défaite/abandon, durée ressentie, acquisition         |
| Suite        | Relance spontanée, raison donnée, changement réel et identifiant à traiter            |

<a id="histoire"></a>

## 6. Histoire, PNJ et super boss

**Intention du jeu** — Les choix lors des rencontres avec un PNJ doivent pouvoir être reconnus plus tard et influencer le super boss final. Le Scribe Effacé et le Censeur constituent la première piste documentée. La place du Censeur et la conséquence précise restent à décider. [Vision narrative](evolution-histoire.md) · [Vérifications dans le code](bilan-2026-12-18/AVANT-CONTENU.md).

### P1 · Rendre l’histoire existante accessible

- [x] **NAR-02a · Contrat de mémoire** — Suivre les réponses de `src/game/engine/run-events.ts` à `src/game/schemas/run-state.ts`, puis à `src/server/services/run/run-progression-sync.service.ts` et au départ dans `run.ts`. Décrire les cas inconnu, ignoré, hostile, neutre et compatissant. Vérifier les valeurs de compte 1, 2 et 3. Décider de la répétition d’un choix, de la défaite et de l’abandon. Ne pas traiter une absence comme une réponse neutre.
  - 22/12 · Fait (tests). Codes : 1 hostile, 2 neutre, 3 compatissant. L’absence vaut « inconnu ». Défaite et abandon conservent les réponses. Souvenir par compte. Trois bugs corrigés : écrasement, valeurs non valides, `NaN`. Nouveau module `scribe-memory.ts`. [Contrat](passe-nuit-2026-12-22/NAR-02.md).
- [x] **NAR-02b · Premier lien entre deux parties** — Utiliser les scènes 1 et 2 existantes. Aider, refuser ou répondre de façon neutre, clore la partie puis en démarrer une autre. Relire le souvenir sans additionner deux fois l’attitude. La scène suivante doit reconnaître le choix dans les deux langues. Préserver la découverte initiale d’un compte sans souvenir.
  - 22/12 · Fait (tests, pas de navigateur). Champ `scribeMemory` figé au départ. La scène 2 rappelle la réponse à la scène 1 en FR et EN, textes relus. **Décisions confirmées le 22/12 au matin** : une scène mémorisée n’est plus reproposée, même par le tirage de repli ; la première réponse fait foi ; la mémoire est commune à tous les héros. [Raisons](passe-nuit-2026-12-22/NAR-02.md).
- [ ] **NAR-02c · Continuité des dix scènes** — Vérifier l’ordre et les paliers, dont la scène 10 en D5. Aujourd’hui six rencontres devraient tenir au troisième étage pour tout terminer en une campagne. Répartir les scènes entre les parties. Comparer une rencontre de rattrapage en l’absence de Bibliothèque et un emplacement réservé. Mesurer les occasions réellement accessibles, les refus et les événements ordinaires conservés.
  - 22/12 · Partiel : analyse statique des paliers. Avec la mémoire entre parties, la contrainte « six scènes au troisième étage » disparaît. Les scènes 1 et 2 dépendent encore de la Bibliothèque.
- [x] **NAR-02d · Reprise et intégrité** — Tester sauvegarde avant et après choix, fermeture, deuxième validation, synchronisation tardive, changement de héros, ancien compte et partie en cours. Vérifier qu’un souvenir est enregistré une seule fois et que le joueur peut poursuivre sans perdre son expédition. Tester deux suites de choix de même attitude totale avec des réponses différentes.
  - 22/12 · Fait par 10 tests d’intégration sur base simulée (`scribe-memory-lifecycle.test.ts`) : sauvegarde avant et après, double validation, synchronisation tardive, abandon, changement de héros, ancien compte. Depuis le 22/12 au matin, une réponse au Scribe déclenche une sauvegarde immédiate. Un choix ne peut plus guère se perdre quand une nouvelle partie remplace l’ancienne.

### P3 · Premier contenu narratif à arbitrer

- [ ] **NAR-03a · Place du Censeur** — Comparer une finale principale à une confrontation facultative après D5. Préciser accès, refus, rejouabilité, défaite, récompenses, historique et mode infini. La campagne se termine actuellement après le boss du troisième biome. Le Censeur a une illustration et aucune définition jouable. Consigner la décision avant de modifier la victoire de campagne.
- [ ] **NAR-03b · Une décision, une mécanique** — Prototyper une conséquence de la neuvième rencontre sur les histoires dangereuses. Tester deux possibilités. Le joueur pourrait récupérer une carte censurée ou choisir une carte à mettre de côté pour interrompre une attaque. Prévoir un parcours viable sans souvenir, un effet lisible avant l’action et un rappel du choix qui l’explique. Comparer à deck et tirage identiques.
- [ ] **NAR-03c · Finale complète** — Après arbitrage, définir ennemi, intentions, riposte, interface, textes et résultat. Tester les quatre héros avec et sans souvenir, reprise en plein combat, refus, victoire, défaite et seconde tentative. Dans l’option facultative, conserver la victoire D5 déjà acquise et éviter la double attribution.
- [ ] **CONTENT-01 · Extensions à trier ensuite** — Autres PNJ récurrents, quêtes et serments de biome, sceaux, codex, variables mythiques, quatre fins envisagées, héros, cartes et histoires dédiées. Reprendre aussi la revue mythologique du [document de conception](evolution-histoire.md). Pour chaque ajout, définir la nouvelle décision offerte, le coût de production et le risque de dilution des récompenses.

<a id="fiabilite"></a>

## 7. Fiabilité et livraison

- [ ] **TECH-03 · Sauvegardes** — Vérifier `src/app/game/_services/run-save-client.ts`, `reward-checkpoint.ts`, `run-phase.ts` et les services de `src/server/services/run/`. Tester fermeture avant et après validation, rechargement, perte de réseau, envoi répété et ancienne sauvegarde. Comparer salle, main, archives, bonus du tour, achats, récompenses et état du boss. Une action confirmée ne doit jamais être payée ou créditée deux fois.
  - 22/12 · Partiel. Double envoi concurrent corrigé (`run-persistence.service.ts`). 39 tests d’aller-retour JSON ↔ schéma sur boss, élites et reliques. Fin de partie rejouée sans double crédit. **Double dépense de Pages corrigée le 22/12 au matin** : la Bibliothèque ne dépense plus ce que la partie en cours doit encore débiter et affiche ces ressources comme réservées. Le déblocage d’histoire est une transaction sérialisable, et une sauvegarde ne peut plus faire reculer le marchand de départ (11 tests). Restent ouverts : victoire non confirmée transformée en abandon, limite de 64 Ko de `keepalive`, essai sur téléphone. [Rapport](passe-nuit-2026-12-22/TECH-03_DATA-01.md).
- [ ] **PERF-01 · Téléphones modestes** — Partir du [rapport existant](PASSE_AUTONOME_2026-10-12.md). Sur une partie longue, relever temps d’ouverture, ralentissements en combat chargé, mémoire disponible et réactivité après plusieurs ouvertures de fiches. Refaire après mise en veille, reprise audio et mise à jour de la PWA. Distinguer appareil réel et émulation. Comparer la même scène avant et après optimisation.
- [ ] **DATA-01 · Mesures durables** — Contrôler `src/game/engine/run-analytics.ts`, `analytics-cohorts.ts` et `src/game/schemas/analytics.ts`. Séparer règles, difficulté, progression, héros et source des parties. Vérifier les statistiques manquantes d’anciens comptes. Conserver les résultats individuels des futures séries dès leur exécution, avec nom de fichier unique, puis un résumé lié ici.
  - 22/12 · Partiel : `parseRunAnalyticsLenient`, parties illisibles comptées (`incompleteAnalytics`), première partie isolée, mauvais `damageMetric` corrigé. À faire : brancher `src/app/admin/stats/page.tsx`. L’archétype compte les cartes de départ (deux `it.fails`).
- [ ] **TECH-02 · Composants historiques** — Relancer `npm.cmd run antd:first:check` si une tâche touche ces composants. Les 25 primitives signalées dans 12 fichiers sont une mesure d’octobre à actualiser. Migrer par écran et contrôler clavier, tactile et états désactivés. Documenter les écarts restants.
  - 22/12 · Mesure : 33 primitives dans 21 fichiers de production. Le contrôle échouait déjà sur `27d1eba` à cause du découpage du combat. Les fichiers de test sont maintenant exclus. Après revue, lancer `antd:first:update-baseline`. [Détails](passe-nuit-2026-12-22/COORDINATION.md#tech-02--composants-historiques-mesure-actualisée).
- [ ] **QA-05 · Avant une livraison** — Sur la version retenue, exécuter les tests complets, le contrôle TypeScript, le lint et la compilation. Vérifier un parcours victoire et un parcours défaite, FR/EN, sauvegarde et reprise. Noter les résultats manquants et les erreurs reproductibles. Distinguer vérification locale, publication et essai sur appareil physique.
- [ ] **AUTH-01 · Si l’authentification évolue** — Réévaluer le besoin de l’adaptateur de base de données commenté. Vérifier inscription, connexion, retour à la partie et isolation des comptes avec des données de test.
- [ ] **RANK-01 · Si le classement devient compétitif** — Définir comment le serveur valide ou rejoue les actions avant certification. Distinguer les parties historiques et les parties vérifiées. Tester une partie valide et un résultat incohérent.

<a id="suivi"></a>

## 8. Boîte à outils et journal

### Choisir le contrôle adapté

Utiliser seulement les commandes pertinentes pour le ticket. Les exemples ci-dessous sont prévus pour PowerShell à la racine du dépôt. Un contrôle de trois départs sert à vérifier la configuration et la trace. Il ne permet pas de conclure sur l’équilibrage.

| Besoin                                       | Commande ou référence                                                                                                                                                                               |
| -------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Retrouver la tâche et les changements locaux | `rg -n -A 3 "^- .*BAL-04a " docs/TODO.md` et `git status --short`                                                                                                                                   |
| Interface locale                             | `npm.cmd run dev` puis vérifier la scène indiquée                                                                                                                                                   |
| Pioche, Archives et protection               | `npm.cmd test -- src/game/__tests__/library-attacks.test.ts src/game/__tests__/margin-tabs.test.ts src/lib/i18n/card-text.test.ts`                                                                  |
| Courbe, finale et pilote                     | `npm.cmd test -- src/game/__tests__/difficulty.test.ts src/game/__tests__/final-boss.test.ts src/game/__tests__/simulation-progression.test.ts src/game/__tests__/simulation-combat-policy.test.ts` |
| Reprise et événements                        | `npm.cmd test -- src/game/__tests__/run-events.test.ts src/app/game/_services/run-save-client.test.ts src/server/services/run/run-persistence.service.test.ts`                                      |
| Catalogue selon le sujet                     | `npm.cmd run audit:cards`, `audit:builds`, `audit:relics`, `audit:unlocks`, `audit:stories`, `audit:text` ou `audit:assets` avec le même préfixe                                                    |
| Vérifications générales                      | `npm.cmd run type-check`, `npm.cmd test -- --reporter=dot --maxWorkers=3 --minWorkers=1 --pool=threads`, `npm.cmd run lint`, `npm.cmd run build`                                                    |

### Reproduire un cas précis

Remplacer le préfixe et le nom de sortie à chaque nouvel essai. Garder les mêmes graines avant et après une modification. La première commande emploie les déblocages du compte à 36 histoires, la deuxième les 45 histoires et la collection entière. Les profils et résultats de décembre restent dans [le dossier du bilan](bilan-2026-12-18/README.md). Depuis le 22/12, le simulateur tire les biomes comme le jeu. Pour rejouer une série antérieure, dont celles du bilan, ajouter `--biomes legacy`.

```powershell
npm.cmd run simulate -- 3 5 null bibliothecaire none essai-pioche --build draw --climb docs/bilan-2026-12-18/profils-d1-d5.json --verbose --json essai-pioche-d5-progression.json
npm.cmd run simulate -- 3 5 null bibliothecaire max essai-pioche --build draw --full-collection --verbose --json essai-pioche-d5-complete.json
```

Pour isoler les attaques d’Armure, ajouter `--no-armor-payoffs`. Pour vérifier le rechargement après chaque salle, ajouter `--validate-checkpoints`. Le pilote utilise notamment `draw`, `archive`, `armor`, `ink`, `exhaust`, `rhythm`, `bleed`, `poison` et `debt`. La liste complète est en tête de [simulate.ts](../scripts/simulate.ts).

### Journal de reprise

| Date et règles            | Ticket             | Résultat et preuve                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Limite et prochaine action                                                                                                                                                                 |
| ------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 22/12/2026 · 2026-12-21.3 | Notes de version   | Page publique `/changelog` (« Nouveautés »), données FR/EN dans `src/lib/release-notes.ts` : note du 22/12 vérifiée dans le code contre la production, historique reconstitué de février à octobre. Entrée de menu avec pastille « Nouveau » jusqu’à lecture. Un test échoue si la `rulesVersion` courante n’a pas de note. 954 tests dans 85 fichiers, build local OK (base injoignable), captures FR/EN ordinateur et téléphone.                                                                                                                                                                      | Avant chaque push visible : rédiger l’entrée et la faire valider.                                                                                                                          |
| 22/12/2026 · 2026-12-21.3 | Décisions et revue | Double dépense de Pages corrigée : réservation, transaction sérialisable, marchand de départ à sens unique dans les sauvegardes. Mémoire du Scribe confirmée, avec sauvegarde immédiate et repli sans Scribe. `--biomes game` par défaut. BAL-04c sur 60 départs par voie : hypothèse du pilote écartée. Page `/dev/rewards-preview` supprimée. Revue de l’ensemble : 4 points corrigés (Hel, Onglets de Marge, champs du marchand, transaction). TypeScript sans erreur, 946 tests dans 83 fichiers, ESLint sans erreur. [Synthèse](passe-nuit-2026-12-22/README.md#revue-avant-commit-2212-au-matin). | Build non lancé (base distante dans `.env`). Outils `scripts/tmp-nuit/` supprimés. Reste à décider : rareté UNCOMMON. Prochaine étape : VIS-04c sur téléphone.                             |
| 22/12/2026 · 2026-12-21.3 | Passe autonome     | [Synthèse](passe-nuit-2026-12-22/README.md). Cochés : VIS-04a/b, BAL-03a/b, REJ-02, NAR-02a/b/d. Partiels : VIS-04c, TXT-01, BAL-04a–c, BAL-05, REJ-03, REJ-05, REL-01, NAR-02c, TECH-03, DATA-01. Vérification finale : TypeScript sans erreur, 932 tests dans 82 fichiers.                                                                                                                                                                                                                                                                                                                            | Rien n’est commité. Les décisions à prendre et les anomalies sont listées dans la synthèse. Lint et build complets non relancés. Prochaine étape : décisions TECH-03/NAR-02, puis VIS-04c. |
| 21/12/2026 · 2026-12-21.3 | BAL-00             | [Réglages et résultats agrégés](bilan-2026-12-18/OFFENSIVE.md). TypeScript et 77 tests ciblés réussis dans six fichiers, couvrant attaques, difficulté, Onglets, textes et composants de combat.                                                                                                                                                                                                                                                                                                                                                                                                        | Les résultats individuels de cette passe et la fin de la suite complète n’ont pas été récupérés après interruption. BAL-04a et DATA-01 restent ouverts.                                    |
| 21/12/2026                | SUIVI              | [Ancienne liste conservée](TODO-HISTORIQUE.md). Les travaux ouverts sont regroupés ici par décision à prendre et résultat attendu.                                                                                                                                                                                                                                                                                                                                                                                                                                                                      | Prochaine session proposée sur VIS-04a.                                                                                                                                                    |

Pour la prochaine ligne, indiquer date et version, identifiant, modification ou observation, commande et résultat, chemin de la preuve, réserve et prochain identifiant. En cas d’interruption, conserver aussi le dernier lot achevé et le nom du fichier de sortie.

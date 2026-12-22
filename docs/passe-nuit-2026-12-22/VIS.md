# Passe de nuit du 22 décembre 2026 · Écrans de récompense (VIS-04a, VIS-04b, VIS-04c)

[Liste de travail](../TODO.md) · [Coordination](COORDINATION.md) · Captures dans [captures/](captures/)

Rien n’a été commité. Aucun appel à la base de données : la page d’aperçu n’utilise que les données statiques du jeu et aucune session.

| Ticket                         | Statut                                                                                      |
| ------------------------------ | ------------------------------------------------------------------------------------------- |
| VIS-04a · État initial         | **Fait**                                                                                    |
| VIS-04b · Comparaison compacte | **Fait** (validation sur téléphone réel à faire)                                            |
| VIS-04c · Formats extrêmes     | **Partiel** : 568 × 320 reste à deux offres visibles sur trois                              |
| VIS-06a · Lire les synergies   | **Non entamé côté code** : arrêt demandé avant la première modification. Analyse ci-dessous |
| VIS-07 · Carte du monde        | Non entamé                                                                                  |

## Méthode commune

- **Page d’aperçu réservée au développement** (**supprimée le 22/12 au matin**, car rien dans le jeu ne l’utilisait ; elle n’a jamais été commitée, il faudra donc la recréer d’après la description ci-dessous pour de nouvelles captures) : `src/app/dev/rewards-preview/page.tsx` et `RewardsPreview.tsx`. Elle renvoie `notFound()` si `NODE_ENV === "production"`. Le middleware ne protège pas `/dev`, et la session y est en JWT, donc sans base. La page rend le vrai `GameLayout` (barre du haut), le vrai `RewardScreen` et, sur demande, le vrai `CardActionModal`. Le `GameProvider` reçoit une partie créée par `createNewRun`, l’état est fixé à l’étage 1, salle 4, 54 d’or. Les choix sont journalisés dans un `<output hidden data-preview-log>` sans effet de jeu.
  - Paramètres : `lang=fr|en`, `cards=id,id,id`, `kind=normal|elite|boss`, `layout=auto|compact|cards`, `upgrade=<id>` (fenêtre d’amélioration A/B).
  - Scène par défaut, combat ordinaire : `frost_nail` (Griffe de givre, sans variante encrée), `rune_strike` (Frappe runique, encrée, texte court) et `trickster_snare` (Piège du filou, encrée, texte le plus long : 307 caractères avec la variante). Scène « texte long » : `trickster_snare,eye_of_ra,gorgons_gaze`, soit les trois textes les plus longs du butin.
- **Serveur** : `npx next dev -p 3123`, arrêté ensuite par son PID.
- **Captures et mesures** : Edge headless (`--headless=new`) impose une largeur minimale de fenêtre d’environ 500 px. À 390 px la page était mise en page plus large puis rognée, donc ce mode a été écarté. Les captures viennent de Chromium Playwright 130 (`%LOCALAPPDATA%\ms-playwright\chromium-1140`), piloté par `playwright-core@1.48.2` installé dans un dossier temporaire hors dépôt. Émulation mobile (`isMobile`, `hasTouch`, facteur 1) sauf pour 1 440 × 900. Le script attend 1,5 s après le chargement, la fin des animations d’entrée.
- **Comptage « visible sans défilement »** : un élément compte s’il est entièrement entre le bas de la barre du haut et le haut de la barre d’actions collante (Relancer, Passer), et dans la largeur. Un bouton est « recouvert » si `elementFromPoint` en son centre renvoie un autre élément. Éléments mesurés : nom, coût, texte d’effet, mention de variante encrée.
- **Limites** : émulation et non appareil physique. Pas de barre d’adresse ni d’encoche, polices de Windows. L’indicateur de développement Next (« N ») et une icône ronde en bas à droite apparaissent sur les captures. Ils n’existent pas en production.

## VIS-04a · État initial des récompenses (fait)

**Reproduction** : `http://localhost:3123/dev/rewards-preview?lang=fr`, avant modification. Aujourd’hui : `&layout=cards`. 390 × 844, FR puis EN.

| 390 × 844 |  Noms | Coûts | Effets | Variantes encrées | Commandes                                                                  |
| --------- | ----: | ----: | -----: | ----------------: | -------------------------------------------------------------------------- |
| FR        | 2 / 3 | 2 / 3 |  2 / 3 |             0 / 2 | Relancer et Passer visibles, non recouverts. 2 loupes d’illustration sur 3 |
| EN        | 2 / 3 | 2 / 3 |  2 / 3 |             0 / 2 | Idem                                                                       |

- La troisième offre est entièrement hors écran. La page fait 1 427 px pour 795 px visibles, soit 1,8 écran.
- Aucune variante encrée n’est lisible sans défilement. Le panneau « + Encre » de la deuxième carte passe sous la barre d’actions collante.
- La lecture comparative **échoue** : il faut défiler pour voir la troisième carte, et l’on perd alors la première.
- Preuves : [avant FR](captures/vis04a-avant-390x844-fr.png), [avant EN](captures/vis04a-avant-390x844-en.png), [mise en page « cartes » conservée](captures/vis04a-ref-cartes-390x844-fr.png). L’[ancienne capture du 11 octobre](../mobile-2026-10-11/390x844-rewards.png) montrait déjà 1 carte et demie.
- Constat annexe : plusieurs textes français restent sans accents (« degats », « Competence », « Plein ecran »). Ce point relève de TXT-01 et n’a pas été modifié ici.

## VIS-04b · Comparaison compacte (fait)

**Choix** : sur téléphone et en paysage bas, chaque offre devient une ligne compacte. Le seuil est `(max-width: 1023px), (max-height: 600px)`. Une ligne contient :

- le coût (rond, plus l’encre éventuelle) ;
- le nom, le type et la rareté ;
- le texte d’effet complet, limité à 4 lignes ;
- la mention « ◆ Version encrée : N Encre » ou « ◇ Pas de version encrée ».

Toucher la ligne ouvre le détail existant (`CardActionModal`, carte complète). C’est la seule façon de choisir, avec « Choisir cette carte », et « Retour » ne choisit rien. Relancer et Passer sont conservés dans la barre collante. Sur bureau (≥ 1 024 px de large et > 600 px de haut), les grandes cartes restent affichées.

**Après, 390 × 844** : FR et EN 3/3 noms, 3/3 coûts, 3/3 effets, 3/3 mentions d’encre. La page tient en un écran (795 / 795 px), aucun bouton recouvert. Hauteur des lignes : 83 à 119 px. Avec les trois textes les plus longs, le résultat est le même.

- Preuves : [après FR](captures/vis04b-apres-390x844-fr.png), [après EN](captures/vis04b-apres-390x844-en.png), [détail ouvert 390 × 844](captures/vis04b-detail-390x844-fr.png), [détail 568 × 320](captures/vis04b-detail-568x320-fr.png), [détail 1 440 × 900](captures/vis04b-detail-1440x900-fr.png).
- **Tests** : `src/app/game/_components/rewards/RewardScreen.test.tsx`, 5 tests.
  - Les trois lignes portent nom, coût, effet et encre, et Passer est présent.
  - Un toucher ouvre le détail sans choisir, et Retour ne choisit ni ne passe.
  - Pointeur, glissement tactile, molette ou défilement sur une ligne n’ouvrent ni ne choisissent rien.
  - Consulter une offre puis une autre et confirmer deux fois attribue une seule fois la bonne carte.
  - La mise en page « cartes » fonctionne toujours.
- Garde ajoutée : `cardClaimedRef` empêche un second `onPickCard` dans la même instance de l’écran, par exemple sur un double toucher.

**Limite** : l’effet est coupé à 4 lignes. C’est le cas de Piège du filou en paysage, où chaque colonne est étroite. Le texte complet reste lisible par l’`aria-label` de la ligne et dans le détail.

## VIS-04c · Formats extrêmes (partiel)

Mêmes scènes, FR et EN, scène ordinaire et scène « texte long ». Mesures après correction :

| Format                                    |  Noms | Coûts |        Effets |         Encre | Défilement                  | Boutons recouverts |
| ----------------------------------------- | ----: | ----: | ------------: | ------------: | --------------------------- | ------------------ |
| 320 × 568 FR / EN                         | 3 / 3 | 3 / 3 | 2 / 3 · 3 / 3 |         2 / 3 | 606 / 519 px · 573 / 519 px | aucun              |
| 320 × 568 texte long FR / EN              | 3 / 3 | 3 / 3 |         2 / 3 |         2 / 3 | 645 / 519 px · 627 / 519 px | aucun              |
| 390 × 844 FR / EN, ordinaire et long      | 3 / 3 | 3 / 3 |         3 / 3 |         3 / 3 | aucun                       | aucun              |
| 844 × 390 FR / EN, ordinaire et long      | 3 / 3 | 3 / 3 |         3 / 3 |         3 / 3 | 358 / 349 px (9 px)         | aucun              |
| 568 × 320 FR, après resserrage            | 2 / 3 | 2 / 3 |         2 / 3 |         2 / 3 | 454 / 279 px                | aucun              |
| 568 × 320 EN texte long, après resserrage | 2 / 3 | 2 / 3 |         2 / 3 |         1 / 3 | 454 / 279 px                | aucun              |
| 1 440 × 900 FR / EN, ordinaire et long    | 3 / 3 | 3 / 3 |         3 / 3 | 2 / 2 · 3 / 3 | aucun                       | aucun              |

- À 1 440 × 900, les grandes cartes restent affichées côte à côte. Tout est lisible sans défilement.
- En 844 × 390, les trois offres sont sur une rangée de trois colonnes, voir la [capture texte long](captures/vis04c-844x390-fr-long.png).
- En 568 × 320, avant resserrage, on voyait 2/3 noms et 0/3 mentions d’encre. Les marges de l’écran et de la barre d’actions ont été réduites quand la hauteur est ≤ 540 px. On voit maintenant la première rangée complète, mention d’encre comprise. La troisième offre demande encore un défilement, mais la barre collante ne recouvre jamais d’offre ni de bouton. Captures : [FR](captures/vis04c-568x320-fr-apres-resserrage.png), [EN texte long](captures/vis04c-568x320-en-long-apres-resserrage.png).
- En 320 × 568, une seule mention d’encre et un seul effet long passent sous la barre collante. La ligne reste lisible après un court défilement de 54 à 126 px.
- **Clavier et focus (390 × 844)**, ordre de tabulation : Plein écran → Menu → Griffe de givre → Frappe runique → Piège du filou → Relancer. Chaque élément reste dans l’écran avec un contour de focus de 2 px. Le nom accessible des lignes contient le nom, le coût, l’effet et l’état de l’encre.
- **Branches A/B** : le cas a été vérifié dans la fenêtre d’amélioration (`?upgrade=frost_nail`, [capture](captures/vis04c-upgrade-AB-390x844-fr.png)). Un script ponctuel a comparé, pour les 266 cartes jouables du jeu (statuts et malédictions exclus), le coût, les effets, la variante encrée et les effets de défausse.
  - Aucune carte n’a de branche A identique à la carte de base.
  - Aucune n’a de branche B identique à la base.
  - Aucune n’a A identique à B.
  - Les branches proposées sont donc toujours une modification réelle. Ce script mesure une différence, pas la valeur des branches. Juger si chaque branche est réellement meilleure reste une question d’équilibrage.
- Captures de la matrice : `captures/vis04c-<format>-<langue>[-long].png`.

**Correction du 22/12 au soir (paysage bas)** : sous 541 px de haut en paysage, la liste passe à trois colonnes, le chevron disparaît et la consigne « Choisissez une carte… » est masquée à l’écran (toujours lue au lecteur d’écran). Sous 600 px de large, le coût passe dans le coin, la ligne type/rareté disparaît et l’effet dispose de 6 lignes. Mesures en émulation avec une page d’aperçu temporaire, supprimée ensuite. FR et EN, textes courts et longs :

| Format    | Noms, effets, encre | Effets coupés | Type et rareté | Défilement          |
| --------- | ------------------- | ------------: | -------------- | ------------------- |
| 480 × 320 | 3 / 3               |             0 | masqués        | 6 px en FR, 0 en EN |
| 568 × 320 | 3 / 3               |             0 | masqués        | aucun               |
| 667 × 375 | 3 / 3               |             0 | affichés       | aucun               |
| 740 × 360 | 3 / 3               |             0 | affichés       | aucun               |
| 844 × 390 | 3 / 3               |             0 | affichés       | aucun               |
| 932 × 430 | 3 / 3               |             0 | affichés       | aucun               |

En FR court seulement : 390 × 844 montre 3 offres sur 3 sans défilement. 320 × 568 est inchangé (3 noms, 2 effets, 87 px de défilement).

Une première version du même soir coupait la fin de certains effets à 568 × 320 et masquait type et rareté jusqu’à 1 023 px de large. La mesure « effets visibles » ne détectait pas ces coupures ; une mesure des textes tronqués a été ajoutée.

Captures : [568 × 320](captures/vis04c-568x320-fr-trois-colonnes.png), [texte long](captures/vis04c-568x320-long-trois-colonnes.png), [480 × 320](captures/vis04c-480x320-fr-trois-colonnes.png).

**Reste à faire (VIS-04c)** : validation sur un vrai téléphone (iOS Safari avec barre d’adresse, Android Chrome) et essai au lecteur d’écran.

## VIS-05a · Menaces hors cadre (fait)

Scène : quatre ennemis (le maximum du jeu), deux alliés, dix cartes, en émulation. Page de test temporaire, supprimée ensuite.

| Format                          | Intentions visibles avant | Après                     |
| ------------------------------- | ------------------------- | ------------------------- |
| 390 × 844                       | 2 sur 4                   | 4 sur 4                   |
| 844 × 390                       | 2 sur 4, une partielle    | 4 sur 4                   |
| 360 × 640                       | 1 sur 4                   | 2 sur 4, « 2 hors écran » |
| 320 × 568 et 568 × 320          | non relevé ici            | 2 sur 4, « 2 hors écran » |
| Boss et deux ennemis, 390 × 844 | non relevé ici            | 2 sur 3, « 1 hors écran » |

- Les PV à perdre sont affichés sur le héros et chaque allié. Le téléphone ne montrait aucun total.
- Sur ordinateur, le total incluait les intentions masquées (22 affiché, dont 18 venant du boss). Il affiche maintenant « 4 + ? ».
- Captures : [avant](captures/vis05a-390x844-avant.png), [après, attaque sélectionnée](captures/vis05a-390x844-apres.png), [paysage](captures/vis05a-844x390-apres.png).

## VIS-05b · Ciblage (fait)

Gestes tactiles rejoués dans Chrome en émulation, main et PV relevés après chacun.

| Geste                                     | Avant                            | Après            |
| ----------------------------------------- | -------------------------------- | ---------------- |
| Appui long sur une carte                  | la sélectionne                   | ouvre sa fiche   |
| Appui long sur une Défense sélectionnée   | **la joue**                      | ouvre sa fiche   |
| Appui long sur un ennemi, attaque choisie | **l’attaque**                    | ouvre sa fiche   |
| « Lire » sur une carte choisie en encré   | bouton « Sélectionner » qui joue | bouton « Jouer » |
| Viser avec un objet ou Silence            | aucune cible éclairée            | cibles éclairées |

Glisser la main ou une carte, annuler, changer de carte et changer de cible étaient déjà corrects. [Fiche d’un ennemi](captures/vis05b-390x844-lire-ennemi.png).

## VIS-06b · Anticiper la fin de tour (partiel)

- **PV à perdre** : l’ancienne formule sous-estimait 66 attaques sur 359 (Serpent de parchemin : 2 annoncés, 8 réels) et surestimait avec 6 reliques d’Armure en fin de tour. La nouvelle joue la fin de tour avec le moteur, alliés compris. Aucun écart sur 3 180 essais. Les ennemis à intention masquée restent exclus.
- **Onglets de Marge** : avec 2 cartes, le bandeau annonçait de l’Armure alors que la relique ne se déclenche pas.
- **Refrain** : [gain du 3e temps et carte qui casse la série](captures/vis06b-390x844-refrain.png).
- **Défi du boss** : textes justes aux tours 1 et 2. [Boss au tour 2 en 360 × 640](captures/vis06b-360x640-boss-tour2.png), intention masquée auparavant.
- Limite : en 320 × 568, face à un boss avec défi, il faut défiler pour atteindre « Lire ». L’appui long l’évite.
- Reste : observer un joueur.

## VIS-06a · Analyse préliminaire, sans modification

**Mise à jour du 22/12 au soir** : tests écrits et défaut corrigé, voir VIS-06a dans la [liste de travail](../TODO.md). `buildIncomingDamagePreviewMap`, cité plus bas, a été remplacé par `engine/card-damage-preview.ts`.

Le ticket n’a pas été entamé côté code : l’arrêt a été demandé avant le premier fichier. Voici ce que la lecture du code établit, à reprendre tel quel :

- Le bonus affiché dans la main (`GameCard` et `MobileHandCard` via `localizeCardDescription(def, t, combatState)`) et l’attaque réelle (`getCardPlayDetails` dans `engine/cards.ts`) appellent la même fonction `getConditionalDamageBonus` (`engine/damage.ts`). L’affichage est « 5 + 4 ».
- La prévision sur les cibles (`buildIncomingDamagePreviewMap` dans `combat-view-helpers.tsx`) reçoit les effets préparés par le moteur. Elle retire l’Armure (block) de la cible avant de compter les PV perdus.
- Pioche : `turn_player_drawn_count` n’augmente que pour une pioche de source `PLAYER`, ce qui inclut Vision (`INK_POWER:VISION`). Il est remis à 0 par `applyRelicsOnTurnStart`.
- Archives : `turn_archive_recovered` est posé par Index (`moveFromDiscardToHand`) et par le retour des archives en début de tour. Il est remis à `false` avant ce retour. Le bonus vaut aussi tant que `archivedCards` n’est pas vide.
- Tests prévus, non écrits : Histoire Orale avant Vision (5), après Vision (5 + 4) et améliorée (7 + 4), Archives d’Apollon après Index (6 + 6) et encrée (8 + 6). Pour chacun, ennemi avec et sans Armure 5, en comparant prévision et PV réellement perdus après `playCard`. Puis retour à zéro après `startPlayerTurn`, et non-cumul de deux Index.

## Fichiers touchés

- `src/app/game/_components/rewards/RewardScreen.tsx` : mise en page compacte automatique, prop `cardLayout`, garde de choix unique.
- `src/app/game/_components/rewards/RewardCardOption.tsx` (nouveau) : ligne compacte.
- `src/app/game/_components/rewards/use-compact-reward-layout.ts` (nouveau) : requête média.
- `src/app/game/_components/rewards/RewardScreen.test.tsx` (nouveau) : 5 tests.
- `src/app/mobile-playability.css` : grille `.reward-option-list`, limite à 4 lignes, resserrage en hauteur ≤ 540 px.
- `src/lib/i18n/messages/fr.ts` et `en.ts` : clés `reward.compact.*`, ajoutées par remplacement ciblé.
- `src/app/dev/rewards-preview/page.tsx` et `RewardsPreview.tsx` (nouveaux, développement uniquement). **Supprimés le 22/12 au matin**, après les captures.

## Vérifications

- `npm.cmd run type-check` : sans erreur.
- `npx eslint src/app/game/_components/rewards src/app/dev` : sans erreur.
- `npm.cmd run antd:first:check` : aucun dépassement venant des fichiers de cette passe. Les dépassements listés concernent d’autres fichiers déjà modifiés.
- `npx vitest run src/lib/i18n src/game/__tests__/run-events.test.ts src/app/game/_components/rewards src/app/game/_components/shared/CardActionModal.test.tsx` : **7 fichiers, 38 tests réussis**.

# Survie du Scribe et du Griot

18 décembre 2026 · Règles `2026-12-18.4` · [Bilan des boss](BOSS.md) · [300 départs comparés](survie.csv)

**Dans les simulations D5, le Scribe Encre gagne 75 parties sur 120 et le Griot Rythme 68.** La principale amélioration concerne les salles ordinaires. Elles mettent fin à 32 parties du Scribe contre 64 auparavant, et à 41 parties du Griot contre 61. La durée des victoires reste proche de celle de la version précédente.

## Deux décisions au début du combat

**Scribe.** Sa première carte jouée en version encrée rend tous les ennemis vivants Faibles pour ce tour. Les coups sont réduits de 25 % selon la règle habituelle de Faiblesse. Une Faiblesse déjà présente garde sa durée. Les pouvoirs et les cartes jouées en version normale laissent le bonus disponible. Face à un groupe en garde, le joueur peut donc attendre le tour suivant. L’indication apparaît dès qu’une variante encrée est jouable.

**Griot.** La première progression du Refrain du combat active une protection jusqu’au tour suivant. Une alternance réussie avec une carte Rythme ou un pouvoir du Griot la déclenche. Chaque charge de Poison ou de Saignement retire 1 aux dégâts de base de chaque coup de l’ennemi affecté, jusqu’à 3 par coup. Ce calcul précède Faible et Vulnérable. Il tient compte des charges ajoutées pendant le tour et ne les consomme pas. Face à trois ennemis, Venin permet de réduire les coups de chacun. Le Saignement peut suffire contre une cible qui frappe plusieurs fois.

Les deux effets appartiennent aux personnages, à toutes les difficultés. Ils fonctionnent une fois par combat, y compris si le joueur attend plusieurs tours. La sauvegarde conserve leur état. Un ancien combat sauvegardé sans cette donnée continue sans bonus jusqu’au combat suivant. Aucune modification des cartes, des reliques, de l’Armure ou des compositions de groupes dans cette passe.

## Victoires sur les mêmes départs

| Difficulté et progression          | Départs par héros | Scribe Encre avant → après | Griot Rythme avant → après |
| ---------------------------------- | ----------------: | -------------------------: | -------------------------: |
| D5 · 35 histoires · série initiale |                60 |                    26 → 38 |                    26 → 29 |
| D5 · 35 histoires · seconde série  |                60 |                    19 → 37 |                    18 → 39 |
| **D5 · ensemble**                  |           **120** |                **45 → 75** |                **44 → 68** |
| D0 · sans histoire · contrôle      |                30 |                    20 → 23 |                    17 → 26 |

Sur les 120 départs D5, 43 défaites du Scribe deviennent des victoires et 13 victoires deviennent des défaites. Pour le Griot, ces nombres sont de 39 et 15. Ses gains varient sensiblement entre les séries. Une victoire du Scribe dure en moyenne 88 tours contre 87 auparavant, celle du Griot 81 tours dans les deux versions.

Sur les 60 départs initiaux, la [Bibliothécaire Armure gagnait 45 fois et la Pioche 36](BOSS.md). Le Scribe se rapproche de ces résultats. Le Griot reste en retrait sur cette série. Les 60 autres départs utilisés ici diffèrent de ceux du contrôle Armure et Pioche.

## PV perdus dans les salles ordinaires du troisième étage

| Série D5 | Scribe au premier tour | Scribe en fin de combat | Griot au premier tour | Griot en fin de combat |
| -------- | ---------------------: | ----------------------: | --------------------: | ---------------------: |
| Initiale |           13,82 → 9,41 |           19,29 → 15,15 |          14,30 → 9,62 |          20,00 → 17,84 |
| Seconde  |           16,62 → 8,16 |           20,68 → 13,87 |         14,42 → 10,22 |          20,07 → 16,07 |

Sur les 30 premiers départs de la série initiale, déclencher immédiatement des dégâts liés aux afflictions au premier temps du Griot donnait 15 victoires, autant que les anciennes règles. Une détonation plus forte au deuxième temps en donnait 12. Réduire les coups au premier temps donnait 19 victoires avec un plafond de 4 et 18 avec un plafond de 3. Le plafond de 3 préserve davantage de risque au premier étage et limite le gain contre les attaques multiples.

## Reproduire et interpréter

Ces séries sont historiques. Depuis le 19 décembre, [le simulateur tient compte des déblocages chez le marchand](DIFFICULTE-D5.md) et [les règles de D2 à D5 ont changé](DIFFICULTE.md). Les commandes suivantes décrivent le protocole d’origine.

Le [simulateur](../../scripts/simulate.ts) utilise des priorités de cartes, des chemins aléatoires et un historique partiel de cartes débloquées. Les séries démarrent à l’indice 0. Exemple pour la seconde série D5 et le contrôle D0.

```sh
npm run simulate -- 60 5 null scribe strong verification-survie --build ink
npm run simulate -- 60 5 null griot strong verification-survie --build rhythm
npm run simulate -- 30 0 null scribe none verification-survie --build ink
npm run simulate -- 30 0 null griot none verification-survie --build rhythm
```

La série initiale utilise le préfixe `bilan-1812`. Ses résultats de référence viennent des [parties enregistrées avec les règles précédentes](boss-runs.csv). Les autres références utilisent les mêmes règles sans les deux effets. Les colonnes de défaites indiquent l’étage et le type de combat, ordinaire (`N`), élite (`E`) ou boss (`B`). Les trois dernières colonnes totalisent les combats ordinaires de l’étage 3 et les pertes nettes de PV, ramenées au minimum à zéro par combat. Pour obtenir les moyennes, diviser les pertes cumulées par le total des combats. Les combats terminés avant la première phase ennemie comptent aussi.

Les trajectoires peuvent diverger après le premier choix différent. Les moyennes portent donc sur des combats et des survivants qui peuvent changer. Le pilote ne mesure pas le plaisir. En D0, le premier étage coûtait déjà moins d’un quart de PV au premier tour par salle ordinaire pour ces deux personnages. En partie réelle, vérifier en priorité si le Griot a une raison de différer Venin, si le Scribe hésite entre un pouvoir et une variante encrée et si les indications restent lisibles sur téléphone.

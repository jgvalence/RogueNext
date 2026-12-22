# Groupes et riposte du boss final

Les [mesures du 20 décembre](METAPROGRESSION.md) reprennent ces profils avec les nouveaux bonus des histoires, le Blocage révisé du Scribe et la finale renforcée.

19 décembre 2026 · Règles `2026-12-19.2` · [680 départs comparés](ouvertures-et-riposte.csv) · [Mesures précédentes](DIFFICULTE.md)

**En D5, le Scribe Encre passe de 8 à 15 victoires sur 30.** Sur les comptes en progression, l’écart entre les stratégies les plus et les moins victorieuses passe de 14 à 6 parties sur 30. À progression maximale, le jeu reste très permissif. La nouvelle riposte met davantage de PV en jeu, mais change peu le nombre de finales gagnées.

## Deux décisions face aux groupes

La première carte encrée du **Scribe** rend toujours les ennemis Faibles pour le tour. Si au moins trois adversaires sont vivants juste avant ses effets, il gagne 6 Blocage par ennemi au-delà du deuxième. Le gain est fixe, sans bonus de Concentration. Il respecte la pétrification et les réactions des boss au Blocage. La jauge annonce le gain exact. Jouer une variante encrée avant d’éliminer une cible peut donc sauver 6 ou 12 PV pendant le tour adverse.

Sur les 30 départs D5, prolonger la Faiblesse contre les groupes donnait toujours 8 victoires. Le bonus retenu ramène les défaites contre les groupes ordinaires d’au moins trois adversaires de 18 à 11. Le Scribe peut l’activer avec ses cartes de départ, même sans Encre Noire.

Le **Griot** peut toujours réduire les dégâts de base de 3 par coup au maximum au premier temps du Refrain. Le Poison contribue désormais pour 2 au maximum. Une charge de Saignement complète la protection apportée par deux charges de Poison. Trois charges de Saignement restent suffisantes seules. Ce choix réduit la protection automatique de Venin sur tout le groupe et laisse au joueur le choix de l’adversaire à affaiblir en priorité.

## Deux tours de finale

En D3, D4 et D5, le premier tour permet toujours d’éviter la Force de l’action annoncée en terminant sur la bonne carte, en dépensant de l’Encre selon le boss ou en gardant 1 Énergie. En D4 et D5, les PV manquants du boss au début du deuxième tour déterminent aussi sa garde.

| Niveau | Blocage supplémentaire        | Bonus sur le coup du tour 2                     |
| ------ | ----------------------------- | ----------------------------------------------- |
| D4     | 1 par PV manquant, maximum 24 | 1 par tranche de 2 Blocage restants, maximum 12 |
| D5     | 1 par PV manquant, maximum 80 | 1 par point de Blocage restant, maximum 80      |

Le bonus se limite à la garde accordée. Le Blocage ordinaire ne permet pas de dépasser ce plafond. Il est ajouté aux dégâts de base avant Faiblesse et Vulnérabilité. Il ne s’applique ni aux autres adversaires ni aux dégâts fixes annexes. Une cible qui a perdu 32 PV gagne 32 Blocage en D5. S’il en reste 9 à la fin du tour, sa riposte vaut +9. Attaquer la garde, se défendre ou étourdir le boss sont trois réponses possibles.

L’annonce évolue après chaque action. La fin du tour verrouille le bonus avant la remise à zéro du Blocage et les actions des alliés. Le bonus ne dure pas au-delà du deuxième tour. Les malédictions continuent de masquer le nom de l’intention. Les boss intermédiaires et le mode infini ne reçoivent pas cette riposte.

## Résultats à progression croissante

Les deux comptes reprennent les [profils de référence](profils-d1-d5.json) et les [profils de confirmation](profils-confirmation.json) déjà enregistrés. Chaque personnage rejoue respectivement 20 et 10 départs par niveau. Les profils ont de 14 à 15 histoires en D1 et de 33 à 36 en D5.

| Niveau | Compte 1 sur 80 | Compte 2 sur 40 | Avant sur 120 | Après sur 120 |
| ------ | --------------: | --------------: | ------------: | ------------: |
| D1     |              77 |              38 |           113 |  115 (95,8 %) |
| D2     |              74 |              36 |           108 |  110 (91,7 %) |
| D3     |              72 |              35 |            98 |  107 (89,2 %) |
| D4     |              64 |              27 |            84 |   91 (75,8 %) |
| D5     |              45 |              19 |            61 |   64 (53,3 %) |

Sans ajustement de D3, les deux paliers D2 et D3 donnaient chacun 110 victoires sur 120. Le multiplicateur de dégâts ennemis de D3 passe de 1,235 à 1,27. La baisse entre ces deux niveaux reste faible. Une autre série pourrait en inverser l’ordre.

| Stratégie             |  D1 |  D2 |  D3 |  D4 | D5 avant → après | D5 à progression maximale |
| --------------------- | --: | --: | --: | --: | ---------------: | ------------------------: |
| Scribe Encre          |  28 |  27 |  27 |  21 |           8 → 15 |                     20/20 |
| Griot Rythme          |  29 |  27 |  27 |  26 |          22 → 19 |                     20/20 |
| Bibliothécaire Armure |  28 |  27 |  26 |  21 |          13 → 13 |                     11/20 |
| Fou Dette             |  30 |  29 |  27 |  23 |          18 → 17 |                     16/20 |

## Ce que change réellement la riposte

Pour mesurer la riposte seule, chaque finale D5 a été rejouée avec le même deck, les mêmes PV, le même boss et le générateur aléatoire au même point. Les nouvelles ouvertures du Scribe et du Griot sont actives dans les deux cas.

| Profil D5                         | Finales atteintes | Victoires sans → avec riposte | Pertes moyennes de PV sans → avec | Finales terminées au-dessus de la moitié des PV sans → avec |
| --------------------------------- | ----------------: | ----------------------------: | --------------------------------: | ----------------------------------------------------------: |
| 33 ou 36 histoires                |                67 |                       66 → 64 |                       32,5 → 47,6 |                                                     44 → 39 |
| 45 histoires et toutes les offres |                68 |                       67 → 67 |                       20,4 → 33,7 |                                                     62 → 55 |

Les pertes comparent les PV à l’entrée et à la fin du combat avant les soins de victoire, toutes finales confondues. Sur les comptes en progression, la garde apparaît 62 fois et laisse un bonus positif à la fin du tour du joueur dans 34 combats. Le bonus est un risque annoncé. Un étourdissement ou un allié qui élimine le boss avant son action peuvent encore l’empêcher de frapper.

Une première variante limitait la garde à 40 et comptait 1 dégât supplémentaire pour 2 Blocage. Elle donnait encore 65 victoires sur 67 et coûtait en moyenne 38,2 PV. La variante choisie monte à 80 avec une réduction point par point. Monter à 100 coûtait en moyenne 49,8 PV et éliminait un Scribe supplémentaire. Le plafond de 80 préserve cette victoire serrée.

**Le principal point faible reste la progression maximale.** Le compte complet passe de 64 à 67 victoires sur 80 parties. Le Scribe et le Griot cumulent 40 victoires sur 40. Une prochaine comparaison devrait isoler les alliés, le soin et les pouvoirs supplémentaires avant de durcir les groupes pour tous les joueurs.

## Vérification

Les chiffres correspondent à un pilote automatisé jouant sans condition de run. Les résultats restent sensibles aux choix de cartes, à la stratégie et aux tirages. Les mêmes départs ont servi à tester plusieurs réglages. L’écart entre D2 et D3 est trop petit pour conclure à une différence nette pour les joueurs.

Avec les règles finales, 24 parties intégrales ont reproduit les résultats des simulations avec reprise au début de la finale, y compris les PV de sortie et le bonus de riposte.

Une nouvelle montée depuis zéro a débloqué la D5 pour les quatre héros en 26 parties, dont 23 victoires. Le compte avait alors 34 histoires. Sur 20 départs supplémentaires en D5 (`controle-192`, cinq par stratégie), il a gagné 7 fois. Le Scribe a gagné une partie, le Griot et le Fou trois chacun et la Bibliothécaire aucune. Ce petit échantillon de contrôle est distinct des 680 départs du tableau.

```sh
npm run simulate -- 20 5 null scribe none bilan-1812 --build ink --climb docs/bilan-2026-12-18/profils-d1-d5.json --json scribe-d5.json
npm run simulate -- 10 5 null griot none verif-1912 --build rhythm --climb docs/bilan-2026-12-18/profils-confirmation.json
npm run simulate -- 20 5 null bibliothecaire max bilan-1812 --build armor --full-collection
npm run simulate -- 1 0 null scribe none confirmation-19 --save-climb montee.json
```

Le [CSV](ouvertures-et-riposte.csv) contient 600 départs avec progression et 80 avec toutes les offres. Les colonnes `oldWin` et `win` comparent les règles précédentes aux règles retenues. Les colonnes de finale sont vides en cas d’élimination antérieure. Les trois dernières colonnes concernent la D5. La colonne `counterAtPassD5` reste vide si la garde ne s’est pas formée ou si le combat se termine avant la décision. Le fichier JSON du simulateur expose aussi la garde et le bonus éventuel dans `lastCombat.counter` pour les nouveaux essais.

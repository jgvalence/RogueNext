# Héros, alliés et fins du Censeur — 1er janvier 2027

Tickets ART-01a (inventaire) et ART-01b (manques). Images produites avec l’outil d’images intégré à Codex ; chaque fiche `<identifiant>.json` garde la demande exacte et la source. Conversion : `node scripts/prepare-character-art.mjs`.

![Les douze portraits et les cinq fins](planche.jpg)

## Inventaire (ART-01a)

Toutes les images du jeu ont été regardées en planches : 297 cartes, 113 ennemis, 45 lieux et événements, 18 décors de combat. Aucune ne manque, aucun doublon involontaire, style tenu. Poids moyen d’une carte : 93 ko en grand, 13 ko en main.

| Défaut trouvé                                                                                             | Suite                                                                    |
| --------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Les 4 héros et les 8 alliés étaient de simples dessins ; deux alliés reprenaient celui d’un héros         | Douze portraits peints. Le dessin reste affiché si l’image ne charge pas |
| Les quatre fins du Censeur et la défaite montraient le même décor                                         | Cinq images, montrées en entier au-dessus du texte                       |
| Sur un écran d’ordinateur bas, le cadre des ennemis coupait la tête (Méduse, Minotaure, Draugr, Koschei…) | Cadrage remonté, comparé sur les 113 images au format 202 × 98           |
| `labyrinth_trap` ressemblait trop à `labyrinth`, `xipe_shield` à `quetzal_shield`                         | Deux images refaites                                                     |
| `chuchotement`, `curator_pact`, `venom_echo`, `tokoloshe`, `venom_wyrm` presque noires en petit           | Éclaircies (gamma 1,25), sans être refaites                              |

Laissé tel quel : les dix scènes du Scribe partagent son portrait, c’est voulu ; les trois chevaliers-aigles des cartes du Soleil se ressemblent, mais appartiennent à la même famille.

## Ce qui n’a pas d’image (ART-01b)

Les 194 reliques et les objets n’ont que des icônes génériques. Ils s’affichent entre 24 et 48 pixels : une peinture n’y serait pas lisible, il faudrait des icônes dessinées pour cette taille. C’est un chantier à part, à décider.

## Formats

| Fichier                                                       | Dimensions      | Usage                                                     |
| ------------------------------------------------------------- | --------------- | --------------------------------------------------------- |
| `public/images/characters/painted-v1/<id>.webp`               | 768 × 512       | Combat sur ordinateur, choix du héros, marchand           |
| `public/images/characters/painted-v1/<id>-thumb.webp`         | 240 × 288       | Téléphone : recadré autour du visage, lisible à 26 pixels |
| `public/images/rooms/painted-v1/censor_*{,-small,-full}.webp` | 960, 480, 1 536 | Fins du Censeur                                           |

Rien n’est téléchargé d’avance : chaque image se charge quand elle s’affiche, puis reste en cache.

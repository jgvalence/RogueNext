/**
 * Player-facing release notes, newest first, shown on /changelog.
 *
 * Add one entry per deploy that players can notice, written from the
 * player's side of the screen (no file names, no internal tools). When
 * `DEFAULT_RUN_ANALYTICS.rulesVersion` changes, the entry for that deploy
 * carries the new value: release-notes.test.ts fails until it does.
 *
 * Entries dated before December 2026 were reconstructed from the project
 * history; the page says so.
 */

export type ReleaseNoteLocale = "fr" | "en";
export type LocalizedText = Record<ReleaseNoteLocale, string>;

export const RELEASE_NOTE_SECTION_KINDS = [
  "gameplay",
  "balance",
  "interface",
  "fixes",
] as const;
export type ReleaseNoteSectionKind =
  (typeof RELEASE_NOTE_SECTION_KINDS)[number];

export interface ReleaseNoteSection {
  kind: ReleaseNoteSectionKind;
  items: LocalizedText[];
}

export interface ReleaseNote {
  /** Stable identifier, also stored on the device once the note is read. */
  id: string;
  /**
   * Date shown to players, `YYYY-MM-DD`: the deploy date, except for the
   * deploys of 22 and 23 December 2026, gathered under the 24th.
   */
  date: string;
  /** Rules version of the runs started after this deploy, when it changed. */
  rulesVersion?: string;
  title: LocalizedText;
  summary?: LocalizedText;
  sections: ReleaseNoteSection[];
}

export const RELEASE_NOTES: readonly ReleaseNote[] = [
  {
    id: "2027-01-02.3",
    date: "2027-01-02",
    rulesVersion: "2027-01-02.3",
    title: {
      fr: "Venin du Griot et textes plus clairs",
      en: "The Griot’s Venom and clearer texts",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Griot : le pouvoir « Venin » coûte 3 Encre au lieu de 2, et applique 2 Poison au lieu de 3 à tous les ennemis.",
            en: "Griot: the “Venom” power costs 3 Ink instead of 2, and applies 2 Poison instead of 3 to all enemies.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Les cartes qui archivent le disent en entier : une autre carte quitte votre main au hasard, puis revient améliorée au prochain tour.",
            en: "Cards that archive now say it in full: another card leaves your hand at random, then returns upgraded next turn.",
          },
          {
            fr: "« Les autres ennemis ont au moins la moitié du Poison et du Saignement de la cible » devient « Propage la moitié du Poison et du Saignement de la cible aux ennemis qui en ont moins ».",
            en: "“Other enemies end up with at least half the target’s Poison and Bleed” becomes “Spread half the target’s Poison and Bleed to enemies that have less”.",
          },
          {
            fr: "Sur une carte, « Archive » et « Propage » ont maintenant une bulle d’explication, comme « Poison » ou « Saignement ».",
            en: "On a card, “Archive” and “Spread” now have a help bubble, like “Poison” or “Bleed”.",
          },
          {
            fr: "L’aperçu des améliorations A et B montre le texte entier des cartes.",
            en: "The preview of upgrades A and B shows the full text of the cards.",
          },
        ],
      },
    ],
  },
  {
    id: "2027-01-02.2",
    date: "2027-01-02",
    title: {
      fr: "Un nouveau classement",
      en: "A new ranking",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Le classement repart des victoires remportées depuis le 27 décembre 2026, sur les étages de 8 salles. Les victoires d’avant restent visibles sous « Ancien classement ».",
            en: "The ranking now starts from wins since 27 December 2026, on floors of 8 rooms. Earlier wins are still shown under “Former ranking”.",
          },
          {
            fr: "Il faut une première victoire pour entrer au classement.",
            en: "You need a first win to enter the ranking.",
          },
          {
            fr: "À difficulté égale, les victoires à votre meilleure difficulté comptent avant le total.",
            en: "At equal difficulty, wins at your highest difficulty count before the total.",
          },
          {
            fr: "Les victoires impossibles ne sont plus classées.",
            en: "Impossible wins are no longer ranked.",
          },
          {
            fr: "Après dix mots de passe erronés, la connexion se bloque pendant 15 minutes.",
            en: "After ten wrong passwords, sign-in is blocked for 15 minutes.",
          },
        ],
      },
    ],
  },
  {
    id: "2027-01-02.1",
    date: "2027-01-02",
    rulesVersion: "2027-01-02.1",
    title: {
      fr: "Douze cartes autour desquelles bâtir un deck",
      en: "Twelve cards to build a deck around",
    },
    summary: {
      fr: "Chacune devient plus forte avec les cartes qui vont avec elle. Vous pouvez toutes les trouver dès maintenant, sans rien débloquer.",
      en: "Each one grows stronger with the cards that go with it. You can find them all right away, with nothing to unlock.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Scribe : « Le Scriptorium » blesse tous les ennemis à chaque carte améliorée en combat.",
            en: "Scribe: “The Scriptorium” hurts all enemies each time a card is upgraded in combat.",
          },
          {
            fr: "Bibliothécaire : avec « La Pile branlante », chaque carte défaussée au hasard tombe sur un ennemi. Avec « Herbier », une carte qui vous soigne blesse tous les ennemis, même quand vos PV sont au maximum.",
            en: "Librarian: with “Tottering Pile”, each card discarded at random falls on an enemy. With “Herbarium”, a card that heals you hurts all enemies, even at full HP.",
          },
          {
            fr: "Griot : « Tambour de sang » déclenche le Saignement de tous les ennemis quand vous fermez le Refrain, une fois par tour. « L’Alambic » change la moitié du Poison d’un ennemi en Armure et en Encre.",
            en: "Griot: “Blood Drum” triggers the Bleed of all enemies when you close the Refrain, once per turn. “The Alembic” turns half of an enemy’s Poison into Block and Ink.",
          },
          {
            fr: "Fou : « Banqueroute » frappe plus fort pour chaque Énergie empruntée dans le tour. Avec « Bûcher des livres », chaque carte épuisée empoisonne tous les ennemis. « Collection de malheurs » épuise les Statuts et les Malédictions de votre main pour blesser tous les ennemis.",
            en: "Fool: “Bankruptcy” hits harder for each Energy borrowed this turn. With “Book Pyre”, each exhausted card poisons all enemies. “Collection of Misfortunes” exhausts the Statuses and Curses in your hand to hurt all enemies.",
          },
          {
            fr: "Pour les quatre héros : « Roncier » transforme vos Épines en attaque, et « Carnet de voyage » compte les royaumes de vos cartes jouées. « Le Pupitre » récompense une carte à 2 Énergie ou plus à chaque tour. « La Table du conteur » vous donne de l’Armure quand un allié agit, et sauve un allié de la mort une fois par combat.",
            en: "For all four heroes: “Bramble Hedge” turns your Thorns into an attack, and “Travel Journal” counts the realms of the cards you play. “The Lectern” rewards one card costing 2 Energy or more each turn. “The Storyteller’s Table” grants you Block when an ally acts, and saves an ally from death once per fight.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Douze autres cartes, trop simples, ont chacune une nouvelle idée. Leurs anciens effets changent, même dans une partie déjà commencée : relisez-les avant de les jouer.",
            en: "Twelve other cards, which were too plain, each get a new idea. Their old effects change, even in a run already started: read them again before you play them.",
          },
          {
            fr: "Bibliothécaire : « Sceau d’Archive » donne aussi son Armure quand elle est défaussée au hasard. « Volumes Empilés » donne de l’Armure pour chaque carte en main. « Énigme du Sphinx » donne un bonus différent selon la carte qu’elle pioche.",
            en: "Librarian: “Archive Seal” also grants its Block when discarded at random. “Stacked Volumes” grants Block for each card in hand. “Sphinx Riddle” gives a different bonus depending on the card it draws.",
          },
          {
            fr: "Scribe : « Résolution du Scribe » améliore toute votre main pour le combat. « Script Double » frappe une fois de plus pour chaque autre carte améliorée en main, deux fois de plus au maximum.",
            en: "Scribe: “Scribal Resolve” upgrades your whole hand for the fight. “Dual Script” strikes once more for each other upgraded card in hand, two more at most.",
          },
          {
            fr: "Fou : « Écriture de l’Oiseau de Feu » donne 9 Armure au lieu de 6, mais emprunte 1 Énergie au lieu de donner de l’Encre.",
            en: "Fool: “Firebird Script” grants 9 Block instead of 6, but borrows 1 Energy instead of giving Ink.",
          },
          {
            fr: "Pour tous : « Mur de boucliers » protège aussi vos alliés. « Tambour spirituel » fait agir un allié aussitôt. « Estoc d’obsidienne » applique du Saignement et le déclenche. « Griffe de givre » vous donne des Épines. « Rituel du soleil » épuise une carte de votre défausse contre 2 Force.",
            en: "For everyone: “Shield Wall” also protects your allies. “Spirit Drum” makes an ally act at once. “Obsidian Jab” applies Bleed and triggers it. “Frost Nail” grants you Thorns. “Sun Ritual” exhausts a card of your discard pile for 2 Strength.",
          },
          {
            fr: "« Protection de pergélisol » donne 20 Armure au lieu de 24 et n’affaiblit plus l’ennemi, mais garde jusqu’à 10 Armure au tour suivant. Son amélioration B donne des Épines au lieu de coûter 1 Énergie de moins.",
            en: "“Permafrost Ward” grants 20 Block instead of 24 and no longer weakens the enemy, but keeps up to 10 Block for the next turn. Its upgrade B grants Thorns instead of costing 1 Energy less.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "En combat, si votre deck contient « Carnet de voyage » ou « Banqueroute », le jeu affiche les royaumes déjà joués ou l’Énergie empruntée dans le tour.",
            en: "In combat, if your deck holds “Travel Journal” or “Bankruptcy”, the game shows the realms already played or the Energy borrowed this turn.",
          },
        ],
      },
    ],
  },
  {
    id: "2027-01-01.4",
    date: "2027-01-01",
    rulesVersion: "2027-01-01.4",
    title: {
      fr: "Un Gardien qui se défend, et deux pouvoirs à suivre",
      en: "A Guardian that fights back, and two powers to build on",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Nouvelle carte du Scribe, « Buvard » : chaque Encre gagnée au-delà de votre maximum donne 3 Armure. Gardez votre Encre pleine, elle vous protège.",
            en: "New Scribe card, “Blotter”: each Ink gained above your maximum grants 3 Block. Keep your Ink full and it protects you.",
          },
          {
            fr: "Nouvelle carte du Scribe, « Cendres vénéneuses » : chaque carte épuisée applique 2 Poison à tous les ennemis.",
            en: "New Scribe card, “Venomous Ashes”: each exhausted card applies 2 Poison to all enemies.",
          },
          {
            fr: "« Samovar de fer » a maintenant une version encrée, pour 3 Encre : 4 Poison à tous les ennemis, et l’Armure tirée du Poison n’a plus de maximum.",
            en: "“Iron Samovar” now has an inked version, for 3 Ink: 4 Poison to all enemies, and the Block it takes from Poison has no maximum.",
          },
          {
            fr: "« Enluminure Celtique » encrée empoisonne tous les ennemis, et non plus un seul.",
            en: "Inked “Celtic Illumination” poisons all enemies instead of one.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Le Gardien de chapitre tient à ses liens. Chaque lien intact ajoute 2 dégâts à chacun de ses coups. À la fin des tours 3, 6, 9 et ainsi de suite, il passe son action à refaire ceux que vous avez brisés. C’est annoncé dès le début du tour.",
            en: "The Chapter Guardian holds on to his bindings. Each intact binding adds 2 damage to each of his hits. At the end of turns 3, 6, 9 and so on, he spends his action restoring the ones you broke. It is announced from the start of the turn.",
          },
          {
            fr: "Chaque élite suit sa propre règle dès la difficulté D0, et non plus à partir de la D1. Elle est écrite sur l’ennemi.",
            en: "Each elite follows its own rule from difficulty D0 on, instead of D1. It is written on the enemy.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Après une défaite, « Nouvelle expédition » et « Bibliothèque » ne réagissaient pas : il fallait recharger la page. Les deux boutons marchent de nouveau.",
            en: "After a defeat, “New expedition” and “Library” did nothing: you had to reload the page. Both buttons work again.",
          },
          {
            fr: "Téléphone tenu droit : sur les écrans de hauteur moyenne, la carte de l’ennemi était coupée et le jeu l’annonçait « hors écran ». Elle tient maintenant en entier, avec ce qu’il va faire.",
            en: "Phone held upright: on screens of medium height, the enemy’s card was cut off and the game called it “off screen”. It now fits whole, along with what the enemy is about to do.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "La difficulté de la partie, de D0 à D5, est affichée en haut de l’écran, à côté de l’étage. Le Menu donne son nom.",
            en: "The difficulty of the run, from D0 to D5, is shown at the top of the screen, next to the floor. The Menu gives its name.",
          },
        ],
      },
    ],
  },
  {
    id: "2027-01-01.3",
    date: "2027-01-01",
    rulesVersion: "2027-01-01.3",
    title: {
      fr: "Le Fil du tisseur sert dès le début du tour",
      en: "Weaver’s Thread helps from the start of the turn",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "« Fil du tisseur », une relique d’Anansi : la première Compétence de chaque tour vous fait piocher 1 carte et donne 2 Armure. Avant, il fallait jouer 3 Compétences dans le même tour.",
            en: "“Weaver’s Thread”, one of Anansi’s relics: the first Skill of each turn draws 1 card and grants 2 Block. Before, you had to play 3 Skills in the same turn.",
          },
        ],
      },
    ],
  },
  {
    id: "2027-01-01.2",
    date: "2027-01-01",
    title: {
      fr: "Des visages pour les héros et leurs alliés",
      en: "Faces for the heroes and their allies",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Les quatre héros et les huit alliés ont chacun leur portrait peint : au choix du héros, en combat et chez le marchand.",
            en: "The four heroes and the eight allies each have a painted portrait: when you choose your hero, in combat and at the merchant’s.",
          },
          {
            fr: "Chacune des quatre fins face au Censeur a son tableau, et la défaite aussi.",
            en: "Each of the four endings against the Censor has its own painting, and so does defeat.",
          },
          {
            fr: "« Piège du Labyrinthe » et « Bouclier de Xipe » ont une nouvelle image, qu’on ne confond plus avec une autre carte. Cinq images trop sombres sont éclaircies.",
            en: "“Labyrinth Trap” and “Xipe Shield” have a new picture that no longer looks like another card. Five pictures that were too dark are now lighter.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Sur un écran d’ordinateur peu haut, le cadre des ennemis ne leur coupe plus la tête.",
            en: "On a short computer screen, the frame around enemies no longer cuts their heads off.",
          },
          {
            fr: "La croix qui ferme le message d’installation sur iPhone est plus facile à toucher.",
            en: "The cross that closes the install message on iPhone is easier to tap.",
          },
          {
            fr: "Sur iPhone, les bruitages et la musique reviennent après un appel ou un passage par une autre application.",
            en: "On iPhone, sound effects and music come back after a call or a switch to another app.",
          },
        ],
      },
    ],
  },
  {
    id: "2027-01-01.1",
    date: "2027-01-01",
    rulesVersion: "2027-01-01.1",
    title: {
      fr: "La Ruée vers les boss devient jouable",
      en: "Boss Rush becomes playable",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Ruée vers les boss, l’option de départ où chaque combat est un boss : ceux qui vous barrent la route sont affaiblis (55 à 65 % de leurs PV, 70 à 90 % de leurs dégâts, selon l’étage). Le dernier boss de chaque étage garde toute sa force. Avant, presque aucune expédition n’allait au bout.",
            en: "Boss Rush, the starting option where every fight is a boss: those on your way are weakened (55 to 65% of their HP, 70 to 90% of their damage, depending on the floor). The last boss of each floor keeps its full strength. Before, almost no run made it to the end.",
          },
          {
            fr: "Le Gardien de chapitre, l’Ombre de Cernunnos et la Colère de Quetzalcoatl limitent vos coups à 20 dégâts au lieu de 14 tant que leur protection tient (18 au lieu de 12 pour le Gardien en phase 2). Un deck encore jeune les bat plus vite.",
            en: "The Chapter Guardian, Cernunnos’s Shade and Quetzalcoatl’s Wrath cap your hits at 20 damage instead of 14 while their protection holds (18 instead of 12 for the Guardian in phase 2). A young deck beats them faster.",
          },
          {
            fr: "Tome du Philosophe : 1 Force au lieu de 2, et deux Malédictions « Regret hantant » au lieu d’une. Il donne toujours 1 Énergie par tour.",
            en: "Philosopher’s Tome: 1 Strength instead of 2, and two Haunting Regret Curses instead of one. It still gives 1 Energy per turn.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-31.5",
    date: "2026-12-31",
    rulesVersion: "2026-12-31.5",
    title: {
      fr: "Des boss qui se montrent, un infini qui monte",
      en: "Bosses that show themselves, an Infinite mode that climbs",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Mode infini : après l’étage 3, les ennemis gagnent 30 % de PV et 20 % de dégâts par étage, au lieu de 85 % et 60 %. Chaque étage reste nettement plus dur que le précédent.",
            en: "Infinite mode: after floor 3, enemies gain 30% HP and 20% damage per floor, instead of 85% and 60%. Each floor is still clearly harder than the last.",
          },
          {
            fr: "L’Ombre de Dagda, l’Aspect de l’Hydre et Méduse tombaient trop souvent avant leur phase 2. À partir de la D1, vos coups s’arrêtent au seuil de cette phase tant que le boss n’a pas agi, comme contre la Cabane de Baba Yaga : les dégâts en trop sont perdus.",
            en: "Dagda’s Shadow, the Aspect of the Hydra and Medusa fell too often before their phase 2. From D1 on, your blows stop at the threshold of that phase until the boss has acted, as against Baba Yaga’s Hut: the extra damage is lost.",
          },
          {
            fr: "Scribe : Calligraphie améliore 2 cartes en main pour le combat, au lieu d’une.",
            en: "Scribe: Calligraphy upgrades 2 cards in hand for the fight, instead of one.",
          },
          {
            fr: "Griot : Vers du Blizzard devient une carte rare. Ses effets ne changent pas.",
            en: "Griot: Blizzard Verse becomes a rare card. Its effects stay the same.",
          },
          {
            fr: "Au Caveau des Civilisations, une relique coûte 75, 100 ou 140 or selon sa rareté, au lieu de 75 or pour toutes. Le prix est écrit sur chacune.",
            en: "In the Vault of Civilizations, a relic costs 75, 100 or 140 gold depending on its rarity, instead of 75 gold for all. Each one shows its price.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Le classement « Progression » regarde d’abord la difficulté, puis l’étage atteint en mode infini. Dépasser l’étage 3 compte comme une victoire à cette difficulté.",
            en: "The “Progression” leaderboard looks at difficulty first, then at the floor reached in Infinite mode. Going past floor 3 counts as beating that difficulty.",
          },
          {
            fr: "Chaque record du mode infini montre sa difficulté. Les anciens records restent affichés sans elle, et passent derrière les nouveaux.",
            en: "Each Infinite mode record shows its difficulty. Former records stay listed without it, and rank behind the new ones.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-31.4",
    date: "2026-12-31",
    title: {
      fr: "Tout se voit d’un coup d’œil",
      en: "Everything at a glance",
    },
    summary: {
      fr: "Seul l’affichage change : les règles du jeu restent les mêmes.",
      en: "Only the display changes: the rules of the game stay the same.",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Un boss qui change de phase ne passe plus inaperçu : le combat s’arrête, sa page se déchire, et un bandeau dit la règle qui change. Il frappe seulement ensuite. Un clic ou une touche passe la scène.",
            en: "A boss changing phase no longer goes unnoticed: the fight stops, its page tears, and a banner tells the rule that changes. Only then does it strike. A click or a key skips the scene.",
          },
          {
            fr: "Un repère sur la barre de PV des boss montre où commence leur prochaine phase. Une fois passée, elle reste écrite sur le boss, et sa nouvelle règle dans son panneau.",
            en: "A mark on the HP bar of bosses shows where their next phase starts. Once it has begun, it stays written on the boss, and its new rule in its panel.",
          },
          {
            fr: "La carte montre les salles à choisir juste à côté du plan : plus besoin de faire défiler la page. Le boss a son propre signe, une couronne.",
            en: "The map shows the rooms to choose right beside the plan: no more scrolling. The boss has its own sign, a crown.",
          },
          {
            fr: "Événements, repos, coffres et antichambre : l’histoire et tous les choix tiennent ensemble à l’écran, aussi sur un téléphone tenu en largeur.",
            en: "Events, rest, vaults and anteroom: the story and all the choices fit on screen together, also on a phone held sideways.",
          },
          {
            fr: "Choix du royaume, victoire et défaite : les boutons restent toujours visibles.",
            en: "Realm choice, victory and defeat: the buttons always stay in sight.",
          },
          {
            fr: "Chaque lieu garde le même nom partout : combat, élite, événement, halte de repos, forge des marges, antichambre, boss. On parle partout de « royaume » et de « retirer une carte ».",
            en: "Each place keeps the same name everywhere: fight, elite, event, rest site, forge, anteroom, boss. The game now always says “realm” and “remove a card”.",
          },
          {
            fr: "Sur téléphone, les cartes proposées après un combat montrent leur illustration.",
            en: "On phones, the cards offered after a fight show their picture.",
          },
          {
            fr: "L’Encre est toujours bleue et les PV toujours rouges, dans tous les royaumes et sur tous les écrans.",
            en: "Ink is always blue and HP always red, in every realm and on every screen.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-31.3",
    date: "2026-12-31",
    rulesVersion: "2026-12-31.3",
    title: {
      fr: "Le Censeur, boss final",
      en: "The Censor, final boss",
    },
    summary: {
      fr: "Une porte s’ouvre derrière le dernier boss, et le Scribe Effacé raconte enfin son histoire.",
      en: "A door opens behind the last boss, and the Erased Scribe tells his story at last.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Chaque difficulté gagnée donne une clé, et vos anciennes victoires comptent. Avec les cinq clés, une porte s’ouvre après chaque victoire : Le Censeur vous y attend. Il a lu votre deck et recopie, à chaque tour, ce que vous faites le mieux.",
            en: "Each difficulty you win gives a key, and your past victories count. With all five keys, a door opens after each victory: The Censor is waiting there. He has read your deck and copies, every turn, what you do best.",
          },
          {
            fr: "Votre victoire est enregistrée avant ce combat : perdre contre lui ne vous enlève rien. Vous y entrez avec tous vos PV.",
            en: "Your victory is saved before this fight: losing to him takes nothing away. You go in at full HP.",
          },
          {
            fr: "En D5, il ne reste pas à terre : il se relève avec les trois boss que vous avez battus en chemin.",
            en: "In D5 he does not stay down: he gets up with the three bosses you beat on the way.",
          },
          {
            fr: "Le vaincre termine l’histoire, avec quatre fins possibles. L’historique, le Bestiaire et le classement en gardent la trace.",
            en: "Beating him ends the story, with four possible endings. History, Bestiary and leaderboard keep a record of it.",
          },
          {
            fr: "Le Scribe Effacé : ses dix rencontres sont réécrites. Il dit ce qu’est le Panlibrarium, qui efface les histoires, et pourquoi il faut les rapporter.",
            en: "The Erased Scribe: his ten meetings are rewritten. He says what the Panlibrarium is, who erases the stories, and why they must be brought back.",
          },
          {
            fr: "L’aider coûte tout de suite, vous servir rapporte tout de suite. Chaque choix dit aussi s’il affaiblit ou renforce le boss final.",
            en: "Helping him costs you at once, taking for yourself pays at once. Each choice also says whether it weakens or strengthens the final boss.",
          },
          {
            fr: "Le niveau D3 donne maintenant le grade de Restaurateur : « Censeur » est le nom du boss.",
            en: "Level D3 now gives the rank of Restorer: “Censor” is the name of the boss.",
          },
          {
            fr: "Son histoire avance avec vos clés : deux rencontres de plus avec chacune. Si vous les trouvez vite, il revient plus souvent pour rattraper son retard.",
            en: "His story moves on with your keys: two more meetings with each one. If you find them fast, he comes back more often to catch up.",
          },
          {
            fr: "Mode infini : après l’étage 3, les ennemis battus ne comptent plus pour les cartes et reliques à débloquer, ni pour le Bestiaire. Vous y jouez pour le classement.",
            en: "Infinite mode: after floor 3, beaten enemies no longer count towards cards and relics to unlock, nor for the Bestiary. You play on for the leaderboard.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Nouvelle page « Scribe Effacé » dans la Bibliothèque : relisez ses rencontres, vos réponses, et ce qu’elles ont changé.",
            en: "New “Erased Scribe” page in the Library: read his meetings again, your answers, and what they have changed.",
          },
          {
            fr: "Les textes des événements sont plus grands et plus clairs.",
            en: "The texts of events are larger and brighter.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-31.2",
    date: "2026-12-31",
    title: {
      fr: "Des combats plus faciles à lire",
      en: "Fights that are easier to read",
    },
    summary: {
      fr: "Seul l’affichage change : les règles du jeu restent les mêmes.",
      en: "Only the display changes: the rules of the game stay the same.",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Boss, sur téléphone : la règle s’ouvre par-dessus le combat et se ferme avec « Compris ». Elle ne repousse plus vos cartes hors de l’écran.",
            en: "Bosses, on a phone: the rule opens over the fight and closes with “Got it”. It no longer pushes your cards off the screen.",
          },
          {
            fr: "Cartes en main, sur ordinateur : elles sont plus larges et leur texte est plus grand, surtout sur un grand écran. Au survol, il grandit encore et s’affiche en entier.",
            en: "Cards in hand, on a computer: they are wider and their text is larger, above all on a big screen. Under the mouse, it grows again and shows in full.",
          },
          {
            fr: "PV, Armure, intentions des ennemis, Énergie et Encre s’écrivent en plus grand. L’Armure n’est plus écrite deux fois.",
            en: "HP, Block, enemy intents, Energy and Ink are written larger. Block is no longer written twice.",
          },
          {
            fr: "Sur ordinateur, la règle propre à un ennemi s’affiche avant ses états : elle ne se cache plus derrière « +2 ».",
            en: "On a computer, an enemy’s own rule shows before its states: it no longer hides behind “+2”.",
          },
          {
            fr: "Sur ordinateur, un ennemi vaincu laisse sa place, et les autres se recentrent.",
            en: "On a computer, a defeated enemy leaves its place, and the others move back to the centre.",
          },
          {
            fr: "Téléphone tenu debout : les cartes sont un peu plus étroites, pour en voir deux entières et le début de la troisième.",
            en: "Phone held upright: cards are a little narrower, so that you see two whole ones and the start of the third.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Sur un écran d’ordinateur peu haut, le bas des fiches ennemies n’est plus caché par la main.",
            en: "On a short computer screen, the hand no longer hides the bottom of the enemies.",
          },
          {
            fr: "Sur téléphone, les boutons du haut sont plus faciles à toucher.",
            en: "On a phone, the buttons at the top are easier to tap.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-31.1",
    date: "2026-12-31",
    rulesVersion: "2026-12-31.1",
    title: {
      fr: "Chaque élite joue selon sa propre règle",
      en: "Every elite plays by a rule of its own",
    },
    summary: {
      fr: "Tout commence en D1, avec des chiffres plus doux qu’en D2. En D0, seule la relique de départ du Scribe change.",
      en: "It all starts in D1, with softer numbers than in D2. In D0, only the Scribe’s starting relic changes.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Les 19 élites ont chacune une règle, écrite sur l’ennemi avec ses chiffres du moment. L’ignorer coûte cher, et chacune a sa réponse. La Valkyrie appelle une carte de votre main : jouez-la, ou elle l’emporte et frappe plus fort. Le Chirurgien Mi-Go met votre carte la plus chère en bocal jusqu’à ce que vous dépensiez de l’Encre. Le Champion d’Anubis se relève si le dernier coup est trop léger. L’âme du Héraut de Koschei est une carte cachée dans votre pioche.",
            en: "The 19 elites each have a rule, written on the enemy with its current numbers. Ignoring it costs you dearly, and each one has an answer. The Valkyrie calls a card from your hand: play it, or she takes it and hits harder. The Mi-Go Surgeon keeps your costliest card in a jar until you spend Ink. The Anubis Champion rises again if the last blow is too light. The soul of the Koschei Herald is a card hidden in your draw pile.",
          },
          {
            fr: "Dans chaque monde, un ennemi ordinaire joue aussi à sa façon. Le Satyre vole une potion, puis la boit. Le Pillard sidhe s’enfuit avec votre or si vous le laissez faire trois fois. Le Serpent de parchemin avale votre dernière carte. Le Draugr se relève. Le Tokoloshe devient invisible un tour sur deux. Vaincus à temps, les voleurs rendent tout.",
            en: "In each realm, one ordinary enemy also plays its own way. The Satyr steals a potion, then drinks it. The Sidhe Raider runs away with your gold if you let it steal three times. The Scroll Serpent swallows your last card. The Draugr rises again. The Tokoloshe turns invisible every other turn. Defeated in time, the thieves give everything back.",
          },
          {
            fr: "Une carte appelée, serrée, fixée ou alourdie par un ennemi porte une marque dans votre main.",
            en: "A card that an enemy calls, squeezes, stares at or weighs down carries a mark in your hand.",
          },
          {
            fr: "Des ennemis qui s’entraident peuvent venir par deux dès la D1. Les groupes complets arrivent toujours en D2.",
            en: "Enemies that help each other can come in pairs from D1 on. The full groups still arrive in D2.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "La Cabane de Baba Yaga et l’Ombre de Cernunnos tombaient souvent avant leur phase 2. À partir de la D1, vos coups s’arrêtent au seuil de cette phase tant que le boss n’a pas agi : les dégâts en trop sont perdus.",
            en: "Baba Yaga’s Hut and the Cernunnos Shade often fell before their phase 2. From D1 on, your blows stop at the threshold of that phase until the boss has acted: the extra damage is lost.",
          },
          {
            fr: "Scribe : le Glyphe d’Ouverture permet de réécrire une attaque de plus contre un boss. La Marge blanche s’y ajoute.",
            en: "Scribe: the Opening Glyph lets you rewrite one more attack against a boss. Blank Margin adds to it.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Quand Encre Noire ou Gris-Gris abat le dernier ennemi, le combat s’arrête tout de suite. Il fallait avant finir le tour.",
            en: "When Black Ink or Gris-Gris strikes down the last enemy, the fight ends at once. You used to have to end the turn first.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-30.4",
    date: "2026-12-30",
    rulesVersion: "2026-12-30.4",
    title: {
      fr: "L’Armure des ennemis suit leurs PV",
      en: "Enemy Block follows their HP",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Quand un ennemi a plus de PV à un étage ou une difficulté plus élevés, l’Armure que lui donnent ses actions monte aussi, deux fois moins vite. Le Golem de papier gagne par exemple 11 Armure au lieu de 8 au dernier étage de la D5. Son intention annonce toujours le chiffre exact.",
            en: "When an enemy has more HP on a higher floor or difficulty, the Block its actions give also rises, half as fast. The Paper Golem, for example, gains 11 Block instead of 8 on the last floor of D5. Its intent always tells the exact number.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-30.3",
    date: "2026-12-30",
    rulesVersion: "2026-12-30.3",
    title: {
      fr: "Cinq nouveaux ennemis, neuf récompenses",
      en: "Five new enemies, nine rewards",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Cinq nouveaux ennemis à partir de la D3 : chaque monde a maintenant le sien. Le Valravn se nourrit des ennemis qui tombent. La Fille d’Arachné tisse de l’Armure quand vous jouez beaucoup de cartes. Le Chuchoteur des abysses frappe plus fort pour chaque carte gardée en main. Le Porte-soleil gagne de la Force si vous le laissez tranquille. Le Kishi mord ceux qui n’ont pas d’Armure.",
            en: "Five new enemies from D3 on: every realm now has its own. The Valravn feeds on the enemies that fall. Arachne’s Daughter weaves Block when you play many cards. The Abyssal Whisperer hits harder for each card kept in hand. The Sun Bearer gains Strength if you leave it alone. The Kishi bites those who have no Block.",
          },
          {
            fr: "Les neuf ennemis apparus à partir de la D3 ont leur récompense de Bestiaire, débloquée après cinq victoires : une nouvelle carte pour chaque héros et cinq reliques, dont la Poupée gigogne, qui vous rend de l’Armure quand un coup brise la vôtre.",
            en: "The nine enemies that appear from D3 on have their Bestiary reward, unlocked after five wins: a new card for each hero and five relics, such as the Nesting Doll, which gives you Block back when a hit breaks yours.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "À partir de la D4, dix élites ont une attaque de plus. Le Colosse du tome, par exemple, lâche une avalanche de pages quand il est à moins de la moitié de ses PV.",
            en: "From D4 on, ten elites have one more attack. The Tome Colossus, for example, drops an avalanche of pages when it is below half its HP.",
          },
          {
            fr: "En D5, les boss passent en phase 2 aux deux tiers de leurs PV au lieu de la moitié.",
            en: "In D5, bosses enter phase 2 at two thirds of their HP instead of half.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Le panneau d’un boss dit à combien de PV sa phase 2 commence, dans toutes les difficultés.",
            en: "The panel of a boss tells at how many HP its phase 2 starts, in every difficulty.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "« Riposte du cobra » et « Choc épineux » donnaient leurs 2 Épines à votre héros au lieu de l’ennemi. Le Gardien de Wadjet et la Bête de ronces les gardent maintenant pour eux.",
            en: "Cobra Retaliation and Thorned Slam gave their 2 Thorns to your hero instead of the enemy. The Wadjet Guardian and the Briar Beast now keep them for themselves.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-30.2",
    date: "2026-12-30",
    rulesVersion: "2026-12-30.2",
    title: {
      fr: "Des ennemis qui s’entraident",
      en: "Enemies that help each other",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "À partir de la D2, les ennemis d’un même monde s’entraident. Le Golem de papier protège les Esprits de plume, les Loups d’hiver frappent plus fort en meute, l’Apprenti druide donne des Épines, le Scribe cultiste mène un rituel qui appelle un Profond. Une étiquette sur l’ennemi dit ce qu’il apporte : à vous de choisir lequel tuer d’abord.",
            en: "From D2 on, the enemies of a realm help each other. The Paper Golem shields the Quill Sprites, Winter Wolves hit harder in a pack, the Druid Apprentice gives Thorns, the Cultist Scribe leads a ritual that calls a Deep One. A label on the enemy tells what it brings: choose which one to kill first.",
          },
          {
            fr: "Ces neuf groupes, un par monde, se présentent plus souvent au complet.",
            en: "These nine groups, one per realm, show up whole more often.",
          },
          {
            fr: "Quatre nouveaux ennemis à partir de la D3. L’Embaumeur change le Poison des siens en Armure. La Matriochka de fer se divise en deux quand elle tombe. Le Changelin copie votre dernière carte : son attaque change pendant votre tour. Le Relieur gagne de l’Armure quand vous dépensez de l’Encre.",
            en: "Four new enemies from D3 on. The Embalmer turns the Poison of its allies into Block. The Iron Matryoshka splits in two when it falls. The Changeling copies your last card: its attack changes during your turn. The Bookbinder gains Block when you spend Ink.",
          },
          {
            fr: "Les 18 boss ne partagent plus « Balayage de domination » et « Représailles alliées ». Chacun a deux attaques à lui : Fenrir vous traque et vous fait saigner, Méduse gèle une carte, Hel vous fait piocher une carte de moins.",
            en: "The 18 bosses no longer share Dominion Sweep and Ally Reckoning. Each has two attacks of its own: Fenrir hunts you and makes you bleed, Medusa freezes a card, Hel makes you draw one card less.",
          },
          {
            fr: "Même chose pour 9 élites et 12 ennemis ordinaires. Leurs attaques ont une force voisine des anciennes, et frappent toujours vos alliés quand vous en avez.",
            en: "The same goes for 9 elites and 12 regular enemies. Their attacks are about as strong as the old ones, and still strike your allies when you have some.",
          },
          {
            fr: "Neuf boss ont deux reliques, mais la seconde n’apparaissait presque jamais. Le jeu tire maintenant au sort entre les deux : après Koschei, par exemple, l’Os de l’immortel ou le Pendentif Sans-Mort.",
            en: "Nine bosses have two relics, but the second one almost never showed up. The game now draws between the two: after Koschei, for example, the Deathless Bone or the Deathless Locket.",
          },
          {
            fr: "Vous n’affrontez plus deux fois le même boss dans une partie, même quand un monde revient au troisième étage (sauf avec la Ruée vers les boss). En mode infini, un boss ne revient qu’après les autres de son monde.",
            en: "You no longer face the same boss twice in a run, even when a realm comes back on the third floor (except with Boss Rush). In infinite mode, a boss only returns after the others of its realm.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "À partir de la D1, les boss des deux premiers étages ont 10 % de PV en plus et frappent 15 % plus fort. À partir de la D3, les ennemis ordinaires du troisième étage frappent environ 10 % moins fort.",
            en: "From D1 on, the bosses of the first two floors have 10% more HP and hit 15% harder. From D3 on, the regular enemies of the third floor hit about 10% less hard.",
          },
          {
            fr: "La D3 est plus dure, à mi-chemin entre la D2 et la D4. Son dernier boss a environ 10 % de PV en plus et frappe 10 % plus fort ; les autres combats durcissent de quelques pour cent.",
            en: "D3 is harder, halfway between D2 and D4. Its last boss has about 10% more HP and hits 10% harder; the other fights get a few percent tougher.",
          },
          {
            fr: "Koschei n’appelle plus son Héraut à la moitié de ses PV : son combat, déjà le plus long, coûtait bien plus cher que ceux des autres boss.",
            en: "Koschei no longer calls his Herald at half HP: his fight, already the longest, cost far more than those of the other bosses.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "« Festin ancestral », de l’Ombre de Dagda, annonçait 6 PV rendus sans rien rendre. Le boss les récupère maintenant.",
            en: "Ancient Feast, from Dagda’s Shadow, announced 6 HP restored but gave nothing. The boss now recovers them.",
          },
          {
            fr: "Quand un ennemi renforce les autres, l’annonce dit « Groupe +2 Force » au lieu de « Alliés », qui pouvait faire croire à vos propres alliés.",
            en: "When an enemy strengthens the others, it announces “Group +2 Strength” instead of “Allies”, which could be read as your own allies.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-30.1",
    date: "2026-12-30",
    rulesVersion: "2026-12-30.1",
    title: {
      fr: "Dix histoires refaites, trois héros rééquilibrés",
      en: "Ten stories redone, three heroes rebalanced",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Plus aucune histoire de la Bibliothèque n’est inutile. Quand le plafond de PV max ou de soin après combat est atteint, le surplus devient de l’or de départ. Dix autres histoires, trop souvent sans effet, en ont reçu un nouveau.",
            en: "No Library story is useless any more. Once max HP or healing after fights reaches its cap, the rest turns into starting gold. Ten other stories, too often without effect, now have a new one.",
          },
          {
            fr: "Six d’entre elles offrent surtout des choix. Le Poème de Beowulf : les élites proposent une relique de plus. Le Sacrifice Cosmique : vous pouvez retirer une carte de votre deck au départ. Les Triades Galloises : choisissez le monde suivant parmi trois.",
            en: "Six of them mostly give you choices. The Poem of Beowulf: elites offer one more relic. The Cosmic Sacrifice: you may remove one card from your deck before leaving. The Welsh Triads: choose the next realm among three.",
          },
          {
            fr: "Domovoi : une option de départ de plus. Rite du Soleil Noir : refuser une récompense de cartes rapporte 8 or. Contes de Baba Yaga : commencez avec un objet au hasard.",
            en: "Domovoi: one more starting option. Rite of the Black Sun: turning down a card reward gives 8 gold. Tales of Baba Yaga: start with a random item.",
          },
          {
            fr: "Necronomicon (fragment) : +1 Encre max. Taliesin : la première carte jouée avec de l’Encre à chaque combat coûte 1 Encre de moins.",
            en: "Necronomicon (fragment): +1 max Ink. Taliesin: the first card played with Ink in each fight costs 1 less Ink.",
          },
          {
            fr: "Chant de Quetzalcoatl : la première carte à 3 Énergie ou plus de chaque combat coûte 1 Énergie de moins. Rites de Passage : vos alliés ont +6 PV max. Les deux remises s’affichent sur votre héros tant qu’elles n’ont pas servi.",
            en: "Song of Quetzalcoatl: the first card costing 3 Energy or more in each fight costs 1 less Energy. Rites of Passage: your allies have +6 max HP. Both discounts are shown on your hero until they are used.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Griot : il gagnait bien plus souvent que les autres héros. Le Chardon Sanglant donne 3 Armure à la première Attaque du tour, sans bonus par ennemi supplémentaire. Le Masque de Bois donne 5 Armure au lieu de 8, et 7 au lieu de 10 une fois amélioré en version A.",
            en: "Griot: this hero won far more often than the others. Bleeding Thistle grants 3 Block on the first Attack of the turn, with no bonus per extra enemy. Wooden Mask grants 5 Block instead of 8, and 7 instead of 10 with upgrade A.",
          },
          {
            fr: "Scribe : le Glyphe d’Ouverture donne 6 Armure au lieu de 4 quand la première carte du tour est une Attaque.",
            en: "Scribe: Opening Glyph grants 6 Block instead of 4 when the first card of the turn is an Attack.",
          },
          {
            fr: "Bibliothécaire : Chuchotement, qui rend tous les ennemis Faibles, ne coûte plus d’Énergie.",
            en: "Librarian: Whisper, which makes all enemies Weak, no longer costs Energy.",
          },
          {
            fr: "Étude Silencieuse et Sorcière de Givre agissent dès qu’on les joue : la première pioche 1 carte, la seconde applique 1 Faible à tous les ennemis.",
            en: "Silent Study and Frost Witch act as soon as they are played: the first draws 1 card, the second applies 1 Weak to all enemies.",
          },
          {
            fr: "De la D3 à la D5, les ennemis ont un peu plus de PV et de dégâts : les nouvelles cartes et les nouvelles histoires avaient rendu ces difficultés plus faciles.",
            en: "From D3 to D5, enemies have slightly more HP and damage: the new cards and stories had made these difficulties easier.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Recharger la page faisait perdre les bonus de l’option choisie au départ, comme l’Énergie et la pioche du Manuscrit fatal. Ils sont gardés, et une partie en cours les retrouve.",
            en: "Reloading the page removed the bonuses of the option chosen at the start, such as the Energy and draw of the Fateful Manuscript. They are now kept, and a run in progress gets them back.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-29.6",
    date: "2026-12-29",
    rulesVersion: "2026-12-29.6",
    title: {
      fr: "17 nouvelles cartes",
      en: "17 new cards",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Cinq cartes pour jouer avec vos alliés, ouvertes à tous les héros : Ordre écrit, Serment du garde, Compagnon de route, Renfort de papier et Charge commune. Un allié peut agir tout de suite, prendre un coup à votre place ou vous donner de l’Encre. Toutes restent jouables sans allié.",
            en: "Five cards to play with your allies, open to every hero: Written Order, Guard’s Oath, Road Companion, Paper Reinforcement and Common Charge. An ally can act at once, take a blow in your place or give you Ink. All of them can be played without an ally.",
          },
          {
            fr: "Scribe : Débordement change l’Encre en trop en dégâts, Palimpseste offre la prochaine carte encrée, et Le Grand Œuvre coûte moins cher quand votre main est pleine de cartes améliorées.",
            en: "Scribe: Overflow turns excess Ink into damage, Palimpsest makes your next inked card free, and The Great Work gets cheaper when your hand is full of upgraded cards.",
          },
          {
            fr: "Griot : Chœur ferme le Refrain un temps plus tôt, Dernier Couplet double le Poison et le Saignement de tous les ennemis. Bibliothécaire : Archive vivante baisse de prix à chaque tour passé dans les archives.",
            en: "Griot: Choir closes the Refrain one beat earlier, Last Couplet doubles the Poison and Bleed of all enemies. Librarian: Living Archive gets cheaper each turn it spends in the archives.",
          },
          {
            fr: "Fou : Dernière page, Tache, Encre à crédit, Page blanche, Pile ou face et Tout ou rien. Des paris, des dettes, et des cartes qui aiment une réserve d’Encre vide.",
            en: "Fool: Last Page, Stain, Ink on Credit, Blank Page, Heads or Tails and All or Nothing. Bets, debts, and cards that like an empty Ink reserve.",
          },
          {
            fr: "Chacune a son illustration. Cinq de ces cartes sont disponibles tout de suite. Les autres se débloquent en battant des élites et des boss, ou avec l’histoire Épopée de Soundiata : la collection dit comment.",
            en: "Each one has its own illustration. Five of these cards are available right away. The others are unlocked by defeating elites and bosses, or with the story Epic of Sundiata: the collection tells you how.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Sur ordinateur, les longs textes sont beaucoup moins souvent coupés sur les cartes en main. Passer la souris sur une carte montre toujours son texte en entier.",
            en: "On a computer, long texts are cut off far less often on the cards in your hand. Moving the mouse over a card always shows its whole text.",
          },
          {
            fr: "Sur téléphone, le « + » d’une carte améliorée ne recouvre plus la fin de son nom.",
            en: "On a phone, the “+” of an upgraded card no longer covers the end of its name.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-29.5",
    date: "2026-12-29",
    rulesVersion: "2026-12-29.5",
    title: {
      fr: "Des cartes plus chères, et bien plus fortes",
      en: "Costlier cards, and far stronger ones",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "22 cartes coûtent maintenant 2, 3 ou 4 Énergie et frappent, protègent ou affaiblissent en proportion. À 4 Énergie : Écho de Mjolnir, Invocation Ancestrale, Page du Nécronomicon et Trophée : Titan domovoi.",
            en: "22 cards now cost 2, 3 or 4 Energy, and hit, protect or weaken in proportion. At 4 Energy: Mjolnir’s Echo, Ancestral Invocation, Necronomicon Page and Domovoi Titan Trophy.",
          },
          {
            fr: "Deux d’entre elles coûtent moins cher selon le combat. Invocation Ancestrale : 1 de moins par tranche de 8 Poison et Saignement sur l’ennemi le plus atteint. Page du Nécronomicon : 1 de moins par carte archivée ou récupérée ce tour.",
            en: "Two of them get cheaper as the fight goes on. Ancestral Invocation: 1 less for every 8 Poison and Bleed on the most affected enemy. Necronomicon Page: 1 less for each card archived or retrieved this turn.",
          },
          {
            fr: "18 cartes à 2 ou 3 Énergie ont une amélioration qui baisse leur coût de 1. L’autre garde le coût et renforce la carte.",
            en: "18 cards at 2 or 3 Energy have an upgrade that lowers their cost by 1. The other one keeps the cost and makes the card stronger.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Les reliques qui donnent 1 Énergie par tour ont une vraie contrepartie. Os de l’immortel : les ennemis commencent avec 1 Force, l’Hébété disparaît. Cœur de la bête des marais : 1 PV perdu par tour dès le tour 2. Disque solaire : 2 cartes de moins dans votre première main de chaque combat.",
            en: "Relics that give 1 Energy every turn now have a real downside. Deathless Bone: enemies start with 1 Strength, the Dazed is gone. Beast Bog Heart: lose 1 HP each turn from turn 2. Solar Disc: 2 fewer cards in your first hand of each combat.",
          },
          {
            fr: "Encensoir des Tombes devient une relique rare.",
            en: "Tomb Censer is now a rare relic.",
          },
          {
            fr: "Tempête Runique inflige 18 dégâts à tous les ennemis au lieu de 10. Venin du Serpent inflige 12 dégâts et 7 Poison au lieu de 8 et 6.",
            en: "Rune Storm deals 18 damage to all enemies instead of 10. Serpent Venom deals 12 damage and applies 7 Poison instead of 8 and 6.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Sous une carte trop chère, le jeu rappelle combien d’Énergie vous avez par tour, dans les récompenses et chez le marchand. Un choix ne propose jamais deux cartes à 4 Énergie.",
            en: "Under a card you cannot afford, the game reminds you how much Energy you have each turn, in rewards and at the merchant. A choice never offers two cards at 4 Energy.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-29.4",
    date: "2026-12-29",
    rulesVersion: "2026-12-29.4",
    title: {
      fr: "Moins de doublons, des Pouvoirs qui durent",
      en: "Fewer duplicates, Powers that last",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Huit Pouvoirs agissent maintenant jusqu’à la fin du combat, au lieu d’une seule fois : Étude Silencieuse, Sorcière de Givre, Archives Cosmiques, Gardienne des Sagas, Épopée, Codex de Sang, Vers de l’Homme Vert et Codex d’Anansi.",
            en: "Eight Powers now work until the end of the fight instead of once: Silent Study, Frost Witch, Cosmic Archive, Saga Keeper, Epic Saga, Blood Codex, Green Man Verse and Anansi Codex.",
          },
          {
            fr: "Dix Dossiers et Trophées de créatures ont enfin un effet à eux : Prêtre du tombeau, Troll du givre, Satyre, Feu-follet de Morrigan, Gorgone, Scribe cultiste, Draugr, Valkyrie, Hybride ancestral et Loup d’hiver.",
            en: "Ten creature Dossiers and Trophies at last have an effect of their own: Tomb Priest, Frost Troll, Satyr, Morrigan Wisp, Gorgon, Cultist Scribe, Draugr, Valkyrie, Elder Hybrid and Winter Wolf.",
          },
          {
            fr: "29 cartes ne sont plus proposées : une autre faisait la même chose, en mieux. Celles de votre expédition en cours restent jouables.",
            en: "29 cards are no longer offered: another one did the same thing, better. Those in your current expedition can still be played.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Les bonus d’un seul tour s’affichent à côté de votre héros, et une carte dont l’Encre est réduite montre son nouveau prix.",
            en: "Bonuses that last one turn appear next to your hero, and a card whose Ink cost is reduced shows its new price.",
          },
          {
            fr: "Quatre cartes portaient le nom d’un héros qui n’est pas le leur. Elles s’appellent maintenant Frappe du Conteur, Épopée des Savanes, Jugement de l’Ibis et Héritage des conteurs.",
            en: "Four cards carried the name of a hero they do not belong to. They are now called Storyteller’s Strike, Epic of the Savannas, Judgment of the Ibis and Storytellers’ Legacy.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Dans la Bibliothèque, les conditions pour débloquer une carte s’affichaient en anglais.",
            en: "In the Library, the conditions to unlock a card were always shown in English.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-29.3",
    date: "2026-12-29",
    rulesVersion: "2026-12-29.3",
    title: {
      fr: "Deux vraies améliorations pour chaque carte",
      en: "Two real upgrades for every card",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "La règle des cartes de départ vaut maintenant pour toutes les cartes. L’amélioration A augmente leurs chiffres et n’ajoute rien d’autre. L’amélioration B garde environ la moitié de ce gain et ajoute un effet qui lui est propre.",
            en: "The rule of the starter cards now applies to every card. Upgrade A raises their numbers and adds nothing else. Upgrade B keeps about half of that gain and adds an effect of its own.",
          },
          {
            fr: "48 cartes à 2 Énergie ou plus vous laissent un autre choix : une amélioration coûte 1 Énergie de moins sans rien changer d’autre, l’autre garde le coût et renforce nettement la carte.",
            en: "48 cards that cost 2 Energy or more offer another choice: one upgrade costs 1 Energy less and changes nothing else, the other keeps the cost and makes the card much stronger.",
          },
          {
            fr: "Transe Vaudou applique 1 Poison avant de doubler celui de la cible.",
            en: "Vodou Trance applies 1 Poison before doubling the target’s.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "L’histoire « Traité de l’Énergie » donne de l’Encre : elle s’appelle maintenant « Traité de l’Encre ».",
            en: "The story “Treatise of Energy” gives Ink: it is now called “Treatise of Ink”.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-29.2",
    date: "2026-12-29",
    rulesVersion: "2026-12-29.2",
    title: {
      fr: "Une réserve d’Encre par héros, des améliorations plus nettes",
      en: "An Ink reserve for each hero, clearer upgrades",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "La réserve d’Encre dépend du héros : 5 pour le Scribe, 3 pour la Bibliothécaire, le Griot et le Fou, au lieu de 5 pour tous. Les reliques et l’histoire qui l’agrandissent comptent donc davantage.",
            en: "The Ink reserve depends on the hero: 5 for the Scribe, 3 for the Librarian, the Griot and the Fool, instead of 5 for everyone. The relics and the story that enlarge it matter more.",
          },
          {
            fr: "Chhhut, le troisième pouvoir de la Bibliothécaire, coûte 4 Encre au lieu de 6.",
            en: "Shhh, the Librarian’s third power, costs 4 Ink instead of 6.",
          },
          {
            fr: "Calligraphie, le premier pouvoir du Scribe, coûte 2 Encre au lieu de 3.",
            en: "Calligraphy, the Scribe’s first power, costs 2 Ink instead of 3.",
          },
          {
            fr: "Venin, le premier pouvoir du Griot, applique 3 Poison à tous les ennemis au lieu de 4.",
            en: "Venom, the Griot’s first power, applies 3 Poison to all enemies instead of 4.",
          },
          {
            fr: "Cartes de départ : l’amélioration A augmente la carte et n’ajoute rien d’autre. L’amélioration B garde la moitié de ce gain et ajoute un effet qui lui est propre.",
            en: "Starter cards: upgrade A makes the card stronger and adds nothing else. Upgrade B keeps half of that gain and adds an effect of its own.",
          },
          {
            fr: "Améliorations A revues : Saga du sang (3 cartes piochées, 1 Énergie), Rituel Interdit (11 Poison et 7 Saignement, mais toujours Épuisement), Concentration Totale (4 Force, mais toujours Épuisement). Celles d’Index des échos et de Mot maudit n’ajoutent plus de bonus.",
            en: "Upgrades A reworked: Saga of Blood (draw 3 cards, 1 Energy), Forbidden Ritual (11 Poison and 7 Bleed, but still Exhaust), Total Focus (4 Strength, but still Exhaust). Those of Index of Echoes and Curse Word no longer add a bonus.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Avant le départ, la réserve d’Encre de chaque héros est affichée sur sa carte.",
            en: "Before a run, each hero’s Ink reserve is shown on their card.",
          },
          {
            fr: "« Réécrire » précise quand votre réserve est trop petite pour changer la cible d’une attaque.",
            en: "“Rewrite” says when your reserve is too small to change the target of an attack.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-29.1",
    date: "2026-12-29",
    rulesVersion: "2026-12-29.1",
    title: {
      fr: "Des premiers combats plus sérieux en D3",
      en: "Tougher first fights on D3",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "D3 : les ennemis ordinaires du premier étage ont 25 % de PV en plus.",
            en: "D3: ordinary enemies on the first floor have 25% more HP.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-28.5",
    date: "2026-12-28",
    rulesVersion: "2026-12-28.5",
    title: {
      fr: "Un chaudron plus solide, des reliques qui servent",
      en: "A sturdier cauldron, relics that serve you",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Les reliques qui dépendent des Épines, du Poison, du Saignement, de l’Épuisement, de la Concentration ou des affaiblissements ne vous sont plus proposées tant que rien dans votre expédition ne peut les faire marcher.",
            en: "Relics that depend on Thorns, Poison, Bleed, Exhaust, Focus or debuffs are no longer offered while nothing in your expedition can make them work.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Ombre de Dagda : le chaudron arrive avec 8 Armure, ses PV suivent ceux de Dagda, et une carte lui retire au plus la moitié de ses PV max. Il faut donc au moins deux cartes pour le détruire.",
            en: "Dagda’s Shadow: the cauldron arrives with 8 Block, its HP follow Dagda’s, and a card takes at most half of its max HP. You need at least two cards to destroy it.",
          },
          {
            fr: "Au début de la phase 2 de Dagda, le chaudron ne sert plus sa recette aussitôt : vous avez un tour pour le détruire.",
            en: "When Dagda’s phase 2 starts, the cauldron no longer serves its brew at once: you have a turn to destroy it.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Au dernier étage, l’Antichambre affiche ce que le gardien rapporte à la Bibliothèque directement sur son bouton.",
            en: "On the last floor, the Antechamber shows what the guardian yields for the Library right on its button.",
          },
          {
            fr: "La République et la Lentille de l’archiviste précisent leur effet : pas de choix en plus contre les boss pour la première, une carte Pouvoir pour la seconde.",
            en: "The Republic and the Archivist’s Lens spell out their effect: no extra choice from bosses for the former, a Power card for the latter.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Quand un boss vise un allié, les dégâts affichés sur l’allié comptent aussi le bonus de l’attaque, comme le Verdict d’Osiris.",
            en: "When a boss targets an ally, the damage shown on the ally also counts the bonus of the attack, such as Osiris’s Verdict.",
          },
          {
            fr: "La mention « dont +X de bonus » d’une attaque de boss donne les dégâts réels, même en difficulté élevée.",
            en: "The “+X bonus” part of a boss attack gives the real damage, even on high difficulties.",
          },
          {
            fr: "Le même affaiblissement n’est plus annoncé deux fois pour une seule action. S’il vous touche alors que l’attaque vise un allié, l’annonce dit « (vous) ».",
            en: "The same debuff is no longer announced twice for a single action. If it hits you while the attack targets an ally, the announcement says “(you)”.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-28.4",
    date: "2026-12-28",
    rulesVersion: "2026-12-28.4",
    title: {
      fr: "Des annonces complètes, des alliés mieux expliqués",
      en: "Complete announcements, allies better explained",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Quand un boss tombe, les créatures qui l’accompagnent tombent avec lui, et le combat s’arrête aussitôt.",
            en: "When a boss falls, the creatures around it fall with it, and the fight ends at once.",
          },
          {
            fr: "Au dernier étage, le gardien de l’Antichambre rapporte, en plus de ses ressources, autant qu’un boss pour la Bibliothèque. L’Antichambre affiche le total avant votre choix.",
            en: "On the last floor, the guardian of the Antechamber yields as much as a boss for the Library, on top of its own resources. The Antechamber shows the total before you choose.",
          },
          {
            fr: "Le Charme du guérisseur n’est plus proposé quand vous n’avez aucun soin en % : il ne servait alors à rien.",
            en: "Mender’s Charm is no longer offered when you have no healing in %: it did nothing then.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Masque de Bois, amélioration A : 10 Armure et 2 Faible à tous les ennemis, toujours pour 0 énergie. Il ne reprend plus de carte dans la défausse.",
            en: "Wooden Mask, upgrade A: 10 Block and 2 Weak to all enemies, still for 0 Energy. It no longer returns a card from the discard pile.",
          },
          {
            fr: "Difficulté 2, étage 1 : les élites et le boss frappent environ 10 % plus fort, et le boss a environ 6 % de PV en plus. Les étages 2 et 3 ne changent pas.",
            en: "Difficulty 2, floor 1: elites and the boss hit about 10% harder, and the boss has about 6% more HP. Floors 2 and 3 are unchanged.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Une attaque qui frappe deux fois annonce les deux coups, par exemple « DÉG 14 + 10 » contre Tezcatlipoca. Les dégâts ne sont plus jamais repliés derrière « +1 », et les effets annulés passent en dernier.",
            en: "An attack that strikes twice announces both hits, for instance “DMG 14 + 10” against Tezcatlipoca. Damage is never folded behind “+1” any more, and cancelled effects come last.",
          },
          {
            fr: "Les attaques qui dépendent de votre Armure (Hydre, Fenrir) annoncent les dégâts selon l’Armure qui vous restera à ce moment-là, une fois les ennemis plus rapides passés.",
            en: "Attacks that depend on your Block (Hydra, Fenrir) announce their damage from the Block you will have left by then, once faster enemies have acted.",
          },
          {
            fr: "Alliés : un message prévient quand l’un d’eux meurt. Leur fiche précise qu’ils gardent leurs blessures d’un combat à l’autre, et qu’un allié mort est perdu pour l’expédition.",
            en: "Allies: a message warns you when one of them dies. Their sheet says that they keep their wounds from one fight to the next, and that a dead ally is lost for the run.",
          },
          {
            fr: "Bibliothèque : le compteur distingue les histoires à votre portée et celles qui restent. Quand un plafond réduit un bonus, l’histoire l’écrit, et l’écran de fin ne la recommande plus.",
            en: "Library: the counter tells the stories within your reach from those that remain. When a cap reduces a bonus, the story says so, and the end screen no longer recommends it.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Les alliés proposés au départ d’une expédition ont leur nom et leurs caractéristiques en français.",
            en: "Allies offered at the start of a run show their stats in full.",
          },
          {
            fr: "Textes : un même gain écrit deux fois de suite est additionné, le Barde de Fer dit « la moitié », la Concentration est expliquée, et la règle du miroir de Tezcatlipoca précise que la difficulté change ses dégâts.",
            en: "Texts: the same gain written twice in a row is added up, the Iron Bard says “half”, Focus is explained, and the rule of Tezcatlipoca’s mirror says that difficulty changes its damage.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-28.3",
    date: "2026-12-28",
    rulesVersion: "2026-12-28.3",
    title: {
      fr: "Des cartes rares plus variées, un Griot plus clair",
      en: "More varied rare cards, a clearer Griot",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Dès la première partie, le Scribe et le Griot peuvent trouver cinq cartes rares différentes, la Bibliothécaire six, le Fou treize. Il n’y en avait qu’une pour le Scribe.",
            en: "From the very first run, the Scribe and the Griot can find five different rare cards, the Librarian six, the Fool thirteen. The Scribe used to have only one.",
          },
          {
            fr: "Une carte rare déjà proposée ne revient plus dans la même partie, tant qu’il en reste d’autres.",
            en: "A rare card you have already been offered does not come back in the same run, as long as others remain.",
          },
          {
            fr: "Griot : le troisième temps du Refrain donne toujours 1 carte et 1 Énergie, que vous le gagniez avec une carte ou avec un pouvoir. Une carte « Rythme » jouée en premier ne le remet plus à zéro.",
            en: "Griot: the third beat of the Refrain always gives 1 card and 1 Energy, whether you earn it with a card or a power. A “Rhythm” card played first no longer resets it.",
          },
          {
            fr: "Griot : une Attaque « Rythme » vous est proposée dès les premières récompenses.",
            en: "Griot: a “Rhythm” Attack is offered in your very first rewards.",
          },
          {
            fr: "Une attaque ennemie arrêtée en entier par votre Armure n’applique plus aucun de ses effets. La règle est la même pour tous les ennemis, et ces effets sont barrés dans l’annonce.",
            en: "An enemy attack fully stopped by your Block no longer applies any of its effects. The rule is the same for every enemy, and those effects are struck out in the intent.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Les cartes qui donnent de l’Armure par Poison ou par Saignement, comme Papyrus Sacré et Rune de Givre, en donnent au plus 10 ainsi, et 15 avec Encre.",
            en: "Cards that grant Block per Poison or per Bleed, such as Sacred Papyrus and Frost Rune Shield, now grant at most 10 that way, and 15 with Ink.",
          },
          {
            fr: "Écho de Mjolnir inflige 14 dégâts au lieu de 10 et applique 1 Vulnérable à tous les ennemis.",
            en: "Mjolnir’s Echo deals 14 damage instead of 10 and applies 1 Vulnerable to all enemies.",
          },
          {
            fr: "Inscription Maudite inflige 9 dégâts au lieu de 5 et applique 5 Poison au lieu de 3.",
            en: "Cursed Inscription deals 9 damage instead of 5 and applies 5 Poison instead of 3.",
          },
          {
            fr: "Registre du Skalde donne 4 or par ennemi vaincu au lieu de 1, jusqu’à 12 par combat.",
            en: "Skald Ledger gives 4 gold per enemy defeated instead of 1, up to 12 per fight.",
          },
          {
            fr: "En D2, quand trois ou quatre ennemis vous attaquent ensemble dès le premier tour, l’un d’eux se met d’abord en garde et frappe au tour suivant. Le dernier étage s’ouvrait plus durement qu’en D3.",
            en: "In D2, when three or four enemies would all attack on the first turn, one of them guards first and strikes on the next. The last floor used to open harder than in D3.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Les ennemis montrent l’ordre dans lequel ils vont agir.",
            en: "Enemies show the order in which they will act.",
          },
          {
            fr: "Les états d’un boss passent avant ses compteurs, et les effets qui vous visent avant ceux qu’il se donne.",
            en: "A boss’s states come before its counters, and the effects aimed at you before those it gives itself.",
          },
          {
            fr: "Le Refrain du Griot affiche toujours sa récompense, et s’explique quand vous le touchez ou le survolez.",
            en: "The Griot’s Refrain always shows its reward, and explains itself when you tap it or hover over it.",
          },
          {
            fr: "Dans un événement, un choix grisé dit ce qui manque, et un coût en PV réduit pour vous laisser en vie l’indique.",
            en: "In an event, a greyed-out choice says what is missing, and an HP cost lowered to keep you alive says so.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Les dégâts annoncés par les boss qui frappent plus fort selon la situation, comme Fenrir ou Hel, sont maintenant ceux que vous recevez.",
            en: "The damage announced by bosses that hit harder depending on the situation, such as Fenrir or Hel, is now the damage you take.",
          },
          {
            fr: "Quand vous avez un allié, certaines attaques le frappent aussi ou vous blessent davantage. L’annonce le dit maintenant.",
            en: "When you have an ally, some attacks also hit them or hurt you more. The intent now says so.",
          },
          {
            fr: "L’annonce de Faible et de Vulnérable donne le nombre de tours que vous allez vraiment subir.",
            en: "Announced Weak and Vulnerable now give the number of turns you will really suffer.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-28.2",
    date: "2026-12-28",
    title: {
      fr: "Comment obtenir un allié",
      en: "How to get an ally",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Le marchand montre une place d’allié fermée tant que vous n’en avez aucune, et nomme l’histoire qui l’ouvre : l’Épopée de Soundiata, dans les Savanes Africaines.",
            en: "The merchant shows a closed ally slot as long as you have none, and names the story that opens it: the Epic of Sundiata, in the African Savannas.",
          },
          {
            fr: "Dans la Bibliothèque, une histoire bloquée nomme celle qu’il faut restaurer d’abord, sans avoir à l’ouvrir.",
            en: "In the Library, a locked story names the one to restore first, without having to open it.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-28.1",
    date: "2026-12-28",
    rulesVersion: "2026-12-28.1",
    title: {
      fr: "Des annonces fiables, des gardiens plus exigeants",
      en: "Reliable intents, more demanding guardians",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "L’Hydre : la carte qui tranche une tête ne la cautérise plus. Touchez ensuite le corps avec une autre carte, dans le même tour.",
            en: "The Hydra: the card that cuts off a head no longer cauterizes it. Hit the body with another card afterwards, in the same turn.",
          },
          {
            fr: "Osiris : son verdict suit l’écart entre vos dégâts et votre Armure. Un petit écart coûte moins qu’avant, un grand coûte plus.",
            en: "Osiris: his verdict follows the gap between your damage and your Block. A small gap costs less than before, a wide one costs more.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Coup de Pierre à Encre : la version encrée frappe toujours tous les ennemis, mais n’ajoute plus votre Armure à ses dégâts. Améliorée, elle inflige 22 dégâts au lieu de 27.",
            en: "Inkstone Blow: the inked version still hits every enemy, but no longer adds your Block to its damage. Upgraded, it deals 22 damage instead of 27.",
          },
          {
            fr: "Dossier : Guerrière au bouclier. L’amélioration A donne 8 Armure au lieu de 7, et inflige votre Armure une fois au lieu de deux.",
            en: "Shield Maiden Dossier: upgrade A grants 8 Block instead of 7, and deals your Block as damage once instead of twice.",
          },
          {
            fr: "Œil de Maât ne donne plus d’Énergie et n’affaiblit plus tous les ennemis. Votre première carte de chaque tour donne 5 Armure si c’est une Attaque, inflige 5 dégâts à tous les ennemis si c’est une Compétence.",
            en: "Eye of Maat no longer grants Energy nor weakens every enemy. Your first card each turn grants 5 Block if it is an Attack, or deals 5 damage to all enemies if it is a Skill.",
          },
          {
            fr: "Brume pâle et Solvant de marge : 3 tours de Faible ou de Vulnérable. L’effet durait tout le combat sans le dire.",
            en: "Pale Mist and Margin Solvent: 3 turns of Weak or Vulnerable. The effect used to last the whole combat without saying so.",
          },
          {
            fr: "Bandoulière d’alchimiste et Prisme du distillateur ne sont plus proposés après un combat ou dans un événement si vous n’avez pas de potion.",
            en: "Alchemist’s Bandolier and Distiller’s Prism are no longer offered after a fight or in an event when you carry no potion.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Les cartes disent combien de tours durent Faible et Vulnérable quand ce n’est pas leur chiffre : « 3 Vulnérable (2 tours) ».",
            en: "Cards say how many turns Weak and Vulnerable last when it differs from their number: “3 Vulnerable (2 turns)”.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Un ennemi de soutien resté seul, comme l’Apprenti druide, pouvait annoncer une protection puis attaquer. Il joue maintenant ce qu’il annonce.",
            en: "A support enemy left alone, such as the Druid Apprentice, could announce a guard and then attack. It now plays what it announces.",
          },
          {
            fr: "Appliquer Faible ou Vulnérable à un ennemi qui l’a déjà ne raccourcit plus jamais l’effet.",
            en: "Applying Weak or Vulnerable to an enemy that already has it never shortens the effect anymore.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.10",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.10",
    title: {
      fr: "Des étages plus variés, des écrans plus clairs",
      en: "More varied floors, clearer screens",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Vous ne retrouvez plus le même groupe d’ennemis dans deux combats ordinaires de suite, ni le même élite comme gardien d’un étage où il vous attend déjà.",
            en: "You no longer meet the same group of enemies in two ordinary fights in a row, nor an elite as the guardian of a floor where it already awaits you.",
          },
          {
            fr: "Un événement déjà vu ne revient plus dans la même partie, tant qu’il en reste d’autres.",
            en: "An event you have already seen does not come back in the same run, as long as others remain.",
          },
          {
            fr: "En difficultés 4 et 5, vous ne récupérez plus de PV entre les étages. Le choix de la difficulté l’annonce.",
            en: "On difficulties 4 and 5, you no longer recover HP between floors. The difficulty screen says so.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "« Griffe d’ours » jouée avec Encre ne compte plus deux fois son bonus contre une cible Faible : 22 dégâts au lieu de 31, et 29 au lieu de 39 une fois améliorée.",
            en: "“Bear Claw” played with Ink no longer counts its bonus against a Weak target twice: 22 damage instead of 31, and 29 instead of 39 once upgraded.",
          },
          {
            fr: "L’amélioration B d’« Offrande de sang », de « Soif de puissance » et d’« Adrénaline pure » donne 2 Énergie au lieu de 1 quand votre Encre est vide.",
            en: "Upgrade B of “Blood Offering”, “Thirst for Power” and “Pure Adrenaline” gives 2 Energy instead of 1 when your Ink is empty.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Une carte qui copie la dernière carte jouée dit maintenant laquelle.",
            en: "A card that copies the last card played now says which one.",
          },
          {
            fr: "La carte de l’étage indique combien de PV coûte le retrait d’une carte à la halte de repos.",
            en: "The floor map says how much HP it costs to remove a card at a rest site.",
          },
          {
            fr: "Au choix du royaume, chaque royaume nomme ses deux boss possibles.",
            en: "When you choose a realm, each one names its two possible bosses.",
          },
          {
            fr: "Sur ordinateur, l’image d’une carte se réduit pour laisser voir un texte long en entier.",
            en: "On a computer, the picture of a card shrinks to show a long text in full.",
          },
          {
            fr: "À la Bibliothèque, le nombre d’histoires à votre portée compte aussi celles que l’échange de ressources permet d’obtenir.",
            en: "In the Library, the number of stories within your reach also counts those you can get by exchanging resources.",
          },
          {
            fr: "La halte de repos et la forge gardent le même nom sur la carte et dans la salle.",
            en: "The rest site and the forge keep the same name on the map and in the room.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "La « Boussole des présages » n’est plus proposée quand il ne reste plus de récompense de boss à venir, ni la Fontaine d’Encre quand vous avez tous vos PV.",
            en: "The “Omen's Compass” is no longer offered when no boss reward remains, nor the Ink Fountain when you have all your HP.",
          },
          {
            fr: "Dans le Bestiaire, la règle d’un boss n’est plus écrite deux fois.",
            en: "In the Bestiary, a boss’s rule is no longer written twice.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.9",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.9",
    title: {
      fr: "Reprendre son souffle, comprendre les boss",
      en: "Catch your breath, understand the bosses",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Entre deux étages, vous récupérez 30 % des PV qui vous manquent. L’écran du choix de royaume dit combien.",
            en: "Between two floors, you get back 30% of your missing HP. The realm screen says how much.",
          },
          {
            fr: "Aux étages 2 et 3, une route passe toujours par une halte de repos en salle 3.",
            en: "On floors 2 and 3, one route always goes through a rest in room 3.",
          },
          {
            fr: "À la Bibliothèque, vous pouvez compléter une ressource manquante avec celles d’autres royaumes, à deux pour une.",
            en: "In the Library, you can make up for a missing resource with those of other realms, two for one.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "En difficulté 2, les ennemis ordinaires et les boss sont un peu plus forts, pour que cette difficulté reste une marche au-dessus de la 1.",
            en: "On difficulty 2, ordinary enemies and bosses are a little stronger, so that it stays a step above difficulty 1.",
          },
          {
            fr: "En difficulté 0, les ennemis des étages 2 et 3 frappent un peu plus fort, pour garder ces étages tendus malgré le repos.",
            en: "On difficulty 0, the enemies of floors 2 and 3 hit a little harder, to keep these floors tense despite the rest.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Face à un boss que vous n’avez jamais battu, ses règles s’ouvrent toutes seules au premier tour. Après une défaite, l’écran de fin les rappelle, et le Bestiaire les garde.",
            en: "Against a boss you have never beaten, its rules open by themselves on the first turn. After a defeat, the end screen recalls them, and the Bestiary keeps them.",
          },
          {
            fr: "L’écran de fin indique la prochaine histoire à votre portée et ce qu’il vous manque pour elle.",
            en: "The end screen names the next story within your reach and what you still need for it.",
          },
          {
            fr: "Sur ordinateur, les états s’écrivent en toutes lettres, vos reliques se lisent en un seul bouton, et une main chargée laisse voir le nom et le coût de chaque carte.",
            en: "On a computer, statuses are written in full, your relics are read from a single button, and a crowded hand keeps the name and cost of every card in sight.",
          },
          {
            fr: "Un seul nom par chose : le marchand s’appelle « Marchand » partout, et votre héros porte son nom en combat.",
            en: "One name per thing: the merchant is called “Merchant” everywhere, and your hero goes by their name in combat.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Le Bestiaire révèle une créature dès la première rencontre, même si vous perdez le combat.",
            en: "The Bestiary reveals a creature from the first meeting, even if you lose the fight.",
          },
          {
            fr: "L’écran de défaite ne reproche plus d’avoir combattu un élite quand vous n’en avez croisé aucun.",
            en: "The defeat screen no longer blames an elite fight when you did not have one.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.8",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.8",
    title: {
      fr: "De vrais choix de route, un premier étage qui résiste",
      en: "Real choices of route, a first floor that fights back",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Chaque route d’un étage passe désormais par au moins trois salles à choisir.",
            en: "Every route through a floor now goes through three rooms to choose or more.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "L’Esprit de plume a plus de PV et son attaque principale frappe plus fort : au premier combat, trois Frappes ne suffisent plus à le vaincre en un tour.",
            en: "The Quill Sprite has more HP and its main attack hits harder: in the first fight, three Strikes no longer beat it in one turn.",
          },
          {
            fr: "En difficulté 0, les élites, le gardien et le boss du premier étage ont plus de PV et frappent plus fort. Les deux premières salles guidées ne changent pas.",
            en: "On difficulty 0, the elites, the guardian and the boss of the first floor have more HP and hit harder. The first two guided rooms do not change.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Réécrire vous prévient quand l’action annoncée va être remplacée à la fin du tour, avec les dégâts qui vous attendent et le moyen de l’éviter. Grisé, le bouton dit pourquoi.",
            en: "Rewrite warns you when the announced action is about to be replaced at the end of the turn, with the damage coming and how to avoid it. Greyed out, the button says why.",
          },
          {
            fr: "Sur ordinateur, les cartes en main s’étalent sur toute la place disponible, et les intentions et états des ennemis s’écrivent en plus grand.",
            en: "On a computer, the cards in your hand spread over all the room there is, and the intents and statuses of enemies are written larger.",
          },
          {
            fr: "Le choix du royaume montre chaque royaume en image, avec un bouton bien visible pour y entrer.",
            en: "The choice of realm shows a picture of each realm, with a clear button to enter it.",
          },
          {
            fr: "Les cartes de récompense gardent leur illustration dans une petite fenêtre d’ordinateur.",
            en: "Reward cards keep their picture in a small computer window.",
          },
          {
            fr: "L’écran de victoire montre le dernier royaume traversé.",
            en: "The victory screen shows the last realm you crossed.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.7",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.7",
    title: {
      fr: "Des premiers combats où il faut choisir",
      en: "First fights that make you choose",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "En D0, et un peu en D1, les ennemis ordinaires des étages 1 et 2 frappent plus fort : une seule Défense ne suffit plus toujours.",
            en: "On D0, and a little on D1, ordinary enemies of floors 1 and 2 hit harder: a single Defend is no longer always enough.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.6",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.6",
    title: {
      fr: "De vrais choix jusqu’au boss",
      en: "Real choices all the way to the boss",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Sur la carte, chaque chemin garde au moins un choix de salle après la troisième.",
            en: "On the map, every path keeps at least one choice of room after the third one.",
          },
          {
            fr: "Le bonus « dégâts doublés » attend maintenant une carte qui inflige des dégâts : jouer une Défense ne le gaspille plus.",
            en: "The “doubled damage” bonus now waits for a card that deals damage: playing a Defend no longer wastes it.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "En D0, les élites, les gardiens et les boss ont plus de PV et frappent plus fort, surtout aux étages 2 et 3. Les ennemis ordinaires de l’étage 2 sont aussi un peu plus forts.",
            en: "On D0, elites, guardians and bosses have more HP and hit harder, mostly on floors 2 and 3. The ordinary enemies of floor 2 are a little stronger too.",
          },
          {
            fr: "La toute première expédition n’est plus adoucie : après deux salles d’apprentissage, ses ennemis ont la force normale de la D0.",
            en: "The very first expedition is no longer softened: after two learning rooms, its enemies have the normal strength of D0.",
          },
          {
            fr: "Sur son premier étage, vous ne rencontrez plus deux fois la même élite.",
            en: "On its first floor, you no longer meet the same elite twice.",
          },
          {
            fr: "« Charge berserker » améliorée et jouée avec de l’Encre inflige un peu moins de dégâts et donne 2 Force au lieu de 3. Sa branche B est plus forte.",
            en: "Berserker Charge, upgraded and played with Ink, deals a little less damage and gives 2 Strength instead of 3. Its branch B is stronger.",
          },
          {
            fr: "L’Archonte d’encre a un peu plus de PV.",
            en: "The Ink Archon has a little more HP.",
          },
          {
            fr: "Les ennemis qui annoncent bloquer votre Encre le font vraiment : pendant un tour, ni pouvoirs d’Encre ni Réécrire.",
            en: "Enemies that announce they lock your Ink now really do: for a turn, no Ink powers and no Rewrite.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Sur ordinateur, Réécrire se trouve à côté de vos pouvoirs d’Encre, avec son coût. La fenêtre se ferme dès que votre choix est fait.",
            en: "On a computer, Rewrite sits next to your Ink powers, with its cost. The window closes as soon as you have chosen.",
          },
          {
            fr: "Un badge « DÉGÂTS ×2 » rappelle que votre prochain coup est doublé.",
            en: "A “DAMAGE ×2” badge reminds you that your next hit is doubled.",
          },
          {
            fr: "Une attaque renforcée par votre Armure s’affiche en une seule étiquette, avec le total.",
            en: "An attack strengthened by your Block now shows as a single label, with the total.",
          },
          {
            fr: "Fin d’expédition : la durée, la difficulté, les PV et les combats gagnés s’affichent, et vous pouvez repartir aussitôt.",
            en: "End of an expedition: duration, difficulty, HP and fights won are shown, and you can set off again at once.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Soundiata : un vers interrompu le reste quand sa deuxième phase commence, et le combat affiche « interrompu ».",
            en: "Soundiata: an interrupted verse stays interrupted when his second phase begins, and the fight says “interrupted”.",
          },
          {
            fr: "Un ennemi vaincu n’annonce plus d’action.",
            en: "A defeated enemy no longer announces an action.",
          },
          {
            fr: "L’écran de récompense affiche la salle que vous venez de finir, et non la suivante.",
            en: "The reward screen shows the room you have just finished, not the next one.",
          },
          {
            fr: "À la forge, l’aperçu d’une carte ne cache plus ses voisines dès le survol.",
            en: "At the forge, the preview of a card no longer covers its neighbours as soon as you hover it.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.5",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.5",
    title: {
      fr: "Une difficulté qui monte d’étage en étage",
      en: "A challenge that grows floor by floor",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "En D1 et D2, les élites et les gardiens des étages 2 et 3 frappent plus fort. En D2, ils ont aussi un peu plus de PV.",
            en: "On D1 and D2, elites and guardians on floors 2 and 3 hit harder. On D2, they also have a little more HP.",
          },
          {
            fr: "En D2, les boss des étages 2 et 3 frappent un peu plus fort, et celui de l’étage 3 a un peu plus de PV.",
            en: "On D2, the bosses of floors 2 and 3 hit a little harder, and the one on floor 3 has a little more HP.",
          },
          {
            fr: "En échange, les élites, le gardien et le boss de l’étage 1 frappent un peu moins fort en D1 et D2. En D1, ce boss a aussi un peu moins de PV.",
            en: "In return, the elites, guardian and boss of floor 1 hit a little less hard on D1 and D2. On D1, that boss also has a little less HP.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.4",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.4",
    title: {
      fr: "Des premiers combats plus disputés",
      en: "Tougher first fights",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "En D0, D1 et D2, les ennemis ordinaires du premier étage ont plus de PV et frappent plus fort.",
            en: "On D0, D1 and D2, ordinary enemies on the first floor have more HP and hit harder.",
          },
          {
            fr: "Le premier étage de la partie guidée ne change pas.",
            en: "The first floor of the guided run does not change.",
          },
          {
            fr: "En D0, les ennemis ne frappent plus 20 % plus fort après votre première victoire.",
            en: "On D0, enemies no longer hit 20% harder after your first win.",
          },
          {
            fr: "Pour un défi plus relevé, cette victoire ouvre toujours la D1.",
            en: "For a tougher challenge, that win still opens D1.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "En combat, sur ordinateur, la carte survolée ou choisie s’agrandit : tout son texte se lit sans défiler.",
            en: "In a fight, on a computer, the card you point at or choose gets bigger: its whole text can be read without scrolling.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.3",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.3",
    title: {
      fr: "De vrais choix sur la carte, des boss qui résistent",
      en: "Real choices on the map, bosses that hold out",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Dans les nouveaux étages, chaque embranchement propose au moins deux sortes de salles.",
            en: "On new floors, every fork offers at least two kinds of rooms.",
          },
          {
            fr: "Un boss propose toujours deux cartes, même quand vous n’avez débloqué qu’une carte rare.",
            en: "A boss always offers two cards, even when you have unlocked a single rare card.",
          },
          {
            fr: "Vous pouvez passer la récompense d’une élite ou d’un gardien.",
            en: "You can skip the reward of an elite or a guardian.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Les boss des étages 2 et 3 ont plus de PV, surtout en D0, et frappent un peu moins fort.",
            en: "Bosses on floors 2 and 3 have more HP, especially on D0, and hit a little less hard.",
          },
          {
            fr: "Aux premières difficultés, les ennemis ordinaires ont plus de PV. En D0, les élites aussi.",
            en: "On the first difficulties, ordinary enemies have more HP. On D0, so do elites.",
          },
          {
            fr: "Le gardien particulièrement fort de l’antichambre a moins de PV. Sa relique n’est plus jamais commune.",
            en: "The antechamber’s unusually strong guardian has less HP. Its relic is never a common one any more.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "La carte annonce tout l’or d’un combat, et ce que donne vraiment un boss : une carte rare et une relique au choix.",
            en: "The map shows all the gold a fight pays, and what a boss really gives: a rare card and a relic of your choice.",
          },
          {
            fr: "Chez le marchand, une purge se paie au moment où vous choisissez la carte. Avant, vous pouvez annuler.",
            en: "At the merchant, a purge is paid when you pick the card. Until then, you can cancel.",
          },
          {
            fr: "Une carte qui touche tous les ennemis se joue aussi en choisissant l’un d’eux.",
            en: "A card that hits every enemy can also be played by choosing one of them.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Une carte choisie avec l’Encre la garde quand vous la choisissez de nouveau pour la jouer.",
            en: "A card chosen with Ink keeps it when you choose it again to play it.",
          },
          {
            fr: "Sur ordinateur, le bouton « + Encre » ne se cache plus quand la souris passe sur une carte.",
            en: "On a computer, the “+ Ink” button no longer hides when the mouse is over a card.",
          },
          {
            fr: "Le reflet de Tezcatlipoca annonce les dégâts qu’il inflige vraiment.",
            en: "Tezcatlipoca’s reflection announces the damage it really deals.",
          },
          {
            fr: "Le bouton Menu ne sort plus de l’écran dans une fenêtre étroite.",
            en: "The Menu button no longer leaves the screen in a narrow window.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.2",
    date: "2026-12-27",
    title: {
      fr: "Un premier combat plus clair, des améliorations faciles à comparer",
      en: "A clearer first fight, upgrades that are easy to compare",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Le guide du premier combat tient en cinq gestes : attaquer, vous protéger, utiliser un pouvoir, jouer une carte avec l’Encre, finir le tour. Chaque geste dit quoi faire, puis à quoi cela sert.",
            en: "The first fight’s guide takes five moves: attack, protect yourself, use a power, play a card with Ink, end your turn. Each one says what to do, then what it is for.",
          },
          {
            fr: "Pour améliorer une carte, vous voyez les deux améliorations ensemble, avec ce que chacune change : « Inflige 8 → 12 dégâts ».",
            en: "When you upgrade a card, you see both upgrades together, with what each one changes: “Deal 8 → 12 damage”.",
          },
          {
            fr: "« Réécrire » est expliqué dès que son bouton apparaît, même sans assez d’Encre. Votre premier objet l’est aussi.",
            en: "“Rewrite” is explained as soon as its button appears, even without enough Ink. So is your first item.",
          },
          {
            fr: "L’écran de récompense nomme l’objet trouvé pendant le combat.",
            en: "The reward screen names the item found during the fight.",
          },
          {
            fr: "Les consignes disent « Cliquez » avec une souris et « Touchez » avec un doigt.",
            en: "Instructions say “Click” with a mouse and “Tap” with a finger.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "« Élixir d’élan » annonçait 2 Énergie mais en donne 1 : le texte est corrigé.",
            en: "“Momentum Elixir” announced 2 Energy but gives 1: its text is corrected.",
          },
          {
            fr: "L’explication prévue pour la première récompense s’affiche enfin.",
            en: "The explanation planned for the first reward now appears.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-27.1",
    date: "2026-12-27",
    rulesVersion: "2026-12-27.1",
    title: {
      fr: "Des étages deux fois plus courts",
      en: "Floors half as long",
    },
    summary: {
      fr: "Un étage compte maintenant 8 salles au lieu de 16. Une expédition déjà commencée garde ses 16 salles par étage jusqu’au bout.",
      en: "A floor now has 8 rooms instead of 16. An expedition already under way keeps its 16 rooms per floor until the end.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Chaque chemin passe par un marchand. Avant l’antichambre, il existe toujours un chemin sans élite.",
            en: "Every path goes through a merchant. Before the antechamber, there is always a path without an elite.",
          },
          {
            fr: "Une fois sur deux, le gardien de l’antichambre est particulièrement fort. Il garde alors une relique ; sinon, une carte rare.",
            en: "Half the time, the antechamber’s guardian is unusually strong. It then holds a relic; otherwise, a rare card.",
          },
          {
            fr: "Le menu permet de sauvegarder et de quitter. Après chaque boss, vous pouvez aussi vous arrêter là et reprendre plus tard.",
            en: "The menu lets you save and quit. After each boss, you can also stop there and come back later.",
          },
          {
            fr: "Un boss vous propose une carte rare, puis un bonus au choix. Prendre l’un ne fait plus perdre l’autre.",
            en: "A boss offers you a rare card, then a bonus of your choice. Taking one no longer costs you the other.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Les ennemis se renforcent moins d’un étage à l’autre. Les boss ont moins de PV et frappent moins fort.",
            en: "Enemies grow less from floor to floor. Bosses have less HP and hit less hard.",
          },
          {
            fr: "Gardien de chapitre, Ombre de Cernunnos et Colère de Quetzalcoatl : la limite de dégâts par coup passe de 8 à 14, et de 6 à 12 dans la phase 2 du Gardien.",
            en: "Chapter Guardian, Cernunnos’s Shade and Quetzalcoatl’s Wrath: the damage cap per hit goes from 8 to 14, and from 6 to 12 in the Guardian’s phase 2.",
          },
          {
            fr: "Un marchand ne vend plus qu’une relique par visite. « Le Caveau des Civilisations » en propose trois, au lieu de toutes.",
            en: "A merchant now sells only one relic per visit. “The Vault of Civilizations” offers three, instead of all of them.",
          },
          {
            fr: "Les boss donnent environ deux fois moins de ressources pour la Bibliothèque.",
            en: "Bosses give about half as many Library resources.",
          },
          {
            fr: "« Pierre d’encre résonante » ne double plus la Force, la pioche ni l’Encre gagnée.",
            en: "“Echoing Inkstone” no longer doubles Strength, draw or Ink gained.",
          },
          {
            fr: "« Garde olympienne », améliorée et encrée, donne 2 Force au lieu de 4.",
            en: "“Olympian Guard”, upgraded and inked, gives 2 Strength instead of 4.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Le classement par temps de victoire sépare les étages de 8 et de 16 salles.",
            en: "The victory time leaderboard keeps 8-room and 16-room floors apart.",
          },
          {
            fr: "La préparation s’ouvre en mode Normal et nomme le choix qui manque à côté du bouton de départ.",
            en: "Setup opens in Normal mode and names the missing choice beside the start button.",
          },
          {
            fr: "Prendre une relique ou un allié demande maintenant une confirmation, comme pour une carte.",
            en: "Taking a relic or an ally now asks for a confirmation, as it does for a card.",
          },
          {
            fr: "Sur téléphone, « Réécrire » ne cache plus les ennemis, et tous les compteurs d’un boss restent visibles.",
            en: "On phones, “Rewrite” no longer covers the enemies, and all of a boss’s counters stay visible.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Quitter pendant le tour des ennemis ne bloque plus le combat, et reprendre une expédition ne ramène plus à un état plus ancien.",
            en: "Leaving during the enemies’ turn no longer locks the fight, and resuming an expedition no longer brings back an older state.",
          },
          {
            fr: "Recharger la page ne change plus l’événement d’une salle.",
            en: "Reloading the page no longer changes a room’s event.",
          },
          {
            fr: "« Offrande de sang », « Marché de Baba Yaga » et « Codex de Sang » coûtent exactement les PV écrits sur la carte.",
            en: "“Blood Offering”, “Baba Yaga’s Deal” and “Blood Codex” cost exactly the HP written on the card.",
          },
          {
            fr: "Le royaume que vous venez de terminer n’est plus proposé pour l’étage suivant.",
            en: "The realm you just cleared is no longer offered for the next floor.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-25.4",
    date: "2026-12-25",
    title: {
      fr: "Calculez vous-même, si vous préférez",
      en: "Do the math yourself, if you prefer",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Pendant une expédition, le menu permet de masquer les PV perdus prévus. Les intentions des ennemis et votre Armure restent affichées.",
            en: "During an expedition, the menu lets you hide the HP you are about to lose. Enemy intents and your Block stay visible.",
          },
          {
            fr: "Dans ce menu, la vitesse des combats et la langue choisies sont de nouveau lisibles.",
            en: "In this menu, the selected combat speed and language are readable again.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-25.3",
    date: "2026-12-25",
    rulesVersion: "2026-12-25.3",
    title: {
      fr: "Une D0 pour apprendre, des Pouvoirs qui durent",
      en: "A D0 to learn, Powers that last",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Pendant la première expédition guidée, vous pouvez réécrire les attaques des ennemis à partir de l’étage 2.",
            en: "During the guided first expedition, you can rewrite enemy attacks from floor 2.",
          },
          {
            fr: "Vous n’affrontez plus le même boss à la fin de deux étages de suite.",
            en: "You no longer face the same boss at the end of two floors in a row.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "La difficulté 0 reste douce jusqu’à votre première victoire à ce niveau. Les ennemis deviennent ensuite plus solides et frappent plus fort.",
            en: "Difficulty 0 stays gentle until your first win at that level. Enemies then get sturdier and hit harder.",
          },
          {
            fr: "« Rage des âges » agit maintenant tout le combat : une fois par tour, dépenser de l’Encre vous donne 1 Force.",
            en: "“Rage of Ages” now lasts the whole fight: once per turn, spending Ink gives you 1 Strength.",
          },
          {
            fr: "« Labyrinthe » donne 2 Concentration, et vous gardez jusqu’à 8 Armure d’un tour à l’autre.",
            en: "“Labyrinth” gives 2 Focus, and you keep up to 8 Block from one turn to the next.",
          },
          {
            fr: "« Vœu d’éclipse » donne 1 Force, et chaque carte épuisée inflige 4 dégâts à tous les ennemis.",
            en: "“Eclipse Vow” gives 1 Strength, and each exhausted card deals 4 damage to all enemies.",
          },
          {
            fr: "« Bosquet ancien » donne 3 Armure et 1 Épine au début de chaque tour.",
            en: "“Ancient Grove” gives 3 Block and 1 Thorns at the start of each turn.",
          },
          {
            fr: "« Présage astral » donne 1 Concentration ; quand vous piochez un Statut ou une Malédiction, vous piochez une autre carte.",
            en: "“Starborn Omen” gives 1 Focus; when you draw a Status or a Curse, you draw another card.",
          },
          {
            fr: "« Héritage du griot » vous fait piocher 1 carte et gagner 1 Encre à la troisième carte jouée de chaque tour.",
            en: "“Griot Legacy” draws 1 card and gives 1 Ink on the third card you play each turn.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Le bouton « Encre » des cartes ressort mieux quand vous pouvez l’utiliser. Il brille tant que le pouvoir du Scribe est disponible.",
            en: "The “Ink” button on cards stands out when you can use it. It glows while the Scribe’s power is available.",
          },
          {
            fr: "Sur ordinateur, votre héros affiche en toutes lettres les PV que vous allez perdre et l’Armure que vous gagnerez en fin de tour.",
            en: "On computers, your hero now spells out the HP you are about to lose and the Block you will gain at the end of the turn.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-25.2",
    date: "2026-12-25",
    rulesVersion: "2026-12-25.2",
    title: {
      fr: "Une vraie montée en difficulté",
      en: "A real climb in difficulty",
    },
    summary: {
      fr: "Les premiers niveaux se ressemblaient trop. Chacun est maintenant nettement plus dur que le précédent.",
      en: "The first levels felt too much alike. Each one is now clearly harder than the one before.",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Les ennemis frappent plus fort et ont plus de PV à tous les niveaux de difficulté.",
            en: "Enemies hit harder and have more HP on every difficulty level.",
          },
          {
            fr: "Le dernier niveau, « Mythique », devient un vrai défi : préparez-vous à y perdre souvent.",
            en: "The last level, “Mythic”, is now a real challenge: expect to lose there often.",
          },
          {
            fr: "La première expédition guidée ne change pas.",
            en: "The guided first expedition is unchanged.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Après la connexion, le jeu s’ouvre directement au lieu de rester sur la page de connexion.",
            en: "After signing in, the game now opens instead of staying on the sign-in page.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-25.1",
    date: "2026-12-25",
    rulesVersion: "2026-12-25.1",
    title: {
      fr: "Les liens du Gardien de chapitre",
      en: "The Chapter Guardian’s bindings",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "« Samovar de fer » : l’Armure gagnée grâce au Poison des ennemis est limitée à 10.",
            en: "“Iron Samovar”: the Block gained from enemy Poison is capped at 10.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Gardien de chapitre : toute l’Encre dépensée compte pour briser son lien, y compris celle des pouvoirs et de la réécriture. L’Armure du Sceau et des reliques déclenchées par vos cartes compte aussi.",
            en: "Chapter Guardian: all the Ink you spend now counts toward breaking his binding, powers and rewriting included. Block from the Seal and from relics triggered by your cards counts too.",
          },
          {
            fr: "Les cartes et les attaques qui gèlent votre main ne choisissent plus une malédiction ou une carte déjà injouable.",
            en: "Cards and attacks that freeze your hand no longer pick a Curse or a card you could not play anyway.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "L’état des trois liens du Gardien reste visible pendant le combat, sur téléphone aussi. Un lien brisé est coché au lieu de disparaître.",
            en: "The state of the Guardian’s three bindings stays visible during the fight, on phones too. A broken binding is ticked instead of vanishing.",
          },
          {
            fr: "Sur ordinateur, le bandeau du boss ne cache plus le bouton « Réécrire ».",
            en: "On a computer, the boss banner no longer hides the “Rewrite” button.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-24.4",
    date: "2026-12-24",
    rulesVersion: "2026-12-24.3",
    title: {
      fr: "Un pouvoir passif pour chaque héros",
      en: "A passive power for every hero",
    },
    summary: {
      fr: "La Bibliothécaire et le Fou rejoignent le Scribe et le Griot. Ces pouvoirs s’activent dès votre prochain combat.",
      en: "The Librarian and the Fool join the Scribe and the Griot. These powers start with your next fight.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Bibliothécaire, « Dépôt légal » : une fois par combat, la première carte que vous archivez vous donne 6 Armure.",
            en: "Librarian, “Legal Deposit”: once per fight, the first card you archive grants you 6 Block.",
          },
          {
            fr: "Fou, « Ardoise effacée » : une fois par combat, votre première dette d’Énergie est effacée. Double Mise compte aussi.",
            en: "Fool, “Clean Slate”: once per fight, your first Energy debt is erased. Double Down counts too.",
          },
          {
            fr: "« Marque-Page », carte de départ de la Bibliothécaire, archive maintenant une carte en plus d’en piocher une.",
            en: "“Page Marker”, a starting card of the Librarian, now also archives a card besides drawing one.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Leur icône apparaît près des reliques, et une ligne vous prévient quand le pouvoir peut servir.",
            en: "Their icon appears next to the relics, and a line tells you when the power can be used.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-24.3",
    date: "2026-12-24",
    rulesVersion: "2026-12-24.2",
    title: {
      fr: "Poison, Saignement et cartes revues",
      en: "Poison, Bleed and reworked cards",
    },
    summary: {
      fr: "Les cartes changent dès les prochains combats, même dans une expédition en cours.",
      en: "Cards change from your next fights on, even in an expedition already under way.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "« Écho venimeux » revient pour tous les héros. Elle double le Poison de la cible, puis s’épuise.",
            en: "“Venom Echo” is back for every hero. It doubles the target’s Poison, then exhausts.",
          },
          {
            fr: "« Samovar de fer » donne en plus 1 Armure par Poison sur les ennemis.",
            en: "“Iron Samovar” also gives 1 Block per Poison on enemies.",
          },
          {
            fr: "« Estoc d’obsidienne » inflige 6 dégâts, et 6 de plus si la cible a déjà du Saignement.",
            en: "“Obsidian Jab” deals 6 damage, and 6 more if the target already has Bleed.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Les élites et la boutique proposent plus souvent des cartes rares : environ 1 carte sur 10. Les combats normaux donnent davantage de communes.",
            en: "Elites and shops offer rare cards more often: about 1 card in 10. Normal fights give more commons.",
          },
          {
            fr: "Les reliques rares sortent plus souvent : environ 1 relique sur 6.",
            en: "Rare relics show up more often: about 1 relic in 6.",
          },
          {
            fr: "Quatre cartes sont renforcées : Protection canopique, Tambour ancestral, Défi du héros et Griffe de givre.",
            en: "Four cards are stronger: Canopic Ward, Ancestral Drum, Hero’s Challenge and Frost Nail.",
          },
          {
            fr: "Un bonus « si vous avez une autre carte améliorée en main » demande bien une autre carte : la carte jouée ne compte plus pour elle-même.",
            en: "A bonus “if you hold another upgraded card” now needs another card: the card you play no longer counts for itself.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-24.2",
    date: "2026-12-24",
    title: {
      fr: "Des combats plus lisibles",
      en: "Clearer fights",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Sur un écran d’ordinateur peu haut, le texte des cartes en main n’est plus coupé.",
            en: "On a short computer screen, the text of the cards in hand is no longer cut off.",
          },
          {
            fr: "Contre un boss, la barre « Objectif et progression » ne cache plus les ennemis.",
            en: "Against a boss, the “Goal and progress” bar no longer hides the enemies.",
          },
          {
            fr: "Les dégâts qu’une carte va infliger s’affichent sur l’image de l’ennemi.",
            en: "The damage a card will deal appears on the enemy’s picture.",
          },
          {
            fr: "Quand un bonus est déjà compté dans l’attaque annoncée d’un ennemi, il est écrit « dont +6 ».",
            en: "When a bonus is already counted in an enemy’s announced attack, it reads “incl. +6”.",
          },
          {
            fr: "Quand vous êtes Pétrifié, les cartes d’Armure affichent (0) : elles n’en donnent plus.",
            en: "While you are Stonebound, Block cards show (0): they no longer give any.",
          },
          {
            fr: "Sur téléphone, l’aide à la réécriture laisse voir le nom des ennemis.",
            en: "On a phone, the rewriting help leaves enemy names visible.",
          },
          {
            fr: "La page des règles explique l’Armure, le Saignement et les Épines.",
            en: "The rules page explains Block, Bleed and Thorns.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Une fin de partie sans réseau est renvoyée toute seule dès que la connexion revient.",
            en: "If the network drops at the end of a run, the result is sent again once the connection is back.",
          },
          {
            fr: "Des bordures et des fonds de couleur qui manquaient sont de retour, et des mots anglais ont été traduits.",
            en: "Missing borders and background colors are back, and leftover English words in the French version are translated.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-24.1",
    date: "2026-12-24",
    rulesVersion: "2026-12-24.1",
    title: {
      fr: "Réécrivez l’attaque de vos ennemis",
      en: "Rewrite your enemies’ attacks",
    },
    summary: {
      fr: "Une expédition déjà commencée continue sans la réécriture. Elle arrive avec la prochaine.",
      en: "An expedition already under way goes on without rewriting. It comes with the next one.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Nouveau : en combat, le bouton « Réécrire » montre l’attaque de chaque ennemi écrite en toutes lettres. Une fois par combat, votre Encre peut y changer un mot.",
            en: "New: in combat, the “Rewrite” button shows each enemy’s attack spelled out. Once per fight, your Ink can change one word of it.",
          },
          {
            fr: "Le nombre (3 Encre) : l’attaque perd la moitié de sa force. Le verbe (3 Encre) : l’ennemi trébuche, il frappe Faible et devient Vulnérable ce tour et le suivant. La cible (4 Encre) : il frappe un autre ennemi, sauf si c’est un boss.",
            en: "The number (3 Ink): the attack loses half its strength. The verb (3 Ink): the enemy stumbles, strikes while Weak and becomes Vulnerable this turn and the next. The target (4 Ink): it strikes another enemy, unless it is a boss.",
          },
          {
            fr: "Deux nouvelles reliques : Marge blanche (deux attaques réécrites par combat) et Buvard du correcteur (8 Armure à chaque réécriture).",
            en: "Two new relics: Blank Margin (two rewritten attacks per fight) and Corrector’s Blotter (8 Block for each rewriting).",
          },
          {
            fr: "Bien plus de choix dès le premier jour : 42 à 51 cartes par héros et une vingtaine de cartes neutres peuvent apparaître, ainsi que près de 80 reliques. Plus besoin d’entrer dans un univers pour débloquer ses premières cartes, et ses élites donnent les suivantes plus vite.",
            en: "Far more choice from day one: 42 to 51 cards per hero and about twenty neutral cards can appear, along with nearly 80 relics. You no longer need to enter a universe to unlock its first cards, and its elites give the next ones sooner.",
          },
          {
            fr: "Manuel de révision : l’amélioration gratuite du départ vous laisse choisir entre A et B.",
            en: "Revision Manual: the free upgrade at the start lets you choose between A and B.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "À partir de la difficulté 2, les ennemis infligent 8 % de dégâts en plus et ont 4 % de PV en plus, pour compenser la réécriture.",
            en: "From difficulty 2, enemies deal 8% more damage and have 4% more HP, to make up for rewriting.",
          },
          {
            fr: "Les copies de cartes ne sont plus améliorées, et une carte qui en reprend une dans la défausse ne peut plus reprendre une carte du même genre. Plusieurs combinaisons se jouaient sans fin.",
            en: "Copies of cards are no longer upgraded, and a card that takes one back from the discard can no longer take a card of the same kind. Several combinations never ended.",
          },
          {
            fr: "Le bonus « si une carte améliorée est en main » s’ajoute au coup. Il comptait comme un second coup, et votre Force y était ajoutée deux fois.",
            en: "The bonus “if an upgraded card is in hand” is added to the hit. It used to count as a second hit, adding your Strength twice.",
          },
          {
            fr: "Un Saignement dure 4 tours quand sa carte ou sa relique ne dit rien, et un nouveau Saignement ne raccourcit plus l’ancien. Le Poison de trois créatures baisse de 1 par tour au lieu de disparaître.",
            en: "Bleed lasts 4 turns when its card or relic says nothing, and a new Bleed no longer shortens the old one. The Poison of three creatures drops by 1 each turn instead of vanishing.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "En combat, une carte affiche entre parenthèses son vrai chiffre, avec votre Force et vos autres effets : « Inflige 9 (13) dégâts ».",
            en: "In combat, a card shows its real number in brackets, with your Strength and other effects: “Deal 9 (13) damage”.",
          },
          {
            fr: "Les cartes présentées côte à côte ont la même hauteur. Les cartes Statut et Malédiction disent ce qu’elles font.",
            en: "Cards shown side by side have the same height. Status and Curse cards say what they do.",
          },
          {
            fr: "Fin d’expédition : les cartes débloquées affichent leur effet.",
            en: "End of an expedition: unlocked cards show what they do.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Le son de défaite ne se répète plus en boucle, l’horloge s’arrête et les PV ne passent plus sous zéro.",
            en: "The defeat sound no longer loops, the clock stops and HP no longer drops below zero.",
          },
          {
            fr: "Les dégâts annoncés contre un allié comptent le bonus des boss.",
            en: "The damage announced against an ally counts the bosses’ bonus.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-23.6",
    date: "2026-12-24",
    title: {
      fr: "Des menus plus clairs",
      en: "Clearer menus",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Bibliothèque : une histoire encore fermée dit combien il vous manque. Depuis un prérequis, un bouton vous ramène à l’histoire de départ.",
            en: "Library: a story you cannot unlock yet says how much you are missing. From a prerequisite, a button takes you back to the story you came from.",
          },
          {
            fr: "Le compteur « à restaurer » ne retient plus les histoires qui ne vous apporteraient rien, et leur bouton le dit avant l’achat.",
            en: "The “to restore” count no longer includes stories that would bring you nothing, and their button says so before you buy.",
          },
          {
            fr: "Collection et Bestiaire : les listes s’affichent par 24, avec le nombre de résultats et un bouton pour effacer les filtres. La recherche ignore les accents.",
            en: "Collection and Bestiary: lists show 24 entries at a time, with the number of results and a button to clear the filters. Search ignores accents.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Les menus n’apparaissent plus un instant sans mise en forme à l’ouverture.",
            en: "Menus no longer flash unstyled when they open.",
          },
          {
            fr: "iPhone : l’en-tête des menus laisse la place à l’encoche et à la barre d’état.",
            en: "iPhone: the menu header leaves room for the notch and the status bar.",
          },
          {
            fr: "Bestiaire : chercher le nom d’une créature jamais rencontrée ne la révèle plus.",
            en: "Bestiary: searching for a creature you have never met no longer reveals it.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-23.5",
    date: "2026-12-24",
    rulesVersion: "2026-12-23.5",
    title: {
      fr: "La difficulté 1 vous prépare à la suite",
      en: "Difficulty 1 prepares you for what follows",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Difficulté 1 : les élites et les boss ont 6 % de PV en plus et frappent 9 % plus fort. Les combats ordinaires ne changent pas.",
            en: "Difficulty 1: elites and bosses have 6% more HP and hit 9% harder. Ordinary fights are unchanged.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-23.4",
    date: "2026-12-24",
    title: {
      fr: "Le pouvoir de votre héros, enfin visible",
      en: "Your hero’s power, now visible",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Le Scribe et le Griot ont un pouvoir propre, utilisable une fois par combat. Il a maintenant un nom et une icône à côté des reliques, qui dit s’il est prêt ou déjà utilisé. Sur téléphone, il s’affiche en haut de l’Inventaire.",
            en: "The Scribe and the Griot each have their own power, once per fight. It now has a name and an icon next to the relics, showing whether it is ready or already used. On phones, it is at the top of the Inventory.",
          },
          {
            fr: "En combat, les messages de ces pouvoirs disent d’où vient l’effet.",
            en: "In combat, the messages of these powers say where the effect comes from.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-23.3",
    date: "2026-12-24",
    rulesVersion: "2026-12-23.3",
    title: {
      fr: "Un vrai choix entre A et B",
      en: "A real choice between A and B",
    },
    summary: {
      fr: "L’amélioration B ajoute maintenant un effet qui prolonge ce que la carte fait déjà.",
      en: "Upgrade B now adds an effect that builds on what the card already does.",
    },
    sections: [
      {
        kind: "balance",
        items: [
          {
            fr: "Cartes de héros : quatre mêmes bonus revenaient sur presque toutes les améliorations B. Il y en a maintenant une vingtaine, choisis selon la carte : poison, saignement, pioche, armure, Encre…",
            en: "Hero cards: the same four bonuses came back on almost every B upgrade. There are now about twenty, picked to suit the card: poison, bleed, draw, block, Ink…",
          },
          {
            fr: "Vos parties en cours sont concernées : une carte déjà améliorée en B reçoit son nouveau bonus.",
            en: "This applies to runs in progress: a card already upgraded to B gets its new bonus.",
          },
          {
            fr: "Ressources de la Bibliothèque : elles viennent maintenant des élites et des boss, plus des combats ordinaires. La difficulté 0 rapporte peu, et chaque difficulté rapporte plus que la précédente.",
            en: "Library resources now come from elites and bosses, no longer from ordinary fights. Difficulty 0 pays little, and each difficulty pays more than the one before.",
          },
          {
            fr: "La première victoire de chaque héros sur une difficulté rapporte 50 % de ressources en plus, à partir de la difficulté 1. Rejouer une difficulté n’est jamais pénalisé.",
            en: "Each hero’s first win on a difficulty pays 50% more resources, from difficulty 1 up. Replaying a difficulty is never penalised.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Ce que rapporte un élite ou un boss s’affiche au choix de la difficulté et sur la carte.",
            en: "What an elite or a boss pays is shown when you choose a difficulty and on the map.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Plusieurs cartes liées aux cartes épuisées annonçaient « Épuisement » alors qu’elles restent dans votre deck pendant le combat. Leur texte est corrigé.",
            en: "Several cards that count exhausted cards announced “Exhaust” although they stay in your deck during combat. Their text is fixed.",
          },
          {
            fr: "Textes de cartes plus simples : fini les « carte(s) » et les « 1 dégâts ».",
            en: "Simpler card texts: no more “card(s)”.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-23.2",
    date: "2026-12-24",
    rulesVersion: "2026-12-23.2",
    title: {
      fr: "Plus lisible sur téléphone",
      en: "Easier to read on a phone",
    },
    summary: {
      fr: "Vos objets, vos reliques et votre deck sont enfin à portée de doigt, et les cartes se lisent partout de la même façon.",
      en: "Your items, relics and deck are at last within reach, and cards read the same way everywhere.",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Nouveau bouton Inventaire sur téléphone : objets, reliques et deck au même endroit. En combat, un bouton Objets s’affiche à côté de l’Encre dès que vous en portez un.",
            en: "New Inventory button on phones: items, relics and deck in one place. In combat, an Items button sits next to your Ink as soon as you carry one.",
          },
          {
            fr: "Table du copiste et Enclume enchantée : les cartes sont grandes et leur nom entier. Touchez-en une pour comparer ses deux améliorations.",
            en: "Copyist’s Table and Enchanted Anvil: cards are large, with their full name. Tap one to compare its two upgrades.",
          },
          {
            fr: "Marchand : cartes de même hauteur, objets rangés dessous, et l’étal visible dès l’arrivée quand le téléphone est tenu en paysage.",
            en: "Merchant: cards share the same height, goods sit below them, and the stall is visible at once when the phone is held sideways.",
          },
          {
            fr: "Deck, pioche et défausse : les cartes s’affichent en grand, avec le texte complet de leur version encrée.",
            en: "Deck, draw and discard piles: cards are shown large, with the full text of their inked version.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Marchand : chaque purge achetée rend les suivantes plus chères jusqu’à la fin de l’expédition, de 25 or et de 6 PV. La première purge de sang coûte 4 PV de plus : 18, 22 ou 26 PV selon l’étage.",
            en: "Merchant: each purge you buy makes the next ones dearer until the end of the expedition, by 25 gold and 6 HP. The first blood purge costs 4 more HP: 18, 22 or 26 HP depending on the floor.",
          },
          {
            fr: "Marchand : deux reliques au comptoir au lieu d’une. Un objet y est toujours présenté, avec la mention « Inventaire plein » s’il ne vous reste plus de place. Le Trésor du Codex, qui donne 300 or, n’y est plus vendu : il rapportait plus qu’il ne coûtait.",
            en: "Merchant: two relics on the counter instead of one. An item is always on display, marked “Inventory full” when you have no room left. The Codex Treasure, which gives 300 gold, is no longer sold there: it paid back more than it cost.",
          },
          {
            fr: "Récompenses : une carte vue dans les deux dernières récompenses n’est plus proposée dans la suivante, tant que votre collection le permet.",
            en: "Rewards: a card seen in your last two rewards is no longer offered in the next one, as long as your collection allows it.",
          },
          {
            fr: "L’Archiviste corrompu : l’Encrier pâle vise d’abord vos cartes améliorées. Une carte touchée porte l’étiquette « Version de base » : elle perd son amélioration et sa version encrée, mais le reste de son effet fonctionne.",
            en: "The Corrupted Archivist: the Pale Inkwell targets your upgraded cards first. An affected card is labelled “Base version”: it loses its upgrade and inked version, but the rest of its effect still works.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Téléphone en paysage : une étiquette (carte gelée, censurée…) ne cache plus l’effet de la carte.",
            en: "Phone held sideways: a label (frozen, redacted…) no longer hides the card’s effect.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-23.1",
    date: "2026-12-24",
    rulesVersion: "2026-12-23.1",
    title: {
      fr: "Des cartes et des reliques qui tiennent leurs promesses",
      en: "Cards and relics that keep their promises",
    },
    summary: {
      fr: "Plusieurs reliques et cartes perdaient tout ou partie de leur effet. Elles font maintenant ce qu’elles annoncent. Le Scribe Effacé, lui, vous attend à chaque expédition.",
      en: "Several relics and cards were losing some or all of their effect. They now do what they say. And the Erased Scribe awaits you on every expedition.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Le Scribe Effacé : chaque expédition vous réserve une rencontre avec lui dès que la suite de son histoire est accessible. Ses dix scènes peuvent enfin se suivre d’une partie à l’autre.",
            en: "The Erased Scribe: each expedition keeps a meeting with him for you as soon as the next part of his story is available. His ten scenes can at last follow one another from run to run.",
          },
          {
            fr: "Scribe, Bibliothécaire et Griot : les premières récompenses sont plus variées, une même carte y revient bien moins souvent.",
            en: "Scribe, Librarian and Griot: early rewards are more varied, and the same card comes back far less often.",
          },
          {
            fr: "Le Rituel du Soleil, l’histoire égyptienne qui débloque le troisième pouvoir de chaque personnage, coûte 40 Glyphes au lieu de 86 et ne demande plus que les Textes des Pyramides.",
            en: "The Sun Ritual, the Egyptian story that unlocks each character’s third power, costs 40 Glyphs instead of 86 and now only requires the Pyramid Texts.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Épines, Poison et autres effets donnés par plusieurs reliques s’additionnent. Avant, seule la première relique comptait.",
            en: "Thorns, Poison and other effects from several relics now add up. Before, only the first relic counted.",
          },
          {
            fr: "Reliure de fer : chaque carte jouée a 25 % de chances de donner 2 Encre. Elle ne servait à rien sans certaines options de départ.",
            en: "Iron Binding: each card you play has a 25% chance to give 2 Ink. It did nothing without certain starting options.",
          },
          {
            fr: "Mortier de Yaga : il donne bien 1 Énergie supplémentaire au premier tour du combat.",
            en: "Yaga Mortar: it now gives its 1 extra Energy on the first turn of the fight.",
          },
          {
            fr: "Canopique Doré : toutes les 5 ressources de biome gagnées en combat, vous en recevez 1 de plus. L’arrondi annulait presque toujours le bonus.",
            en: "Golden Canopic: for every 5 biome resources gained in combat, you receive 1 more. Rounding used to cancel the bonus almost every time.",
          },
          {
            fr: "Sceau, le troisième pouvoir du Scribe, coûte 4 Encre au lieu de 2.",
            en: "Seal, the Scribe’s third power, costs 4 Ink instead of 2.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Sceau d’Archive encré : il vous donne bien les 14 Armure annoncées, ainsi qu’à vos alliés. Vous n’en receviez aucune.",
            en: "Inked Archive Seal: you do gain the 14 Block it promises, and so do your allies. You used to get none.",
          },
          {
            fr: "Autres effets de cartes qui ne servaient à rien : le Poison doublé du trophée Rejeton de Jormungandr, les bonus encrés d’Œil de Râ et de Chapitre Légendaire, une amélioration de Présage astral, de Carte des Étoiles, d’Héritage du griot et du trophée Champion d’Anubis.",
            en: "Other card effects that did nothing: the doubled Poison of the Jormungandr Spawn Trophy, the inked bonuses of Eye of Ra and Legendary Chapter, one upgrade each of Starborn Omen, Star Chart, Griot Legacy and the Anubis Champion Trophy.",
          },
          {
            fr: "Murmure interdit encré n’ajoute plus une carte fantôme à votre défausse : il inflige 3 dégâts par carte indésirable qui s’y trouve.",
            en: "Inked Forbidden Whisper no longer adds a phantom card to your discard pile: it deals 3 damage per unwanted card in it.",
          },
          {
            fr: "Une carte qui défausse au hasard ne peut plus se choisir elle-même.",
            en: "A card that discards at random can no longer pick itself.",
          },
          {
            fr: "Une victoire dont l’enregistrement a échoué n’est plus comptée comme un abandon quand vous relancez une partie.",
            en: "A victory that failed to save is no longer counted as abandoned when you start another run.",
          },
          {
            fr: "Premier tour : les reliques de pioche donnent toutes leurs cartes, même avec une main de départ agrandie. À l’inverse, le Cristal d’énergie retire bien 1 carte dès ce tour.",
            en: "First turn: draw relics give all their cards, even with a larger opening hand. Conversely, Energy Crystal does remove 1 card from that turn on.",
          },
          {
            fr: "Besace du négociant : le nouveau stock ne propose plus la relique ou l’allié que vous venez d’acheter.",
            en: "Haggler’s Satchel: the new stock no longer offers the relic or ally you have just bought.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Fin de partie : l’écran dit ce qui vous a fait perdre et quelles histoires vous pouvez débloquer à la Bibliothèque.",
            en: "End of a run: the screen says what defeated you and which stories you can unlock in the Library.",
          },
          {
            fr: "Le jeu vous vouvoie partout. Seuls les personnages qui vous parlent gardent leur ton.",
            en: "French texts now address the player the same way everywhere.",
          },
          {
            fr: "Bibliothèque : le Grand Livre des Sorts annonce son vrai bonus, +1 en qualité du butin.",
            en: "Library: two stories now state their real bonus (+1 loot quality, +30 starting gold).",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-22.6",
    date: "2026-12-24",
    title: {
      fr: "Choisir sa route en connaissance de cause",
      en: "Pick your route knowing what it costs",
    },
    summary: {
      fr: "Les règles n’ont pas changé : ce sont les textes et les écrans qui disent enfin exactement ce que fait le jeu.",
      en: "No rule has changed: texts and screens now say exactly what the game does.",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Carte : les salles visitées, accessibles, à venir et fermées se distinguent sans dépendre des couleurs. Un repos annonce les PV que vous aurez après.",
            en: "Map: visited, open, upcoming and closed rooms can be told apart without relying on colors. A rest shows the HP you will have afterwards.",
          },
          {
            fr: "Téléphone : la carte tient en largeur, vos choix restent sous les yeux, et vos PV et votre or sont affichés hors combat.",
            en: "Phone: the map fits the screen, your choices stay in view, and your HP and gold are shown outside combat.",
          },
          {
            fr: "Événements : chaque choix annonce ses gains et ses coûts réels, y compris les cartes indésirables ajoutées au deck, et dit pourquoi il est indisponible.",
            en: "Events: every choice states its real gains and costs, including unwanted cards added to your deck, and says why it is unavailable.",
          },
          {
            fr: "Bibliothèque : le bonus de chaque histoire se lit sans l’ouvrir. Si le plafond de ce bonus est déjà atteint, le tome vous prévient avant l’achat.",
            en: "Library: each story’s bonus can be read without opening it. If the cap for that bonus is already reached, the tome warns you before you buy.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Les textes des 194 reliques ont été revus d’après leurs effets réels. Une vingtaine décrivaient un ancien effet : le Tampon d’encre donne bien 4 Encre, et le Cristal d’énergie retire 1 carte piochée par tour.",
            en: "The texts of all 194 relics were rewritten from their real effects. Many described an old effect or mixed French and English: Ink Stamp does grant 4 Ink, and Energy Crystal costs you 1 card drawn per turn.",
          },
          {
            fr: "Les reliques qui agissent « au début de chaque tour » précisent qu’elles commencent au tour 2.",
            en: "Relics that act “at the start of each turn” now say that they begin on turn 2.",
          },
          {
            fr: "Marchand : les illustrations et les prix ne sont plus écrasés dans leur case.",
            en: "Merchant: pictures and prices are no longer squashed inside their tile.",
          },
          {
            fr: "Clé de Legba : la première relance du marchand s’affiche enfin comme gratuite et fonctionne même sans or.",
            en: "Legba Key: the first merchant reroll is now shown as free and works even with no gold.",
          },
          {
            fr: "Carte : les ressources annoncées pour un combat sont exactement celles que vous recevrez.",
            en: "Map: the resources announced for a fight are exactly the ones you will receive.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-22.5",
    date: "2026-12-24",
    title: {
      fr: "Lire sans jouer, savoir ce qui vous attend",
      en: "Read without playing, know what is coming",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Téléphone : restez appuyé sur une carte, un ennemi, un allié ou votre héros pour lire sa fiche. Ce geste ne joue plus jamais de carte.",
            en: "Phone: press and hold a card, an enemy, an ally or your hero to read its details. This gesture never plays a card anymore.",
          },
          {
            fr: "Les ennemis s’illuminent aussi quand vous visez avec un objet ou un pouvoir d’Encre. Sur téléphone, un message rappelle comment jouer la carte choisie.",
            en: "Enemies also light up when you aim with an item or an Ink power. On phones, a message reminds you how to play the selected card.",
          },
          {
            fr: "Refrain : ce que donne le 3e temps et la carte qui le ferait repartir à zéro sont affichés. Onglets de Marge : le jeu dit clairement quand ils sont inactifs.",
            en: "Refrain: the third beat’s reward and the card that would reset it are now shown. Margin Tabs: the game clearly says when they are inactive.",
          },
          {
            fr: "Petits téléphones : les intentions des ennemis et du boss restent visibles.",
            en: "Small phones: enemy and boss intents stay visible.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Les PV que vous allez perdre ce tour-ci comptent maintenant le Poison et le Saignement, les bonus des boss, l’action de vos alliés et l’Armure donnée par vos reliques en fin de tour.",
            en: "The HP you are about to lose this turn now counts Poison and Bleed, boss bonuses, your allies’ actions and the Armor your relics grant at the end of the turn.",
          },
          {
            fr: "Une carte n’est plus dépensée pour rien si sa cible vient de mourir.",
            en: "A card is no longer wasted when its target has just died.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-22.4",
    date: "2026-12-24",
    title: {
      fr: "Des textes soignés, des dégâts mieux annoncés",
      en: "Polished texts, clearer damage previews",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Les accents sont rétablis dans tout le jeu en français : effets de cartes, reliques, menus, événements et récits (« Inflige 6 dégâts à tous les ennemis » au lieu de « degats a tous »). « Blocage » devient partout « Armure ».",
            en: "French texts now carry their accents throughout the game: card effects, relics, menus, events and stories.",
          },
          {
            fr: "Téléphone en paysage : les trois cartes de récompense s’affichent côte à côte.",
            en: "Phone in landscape: the three reward cards are shown side by side.",
          },
          {
            fr: "Combat sur téléphone : les PV que vous allez perdre ce tour-ci sont annoncés sur le héros et ses alliés. Davantage d’ennemis tiennent à l’écran et ceux qui dépassent sont comptés.",
            en: "Combat on phones: the HP you are about to lose this turn is shown on your hero and allies. More enemies fit on screen, and those out of view are counted.",
          },
          {
            fr: "iPhone : le bouton « Plein écran » explique comment ajouter le jeu à l’écran d’accueil, seul moyen de jouer sans les barres du navigateur.",
            en: "iPhone: the “Fullscreen” button explains how to add the game to the Home Screen, the only way to play without the browser bars.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "En sélectionnant une attaque, les PV perdus annoncés sur l’ennemi tiennent compte de tous ses effets : dégâts liés à l’Encre, aux cartes améliorées, aux altérations… « Frappe folle », la carte de départ du Fou, n’affichait rien.",
            en: "When you select an attack, the HP loss shown on the enemy now counts all of its effects: damage from Ink, upgraded cards, debuffs and more. The Fool’s starter card “Mad Strike” showed nothing.",
          },
          {
            fr: "Quand un ennemi cache son intention, le total des dégâts prévus ne la trahit plus : il affiche « + ? ».",
            en: "When an enemy hides its intent, the expected damage total no longer gives it away: it shows “+ ?”.",
          },
          {
            fr: "iPhone : l’écran ne reste plus zoomé après la saisie dans un champ.",
            en: "iPhone: the screen no longer stays zoomed in after typing in a field.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-22.3",
    date: "2026-12-24",
    rulesVersion: "2026-12-22.1",
    title: {
      fr: "Des boss qui disent ce qu’ils font",
      en: "Bosses that say what they do",
    },
    summary: {
      fr: "Tous les boss ont été relus : leurs explications, leurs étiquettes et leurs aperçus d’intention correspondent maintenant à ce qu’ils font vraiment.",
      en: "Every boss was reviewed: their explanations, labels and intent previews now match what they actually do.",
    },
    sections: [
      {
        kind: "fixes",
        items: [
          {
            fr: "Baba Yaga : quand vous ignorez les faces Foyer ou Malédiction, le gel touche bien vos prochaines cartes piochées. Avant, il tombait sur une main déjà défaussée et ne faisait rien.",
            en: "Baba Yaga: when you ignore the Hearth or Curse faces, the freeze now hits your next drawn cards. Before, it landed on an already discarded hand and did nothing.",
          },
          {
            fr: "Anansi : une carte prise dans la toile arrive gelée une seule fois, puis redevient normale. Avant, elle restait gelée à chaque pioche.",
            en: "Anansi: a webbed card arrives frozen only once, then returns to normal. Before, it stayed frozen on every draw.",
          },
          {
            fr: "Aperçus d’intention corrigés : soin de Koschei (6, pas 12), Armure des Os de Baba Yaga (4, puis 6 en phase 2), effets fantômes retirés (Feu de sorcière, Ragoût d’âmes, Regard pétrifiant), Hébété du Voile indicible de Shub ajouté en phase 2.",
            en: "Intent previews fixed: Koschei’s heal (6, not 12), Baba Yaga’s Bones Block (4, then 6 in phase 2), phantom effects removed (Witchfire, Soul Stew, Petrifying Gaze), Dazed from Shub’s Eldritch Veil added in phase 2.",
          },
          {
            fr: "Bestiaire : les têtes de l’Hydre affichent leurs vrais PV (20, 20 et 24).",
            en: "Bestiary: the Hydra’s heads show their real HP (20, 20 and 24).",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Archiviste (D0) : la première victoire ne donne plus le bonus de +25 % de ressources. Les deux étages s’y jouent en Bibliothèque, déjà généreuse en Pages : une seule victoire suffisait à acheter environ quatre histoires. Le bonus reste acquis dès le niveau Veilleur (D1).",
            en: "Archivist (D0): the first victory no longer grants the +25% resource bonus. Both floors are played in the Library, already generous with Pages: a single win was enough to buy about four stories. The bonus still applies from Watcher (D1).",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Le bandeau des Onglets de Marge explique comment monter à 16 Armure.",
            en: "The Margin Tabs banner explains how to reach 16 Block.",
          },
          {
            fr: "Sur téléphone, les ennemis vaincus quittent la rangée après leur animation : plus besoin de faire défiler pour atteindre les survivants.",
            en: "On phones, defeated enemies leave the row after their animation: no more scrolling to reach the survivors.",
          },
          {
            fr: "Ombre de Cernunnos : sa carte affiche l’état de sa couronne (« Couronne 3/3 », « À découvert »). Touchez-la pour une explication plus claire des couches, de la limite de dégâts par coup et du Courroux ancestral.",
            en: "Cernunnos’ Shade: its card shows the state of its crown (“Crown 3/3”, “Exposed”). Tap it for a clearer explanation of layers, the per-hit damage cap and Ancient Wrath.",
          },
          {
            fr: "Tous les boss : les étiquettes de leur carte sont en français (« Chasse 2/3 », « Soleil 2/3 ! », « Têtes 1/3 »…), et leurs explications disent comment les contrer. Plusieurs conseils étaient faux, notamment pour Fenrir, Anansi, Nyarlathotep, Tezcatlipoca, Râ et Hel.",
            en: "All bosses: their card labels are now plain words (“Hunt 2/3”, “Sun 2/3!”, “Heads 1/3”…), and their explanations say how to counter them. Several tips were wrong, notably for Fenrir, Anansi, Nyarlathotep, Tezcatlipoca, Ra and Hel.",
          },
          {
            fr: "Râ prévient quand finir le tour avec de l’Encre déclencherait son Jugement solaire dès son tour suivant.",
            en: "Ra warns you when ending your turn with Ink would trigger his Solar Judgment on his very next turn.",
          },
          {
            fr: "L’Archiviste montre ses encriers en vie et le nombre de cartes corrompues ou censurées.",
            en: "The Archivist shows his living inkwells and how many of your cards are corrupted or redacted.",
          },
          {
            fr: "Noms des capacités ennemies traduits et accentués (34 ajoutés), défis du boss final au « vous » et en Armure.",
            en: "Enemy ability names translated (34 added), final boss challenge texts reworded.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-22.2",
    date: "2026-12-24",
    title: {
      fr: "Premiers pas plus clairs",
      en: "Clearer first steps",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "La première expédition se joue toujours sans modificateur : le choix n’apparaît plus pendant le tutoriel.",
            en: "The first expedition is always played without a modifier: the choice no longer appears during the tutorial.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Une carte qui agit sur vous ou sur votre groupe (Armure, soin…) se joue aussi en touchant votre héros, comme on touche un ennemi pour l’attaquer. Sa version encrée est conservée. Le héros s’illumine quand il peut recevoir la carte.",
            en: "A card that acts on you or your party (Block, healing…) can also be played by tapping your hero, just as you tap an enemy to attack it. Its inked version is kept. The hero lights up when it can receive the card.",
          },
          {
            fr: "Préparation de l’expédition : les modificateurs gardent leur place quand on en choisit un.",
            en: "Expedition setup: modifiers keep their place when you pick one.",
          },
          {
            fr: "Accueil : les accents du menu sont rétablis et « Déconnexion » est aligné avec les autres entrées.",
            en: "Home: the French menu has its accents back and “Logout” lines up with the other entries.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Sur téléphone, toucher son héros avec une carte sélectionnée ouvrait sa fiche au lieu de jouer la carte.",
            en: "On phones, tapping your hero with a card selected opened its details instead of playing the card.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-12-22",
    date: "2026-12-24",
    rulesVersion: "2026-12-21.3",
    title: {
      fr: "Nouvelles ouvertures, finale repensée et mémoire du Scribe",
      en: "New openings, a reworked finale and the Scribe’s memory",
    },
    summary: {
      fr: "Une grande passe d’équilibrage. Le Scribe, le Griot et la Bibliothécaire ont de nouvelles réponses face aux groupes, le boss final pose un choix dès le premier tour à partir de D3, et la difficulté monte plus nettement de D1 à D5.",
      en: "A major balance update. The Scribe, the Griot and the Librarian gain new answers against groups, from D3 the final boss asks for a decision on the very first turn, and difficulty now climbs more clearly from D1 to D5.",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Scribe : la première carte jouée en version encrée dans un combat rend tous les ennemis Faibles pour ce tour. Face à trois ennemis ou plus, elle donne aussi 8 Armure par ennemi au-delà du deuxième.",
            en: "Scribe: the first card played inked in each combat makes every enemy Weak for the turn. Against three or more enemies, it also grants 8 Block per enemy beyond the second.",
          },
          {
            fr: "Griot : la première avancée du Refrain dans un combat apporte une protection jusqu’au tour suivant. Chaque charge de Poison (2 au plus) ou de Saignement sur un ennemi retire 1 aux dégâts de base de chacun de ses coups, jusqu’à 3 par coup.",
            en: "Griot: the first Refrain step in each combat grants protection until the next turn. Each stack of Poison (2 at most) or Bleed on an enemy removes 1 from the base damage of each of its hits, up to 3 per hit.",
          },
          {
            fr: "Bibliothécaire : Histoire Orale et Malédiction d’Obsidienne infligent 2 dégâts de plus par carte piochée ce tour grâce à une carte ou un pouvoir, jusqu’à 3 cartes ; la pioche de début de tour ne compte pas. Archives d’Apollon et Page du Nécronomicon infligent 6 dégâts de plus si une carte a été archivée ou récupérée ce tour. La main affiche le bonus.",
            en: "Librarian: Oral History and Obsidian Curse deal 2 more damage per card drawn this turn by a card or a power, up to 3 cards; the start-of-turn draw does not count. Apollo’s Archive and Necronomicon Page deal 6 more damage if a card was archived or retrieved this turn. Your hand shows the bonus.",
          },
          {
            fr: "Onglets de Marge (relique de départ de la Bibliothécaire) : face à trois ennemis ou plus, l’Armure de fin de tour monte à 16 au minimum si une carte jouée ce tour a fait piocher ou archiver sans donner d’Armure. Il faut toujours garder 3 cartes en main, et l’écran indique l’Armure prévue.",
            en: "Margin Tabs (the Librarian’s starting relic): against three or more enemies, end-of-turn Block rises to at least 16 if a card played this turn drew or archived a card without granting Block. You still need to keep 3 cards in hand, and the screen shows the expected Block.",
          },
          {
            fr: "Boss final (D3 à D5, hors mode infini) : au premier tour, il annonce sa capacité du tour suivant. Pour l’empêcher de gagner de la Force, il faut finir le tour sur le bon type de carte (Attaque, Compétence ou au moins 2 Encre dépensées, selon le boss) ou garder 1 Énergie. Sinon, il gagne pour tout le combat +4 Force en D3, +6 en D4 et +8 en D5.",
            en: "Final boss (D3 to D5, outside endless mode): on the first turn, it announces its next ability. To stop it from gaining Strength, end your turn on the right card type (Attack, Skill or at least 2 Ink spent, depending on the boss) or keep 1 Energy. Otherwise it gains, for the whole fight, +4 Strength in D3, +6 in D4 and +8 in D5.",
          },
          {
            fr: "En D4 et D5, le boss final se met aussi en garde au deuxième tour, selon les PV qu’il a perdus. Ce qui reste de cette garde à la fin du tour renforce son attaque : l’entamer, se protéger ou l’étourdir sont trois réponses possibles.",
            en: "In D4 and D5, the final boss also raises a guard on the second turn, based on the HP it has lost. Whatever guard remains at the end of your turn strengthens its attack: break through it, defend, or stun the boss.",
          },
          {
            fr: "Le Scribe Effacé se souvient : la première réponse donnée à chacune de ses scènes est conservée d’une expédition à l’autre, même après une défaite ou un abandon, et vaut pour tous les héros. Ses scènes s’enchaînent désormais d’une expédition à l’autre, et la deuxième rappelle la première.",
            en: "The Erased Scribe remembers: your first answer to each of the Scribe’s scenes is kept from one expedition to the next, even after a defeat or an abandoned run, and applies to every hero. The scenes now carry on from one expedition to the next, and the second one recalls the first.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Difficulté : les ennemis frappent plus fort à partir de D1, de +4 % en D1, +8 % en D2, +14 % en D3, +16 % en D4 et +19 % en D5. Leurs PV augmentent un peu en D1, D3 et D4 (3 % au plus) et de 8 % en D5. L’Archiviste (D0) ne change pas.",
            en: "Difficulty: enemies hit harder from D1 on: +4% in D1, +8% in D2, +14% in D3, +16% in D4 and +19% in D5. Their HP rises slightly in D1, D3 and D4 (3% at most) and by 8% in D5. Archivist (D0) is unchanged.",
          },
          {
            fr: "En D4 et D5, le combat final est plus rude : le boss a 15 % ou 25 % de PV en plus, et les dégâts des ennemis de ce combat augmentent d’autant.",
            en: "In D4 and D5, the final fight is tougher: the boss has 15% or 25% more HP, and enemy damage in that fight rises by the same amount.",
          },
          {
            fr: "Censeur (D3) : les élites sont escortées plus souvent (45 % au lieu de 30 %).",
            en: "Censor (D3): elites bring an escort more often (45% instead of 30%).",
          },
          {
            fr: "À partir de D3, environ un tiers des groupes de quatre ennemis ordinaires devient un trio ou un duo qui garde les adversaires les plus dangereux. Quand quatre ennemis s’apprêtent tous à attaquer, l’un d’eux peut commencer par se protéger (« Puis attaque »).",
            en: "From D3, about a third of ordinary four-enemy groups become a trio or a duo that keeps the most dangerous foes. When all four enemies are about to attack, one of them may guard first (“Attacks next”).",
          },
          {
            fr: "Chardon Sanglant (relique de départ du Griot) : la première Attaque du tour donne 3 Armure, plus 1 par ennemi vivant au-delà du premier, au lieu de 3 fixes.",
            en: "Bleeding Thistle (the Griot’s starting relic): the first Attack each turn grants 3 Block, plus 1 per living enemy beyond the first, instead of a flat 3.",
          },
          {
            fr: "Papyrus d’Ani (histoire) : augmente de 1 la réserve d’Encre maximale, au lieu de donner 3 Encre au début de chaque combat.",
            en: "Papyrus of Ani (story): increases max Ink by 1 instead of granting 3 Ink at the start of each combat.",
          },
          {
            fr: "Chaudron de Dagda (histoire) : rend 10 % des PV max après une victoire contre une élite ou un boss, au lieu de 5 % après chaque combat.",
            en: "Dagda’s Cauldron (story): restores 10% of max HP after defeating an elite or a boss, instead of 5% after every combat.",
          },
          {
            fr: "Événements : les choix qui soignent et augmentent les PV max donnent 8 à 20 PV au lieu de 20 à 50. Ceux qui coûtent des PV augmentent le maximum de 12 à 30 et laissent toujours au moins 1 PV.",
            en: "Events: choices that heal and raise max HP now give 8 to 20 HP instead of 20 to 50. Choices that cost HP raise max HP by 12 to 30 and always leave at least 1 HP.",
          },
          {
            fr: "Récompenses : quand le deck contient déjà deux exemplaires d’une carte, la deuxième proposition privilégie une autre carte.",
            en: "Rewards: when your deck already holds two copies of a card, the second offer favours a different card.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Récompenses sur téléphone : les trois cartes proposées tiennent sur un écran, en lignes compactes (coût, nom, effet, version encrée). Toucher une ligne ouvre le détail, et « Choisir cette carte » confirme.",
            en: "Rewards on phones: the three offered cards fit on one screen as compact rows (cost, name, effect, inked version). Tap a row to open its details, then “Pick this card” to confirm.",
          },
          {
            fr: "Griot : le Refrain affiche son compteur et le prochain type de carte attendu.",
            en: "Griot: the Refrain now shows its counter and the next card type it expects.",
          },
          {
            fr: "Tutoriel : les trois chemins de la première carte mènent bien à la salle choisie, y compris après une reprise. Au deuxième combat guidé, le héros dispose d’au moins 3 Encre pour essayer une carte encrée.",
            en: "Tutorial: all three paths on the first map lead to the chosen room, including after resuming. In the second guided combat, your hero has at least 3 Ink to try an inked card.",
          },
          {
            fr: "Textes : les cartes des héros ont un nom dans chaque langue, les cartes du bestiaire prennent le nom de leur ennemi (« Dossier : Draugr ») et les accents sont rétablis dans les reliques, les capacités ennemies et les scènes du Scribe. L’historique des parties traduit aussi les noms de cartes.",
            en: "Texts: hero cards have a name in each language, bestiary cards take their enemy’s name (“Draugr Dossier”), and French accents are restored in relics, enemy abilities and the Scribe’s scenes. Run history now translates card names too.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "La Force des ennemis s’applique à tous leurs coups, comme l’annoncent leurs intentions, y compris quand un boss de la Bibliothèque change de phase.",
            en: "Enemy Strength now applies to all of their hits, as their intents show, including when a Library boss changes phase.",
          },
          {
            fr: "Gardien de chapitre : une fois tous ses liens brisés, il exécute bien l’action annoncée qui les restaure, au lieu d’une attaque imprévue.",
            en: "Chapter Guardian: once all its bindings are broken, it now performs the announced action that restores them, instead of an unexpected attack.",
          },
          {
            fr: "Une carte refusée faute d’Énergie ne déclenche plus d’effet de relique (le Chardon Sanglant perdait son bonus de première Attaque).",
            en: "A card refused for lack of Energy no longer triggers relic effects (Bleeding Thistle used to lose its first-Attack bonus).",
          },
          {
            fr: "Marchand des origines : les ressources qu’il peut encore utiliser, puis celles qui y ont été dépensées, restent réservées jusqu’à la fin de l’expédition. La Bibliothèque les affiche et ne permet plus de les dépenser deux fois.",
            en: "Origin Merchant: the resources it can still use, then those spent there, stay reserved until the expedition ends. The Library shows them and no longer lets you spend them twice.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-10-12",
    date: "2026-10-12",
    rulesVersion: "2026-10-12.2",
    title: { fr: "Le jeu illustré", en: "The illustrated game" },
    summary: {
      fr: "Panlibrarium prend des couleurs : cartes, ennemis, boss et lieux sont illustrés.",
      en: "Panlibrarium comes to life: cards, enemies, bosses and places are now illustrated.",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Illustrations pour les cartes, les ennemis, les boss et les lieux.",
            en: "Artwork for cards, enemies, bosses and places.",
          },
          {
            fr: "Bibliothèque redessinée et menus du jeu harmonisés.",
            en: "Redesigned Library and unified game menus.",
          },
          {
            fr: "Sur téléphone, le combat met en scène des portraits lisibles du héros et des ennemis, et les récompenses de cartes se lisent mieux.",
            en: "On phones, combat stages readable hero and enemy portraits, and card rewards are easier to read.",
          },
          {
            fr: "Coups, Poison, Saignement, Armure, soins, pioche et Encre ont chacun leur animation en combat.",
            en: "Hits, Poison, Bleed, Block, healing, draws and Ink each have their own combat animation.",
          },
          {
            fr: "Tutoriel plus clair sur téléphone et reprise de partie plus fiable.",
            en: "Clearer tutorial on phones and more reliable resuming.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Archiviste (D0) : au premier étage, les ennemis frappent un peu moins fort, et l’écart se réduit jusqu’au premier boss.",
            en: "Archivist (D0): on the first floor, enemies hit a little softer, and the gap narrows until the first boss.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-06-27",
    date: "2026-06-27",
    title: {
      fr: "Version installable et historique",
      en: "Installable app and run history",
    },
    sections: [
      {
        kind: "interface",
        items: [
          {
            fr: "Le jeu s’installe comme une application, sur l’écran d’accueil et en plein écran.",
            en: "The game can be installed as an app, on the home screen and in full screen.",
          },
          {
            fr: "Nouvelle page Historique : les dernières parties terminées, avec héros, biome, étage, difficulté et score.",
            en: "New History page: your latest finished runs, with hero, biome, floor, difficulty and score.",
          },
          {
            fr: "Combat sur téléphone : ennemis en défilement, barres compactes, Encre et fin de tour toujours visibles, chiffres de dégâts et vibrations (réglables dans le menu). L’écran ne se met plus en veille pendant un combat.",
            en: "Combat on phones: scrolling enemies, compact bars, Ink and End Turn always visible, damage numbers and vibrations (toggle in the menu). The screen no longer goes to sleep during combat.",
          },
          {
            fr: "Aperçu d’une carte au toucher dans les récompenses et les améliorations.",
            en: "Tap to preview a card in rewards and upgrades.",
          },
          {
            fr: "Transitions entre les écrans, mode paysage sur téléphone et prise en compte de l’encoche des iPhone.",
            en: "Screen transitions, landscape mode on phones and support for the iPhone notch.",
          },
        ],
      },
      {
        kind: "gameplay",
        items: [
          {
            fr: "Les reliques proposées tiennent davantage compte de la stratégie du deck.",
            en: "Offered relics take your deck’s strategy into account more.",
          },
          {
            fr: "La préparation d’expédition montre tous les héros et toutes les difficultés, y compris ceux encore verrouillés.",
            en: "Expedition setup shows every hero and difficulty, including locked ones.",
          },
        ],
      },
      {
        kind: "fixes",
        items: [
          {
            fr: "Les ennemis vaincus ne peuvent plus être ciblés.",
            en: "Defeated enemies can no longer be targeted.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-06-09",
    date: "2026-06-09",
    title: { fr: "Le Griot et le Fou", en: "The Griot and the Fool" },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Deux nouveaux héros à débloquer : le Griot, maître du Poison, du Saignement et des malédictions, et le Fou, qui frappe fort en prenant des risques.",
            en: "Two new heroes to unlock: the Griot, master of Poison, Bleed and curses, and the Fool, who hits hard by taking risks.",
          },
          {
            fr: "Relance des récompenses : une relance gratuite par combat, davantage grâce à certaines histoires.",
            en: "Reward rerolls: one free reroll per combat, more with certain stories.",
          },
          {
            fr: "Événements rares : la Bibliothèque Interdite, où une carte s’obtient contre des PV, et le Caveau des Civilisations, où une relique au choix s’achète avec de l’or.",
            en: "Rare events: The Forbidden Library, where a card costs HP, and The Vault of Civilizations, where gold buys a relic of your choice.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Conditions de départ rééquilibrées et histoires en double remplacées.",
            en: "Rebalanced starting conditions and replaced duplicate stories.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Connexion par pseudo et mot de passe.",
            en: "Sign in with a username and password.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-05-27",
    date: "2026-05-27",
    title: {
      fr: "Équilibrage et Bazar des Reliques",
      en: "Balance and the Relic Bazaar",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Nouvelle salle spéciale, le Bazar des Reliques : un marchand propose d’échanger une relique contre l’une des trois qu’il présente.",
            en: "New special room, the Relic Bazaar: a merchant offers to trade one of your relics for one of the three on display.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "PV des boss revus dans tous les biomes : la plupart baissent, ceux des Abysses Lovecraftiennes augmentent.",
            en: "Boss HP revised in every biome: most go down, while the Lovecraftian Abyss bosses go up.",
          },
          {
            fr: "Deck de départ renforcé : Frappe inflige 8 dégâts au lieu de 6, et Défense donne 6 Armure au lieu de 5.",
            en: "Stronger starting deck: Strike deals 8 damage instead of 6, and Defend grants 6 Block instead of 5.",
          },
          {
            fr: "Poison et Saignement infligent davantage de dégâts par charge.",
            en: "Poison and Bleed deal more damage per stack.",
          },
          {
            fr: "Difficultés 3 à 5 recalibrées.",
            en: "Difficulties 3 to 5 recalibrated.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Ennemis animés, et tuiles du marchand, salle d’amélioration et écran de récompenses retravaillés.",
            en: "Animated enemies, and reworked merchant tiles, upgrade room and reward screen.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-03-22",
    date: "2026-03-22",
    title: {
      fr: "Boss uniques et combat repensé",
      en: "Unique bosses and a redesigned combat screen",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Chaque biome a ses propres boss : 18 au total, chacun avec sa mécanique.",
            en: "Every biome has its own bosses: 18 in total, each with its own mechanic.",
          },
          {
            fr: "Bestiaire enrichi et nouveaux déblocages.",
            en: "Expanded bestiary and new unlocks.",
          },
          {
            fr: "Après un boss, choix entre deux cartes rares, puis une relique ou des PV max.",
            en: "After a boss, pick one of two rare cards, then a relic or max HP.",
          },
        ],
      },
      {
        kind: "balance",
        items: [
          {
            fr: "Les cartes rares sont plus rares, et les élites ne garantissent plus une carte rare.",
            en: "Rare cards are rarer, and elites no longer guarantee a rare card.",
          },
          {
            fr: "Difficultés 4 et 5 plus exigeantes : ennemis plus forts, plus d’élites, moins de soins et boutique plus chère.",
            en: "Difficulties 4 and 5 are tougher: stronger enemies, more elites, less healing and pricier shops.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Écran de combat repensé sur téléphone et ordinateur, avec un thème par biome et des intentions ennemies plus lisibles.",
            en: "Combat screen redesigned on phones and desktop, with a theme per biome and clearer enemy intents.",
          },
          {
            fr: "Écran de fin de partie enrichi : ressources gagnées, cartes et reliques débloquées.",
            en: "Richer end-of-run screen: resources earned, cards and relics unlocked.",
          },
          {
            fr: "Classement : tri par meilleur temps de victoire pour chaque difficulté.",
            en: "Leaderboard: sort by best victory time for each difficulty.",
          },
          {
            fr: "La carte se recentre automatiquement sur la position actuelle.",
            en: "The map automatically centres on your current position.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-03-09",
    date: "2026-03-09",
    title: {
      fr: "Le Scribe Effacé et le tutoriel",
      en: "The Erased Scribe and the tutorial",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Le Scribe Effacé apparaît : dix rencontres qui révèlent son histoire.",
            en: "The Erased Scribe appears: ten encounters that reveal the Scribe’s story.",
          },
          {
            fr: "De nouvelles cartes se débloquent au fil de la progression.",
            en: "New cards unlock as you progress.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Tutoriel de première expédition : préparation, combat, récompenses et carte.",
            en: "First-expedition tutorial: setup, combat, rewards and map.",
          },
          {
            fr: "Carte des étages redessinée, avec des noms de salles et le parcours des salles visitées.",
            en: "Redesigned floor map with named rooms and a trail of visited rooms.",
          },
          {
            fr: "Musique dans les menus et pendant les parties.",
            en: "Music in menus and during runs.",
          },
        ],
      },
    ],
  },
  {
    id: "2026-03-01",
    date: "2026-03-01",
    title: {
      fr: "Marchand des origines, alliés et classement",
      en: "Origin Merchant, allies and leaderboard",
    },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Marchand des origines : avant le départ, les ressources de la Bibliothèque s’échangent contre des cartes, des reliques, des objets, des PV ou de l’or.",
            en: "Origin Merchant: before setting out, trade Library resources for cards, relics, items, HP or gold.",
          },
          {
            fr: "Choix du biome de départ après la première partie.",
            en: "Choose your starting biome after your first run.",
          },
          {
            fr: "Objets consommables, butin et reliques de boss.",
            en: "Consumable items, loot and boss relics.",
          },
          {
            fr: "24 ennemis, 23 cartes et 8 reliques supplémentaires, et un nouvel effet : le Saignement.",
            en: "24 more enemies, 23 more cards and 8 more relics, plus a new effect: Bleed.",
          },
          {
            fr: "Alliés persistants : ils gardent leurs PV d’un combat à l’autre et peuvent tomber définitivement.",
            en: "Persistent allies: they keep their HP between combats and can fall for good.",
          },
          {
            fr: "Difficultés avancées, conditions de départ et écran de préparation d’expédition.",
            en: "Advanced difficulties, starting conditions and an expedition setup screen.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          { fr: "Classement des joueurs.", en: "Player leaderboard." },
          {
            fr: "Aperçu des dégâts infligés et reçus, avec des intentions ennemies ajustées selon les effets en cours.",
            en: "Preview of damage dealt and taken, with enemy intents adjusted for active effects.",
          },
          {
            fr: "Un décor pour chaque biome et un menu en jeu (abandon, son, règles).",
            en: "A backdrop for each biome and an in-game menu (abandon, sound, rules).",
          },
        ],
      },
    ],
  },
  {
    id: "2026-02-23",
    date: "2026-02-23",
    title: { fr: "Première version jouable", en: "First playable version" },
    sections: [
      {
        kind: "gameplay",
        items: [
          {
            fr: "Combats de deck-building, carte des étages et Bibliothèque pour une progression permanente.",
            en: "Deck-building combat, a floor map and the Library for permanent progression.",
          },
          {
            fr: "Difficulté progressive et conditions de partie.",
            en: "Progressive difficulty and run conditions.",
          },
        ],
      },
      {
        kind: "interface",
        items: [
          {
            fr: "Règles du jeu, sur une page et pendant les combats.",
            en: "Game rules, on a page and during combat.",
          },
          {
            fr: "Jeu en français et en anglais.",
            en: "Play in French or English.",
          },
          {
            fr: "Affichage adapté au téléphone et plein écran.",
            en: "Phone-friendly layout and full screen.",
          },
        ],
      },
    ],
  },
];

export const LATEST_RELEASE_NOTE_ID = RELEASE_NOTES[0]!.id;

export const RELEASE_NOTES_SEEN_STORAGE_KEY = "rogue-next-release-notes-seen";

type SeenStorage = Pick<Storage, "getItem" | "setItem">;

function getBrowserStorage(): SeenStorage | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/**
 * True when the newest note has not been opened on this device. Without
 * storage the badge stays hidden: it could never be dismissed.
 */
export function hasUnseenReleaseNotes(
  storage: SeenStorage | null = getBrowserStorage()
): boolean {
  if (!storage) return false;
  try {
    return (
      storage.getItem(RELEASE_NOTES_SEEN_STORAGE_KEY) !== LATEST_RELEASE_NOTE_ID
    );
  } catch {
    return false;
  }
}

export function markReleaseNotesSeen(
  storage: SeenStorage | null = getBrowserStorage()
): void {
  if (!storage) return;
  try {
    storage.setItem(RELEASE_NOTES_SEEN_STORAGE_KEY, LATEST_RELEASE_NOTE_ID);
  } catch {
    /* Storage can be full or disabled; the page stays usable. */
  }
}

/**
 * Displayed names and descriptions of every relic: [name, description].
 *
 * This table is the only source of player-facing relic text. Descriptions must
 * state what the engine really does (`src/game/engine/relics.ts`, `rewards.ts`,
 * `merchant.ts` and `run.ts`), so update them together with the effect.
 *
 * Start-of-turn effects do not run on turn 1: combat setup does not go through
 * `startPlayerTurn`. That is why these texts say "from turn 2".
 */
export type RelicTextPair = readonly [name: string, description: string];

export const RELIC_TEXTS: Record<
  string,
  { fr: RelicTextPair; en: RelicTextPair }
> = {
  ancient_quill: {
    fr: ["Plume ancienne", "+2 Encre max."],
    en: ["Ancient Quill", "+2 max Ink."],
  },
  colossus_tome_plate: {
    fr: ["Plaque du Colosse-Tome", "Commencez chaque combat avec 10 Armure."],
    en: ["Colossus Tome Plate", "Start each combat with 10 Block."],
  },
  giant_baobab_seed: {
    fr: [
      "Graine du Baobab géant",
      "À la fin du tour, si vous n'avez pas d'Armure, gagnez 6 Armure.",
    ],
    en: [
      "Giant Baobab Seed",
      "At the end of your turn, if you have no Block, gain 6 Block.",
    ],
  },
  inkwell_reservoir: {
    fr: [
      "Réservoir d'encrier",
      "+1 Encre max. Commencez chaque combat avec 1 Encre.",
    ],
    en: ["Inkwell Reservoir", "+1 max Ink. Start each combat with 1 Ink."],
  },
  slime_ink_vial: {
    fr: [
      "Fiole d'encre visqueuse",
      "Commencez chaque combat avec 4 Armure et 2 Encre.",
    ],
    en: ["Slime Ink Vial", "Start each combat with 4 Block and 2 Ink."],
  },
  warded_ribbon: {
    fr: ["Ruban de garde", "Commencez chaque combat avec 4 Armure et 1 Épine."],
    en: ["Warded Ribbon", "Start each combat with 4 Block and 1 Thorn."],
  },
  alchemists_bandolier: {
    fr: [
      "Bandoulière d'alchimiste",
      "Vous pouvez transporter 2 potions supplémentaires.",
    ],
    en: ["Alchemist's Bandolier", "You can carry 2 additional potions."],
  },
  apep_shadow_scale: {
    fr: [
      "Écaille d'ombre d'Apep",
      "Appliquez 1 Vulnérable à tous les ennemis au début du combat.",
    ],
    en: [
      "Apep Shadow Scale",
      "Apply 1 Vulnerable to all enemies at combat start.",
    ],
  },
  archon_ink_crown: {
    fr: [
      "Couronne de l'Archonte d'encre",
      "Commencez chaque combat avec 3 Épines.",
    ],
    en: ["Archon Ink Crown", "Start each combat with 3 Thorns."],
  },
  automaton_bronze_gear: {
    fr: [
      "Pignon de l'Automate de bronze",
      "Chaque carte Attaque jouée vous donne 2 Armure.",
    ],
    en: ["Automaton Bronze Gear", "Each Attack card played grants 2 Block."],
  },
  battle_lexicon: {
    fr: ["Lexique de bataille", "Commencez chaque combat avec 1 Force."],
    en: ["Battle Lexicon", "Start each combat with 1 Strength."],
  },
  blighted_compass: {
    fr: [
      "Boussole flétrie",
      "Piochez 2 cartes supplémentaires par tour, mais commencez chaque combat avec 2 Faible.",
    ],
    en: [
      "Blighted Compass",
      "Draw 2 extra cards per turn, but start each combat with 2 Weak.",
    ],
  },
  bookmark: {
    fr: ["Marque-page", "Piochez 1 carte supplémentaire par tour."],
    en: ["Bookmark", "Draw 1 extra card per turn."],
  },
  briar_codex: {
    fr: ["Codex d'épines", "Commencez chaque combat avec 2 Épines."],
    en: ["Briar Codex", "Start each combat with 2 Thorns."],
  },
  cossack_iron_spur: {
    fr: ["Éperon du Cosaque de fer", "À la fin du tour, gagnez 1 Encre."],
    en: ["Cossack Iron Spur", "At the end of your turn, gain 1 Ink."],
  },
  guard_czar_medal: {
    fr: ["Médaille du Garde du tsar", "À la fin du tour, gagnez 4 Armure."],
    en: ["Czar Guard Medal", "At the end of your turn, gain 4 Block."],
  },
  guardian_dune_amulet: {
    fr: [
      "Amulette des dunes gardiennes",
      "À partir du tour 2, récupérez 2 PV au début du tour si vous avez moins de la moitié de vos PV.",
    ],
    en: [
      "Guardian Dune Amulet",
      "From turn 2, recover 2 HP at the start of your turn if you are below half HP.",
    ],
  },
  haggler_satchel: {
    fr: [
      "Besace du négociant",
      "Chez chaque marchand, le premier achat (hors purge) réapprovisionne tout le stock.",
    ],
    en: [
      "Haggler's Satchel",
      "In each shop, the first purchase other than a purge refreshes the full stock.",
    ],
  },
  hound_amber_fang: {
    fr: [
      "Croc d'ambre",
      "À partir du tour 2, gagnez 2 Armure au début de chaque tour.",
    ],
    en: [
      "Hound Amber Fang",
      "From turn 2, gain 2 Block at the start of each turn.",
    ],
  },
  idol_sun_fragment: {
    fr: [
      "Fragment solaire de l'idole",
      "Commencez chaque combat avec 1 Force et 1 Encre.",
    ],
    en: ["Idol Sun Fragment", "Start each combat with 1 Strength and 1 Ink."],
  },
  ink_spindle: {
    fr: [
      "Fuseau d'encre",
      "À la fin du tour, gagnez 1 Concentration si votre main est vide.",
    ],
    en: [
      "Ink Spindle",
      "At the end of your turn, gain 1 Focus if your hand is empty.",
    ],
  },
  hunters_signet: {
    fr: [
      "Sceau du chasseur",
      "Une fois par expédition, dans une salle de boss, vous pouvez choisir quel boss du biome actuel vous affrontez.",
    ],
    en: [
      "Hunter's Signet",
      "Once per run, at a boss room, you may choose which boss of the current biome you face.",
    ],
  },
  ink_stamp: {
    fr: ["Tampon d'encre", "Commencez chaque combat avec 4 Encre."],
    en: ["Ink Stamp", "Start each combat with 4 Ink."],
  },
  kikimora_night_lantern: {
    fr: [
      "Lanterne nocturne de Kikimora",
      "Piochez 1 carte supplémentaire par tour. Commencez chaque combat avec 1 Encre.",
    ],
    en: [
      "Kikimora Night Lantern",
      "Draw 1 extra card per turn. Start each combat with 1 Ink.",
    ],
  },
  lamia_veil: {
    fr: [
      "Voile de Lamie",
      "Chaque carte Compétence jouée inflige 1 dégât à tous les ennemis.",
    ],
    en: ["Lamia Veil", "Each Skill card played deals 1 damage to all enemies."],
  },
  lucky_charm: {
    fr: [
      "Porte-bonheur",
      "Augmente les chances d'obtenir des cartes et des reliques plus rares.",
    ],
    en: [
      "Lucky Charm",
      "Increases the odds of finding rarer cards and relics.",
    ],
  },
  quartermaster_cork: {
    fr: [
      "Bouchon de quartier-maître",
      "Après chaque combat, gagnez une potion aléatoire s'il reste de la place.",
    ],
    en: [
      "Quartermaster's Cork",
      "After each combat, gain a random potion if you have room.",
    ],
  },
  reactive_binding: {
    fr: [
      "Reliure réactive",
      "Chaque carte Compétence jouée vous donne 1 Armure.",
    ],
    en: ["Reactive Binding", "Each Skill card played grants 1 Block."],
  },
  resonant_quill: {
    fr: [
      "Plume résonante",
      "À la fin du tour, gagnez 1 Encre par carte encore en main (max 3).",
    ],
    en: [
      "Resonant Quill",
      "At the end of your turn, gain 1 Ink per card still in hand (max 3).",
    ],
  },
  scholars_stone: {
    fr: [
      "Pierre de l'érudit",
      "Chaque carte Attaque jouée vous donne 1 Encre.",
    ],
    en: ["Scholar's Stone", "Each Attack card played grants 1 Ink."],
  },
  serpent_scroll_seal: {
    fr: [
      "Sceau du serpent scripturaire",
      "Commencez chaque combat avec 1 Concentration et 4 Armure.",
    ],
    en: ["Serpent Scroll Seal", "Start each combat with 1 Focus and 4 Block."],
  },
  shaman_storm_totem: {
    fr: [
      "Totem d'orage du chaman",
      "Commencez chaque combat avec 6 Armure et 1 Épine.",
    ],
    en: ["Shaman Storm Totem", "Start each combat with 6 Block and 1 Thorn."],
  },
  spectral_inkwell: {
    fr: [
      "Encrier spectral",
      "À partir du tour 2, gagnez 1 Encre au début de chaque tour.",
    ],
    en: [
      "Spectral Inkwell",
      "From turn 2, gain 1 Ink at the start of each turn.",
    ],
  },
  tendril_star_knot: {
    fr: [
      "Nœud stellaire tentaculaire",
      "À partir du tour 2, au début de chaque tour, gagnez 1 Encre et ajoutez 1 Hébété à votre défausse.",
    ],
    en: [
      "Tendril Star Knot",
      "From turn 2, at the start of each turn, gain 1 Ink and add 1 Dazed to your discard pile.",
    ],
  },
  thorn_mantle: {
    fr: [
      "Manteau d'épines",
      "À partir du tour 2, gagnez 1 Épine au début de chaque tour.",
    ],
    en: [
      "Thorn Mantle",
      "From turn 2, gain 1 Thorn at the start of each turn.",
    ],
  },
  vital_flask: {
    fr: ["Flasque vitale", "Récupérez 5 PV après chaque combat."],
    en: ["Vital Flask", "Recover 5 HP after each combat."],
  },
  wadjet_emerald_eye: {
    fr: [
      "Œil d'émeraude de Wadjet",
      "Commencez chaque combat avec 1 Force et 6 Armure.",
    ],
    en: [
      "Wadjet Emerald Eye",
      "Start each combat with 1 Strength and 6 Block.",
    ],
  },
  wraith_torn_folio: {
    fr: ["Folio déchiré du spectre", "Commencez chaque combat avec 1 Force."],
    en: ["Wraith Torn Folio", "Start each combat with 1 Strength."],
  },
  wyrm_venom_signet: {
    fr: [
      "Sceau du ver venimeux",
      "Appliquez 1 Faible à tous les ennemis au début du combat.",
    ],
    en: ["Wyrm Venom Signet", "Apply 1 Weak to all enemies at combat start."],
  },
  apprentice_oak_scroll: {
    fr: [
      "Parchemin du chêne initiatique",
      "À partir du tour 2, récupérez 2 PV au début de chaque tour.",
    ],
    en: [
      "Apprentice Oak Scroll",
      "From turn 2, recover 2 HP at the start of each turn.",
    ],
  },
  beast_bog_heart: {
    fr: [
      "Cœur de la bête des marais",
      "À partir du tour 2, perdez 1 PV et gagnez 1 Énergie au début de chaque tour.",
    ],
    en: [
      "Beast Bog Heart",
      "From turn 2, lose 1 HP and gain 1 Energy at the start of each turn.",
    ],
  },
  berserker_rune_axehead: {
    fr: [
      "Tranchant runique du berserker",
      "Commencez chaque combat avec 2 Force.",
    ],
    en: ["Berserker Rune Axehead", "Start each combat with 2 Strength."],
  },
  broodling_hydra_spine: {
    fr: [
      "Épine du rejeton d'Hydre",
      "Chaque carte Attaque jouée vous donne 1 Force.",
    ],
    en: ["Broodling Hydra Spine", "Each Attack card played grants 1 Strength."],
  },
  cultist_flayed_mask: {
    fr: [
      "Masque de l'Écorché",
      "Appliquez 3 Poison à tous les ennemis au début du combat.",
    ],
    en: [
      "Cultist Flayed Mask",
      "Apply 3 Poison to all enemies at combat start.",
    ],
  },
  cursed_diacrit: {
    fr: [
      "Diacritique maudit",
      "Gagnez 1 Énergie supplémentaire par tour, mais ajoutez la Malédiction « Regret hantant » à votre défausse au début du combat.",
    ],
    en: [
      "Cursed Diacritic",
      "Gain 1 extra Energy per turn, but add the Haunting Regret Curse to your discard pile at combat start.",
    ],
  },
  einherjar_oath_band: {
    fr: [
      "Anneau de serment einherjar",
      "Commencez chaque combat avec 1 Énergie supplémentaire et 1 Concentration.",
    ],
    en: [
      "Einherjar Oath Band",
      "Start each combat with 1 extra Energy and 1 Focus.",
    ],
  },
  ember_seal: {
    fr: [
      "Sceau de braise",
      "À la fin du tour, gagnez 3 Armure par Énergie non dépensée.",
    ],
    en: [
      "Ember Seal",
      "At the end of your turn, gain 3 Block per unspent Energy.",
    ],
  },
  energy_crystal: {
    fr: [
      "Cristal d'énergie",
      "Gagnez 1 Énergie supplémentaire par tour, mais piochez 1 carte de moins par tour.",
    ],
    en: [
      "Energy Crystal",
      "Gain 1 extra Energy per turn, but draw 1 fewer card per turn.",
    ],
  },
  eternal_hourglass: {
    fr: [
      "Sablier éternel",
      "Conservez votre Énergie non dépensée d'un tour à l'autre.",
    ],
    en: ["Eternal Hourglass", "Carry unspent Energy over between turns."],
  },
  fading_grimoire: {
    fr: [
      "Grimoire fané",
      "À partir du tour 2, gagnez 1 Force au début de chaque tour.",
    ],
    en: [
      "Fading Grimoire",
      "From turn 2, gain 1 Strength at the start of each turn.",
    ],
  },
  gilded_ledger: {
    fr: [
      "Registre doré",
      "Augmente de 50 % l'or gagné en récompense de combat.",
    ],
    en: ["Gilded Ledger", "Increase gold gained from combat rewards by 50%."],
  },
  golem_pulp_core: {
    fr: ["Noyau de pâte golem", "Piochez 1 carte supplémentaire par tour."],
    en: ["Golem Pulp Core", "Draw 1 extra card per turn."],
  },
  harbinger_storm_bell: {
    fr: [
      "Cloche de tempête d'Oya",
      "Commencez chaque combat avec 1 Énergie supplémentaire et 4 Armure.",
    ],
    en: [
      "Harbinger Storm Bell",
      "Start each combat with 1 extra Energy and 4 Block.",
    ],
  },
  impundulu_thunder_plume: {
    fr: [
      "Plume de foudre d'Impundulu",
      "Chaque carte Attaque jouée inflige 1 dégât à tous les ennemis.",
    ],
    en: [
      "Impundulu Thunder Plume",
      "Each Attack card played deals 1 damage to all enemies.",
    ],
  },
  iron_codex: {
    fr: [
      "Codex de fer",
      "À la fin du tour, gagnez 1 Armure par carte encore en main.",
    ],
    en: [
      "Iron Codex",
      "At the end of your turn, gain 1 Block per card still in hand.",
    ],
  },
  menders_charm: {
    fr: [
      "Charme du guérisseur",
      "Augmente de 50 % les soins en pourcentage de PV max reçus après un combat (histoires et modificateurs).",
    ],
    en: [
      "Mender's Charm",
      "Increase by 50% the healing based on max HP received after combat (stories and modifiers).",
    ],
  },
  menders_inkwell: {
    fr: [
      "Encrier du guérisseur",
      "Chaque fois que vous dépensez de l'Encre, récupérez autant de PV.",
    ],
    en: ["Mender's Inkwell", "Whenever you spend Ink, recover that much HP."],
  },
  echoing_inkstone: {
    fr: [
      "Pierre d'encre résonante",
      "Double les dégâts, l'Armure et les autres effets chiffrés courants des cartes encrées ou à coût d'Encre, et les effets de cartes basés sur votre Encre actuelle. Ne double ni la Force, ni la pioche, ni l'Encre gagnée, ni les pouvoirs d'Encre.",
    ],
    en: [
      "Echoing Inkstone",
      "Double the damage, Block and other common numeric effects of inked cards and cards with Ink costs, and card effects that scale with current Ink. Does not double Strength, draw, Ink gained or Ink powers.",
    ],
  },
  distillers_prism: {
    fr: ["Prisme du distillateur", "Les effets des potions sont doublés."],
    en: ["Distiller's Prism", "Potion effects are doubled."],
  },
  mummy_linen_knot: {
    fr: [
      "Nœud de lin de momie",
      "Les élites commencent chaque combat avec 25 % de PV en moins.",
    ],
    en: ["Mummy Linen Knot", "Elites start combat with 25% less HP."],
  },
  omens_compass: {
    fr: [
      "Boussole des présages",
      "Les récompenses de boss proposent une relique de boss de plus parmi leurs choix.",
    ],
    en: [
      "Omen's Compass",
      "Boss rewards include one more Boss relic among their choices.",
    ],
  },
  phoenix_ash: {
    fr: [
      "Cendre de phénix",
      "Au début des tours pairs (2, 4, 6…), récupérez 4 PV.",
    ],
    en: [
      "Phoenix Ash",
      "At the start of even-numbered turns (2, 4, 6…), recover 4 HP.",
    ],
  },
  plague_carillon: {
    fr: [
      "Carillon pestilentiel",
      "Chaque carte jouée inflige 1 dégât à tous les ennemis.",
    ],
    en: ["Plague Carillon", "Each card played deals 1 damage to all enemies."],
  },
  priest_obsidian_censer: {
    fr: [
      "Encensoir d'obsidienne",
      "Commencez chaque combat avec 1 Concentration. Piochez 1 carte supplémentaire par tour.",
    ],
    en: [
      "Obsidian Censer",
      "Start each combat with 1 Focus. Draw 1 extra card per turn.",
    ],
  },
  runic_bulwark: {
    fr: [
      "Rempart runique",
      "Commencez chaque combat avec 1 Concentration et 2 Épines.",
    ],
    en: ["Runic Bulwark", "Start each combat with 1 Focus and 2 Thorns."],
  },
  spawn_void_ichor: {
    fr: [
      "Ichor de rejeton du Vide",
      "La première fois de chaque tour que jouer une carte provoque un Épuisement (Pouvoirs compris), gagnez 1 Encre.",
    ],
    en: [
      "Void Spawn Ichor",
      "The first time each turn playing a card causes an Exhaust (Powers included), gain 1 Ink.",
    ],
  },
  atlas_of_realms: {
    fr: [
      "Atlas des royaumes",
      "Lors du choix du prochain biome, choisissez parmi les 9 royaumes.",
    ],
    en: [
      "Atlas of Realms",
      "When choosing the next biome, choose from all 9 realms.",
    ],
  },
  sprite_quill_charm: {
    fr: [
      "Talisman de plume folle",
      "Commencez chaque combat avec 1 Énergie supplémentaire.",
    ],
    en: ["Sprite Quill Charm", "Start each combat with 1 extra Energy."],
  },
  surgeon_mi_go_tools: {
    fr: [
      "Instruments du chirurgien Mi-Go",
      "La première fois de chaque tour que jouer une carte provoque un Épuisement (Pouvoirs compris), récupérez 1 PV.",
    ],
    en: [
      "Mi-Go Surgeon Tools",
      "The first time each turn playing a card causes an Exhaust (Powers included), recover 1 HP.",
    ],
  },
  surgeons_quill: {
    fr: [
      "Plume du chirurgien",
      "Vous pouvez purger jusqu'à 3 fois par visite chez le marchand.",
    ],
    en: [
      "Surgeon's Quill",
      "You can Purge up to 3 times at each merchant visit.",
    ],
  },
  archivists_lens: {
    fr: [
      "Lentille de l'archiviste",
      "+2 Encre max. La première carte Pouvoir jouée de chaque combat donne 2 Concentration et pioche 2 cartes.",
    ],
    en: [
      "Archivist's Lens",
      "+2 max Ink. The first Power card played each combat grants 2 Focus and draws 2 cards.",
    ],
  },
  blood_grimoire: {
    fr: [
      "Grimoire de sang",
      "Après un combat, gagnez 1 PV max par ennemi vaincu (2 en combat d'élite), ou 5 au total contre un boss.",
    ],
    en: [
      "Blood Grimoire",
      "After combat, gain 1 max HP per enemy defeated (2 in elite fights), or 5 in total against a boss.",
    ],
  },
  cernunnos_horn: {
    fr: [
      "Corne de Cernunnos",
      "Commencez chaque combat avec 3 Épines. Terminez un tour sans Armure pour gagner 2 Épines.",
    ],
    en: [
      "Cernunnos's Horn",
      "Start each combat with 3 Thorns. End a turn without Block to gain 2 Thorns.",
    ],
  },
  dagdas_club: {
    fr: [
      "Gourdin du Dagda",
      "Commencez chaque combat avec 2 Épines. À partir du tour 2, gagnez 1 Épine par tour.",
    ],
    en: [
      "Dagda's Club",
      "Start each combat with 2 Thorns. From turn 2, gain 1 Thorn each turn.",
    ],
  },
  deathless_bone: {
    fr: [
      "Os de l'immortel",
      "+1 Énergie max, mais les ennemis commencent chaque combat avec 1 Force.",
    ],
    en: [
      "Deathless Bone",
      "+1 max Energy, but enemies start each combat with 1 Strength.",
    ],
  },
  eye_of_maat: {
    fr: [
      "Œil de Maât",
      "Première carte de chaque tour : une Attaque donne 5 Armure, une Compétence inflige 5 dégâts à tous les ennemis, un Pouvoir donne 1 Concentration.",
    ],
    en: [
      "Eye of Maat",
      "First card each turn: an Attack grants 5 Block, a Skill deals 5 damage to all enemies, a Power grants 1 Focus.",
    ],
  },
  griot_drum: {
    fr: [
      "Tambour du griot",
      "Toutes les 3 cartes jouées dans un tour, la troisième donne un bonus : 1 Force pour une Attaque, 6 Armure pour une Compétence, 2 Encre sinon.",
    ],
    en: [
      "Griot's Drum",
      "Every third card played each turn grants a bonus: 1 Strength for an Attack, 6 Block for a Skill, 2 Ink otherwise.",
    ],
  },
  guardians_seal: {
    fr: [
      "Sceau du gardien",
      "+2 Encre max. Une fois par tour, dépenser votre dernière Encre donne 1 Énergie.",
    ],
    en: [
      "Guardian's Seal",
      "+2 max Ink. Once per turn, spending your last Ink grants 1 Energy.",
    ],
  },
  hels_crown: {
    fr: [
      "Couronne de Hel",
      "Commencez chaque combat avec 1 Force. Votre première Compétence de chaque tour donne 3 Armure et 1 Épine.",
    ],
    en: [
      "Hel's Crown",
      "Start each combat with 1 Strength. Your first Skill each turn grants 3 Block and 1 Thorn.",
    ],
  },
  hydra_scale: {
    fr: [
      "Écaille de l'Hydre",
      "Commencez chaque combat avec 2 Épines. Toutes les 3 Attaques jouées dans un tour, gagnez 2 Épines.",
    ],
    en: [
      "Hydra Scale",
      "Start each combat with 2 Thorns. Every third Attack played each turn grants 2 Thorns.",
    ],
  },
  iron_binding: {
    fr: [
      "Reliure de fer",
      "Chaque carte jouée a 25 % de chances de vous donner 2 Encre. Ces valeurs s'ajoutent aux modificateurs d'expédition du même type.",
    ],
    en: [
      "Iron Binding",
      "Each card you play has a 25% chance to give you 2 Ink. This stacks with run modifiers of the same kind.",
    ],
  },
  obsidian_mirror: {
    fr: [
      "Miroir d'obsidienne",
      "La première Attaque de chaque tour applique 1 Vulnérable à sa cible unique.",
    ],
    en: [
      "Obsidian Mirror",
      "The first Attack played each turn applies 1 Vulnerable to its single target.",
    ],
  },
  quetzal_feather: {
    fr: [
      "Plume de quetzal",
      "Première carte de chaque tour : une Attaque donne 5 Armure, une Compétence 2 Encre, un Pouvoir 1 Énergie.",
    ],
    en: [
      "Quetzal Feather",
      "First card each turn: an Attack grants 5 Block, a Skill 2 Ink, a Power 1 Energy.",
    ],
  },
  shub_idol: {
    fr: [
      "Idole de Shub",
      "Commencez chaque combat avec 2 Force et 3 Encre, mais ajoutez 2 cartes Statut aléatoires à votre défausse.",
    ],
    en: [
      "Shub Idol",
      "Start each combat with 2 Strength and 3 Ink, but add 2 random Status cards to your discard pile.",
    ],
  },
  solar_disc: {
    fr: [
      "Disque solaire",
      "+1 Énergie max. À la fin du tour, convertissez jusqu'à 2 Énergie non dépensée en Encre. Votre première main de chaque combat compte 2 cartes de moins.",
    ],
    en: [
      "Solar Disc",
      "+1 max Energy. At the end of your turn, convert up to 2 unspent Energy into Ink. Your first hand of each combat has 2 fewer cards.",
    ],
  },
  stone_pendant: {
    fr: [
      "Pendentif de pierre",
      "Votre première Attaque de chaque tour donne 8 Armure si sa cible unique a tous ses PV.",
    ],
    en: [
      "Stone Pendant",
      "Your first Attack each turn grants 8 Block if its single target is at full HP.",
    ],
  },
  void_shard: {
    fr: [
      "Éclat du vide",
      "Toutes les 5 cartes jouées en combat, gagnez 2 Concentration, mais ajoutez 1 Hébété à votre défausse.",
    ],
    en: [
      "Void Shard",
      "Every fifth card played in combat grants 2 Focus, but adds 1 Dazed to your discard pile.",
    ],
  },
  weavers_thread: {
    fr: [
      "Fil du tisseur",
      "Toutes les 3 Compétences jouées dans un tour, piochez 1 carte et gagnez 2 Armure.",
    ],
    en: [
      "Weaver's Thread",
      "Every third Skill played each turn draws 1 card and grants 2 Block.",
    ],
  },
  wolf_fang: {
    fr: [
      "Croc de loup",
      "La première Attaque de chaque tour inflige 8 dégâts supplémentaires si sa cible unique a moins de la moitié de ses PV.",
    ],
    en: [
      "Wolf Fang",
      "The first Attack each turn deals 8 additional damage if its single target is below half HP.",
    ],
  },
  yaga_skull: {
    fr: [
      "Crâne de Yaga",
      "Piochez 1 carte supplémentaire par tour, mais ajoutez 1 Hébété à votre défausse tous les 3 tours.",
    ],
    en: [
      "Yaga's Skull",
      "Draw 1 extra card per turn, but add 1 Dazed to your discard pile every third turn.",
    ],
  },
  library_margin_inkpot: {
    fr: [
      "Encrier des Marges Vivantes",
      "La première Compétence de chaque tour donne 1 Encre.",
    ],
    en: ["Living Margins Inkpot", "The first Skill each turn grants 1 Ink."],
  },
  library_prep_satchel: {
    fr: [
      "Sacoche de Préparation",
      "Piochez 2 cartes supplémentaires au premier tour de chaque combat.",
    ],
    en: [
      "Prep Satchel",
      "Draw 2 extra cards on the first turn of each combat.",
    ],
  },
  library_redaction_quill: {
    fr: [
      "Plume de Rédaction",
      "Toutes les 3 Compétences jouées dans un tour, appliquez 1 Faible à tous les ennemis.",
    ],
    en: [
      "Redaction Quill",
      "Every third Skill played each turn applies 1 Weak to all enemies.",
    ],
  },
  library_archon_stamp: {
    fr: [
      "Tampon Archontique",
      "Commencez chaque combat avec 1 Concentration et 5 Armure.",
    ],
    en: ["Archon Stamp", "Start each combat with 1 Focus and 5 Block."],
  },
  library_colossus_plate: {
    fr: [
      "Plaque du Colosse",
      "Conservez 30 % de votre Armure restante d'un tour à l'autre (arrondi à l'inférieur).",
    ],
    en: [
      "Colossus Plate",
      "Keep 30% of your remaining Block between turns (rounded down).",
    ],
  },
  library_guardian_chain: {
    fr: [
      "Chaîne de Reliure Vitale",
      "À l'obtention, gagnez 12 PV max et 12 PV.",
    ],
    en: ["Guardian Chain", "On pickup, gain 12 max HP and 12 HP."],
  },
  library_archivist_eye: {
    fr: [
      "Œil de l'Archiviste",
      "Piochez 1 carte supplémentaire par tour. Commencez chaque combat avec 2 Concentration. La première Malédiction piochée après la main de départ est Épuisée.",
    ],
    en: [
      "Archivist's Eye",
      "Draw 1 extra card per turn. Start each combat with 2 Focus. The first Curse drawn after your opening hand is Exhausted.",
    ],
  },
  library_catalog_discount: {
    fr: [
      "Remise du Catalogueur",
      "Chez le marchand, purger une carte contre de l'or coûte 50 % de moins.",
    ],
    en: [
      "Cataloguer's Discount",
      "At the merchant, purging a card for gold costs 50% less.",
    ],
  },
  library_midnight_press: {
    fr: [
      "Presse de Minuit",
      "Toutes les 10 cartes jouées en combat, piochez 2 cartes et gagnez 1 Encre.",
    ],
    en: [
      "Midnight Press",
      "Every tenth card played in combat draws 2 cards and grants 1 Ink.",
    ],
  },
  viking_raider_horn: {
    fr: [
      "Cor du Pillard",
      "Si la première Attaque de chaque combat vise un seul ennemi et qu'il survit, elle lui inflige 6 dégâts supplémentaires et applique 1 Vulnérable.",
    ],
    en: [
      "Raider Horn",
      "If the first Attack of each combat targets a single enemy and it survives, it deals 6 additional damage and applies 1 Vulnerable.",
    ],
  },
  viking_frost_torc: {
    fr: [
      "Torque de Givre",
      "Les dégâts de Poison que vous subissez sont réduits de 40 %.",
    ],
    en: ["Frost Torc", "You take 40% less damage from Poison."],
  },
  viking_maiden_rune: {
    fr: [
      "Rune de la Porte-Bouclier",
      "Toutes les 3 Compétences jouées en combat, gagnez 1 Épine.",
    ],
    en: [
      "Shield-Maiden Rune",
      "Every third Skill played in combat grants 1 Thorn.",
    ],
  },
  viking_valkyrie_feather: {
    fr: [
      "Plume de Valkyrie",
      "Pour chaque ennemi vaincu en jouant une carte, piochez 1 carte (max 2 par tour).",
    ],
    en: [
      "Valkyrie Feather",
      "For each enemy defeated by playing a card, draw 1 card (max 2 per turn).",
    ],
  },
  viking_serpent_scale: {
    fr: [
      "Écaille du Serpent-Monde",
      "À partir du tour 2, gagnez 8 Armure au début du tour si vous n'avez conservé aucune Armure.",
    ],
    en: [
      "World Serpent Scale",
      "From turn 2, gain 8 Block at the start of your turn if you kept no Block.",
    ],
  },
  viking_fenrir_fang: {
    fr: [
      "Croc de Fenrir",
      "Chaque coup ennemi qui vous fait perdre des PV vous donne 1 Force (max 3 par tour).",
    ],
    en: [
      "Fenrir Fang",
      "Each enemy hit that costs you HP grants 1 Strength (max 3 per turn).",
    ],
  },
  viking_hel_signet: {
    fr: [
      "Sceau de Hel",
      "Au début du combat, appliquez 1 Vulnérable à tous les ennemis. La première Attaque de chaque tour contre une cible unique Vulnérable donne 2 Épines.",
    ],
    en: [
      "Hel Signet",
      "Apply 1 Vulnerable to all enemies at combat start. The first Attack each turn against a single Vulnerable target grants 2 Thorns.",
    ],
  },
  viking_skald_ledger: {
    fr: [
      "Registre du Skalde",
      "Après un combat, gagnez 4 or par ennemi vaincu (max 12).",
    ],
    en: [
      "Skald Ledger",
      "After combat, gain 4 gold per enemy defeated (max 12).",
    ],
  },
  viking_longship_standard: {
    fr: [
      "Étendard de Drakkar",
      "La première fois que votre main se vide en combat, gagnez 1 Énergie et piochez 2 cartes.",
    ],
    en: [
      "Longship Standard",
      "The first time your hand empties each combat, gain 1 Energy and draw 2 cards.",
    ],
  },
  greek_satyr_flute: {
    fr: [
      "Flûte de Satyre",
      "Toutes les 5 Attaques jouées dans un tour, gagnez 1 Force puis infligez votre Force à tous les ennemis.",
    ],
    en: [
      "Satyr Flute",
      "Every fifth Attack played each turn grants 1 Strength, then deals damage equal to your Strength to all enemies.",
    ],
  },
  greek_harpy_pinion: {
    fr: [
      "Rémige de Harpie",
      "Jouez 2 Compétences de suite, puis une Attaque, pour piocher 1 carte.",
    ],
    en: [
      "Harpy Pinion",
      "Play 2 Skills in a row, then an Attack, to draw 1 card.",
    ],
  },
  greek_cyclops_iris: {
    fr: [
      "Iris du Cyclope",
      "La première Attaque de chaque tour inflige 3 dégâts aux autres ennemis si sa cible unique survit.",
    ],
    en: [
      "Cyclops Iris",
      "The first Attack each turn deals 3 damage to the other enemies if its single target survives.",
    ],
  },
  greek_minotaur_labrys: {
    fr: [
      "Labrys du Minotaure",
      "Quand une carte brise toute l'Armure de sa cible, gagnez 3 Armure.",
    ],
    en: [
      "Minotaur Labrys",
      "When a card breaks all of its target's Block, gain 3 Block.",
    ],
  },
  greek_hydra_ichor: {
    fr: [
      "Ichor d'Hydre",
      "Quand une carte applique des affaiblissements à sa cible, elle lui inflige 2 dégâts par cumul appliqué.",
    ],
    en: [
      "Hydra Ichor",
      "When a card applies debuffs to its target, it deals 2 damage per stack applied.",
    ],
  },
  greek_medusa_eye: {
    fr: [
      "Œil de Méduse",
      "Les ennemis Vulnérables subissent 75 % de dégâts en plus au lieu de 50 %.",
    ],
    en: [
      "Medusa Eye",
      "Vulnerable enemies take 75% more damage instead of 50%.",
    ],
  },
  greek_hydra_heart: {
    fr: [
      "Cœur Hydriforme",
      "Pour chaque ennemi vaincu en jouant une carte, récupérez 3 PV et gagnez 1 Force.",
    ],
    en: [
      "Hydra Heart",
      "For each enemy defeated by playing a card, recover 3 HP and gain 1 Strength.",
    ],
  },
  greek_oracle_drachma: {
    fr: [
      "Drachme de l'Oracle",
      "Les récompenses de cartes offrent 1 choix supplémentaire, sauf contre les boss.",
    ],
    en: [
      "Oracle Drachma",
      "Card rewards offer 1 more choice, except from bosses.",
    ],
  },
  greek_stoa_treatise: {
    fr: [
      "Traité du Portique",
      "À la fin du tour, si vous avez au moins 6 cartes en main, gagnez 1 Énergie au tour suivant.",
    ],
    en: [
      "Stoa Treatise",
      "End your turn with at least 6 cards in hand to gain 1 Energy next turn.",
    ],
  },
  egypt_scarab_idol: {
    fr: [
      "Idole Scarabée",
      "Le Poison inflige 1 dégât de plus par cumul aux ennemis.",
    ],
    en: ["Scarab Idol", "Poison deals 1 more damage per stack to enemies."],
  },
  egypt_tomb_censer: {
    fr: [
      "Encensoir des Tombes",
      "La première Compétence de chaque tour vous rend 1 Énergie.",
    ],
    en: ["Tomb Censer", "The first Skill each turn gives back 1 Energy."],
  },
  egypt_ushabti_ward: {
    fr: [
      "Garde Ouchebti",
      "Quand une carte vous fait gagner de la Concentration, récupérez 2 PV par point gagné.",
    ],
    en: [
      "Ushabti Ward",
      "When a card makes you gain Focus, recover 2 HP per point gained.",
    ],
  },
  egypt_anubis_scale: {
    fr: [
      "Balance d'Anubis",
      "Les élites commencent chaque combat avec 20 % de PV en moins.",
    ],
    en: ["Scale of Anubis", "Elites start combat with 20% less HP."],
  },
  egypt_sekhmet_blade: {
    fr: [
      "Lame de Sekhmet",
      "La première fois de chaque tour qu'une carte jouée vainc un ennemi, gagnez 1 Énergie.",
    ],
    en: [
      "Sekhmet Blade",
      "The first time each turn a card you play defeats an enemy, gain 1 Energy.",
    ],
  },
  egypt_ra_brazier: {
    fr: [
      "Brasero de Râ",
      "Commencez chaque combat avec 1 Énergie supplémentaire. À la fin du combat, perdez 1 PV.",
    ],
    en: [
      "Ra Brazier",
      "Start each combat with 1 extra Energy. Lose 1 HP at the end of combat.",
    ],
  },
  egypt_osiris_feather: {
    fr: [
      "Plume d'Osiris",
      "Au début du combat, gagnez 15 PV max pour ce combat et récupérez 5 PV.",
    ],
    en: [
      "Osiris Feather",
      "At combat start, gain 15 max HP for this combat and recover 5 HP.",
    ],
  },
  egypt_tomb_ledger: {
    fr: [
      "Registre Funéraire",
      "Récupérez 3 PV après chaque combat, ou 7 après un combat d'élite ou de boss.",
    ],
    en: [
      "Tomb Ledger",
      "Recover 3 HP after each combat, or 7 after an elite or boss fight.",
    ],
  },
  egypt_golden_canopic: {
    fr: [
      "Canopique Doré",
      "Toutes les 5 ressources de biome gagnées en combat, gagnez-en 1 de plus. Le compte continue d'un combat à l'autre.",
    ],
    en: [
      "Golden Canopic",
      "For every 5 biome resources gained in combat, gain 1 more. The count carries over between fights.",
    ],
  },
  love_deep_one_idol: {
    fr: [
      "Idole du Profond",
      "Vous pouvez jouer les cartes Statut et Malédiction. Elles sont alors Épuisées.",
    ],
    en: [
      "Deep One Idol",
      "You can play Status and Curse cards. They are then Exhausted.",
    ],
  },
  love_star_chart: {
    fr: [
      "Carte des Étoiles Folles",
      "Toutes les 5 cartes jouées en combat, appliquez 1 Vulnérable à tous les ennemis.",
    ],
    en: [
      "Mad Star Chart",
      "Every fifth card played in combat applies 1 Vulnerable to all enemies.",
    ],
  },
  love_byakhee_wing: {
    fr: [
      "Aile de Byakhee",
      "À partir du tour 2, piochez 2 cartes supplémentaires au début du tour si vous n'avez conservé aucune carte en main.",
    ],
    en: [
      "Byakhee Wing",
      "From turn 2, draw 2 extra cards at the start of your turn if you kept no cards in hand.",
    ],
  },
  love_elder_shard: {
    fr: [
      "Éclat Ancien",
      "Commencez chaque combat avec 1 Concentration, mais aussi 1 Faible.",
    ],
    en: ["Elder Shard", "Start each combat with 1 Focus, but also 1 Weak."],
  },
  love_migo_lantern: {
    fr: [
      "Lanterne Mi-Go",
      "Vos cartes avec Épuisement (hors Pouvoirs) ont 50 % de chance d'aller dans la défausse à la place.",
    ],
    en: [
      "Mi-Go Lantern",
      "Your cards with Exhaust (not Powers) have a 50% chance to go to the discard pile instead.",
    ],
  },
  love_nyar_mask: {
    fr: [
      "Masque de Nyarlathotep",
      "Tous les 3 tours, gagnez 2 Encre et 1 Force.",
    ],
    en: [
      "Mask of Nyarlathotep",
      "Every third turn, gain 2 Ink and 1 Strength.",
    ],
  },
  love_shub_brood_core: {
    fr: [
      "Noyau de la Couvée",
      "Commencez chaque combat avec 1 Énergie supplémentaire. Piochez 1 carte supplémentaire par tour. Ajoutez 1 carte Statut aléatoire à votre défausse au début du combat.",
    ],
    en: [
      "Brood Core",
      "Start each combat with 1 extra Energy. Draw 1 extra card per turn. Add 1 random Status card to your discard pile at combat start.",
    ],
  },
  love_forbidden_contract: {
    fr: [
      "Contrat Interdit",
      "Le marchand propose 1 relique de plus, mais ses prix augmentent de 10 %.",
    ],
    en: [
      "Forbidden Contract",
      "The merchant offers 1 more relic, but prices increase by 10%.",
    ],
  },
  love_void_compass: {
    fr: [
      "Compas du Vide",
      "Les récompenses de cartes offrent 1 choix supplémentaire (sauf contre les boss), mais prendre une carte coûte 2 PV.",
    ],
    en: [
      "Void Compass",
      "Card rewards offer 1 more choice (except from bosses), but taking a card costs 2 HP.",
    ],
  },
  aztec_jaguar_fang: {
    fr: [
      "Croc du Jaguar",
      "La première Attaque de chaque tour vous rend 1 PV si sa cible unique avait déjà un effet néfaste (Poison, Faible…) et survit.",
    ],
    en: [
      "Jaguar Fang",
      "The first Attack each turn recovers 1 HP if its single target was already debuffed and survives.",
    ],
  },
  aztec_eagle_standard: {
    fr: [
      "Étendard de l'Aigle",
      "Quand une carte applique Vulnérable, gagnez 3 Armure.",
    ],
    en: ["Eagle Standard", "When a card applies Vulnerable, gain 3 Block."],
  },
  aztec_tzitzimitl_star: {
    fr: [
      "Étoile Tzitzimitl",
      "Si vous jouez au moins 4 Attaques dans un tour, gagnez 1 Énergie au tour suivant.",
    ],
    en: [
      "Tzitzimitl Star",
      "If you play at least 4 Attacks in a turn, gain 1 Energy next turn.",
    ],
  },
  aztec_quetzal_coil: {
    fr: [
      "Spire de Quetzal",
      "Quand vous êtes Vulnérable, les attaques ennemies vous infligent 25 % de dégâts en plus au lieu de 50 %.",
    ],
    en: [
      "Quetzal Coil",
      "While you are Vulnerable, enemy attacks deal 25% more damage to you instead of 50%.",
    ],
  },
  aztec_huitzil_fire: {
    fr: [
      "Feu de Huitzilopochtli",
      "La première fois de chaque combat qu'une carte jouée vainc un ennemi, gagnez 1 Force.",
    ],
    en: [
      "Fire of Huitzilopochtli",
      "The first time each combat a card you play defeats an enemy, gain 1 Strength.",
    ],
  },
  aztec_tezca_mirror: {
    fr: [
      "Miroir de Tezcatlipoca",
      "Les 5 premiers coups reçus de chaque combat renvoient 3 dégâts à l'attaquant.",
    ],
    en: [
      "Mirror of Tezcatlipoca",
      "The first 5 hits you take each combat deal 3 damage back to the attacker.",
    ],
  },
  aztec_quetzal_crown: {
    fr: [
      "Couronne du Serpent à Plumes",
      "Commencez chaque combat avec 1 Énergie supplémentaire et 1 Encre. Piochez 1 carte supplémentaire par tour. Perdez 4 PV au début du combat.",
    ],
    en: [
      "Feathered Serpent Crown",
      "Start each combat with 1 extra Energy and 1 Ink. Draw 1 extra card per turn. Lose 4 HP at combat start.",
    ],
  },
  aztec_codex_market: {
    fr: ["Trésor du Codex", "À l'obtention, gagnez 300 or."],
    en: ["Codex Treasure", "On pickup, gain 300 gold."],
  },
  aztec_blood_calendar: {
    fr: [
      "Calendrier de Sang",
      "Toutes les 12 cartes jouées en combat, récupérez 4 PV et piochez 1 carte.",
    ],
    en: [
      "Blood Calendar",
      "Every twelfth card played in combat recovers 4 HP and draws 1 card.",
    ],
  },
  celtic_sidhe_cloak: {
    fr: [
      "Manteau des Sidhes",
      "Annule les dégâts du premier coup ennemi de chaque combat (les coups des boss ne comptent pas).",
    ],
    en: [
      "Sidhe Cloak",
      "Negates the damage of the first enemy hit each combat (boss hits do not count).",
    ],
  },
  celtic_morrigan_feather: {
    fr: [
      "Plume de la Morrigane",
      "Quand une carte applique un affaiblissement, gagnez 1 Épine par cumul appliqué (max 5 par combat).",
    ],
    en: [
      "Morrigan Feather",
      "When a card applies a debuff, gain 1 Thorn per stack applied (max 5 per combat).",
    ],
  },
  celtic_briar_seed: {
    fr: [
      "Graine de Ronce",
      "Le Saignement inflige 1 dégât de plus par cumul aux ennemis.",
    ],
    en: ["Briar Seed", "Bleed deals 1 more damage per stack to enemies."],
  },
  celtic_morrigan_cauldron: {
    fr: [
      "Chaudron de la Morrigane",
      "Récupérez 8 PV après chaque combat d'élite.",
    ],
    en: ["Morrigan Cauldron", "Recover 8 HP after each elite fight."],
  },
  celtic_wild_hunt_horn: {
    fr: [
      "Cor de la Chasse Sauvage",
      "Toutes les 3 Attaques jouées dans un tour, appliquez 1 Faible à tous les ennemis.",
    ],
    en: [
      "Wild Hunt Horn",
      "Every third Attack played each turn applies 1 Weak to all enemies.",
    ],
  },
  celtic_dagda_cauldron: {
    fr: [
      "Chaudron du Dagda",
      "Si vous jouez au moins 3 Compétences dans un tour, gagnez 1 Énergie au tour suivant.",
    ],
    en: [
      "Dagda Cauldron",
      "If you play at least 3 Skills in a turn, gain 1 Energy next turn.",
    ],
  },
  celtic_cernunnos_antler: {
    fr: [
      "Ramure de Cernunnos",
      "Commencez chaque combat avec 3 Épines. Votre première Compétence de chaque tour vous rend 1 PV si vous avez des Épines.",
    ],
    en: [
      "Cernunnos Antler",
      "Start each combat with 3 Thorns. Your first Skill each turn recovers 1 HP if you have Thorns.",
    ],
  },
  celtic_grove_compass: {
    fr: [
      "Compas du Bosquet",
      "Votre première Compétence de chaque tour donne 3 Armure si vous avez des Épines.",
    ],
    en: [
      "Grove Compass",
      "Your first Skill each turn grants 3 Block if you have Thorns.",
    ],
  },
  celtic_oak_geas: {
    fr: [
      "Geis du Chêne",
      "Une fois par combat, quand une attaque vous laisse à 40 % de vos PV max ou moins, gagnez 2 Force et 8 Armure.",
    ],
    en: [
      "Oak Geas",
      "Once per combat, when an attack leaves you at 40% of your max HP or less, gain 2 Strength and 8 Block.",
    ],
  },
  russian_wolf_pelt: {
    fr: [
      "Peau de Loup Blanc",
      "Les dégâts de Saignement que vous subissez sont réduits de 40 %.",
    ],
    en: ["White Wolf Pelt", "You take 40% less damage from Bleed."],
  },
  russian_snow_charm: {
    fr: [
      "Charme des Neiges",
      "Quand jouer une carte vide votre main, piochez 1 carte (max 2 fois par tour).",
    ],
    en: [
      "Snow Charm",
      "When playing a card empties your hand, draw 1 card (max twice per turn).",
    ],
  },
  russian_rusalka_teardrop: {
    fr: [
      "Larme de Roussalka",
      "À partir du tour 2, gagnez 1 Concentration par tour dès que vous avez pioché 3 cartes (pioche de début de tour comprise).",
    ],
    en: [
      "Rusalka Teardrop",
      "From turn 2, gain 1 Focus each turn once you have drawn 3 cards (start-of-turn draw included).",
    ],
  },
  russian_koschei_needle: {
    fr: [
      "Aiguille de Kochtcheï",
      "À partir de l'étage 2, appliquez 1 Vulnérable à tous les ennemis au début du combat.",
    ],
    en: [
      "Koschei Needle",
      "From floor 2, apply 1 Vulnerable to all enemies at combat start.",
    ],
  },
  russian_domovoi_hearth: {
    fr: ["Foyer du Domovoï", "Commencez chaque combat avec 3 Encre."],
    en: ["Domovoi Hearth", "Start each combat with 3 Ink."],
  },
  russian_yaga_mortar: {
    fr: [
      "Mortier de Yaga",
      "Commencez chaque combat avec 1 Énergie supplémentaire. À la fin du tour 3, gagnez 2 Concentration, mais ajoutez le Statut « Lentille maculée » à votre défausse.",
    ],
    en: [
      "Yaga Mortar",
      "Start each combat with 1 extra Energy. At the end of turn 3, gain 2 Focus, but add the Smudged Lens Status to your discard pile.",
    ],
  },
  russian_deathless_locket: {
    fr: [
      "Pendentif Sans-Mort",
      "Une fois par combat, si vous deviez mourir, revenez à 30 % de vos PV max et gagnez 20 Armure.",
    ],
    en: [
      "Deathless Locket",
      "Once per combat, when you would die, return to 30% of your max HP and gain 20 Block.",
    ],
  },
  russian_frost_ledger: {
    fr: [
      "Registre du Gel",
      "Les soins de repos augmentent de 20 %. Au début du combat, retirez-vous Faible et Vulnérable.",
    ],
    en: [
      "Frost Ledger",
      "Rest healing increases by 20%. At combat start, remove all your Weak and Vulnerable.",
    ],
  },
  russian_midwinter_star: {
    fr: [
      "Étoile de Solstice",
      "Tous les 3 tours, gagnez 1 Énergie et piochez 1 carte.",
    ],
    en: ["Midwinter Star", "Every third turn, gain 1 Energy and draw 1 card."],
  },
  african_hyena_talisman: {
    fr: [
      "Talisman de Hyène",
      "La première Attaque de chaque tour inflige 4 dégâts supplémentaires si sa cible unique avait tous ses PV.",
    ],
    en: [
      "Hyena Talisman",
      "The first Attack each turn deals 4 additional damage if its single target was at full HP.",
    ],
  },
  african_mask_drum: {
    fr: [
      "Tambour Masqué",
      "Toutes les 3 Compétences jouées dans un tour, gagnez 1 Force.",
    ],
    en: ["Mask Drum", "Every third Skill played each turn grants 1 Strength."],
  },
  african_oracle_shell: {
    fr: [
      "Coquille de l'Oracle",
      "Commencez chaque combat avec 1 Encre et 6 Armure.",
    ],
    en: ["Oracle Shell", "Start each combat with 1 Ink and 6 Block."],
  },
  african_legba_key: {
    fr: ["Clé de Legba", "Chez le marchand, la première relance est gratuite."],
    en: ["Legba Key", "At the merchant, the first reroll is free."],
  },
  african_oya_anklet: {
    fr: [
      "Chevillère d'Oya",
      "Chaque carte jouée qui vous laisse à 0 Énergie donne 6 Armure et 1 Épine.",
    ],
    en: [
      "Oya Anklet",
      "Each card played that leaves you at 0 Energy grants 6 Block and 1 Thorn.",
    ],
  },
  african_soundiata_standard: {
    fr: [
      "Étendard de Soundiata",
      "Commencez chaque combat avec 1 Force et 1 Concentration. Piochez 1 carte supplémentaire par tour.",
    ],
    en: [
      "Soundiata Standard",
      "Start each combat with 1 Strength and 1 Focus. Draw 1 extra card per turn.",
    ],
  },
  african_anansi_weave: {
    fr: [
      "Tissage d'Anansi",
      "Toutes les 4 cartes jouées dans un tour, la prochaine Compétence du tour (4e carte comprise) donne 4 Armure et pioche 1 carte.",
    ],
    en: [
      "Anansi Weave",
      "After every fourth card played in a turn, the next Skill that turn (including the fourth card itself) grants 4 Block and draws 1 card.",
    ],
  },
  african_griot_archive: {
    fr: [
      "Archive du Griot",
      "Les combats d'élite offrent 1 choix de carte supplémentaire en récompense.",
    ],
    en: ["Griot Archive", "Elite fights offer 1 more card choice as a reward."],
  },
  african_sunbird_refrain: {
    fr: [
      "Refrain de l'Oiseau-Soleil",
      "À la 3e Attaque de chaque tour, récupérez 2 PV et piochez 1 carte.",
    ],
    en: [
      "Sunbird Refrain",
      "The 3rd Attack each turn recovers 2 HP and draws 1 card.",
    ],
  },
  global_codex_prime: {
    fr: [
      "Codex Prime",
      "Après chaque boss vaincu, gagnez pour toute l'expédition 1 Force, 1 Concentration ou 1 Encre max, au hasard.",
    ],
    en: [
      "Codex Prime",
      "After each boss defeated, gain 1 Strength, 1 Focus or 1 max Ink at random for the rest of the run.",
    ],
  },
  global_labyrinth_spiral: {
    fr: [
      "Spirale du Labyrinthe",
      "À partir du tour 2, un bonus par tour, en boucle : piochez 1 carte, puis 1 Force, puis 1 Énergie.",
    ],
    en: [
      "Labyrinth Spiral",
      "From turn 2, one bonus per turn, in a loop: draw 1 card, then 1 Strength, then 1 Energy.",
    ],
  },
  scribe_opening_glyph: {
    fr: [
      "Glyphe d'Ouverture",
      "Première carte de chaque tour : une Attaque donne 6 Armure, une Compétence donne 1 Encre. Contre un boss, vous pouvez réécrire une attaque de plus.",
    ],
    en: [
      "Opening Glyph",
      "First card each turn: an Attack grants 6 Block, a Skill grants 1 Ink. Against a boss, you can rewrite one more attack.",
    ],
  },
  scribe_last_word: {
    fr: [
      "Dernier Mot",
      "La première fois que votre main se vide dans un tour, gagnez 1 Concentration.",
    ],
    en: [
      "Last Word",
      "The first time your hand empties each turn, gain 1 Focus.",
    ],
  },
  scribe_warfolio: {
    fr: [
      "Folio de Guerre",
      "À la fin du tour, si vous avez joué au moins 4 cartes, gagnez 1 Encre et 5 Armure.",
    ],
    en: [
      "Warfolio",
      "At the end of your turn, if you played at least 4 cards, gain 1 Ink and 5 Block.",
    ],
  },
  scribe_sealed_edition: {
    fr: [
      "Édition Scellée",
      "Toutes les 6 cartes jouées en combat, gagnez 1 Énergie et piochez 1 carte.",
    ],
    en: [
      "Sealed Edition",
      "Every sixth card played in combat grants 1 Energy and draws 1 card.",
    ],
  },
  scribe_black_index: {
    fr: [
      "Index Noir",
      "Chaque tour, la première Compétence donne 1 Énergie et la première Attaque inflige 3 dégâts aux autres ennemis si sa cible unique survit.",
    ],
    en: [
      "Black Index",
      "Each turn, the first Skill grants 1 Energy and the first Attack deals 3 damage to the other enemies if its single target survives.",
    ],
  },
  bibliothecaire_margin_tabs: {
    fr: [
      "Onglets de Marge",
      "Finissez le tour avec au moins 3 cartes en main pour gagner 5 Armure. Face à un groupe de 3 ennemis ou plus, montez à 16 Armure minimum si une carte jouée ce tour a fait piocher ou archiver sans donner d'Armure.",
    ],
    en: [
      "Margin Tabs",
      "End your turn with at least 3 cards in hand to gain 5 Block. Against groups of 3 or more, raise your Block to at least 16 if a card you played this turn drew or archived a card without granting Block.",
    ],
  },
  bibliothecaire_quiet_lens: {
    fr: [
      "Lentille Silencieuse",
      "La première Compétence de chaque tour donne 1 Concentration.",
    ],
    en: ["Quiet Lens", "The first Skill each turn grants 1 Focus."],
  },
  bibliothecaire_cross_reference: {
    fr: [
      "Renvoi Croisé",
      "Toutes les 2 Compétences jouées dans un tour, piochez 1 carte.",
    ],
    en: [
      "Cross-Reference",
      "Every second Skill played each turn draws 1 card.",
    ],
  },
  bibliothecaire_restricted_index: {
    fr: [
      "Index Restreint",
      "À la 3e Compétence de chaque tour, gagnez 1 Énergie et 6 Armure.",
    ],
    en: [
      "Restricted Index",
      "The 3rd Skill each turn grants 1 Energy and 6 Block.",
    ],
  },
  bibliothecaire_grand_catalogue: {
    fr: [
      "Grand Catalogue",
      "À la fin du tour, si vous avez joué au moins 2 Compétences et gardé au moins 2 cartes en main, gagnez 1 Concentration, 4 Armure et 1 Énergie au tour suivant.",
    ],
    en: [
      "Grand Catalogue",
      "At the end of your turn, if you played at least 2 Skills and kept at least 2 cards in hand, gain 1 Focus, 4 Block and 1 Energy next turn.",
    ],
  },
  scroll_of_marginalia: {
    fr: [
      "Parchemin de Marginalia",
      "Piochez 1 carte supplémentaire par tour, mais ajoutez 1 Hébété à votre défausse au début du combat.",
    ],
    en: [
      "Scroll of Marginalia",
      "Draw 1 extra card per turn, but add 1 Dazed to your discard pile at combat start.",
    ],
  },
  bleeding_thistle: {
    fr: [
      "Chardon Sanglant",
      "La première Attaque de chaque tour donne 3 Armure. Toutes les 3 Attaques jouées dans un tour, appliquez 2 Saignement (4 tours) à tous les ennemis.",
    ],
    en: [
      "Bleeding Thistle",
      "Your first Attack each turn grants 3 Block. Every third Attack each turn applies 2 Bleed (4 turns) to all enemies.",
    ],
  },
  venom_pouch: {
    fr: [
      "Bourse de Venin",
      "À partir du tour 2, appliquez 1 Poison à tous les ennemis au début du tour. Toutes les 3 Compétences jouées dans un tour, appliquez-leur 2 Poison.",
    ],
    en: [
      "Venom Pouch",
      "From turn 2, apply 1 Poison to all enemies at the start of your turn. Every third Skill each turn applies 2 Poison to all enemies.",
    ],
  },
  arcane_reservoir: {
    fr: [
      "Réservoir Arcanique",
      "Au début des tours impairs à partir du 3e (3, 5, 7…), gagnez 2 Encre.",
    ],
    en: [
      "Arcane Reservoir",
      "At the start of odd-numbered turns from the 3rd (3, 5, 7…), gain 2 Ink.",
    ],
  },
  plague_vial: {
    fr: [
      "Fiole de Peste",
      "Au début du combat, appliquez 6 Poison à tous les ennemis. S'ils sont au moins 3, gagnez 1 Encre.",
    ],
    en: [
      "Plague Vial",
      "Apply 6 Poison to all enemies at combat start. If there are at least 3 enemies, gain 1 Ink.",
    ],
  },
  endless_codex: {
    fr: [
      "Codex Infini",
      "À la fin du tour, infligez à tous les ennemis 2 dégâts par carte piochée ce tour.",
    ],
    en: [
      "Endless Codex",
      "At the end of your turn, deal 2 damage per card drawn this turn to all enemies.",
    ],
  },
  crimson_covenant: {
    fr: [
      "Pacte Cramoisi",
      "Au début du combat, appliquez 5 Saignement (4 tours) à tous les ennemis. À partir du tour 2, appliquez-leur 1 Saignement par tour, ce qui relance la durée.",
    ],
    en: [
      "Crimson Covenant",
      "Apply 5 Bleed (4 turns) to all enemies at combat start. From turn 2, apply 1 Bleed to all enemies each turn, which restarts the duration.",
    ],
  },
  philosophers_tome: {
    fr: [
      "Tome du Philosophe",
      "+1 Énergie max. Commencez chaque combat avec 2 Force, mais ajoutez la Malédiction « Regret hantant » à votre défausse.",
    ],
    en: [
      "Philosopher's Tome",
      "+1 max Energy. Start each combat with 2 Strength, but add the Haunting Regret Curse to your discard pile.",
    ],
  },
  eternal_flow: {
    fr: [
      "Flux Éternel",
      "À partir du tour 2, un bonus par tour, en boucle : 6 Armure, puis 2 Force, puis 3 Encre.",
    ],
    en: [
      "Eternal Flow",
      "From turn 2, one bonus per turn, in a loop: 6 Block, then 2 Strength, then 3 Ink.",
    ],
  },
  venom_grimoire: {
    fr: [
      "Grimoire Venimeux",
      "Le Poison inflige 1 dégât de plus par cumul aux ennemis (s'ajoute aux autres reliques de Poison).",
    ],
    en: [
      "Venom Grimoire",
      "Poison deals 1 more damage per stack to enemies (adds to other Poison relics).",
    ],
  },
  hemorrhage_codex: {
    fr: [
      "Codex Hémorragique",
      "Le Saignement inflige 1 dégât de plus par cumul aux ennemis (s'ajoute aux autres reliques de Saignement).",
    ],
    en: [
      "Hemorrhage Codex",
      "Bleed deals 1 more damage per stack to enemies (adds to other Bleed relics).",
    ],
  },
  blank_margin: {
    fr: [
      "Marge blanche",
      "Vous pouvez réécrire une attaque de plus par combat.",
    ],
    en: ["Blank Margin", "You can rewrite one more attack per combat."],
  },
  correctors_blotter: {
    fr: [
      "Buvard du correcteur",
      "Chaque fois que vous réécrivez une attaque, gagnez 8 Armure.",
    ],
    en: [
      "Corrector's Blotter",
      "Whenever you rewrite an attack, gain 8 Block.",
    ],
  },
  nesting_doll: {
    fr: [
      "Poupée gigogne",
      "Les deux premières fois de chaque combat qu'un coup ennemi brise toute votre Armure, gagnez 8 puis 4 Armure.",
    ],
    en: [
      "Nesting Doll",
      "The first two times each combat an enemy hit breaks all your Block, gain 8 then 4 Block.",
    ],
  },
  borrowed_face: {
    fr: [
      "Visage d'emprunt",
      "Chaque carte d'un autre type que la précédente du même tour donne 2 Armure (3 fois par tour au plus).",
    ],
    en: [
      "Borrowed Face",
      "Each card of another type than the previous one in the same turn grants 2 Block (up to 3 times per turn).",
    ],
  },
  stitched_cover: {
    fr: [
      "Couverture cousue",
      "Chaque Encre dépensée donne 2 Armure (6 par tour au plus).",
    ],
    en: [
      "Stitched Cover",
      "Each Ink you spend grants 2 Block (up to 6 per turn).",
    ],
  },
  embalmers_wraps: {
    fr: [
      "Bandelettes d'embaumeur",
      "À la fin du tour, gagnez 1 Armure pour 2 Poison sur l'ennemi le plus empoisonné (6 au plus).",
    ],
    en: [
      "Embalmer's Wraps",
      "At the end of the turn, gain 1 Block per 2 Poison on the most poisoned enemy (up to 6).",
    ],
  },
  zenith_disc: {
    fr: [
      "Disque du zénith",
      "À partir du tour 2, gagnez 2 Force au début du tour si vous avez au moins autant de PV qu'au début du tour précédent.",
    ],
    en: [
      "Zenith Disc",
      "From turn 2, gain 2 Strength at the start of the turn if you have at least as many HP as when the previous turn began.",
    ],
  },
};

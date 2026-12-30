import type { Histoire } from "../schemas/meta";

/**
 * Catalogue statique des 45 Histoires de la Bibliothèque.
 * 5 histoires par biome (2 tier 1, 2 tier 2, 1 tier 3).
 * Chaque Histoire débloque un bonus permanent pour les runs suivants.
 */
export const histoireDefinitions: Histoire[] = [
  // =========================================================================
  // LIBRARY – Pages
  // =========================================================================
  {
    id: "encyclopedie_du_savoir",
    titre: "Encyclopédie du Savoir",
    biome: "LIBRARY",
    tier: 1,
    cout: { PAGES: 11 },
    prerequis: [],
    bonus: { type: "EXTRA_DRAW", value: 1 },
    description:
      "Un traité exhaustif consignant les techniques de mémorisation rapide. +1 carte piochée par tour.",
    visuel: "livre",
  },
  {
    id: "traite_de_lenergie",
    titre: "Traité de l'Encre",
    biome: "LIBRARY",
    tier: 1,
    cout: { PAGES: 16 },
    prerequis: [],
    bonus: { type: "STARTING_INK", value: 2 },
    description:
      "Un manuel sur la canalisation de l'encre. Commencez chaque combat avec 2 Encre.",
    visuel: "grimoire",
  },
  {
    id: "grimoire_des_index",
    titre: "Grimoire des Index",
    biome: "LIBRARY",
    tier: 2,
    cout: { PAGES: 30 },
    prerequis: ["encyclopedie_du_savoir"],
    bonus: { type: "EXTRA_HAND_AT_START", value: 1 },
    description:
      "Un système d'indexation occulte qui accélère la préparation au combat. Commencez chaque combat avec 1 carte supplémentaire en main.",
    visuel: "grimoire",
  },
  {
    id: "manuel_de_revision",
    titre: "Manuel de Révision",
    biome: "LIBRARY",
    tier: 2,
    cout: { PAGES: 26 },
    prerequis: ["traite_de_lenergie"],
    bonus: { type: "FREE_UPGRADE_PER_RUN" },
    description:
      "Des annotations marginales qui permettent d'améliorer une carte gratuitement avant chaque expédition.",
    visuel: "livre",
  },
  {
    id: "le_codex_infini",
    titre: "Le Codex Infini",
    biome: "LIBRARY",
    tier: 3,
    cout: { PAGES: 84, LAURIERS: 12 },
    prerequis: ["grimoire_des_index", "manuel_de_revision"],
    bonus: { type: "LOOT_LUCK", value: 1 },
    description:
      "L'œuvre maîtresse de la Bibliothèque – un codex qui se réécrit lui-même. Ses pages réordonnent les trouvailles les plus rares. +1 qualité de butin.",
    visuel: "grimoire",
  },

  // =========================================================================
  // VIKING – Runes
  // =========================================================================
  {
    id: "saga_de_ragnar",
    titre: "Saga de Ragnar",
    auteur: "Anonyme",
    biome: "VIKING",
    tier: 1,
    cout: { RUNES: 11 },
    prerequis: [],
    bonus: { type: "STARTING_STRENGTH", value: 1 },
    description:
      "Les exploits de Ragnar Lodbrok mis en vers. +1 Force au début de chaque combat.",
    visuel: "parchemin",
  },
  {
    id: "edda_des_berserkers",
    titre: "Edda des Berserkers",
    biome: "VIKING",
    tier: 1,
    cout: { RUNES: 14 },
    prerequis: [],
    bonus: { type: "EXTRA_HP", value: 15 },
    description: "Les chants sacrés des guerriers frénétiques. +15 PV max.",
    visuel: "parchemin",
  },
  {
    id: "chant_de_skald",
    titre: "Chant de Skald",
    biome: "VIKING",
    tier: 2,
    cout: { RUNES: 24 },
    prerequis: ["saga_de_ragnar"],
    bonus: { type: "ATTACK_BONUS", value: 1 },
    description:
      "Poèmes de bataille récités avant chaque assaut. +1 dégâts de base sur toutes les cartes Attaque.",
    visuel: "parchemin",
  },
  {
    id: "runes_du_valhalla",
    titre: "Runes du Valhalla",
    biome: "VIKING",
    tier: 2,
    cout: { RUNES: 30 },
    prerequis: ["edda_des_berserkers"],
    bonus: { type: "SURVIVAL_ONCE" },
    description:
      "Des runes gravées par Odin lui-même. Survivez à 1 PV une fois par expédition.",
    visuel: "tablette",
  },
  {
    id: "le_poeme_de_beowulf",
    titre: "Le Poème de Beowulf",
    biome: "VIKING",
    tier: 3,
    cout: { RUNES: 78, PAGES: 12 },
    prerequis: ["chant_de_skald", "runes_du_valhalla"],
    bonus: { type: "ELITE_RELIC_CHOICES", value: 1 },
    description:
      "L'épopée du grand héros germanique, qui rapportait un trophée de chaque monstre. Les élites proposent une relique de plus : vous en gardez une.",
    visuel: "livre",
  },

  // =========================================================================
  // GREEK – Lauriers
  // =========================================================================
  {
    id: "l_odyssee",
    titre: "L'Odyssée",
    auteur: "Homère",
    biome: "GREEK",
    tier: 1,
    cout: { LAURIERS: 11 },
    prerequis: [],
    bonus: { type: "STARTING_GOLD", value: 25 },
    description:
      "Le récit du retour d'Ulysse, plein de ruses et de richesses. +25 or de départ à chaque expédition.",
    visuel: "parchemin",
  },
  {
    id: "la_republique",
    titre: "La République",
    auteur: "Platon",
    biome: "GREEK",
    tier: 1,
    cout: { LAURIERS: 16 },
    prerequis: [],
    bonus: { type: "EXTRA_CARD_REWARD_CHOICES", value: 1 },
    description:
      "La philosophie politique de Platon appliquée au choix stratégique. +1 choix lors des récompenses de cartes, sauf contre les boss.",
    visuel: "livre",
  },
  {
    id: "les_travaux_d_heracles",
    titre: "Les Travaux d'Héraclès",
    biome: "GREEK",
    tier: 2,
    cout: { LAURIERS: 24 },
    prerequis: ["l_odyssee"],
    bonus: { type: "RELIC_DISCOUNT", value: 20 },
    description:
      "Douze épreuves qui enseignent l'art de négocier avec les dieux. Les reliques coûtent 20 % moins cher chez le marchand.",
    visuel: "parchemin",
  },
  {
    id: "hymnes_homeriques",
    titre: "Hymnes Homériques",
    auteur: "Homère",
    biome: "GREEK",
    tier: 2,
    cout: { LAURIERS: 28 },
    prerequis: ["la_republique"],
    bonus: { type: "REWARD_REROLLS", value: 2 },
    description:
      "Des hymnes aux dieux de l'Olympe dont les faveurs multiplient les choix. Relancez les récompenses de cartes deux fois de plus par combat.",
    visuel: "parchemin",
  },
  {
    id: "le_banquet",
    titre: "Le Banquet",
    auteur: "Platon",
    biome: "GREEK",
    tier: 3,
    cout: { LAURIERS: 80, PAGES: 12 },
    prerequis: ["les_travaux_d_heracles", "hymnes_homeriques"],
    bonus: { type: "ALLY_SLOTS", value: 1 },
    description:
      "Le dialogue sur l'amour et la sagesse. +1 emplacement allié supplémentaire.",
    visuel: "livre",
  },

  // =========================================================================
  // EGYPTIAN – Glyphes
  // =========================================================================
  {
    id: "livre_des_morts",
    titre: "Livre des Morts",
    biome: "EGYPTIAN",
    tier: 1,
    cout: { GLYPHES: 11 },
    prerequis: [],
    bonus: { type: "EXTRA_HP", value: 10 },
    description:
      "Le guide égyptien de l'au-delà, riche en formules de protection. +10 PV max.",
    visuel: "parchemin",
  },
  {
    id: "hymne_a_re",
    titre: "Hymne à Rê",
    biome: "EGYPTIAN",
    tier: 1,
    cout: { GLYPHES: 16 },
    prerequis: [],
    bonus: { type: "HEAL_AFTER_COMBAT_FLAT", value: 3 },
    description:
      "Un hymne au dieu soleil qui régénère l'énergie vitale. Récupérez 3 PV après chaque combat.",
    visuel: "tablette",
  },
  {
    id: "textes_des_pyramides",
    titre: "Textes des Pyramides",
    biome: "EGYPTIAN",
    tier: 2,
    cout: { GLYPHES: 30 },
    prerequis: ["livre_des_morts"],
    bonus: { type: "UNLOCK_POWER_SLOT", slot: 2 },
    description:
      "Les plus anciens textes religieux de l'humanité, gravés dans la pierre. Débloque le deuxième pouvoir de votre personnage.",
    visuel: "tablette",
  },
  {
    id: "papyrus_d_ani",
    titre: "Papyrus d'Ani",
    biome: "EGYPTIAN",
    tier: 2,
    cout: { GLYPHES: 26 },
    prerequis: ["hymne_a_re"],
    bonus: { type: "EXTRA_INK_MAX", value: 1 },
    description:
      "Le papyrus funéraire d’Ani conserve l’encre des scribes. Votre réserve d’Encre maximale augmente de 1.",
    visuel: "parchemin",
  },
  {
    id: "le_rituel_du_soleil",
    titre: "Le Rituel du Soleil",
    biome: "EGYPTIAN",
    tier: 3,
    cout: { GLYPHES: 40, PAGES: 14 },
    prerequis: ["textes_des_pyramides"],
    bonus: { type: "UNLOCK_POWER_SLOT", slot: 3 },
    description:
      "Le rituel secret qui permet de sceller la réalité elle-même. Débloque le troisième pouvoir de votre personnage.",
    visuel: "tablette",
  },

  // =========================================================================
  // AZTEC – Obsidienne
  // =========================================================================
  {
    id: "codex_fejerváry",
    titre: "Codex Féjerváry",
    biome: "AZTEC",
    tier: 1,
    cout: { OBSIDIENNE: 11 },
    prerequis: [],
    bonus: { type: "EXTRA_HP", value: 10 },
    description:
      "Le codex divinatoire aztèque, source de résistance corporelle. +10 PV max.",
    visuel: "tablette",
  },
  {
    id: "calendrier_de_pierre",
    titre: "Calendrier de Pierre",
    biome: "AZTEC",
    tier: 1,
    cout: { OBSIDIENNE: 14 },
    prerequis: [],
    bonus: { type: "HEAL_AFTER_COMBAT_FLAT", value: 3 },
    description:
      "La Piedra del Sol révèle les cycles de régénération. Récupérez 3 PV après chaque combat.",
    visuel: "tablette",
  },
  {
    id: "chant_de_quetzalcoatl",
    titre: "Chant de Quetzalcoatl",
    biome: "AZTEC",
    tier: 2,
    cout: { OBSIDIENNE: 22 },
    prerequis: ["codex_fejerváry"],
    bonus: { type: "COSTLY_CARD_DISCOUNT", value: 1 },
    description:
      "L'hymne au Serpent à Plumes, qui allège les plus lourds efforts. La première carte à 3 Énergie ou plus de chaque combat coûte 1 Énergie de moins.",
    visuel: "parchemin",
  },
  {
    id: "rite_du_soleil_noir",
    titre: "Rite du Soleil Noir",
    biome: "AZTEC",
    tier: 2,
    cout: { OBSIDIENNE: 24 },
    prerequis: ["calendrier_de_pierre"],
    bonus: { type: "CARD_REFUSAL_GOLD", value: 8 },
    description:
      "Le rituel qui honore Tezcatlipoca, maître du miroir sombre, à qui rien ne s'offre pour rien. Refuser une récompense de cartes rapporte 8 or.",
    visuel: "tablette",
  },
  {
    id: "le_sacrifice_cosmique",
    titre: "Le Sacrifice Cosmique",
    biome: "AZTEC",
    tier: 3,
    cout: { OBSIDIENNE: 76, RUNES: 10 },
    prerequis: ["chant_de_quetzalcoatl", "rite_du_soleil_noir"],
    bonus: { type: "STARTING_CARD_REMOVAL" },
    description:
      "Le sacrifice ultime qui maintient le soleil en mouvement. Vous pouvez retirer une carte de votre deck au début de chaque expédition.",
    visuel: "tablette",
  },

  // =========================================================================
  // LOVECRAFTIAN – Fragments
  // =========================================================================
  {
    id: "necronomicon_fragment",
    titre: "Necronomicon (fragment)",
    auteur: "Abdul Alhazred",
    biome: "LOVECRAFTIAN",
    tier: 1,
    cout: { FRAGMENTS: 16 },
    prerequis: [],
    bonus: { type: "EXTRA_INK_MAX", value: 1 },
    description:
      "Un fragment du livre maudit, dont les marges boivent plus d'encre qu'elles ne devraient. +1 Encre max.",
    visuel: "grimoire",
  },
  {
    id: "journal_de_miskatonic",
    titre: "Journal de Miskatonic",
    biome: "LOVECRAFTIAN",
    tier: 1,
    cout: { FRAGMENTS: 14 },
    prerequis: [],
    bonus: { type: "STARTING_UNCOMMON_CARD_CHOICE" },
    description:
      "Les notes d'un chercheur de l'université de Miskatonic. Commencez chaque expédition avec un choix parmi 3 cartes inhabituelles.",
    visuel: "livre",
  },
  {
    id: "cultes_innommables",
    titre: "Cultes Innommables",
    auteur: "Von Junzt",
    biome: "LOVECRAFTIAN",
    tier: 2,
    cout: { FRAGMENTS: 28 },
    prerequis: ["necronomicon_fragment"],
    bonus: { type: "STARTING_FOCUS", value: 1 },
    description:
      "Le traité secret sur les cultes anciens. Commencez chaque combat avec 1 Concentration.",
    visuel: "grimoire",
  },
  {
    id: "mondes_sans_nom",
    titre: "Mondes Sans Nom",
    biome: "LOVECRAFTIAN",
    tier: 2,
    cout: { FRAGMENTS: 30 },
    prerequis: ["journal_de_miskatonic"],
    bonus: { type: "REWARD_REROLLS", value: 1 },
    description:
      "Une révélation sur les fils parallèles du destin. Relancez les récompenses de cartes une fois de plus par combat.",
    visuel: "grimoire",
  },
  {
    id: "le_signe_des_anciens",
    titre: "Le Signe des Anciens",
    biome: "LOVECRAFTIAN",
    tier: 3,
    cout: { FRAGMENTS: 78, GLYPHES: 10 },
    prerequis: ["cultes_innommables", "mondes_sans_nom"],
    bonus: { type: "LOOT_LUCK", value: 1 },
    description:
      "Le signe mystique qui attire les trésors du cosmos vers celui qui le porte. +1 qualité de butin.",
    visuel: "tablette",
  },

  // =========================================================================
  // CELTIC – Ambre
  // =========================================================================
  {
    id: "mabinogion",
    titre: "Mabinogion",
    biome: "CELTIC",
    tier: 1,
    cout: { AMBRE: 11 },
    prerequis: [],
    bonus: { type: "HEAL_AFTER_COMBAT_FLAT", value: 3 },
    description:
      "Les contes gallois de la Première Branche, symboles de renaissance. Récupérez 3 PV après chaque combat.",
    visuel: "parchemin",
  },
  {
    id: "cycle_d_ulster",
    titre: "Cycle d'Ulster",
    biome: "CELTIC",
    tier: 1,
    cout: { AMBRE: 14 },
    prerequis: [],
    bonus: { type: "STARTING_REGEN", value: 1 },
    description:
      "Les épopées du héros Cú Chulainn, champion de l'Ulster. Récupérez 1 PV au début de chaque tour.",
    visuel: "parchemin",
  },
  {
    id: "taliesin",
    titre: "Taliesin",
    biome: "CELTIC",
    tier: 2,
    cout: { AMBRE: 22 },
    prerequis: ["mabinogion"],
    bonus: { type: "FIRST_INK_DISCOUNT", value: 1 },
    description:
      "Les poèmes du barde légendaire Taliesin, écrits d'un seul trait. La première carte jouée avec de l'Encre à chaque combat coûte 1 Encre de moins.",
    visuel: "livre",
  },
  {
    id: "les_triades_galloises",
    titre: "Les Triades Galloises",
    biome: "CELTIC",
    tier: 2,
    cout: { AMBRE: 26 },
    prerequis: ["cycle_d_ulster"],
    bonus: { type: "REALM_CHOICES", value: 1 },
    description:
      "Sagesse traditionnelle galloise, où tout va par trois. Vous choisissez le monde suivant parmi trois au lieu de deux.",
    visuel: "tablette",
  },
  {
    id: "le_chaudron_de_dagda",
    titre: "Le Chaudron de Dagda",
    biome: "CELTIC",
    tier: 3,
    cout: { AMBRE: 74, OBSIDIENNE: 10 },
    prerequis: ["taliesin", "les_triades_galloises"],
    bonus: { type: "HEAL_AFTER_ELITE_OR_BOSS", value: 10 },
    description:
      "Le chaudron magique récompense les combats les plus difficiles. Récupérez 10 % de vos PV max après une victoire contre une élite ou un boss.",
    visuel: "grimoire",
  },

  // =========================================================================
  // RUSSIAN – Sceaux
  // =========================================================================
  {
    id: "byliny_de_ilya",
    titre: "Byliny de Ilya",
    biome: "RUSSIAN",
    tier: 1,
    cout: { SCEAUX: 11 },
    prerequis: [],
    bonus: { type: "EXTRA_HP", value: 12 },
    description:
      "Les chants héroïques d'Ilya Mouromets, héros du peuple russe. +12 PV max.",
    visuel: "parchemin",
  },
  {
    id: "contes_de_baba_yaga",
    titre: "Contes de Baba Yaga",
    biome: "RUSSIAN",
    tier: 1,
    cout: { SCEAUX: 14 },
    prerequis: [],
    bonus: { type: "STARTING_ITEMS", value: 1 },
    description:
      "Les contes de la sorcière de la forêt russe, qui ne laisse personne partir les mains vides. Commencez chaque expédition avec un objet au hasard.",
    visuel: "livre",
  },
  {
    id: "l_oiseau_de_feu",
    titre: "L'Oiseau de Feu",
    biome: "RUSSIAN",
    tier: 2,
    cout: { SCEAUX: 22 },
    prerequis: ["byliny_de_ilya"],
    bonus: { type: "STARTING_GOLD", value: 30 },
    description:
      "Le conte de la capture de l'oiseau mythique, porteur de richesses. +30 or de départ à chaque expédition.",
    visuel: "parchemin",
  },
  {
    id: "domovoi",
    titre: "Domovoi",
    biome: "RUSSIAN",
    tier: 2,
    cout: { SCEAUX: 22 },
    prerequis: ["contes_de_baba_yaga"],
    bonus: { type: "START_OPTIONS", value: 1 },
    description:
      "Les rituels pour s'attirer les faveurs de l'esprit protecteur du foyer, qui conseille avant chaque voyage. Une option de départ de plus vous est proposée.",
    visuel: "livre",
  },
  {
    id: "le_grand_livre_des_sorts",
    titre: "Le Grand Livre des Sorts",
    biome: "RUSSIAN",
    tier: 3,
    cout: { SCEAUX: 74, AMBRE: 10 },
    prerequis: ["l_oiseau_de_feu", "domovoi"],
    bonus: { type: "LOOT_LUCK", value: 1 },
    description:
      "Le grimoire interdit de la tradition russe. Ses marges cachent des chemins vers les récompenses les plus rares. +1 qualité de butin.",
    visuel: "grimoire",
  },

  // =========================================================================
  // AFRICAN – Masques
  // =========================================================================
  {
    id: "epopee_de_soundiata",
    titre: "Épopée de Soundiata",
    biome: "AFRICAN",
    tier: 1,
    cout: { MASQUES: 11 },
    prerequis: [],
    bonus: { type: "ALLY_SLOTS", value: 1 },
    description:
      "L'épopée fondatrice de l'Empire du Mali. Débloque le système d'alliés (1 emplacement).",
    visuel: "parchemin",
  },
  {
    id: "contes_d_anansi",
    titre: "Contes d'Anansi",
    biome: "AFRICAN",
    tier: 1,
    cout: { MASQUES: 14 },
    prerequis: [],
    bonus: { type: "LOOT_LUCK", value: 1 },
    description:
      "Les ruses de l'araignée trickster, maître des histoires. +1 qualité de butin.",
    visuel: "livre",
  },
  {
    id: "rites_de_passage",
    titre: "Rites de Passage",
    biome: "AFRICAN",
    tier: 2,
    cout: { MASQUES: 22 },
    prerequis: ["epopee_de_soundiata"],
    bonus: { type: "ALLY_HP", value: 6 },
    description:
      "Les rituels initiatiques de nombreuses cultures africaines, qui endurcissent ceux qui vous suivent. Vos alliés ont +6 PV max.",
    visuel: "tablette",
  },
  {
    id: "masque_de_legba",
    titre: "Masque de Légba",
    biome: "AFRICAN",
    tier: 2,
    cout: { MASQUES: 24 },
    prerequis: ["contes_d_anansi"],
    bonus: { type: "STARTING_STRENGTH", value: 1 },
    description:
      "Le masque du dieu carrefour Légba, maître des chemins. +1 Force de départ.",
    visuel: "tablette",
  },
  {
    id: "le_griot_immortel",
    titre: "Le Griot Immortel",
    biome: "AFRICAN",
    tier: 3,
    cout: { MASQUES: 80, LAURIERS: 10 },
    prerequis: ["rites_de_passage", "masque_de_legba"],
    bonus: { type: "ALLY_SLOTS", value: 1 },
    description:
      "La mémoire vivante de toutes les traditions africaines. +1 emplacement allié (max 3) et les alliés ont 25 % de PV supplémentaires.",
    visuel: "grimoire",
  },
];

/** The only ally story open from the start: it is what brings allies in. */
export const FIRST_ALLY_STORY = histoireDefinitions.find(
  (h) => h.bonus.type === "ALLY_SLOTS" && h.prerequis.length === 0
)!;

export function buildHistoireDefsMap(): Map<string, Histoire> {
  return new Map(histoireDefinitions.map((h) => [h.id, h]));
}

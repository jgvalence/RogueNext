export interface RelicUnlockRequirementData {
  totalRuns?: number;
  wonRuns?: number;
  winsByDifficulty?: Record<string, number>;
  characterWinsByDifficulty?: {
    characterId: string;
    difficulty: number;
    count?: number;
  };
  bestGoldInSingleRun?: number;
  enemyKills?: {
    enemyId: string;
    count: number;
  };
}

/**
 * A relic missing from this list, and without a source boss, is available from
 * the first run. An ordinary enemy or an elite has one reward to earn: a relic
 * here, or its own card, in which case its relic is available from the start.
 */
export const RELIC_UNLOCK_REQUIREMENTS_FROM_DOC: Record<
  string,
  RelicUnlockRequirementData
> = {
  colossus_tome_plate: { enemyKills: { count: 5, enemyId: "tome_colossus" } },
  giant_baobab_seed: { enemyKills: { count: 15, enemyId: "baobab_giant" } },
  slime_ink_vial: { enemyKills: { count: 15, enemyId: "ink_slime" } },
  apep_shadow_scale: { enemyKills: { count: 15, enemyId: "apep_scion" } },
  archon_ink_crown: { enemyKills: { count: 5, enemyId: "ink_archon" } },
  automaton_bronze_gear: {
    enemyKills: { count: 15, enemyId: "bronze_automaton" },
  },
  cossack_iron_spur: { enemyKills: { count: 15, enemyId: "iron_cossack" } },
  guard_czar_medal: { enemyKills: { count: 15, enemyId: "czar_guard" } },
  guardian_dune_amulet: { enemyKills: { count: 15, enemyId: "sand_guardian" } },
  hound_amber_fang: { enemyKills: { count: 15, enemyId: "amber_hound" } },
  idol_sun_fragment: { enemyKills: { count: 15, enemyId: "stone_idol" } },
  kikimora_night_lantern: { enemyKills: { count: 15, enemyId: "kikimora" } },
  lamia_veil: { enemyKills: { count: 15, enemyId: "lamia" } },
  serpent_scroll_seal: { enemyKills: { count: 15, enemyId: "scroll_serpent" } },
  shaman_storm_totem: { enemyKills: { count: 15, enemyId: "rune_shaman" } },
  tendril_star_knot: { enemyKills: { count: 15, enemyId: "void_tendril" } },
  wadjet_emerald_eye: { enemyKills: { count: 15, enemyId: "wadjet_guardian" } },
  wraith_torn_folio: { enemyKills: { count: 15, enemyId: "tome_wraith" } },
  wyrm_venom_signet: { enemyKills: { count: 5, enemyId: "venom_wyrm" } },
  apprentice_oak_scroll: {
    enemyKills: { count: 15, enemyId: "druid_apprentice" },
  },
  beast_bog_heart: { enemyKills: { count: 15, enemyId: "bog_beast" } },
  berserker_rune_axehead: {
    enemyKills: { count: 15, enemyId: "rune_berserker" },
  },
  broodling_hydra_spine: {
    enemyKills: { count: 5, enemyId: "lernaean_broodling" },
  },
  cultist_flayed_mask: { enemyKills: { count: 15, enemyId: "flayed_cultist" } },
  einherjar_oath_band: { enemyKills: { count: 15, enemyId: "einherjar" } },
  golem_pulp_core: { enemyKills: { count: 15, enemyId: "paper_golem" } },
  harbinger_storm_bell: { enemyKills: { count: 5, enemyId: "oya_harbinger" } },
  impundulu_thunder_plume: { enemyKills: { count: 15, enemyId: "impundulu" } },
  mummy_linen_knot: { enemyKills: { count: 15, enemyId: "mummy_knight" } },
  priest_obsidian_censer: {
    enemyKills: { count: 15, enemyId: "obsidian_priest" },
  },
  spawn_void_ichor: { enemyKills: { count: 15, enemyId: "shoggoth_spawn" } },
  sprite_quill_charm: { enemyKills: { count: 15, enemyId: "quill_sprite" } },
  surgeon_mi_go_tools: { enemyKills: { count: 5, enemyId: "mi_go_surgeon" } },
  archivists_lens: { enemyKills: { count: 3, enemyId: "the_archivist" } },
  cernunnos_horn: { enemyKills: { count: 3, enemyId: "cernunnos_shade" } },
  dagdas_club: { enemyKills: { count: 3, enemyId: "dagda_shadow" } },
  deathless_bone: { enemyKills: { count: 3, enemyId: "koschei_deathless" } },
  eye_of_maat: { enemyKills: { count: 3, enemyId: "osiris_judgment" } },
  griot_drum: { enemyKills: { count: 3, enemyId: "soundiata_spirit" } },
  guardians_seal: { enemyKills: { count: 3, enemyId: "chapter_guardian" } },
  hels_crown: { enemyKills: { count: 3, enemyId: "hel_queen" } },
  hydra_scale: { enemyKills: { count: 3, enemyId: "hydra_aspect" } },
  obsidian_mirror: { enemyKills: { count: 3, enemyId: "tezcatlipoca_echo" } },
  quetzal_feather: { enemyKills: { count: 3, enemyId: "quetzalcoatl_wrath" } },
  shub_idol: { enemyKills: { count: 3, enemyId: "shub_spawn" } },
  solar_disc: { enemyKills: { count: 3, enemyId: "ra_avatar" } },
  stone_pendant: { enemyKills: { count: 3, enemyId: "medusa" } },
  void_shard: { enemyKills: { count: 3, enemyId: "nyarlathotep_shard" } },
  weavers_thread: { enemyKills: { count: 3, enemyId: "anansi_weaver" } },
  wolf_fang: { enemyKills: { count: 3, enemyId: "fenrir" } },
  yaga_skull: { enemyKills: { count: 3, enemyId: "baba_yaga_hut" } },
  library_margin_inkpot: { wonRuns: 1 },
  library_prep_satchel: { winsByDifficulty: { "1": 1 } },
  library_redaction_quill: { wonRuns: 3 },
  library_archon_stamp: { winsByDifficulty: { "2": 1 } },
  library_colossus_plate: { winsByDifficulty: { "3": 1 } },
  library_guardian_chain: { winsByDifficulty: { "4": 1 } },
  library_archivist_eye: { winsByDifficulty: { "5": 1 } },
  library_catalog_discount: { wonRuns: 2 },
  library_midnight_press: { wonRuns: 3 },
  viking_fenrir_fang: { enemyKills: { count: 3, enemyId: "fenrir" } },
  viking_hel_signet: { enemyKills: { count: 3, enemyId: "hel_queen" } },
  viking_skald_ledger: { totalRuns: 6 },
  viking_longship_standard: { winsByDifficulty: { "2": 1 } },
  greek_hydra_ichor: {
    enemyKills: { count: 5, enemyId: "lernaean_broodling" },
  },
  greek_medusa_eye: { enemyKills: { count: 3, enemyId: "medusa" } },
  greek_hydra_heart: { enemyKills: { count: 3, enemyId: "hydra_aspect" } },
  greek_oracle_drachma: { winsByDifficulty: { "1": 1 } },
  greek_stoa_treatise: { wonRuns: 4 },
  egypt_ra_brazier: { enemyKills: { count: 3, enemyId: "ra_avatar" } },
  egypt_osiris_feather: {
    enemyKills: { count: 3, enemyId: "osiris_judgment" },
  },
  egypt_tomb_ledger: { totalRuns: 6 },
  egypt_golden_canopic: { bestGoldInSingleRun: 240 },
  love_migo_lantern: { enemyKills: { count: 5, enemyId: "mi_go_surgeon" } },
  love_nyar_mask: { enemyKills: { count: 3, enemyId: "nyarlathotep_shard" } },
  love_shub_brood_core: { enemyKills: { count: 3, enemyId: "shub_spawn" } },
  love_forbidden_contract: { wonRuns: 5 },
  love_void_compass: { winsByDifficulty: { "3": 1 } },
  aztec_tezca_mirror: {
    enemyKills: { count: 3, enemyId: "tezcatlipoca_echo" },
  },
  aztec_quetzal_crown: {
    enemyKills: { count: 3, enemyId: "quetzalcoatl_wrath" },
  },
  aztec_codex_market: { totalRuns: 8 },
  aztec_blood_calendar: { wonRuns: 4 },
  celtic_dagda_cauldron: { enemyKills: { count: 3, enemyId: "dagda_shadow" } },
  celtic_cernunnos_antler: {
    enemyKills: { count: 3, enemyId: "cernunnos_shade" },
  },
  celtic_grove_compass: { totalRuns: 7 },
  celtic_oak_geas: { winsByDifficulty: { "2": 1 } },
  russian_yaga_mortar: { enemyKills: { count: 3, enemyId: "baba_yaga_hut" } },
  russian_deathless_locket: {
    enemyKills: { count: 3, enemyId: "koschei_deathless" },
  },
  russian_frost_ledger: { totalRuns: 6 },
  russian_midwinter_star: { winsByDifficulty: { "3": 1 } },
  african_oya_anklet: { enemyKills: { count: 5, enemyId: "oya_harbinger" } },
  african_soundiata_standard: {
    enemyKills: { count: 3, enemyId: "soundiata_spirit" },
  },
  african_anansi_weave: { enemyKills: { count: 3, enemyId: "anansi_weaver" } },
  african_griot_archive: { wonRuns: 3 },
  african_sunbird_refrain: { wonRuns: 4 },
  global_codex_prime: { wonRuns: 10, winsByDifficulty: { "4": 1 } },
  global_labyrinth_spiral: {
    bestGoldInSingleRun: 400,
    winsByDifficulty: { "5": 1 },
  },
  // Enemies met from D3 on.
  nesting_doll: { enemyKills: { count: 5, enemyId: "iron_matryoshka" } },
  borrowed_face: { enemyKills: { count: 5, enemyId: "changeling" } },
  stitched_cover: { enemyKills: { count: 5, enemyId: "bookbinder" } },
  embalmers_wraps: { enemyKills: { count: 5, enemyId: "embalmer" } },
  zenith_disc: { enemyKills: { count: 5, enemyId: "sun_bearer" } },
  venom_grimoire: {
    characterWinsByDifficulty: { characterId: "griot", difficulty: 1 },
  },
  venom_pouch: {
    characterWinsByDifficulty: { characterId: "griot", difficulty: 2 },
  },
  plague_vial: {
    characterWinsByDifficulty: { characterId: "griot", difficulty: 3 },
  },
  crimson_covenant: {
    characterWinsByDifficulty: { characterId: "griot", difficulty: 4 },
  },
  hemorrhage_codex: {
    characterWinsByDifficulty: { characterId: "griot", difficulty: 5 },
  },
  cursed_diacrit: {
    characterWinsByDifficulty: { characterId: "fou", difficulty: 1 },
  },
  arcane_reservoir: {
    characterWinsByDifficulty: { characterId: "fou", difficulty: 2 },
  },
  endless_codex: {
    characterWinsByDifficulty: { characterId: "fou", difficulty: 3 },
  },
  philosophers_tome: {
    characterWinsByDifficulty: { characterId: "fou", difficulty: 4 },
  },
  eternal_flow: {
    characterWinsByDifficulty: { characterId: "fou", difficulty: 5 },
  },
  ink_stamp: {
    characterWinsByDifficulty: { characterId: "scribe", difficulty: 1 },
  },
  scribe_last_word: {
    characterWinsByDifficulty: { characterId: "scribe", difficulty: 2 },
  },
  scribe_warfolio: {
    characterWinsByDifficulty: { characterId: "scribe", difficulty: 3 },
  },
  scribe_sealed_edition: {
    characterWinsByDifficulty: { characterId: "scribe", difficulty: 4 },
  },
  scribe_black_index: {
    characterWinsByDifficulty: { characterId: "scribe", difficulty: 5 },
  },
  bookmark: {
    characterWinsByDifficulty: {
      characterId: "bibliothecaire",
      difficulty: 1,
    },
  },
  bibliothecaire_quiet_lens: {
    characterWinsByDifficulty: {
      characterId: "bibliothecaire",
      difficulty: 2,
    },
  },
  bibliothecaire_cross_reference: {
    characterWinsByDifficulty: {
      characterId: "bibliothecaire",
      difficulty: 3,
    },
  },
  bibliothecaire_restricted_index: {
    characterWinsByDifficulty: {
      characterId: "bibliothecaire",
      difficulty: 4,
    },
  },
  bibliothecaire_grand_catalogue: {
    characterWinsByDifficulty: {
      characterId: "bibliothecaire",
      difficulty: 5,
    },
  },
};

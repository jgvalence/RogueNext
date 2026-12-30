import type { Effect } from "../schemas/effects";
import type { EnemyAbility } from "../schemas/entities";

/*
 * Attacks of their own for the enemies, in place of the ones they shared. Each
 * keeps the slot of the attack it replaces, so a fight saved in the middle of a
 * turn still announces a valid one, and its answer to the hero's allies.
 */

type Signature = { name: string; fr: string; effects: Effect[] };

const hit = (value: number): Effect => ({ type: "DAMAGE", value });
const hits = (times: number, value: number): Effect[] =>
  Array.from({ length: times }, () => hit(value));
/** Poison has no duration: it only loses 1 stack a turn. */
const DEBUFF_TURNS = { WEAK: 2, VULNERABLE: 2, BLEED: 3, POISON: undefined };
const mark = (buff: keyof typeof DEBUFF_TURNS, value: number): Effect => {
  const duration = DEBUFF_TURNS[buff];
  return {
    type: "APPLY_DEBUFF",
    value,
    buff,
    ...(duration === undefined ? {} : { duration }),
  };
};
const curse = (cardId: string): Effect => ({
  type: "ADD_CARD_TO_DISCARD",
  value: 1,
  cardId,
});
const freeze: Effect = { type: "FREEZE_HAND_CARDS", value: 1 };
const lessDraw: Effect = { type: "REDUCE_DRAW_THIS_TURN", value: 1 };
const costlier: Effect = { type: "INCREASE_CARD_COST_THIS_TURN", value: 1 };
const noPower: Effect = { type: "DISABLE_INK_POWER_THIS_TURN", value: 1 };
const drain = (value: number): Effect => ({ type: "DRAIN_INK", value });
const guard = (value: number): Effect => ({ type: "BLOCK", value });
const heal = (value: number): Effect => ({ type: "HEAL", value });

/** First the attack that replaces Dominion Sweep, then Ally Reckoning. */
const BOSS_ATTACKS: Record<string, [Signature, Signature]> = {
  chapter_guardian: [
    {
      name: "Forced Binding",
      fr: "Reliure forcée",
      effects: [hit(10), costlier],
    },
    { name: "Torn Page", fr: "Page arrachée", effects: [hit(13), lessDraw] },
  ],
  the_archivist: [
    { name: "Under Seal", fr: "Mise sous scellés", effects: [hit(13), freeze] },
    { name: "Stocktaking", fr: "Inventaire", effects: [hit(14), drain(3)] },
  ],
  fenrir: [
    { name: "Gleipnir Broken", fr: "Gleipnir rompu", effects: [hit(18)] },
    { name: "The Chase", fr: "Traque", effects: [hit(12), mark("BLEED", 3)] },
  ],
  hel_queen: [
    {
      name: "Breath of the Dead",
      fr: "Souffle des morts",
      effects: [hit(14), curse("dazed")],
    },
    {
      name: "Bridge of Ice",
      fr: "Pont de glace",
      effects: [hit(13), lessDraw],
    },
  ],
  medusa: [
    {
      name: "Crown of Snakes",
      fr: "Couronne de serpents",
      effects: hits(3, 6),
    },
    { name: "Fleeting Gaze", fr: "Regard fuyant", effects: [hit(12), freeze] },
  ],
  hydra_aspect: [
    { name: "Ravenous Heads", fr: "Têtes voraces", effects: hits(2, 9) },
    {
      name: "Venom Tide",
      fr: "Marée de venin",
      effects: [hit(9), mark("POISON", 5)],
    },
  ],
  ra_avatar: [
    { name: "Zenith", fr: "Zénith", effects: [hit(16), mark("WEAK", 1)] },
    {
      name: "Solar Barque",
      fr: "Barque solaire",
      effects: [hit(11), guard(10)],
    },
  ],
  osiris_judgment: [
    {
      name: "Weighing of the Ink",
      fr: "Pesée de l'encre",
      effects: [hit(14), drain(3)],
    },
    {
      name: "Flood of the Nile",
      fr: "Crue du Nil",
      effects: [hit(10), mark("POISON", 5)],
    },
  ],
  nyarlathotep_shard: [
    {
      name: "Thousand Shapes",
      fr: "Mille formes",
      effects: [hit(14), curse("shrouded_omen")],
    },
    { name: "Crawling Void", fr: "Vide rampant", effects: [hit(13), lessDraw] },
  ],
  shub_spawn: [
    {
      name: "Thousand Young",
      fr: "Mille petits",
      effects: [...hits(2, 7), mark("POISON", 3)],
    },
    { name: "Black Milk", fr: "Lait noir", effects: [hit(12), heal(8)] },
  ],
  tezcatlipoca_echo: [
    {
      name: "Smoke of the Mirror",
      fr: "Fumée du miroir",
      effects: [hit(14), noPower],
    },
    { name: "Night Jaguar", fr: "Jaguar nocturne", effects: hits(2, 8) },
  ],
  quetzalcoatl_wrath: [
    {
      name: "Razor Plumes",
      fr: "Plumes tranchantes",
      effects: [...hits(3, 5), mark("BLEED", 2)],
    },
    { name: "Morning Wind", fr: "Vent du matin", effects: [hit(12), guard(8)] },
  ],
  dagda_shadow: [
    {
      name: "Harp of Seasons",
      fr: "Harpe des saisons",
      effects: [hit(10), costlier],
    },
    { name: "Great Ladle", fr: "Grande louche", effects: [hit(13), heal(6)] },
  ],
  cernunnos_shade: [
    { name: "Green Pack", fr: "Meute verte", effects: hits(2, 9) },
    { name: "Spreading Antlers", fr: "Ramure", effects: [hit(12), guard(8)] },
  ],
  baba_yaga_hut: [
    {
      name: "Flying Mortar",
      fr: "Mortier volant",
      effects: [hit(14), lessDraw],
    },
    { name: "Iron Teeth", fr: "Dents de fer", effects: hits(2, 8) },
  ],
  koschei_deathless: [
    { name: "Bone After Bone", fr: "Os après os", effects: hits(3, 6) },
    { name: "Frozen Oath", fr: "Serment glacé", effects: [hit(12), freeze] },
  ],
  soundiata_spirit: [
    { name: "Iron Bow", fr: "Arc de fer", effects: [hit(19)] },
    { name: "Hunters' Call", fr: "Appel des chasseurs", effects: hits(3, 5) },
  ],
  anansi_weaver: [
    { name: "Tight Thread", fr: "Fil tendu", effects: [hit(10), costlier] },
    {
      name: "Endless Tale",
      fr: "Conte sans fin",
      effects: [hit(13), curse("shrouded_omen")],
    },
  ],
};

/** Replaces Predator Formation. */
const ELITE_ATTACKS: Record<string, Signature> = {
  ink_archon: {
    name: "Blotting Strike",
    fr: "Coup de buvard",
    effects: [hit(9), drain(2)],
  },
  valkyrie: {
    name: "Choice of the Slain",
    fr: "Choix des morts",
    effects: hits(2, 6),
  },
  minotaur: {
    name: "Lost in the Maze",
    fr: "Égarement",
    effects: [hit(9), lessDraw],
  },
  anubis_champion: {
    name: "Jackal Bite",
    fr: "Morsure du chacal",
    effects: [hit(9), mark("BLEED", 2)],
  },
  elder_hybrid: {
    name: "Brackish Breath",
    fr: "Haleine saumâtre",
    effects: [hit(9), mark("POISON", 3)],
  },
  quetzal_harbinger: {
    name: "Rain of Feathers",
    fr: "Averse de plumes",
    effects: hits(3, 4),
  },
  morrigan_chosen: {
    name: "Three Crows",
    fr: "Trois corbeaux",
    effects: hits(3, 4),
  },
  koschei_herald: {
    name: "Bone Splinters",
    fr: "Éclats d'os",
    effects: [hit(9), mark("BLEED", 2)],
  },
  legba_emissary: {
    name: "Wrong Road",
    fr: "Mauvais chemin",
    effects: [hit(10), curse("dazed")],
  },
};

/** Replaces Split Assault. */
const NORMAL_ATTACKS: Record<string, Signature> = {
  ink_slime: {
    name: "Setting Ink",
    fr: "Encre qui fige",
    effects: [hit(5), guard(4)],
  },
  draugr: {
    name: "Barrow Iron",
    fr: "Fer du tertre",
    effects: [hit(6), guard(5)],
  },
  satyr: { name: "Drunken Dance", fr: "Danse ivre", effects: hits(2, 4) },
  scarab_swarm: { name: "Swarming", fr: "Grouillement", effects: hits(4, 2) },
  cultist_scribe: {
    name: "Black Footnote",
    fr: "Note noire",
    effects: [hit(6), curse("dazed")],
  },
  jaguar_warrior: {
    name: "Feline Ambush",
    fr: "Embuscade féline",
    effects: [hit(5), mark("BLEED", 2)],
  },
  sidhe_raider: {
    name: "Fairy Theft",
    fr: "Larcin féerique",
    effects: [hit(6), drain(2)],
  },
  winter_wolf: {
    name: "Harrying Bite",
    fr: "Morsure au jarret",
    effects: [hit(5), mark("BLEED", 2)],
  },
  hyena_pack: {
    name: "Scavenger's Laugh",
    fr: "Rire de charognard",
    effects: [hit(6), mark("VULNERABLE", 1)],
  },
};

/** Enemies that were too close to another one. */
const OTHER_ATTACKS: Record<string, Record<string, Signature>> = {
  quill_sprite: {
    "Shredding Volley": {
      name: "Quill Shower",
      fr: "Pluie de plumes",
      effects: hits(3, 2),
    },
  },
  scroll_serpent: {
    "Shredding Volley": {
      name: "Parchment Coils",
      fr: "Anneaux de parchemin",
      effects: [hit(5), lessDraw],
    },
  },
  // It had two different attacks called Blood Rite.
  obsidian_priest: {
    "Blood Rite": {
      name: "Obsidian Knife",
      fr: "Couteau d'obsidienne",
      effects: [hit(6)],
    },
  },
};

const only = (replaced: string, attacks: Record<string, Signature>) =>
  Object.entries(attacks).map(
    ([id, own]) => [id, { [replaced]: own }] as const
  );

/** By enemy, then by the name of the attack replaced. */
const OWN_ATTACKS: Record<string, Record<string, Signature>> = {
  ...Object.fromEntries(
    Object.entries(BOSS_ATTACKS).map(([id, [sweep, answer]]) => [
      id,
      { "Dominion Sweep": sweep, "Ally Reckoning": answer },
    ])
  ),
  ...Object.fromEntries(only("Predator Formation", ELITE_ATTACKS)),
  ...Object.fromEntries(only("Split Assault", NORMAL_ATTACKS)),
  ...OTHER_ATTACKS,
};

export function giveOwnAttacks<
  T extends { id: string; abilities: EnemyAbility[] },
>(def: T): T {
  const own = OWN_ATTACKS[def.id];
  if (!own) return def;
  const abilities = [...def.abilities];
  for (const [replaced, { name, effects }] of Object.entries(own)) {
    const slot = abilities.map((ability) => ability.name).lastIndexOf(replaced);
    if (slot >= 0) abilities[slot] = { ...abilities[slot]!, name, effects };
  }
  return { ...def, abilities };
}

const all = Object.values(OWN_ATTACKS).flatMap((own) => Object.entries(own));
const REPLACED = new Map(all.map(([replaced, { name }]) => [name, replaced]));
export const isOwnAttack = (name: string) => REPLACED.has(name);
/** The shared attack an own one replaces: allies are answered the same way. */
export const getReplacedAttack = (name: string) => REPLACED.get(name) ?? name;

export const OWN_ATTACK_NAMES_FR = Object.fromEntries(
  all.map(([, { name, fr }]) => [name, fr])
);

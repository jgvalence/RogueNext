import { GAME_CONSTANTS } from "../constants";
import type { CardDefinition, CardInstance } from "../schemas/cards";
import type { BuffType, EffectType } from "../schemas/enums";
import type { Effect } from "../schemas/effects";
import { COSTLY_ENERGY } from "./lasting-power-triggers";
import type { RNG } from "./rng";
import { isClogCardDefinitionId } from "./status-cards";

/*
 * Some cards make a player want to build the whole deck around them. This file
 * says which ones, which cards serve them, and bends the rewards a little: one
 * of the hero's own shows up on the first floor, then a card that serves it
 * comes now and then. Nothing tells the player, who should only feel lucky.
 */

/** Chance that a fight of the first floor shows the hero a pillar. */
const PILLAR_CHANCE = 0.6;
/** Ordinary rooms left before the antechamber when the pillar has to show. */
const LAST_PILLAR_ROOMS = 4;
/** From this many cards that serve it on, a pillar is left to chance again. */
export const ENOUGH_SERVANTS = 6;
/**
 * Chance that a reward holds a card picked to serve the pillar of the deck: a
 * deck that is late on the count above gets one more often than another.
 */
const SERVANT_CHANCE = { late: 0.9, early: 0.3 };
/**
 * The Lectern answers one costly card a turn, and a hand full of them cannot be
 * played: with four, a turn in three holds none and few hold three.
 */
const ENOUGH_FOR: Readonly<Record<string, number>> = { lectern: 4 };
/** A pillar is not served by a third copy of the same card. */
const MOST_COPIES = 2;

type Serves = (card: CardDefinition) => boolean;

const allEffects = (card: CardDefinition): Effect[] => [
  ...card.effects,
  ...(card.inkedVariant?.effects ?? []),
];
const does =
  (...types: EffectType[]): Serves =>
  (card) =>
    allEffects(card).some(({ type }) => types.includes(type));
const applies =
  (...buffs: BuffType[]): Serves =>
  (card) =>
    allEffects(card).some(
      ({ type, buff }) =>
        (type === "APPLY_DEBUFF" || type === "APPLY_BUFF") &&
        buff != null &&
        buffs.includes(buff)
    );
const any =
  (...rules: Serves[]): Serves =>
  (card) =>
    rules.some((serves) => serves(card));

/** Every card can be written in Ink: only what the plain card gains counts. */
const gainsInk: Serves = ({ effects }) =>
  effects.some(({ type }) =>
    (
      [
        "GAIN_INK",
        "BLOOD_EACH_TURN",
        "THIRD_CARD_REWARD",
        "INK_ON_ALLY_ACTION",
        "DAMAGE_ON_INK_OVERFLOW",
        "BLOCK_ON_INK_OVERFLOW",
      ] as EffectType[]
    ).includes(type)
  );
const exhausts = does(
  "EXHAUST",
  "OFFER_CHEAPEST_DISCARD",
  "BURN_CLOGS",
  "DAMAGE_ON_EXHAUST",
  "POISON_ON_EXHAUST",
  "THORNS_ON_EXHAUST",
  "STRENGTH_ON_EXHAUST",
  "DAMAGE_PER_EXHAUSTED_CARD",
  "BLOCK_PER_EXHAUSTED_CARD"
);
const upgradesInCombat = does(
  "UPGRADE_RANDOM_CARD_IN_HAND",
  "UPGRADE_HAND",
  "STRIKE_PER_UPGRADED_IN_HAND",
  "DAMAGE_BONUS_IF_UPGRADED_IN_HAND",
  "DAMAGE_ON_UPGRADE"
);
const refrains = does(
  "RHYTHM_REWARD",
  "SHORT_REFRAIN",
  "INK_ON_REFRAIN",
  "BLEED_ON_REFRAIN"
);
const poisons = any(
  applies("POISON"),
  does("DOUBLE_POISON", "POISON_ON_EXHAUST", "DOUBLE_DOT")
);
const bleeds = applies("BLEED");
const clogs = any(
  does(
    "STRENGTH_ON_CLOG",
    "DRAW_ON_CLOG_DRAWN",
    "BURN_CLOGS",
    "DAMAGE_PER_CLOG_IN_DISCARD",
    "EXHAUST_CLOGS_IN_DISCARD"
  ),
  (card) =>
    allEffects(card).some(
      ({ cardId }) => cardId != null && isClogCardDefinitionId(cardId)
    )
);

/** The cards a deck is built around, and what serves each of them, if any. */
const PILLARS: Readonly<Record<string, Serves | null>> = {
  // Scribe
  ink_overflow: gainsInk,
  blotting_paper: gainsInk,
  venomous_ashes: exhausts,
  celtic_illumination: exhausts,
  great_work: upgradesInCombat,
  scriptorium: upgradesInCombat,
  // Librarian
  cosmic_archive: does("ARCHIVE_AND_DRAW"),
  necronomicon_page: does(
    "ARCHIVE_AND_DRAW",
    "TOPDECK_FROM_DISCARD",
    "ARCHIVE_REWARD"
  ),
  tottering_pile: any(
    does(
      "FORCE_DISCARD_RANDOM",
      "TOPDECK_FROM_DISCARD",
      "MOVE_RANDOM_NON_CLOG_DISCARD_TO_HAND"
    ),
    (card) => (card.onRandomDiscardEffects?.length ?? 0) > 0
  ),
  herbarium: does("HEAL"),
  // Griot
  griot_choir: refrains,
  last_couplet: any(refrains, poisons, bleeds),
  invocation_ancestrale: any(poisons, bleeds),
  blood_drum: any(refrains, bleeds),
  alembic: poisons,
  // Fool
  cosmic_spider: clogs,
  misfortune_collection: clogs,
  odin_script: exhausts,
  green_man_verse: exhausts,
  book_pyre: exhausts,
  bankruptcy: any(
    does("TAKE_ENERGY_DEBT", "DAMAGE_PER_BORROWED_ENERGY"),
    (card) => card.energyOnCredit === true
  ),
  // Everyone
  eclipse_vow: exhausts,
  iron_samovar: poisons,
  bramble_hedge: any(
    applies("THORNS"),
    does("THORNS_EACH_TURN", "THORNS_ON_EXHAUST", "FROST_EACH_TURN")
  ),
  // Any deck already reaches five or six realms.
  travel_journal: null,
  lectern: (card) => card.energyCost >= COSTLY_ENERGY,
  storytellers_table: any(
    does(
      "CALL_FAMILIAR",
      "ALLY_ACTS",
      "ALLY_ACTS_OR_DRAW",
      "BLOCK_ALLIES",
      "ALLY_GUARD",
      "INK_ON_ALLY_ACTION",
      "BLOCK_ON_ALLY_ACTION"
    ),
    (card) => card.costReduction?.per === "ALLY"
  ),
};

export const PILLAR_CARD_IDS: readonly string[] = Object.keys(PILLARS);
export const isPillarCard = (definitionId: string): boolean =>
  definitionId in PILLARS;

export const servesPillar = (pillarId: string, card: CardDefinition): boolean =>
  card.id !== pillarId && (PILLARS[pillarId]?.(card) ?? false);

/** The pillars of a deck, the first one taken first. */
export const findPillars = (deck: readonly CardInstance[]): string[] =>
  [...new Set(deck.map(({ definitionId }) => definitionId))].filter(
    isPillarCard
  );

/** Cards added to the deck that serve its pillars: the first ones are left out. */
export function countServants(
  deck: readonly CardInstance[],
  cardDefs: ReadonlyMap<string, CardDefinition>,
  pillarIds: readonly string[] = findPillars(deck)
): number {
  return deck.filter(({ definitionId }) => {
    const card = cardDefs.get(definitionId);
    return (
      card &&
      !card.isStarterCard &&
      pillarIds.some((pillarId) => servesPillar(pillarId, card))
    );
  }).length;
}

export interface PillarOfferContext {
  floor: number;
  room: number;
  /** Rooms of this floor, the boss included. */
  rooms: number;
  isBoss: boolean;
  characterId?: string;
  deck: readonly CardInstance[];
  cardDefs: ReadonlyMap<string, CardDefinition>;
  /** Every card offered since the run started, the oldest first. */
  offeredCardIds: readonly string[];
  /** Cards this run may offer, and the same without those shown lately. */
  unlockedCards: readonly CardDefinition[];
  freshCards: readonly CardDefinition[];
  rng: RNG;
  /** Draws one card, with the rarities of the reward. */
  sample: (cards: CardDefinition[]) => CardDefinition | undefined;
  /** A card the reward has to keep. */
  isKept?: (card: CardDefinition) => boolean;
  isCostly: (card: CardDefinition) => boolean;
}

/** One of the hero's own pillars, until the first floor has shown one. */
function pickPillar(
  choices: readonly CardDefinition[],
  context: PillarOfferContext,
  fits: (card: CardDefinition) => boolean
): CardDefinition | undefined {
  const { floor, room, rooms, isBoss, characterId, rng } = context;
  if (floor !== 1 || !characterId) return undefined;
  const isOwn = (card: CardDefinition) =>
    isPillarCard(card.id) && card.characterId === characterId;
  const shown = new Set([
    ...context.offeredCardIds,
    ...context.deck.map(({ definitionId }) => definitionId),
    ...choices.map(({ id }) => id),
  ]);
  const own = context.unlockedCards.filter(isOwn);
  const offers = own.filter(fits);
  if (offers.length === 0 || own.some(({ id }) => shown.has(id)))
    return undefined;
  const isLastCall = isBoss || room >= rooms - LAST_PILLAR_ROOMS;
  if (!isLastCall && rng.next() >= PILLAR_CHANCE) return undefined;
  const rares = offers.filter(({ rarity }) => rarity === "RARE");
  return rng.pick(isBoss && rares.length > 0 ? rares : offers);
}

/** The pillar to serve now: with two in the deck, each its turn. */
export function findPillarToServe(
  deck: readonly CardInstance[],
  cardDefs: ReadonlyMap<string, CardDefinition>,
  offeredCardIds: readonly string[]
): string | undefined {
  const lastServed = (pillarId: string) =>
    offeredCardIds.reduce((last, id, index) => {
      const card = cardDefs.get(id);
      return card && servesPillar(pillarId, card) ? index : last;
    }, -1);
  const [next] = findPillars(deck)
    .filter(
      (id) =>
        PILLARS[id] !== null &&
        countServants(deck, cardDefs, [id]) < (ENOUGH_FOR[id] ?? Infinity)
    )
    .map((id) => ({ id, last: lastServed(id) }))
    .sort((a, b) => a.last - b.last);
  return next?.id;
}

/** At most one card per reward, and none when the draw already holds one. */
function pickServant(
  choices: readonly CardDefinition[],
  context: PillarOfferContext,
  fits: (card: CardDefinition) => boolean
): CardDefinition | undefined {
  const { deck, cardDefs, rng } = context;
  const pillarId = findPillarToServe(deck, cardDefs, context.offeredCardIds);
  if (!pillarId || choices.some((card) => servesPillar(pillarId, card)))
    return undefined;
  const servants = countServants(deck, cardDefs);
  const progress =
    (context.floor - 1 + context.room / context.rooms) /
    GAME_CONSTANTS.MAX_FLOORS;
  const chance =
    SERVANT_CHANCE[servants < ENOUGH_SERVANTS * progress ? "late" : "early"];
  if (servants >= ENOUGH_SERVANTS || rng.next() >= chance) return undefined;
  const copies = (id: string) =>
    deck.filter(({ definitionId }) => definitionId === id).length;
  const candidates = context.freshCards.filter(
    (card) =>
      servesPillar(pillarId, card) &&
      fits(card) &&
      copies(card.id) < MOST_COPIES &&
      // A boss gives rare cards: its reward must not look poorer.
      (!context.isBoss || card.rarity === "RARE")
  );
  return candidates.length > 0 ? context.sample(candidates) : undefined;
}

/**
 * Swaps one card of a reward for a pillar or for a card that serves the one in
 * the deck. The others stay as they were drawn, the first one always.
 */
export function bendCardChoices(
  choices: CardDefinition[],
  context: PillarOfferContext
): CardDefinition[] {
  const { isCostly, isKept, rng } = context;
  const free = choices.slice(1).filter((card) => !isKept?.(card));
  const plain = free.filter(({ id }) => !isPillarCard(id));
  const costly = choices.find(isCostly);
  // Two costly cards never share a reward: one takes the place of the other.
  const fits = (slots: CardDefinition[]) => (card: CardDefinition) =>
    slots.length > 0 && (!isCostly(card) || !costly || slots.includes(costly));
  const swap = (slots: CardDefinition[], added: CardDefinition) => {
    const out = isCostly(added) && costly ? costly : rng.pick(slots);
    return choices.map((card) => (card === out ? added : card));
  };

  // A pillar for everyone comes on top of the hero's own, never instead.
  const pillarSlots = plain.length > 0 ? plain : free;
  const pillar = pickPillar(choices, context, fits(pillarSlots));
  if (pillar) return swap(pillarSlots, pillar);
  const servant = pickServant(choices, context, fits(plain));
  return servant ? swap(plain, servant) : choices;
}

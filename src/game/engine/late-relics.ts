import type { CombatState } from "../schemas/combat-state";
import { registerBossBlockGain } from "./boss-progress";
import { getBuffStacks } from "./buffs";
import { collectCombatFeedback } from "./combat-feedback";
import {
  addTurnCounter,
  getFightCounter,
  getTurnCounter,
  setFightCounter,
  setTurnCounter,
} from "./turn-counters";

/*
 * Relics earned from the enemies met from D3 on: each one gives the hero
 * something of the rule of its enemy.
 */

/** Block the Nesting Doll gives back each time a hit breaks all of it. */
export const NESTING_DOLL_BLOCK = [8, 4] as const;
export const BORROWED_FACE_BLOCK = 2;
export const BORROWED_FACE_USES = 3;
export const STITCHED_COVER_BLOCK_PER_INK = 2;
export const STITCHED_COVER_MAX_BLOCK = 6;
export const EMBALMERS_WRAPS_POISON_PER_BLOCK = 2;
export const EMBALMERS_WRAPS_MAX_BLOCK = 6;
export const ZENITH_DISC_STRENGTH = 2;

/** Set at the start of a fight, for what is read away from the relic list. */
export const NESTING_DOLL_FLAG = "nesting_doll_owned";
export const STITCHED_COVER_FLAG = "stitched_cover_owned";
const DOLLS_OPENED = "nesting_dolls_opened";
const BLOCK_BROKEN = "nesting_doll_block_broken";
const INK_BLOCK = "stitched_cover_block";
const LAST_CARD_TYPE = "borrowed_face_type";
const FACES_BORROWED = "borrowed_faces";
const HP_AT_TURN_START = "zenith_disc_hp";
const CARD_TYPES = ["ATTACK", "SKILL", "POWER"];

function gainBlock(state: CombatState, block: number): CombatState {
  return block <= 0
    ? state
    : {
        ...state,
        player: { ...state.player, block: state.player.block + block },
      };
}

/**
 * Notes that a hit of an enemy took the last of the hero's Block. The doll
 * opens once the hit is told, so that its Block does not hide what was lost.
 */
export const noteBrokenBlock = (
  state: CombatState,
  { block, currentHp }: Pick<CombatState["player"], "block" | "currentHp">,
  blockBefore: number
): CombatState =>
  state.relicFlags?.[NESTING_DOLL_FLAG] &&
  blockBefore > 0 &&
  block <= 0 &&
  currentHp > 0
    ? setFightCounter(state, BLOCK_BROKEN, 1)
    : state;

export function openNestingDoll(state: CombatState): CombatState {
  if (getFightCounter(state, BLOCK_BROKEN) <= 0) return state;
  const closed = setFightCounter(state, BLOCK_BROKEN, 0);
  const opened = getFightCounter(closed, DOLLS_OPENED);
  const block = NESTING_DOLL_BLOCK[opened];
  return block === undefined
    ? closed
    : collectCombatFeedback(
        closed,
        setFightCounter(gainBlock(closed, block), DOLLS_OPENED, opened + 1),
        "player"
      );
}

/** A card of another type than the one before it, in the same turn. */
export function borrowFace(state: CombatState, cardType: string): CombatState {
  const type = CARD_TYPES.indexOf(cardType) + 1;
  if (type === 0) return state;
  const previous = getTurnCounter(state, LAST_CARD_TYPE);
  const current = setTurnCounter(state, LAST_CARD_TYPE, type);
  return previous === 0 ||
    previous === type ||
    getTurnCounter(state, FACES_BORROWED) >= BORROWED_FACE_USES
    ? current
    : addTurnCounter(
        gainBlock(current, BORROWED_FACE_BLOCK),
        FACES_BORROWED,
        1
      );
}

/** The Ink the hero spends turns into Block, up to a cap per turn. */
export function stitchCover(state: CombatState, inkSpent: number): CombatState {
  if (!state.relicFlags?.[STITCHED_COVER_FLAG]) return state;
  const block = Math.min(
    inkSpent * STITCHED_COVER_BLOCK_PER_INK,
    STITCHED_COVER_MAX_BLOCK - getTurnCounter(state, INK_BLOCK)
  );
  return block <= 0
    ? state
    : registerBossBlockGain(
        addTurnCounter(gainBlock(state, block), INK_BLOCK, block),
        block
      );
}

/** Block the cover gave during a play: it does not come from the card. */
export const getStitchedBlock = (
  before: CombatState,
  after: CombatState
): number =>
  getTurnCounter(after, INK_BLOCK) - getTurnCounter(before, INK_BLOCK);

/** The Poison of the most poisoned enemy protects the hero. */
export function wrapInLinen(state: CombatState): CombatState {
  const poison = Math.max(
    0,
    ...state.enemies
      .filter(({ currentHp }) => currentHp > 0)
      .map(({ buffs }) => getBuffStacks(buffs, "POISON"))
  );
  return gainBlock(
    state,
    Math.min(
      EMBALMERS_WRAPS_MAX_BLOCK,
      Math.floor(poison / EMBALMERS_WRAPS_POISON_PER_BLOCK)
    )
  );
}

/** Keeps the HP the hero has when the turn starts, for the next one. */
export const rememberZenithHp = (state: CombatState): CombatState =>
  setFightCounter(state, HP_AT_TURN_START, state.player.currentHp);

/** The disc rises while the hero has as many HP as when the last turn began. */
export function raiseZenithDisc(state: CombatState): CombatState {
  const { player } = state;
  return player.currentHp < getFightCounter(state, HP_AT_TURN_START)
    ? state
    : {
        ...state,
        player: { ...player, strength: player.strength + ZENITH_DISC_STRENGTH },
      };
}

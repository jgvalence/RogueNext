import type { CombatState } from "../schemas/combat-state";
import type { CardInstance } from "../schemas/cards";
import { GAME_CONSTANTS } from "../constants";
import type { RNG } from "./rng";
import { nanoid } from "nanoid";
import {
  isClogCardDefinitionId as isTypedClogCardDefinitionId,
  isCurseCardDefinitionId,
  shouldExhaustAtEndOfTurn,
} from "./status-cards";
import { countArchiveMoves } from "./card-cost";
import { isCardWebbed, releaseWebbedCard } from "./anansi-weaver";
import { registerNyarlathotepDrawAction } from "./nyarlathotep";
import { getLastingPower, rewardClog } from "./lasting-powers";

export type DrawSource = "PLAYER" | "ENEMY" | "SYSTEM";
const MAX_DRAW_DEBUG_EVENTS = 20;

export function shuffleDeck(pile: CardInstance[], rng: RNG): CardInstance[] {
  return rng.shuffle(pile);
}

export function reshuffleDiscardIntoDraw(
  state: CombatState,
  rng: RNG
): CombatState {
  const newDrawPile = rng.shuffle([...state.discardPile]);
  return {
    ...state,
    drawPile: newDrawPile,
    discardPile: [],
    revealedDrawCards: 0,
  };
}

export function isCurseLikeDefinitionId(definitionId: string): boolean {
  return isCurseCardDefinitionId(definitionId);
}

export function isClogCardDefinitionId(definitionId: string): boolean {
  return isTypedClogCardDefinitionId(definitionId);
}

function applyDrawnCardSideEffects(
  state: CombatState,
  card: CardInstance,
  hand: CardInstance[],
  frozen: Set<string>,
  drawsToDiscard: number,
  freezeRemaining: number,
  rng: RNG
): {
  state: CombatState;
  drawsToDiscard: number;
  freezeRemaining: number;
} {
  let current = state;
  let nextDrawsToDiscard = drawsToDiscard;
  let nextFreezeRemaining = freezeRemaining;

  switch (card.definitionId) {
    case "ink_burn":
      current = {
        ...current,
        player: {
          ...current.player,
          inkCurrent: Math.max(0, current.player.inkCurrent - 1),
        },
      };
      break;
    case "torn_index":
      nextFreezeRemaining += 1;
      break;
    case "smudged_lens":
      current = {
        ...current,
        nextPlayerDisruption: {
          ...current.nextPlayerDisruption,
          drawPenalty: (current.nextPlayerDisruption?.drawPenalty ?? 0) + 1,
        },
      };
      break;
    case "hexed_parchment":
      current = {
        ...current,
        playerDisruption: {
          ...current.playerDisruption,
          extraCardCost: (current.playerDisruption?.extraCardCost ?? 0) + 1,
        },
      };
      break;
    case "haunting_regret":
      nextDrawsToDiscard += 1;
      break;
    case "binding_curse": {
      // Freezing a Status or a Curse would do nothing: never pick one.
      const candidates = hand.filter(
        (entry) =>
          !frozen.has(entry.instanceId) &&
          !isClogCardDefinitionId(entry.definitionId)
      );
      if (candidates.length > 0) frozen.add(rng.pick(candidates).instanceId);
      break;
    }
    case "echo_curse":
      current = {
        ...current,
        discardPile: [
          ...current.discardPile,
          {
            instanceId: nanoid(),
            definitionId: "dazed",
            upgraded: false,
          },
        ],
      };
      break;
  }

  return {
    state: current,
    drawsToDiscard: nextDrawsToDiscard,
    freezeRemaining: nextFreezeRemaining,
  };
}

export function drawCards(
  state: CombatState,
  count: number,
  rng: RNG,
  source: DrawSource = "PLAYER",
  reason = "GENERIC"
): CombatState {
  let current = { ...state };
  const drawn: CardInstance[] = [...current.hand];
  let remaining = count;
  let pendingOverflow = Math.max(0, current.pendingHandOverflowExhaust ?? 0);
  const handBefore = drawn.length;
  let movedToHand = 0;
  let movedToDiscard = 0;
  let exhaustedOverflow = 0;
  const frozen = new Set(current.playerDisruption?.frozenHandCardIds ?? []);
  let freezeRemaining = current.playerDisruption?.freezeNextDrawsRemaining ?? 0;
  let drawsToDiscard = current.playerDisruption?.drawsToDiscardRemaining ?? 0;

  while (remaining > 0) {
    if (current.drawPile.length === 0 && current.discardPile.length === 0) {
      break;
    }

    if (current.drawPile.length === 0) {
      current = reshuffleDiscardIntoDraw(current, rng);
    }

    const card = current.drawPile[0];
    if (!card) break;

    if (drawsToDiscard > 0) {
      drawsToDiscard--;
      movedToDiscard++;
      current = {
        ...current,
        discardPile: [...current.discardPile, card],
      };
    } else {
      const exhaustFirstCursePending = Boolean(
        current.relicFlags?.first_curse_draw_exhaust_pending
      );
      if (
        exhaustFirstCursePending &&
        isCurseLikeDefinitionId(card.definitionId)
      ) {
        current = {
          ...current,
          exhaustPile: [...current.exhaustPile, card],
          relicFlags: {
            ...(current.relicFlags ?? {}),
            first_curse_draw_exhaust_pending: false,
          },
        };
      } else if (
        drawn.length >= GAME_CONSTANTS.MAX_HAND_SIZE &&
        source !== "PLAYER"
      ) {
        // Overflow safety: cards drawn beyond hand cap are exhausted.
        exhaustedOverflow++;
        current = {
          ...current,
          exhaustPile: [...current.exhaustPile, card],
        };
      } else {
        drawn.push(card);
        movedToHand++;
        if (isClogCardDefinitionId(card.definitionId)) {
          remaining += getLastingPower(state, "DRAW_ON_CLOG_DRAWN");
          current = rewardClog(current);
        }
        if (
          drawn.length > GAME_CONSTANTS.MAX_HAND_SIZE &&
          source === "PLAYER"
        ) {
          pendingOverflow++;
        }
        if (isCardWebbed(current, card.instanceId)) {
          // Anansi's web holds the card for this one draw, then lets go:
          // it arrives frozen now and is playable on later draws.
          frozen.add(card.instanceId);
          current = releaseWebbedCard(current, card.instanceId);
        }
        if (freezeRemaining > 0 && !isClogCardDefinitionId(card.definitionId)) {
          frozen.add(card.instanceId);
          freezeRemaining--;
        }
        const drawResolution = applyDrawnCardSideEffects(
          current,
          card,
          drawn,
          frozen,
          drawsToDiscard,
          freezeRemaining,
          rng
        );
        current = drawResolution.state;
        drawsToDiscard = drawResolution.drawsToDiscard;
        freezeRemaining = drawResolution.freezeRemaining;
      }
    }
    current = {
      ...current,
      drawPile: current.drawPile.slice(1),
      revealedDrawCards: Math.max(0, (current.revealedDrawCards ?? 0) - 1),
    };
    remaining--;
  }

  let next: CombatState = {
    ...current,
    hand: drawn,
    pendingHandOverflowExhaust: pendingOverflow,
    drawDebugHistory: [
      ...(current.drawDebugHistory ?? []),
      {
        turnNumber: state.turnNumber,
        phase: state.phase,
        source,
        reason,
        requested: Math.max(0, count),
        movedToHand,
        movedToDiscard,
        exhaustedOverflow,
        handBefore,
        handAfter: drawn.length,
        pendingOverflowAfter: pendingOverflow,
      },
    ].slice(-MAX_DRAW_DEBUG_EVENTS),
    playerDisruption: {
      ...current.playerDisruption,
      drawsToDiscardRemaining: drawsToDiscard,
      freezeNextDrawsRemaining: freezeRemaining,
      frozenHandCardIds: [...frozen],
    },
  };

  if (movedToHand > 0 && next.phase === "PLAYER_TURN" && source !== "ENEMY") {
    const drawCountBefore = Math.max(
      0,
      Math.floor(next.relicCounters?.turn_drawn_count ?? 0)
    );
    const drawCountAfter = drawCountBefore + movedToHand;
    next = {
      ...next,
      relicCounters: {
        ...(next.relicCounters ?? {}),
        turn_drawn_count: drawCountAfter,
        // Opening hands and automatic draws still count for the usual relics.
        turn_player_drawn_count:
          (next.relicCounters?.turn_player_drawn_count ?? 0) +
          (source === "PLAYER" ? movedToHand : 0),
      },
    };
    if (next.relicFlags?.rusalka_teardrop_active) {
      const granted = Math.max(
        0,
        Math.floor(next.relicCounters?.turn_rusalka_focus_granted ?? 0)
      );
      if (drawCountBefore < 3 && drawCountAfter >= 3 && granted === 0) {
        next = {
          ...next,
          player: {
            ...next.player,
            focus: next.player.focus + 1,
          },
          relicCounters: {
            ...(next.relicCounters ?? {}),
            turn_drawn_count: drawCountAfter,
            turn_rusalka_focus_granted: 1,
          },
        };
      }
    }
  }

  return registerNyarlathotepDrawAction(next, source, reason, movedToHand);
}

export function discardHand(state: CombatState): CombatState {
  const discardCards: CardInstance[] = [];
  const exhaustCards: CardInstance[] = [];
  const keptCards: CardInstance[] = [];
  const retained = new Set(state.retainedHandCardIds ?? []);

  for (const card of state.hand) {
    if (shouldExhaustAtEndOfTurn(card.definitionId)) {
      exhaustCards.push(card);
    } else if (retained.has(card.instanceId)) {
      keptCards.push(card);
    } else {
      discardCards.push(card);
    }
  }

  return {
    ...state,
    discardPile: [...state.discardPile, ...discardCards],
    exhaustPile: [...state.exhaustPile, ...exhaustCards],
    hand: keptCards,
    retainedHandCardIds: [],
  };
}

export function moveCardToDiscard(
  state: CombatState,
  instanceId: string
): CombatState {
  const cardIndex = state.hand.findIndex((c) => c.instanceId === instanceId);
  if (cardIndex === -1) return state;

  const card = state.hand[cardIndex]!;
  return {
    ...state,
    hand: state.hand.filter((_, i) => i !== cardIndex),
    discardPile: [...state.discardPile, card],
  };
}

export function moveCardToExhaust(
  state: CombatState,
  instanceId: string
): CombatState {
  const cardIndex = state.hand.findIndex((c) => c.instanceId === instanceId);
  if (cardIndex === -1) return state;

  const card = state.hand[cardIndex]!;
  return {
    ...state,
    hand: state.hand.filter((_, i) => i !== cardIndex),
    exhaustPile: [...state.exhaustPile, card],
  };
}

export function exhaustCardFromHandForOverflow(
  state: CombatState,
  instanceId: string
): CombatState {
  if ((state.pendingHandOverflowExhaust ?? 0) <= 0) return state;
  const next = moveCardToExhaust(state, instanceId);
  if (next === state) return state;
  return {
    ...next,
    pendingHandOverflowExhaust: Math.max(
      0,
      (next.pendingHandOverflowExhaust ?? 0) - 1
    ),
  };
}

export function moveFromDiscardToHand(
  state: CombatState,
  instanceId: string
): CombatState {
  const cardIndex = state.discardPile.findIndex(
    (c) => c.instanceId === instanceId
  );
  if (cardIndex === -1) return state;

  const card = state.discardPile[cardIndex]!;
  return {
    ...countArchiveMoves(state, 1),
    discardPile: state.discardPile.filter((_, i) => i !== cardIndex),
    hand: [...state.hand, card],
    relicFlags: { ...state.relicFlags, turn_archive_recovered: true },
  };
}

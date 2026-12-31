import type { CombatState } from "../../schemas/combat-state";
import type { EnemyState } from "../../schemas/entities";
import type { RunState } from "../../schemas/run-state";
import {
  MISBOUND_BOSS_IDS,
  MISBOUND_FINALE_INDEX,
  MISBOUND_HP_SHARE,
  MISBOUND_ID,
  misboundDefinition,
} from "../../data/misbound";
import { flag, updateElite } from "./shared";
import type { EliteRule } from "./types";

/*
 * An Archivist throws nothing away: the Censor kept the stories the hero has
 * beaten. In D5 they sew themselves onto him when he falls, and he strikes as
 * each of them in turn, in the order of the expedition, then as all three.
 */

export const MISBOUND_LEVEL = 5;

const STORY_FLAGS = ["story1", "story2", "story3"] as const;

/** The bosses of this expedition: of the floors left, then of the last one. */
export function getRunBossIds({
  metBossIds = [],
  map,
}: Pick<RunState, "metBossIds" | "map">): string[] {
  const met = [...metBossIds, ...(map.at(-1)?.[0]?.enemyIds ?? [])].filter(
    (id) => MISBOUND_BOSS_IDS.includes(id)
  );
  const own = [...new Set(met)].slice(-STORY_FLAGS.length);
  // A run older than the list of its bosses borrows the missing ones.
  const others = MISBOUND_BOSS_IDS.filter((id) => !own.includes(id));
  return [...own, ...others].slice(0, STORY_FLAGS.length);
}

/** What the Censor keeps of them while he fights: flags are numbers. */
export const getStoryFlags = (
  run: Parameters<typeof getRunBossIds>[0]
): Record<string, number> =>
  Object.fromEntries(
    getRunBossIds(run).map((id, index) => [
      STORY_FLAGS[index]!,
      MISBOUND_BOSS_IDS.indexOf(id) + 1,
    ])
  );

/** His actions in the order he plays them: three stories, then all at once. */
const getActions = (enemy: EnemyState): number[] => [
  ...STORY_FLAGS.map((name) => flag(enemy, name) - 1).filter((i) => i >= 0),
  MISBOUND_FINALE_INDEX,
];

/** What he does next: always the action that follows, never a draw. */
export function getNextStoryIndex(enemy: EnemyState): number {
  const actions = getActions(enemy);
  return actions[(actions.indexOf(enemy.intentIndex) + 1) % actions.length]!;
}

/** The Censor has fallen: he gets up as something else, his pen lost. */
export function sewStoriesBack(
  state: CombatState,
  enemy: EnemyState
): CombatState {
  const maxHp = Math.max(1, Math.round(enemy.maxHp * MISBOUND_HP_SHARE));
  const { erasedCards = [], ...rest } = state;
  return updateElite(
    { ...rest, discardPile: [...rest.discardPile, ...erasedCards] },
    enemy,
    ({ instanceId, isBoss, speed, mechanicFlags }) => {
      const reborn: EnemyState = {
        instanceId,
        isBoss,
        speed,
        definitionId: MISBOUND_ID,
        name: misboundDefinition.name,
        currentHp: maxHp,
        maxHp,
        block: 0,
        buffs: [],
        intentIndex: 0,
        mechanicFlags: {
          eliteRule: 1,
          ...Object.fromEntries(
            STORY_FLAGS.map((name) => [name, mechanicFlags?.[name] ?? 0])
          ),
        },
      };
      return { ...reborn, intentIndex: getActions(reborn)[0]! };
    }
  );
}

/** Nothing to do but strike: see `getNextStoryIndex`. */
export const THE_MISBOUND: EliteRule = {
  start: (state) => state,
  // The stories have markers of their own, see `getMisboundUiState`.
  badge: () => null,
};

export interface MisboundUiState {
  /** The three bosses, in the order they strike. */
  bossIds: string[];
  /** The one about to strike, null when all three do. */
  activeBossId: string | null;
}

export function getMisboundUiState(enemy: EnemyState): MisboundUiState | null {
  if (enemy.definitionId !== MISBOUND_ID) return null;
  return {
    bossIds: getActions(enemy).flatMap(
      (index) => MISBOUND_BOSS_IDS[index] ?? []
    ),
    activeBossId: MISBOUND_BOSS_IDS[enemy.intentIndex] ?? null,
  };
}

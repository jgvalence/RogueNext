import type { CombatState } from "../../schemas/combat-state";
import type { EnemyAbility, EnemyState } from "../../schemas/entities";
import type { EnemyIntentExtraEffect } from "../enemy-intent-preview";
import type { RNG } from "../rng";
import { ANUBIS_CHAMPION } from "./anubis-champion";
import { DOMOVOI_TITAN } from "./domovoi-titan";
import { ELDER_HYBRID } from "./elder-hybrid";
import { HUITZILOPOCHTLI_ENFORCER } from "./huitzilopochtli-enforcer";
import { INK_ARCHON } from "./ink-archon";
import { JORMUNGANDR_SPAWN } from "./jormungandr-spawn";
import { KOSCHEI_HERALD } from "./koschei-herald";
import { LEGBA_EMISSARY } from "./legba-emissary";
import { LERNAEAN_BROODLING } from "./lernaean-broodling";
import { MI_GO_SURGEON } from "./mi-go-surgeon";
import { MINOTAUR } from "./minotaur";
import { MORRIGAN_CHOSEN } from "./morrigan-chosen";
import { OYA_HARBINGER } from "./oya-harbinger";
import { QUETZAL_HARBINGER } from "./quetzal-harbinger";
import { SEKHMET_CHOSEN } from "./sekhmet-chosen";
import { THE_CENSOR } from "./the-censor";
import { THE_MISBOUND } from "./the-misbound";
import { TOME_COLOSSUS } from "./tome-colossus";
import { VALKYRIE } from "./valkyrie";
import { VENOM_WYRM } from "./venom-wyrm";
import { WILD_HUNT_HOUND } from "./wild-hunt-hound";
import { alive, flag, setFlags } from "./shared";
import type { EliteRule } from "./types";

export { SOUL_CARD_ID } from "./koschei-herald";
export { eraseCardPlayed } from "./the-censor";

/** Each elite plays by a rule of its own, from D1 on, and so does the Censor. */
const ELITE_RULE_LEVEL = 1;
const FULL_ELITE_RULE_LEVEL = 2;
const RULES: Partial<Record<string, EliteRule>> = {
  anubis_champion: ANUBIS_CHAMPION,
  domovoi_titan: DOMOVOI_TITAN,
  elder_hybrid: ELDER_HYBRID,
  huitzilopochtli_enforcer: HUITZILOPOCHTLI_ENFORCER,
  ink_archon: INK_ARCHON,
  jormungandr_spawn: JORMUNGANDR_SPAWN,
  koschei_herald: KOSCHEI_HERALD,
  legba_emissary: LEGBA_EMISSARY,
  lernaean_broodling: LERNAEAN_BROODLING,
  mi_go_surgeon: MI_GO_SURGEON,
  minotaur: MINOTAUR,
  morrigan_chosen: MORRIGAN_CHOSEN,
  oya_harbinger: OYA_HARBINGER,
  quetzal_harbinger: QUETZAL_HARBINGER,
  sekhmet_chosen: SEKHMET_CHOSEN,
  the_censor: THE_CENSOR,
  the_misbound: THE_MISBOUND,
  tome_colossus: TOME_COLOSSUS,
  valkyrie: VALKYRIE,
  venom_wyrm: VENOM_WYRM,
  wild_hunt_hound: WILD_HUNT_HOUND,
};

const getRule = (enemy: EnemyState) =>
  enemy.mechanicFlags?.eliteRule ? RULES[enemy.definitionId] : undefined;

/** Applies `change` to each elite with a rule, as the previous one left it. */
function changeElites(
  state: CombatState,
  change: (
    state: CombatState,
    enemy: EnemyState,
    rule: EliteRule
  ) => CombatState
): CombatState {
  return state.enemies.reduce((current, { instanceId }) => {
    const enemy = current.enemies.find((e) => e.instanceId === instanceId);
    const rule = enemy && getRule(enemy);
    return rule ? change(current, enemy, rule) : current;
  }, state);
}

/** A card an elite squeezes cannot be played until it lets go. */
export const isCardSqueezed = (
  { markedCard }: CombatState,
  cardInstanceId: string
) => markedCard?.mark === "SQUEEZED" && markedCard.cardId === cardInstanceId;

/** Keep the announced attack up to date while the hero plays. */
function refreshStrikes(state: CombatState): CombatState {
  if (state.phase !== "PLAYER_TURN") return state;
  return changeElites(state, (current, enemy, rule) => {
    if (!rule.strike || !alive(enemy)) return current;
    const {
      percent = 0,
      hit = 0,
      bites = 0,
      bite = 0,
    } = rule.strike(current, enemy);
    return setFlags(current, enemy, {
      strikePercent: percent,
      strikeHit: hit,
      bites,
      bite,
    });
  });
}

/** Give the elites of a new fight what their rule needs, before the draw. */
export function initializeEliteRules(
  state: CombatState,
  rng: RNG
): CombatState {
  const level = state.difficultyLevel ?? 0;
  if (level < ELITE_RULE_LEVEL) return state;
  const full = level >= FULL_ELITE_RULE_LEVEL;
  const ruled = {
    ...state,
    enemies: state.enemies.map((enemy) =>
      RULES[enemy.definitionId]
        ? {
            ...enemy,
            mechanicFlags: { ...enemy.mechanicFlags, eliteRule: 1 },
          }
        : enemy
    ),
  };
  return changeElites(ruled, (current, enemy, rule) =>
    rule.start(current, enemy, { full, rng })
  );
}

/** Once the hand of the turn is drawn, the opening hand included. */
export function startEliteTurn(state: CombatState, rng: RNG): CombatState {
  return synchronizeEliteRules(
    changeElites(state, (current, enemy, rule) =>
      rule.turn && alive(enemy) ? rule.turn(current, enemy, rng) : current
    )
  );
}

/** Before a card does its work: only what it does itself will count. */
export function beginEliteCard(state: CombatState): CombatState {
  return changeElites(state, (current, enemy, rule) =>
    rule.begin && alive(enemy) ? rule.begin(current, enemy) : current
  );
}

export function registerEliteCardPlayed(
  state: CombatState,
  card: Parameters<NonNullable<EliteRule["card"]>>[2]
): CombatState {
  if (state.phase !== "PLAYER_TURN") return state;
  return refreshStrikes(
    changeElites(state, (current, enemy, rule) =>
      rule.card && alive(enemy) ? rule.card(current, enemy, card) : current
    )
  );
}

/** Called for each blow that takes Block or HP from this enemy. */
export function registerEliteBlow(
  state: CombatState,
  { instanceId }: EnemyState
): CombatState {
  const enemy = state.enemies.find((e) => e.instanceId === instanceId);
  if (!enemy || !alive(enemy)) return state;
  return getRule(enemy)?.blow?.(state, enemy) ?? state;
}

export function synchronizeEliteRules(state: CombatState): CombatState {
  return refreshStrikes(
    changeElites(state, (current, enemy, rule) =>
      rule.sync ? rule.sync(current, enemy) : current
    )
  );
}

/** When the hero ends the turn, before the hand is discarded. */
export function endEliteTurn(state: CombatState): CombatState {
  return changeElites(state, (current, enemy, rule) =>
    rule.end && alive(enemy) ? rule.end(current, enemy) : current
  );
}

/** After the action of this enemy. */
export function applyEliteAction(
  state: CombatState,
  { instanceId }: EnemyState,
  before: CombatState
): CombatState {
  const enemy = state.enemies.find((e) => e.instanceId === instanceId);
  if (!enemy || !alive(enemy)) return state;
  return getRule(enemy)?.act?.(state, enemy, before) ?? state;
}

/** Damage each blow of an elite gains, or loses, from its rule. */
export const getEliteHitBonus = (enemy: EnemyState) => flag(enemy, "strikeHit");

/** The attack as the rule of the elite leaves it, before the flat bonus. */
export function applyEliteStrike(
  enemy: EnemyState,
  ability: EnemyAbility
): EnemyAbility {
  const percent = flag(enemy, "strikePercent");
  const bites = flag(enemy, "bites");
  if (!percent && !bites) return ability;
  const change = (value: number) =>
    percent < 0
      ? Math.ceil(value * (1 + percent / 100))
      : Math.round(value * (1 + percent / 100));
  const effects = ability.effects.map((effect) =>
    effect.type === "DAMAGE"
      ? { ...effect, value: change(effect.value) }
      : effect
  );
  // The bites come with the blow, before what it inflicts can add to them.
  const blow = effects.findIndex(({ type }) => type === "DAMAGE");
  if (blow < 0) return { ...ability, effects };
  return {
    ...ability,
    effects: [
      ...effects.slice(0, blow + 1),
      ...Array.from({ length: bites }, () => ({
        type: "DAMAGE" as const,
        value: flag(enemy, "bite"),
      })),
      ...effects.slice(blow + 1),
    ],
  };
}

export function getEliteIntentExtras(
  state: CombatState,
  enemy: EnemyState
): EnemyIntentExtraEffect[] {
  return alive(enemy) ? (getRule(enemy)?.intent?.(state, enemy) ?? []) : [];
}

/** The rule written on an elite, with the numbers it uses right now. */
export function getEliteRule(
  state: CombatState,
  enemy: EnemyState
): ({ id: string; value: number } & Record<string, number | string>) | null {
  const numbers = alive(enemy) ? getRule(enemy)?.badge(state, enemy) : null;
  return numbers ? { id: enemy.definitionId, ...numbers } : null;
}

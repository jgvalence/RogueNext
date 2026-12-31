import type { RunState } from "../schemas/run-state";

// ============================
// Mémoire du Scribe Effacé
// ============================
//
// Contrat (NAR-02a, voir docs/passe-nuit-2026-12-22/NAR-02.md) :
// - Une réponse validée vaut -1 (hostile), 0 (neutre) ou +1 (compassionnelle).
// - Le compte la garde sous `__SCRIBE_<n>_ATT` avec 1, 2 ou 3. Toute autre
//   valeur, ou l'absence de clé, signifie « inconnu » : jamais « neutre ».
// - Le premier souvenir enregistré pour une scène fait foi. Une répétition
//   (ancienne partie en cours, double synchronisation) ne le remplace pas.
// - Le souvenir est figé au départ de la partie (`RunState.scribeMemory`).
//   Une scène déjà mémorisée n'est plus proposée ; la suivante peut l'être.
// - L'attitude d'une partie (`scribeAttitude`) ne contient que les réponses de
//   cette partie. L'attitude du compte compte chaque scène une seule fois.
// - Aider coûte tout de suite, se servir rapporte tout de suite (run-events.ts).
//   L'attitude du compte se retrouve dans les PV du Censeur (getCensorHpShare).

/** Les dix rencontres, dans l'ordre narratif. */
export const SCRIBE_SCENE_IDS = [
  "scribe_1_first_meeting",
  "scribe_2_lost_words",
  "scribe_3_familiar_face",
  "scribe_4_torn_pages",
  "scribe_5_the_name",
  "scribe_6_the_warning",
  "scribe_7_the_other",
  "scribe_8_the_truth",
  "scribe_9_the_choice",
  "scribe_10_the_reveal",
] as const;

export type ScribeSceneId = (typeof SCRIBE_SCENE_IDS)[number];

/** -1 hostile, 0 neutre, +1 compassionnel. */
export type ScribeResponse = -1 | 0 | 1;

export type ScribeMemory = Partial<Record<ScribeSceneId, ScribeResponse>>;

export const SCRIBE_MEMORY_RESOURCE_KEYS: Record<ScribeSceneId, string> = {
  scribe_1_first_meeting: "__SCRIBE_1_ATT",
  scribe_2_lost_words: "__SCRIBE_2_ATT",
  scribe_3_familiar_face: "__SCRIBE_3_ATT",
  scribe_4_torn_pages: "__SCRIBE_4_ATT",
  scribe_5_the_name: "__SCRIBE_5_ATT",
  scribe_6_the_warning: "__SCRIBE_6_ATT",
  scribe_7_the_other: "__SCRIBE_7_ATT",
  scribe_8_the_truth: "__SCRIBE_8_ATT",
  scribe_9_the_choice: "__SCRIBE_9_ATT",
  scribe_10_the_reveal: "__SCRIBE_10_ATT",
};

/**
 * Keys of the Library a meeting asks for: two more meetings with each key. The
 * last two come with the fourth, while the hero looks for the one that opens
 * the door of the Censor.
 */
export const getScribeSceneKeys = (sceneId: ScribeSceneId): number =>
  Math.floor(SCRIBE_SCENE_IDS.indexOf(sceneId) / 2);

const SCRIBE_SCENE_ID_SET = new Set<string>(SCRIBE_SCENE_IDS);

export function isScribeSceneId(id: string): id is ScribeSceneId {
  return SCRIBE_SCENE_ID_SET.has(id);
}

export function isScribeResponse(value: unknown): value is ScribeResponse {
  return value === -1 || value === 0 || value === 1;
}

/** 1 hostile, 2 neutre, 3 compassionnel ; null pour toute valeur inconnue. */
export function decodeScribeMemoryValue(raw: unknown): ScribeResponse | null {
  if (raw === 1) return -1;
  if (raw === 2) return 0;
  if (raw === 3) return 1;
  return null;
}

export function encodeScribeResponse(response: ScribeResponse): 1 | 2 | 3 {
  return (response + 2) as 1 | 2 | 3;
}

export function readScribeMemoryFromResources(
  resources: Record<string, unknown> | null | undefined
): ScribeMemory {
  const memory: ScribeMemory = {};
  if (!resources) return memory;
  for (const sceneId of SCRIBE_SCENE_IDS) {
    const response = decodeScribeMemoryValue(
      resources[SCRIBE_MEMORY_RESOURCE_KEYS[sceneId]]
    );
    if (response !== null) memory[sceneId] = response;
  }
  return memory;
}

/**
 * Ajoute au compte les réponses d'une partie. Une scène déjà mémorisée garde
 * sa première réponse ; les identifiants et valeurs inconnus sont ignorés.
 */
export function writeScribeChoicesToResources(
  resources: Record<string, number>,
  scribeChoices: Record<string, number> | null | undefined
): Record<string, number> {
  if (!scribeChoices) return resources;
  let next = resources;
  for (const [sceneId, response] of Object.entries(scribeChoices)) {
    if (!isScribeSceneId(sceneId) || !isScribeResponse(response)) continue;
    const key = SCRIBE_MEMORY_RESOURCE_KEYS[sceneId];
    if (decodeScribeMemoryValue(next[key]) !== null) continue;
    if (next === resources) next = { ...resources };
    next[key] = encodeScribeResponse(response);
  }
  return next;
}

/** Enough to know the answers: a run, or the account outside of a run. */
export type ScribeAnswers = Partial<
  Pick<RunState, "scribeMemory" | "scribeChoices">
>;

function readRunMemory(state: ScribeAnswers): ScribeMemory {
  const raw = state.scribeMemory ?? {};
  const memory: ScribeMemory = {};
  for (const sceneId of SCRIBE_SCENE_IDS) {
    const response = raw[sceneId];
    if (isScribeResponse(response)) memory[sceneId] = response;
  }
  return memory;
}

/** Réponse donnée lors d'une partie précédente (souvenir figé au départ). */
export function getRememberedScribeResponse(
  state: ScribeAnswers,
  sceneId: ScribeSceneId
): ScribeResponse | null {
  return readRunMemory(state)[sceneId] ?? null;
}

/**
 * Réponse connue pour une scène : souvenir du compte d'abord, sinon réponse
 * donnée dans cette partie. null = inconnu (jamais rencontré ou pas de choix).
 */
export function getScribeSceneResponse(
  state: ScribeAnswers,
  sceneId: ScribeSceneId
): ScribeResponse | null {
  const remembered = getRememberedScribeResponse(state, sceneId);
  if (remembered !== null) return remembered;
  const current = state.scribeChoices?.[sceneId];
  return isScribeResponse(current) ? current : null;
}

/** La scène a été vue dans cette partie ou lors d'une partie précédente. */
export function hasMetScribeScene(
  state: RunState,
  sceneId: ScribeSceneId
): boolean {
  return (
    (state.seenEventIds ?? []).includes(sceneId) ||
    getRememberedScribeResponse(state, sceneId) !== null
  );
}

/**
 * Ordre narratif seul (les paliers d'étage, de biome et de difficulté restent
 * dans la condition de chaque scène) : la scène n'a encore reçu aucune réponse
 * et la précédente a été rencontrée, dans cette partie ou avant.
 */
export function canOfferScribeScene(
  state: RunState,
  sceneId: ScribeSceneId
): boolean {
  if (hasMetScribeScene(state, sceneId)) return false;
  const index = SCRIBE_SCENE_IDS.indexOf(sceneId);
  if (index <= 0) return true;
  return hasMetScribeScene(state, SCRIBE_SCENE_IDS[index - 1]!);
}

/** Attitude du compte : chaque scène compte une fois, souvenir prioritaire. */
export function getScribeAccountAttitude(state: ScribeAnswers): number {
  return SCRIBE_SCENE_IDS.reduce(
    (total, sceneId) => total + (getScribeSceneResponse(state, sceneId) ?? 0),
    0
  );
}

/** Part of his HP the Censor loses, or gains, for each scene. */
export const CENSOR_HP_PER_SCENE = 0.02;

/**
 * What the answers given to the Scribe do to the Censor: each scene where the
 * hero helped the stories weakens him, each one where they took strengthens him.
 */
export function getCensorHpShare(state: ScribeAnswers): number {
  return 1 - getScribeAccountAttitude(state) * CENSOR_HP_PER_SCENE;
}

const RECALL_SUFFIX: Record<ScribeResponse, string> = {
  [-1]: "hostile",
  0: "neutral",
  1: "compassionate",
};

/** Scènes qui rappellent explicitement la réponse précédente. */
const SCENES_WITH_RECALL: Partial<Record<ScribeSceneId, ScribeSceneId>> = {
  scribe_2_lost_words: "scribe_1_first_meeting",
};

/** Clé i18n du rappel de la réponse précédente, ou null si inconnue. */
export function getScribeRecallTextKey(
  state: ScribeAnswers,
  sceneId: string
): string | null {
  if (!isScribeSceneId(sceneId)) return null;
  const previousSceneId = SCENES_WITH_RECALL[sceneId];
  if (!previousSceneId) return null;
  const response = getScribeSceneResponse(state, previousSceneId);
  if (response === null) return null;
  return `events.${sceneId}.recall.${RECALL_SUFFIX[response]}`;
}

/**
 * Remplace la description d'une scène par le rappel de la réponse précédente.
 * Renvoie l'événement d'origine lorsqu'aucun rappel ne s'applique.
 */
export function withScribeRecall<T extends { id: string; description: string }>(
  event: T,
  state: RunState | undefined
): T {
  if (!state) return event;
  const recallKey = getScribeRecallTextKey(state, event.id);
  return recallKey ? { ...event, description: recallKey } : event;
}

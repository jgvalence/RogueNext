import { beforeEach, describe, expect, it } from "vitest";
import { i18n } from "@/lib/i18n";
import {
  buildAllyDefsMap,
  buildCardDefsMap,
  buildEnemyDefsMap,
} from "@/game/data";
import { initCombat } from "@/game/engine/combat";
import { createRNG } from "@/game/engine/rng";
import { makeTestRunState } from "@/test/factories/game-state";
import { resolveEnemyAbilityTarget } from "@/game/engine/enemies";
import type { CombatState, TurnDisruption } from "@/game/schemas/combat-state";
import type { EnemyState, PlayerState } from "@/game/schemas/entities";
import {
  buildEnemyStatusMarkers,
  buildEnemyIntentChips,
  buildPlayerStatusMarkers,
  computeEnemyEffectDamagePreview,
  getAnnouncedTarget,
  localizeCardStepPattern,
  resolveEnemyIntentTargetLabel,
  summarizeEnemyIntentChips,
} from "./combat-view-helpers";

const emptyDisruption = (): TurnDisruption => ({
  extraCardCost: 0,
  drawPenalty: 0,
  drawsToDiscardRemaining: 0,
  freezeNextDrawsRemaining: 0,
  frozenHandCardIds: [],
  disabledInkPowers: [],
});

const basePlayer = (): PlayerState => ({
  currentHp: 40,
  maxHp: 40,
  block: 0,
  energyCurrent: 3,
  energyMax: 3,
  inkCurrent: 0,
  inkMax: 10,
  inkPerCardChance: 100,
  inkPerCardValue: 1,
  regenPerTurn: 0,
  firstHitDamageReductionPercent: 0,
  drawCount: 5,
  speed: 0,
  strength: 0,
  focus: 0,
  buffs: [],
});

const enemyDefs = buildEnemyDefsMap();

const readIntents = (...args: Parameters<typeof buildEnemyIntentChips>) =>
  buildEnemyIntentChips(...args).map(({ label }) => label);

function buildEnemyState(
  definitionId: string,
  intentIndex = 0,
  overrides: Partial<EnemyState> = {}
): EnemyState {
  const definition = enemyDefs.get(definitionId);
  if (!definition) {
    throw new Error(`Missing enemy definition ${definitionId}`);
  }

  return {
    instanceId: `${definitionId}-1`,
    definitionId,
    name: definition.name,
    isBoss: definition.isBoss,
    isElite: definition.isElite,
    currentHp: definition.maxHp,
    maxHp: definition.maxHp,
    block: 0,
    mechanicFlags: {},
    speed: definition.speed,
    buffs: [],
    intentIndex,
    ...overrides,
  };
}

function buildCombatState(
  enemy: EnemyState,
  overrides: Partial<CombatState> = {}
): CombatState {
  return {
    floor: 1,
    difficultyLevel: 0,
    enemyDamageScale: 1,
    turnNumber: 1,
    phase: "PLAYER_TURN",
    player: basePlayer(),
    allies: [],
    enemies: [enemy],
    drawPile: [],
    hand: [],
    discardPile: [],
    exhaustPile: [],
    pendingHandOverflowExhaust: 0,
    drawDebugHistory: [],
    inkPowerUsedThisTurn: false,
    firstHitReductionUsed: false,
    playerDisruption: emptyDisruption(),
    nextPlayerDisruption: emptyDisruption(),
    ...overrides,
  };
}

describe("buildPlayerStatusMarkers", () => {
  beforeEach(async () => {
    await i18n.changeLanguage("fr");
  });

  it("prioritizes current and pending disruptions before player buffs", () => {
    const markers = buildPlayerStatusMarkers(
      {
        ...basePlayer(),
        buffs: [{ type: "BLEED", stacks: 3, duration: 4 }],
      },
      {
        ...emptyDisruption(),
        extraCardCost: 1,
      },
      {
        ...emptyDisruption(),
        extraCardCost: 2,
        drawPenalty: 1,
      }
    );

    expect(markers[0]?.compactLabel).toBe("Cartes +1 coût");
    expect(markers[0]?.detailLabel).toBe("les cartes coûtent +1 ce tour");
    expect(markers[1]?.compactLabel).toBe("Tour suivant : Cartes +2 coût");
    expect(markers[1]?.pending).toBe(true);
    expect(markers[1]?.detailLabel).toBe(
      "les cartes coûtent +2 au prochain tour"
    );
    expect(markers[2]?.compactLabel).toBe("Tour suivant : Pioche -1");
    expect(markers[2]?.detailLabel).toBe("pioche -1 au prochain tour");
    expect(
      markers.some((marker) => marker.compactLabel === "Saignement 3/4t")
    ).toBe(true);
  });

  it("says in plain words that the Ink powers are locked", () => {
    const [locked] = buildPlayerStatusMarkers(basePlayer(), {
      ...emptyDisruption(),
      disabledInkPowers: ["ALL"],
    });
    expect(locked?.compactLabel).toBe("ENCRE BLOQUÉE");
    expect(locked?.detailText).toContain("Réécrire");
  });

  it("puts the doubled hit first, before any other effect", () => {
    const [first] = buildPlayerStatusMarkers(
      basePlayer(),
      { ...emptyDisruption(), extraCardCost: 1 },
      undefined,
      0,
      { nextCardDoubleDamage: true }
    );
    expect(first?.compactLabel).toBe("DÉGÂTS ×2");
  });

  it("localizes draw-to-discard disruptions", () => {
    const markers = buildPlayerStatusMarkers(basePlayer(), {
      ...emptyDisruption(),
      drawsToDiscardRemaining: 1,
    });

    expect(markers[0]?.compactLabel).toBe("Prochaine pioche en défausse");
    expect(markers[0]?.detailLabel).toBe(
      "votre prochaine pioche va en défausse ce tour"
    );
  });

  it("includes bleed duration in compact and detailed markers", () => {
    const markers = buildPlayerStatusMarkers({
      ...basePlayer(),
      buffs: [{ type: "BLEED", stacks: 3, duration: 4 }],
    });

    const bleedMarker = markers.find((marker) =>
      marker.detailLabel.startsWith("Saignement")
    );

    expect(bleedMarker).toBeDefined();
    expect(bleedMarker?.compactLabel).toBe("Saignement 3/4t");
    expect(bleedMarker?.symbolLabel).toBe("\uD83E\uDE783/4");
    expect(bleedMarker?.detailLabel).toContain("(4t)");
    expect(bleedMarker?.detailText).toContain("Dure 4 tours");
  });

  it("includes attack bonus in player markers when active", () => {
    const markers = buildPlayerStatusMarkers(
      basePlayer(),
      undefined,
      undefined,
      2
    );

    const attackBonusMarker = markers.find(
      (marker) => marker.key === "player-attack-bonus"
    );

    expect(attackBonusMarker).toBeDefined();
    expect(attackBonusMarker?.compactLabel).toBe("ATQ +2");
    expect(attackBonusMarker?.symbolLabel).toBe("A+2");
    expect(attackBonusMarker?.detailLabel).toBe("+2 dégâts des cartes Attaque");
    expect(attackBonusMarker?.detailText).toContain("2");
  });
});

describe("enemy intent previews", () => {
  it("reflects the Griot's first beat only while its reduction is active", () => {
    const enemy = buildEnemyState("fenrir", 0, {
      buffs: [{ type: "POISON", stacks: 2 }],
    });
    const combat = buildCombatState(enemy, { openingTrait: "GRIOT_REFRAIN" });
    const hit = enemyDefs.get("fenrir")!.abilities[0]!.effects[0]!;
    const damage = () =>
      computeEnemyEffectDamagePreview(combat, enemy, "player", hit);
    expect(damage()).toBe(14);
    combat.openingTrait = "GRIOT_REFRAIN_ACTIVE";
    expect(damage()).toBe(12);
    enemy.buffs.push({ type: "BLEED", stacks: 4 });
    expect(damage()).toBe(11);
    combat.openingTrait = undefined;
    expect(damage()).toBe(14);
  });

  it("counts existing Strength and the Library phase boost exactly once", () => {
    const enemy = buildEnemyState("chapter_guardian", 0, {
      currentHp: 50,
      buffs: [{ type: "STRENGTH", stacks: 4 }],
    });
    const combat = buildCombatState(enemy);
    const hit = enemyDefs.get(enemy.definitionId)!.abilities[0]!.effects[0]!;
    const damage = () =>
      computeEnemyEffectDamagePreview(combat, enemy, "player", hit);
    const bindings = 6;
    expect(damage()).toBe(18 + 4 + 2 + bindings);
    enemy.mechanicFlags = { chapter_guardian_phase2: 1 };
    enemy.buffs = [{ type: "STRENGTH", stacks: 6 }];
    expect(damage()).toBe(18 + 6 + bindings);
  });

  it("announces a delayed strike only when the guard is visible", async () => {
    await i18n.changeLanguage("fr");
    const enemy = buildEnemyState("frost_troll", 1, {
      mechanicFlags: { deferredStrike: 0 },
    });
    const chips = (hidden: boolean) =>
      readIntents(
        buildCombatState(enemy),
        enemy,
        { type: "enemy", instanceId: enemy.instanceId },
        enemyDefs.get("frost_troll")!.abilities[1],
        hidden,
        i18n.t.bind(i18n)
      );
    expect(chips(false)).toContain("Puis attaque");
    expect(chips(true)).toEqual([i18n.t("enemyCard.intentHidden")]);
    enemy.mechanicFlags = {};
    expect(chips(false)).not.toContain("Puis attaque");
  });

  it("summarizes overflowing intent labels for compact cards", () => {
    const chips = [
      "DMG 10",
      "Binding Curse",
      "Restores Black Inkwell",
      "Redact +1 cost",
    ].map((label) => ({ label, cancelled: false, isDamage: false }));
    const summary = summarizeEnemyIntentChips(chips, 3);

    expect(summary.visibleChips).toEqual(chips.slice(0, 3));
    expect(summary.remaining).toBe(1);
  });

  it("writes the rule of an elite on it, with the cards already played", async () => {
    await i18n.changeLanguage("fr");
    const enemy = buildEnemyState("morrigan_chosen", 0, {
      mechanicFlags: { eliteRule: 1, omen: 3, omenCards: 2 },
    });
    const combat = buildCombatState(enemy, { difficultyLevel: 1 });
    expect(
      buildEnemyStatusMarkers(enemy, combat)
        .filter(({ key }) => key.startsWith("rule-"))
        .map(({ compactLabel, detailText }) => [compactLabel, detailText])
    ).toEqual([
      [
        "PRÉSAGE 2/3",
        "Jouez exactement 3 cartes ce tour : sa prochaine attaque perd un tiers de ses dégâts. Sinon, elle frappe 40 % plus fort. Cartes jouées : 2",
      ],
    ]);
  });

  it.each(["fr", "en"])(
    "writes every number of every rule in %s",
    async (l) => {
      await i18n.changeLanguage(l);
      const ruled = [
        ...[...buildEnemyDefsMap().values()].filter((e) => e.isElite),
        ...[...buildEnemyDefsMap().values()].filter((e) =>
          [
            "scroll_serpent",
            "draugr",
            "satyr",
            "scarab_swarm",
            "star_spawn",
            "tzitzimitl",
            "sidhe_raider",
            "kikimora",
            "tokoloshe",
          ].includes(e.id)
        ),
      ];
      expect(ruled).toHaveLength(28);
      const texts = ruled.map(({ id }) => {
        const combat = initCombat(
          makeTestRunState({ floor: 1, selectedDifficultyLevel: 2 }),
          [id, "ink_slime"],
          buildEnemyDefsMap(),
          buildAllyDefsMap(),
          buildCardDefsMap(),
          createRNG(id)
        );
        const marker = buildEnemyStatusMarkers(combat.enemies[0]!, combat).find(
          ({ key }) => key.startsWith("rule-")
        );
        expect(marker, id).toBeDefined();
        const text = `${marker!.compactLabel} | ${marker!.detailText}`;
        expect(text).not.toMatch(/\{\{|enemyCard\.|undefined|NaN/);
        return text;
      });
      expect(new Set(texts).size).toBe(28);
    }
  );

  it("writes the rule of an ordinary enemy and announces it", async () => {
    await i18n.changeLanguage("fr");
    const enemy = buildEnemyState("sidhe_raider", 0, {
      mechanicFlags: { goldPerRaid: 8, raids: 2, wanted: 16, loot: 16 },
    });
    const combat = buildCombatState(enemy, { difficultyLevel: 1 });
    expect(
      buildEnemyStatusMarkers(enemy, combat)
        .filter(({ key }) => key.startsWith("rule-"))
        .map(({ compactLabel, detailText }) => [compactLabel, detailText])
    ).toEqual([
      [
        "BUTIN 16",
        "Il vole 8 or à chaque action, et s’enfuit avec à la troisième. Vaincu avant, il rend tout. Or volé : 16",
      ],
    ]);
    const labels = buildEnemyIntentChips(
      combat,
      enemy,
      "player",
      buildEnemyDefsMap().get("sidhe_raider")!.abilities[0],
      false,
      i18n.t.bind(i18n)
    ).map(({ label }) => label);
    expect(labels).toEqual(expect.arrayContaining(["Vole 8 or", "S’enfuit"]));
  });

  it("shows tezcatlipoca mirror markers and mirror echo chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("tezcatlipoca_echo", 0, {
      mechanicFlags: {
        tezcatlipoca_echo_phase2: 1,
        tezcatlipoca_echo_slot_1_family: 3,
        tezcatlipoca_echo_slot_1_value: 9,
        tezcatlipoca_echo_slot_2_family: 1,
        tezcatlipoca_echo_slot_2_value: 6,
      },
    });
    const ability = enemyDefs.get("tezcatlipoca_echo")?.abilities[0];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy, combat);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(
      computeEnemyEffectDamagePreview(
        combat,
        enemy,
        "player",
        ability!.effects[0]!,
        ability
      )
    ).toBe(19);
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Echo 3 Burn"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Echo 6 dmg"
    );
    expect(chips.some((chip) => chip.includes("Echo: +6 damage"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Ink Burn"))).toBe(true);

    // At a higher difficulty the echo strikes harder: both labels say so.
    const harder = buildCombatState(enemy, { enemyDamageScale: 2 });
    expect(
      buildEnemyStatusMarkers(enemy, harder).map((m) => m.compactLabel)
    ).toContain("Echo 12 dmg");
    expect(
      readIntents(
        harder,
        enemy,
        "player",
        ability,
        false,
        i18n.t.bind(i18n)
      ).some((chip) => chip.includes("Echo: +12 damage"))
    ).toBe(true);
  });

  it("shows dagda brew markers and cauldron resolve chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("dagda_shadow", 0, {
      mechanicFlags: {
        dagda_shadow_brew_type: 0,
        dagda_shadow_brew_progress: 1,
        dagda_shadow_cauldron_present: 1,
      },
    });
    const cauldron = buildEnemyState("dagda_cauldron", 0, {
      instanceId: "dagda-cauldron-1",
      mechanicFlags: {
        dagda_cauldron_brew_type: 0,
        dagda_cauldron_brew_progress: 1,
      },
    });
    const ability = enemyDefs.get("dagda_shadow")?.abilities[0];
    const combat = buildCombatState(enemy, {
      enemies: [enemy, cauldron],
    });

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability!,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain("Feast 1/2");
    expect(chips.some((chip) => chip.includes("heal 14"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Strength +2"))).toBe(true);
  });

  it("shows cernunnos crown markers and antler-scaled wrath chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("cernunnos_shade", 4, {
      mechanicFlags: {
        cernunnos_shade_antler_layers: 2,
      },
    });
    const ability = enemyDefs.get("cernunnos_shade")?.abilities[5];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability!,
      false,
      i18n.t.bind(i18n)
    );

    expect(
      computeEnemyEffectDamagePreview(
        combat,
        enemy,
        "player",
        ability!.effects[0]!,
        ability
      )
    ).toBe(29);
    expect(markers.map((marker) => marker.compactLabel)).toContain("Crown 2/3");
    expect(chips.some((chip) => chip.includes("+4/layer"))).toBe(true);
    expect(chips.some((chip) => chip.includes("incl. +8"))).toBe(true);
  });

  it("shows named hidden status injections in boss intent chips", async () => {
    await i18n.changeLanguage("en");

    // Shub's Eldritch Veil adds a Dazed to the discard in phase 2.
    const enemy = buildEnemyState("shub_spawn", 0, {
      currentHp: 60,
      mechanicFlags: { shub_spawn_phase2: 1 },
    });
    const ability = enemyDefs
      .get("shub_spawn")
      ?.abilities.find((candidate) => candidate.name === "Eldritch Veil");
    const combat = buildCombatState(enemy, {
      enemies: [enemy, buildEnemyState("shub_brood_nest")],
    });

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.includes("Dazed"))).toBe(true);
  });

  it("shows curse-scaling bonuses in boss intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("chapter_guardian", 3);
    const ability = enemyDefs.get("chapter_guardian")?.abilities[3];
    const combat = buildCombatState(enemy, {
      hand: [
        { instanceId: "c1", definitionId: "haunting_regret", upgraded: false },
      ],
      discardPile: [
        { instanceId: "c2", definitionId: "binding_curse", upgraded: false },
      ],
    });

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.includes("+2/curse"))).toBe(true);
    expect(chips.some((chip) => chip.includes("incl. +4"))).toBe(true);
  });

  it("surfaces pending phase-two extras in boss intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("chapter_guardian", 0, { currentHp: 70 });
    const ability = enemyDefs.get("chapter_guardian")?.abilities[0];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.startsWith("P2 "))).toBe(true);
    expect(chips.some((chip) => chip.includes("Binding Curse"))).toBe(true);
  });

  it("shows fenrir hunt markers and hunt-based intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("fenrir", 1, {
      mechanicFlags: {
        fenrir_hunt_remaining: 2,
      },
    });
    const ability = enemyDefs.get("fenrir")?.abilities[1];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain("Hunt 2/3");
    expect(
      markers.find((marker) => marker.detailLabel === "The Hunt")?.detailText
    ).toContain("+4 damage");
    expect(chips.some((chip) => chip.includes("+2/Hunt mark"))).toBe(true);
    expect(chips.some((chip) => chip.includes("incl. +4"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Summon Draugr"))).toBe(true);
  });

  it("shows hel queen death stance markers and cash-out intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("hel_queen", 3, {
      mechanicFlags: {
        hel_queen_phase2: 1,
        hel_queen_stance: 1,
        hel_queen_turns_until_swap: 1,
      },
    });
    const deadDraugr = buildEnemyState("draugr", 0, {
      instanceId: "draugr-dead",
      currentHp: 0,
    });
    const ability = enemyDefs.get("hel_queen")?.abilities[3];
    const combat = buildCombatState(enemy, {
      player: {
        ...basePlayer(),
        buffs: [{ type: "BLEED", stacks: 3, duration: 4 }],
      },
      enemies: [enemy, deadDraugr],
    });

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain("Death · 1");
    expect(
      markers.find((marker) => marker.detailLabel === "Death")?.detailText
    ).toContain("applies 1 Weak");
    expect(chips.some((chip) => chip.includes("Cashes out Bleed ×3"))).toBe(
      true
    );
    expect(chips.some((chip) => chip.includes("Restores Draugr"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Weak"))).toBe(true);
    expect(
      chips.some((chip) => chip.includes("P2 Switches stance every turn"))
    ).toBe(false);
  });

  it("shows baba yaga face markers and face-specific punish chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("baba_yaga_hut", 1, {
      mechanicFlags: {
        baba_yaga_hut_face: 2,
        baba_yaga_hut_turns_until_rotate: 1,
        baba_yaga_hut_turn_ink_spent: 1,
      },
    });
    const ability = enemyDefs.get("baba_yaga_hut")?.abilities[1];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Hearth 1/2"
    );
    expect(
      markers.find((marker) => marker.detailLabel === "Hearth")?.detailText
    ).toContain("It turns to Teeth in 1 turn");
    // Witchfire has no hidden card injection in the engine.
    expect(chips.some((chip) => chip.includes("Smudged Lens"))).toBe(false);
    expect(chips.some((chip) => chip.toLowerCase().includes("freeze 1"))).toBe(
      true
    );
  });

  it("shows medusa gaze markers and phase 2 pattern chips", async () => {
    await i18n.changeLanguage("en");

    const phaseTwoEnemy = buildEnemyState("medusa", 0, {
      mechanicFlags: {
        medusa_phase2: 1,
        medusa_gaze_initialized: 1,
        medusa_gaze_slot_1_pattern: 1,
        medusa_gaze_slot_2_pattern: 0,
        medusa_gaze_slot_1_progress: 1,
        medusa_gaze_slot_2_progress: 0,
      },
    });
    const ability = enemyDefs.get("medusa")?.abilities[0];
    const previewEnemy = buildEnemyState("medusa", 0, {
      currentHp: 60,
      mechanicFlags: {
        medusa_gaze_initialized: 1,
        medusa_gaze_slot_1_pattern: 1,
        medusa_gaze_slot_1_progress: 1,
      },
    });
    const previewCombat = buildCombatState(previewEnemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(phaseTwoEnemy);
    const chips = readIntents(
      previewCombat,
      previewEnemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Skill → Atk 1/2"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Atk → Atk 0/2"
    );
    expect(
      chips.some((chip) => chip.includes("Reveals a second forbidden pattern"))
    ).toBe(true);
  });

  it("shows ra sun markers and Solar Barrier eclipse chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("ra_avatar", 2, {
      block: 18,
      mechanicFlags: {
        ra_avatar_sun_charge: 2,
      },
    });
    const ability = enemyDefs.get("ra_avatar")?.abilities[2];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      { type: "enemy", instanceId: enemy.instanceId },
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Judgment if Ink is left"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Eclipse −1"
    );
    expect(
      chips.some((chip) => chip.includes("End turn with Ink: +1 Sun"))
    ).toBe(true);
    expect(chips.some((chip) => chip.includes("Break his Block"))).toBe(true);
  });

  it("shows ra judgment-ready damage bonus and drain chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("ra_avatar", 3, {
      mechanicFlags: {
        ra_avatar_sun_charge: 3,
      },
    });
    const ability = enemyDefs.get("ra_avatar")?.abilities[3];
    const combat = buildCombatState(enemy, {
      player: {
        ...basePlayer(),
        inkCurrent: 5,
      },
    });

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(
      computeEnemyEffectDamagePreview(
        combat,
        enemy,
        "player",
        ability!.effects[0]!,
        ability
      )
    ).toBe(32);
    expect(chips.some((chip) => chip.includes("+10 bonus"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Drains all your ink"))).toBe(
      true
    );
  });

  it("shows osiris scales markers and attack-verdict intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("osiris_judgment", 0, {
      mechanicFlags: {
        osiris_judgment_turn_damage: 10,
        osiris_judgment_turn_block: 1,
      },
    });
    const ability = enemyDefs.get("osiris_judgment")?.abilities[0];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Dmg 10 / Blk 1"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Too aggressive"
    );
    expect(chips.some((chip) => chip.includes("+5 bonus"))).toBe(true);
    // The blow and the verdict both carry Weak: it is announced once.
    expect(chips.filter((chip) => chip.includes("Weak"))).toEqual([
      "Weak 1 turn",
    ]);

    // On a harder run, the bonus reads as it lands: 24 and 8 make 32.
    const harder = readIntents(
      { ...combat, enemyDamageScale: 1.6 },
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );
    expect(harder).toContain("DMG 32");
    expect(harder.some((chip) => chip.includes("+8 bonus"))).toBe(true);

    // On an ally, the verdict still weakens the hero: two targets, two lines.
    const onAlly = readIntents(
      combat,
      enemy,
      { type: "ally", instanceId: "ally-1" },
      ability,
      false,
      i18n.t.bind(i18n)
    );
    expect(onAlly.filter((chip) => chip.includes("Weak"))).toEqual([
      "Weak 1 turn",
      "Weak 1 turn (you)",
    ]);
  });

  it("shows osiris phase-two threshold preview chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("osiris_judgment", 0, {
      currentHp: 80,
    });
    const ability = enemyDefs.get("osiris_judgment")?.abilities[0];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.startsWith("P2 "))).toBe(true);
    expect(chips.some((chip) => chip.includes("gap falls to 5"))).toBe(true);
  });

  it("shows soundiata verse markers and verse-resolution chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("soundiata_spirit", 0, {
      mechanicFlags: {
        soundiata_spirit_phase2: 1,
        soundiata_spirit_slot_1_chapter: 0,
        soundiata_spirit_slot_1_progress: 1,
        soundiata_spirit_slot_2_chapter: 2,
        soundiata_spirit_slot_2_progress: 0,
        soundiata_spirit_slot_1_interrupt_progress: 6,
        soundiata_spirit_slot_2_interrupt_progress: 0,
      },
    });
    const ability = enemyDefs.get("soundiata_spirit")?.abilities[0];
    const combat = buildCombatState(enemy, {
      enemies: [enemy, buildEnemyState("mask_hunter")],
    });

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Rally 6/14"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain("War 0/14");
    expect(chips.some((chip) => chip.includes("Group +2 Strength"))).toBe(true);
  });

  it("says that a verse is interrupted instead of asking for 0 more damage", async () => {
    await i18n.changeLanguage("fr");
    const [verse] = buildEnemyStatusMarkers(
      buildEnemyState("soundiata_spirit", 0, {
        mechanicFlags: {
          soundiata_spirit_slot_1_chapter: 1,
          soundiata_spirit_slot_1_interrupt_progress: 12,
        },
      })
    );
    expect(verse?.compactLabel).toBe("Bouclier interrompu");
    expect(verse?.detailText).not.toMatch(/encore 0|12\/12/);
  });

  it("merges the armor breaking part of an attack into one label", async () => {
    await i18n.changeLanguage("fr");
    const enemy = buildEnemyState("tome_colossus");
    const ability = enemyDefs
      .get("tome_colossus")!
      .abilities.find((entry) => entry.name === "Armor Shatter");
    const chips = (block: number) =>
      readIntents(
        buildCombatState(enemy, { player: { ...basePlayer(), block } }),
        enemy,
        "player",
        ability,
        false,
        i18n.t.bind(i18n)
      );
    expect(chips(0)).toContain("DÉG 2, +1 par 3 Armure restante");
    expect(chips(11)).toContain("DÉG 5, dont 3 à cause de l’Armure");
    expect(chips(0).join(" ")).not.toContain("DÉG 0");
  });

  it("shows nyarlathotep prophecy markers and prophecy chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("nyarlathotep_shard", 0, {
      mechanicFlags: {
        nyarlathotep_shard_phase2: 1,
        nyarlathotep_shard_slot_1_omen: 0,
        nyarlathotep_shard_slot_1_consumed: 0,
        nyarlathotep_shard_slot_2_omen: 3,
        nyarlathotep_shard_slot_2_consumed: 1,
      },
    });
    const ability = enemyDefs.get("nyarlathotep_shard")?.abilities[0];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Taboo Draw"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Skill free"
    );
    expect(chips.some((chip) => chip.includes("Draw taboo"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Haunting Regret"))).toBe(true);
  });

  it("shows shub brood markers, nest timers, and brood intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("shub_spawn", 2, {
      mechanicFlags: {
        shub_spawn_phase2: 1,
        shub_spawn_nest_count: 1,
        shub_spawn_next_hatch: 1,
      },
    });
    const nest = buildEnemyState("shub_brood_nest", 0, {
      mechanicFlags: {
        shub_brood_nest_timer: 1,
      },
    });
    const ability = enemyDefs
      .get("shub_spawn")
      ?.abilities.find((entry) => entry.name === "Spawn Eruption");
    const combat = buildCombatState(enemy, {
      enemies: [enemy, nest],
    });

    expect(ability).toBeDefined();

    const bossMarkers = buildEnemyStatusMarkers(enemy);
    const nestMarkers = buildEnemyStatusMarkers(nest);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(bossMarkers.map((marker) => marker.compactLabel)).toContain(
      "Nests 1/2"
    );
    expect(nestMarkers.map((marker) => marker.compactLabel)).toContain(
      "Hatches in 1"
    );
    expect(chips.some((chip) => chip.includes("Brood Nest"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Shoggoth Spawn"))).toBe(true);
  });

  it("shows anansi loom markers and web-on-complete chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("anansi_weaver", 0, {
      mechanicFlags: {
        anansi_weaver_phase2: 1,
        anansi_weaver_pattern: 3,
        anansi_weaver_progress: 1,
        anansi_weaver_stalled: 0,
        anansi_weaver_webbed_count: 1,
      },
    });
    const ability = enemyDefs.get("anansi_weaver")?.abilities[0];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Atk + Skill + Ink 1/3"
    );
    expect(markers.map((marker) => marker.compactLabel)).toContain("Webbed 1");
    expect(chips.some((chip) => chip.includes("webs the last card"))).toBe(
      true
    );
    expect(chips.some((chip) => chip.includes("Binding Curse"))).toBe(true);
  });

  it("shows hydra head state markers and regrow preview chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("hydra_aspect", 0, {
      mechanicFlags: {
        hydra_heads_left: 1,
        hydra_heads_right: 0,
        hydra_heads_center: 3,
      },
    });
    const rightHead = buildEnemyState("hydra_head_right");
    const ability = enemyDefs.get("hydra_aspect")?.abilities[0];
    const combat = buildCombatState(enemy, {
      enemies: [enemy, rightHead],
    });

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain("Heads 1/2");
    expect(markers.map((marker) => marker.compactLabel)).toContain("Regrow 1");
    expect(chips.some((chip) => chip.includes("Hydra Head"))).toBe(true);
  });

  it("shows quetzalcoatl stance markers and phase 2 skyfall chips", async () => {
    await i18n.changeLanguage("en");

    const phaseTwoEnemy = buildEnemyState("quetzalcoatl_wrath", 0, {
      mechanicFlags: {
        quetzalcoatl_wrath_phase2: 1,
        quetzalcoatl_wrath_stance: 0,
        quetzalcoatl_wrath_hit_count: 1,
      },
    });
    const ability = enemyDefs.get("quetzalcoatl_wrath")?.abilities[0];
    const previewEnemy = buildEnemyState("quetzalcoatl_wrath", 0, {
      currentHp: 70,
      mechanicFlags: {
        quetzalcoatl_wrath_stance: 0,
        quetzalcoatl_wrath_hit_count: 1,
      },
    });
    const previewCombat = buildCombatState(previewEnemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(phaseTwoEnemy);
    const chips = readIntents(
      previewCombat,
      previewEnemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain("Airborne");
    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Knockdown 1/2"
    );
    expect(
      chips.some((chip) => chip.includes("Knockdown now needs only 2 hit(s)"))
    ).toBe(true);
    expect(chips.some((chip) => chip.includes("inflicts 2 Bleed"))).toBe(true);
  });

  it("shows koschei immortality markers and reseal intent chips", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("koschei_deathless", 2, {
      mechanicFlags: {
        koschei_deathless_phase2: 1,
        koschei_deathless_stage: 1,
        koschei_deathless_reseal_pending: 1,
        koschei_deathless_reseal_used: 1,
      },
    });
    const ability = enemyDefs.get("koschei_deathless")?.abilities[2];
    const combat = buildCombatState(enemy);

    expect(ability).toBeDefined();

    const markers = buildEnemyStatusMarkers(enemy);
    const chips = readIntents(
      combat,
      enemy,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(markers.map((marker) => marker.compactLabel)).toContain(
      "Deathless 1/3"
    );
    expect(
      markers.find((marker) => marker.detailLabel === "Hidden Death")
        ?.detailText
    ).toContain("reforms");
    expect(chips.some((chip) => chip.includes("Restores Black Egg"))).toBe(
      true
    );
    expect(chips.some((chip) => chip.includes("heal 6"))).toBe(true);
  });

  it("shows chapter guardian bindings and their progress as enemy status markers", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("chapter_guardian", 0, {
      mechanicFlags: {
        chapter_guardian_binding_martial_active: 1,
        chapter_guardian_binding_script_active: 1,
        chapter_guardian_binding_ink_active: 1,
        chapter_guardian_turn_attacks: 2,
        chapter_guardian_turn_block_gained: 7,
        chapter_guardian_turn_ink_spent: 1,
      },
    });

    const markers = buildEnemyStatusMarkers(enemy);

    expect(markers.map((marker) => marker.compactLabel)).toEqual(
      expect.arrayContaining(["Attacks 2/3", "Block 7/12", "Ink 1/3"])
    );
    expect(
      markers.find((marker) => marker.detailLabel === "Martial Binding")
        ?.detailText
    ).toContain("deals 20 damage at most");
    expect(
      markers.find((marker) => marker.detailLabel === "Ink Binding")?.detailText
    ).toContain("Haunting Regret");
  });

  it("updates chapter guardian status markers for open chapter and phase 2", async () => {
    await i18n.changeLanguage("en");

    const openEnemy = buildEnemyState("chapter_guardian", 0, {
      mechanicFlags: {
        chapter_guardian_open_chapter: 1,
        chapter_guardian_binding_martial_active: 0,
        chapter_guardian_binding_script_active: 0,
        chapter_guardian_binding_ink_active: 0,
      },
    });
    const phaseTwoEnemy = buildEnemyState("chapter_guardian", 0, {
      mechanicFlags: {
        chapter_guardian_phase2: 1,
        chapter_guardian_binding_martial_active: 1,
        chapter_guardian_binding_script_active: 1,
        chapter_guardian_binding_ink_active: 1,
      },
    });

    const openMarkers = buildEnemyStatusMarkers(openEnemy);
    const phaseTwoMarkers = buildEnemyStatusMarkers(phaseTwoEnemy);

    expect(openMarkers.map((marker) => marker.compactLabel)).toContain(
      "Open ×1.5"
    );
    expect(
      phaseTwoMarkers.find((marker) => marker.detailLabel === "Martial Binding")
        ?.detailText
    ).toContain("deals 18 damage at most");
    expect(
      phaseTwoMarkers.find((marker) => marker.detailLabel === "Script Binding")
        ?.detailText
    ).toContain("Guardian +8 Block");
    expect(
      phaseTwoMarkers.find((marker) => marker.detailLabel === "Ink Binding")
        ?.detailText
    ).toContain("Binding Curse");
  });

  it("shows archivist cost redactions in intent chips when the black inkwell lives", async () => {
    await i18n.changeLanguage("en");

    const archivist = buildEnemyState("the_archivist", 1);
    const blackInkwell = buildEnemyState("archivist_black_inkwell", 0);
    const paleInkwell = buildEnemyState("archivist_pale_inkwell", 0);
    const ability = enemyDefs.get("the_archivist")?.abilities[1];
    const combat = buildCombatState(archivist, {
      enemies: [archivist, blackInkwell, paleInkwell],
    });

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      archivist,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.includes("+1 cost"))).toBe(true);
  });

  it("shows inkwell restore info in intent chips", async () => {
    await i18n.changeLanguage("en");

    const blackInkwell = buildEnemyState("archivist_black_inkwell", 0);
    const ability = enemyDefs.get("archivist_black_inkwell")?.abilities[0];
    const combat = buildCombatState(blackInkwell);

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      blackInkwell,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(
      chips.some((chip) => chip.includes("Alive: +1 cost on some cards"))
    ).toBe(true);
  });

  it("shows archivist reinvokes in phase-two previews when an inkwell is missing", async () => {
    await i18n.changeLanguage("en");

    const archivist = buildEnemyState("the_archivist", 0, { currentHp: 70 });
    const blackInkwell = buildEnemyState("archivist_black_inkwell", 0);
    const paleInkwell = buildEnemyState("archivist_pale_inkwell", 0, {
      currentHp: 0,
    });
    const ability = enemyDefs.get("the_archivist")?.abilities[0];
    const combat = buildCombatState(archivist, {
      enemies: [archivist, blackInkwell, paleInkwell],
    });

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      archivist,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.includes("P2"))).toBe(true);
    expect(chips.some((chip) => chip.includes("Restores Pale Inkwell"))).toBe(
      true
    );
    expect(chips.some((chip) => chip.includes("+1 cost"))).toBe(true);
    expect(
      chips.some((chip) => chip.includes("loses upgrade and inked version"))
    ).toBe(true);
  });

  it("shows Corrupted Index restoring a missing inkwell before redacting", async () => {
    await i18n.changeLanguage("en");

    const archivist = buildEnemyState("the_archivist", 2);
    const blackInkwell = buildEnemyState("archivist_black_inkwell", 0, {
      currentHp: 0,
    });
    const paleInkwell = buildEnemyState("archivist_pale_inkwell", 0);
    const ability = enemyDefs.get("the_archivist")?.abilities[2];
    const combat = buildCombatState(archivist, {
      enemies: [archivist, blackInkwell, paleInkwell],
    });

    expect(ability).toBeDefined();

    const chips = readIntents(
      combat,
      archivist,
      "player",
      ability,
      false,
      i18n.t.bind(i18n)
    );

    expect(chips.some((chip) => chip.includes("Restores Black Inkwell"))).toBe(
      true
    );
    expect(chips.some((chip) => chip.includes("Binding Curse"))).toBe(true);
  });
});

describe("whom an announced move is aimed at", () => {
  const announce = (definitionId: string, moveName: string) => {
    const ability = enemyDefs
      .get(definitionId)!
      .abilities.find((move) => move.name === moveName)!;
    const enemy = buildEnemyState(definitionId);
    const combat = buildCombatState(enemy);
    return resolveEnemyIntentTargetLabel(
      combat,
      getAnnouncedTarget(
        enemy,
        ability,
        resolveEnemyAbilityTarget(combat, enemy, ability)
      ),
      i18n.t
    );
  };

  it("names the enemy itself for every move that only protects it", () => {
    for (const { id, abilities } of enemyDefs.values())
      for (const { name, effects } of abilities) {
        const onlyProtects =
          effects.length > 0 &&
          effects.every(({ type }) => type === "BLOCK" || type === "HEAL");
        if (onlyProtects)
          expect(announce(id, name), `${id} ${name}`).not.toBe(
            i18n.t("combat.you")
          );
      }
  });

  it("still says you for an attack or a curse", () => {
    expect(announce("gorgon", "Stone Gaze")).toBe(i18n.t("combat.you"));
    // Protects the Guardian and weakens the hero.
    expect(announce("chapter_guardian", "Fortify Binding")).toBe(
      i18n.t("combat.you")
    );
  });
});

describe("boss status markers wording", () => {
  it("localizes engine card-step patterns, keeping order arrows", async () => {
    await i18n.changeLanguage("fr");
    const t = i18n.t.bind(i18n);

    expect(localizeCardStepPattern("SKL > ATK", "short", t)).toBe("Comp → Atq");
    expect(localizeCardStepPattern("ATTACK -> SKILL", "long", t)).toBe(
      "Attaque → Compétence"
    );
    expect(localizeCardStepPattern("ATK + SKL + INK", "short", t)).toBe(
      "Atq + Comp + Encre"
    );
  });

  it("shows French compact labels instead of English engine words", async () => {
    await i18n.changeLanguage("fr");

    const fenrir = buildEnemyState("fenrir", 0, {
      mechanicFlags: { fenrir_hunt_remaining: 2 },
    });
    const medusa = buildEnemyState("medusa", 0);

    expect(
      buildEnemyStatusMarkers(fenrir).map((marker) => marker.compactLabel)
    ).toContain("Chasse 2/3");
    const medusaLabels = buildEnemyStatusMarkers(medusa).map(
      (marker) => marker.compactLabel
    );
    expect(medusaLabels.length).toBeGreaterThan(0);
    for (const label of medusaLabels) {
      expect(label).not.toMatch(/GAZE|ATK|SKL/);
    }
  });

  it("does not promise a phase 2 reseal once Koschei is down to the needle", async () => {
    await i18n.changeLanguage("en");

    const enemy = buildEnemyState("koschei_deathless", 0, {
      mechanicFlags: {
        koschei_deathless_phase2: 1,
        koschei_deathless_stage: 2,
        koschei_deathless_reseal_used: 0,
      },
    });
    const marker = buildEnemyStatusMarkers(enemy).find(
      (entry) => entry.detailLabel === "Hidden Death"
    );

    expect(marker?.compactLabel).toBe("Deathless 2/3");
    expect(marker?.detailText).not.toContain("reforms once");
  });

  it("only flags Ra's sun as imminent when ending the turn with ink would fill it", async () => {
    await i18n.changeLanguage("en");

    const calm = buildEnemyState("ra_avatar", 0, {
      mechanicFlags: { ra_avatar_sun_charge: 0 },
    });
    const calmMarker = buildEnemyStatusMarkers(calm).find(
      (marker) => marker.key === "ra-sun"
    );
    expect(calmMarker?.compactLabel).toBe("Sun 0/3");
    expect(calmMarker?.detailText).not.toContain("Careful");

    const imminent = buildEnemyStatusMarkers(
      buildEnemyState("ra_avatar", 0, {
        mechanicFlags: { ra_avatar_sun_charge: 2 },
      })
    ).find((marker) => marker.key === "ra-sun");
    expect(imminent?.detailText).toContain("Careful");
  });

  it("shows the Archivist's living inkwells and each inkwell's redactions", async () => {
    await i18n.changeLanguage("en");

    const archivist = buildEnemyState("the_archivist", 0);
    const blackInkwell = buildEnemyState("archivist_black_inkwell", 0);
    const paleInkwell = buildEnemyState("archivist_pale_inkwell", 0, {
      currentHp: 0,
    });
    const combat = buildCombatState(archivist, {
      enemies: [archivist, blackInkwell, paleInkwell],
      cardRedactions: [
        {
          cardInstanceId: "strike-1",
          sourceEnemyDefinitionId: "archivist_black_inkwell",
          type: "COST",
        },
        {
          cardInstanceId: "strike-2",
          sourceEnemyDefinitionId: "archivist_black_inkwell",
          type: "COST",
        },
      ],
    });

    expect(
      buildEnemyStatusMarkers(archivist, combat).map(
        (marker) => marker.compactLabel
      )
    ).toContain("Inkwells 1/2");
    expect(
      buildEnemyStatusMarkers(blackInkwell, combat).map(
        (marker) => marker.compactLabel
      )
    ).toContain("+1 cost ×2");
    // Without combat context (older callers), no Archivist marker is invented.
    expect(buildEnemyStatusMarkers(archivist)).toEqual([]);
  });
});

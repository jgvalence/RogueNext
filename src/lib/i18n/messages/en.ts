export const en = {
  pwa: {
    later: "Later",
    updateReady: "A new version of Panlibrarium is ready.",
    update: "Update",
    installHint: "Install Panlibrarium to launch it from your home screen.",
    install: "Install game",
  },
  menu: {
    resultCount_one: "{{count}} result",
    resultCount_other: "{{count}} results",
    clearFilters: "Clear filters",
    showMore: "Show {{count}} more ({{remaining}} left)",
    backToStory: "Back to “{{title}}”",
    cardDetails: "Card and upgrades",
    playTime: "Active play time",
    notRecorded: "Not recorded",
    finalDeck: "Final deck",
    remainingHp: "Remaining HP",
    remainingGold: "Remaining gold",
    retry: "Try again",
    searchEnemy: "Find a creature",
    details: "Expedition details",
    home: "Home",
    subtitle: "The archives of worlds",
    navigation: "Panlibrarium navigation",
    expedition: "Expedition",
    library: "Library",
    collection: "Collection",
    bestiary: "Bestiary",
    scribe: "Erased Scribe",
    history: "History",
    leaderboard: "Leaderboard",
    rules: "Rules",
    releaseNotes: "What's new",
    skip: "Skip to content",
    footer: "Every recovered story restores a world.",
    libraryKicker: "The memory of Panlibrarium",
    libraryIntro:
      "Restore forgotten stories. Every recovered tome opens new paths for your next expeditions.",
    restored: "stories restored",
    available: "within your reach",
    remaining: "still to restore",
    chapters: "worlds to explore",
    chooseChapter: "Browse the shelves",
    resources: "Your story fragments",
    chapterProgress: "{{count}} / {{total}} stories restored",
    availableCount: "{{count}} within your reach",
    storyRestored: "Story restored: {{title}}",
    restoredState: "Restored",
    availableState: "Ready to restore",
    resourceState: "Missing fragments",
    exchangeState: "Within reach by exchange",
    prerequisiteState: "After: {{list}}",
    inspect: "Inspect tome",
    effectiveBonus: "For your next expeditions",
    viewPrerequisite: "View this prerequisite",
    resume: "Resume expedition",
    newJourney: "Open a new chapter",
    rulesIndex: "In this handbook",
  },
  visual: {
    illustration: "Artwork",
    viewIllustration: "View full artwork",
    closeIllustration: "Close artwork",
    previewHint: "Close to return to your hand and choose a card.",
    powers: "Powers",
    buy: "Buy",
    inspectCard: "Read",
    handHint: "Swipe to browse · Read for details",
  },
  common: {
    language: "Language",
    french: "FR",
    english: "EN",
    close: "Close",
    back: "Back",
  },
  home: {
    kicker: "Deck-builder Roguelike",
    subtitle: "Explore books of mythology. Build your deck. Survive.",
    play: "Play",
    library: "Library",
    leaderboard: "Leaderboard",
    runs: "History",
    rules: "Rules",
    releaseNotes: "What's new",
    logout: "Logout",
    signup: "Sign up",
    signin: "Sign in",
    loginHint: "Sign in to save your progression",
    signedInHint: "Your grimoire is open. Begin your next expedition.",
    ritualKicker: "Route Planner",
    ritualTitle: "Expedition Plan",
    ritualSubtitle:
      "Trace your path, refine your deck, then crush the final boss.",
    pathLabel: "Progression sequence",
    modeLabel: "Mode",
    modeValue: "Tactical roguelike",
    pathSteps: ["Combat", "Elite", "Merchant", "Boss"],
    quickFacts: {
      floors: "Floors",
      rooms: "Rooms / floor",
      rewardChoices: "Card choices",
      startingEnergy: "Starting energy",
    },
    tags: [
      "Tactical combat",
      "Deck-building",
      "World mythologies",
      "Roguelike",
    ],
  },
  leaderboard: {
    unverified:
      "Indicative leaderboard: runs are simulated on the player's device and are not certified for competition.",
    kicker: "Global Leaderboard",
    title: "Hall of Archivists",
    subtitle:
      "Compare infinite progression or best victory times by difficulty.",
    backHome: "Home",
    loadError: "Unable to load leaderboard: {{message}}",
    rankings: {
      current: "Current ranking",
      former: "Former ranking",
      currentSummary:
        "Wins since 27 December 2026, on floors of 8 rooms. A single win is enough to be ranked.",
      formerSummary:
        "Wins on floors of 16 rooms, the format used before 27 December 2026.",
    },
    empty: "No win yet.",
    emptyTimes: "No victory time for this selection.",
    formerHint: "Wins from before 27 December 2026 are under “Former ranking”.",
    winsAtBest: "{{total}} ({{wins}} on D{{difficulty}})",
    playerFallback: "Archivist {{id}}",
    you: "You",
    censorBeaten: "Censor beaten D{{difficulty}}",
    infiniteFloor: "Floor {{floor}}",
    infiniteFloorAt: "D{{difficulty}} · floor {{floor}}",
    noTime: "-",
    none: "-",
    filters: {
      kicker: "Leaderboard Sorting",
      limit: "Showing top {{count}} players.",
      sortLabel: "Sort by",
      difficultyLabel: "Difficulty",
      allDifficulties: "All difficulties",
      summaryProgression:
        "Progression ranking: highest difficulty first, then Infinite mode (difficulty, then floor), wins at the highest difficulty, total wins, and time.",
      summaryVictoryTimeAll:
        "Ranking by fastest victory time across all difficulties.",
      summaryVictoryTimeDifficulty:
        "Ranking by fastest victory time on D{{difficulty}}.",
      sortOptions: {
        progression: "Progression",
        victoryTime: "Victory Time",
      },
    },
    columns: {
      rank: "Rank",
      player: "Player",
      wins: "Wins",
      runs: "Expeditions",
      winRate: "Win Rate",
      bestInfiniteFloor: "Infinite Mode",
      bestDifficulty: "Highest Difficulty",
      bestTime: "Times by Difficulty",
      bestTimeVictory: "Victory Time",
      bestTimeDifficulty: "Victory Time D{{difficulty}}",
    },
  },
  runs: {
    kicker: "Expedition Log",
    title: "Run History",
    subtitle: "Your last 50 completed runs.",
    backHome: "Home",
    loadError: "Unable to load history: {{message}}",
    empty: "No completed runs yet. Start your first expedition!",
    columns: {
      floor: "Floor",
      difficulty: "Diff.",
      score: "Score",
      relics: "Relics",
      stories: "Stories",
    },
    status: {
      VICTORY: "Victory",
      DEFEAT: "Defeat",
    },
    censorBeaten: "Censor beaten",
    censorMet: "Censor fought",
  },
  releaseNotes: {
    kicker: "Release notes",
    title: "What's new",
    subtitle: "Changes to Panlibrarium, newest first.",
    backHome: "Home",
    latest: "Latest",
    newBadge: "New",
    sections: {
      gameplay: "Gameplay",
      balance: "Balance",
      interface: "Interface",
      fixes: "Fixes",
    },
    reconstructed:
      "Notes from before December 2026 were reconstructed from the project history.",
  },
  relicArchetype: {
    BLEED: "Bleed",
    BLOCK: "Block",
    DRAW: "Draw",
    EXHAUST: "Exhaust",
    HEAL: "Heal",
    INK: "Ink",
    POISON: "Poison",
    STRENGTH: "Strength",
  },
  auth: {
    back: "Back",
    password: "Password",
    username: "Username",
    usernamePlaceholder: "Explorer",
    signin: {
      subtitle: "Sign in to continue",
      invalidCredentials: "Incorrect username or password",
      tooManyAttempts:
        "Too many attempts. Wait 15 minutes, then sign in again.",
      loading: "Signing in...",
      submit: "Sign in",
      noAccount: "No account yet?",
      goSignup: "Sign up",
    },
    signup: {
      subtitle: "Create your account to play",
      passwordPlaceholder: "6 characters minimum",
      loading: "Signing up...",
      submit: "Sign up",
      hasAccount: "Already have an account?",
      goSignin: "Sign in",
      autoSigninError: "Account created, but sign-in failed. Please try again.",
    },
  },
  biome: {
    LIBRARY: "The Library",
    VIKING: "Viking Lands",
    GREEK: "Ancient Greece",
    EGYPTIAN: "Eternal Egypt",
    LOVECRAFTIAN: "Lovecraftian Abyss",
    AZTEC: "Aztec Empire",
    CELTIC: "Celtic Forests",
    RUSSIAN: "Russian Steppes",
    AFRICAN: "African Savannas",
  },
  library: {
    bonusReducedByCap: "{{bonus}} and +{{gold}} starting gold: cap reached",
    bonusPastCap:
      "+{{gold}} starting gold instead: this bonus is already at its cap",
    backHome: "Home",
    title: "Panlibrarium Library",
    collectedStories: "{{unlocked}}/{{total}} stories collected",
    collection: "Collection",
    bestiary: "Bestiary",
    startRun: "Start Expedition",
    tier: "Tier",
    permanentBonus: "Permanent bonus",
    cost: "Cost",
    availableAmount: "available",
    prerequisites: "Prerequisites",
    ownedStory: "Story owned",
    unlocking: "Unlocking...",
    missingAmount: "You are missing {{list}}.",
    exchangeOffer:
      "You can make up for it with other resources, two for one: {{list}}.",
    exchangeHint:
      "Short of one resource? {{rate}} resources from other realms stand for 1.",
    exchangeUnlock: "Exchange and unlock",
    unlock: "Unlock",
    missingPrereqs: "Missing prerequisites",
    insufficientResources: "Insufficient resources",
    genericError: "An error occurred.",
    reservedByActiveRun:
      "Held by your current expedition: {{list}}. They will be spent when the expedition ends.",
    loadErrorTitle: "Failed to load the library",
    collectionLoadErrorTitle: "Failed to load the collection",
    firstVisitTutorial: {
      kicker: "Library tutorial",
      title: "This is where expeditions become permanent progression",
      description:
        "The Library is your long-term progression hub. Resources earned during expeditions are spent here to unlock stories that strengthen every future expedition.",
      resourcesTitle: "Resources",
      resourcesDescription:
        "Elites and bosses grant the resource of their realm, more on each difficulty. The bar at the top shows your current stock so you can see which stories you can afford.",
      treeTitle: "Skill tree",
      treeDescription:
        "Each book is a node in the tree. Unlocking a story grants a permanent bonus, but deeper branches require prerequisites or more resources first.",
      tip: "Start with the accessible Library realm nodes, then branch out as your expeditions bring back more resources.",
      gotIt: "Explore the library",
    },
    guidedStoryTutorial: {
      kicker: "First purchase",
      description:
        "You recovered exactly enough Pages to unlock the Encyclopedia of Knowledge. This story grants +1 draw on all your future expeditions.",
    },
    bonus: {
      extraDraw: "+{{value}} draw each turn",
      extraEnergyMax: "+{{value}} max energy",
      extraInkMax: "+{{value}} max ink",
      inkPerCardChance: "+{{value}}% chance to gain ink on card play",
      inkPerCardValue: "+{{value}} ink when proc triggers",
      startingInk: "Start combat with +{{value}} ink",
      startingBlock: "+{{value}} block at combat start",
      startingStrength: "+{{value}} strength at combat start",
      startingFocus:
        "+{{value}} Focus at combat start (+{{value}} to every Block gain)",
      startingRegen: "Recover +{{value}} HP at turn start",
      firstHitDamageReduction: "First hit taken: -{{value}}% damage",
      extraHp: "+{{value}} max HP",
      extraHandAtStart: "+{{value}} cards in opening hand",
      firstInkDiscount:
        "First card played with Ink in each fight: {{value}} less Ink",
      costlyCardDiscount:
        "First card costing 3 Energy or more in each fight: {{value}} less Energy",
      attackBonus: "+{{value}} attack card damage",
      allyHp: "+{{value}} max HP for your allies",
      allySlots_one: "+{{count}} ally slot",
      allySlots_other: "+{{count}} ally slots",
      unlockAllies_one: "Unlocks allies ({{count}} slot)",
      unlockAllies_other: "Unlocks allies ({{count}} slots)",
      startingGold: "+{{value}} starting gold each expedition",
      extraCardRewardChoices: "+{{value}} card reward choices (except bosses)",
      relicDiscount: "{{value}}% relic discount",
      lootLuck: "+{{value}} loot quality",
      rewardRerolls_one: "+{{count}} reward reroll per combat",
      rewardRerolls_other: "+{{count}} reward rerolls per combat",
      eliteRelicChoices_one:
        "{{count}} more relic to choose from after an elite",
      eliteRelicChoices_other:
        "{{count}} more relics to choose from after an elite",
      startingCardRemoval:
        "At the start of each expedition, you may remove one card from your deck",
      startingItems_one: "Start each expedition with {{count}} random item",
      startingItems_other: "Start each expedition with {{count}} random items",
      startOptions_one: "+{{count}} starting option offered",
      startOptions_other: "+{{count}} starting options offered",
      realmChoices_one: "+{{count}} realm to choose from between floors",
      realmChoices_other: "+{{count}} realms to choose from between floors",
      cardRefusalGold: "Turning down a card reward: +{{value}} gold",
      unlockInkPower: "Unlock ink power {{power}}",
      unlockPowerSlot: "Unlock power slot {{slot}}",
      healAfterCombat: "Recover {{value}}% max HP after combat",
      healAfterEliteOrBoss:
        "Recover {{value}}% of max HP after defeating an elite or boss",
      healAfterCombatFlat: "Recover {{value}} HP after combat",
      exhaustKeepChance:
        "{{value}}% chance for a non-Power Exhaust card to be kept",
      survivalOnce: "Survive at 1 HP once per expedition",
      freeUpgradePerRun: "Upgrade one card for free each expedition",
      startingUncommonCardChoice:
        "Start each expedition with a choice of 3 uncommon cards",
      startingRareCard: "Start each expedition with a random rare card",
    },
  },
  gameHub: {
    loading: "Loading...",
    retry: "Retry",
    unknownError: "Unable to load game data.",
    failedToStart: "Failed to start game: {{message}}",
  },
  collection: {
    title: "Collection",
    unlockedCount: "{{unlocked}}/{{total}} unlocked",
    cardSummary: "{{unlocked}} unlocked - {{locked}} locked - {{total}} cards",
    relicSummary:
      "{{unlocked}} unlocked - {{locked}} locked - {{total}} relics",
    backToLibrary: "Back to Library",
    startRun: "Start Expedition",
    tabs: {
      runOptions: "Starting options",
      cards: "Cards",
      relics: "Relics",
    },
    allBiomes: "All realms",
    allTypes: "All types",
    attack: "Attack",
    defenseSkill: "Defense (Skill)",
    power: "Power",
    allOwnerships: "All origins",
    neutralOnly: "Neutral",
    characterTypedOnly: "Character-specific",
    allRarities: "All rarities",
    bossRelicRarity: "Boss relic",
    allStates: "All states",
    unlocked: "Unlocked",
    locked: "Locked",
    searchPlaceholder: "Search card name...",
    searchRelicPlaceholder: "Search relic name...",
    noCardsForFilters: "No cards match these filters.",
    noRelicsForFilters: "No relics match these filters.",
    energy: "energy",
    neutralBadge: "Neutral",
    characterTypedBadge: "Linked to {{character}}",
    relicSourceBoss: "Source: boss {{boss}}",
    relicSourceGeneral: "Source: general",
    whyLocked: "Why this card is locked",
    whyRelicLocked: "Why this relic is locked",
    missingCondition: "Missing condition",
    progress: "Progress",
    alwaysUnlocked: "Always unlocked",
    cardUnlock: {
      elites_one: "Defeat {{count}} elite: {{biome}}",
      elites_other: "Defeat {{count}} elites: {{biome}}",
      bosses_one: "Defeat {{count}} boss: {{biome}}",
      bosses_other: "Defeat {{count}} bosses: {{biome}}",
      runs_one: "Finish {{count}} expedition through: {{biome}}",
      runs_other: "Finish {{count}} expeditions through: {{biome}}",
      withHero: "{{condition}} (with {{hero}})",
      kills: "Defeat {{enemy}} {{count}} times",
      story: "Restore the story “{{story}}”",
      goals: "{{progress}} goals",
    },
    relicUnlockBestGold: "Reach {{gold}} gold in a single expedition",
    relicUnlockDifficultyWins:
      "Win {{wins}} expedition(s) on difficulty {{difficulty}}",
    relicUnlockCharacterDifficultyWins:
      "Win {{wins}} expedition(s) on difficulty {{difficulty}} with {{character}}",
    runConditions: {
      title: "Starting options",
      summary:
        "{{unlocked}}/{{total}} unlocked - Expeditions: {{runs}} - Wins: {{wins}}",
      unlockCondition: "Unlock condition",
      unlockRuns: "Complete at least {{runs}} expedition(s)",
      unlockWins: "Win at least {{wins}} expedition(s)",
      unlockEnemyKills: "Defeat {{enemy}} {{kills}} time(s)",
      unlockLootedCard: "Obtain {{card}} at least once",
      unlockRunsAndWins:
        "Complete at least {{runs}} expedition(s) and win {{wins}} expedition(s)",
    },
  },
  libraryKeys: {
    held_one: "{{count}} key out of {{total}}",
    held_other: "{{count}} keys out of {{total}}",
    toFind: "A key to find",
  },
  scribeStory: {
    title: "The Erased Scribe",
    met_one: "{{count}} meeting out of {{total}}",
    met_other: "{{count}} meetings out of {{total}}",
    intro: "Read again what he told you.",
    lastBoss: "The final boss",
    censor: "The Censor",
    effectTitle: "What your answers have changed",
    effectNone: "{{boss}} keeps all his HP.",
    effectWeaker: "{{boss}} has {{percent}}% less HP.",
    effectStronger: "{{boss}} has {{percent}}% more HP.",
    answers:
      "{{helped}} for him · {{taken}} for yourself · {{free}} with nothing given or taken",
    door: "The final boss waits behind a door with five locks. Each difficulty you win gives a key.",
    doorOpen:
      "You have all the keys: after each victory, the door of the final boss opens.",
    meeting: "Meeting {{number}}",
    first:
      "He writes between two shelves of the Library. Look for him in an event room, on the first floor.",
    next: "This is the next one. It may come up in an event room.",
    keys_one: "It takes {{count}} key.",
    keys_other: "It takes {{count}} keys.",
    later: "It follows meeting {{number}}.",
    yourAnswer: "Your answer: {{answer}}",
    bossUnchanged: "Final boss unchanged",
    ending: "The end of the story",
  },
  bestiary: {
    title: "Realm Bestiary",
    cardDossier: "{{enemy}} Dossier",
    cardTrophy: "{{enemy}} Trophy",
    discoveredCount: "{{discovered}}/{{total}} entries discovered",
    backToLibrary: "Back to Library",
    startRun: "Start Expedition",
    allBiomes: "All realms",
    allTypes: "All types",
    noEntries: "No entries match this filter.",
    type: {
      NORMAL: "Normal",
      ELITE: "Elite",
      BOSS: "Boss",
    },
    state: {
      discovered: "Discovered",
      locked: "Locked",
    },
    lockedName: "???",
    lockedLore: "This entry is revealed after your first encounter.",
    fromDifficulty: "Shows up from difficulty {{level}} on.",
    stats: "Base stats",
    hp: "HP",
    speed: "Speed",
    kills: "Victories",
    bossRule: "To beat it:",
    loreTier: "Lore {{current}}/{{total}}",
    nextLoreAt: "next entry at {{count}}",
  },
  runCondition: {
    select: {
      kicker: "New Expedition",
      title: "Choose a starting option",
      subtitle: "Pick 1 option among {{count}}.",
      pickAction: "Choose this option",
    },
    bossStart: {
      name: "{{boss}} Blessing",
      description: "Start the expedition with: {{bonus}}.",
      bonusFallback: "Boss opening bonus",
    },
    category: {
      LIGHT_BOON: "Light boon",
      BOON_WITH_DRAWBACK: "Boon + drawback",
      BONUS_CARD: "Bonus card",
      GOOD_BAD_CARD: "Good + bad card",
      SPECIAL_RULE: "Special rule",
      UNIQUE_MECHANIC: "Unique mechanic",
    },
    definitions: {
      vanilla_run: {
        name: "No Modifier",
        description: "Standard expedition with no special rule.",
      },
      quiet_pockets: {
        name: "Deep Pockets",
        description: "Start with +20 gold.",
      },
      tempered_flesh: {
        name: "Tempered Flesh",
        description: "Start with +10 max HP.",
      },
      open_grimoire: {
        name: "Open Grimoire",
        description: "Add Archive Seal to your starting deck.",
      },
      inked_beginning: {
        name: "Inked Beginning",
        description: "Start each combat with +2 ink and gain 10 starting gold.",
      },
      battle_manual: {
        name: "Battle Manual",
        description: "Upgrade 2 random cards in your starting deck.",
      },
      packed_supplies: {
        name: "Packed Supplies",
        description:
          "Remove 1 random starter card and add 1 random collectible card.",
      },
      curators_patronage: {
        name: "Curator's Patronage",
        description: "Start with the Prep Satchel relic, but lose 12 max HP.",
      },
      fractured_archive: {
        name: "Fractured Archive",
        description:
          "Upgrade 3 random cards, but add 2 Haunting Regret cards to your deck.",
      },
      severed_index: {
        name: "Severed Index",
        description:
          "Remove 2 random starter cards, then add 1 random Rare card and upgrade 1 random card.",
      },
      merciless_routes: {
        name: "Merciless Routes",
        description:
          "No merchants and only one route, but combat rewards are doubled.",
      },
      forbidden_contract: {
        name: "Forbidden Contract",
        description:
          "Add Legendary Chapter and 1 Haunting Regret to your deck, but lose 6 max HP.",
      },
      single_path: {
        name: "Single Path",
        description:
          "Only one room option at each step. Upgrade 1 random card and gain 10 starting gold.",
      },
      eventful_routes: {
        name: "Eventful Routes",
        description: "No merchants, but more special rooms.",
      },
      battle_rite: {
        name: "Battle Rite",
        description: "Start with +1 Strength, but lose 8 max HP.",
      },
      chaos_draft: {
        name: "Chaos Draft",
        description: "Replace your starting deck with 10 random cards.",
      },
      boss_rush: {
        name: "Boss Rush",
        description:
          "Every fight is against a boss. Those on your way are weakened, the last one of the floor keeps its full strength. Combat rewards are doubled.",
      },
      veterans_oath: {
        name: "Snokin's Vow",
        description: "Recover 100% HP after each combat, but lose 30 max HP.",
      },
      ink_lender: {
        name: "Ink Loan",
        description:
          "Start each combat with +2 Ink and gain +1 Ink per card played, but lose 8 max HP.",
      },
      prepared_wards: {
        name: "Prepared Wards",
        description: "Start with the Warded Ribbon relic.",
      },
      archivist_cache: {
        name: "Archivist Cache",
        description:
          "Add 2 random Common or Uncommon cards to your starting deck.",
      },
      rare_tithe: {
        name: "Rare Tithe",
        description: "Add 1 random Rare card, but lose 14 max HP.",
      },
      surgical_cut: {
        name: "Surgical Cut",
        description:
          "Remove 2 random starter cards and upgrade 2 random cards.",
      },
      quick_studies: {
        name: "Quick Studies",
        description:
          "Upgrade 1 random card and add 1 random Uncommon or Rare card.",
      },
      cursed_compendium: {
        name: "Cursed Compendium",
        description:
          "Add 3 random Common or Uncommon cards, but also add 1 Haunting Regret to your deck.",
      },
      crystal_loan: {
        name: "Crystal Loan",
        description:
          "Start with the Energy Crystal relic, upgrade 1 random card, but add 1 Haunting Regret to your deck.",
      },
      inkwell_bargain: {
        name: "Inkwell Bargain",
        description:
          "Start with the Inkwell Reservoir relic, but lose 10 max HP.",
      },
      forged_lexicon: {
        name: "Forged Lexicon",
        description:
          "Start with the Battle Lexicon relic, but add 1 Haunting Regret to your deck.",
      },
      isolated_trials: {
        name: "Isolated Trials",
        description:
          "Only one path at each room, remove 1 random starter card, upgrade 1 random card, and add 1 random Uncommon or Rare card.",
      },
      grim_shortcuts: {
        name: "Grim Shortcuts",
        description:
          "Single-path routes with more special rooms and +20 starting gold.",
      },
      fateful_manuscript: {
        name: "Fateful Manuscript",
        description:
          "Start with +1 max Energy and +1 draw each turn, but add 2 Haunting Regret cards and lose 12 max HP.",
      },
      infinite_mode: {
        name: "Infinite Mode",
        description:
          "No floor cap. No realm resources. After floor 3, enemies get stronger and stronger, and nothing more is unlocked.",
      },
    },
  },
  runSetup: {
    inkReserve: "Ink reserve: {{value}}",
    kicker: "Run Preparation",
    title: "Configure Your Expedition",
    subtitle:
      "Choose your difficulty, pick an expedition type, and prepare your starting options before entering the first room.",
    intro: {
      kicker: "The shattered archives",
      previous: "Previous",
      next: "Continue",
      begin: "Prepare the expedition",
      skip: "Skip prologue",
      steps: {
        memory: {
          symbol: "✦",
          title: "The Panlibrarium",
          text: "The Panlibrarium once preserved every story ever told. Then a catastrophe tore through its shelves: tales were scattered, their characters corrupted, and entire worlds began to fade.",
        },
        mission: {
          symbol: "⌁",
          title: "Recover the lost stories",
          text: "You are one of its last keepers. Each expedition sends you into a fragment of a tale. Face what holds it captive, recover its pages, then carry them back to the Library and rebuild the Panlibrarium's memory.",
        },
        journey: {
          symbol: "→",
          title: "Every attempt matters",
          text: "Cross rooms, choose your battles, and build a deck that can reach the boss of the realm. Defeat ends the expedition, but recovered stories, knowledge, and some unlocks prepare your next return.",
        },
      },
      goals: {
        explore: {
          label: "Explore",
          text: "Choose a route and survive room by room.",
        },
        recover: {
          label: "Recover",
          text: "Gain cards, relics, and fragments of stories.",
        },
        return: {
          label: "Bring back",
          text: "Return to the Library and restore the Panlibrarium.",
        },
      },
    },
    firstRunTutorial: {
      kicker: "First Expedition",
      title: "Your first expedition",
      subtitle:
        "A guide will help you through your first battle. You can keep the suggested starting options.",
      steps: {
        chooseDifficulty:
          "The first difficulty level, “Archivist”, is already chosen.",
        pickMode: "Pick Normal for a standard 3-floor expedition.",
        planRoute:
          "Tap “Start Expedition”. On the map, tap “Start” to enter a battle.",
        planRoute_mouse:
          "Click “Start Expedition”. On the map, click “Start” to enter a battle.",
        combatFlow:
          "In five moves, the guide walks you through your first turn: attack, protect yourself, use Ink.",
        endOfRun:
          "After a victory, choose a card to add to your deck, or skip if you do not want any of them.",
      },
    },
    sections: {
      character: "Character",
      startingStoryCard: "Story Card",
      difficulty: "Difficulty",
      runType: "Expedition Type",
      runCondition: "Starting Option",
      preGameOptions: "Pre-Expedition Options",
    },
    startingStoryCardHint:
      "This story bonus lets you pick 1 uncommon card before the expedition starts.",
    selected: "Selected",
    modeType: "Mode",
    modeLockedHint:
      "Expedition type is locked after selecting a starting option.",
    modeNormal: "Normal",
    modeNormalDescription:
      "Standard 3-floor expedition with regular progression and end-of-expedition rewards.",
    modeInfinite: "Infinite",
    modeInfiniteDescription:
      "No floor cap. Designed for leaderboard climbs. No realm resources. After floor 3, enemies get stronger and stronger, and nothing more is unlocked.",
    continue: "Start Expedition",
    missingDifficulty: "Choose a difficulty.",
    missingStartingCard: "Choose your story card.",
    characterLocked: "Character locked",
    unlockAtRuns: "Available after {{count}} runs",
    difficultyLocked: "Level locked",
    lockedLevels_one: "{{count}} locked level",
    lockedLevels_other: "{{count}} locked levels",
    difficultyLockedHint: "Complete the previous level to unlock",
    difficultyResources: "Resources: {{elite}} per elite, {{boss}} per boss",
    difficultyFirstWin: "+{{percent}}% on this hero's first win",
  },
  runDifficulty: {
    select: {
      kicker: "Difficulty",
      title: "Choose a level",
      subtitle: "Clear a level to unlock the next one.",
      pickAction: "Choose this difficulty",
    },
    levelLabel: "Level {{level}}",
    levels: {
      0: {
        chapter: "Chapter I — Awakening",
        subtitle: "An anomaly stirs in the ink",
        name: "Archivist",
        description: "Standard experience, ideal for learning the game.",
      },
      1: {
        chapter: "Chapter II — Disruption",
        subtitle: "The Tomes grow corrupt",
        name: "Watcher",
        description:
          "Enemies are a bit more dangerous. Some enemies come in pairs and help each other.",
      },
      2: {
        chapter: "Chapter III — Corruption",
        subtitle: "Stories bleed into one another",
        name: "Curator",
        description:
          "Pressure rises: enemies of the same realm form groups that help each other.",
      },
      3: {
        chapter: "Chapter IV — Erasure",
        subtitle: "The Censure is at work",
        name: "Restorer",
        description:
          "New enemies appear in every realm. Elites can bring an escort. Elite and boss intents are hidden every 3 turns. More disruption.",
      },
      4: {
        chapter: "Chapter V — Amnesia",
        subtitle: "Last chance",
        name: "Abyssal",
        description:
          "D3 rules apply. Some elites gain one more attack. Events are riskier. 3% of attack damage bypasses Block. You no longer recover HP between floors. In the final battle, the boss has 15% more HP and enemies deal 15% more base damage.",
      },
      5: {
        chapter: "Chapter VI — The Abyss",
        subtitle: "There is nothing left to lose",
        name: "Mythic",
        description:
          "D4 rules apply with final battle bonuses raised to 25%. Bosses and elites start with Block. Bosses enter phase 2 at two thirds of their HP, and their debuffs increase by 1. More elites, slightly less healing and a 75% elite relic drop chance.",
      },
    },
  },
  map: {
    floorLabel: "Floor {{floor}}",
    choosePath: "Choose Your Path",
    roomOf: "Room {{current}} of {{total}}",
    bossSuffix: "BOSS",
    devBossSelector: {
      kicker: "DEV Boss Room",
      subtitle:
        "Override the next boss encounter by choosing a realm and one of its bosses.",
      biomeLabel: "Realm",
      bossLabel: "Boss",
      plannedBoss: "Planned room boss: {{boss}} ({{biome}})",
    },
    devShortcut: {
      kicker: "DEV Shortcut",
      subtitle: "Skip the route and jump straight to this floor's boss room.",
      action: "Go To Boss Room",
    },
    relicBossSelector: {
      kicker: "Relic Boss Choice",
      subtitle:
        "Spend your relic charge to choose which boss of this realm you face.",
      biomeLabel: "Realm",
      bossLabel: "Boss",
      plannedBoss: "Planned room boss: {{boss}} ({{biome}})",
      readyKicker: "Relic Ready",
      readySubtitle:
        "Hunter's Signet is unused. You can spend it here to choose the boss of the realm.",
      useAction: "Use Hunter's Signet",
      cancelAction: "Keep It For Later",
    },
    elite: "Elite",
    enemyCount_one: "{{count}} enemy",
    enemyCount_other: "{{count}} enemies",
    combatPreview: {
      resourcesLabel: "Resources",
      resourcesBonusHint: "Random bonus: +1 other realm",
      resourcesBonusShort: "+1?",
    },
    floorComplete: "Floor complete!",
    roomType: {
      COMBAT: "Fight",
      COMBAT_ELITE: "Elite",
      MERCHANT: "Merchant",
      SPECIAL: "Event",
      SPECIAL_EVENT: "Event",
      SPECIAL_HEAL: "Rest Site",
      SPECIAL_UPGRADE: "Forge",
      PRE_BOSS: "Anteroom",
    },
    short: {
      START: "Start",
      COMBAT: "Fight",
      ELITE: "Elite",
      MERCHANT: "Merchant",
      EVENT: "Event",
      HEAL: "Rest",
      UPGRADE: "Forge",
      PRE_BOSS: "Anteroom",
      BOSS: "Boss",
    },
    purpose: {
      MERCHANT: "Buy or remove a card",
      EVENT: "An encounter, a choice to make",
      HEAL: "Heal, or pay HP to remove a card",
      HEAL_HP:
        "HP {{current}} → {{after}} / {{max}}, or pay {{cost}} HP to remove a card",
      UPGRADE: "Upgrade a card",
      PRE_BOSS: "Heal, upgrade a card or fight",
    },
    state: {
      visited: "Visited",
      open: "Within reach",
      later: "Further along your route",
      closed: "Out of reach",
    },
    bossRoom: "Boss",
    reward: {
      goldRange: "+{{min}} to {{max}} gold",
      card: "Card",
      cardOrRelic: "Card or relic",
      rareCard: "Rare card",
      relicChoice: "Relic of your choice",
      lastFight: "Last fight of the expedition",
    },
    firstMapTutorial: {
      kicker: "New",
      title: "Choose your path",
      description:
        "Explore an event, visit the merchant or fight an elite for a chance to earn a relic.",
      tip: "You’ll start your next fight with at least {{ink}} Ink: a power or the “Ink” version of a card, your choice.",
      gotIt: "Got it",
    },
  },
  stories: {
    encyclopedie_du_savoir: {
      title: "Encyclopedia of Knowledge",
      description:
        "A comprehensive treatise on rapid memorization techniques. +1 card drawn per turn.",
    },
    traite_de_lenergie: {
      title: "Treatise of Ink",
      description: "A manual on channeling ink. Start each combat with 2 Ink.",
    },
    grimoire_des_index: {
      title: "Grimoire of Indexes",
      description:
        "An occult indexing system that speeds up combat preparation. Start each combat with 1 additional card in hand.",
    },
    manuel_de_revision: {
      title: "Revision Manual",
      description:
        "Marginal notes that let you upgrade one card for free before each run.",
    },
    le_codex_infini: {
      title: "The Infinite Codex",
      description:
        "The masterpiece of the Library, a codex that rewrites itself. Its pages bend the odds toward rarer finds. +1 loot quality.",
    },
    saga_de_ragnar: {
      title: "Saga of Ragnar",
      author: "Anonymous",
      description:
        "The exploits of Ragnar Lodbrok set in verse. +1 Strength at the start of each combat.",
    },
    edda_des_berserkers: {
      title: "Edda of the Berserkers",
      description: "The sacred songs of frenzied warriors. +15 max HP.",
    },
    chant_de_skald: {
      title: "Skald's Chant",
      description:
        "Battle poems recited before each assault. +1 base damage on all Attack cards.",
    },
    runes_du_valhalla: {
      title: "Runes of Valhalla",
      description:
        "Runes engraved by Odin himself. Survive at 1 HP once per run.",
    },
    le_poeme_de_beowulf: {
      title: "The Poem of Beowulf",
      description:
        "The epic of the great Germanic hero, who brought back a trophy from every monster. Elites offer one more relic: you keep one of them.",
    },
    l_odyssee: {
      title: "The Odyssey",
      author: "Homer",
      description:
        "The tale of Odysseus' return, full of cunning and riches. +25 starting gold each run.",
    },
    la_republique: {
      title: "The Republic",
      author: "Plato",
      description:
        "Plato's political philosophy applied to strategic choices. +1 choice in card rewards, except from bosses.",
    },
    les_travaux_d_heracles: {
      title: "The Labors of Heracles",
      description:
        "Twelve trials that teach the art of bargaining with the gods. Relics cost 20% less at the merchant.",
    },
    hymnes_homeriques: {
      title: "Homeric Hymns",
      author: "Homer",
      description:
        "Hymns to the gods of Olympus whose favor multiplies your choices. Reroll card rewards two additional times after each combat.",
    },
    le_banquet: {
      title: "The Symposium",
      author: "Plato",
      description: "A dialogue on love and wisdom. +1 additional ally slot.",
    },
    livre_des_morts: {
      title: "Book of the Dead",
      description:
        "The Egyptian guide to the afterlife, rich with protective formulas. +10 max HP.",
    },
    hymne_a_re: {
      title: "Hymn to Ra",
      description:
        "A hymn to the sun god that restores vital energy. Recover 3 HP after each combat.",
    },
    textes_des_pyramides: {
      title: "Pyramid Texts",
      description:
        "The oldest religious texts of humanity, carved in stone. Unlocks your character's second power slot.",
    },
    papyrus_d_ani: {
      title: "Papyrus of Ani",
      description:
        "The funerary papyrus of Ani preserves the scribes’ ink. Increases your max Ink by 1.",
    },
    le_rituel_du_soleil: {
      title: "The Sun Ritual",
      description:
        "The secret ritual that seals reality itself. Unlocks your character's third power slot.",
    },
    codex_fejerváry: {
      title: "Fejervary Codex",
      description:
        "The Aztec divination codex, source of physical resilience. +10 max HP.",
    },
    calendrier_de_pierre: {
      title: "Stone Calendar",
      description:
        "The Piedra del Sol reveals regeneration cycles. Recover 3 HP after each combat.",
    },
    chant_de_quetzalcoatl: {
      title: "Song of Quetzalcoatl",
      description:
        "A hymn to the Feathered Serpent, who lightens the heaviest efforts. The first card costing 3 Energy or more in each fight costs 1 less Energy.",
    },
    rite_du_soleil_noir: {
      title: "Rite of the Black Sun",
      description:
        "A ritual honoring Tezcatlipoca, master of the dark mirror, to whom nothing is offered for nothing. Turning down a card reward gives 8 gold.",
    },
    le_sacrifice_cosmique: {
      title: "The Cosmic Sacrifice",
      description:
        "The ultimate sacrifice that keeps the sun in motion. You may remove one card from your deck at the start of each expedition.",
    },
    necronomicon_fragment: {
      title: "Necronomicon (fragment)",
      author: "Abdul Alhazred",
      description:
        "A fragment of the cursed book, whose margins drink more ink than they should. +1 max Ink.",
    },
    journal_de_miskatonic: {
      title: "Miskatonic Journal",
      description:
        "Notes from a scholar at Miskatonic University. Start each run with a choice of 3 uncommon cards.",
    },
    cultes_innommables: {
      title: "Nameless Cults",
      author: "Von Junzt",
      description:
        "The secret treatise on ancient cults. Start each combat with +1 Focus.",
    },
    mondes_sans_nom: {
      title: "Nameless Worlds",
      description:
        "A revelation about parallel threads of fate. Reroll card rewards one additional time after each combat.",
    },
    le_signe_des_anciens: {
      title: "The Sign of the Ancients",
      description:
        "The mystic sign draws cosmic treasures to its bearer. +1 loot quality.",
    },
    mabinogion: {
      title: "Mabinogion",
      description:
        "Welsh tales of the First Branch, symbols of rebirth. Recover 3 HP after each combat.",
    },
    cycle_d_ulster: {
      title: "Ulster Cycle",
      description:
        "The epics of Cu Chulainn, champion of Ulster. Recover 1 HP at the start of each turn.",
    },
    taliesin: {
      title: "Taliesin",
      description:
        "Poems of the legendary bard Taliesin, written in a single stroke. The first card played with Ink in each fight costs 1 less Ink.",
    },
    les_triades_galloises: {
      title: "The Welsh Triads",
      description:
        "Traditional Welsh wisdom, where everything comes in threes. You choose the next realm among three instead of two.",
    },
    le_chaudron_de_dagda: {
      title: "Dagda's Cauldron",
      description:
        "The magical cauldron rewards hard-fought victories. Recover 10% of max HP after defeating an elite or boss.",
    },
    byliny_de_ilya: {
      title: "Byliny of Ilya",
      description:
        "Heroic songs of Ilya Muromets, hero of the Russian people. +12 max HP.",
    },
    contes_de_baba_yaga: {
      title: "Tales of Baba Yaga",
      description:
        "Stories of the witch of the Russian forest, who lets nobody leave empty-handed. Start each expedition with a random item.",
    },
    l_oiseau_de_feu: {
      title: "The Firebird",
      description:
        "The tale of capturing the mythical bird. +30 starting gold each run.",
    },
    domovoi: {
      title: "Domovoi",
      description:
        "Rituals to win the favor of the household guardian spirit, who gives advice before every journey. You are offered one more starting option.",
    },
    le_grand_livre_des_sorts: {
      title: "The Great Book of Spells",
      description:
        "The forbidden grimoire of Russian tradition. Its margins hide paths to the rarest rewards. +1 loot quality.",
    },
    epopee_de_soundiata: {
      title: "Epic of Sundiata",
      description:
        "The founding epic of the Mali Empire. Unlocks the ally system (1 slot).",
    },
    contes_d_anansi: {
      title: "Tales of Anansi",
      description:
        "The tricks of the spider trickster, master of stories. +1 loot quality.",
    },
    rites_de_passage: {
      title: "Rites of Passage",
      description:
        "Initiatory rituals from many African cultures, which toughen those who follow you. Your allies have +6 max HP.",
    },
    masque_de_legba: {
      title: "Mask of Legba",
      description:
        "The mask of the crossroads god Legba, master of paths. +1 starting Strength.",
    },
    le_griot_immortel: {
      title: "The Immortal Griot",
      description:
        "The living memory of all African traditions. +1 ally slot (max 3) and allies gain 25% additional HP.",
    },
  },
  cards: {
    heavy_strike: { name: "Inkstone Blow" },
    cleave: { name: "Page Rend" },
    piercing_word: { name: "Piercing Word" },
    poison_quill: { name: "Poison Quill" },
    mythic_blow: { name: "Legendary Chapter" },
    swift_slash: { name: "Tome Slash" },
    quick_feint: { name: "Scripted Feint" },
    bastion_crash: { name: "Shelf Collapse" },
    venom_echo: { name: "Venom Echo" },
    fortify: { name: "Archive Seal" },
    scholars_focus: { name: "Scholar's Focus" },
    healing_script: { name: "Healing Script" },
    ink_flow: { name: "Ink Flow" },
    adrenaline: { name: "Ink Rush" },
    rage_of_ages: { name: "Rage of Ages" },
    tome_strike: { name: "Tome Strike" },
    double_strike: { name: "Dual Script" },
    curse_word: { name: "Curse Word" },
    final_chapter: { name: "Final Chapter" },
    vulnerability_hex: { name: "Vulnerability Hex" },
    meditation: { name: "Silent Study" },
    quick_recovery: { name: "Index Recovery" },
    inked_sweep: { name: "Inked Sweep" },
    brace: { name: "Stacked Volumes" },
    ink_surge: { name: "Ink Surge" },
    exploit_weakness: { name: "Exposed Margin" },
    iron_will: { name: "Scribal Resolve" },
    hexed_parchment: {
      name: "Hexed Parchment",
      rule: "When drawn, your cards cost 1 more this turn.",
    },
    dazed: { name: "Dazed" },
    ink_burn: { name: "Ink Burn", rule: "When drawn, lose 1 Ink." },
    torn_index: {
      name: "Torn Index",
      rule: "When drawn, the next playable card you draw this turn is frozen.",
    },
    smudged_lens: {
      name: "Smudged Lens",
      rule: "When drawn, draw 1 fewer card next turn.",
    },
    haunting_regret: {
      name: "Haunting Regret",
      rule: "When drawn, the next card you draw this turn goes to discard.",
    },
    herald_soul: {
      name: "Herald's Soul",
      rule: "Koschei's Herald stops healing and becomes Vulnerable.",
    },
    binding_curse: {
      name: "Binding Curse",
      rule: "When drawn, freeze 1 random playable card in your hand this turn.",
    },
    echo_curse: {
      name: "Echo Curse",
      rule: "When drawn, add 1 « Dazed » (unplayable) to your discard pile.",
    },
    shrouded_omen: {
      name: "Shrouded Omen",
      rule: "While in your hand, enemy intents are hidden.",
    },
    // VIKING — Scribe
    iron_verse: { name: "Iron Verse" },
    frost_rune_shield: { name: "Frost Rune Shield" },
    scald_cry: { name: "Scald Cry" },
    rune_storm: { name: "Rune Storm" },
    battle_inscription: { name: "Battle Inscription" },
    odin_script: { name: "Odin's Script" },
    epic_saga: { name: "Epic Saga" },
    // VIKING — Bibliothécaire
    nordic_treatise: { name: "Nordic Treatise" },
    rune_curse: { name: "Rune Curse" },
    saga_archive: { name: "Saga Archive" },
    norn_prophecy: { name: "Norn Prophecy" },
    ancient_ward: { name: "Ancient Ward" },
    saga_keeper: { name: "Saga Keeper" },
    valhalla_codex: { name: "Valhalla Codex" },
    // GREEK — Scribe
    logos_strike: { name: "Logos Strike" },
    philosophers_quill: { name: "Philosopher's Quill" },
    epic_simile: { name: "Epic Simile" },
    hermes_dash: { name: "Hermes Dash" },
    written_prophecy: { name: "Written Prophecy" },
    titans_wrath: { name: "Titan's Wrath" },
    ares_verse: { name: "Ares Verse" },
    olympian_scripture: { name: "Olympian Scripture" },
    // GREEK — Bibliothécaire
    oracle_scroll: { name: "Oracle Scroll" },
    shield_of_athena: { name: "Shield of Athena" },
    sphinx_riddle: { name: "Sphinx Riddle" },
    apollos_archive: { name: "Apollo's Archive" },
    labyrinth_trap: { name: "Labyrinth Trap" },
    pythian_codex: { name: "Pythian Codex" },
    fates_decree: { name: "Fate's Decree" },
    // EGYPTIAN — Scribe
    hieroglyph_strike: { name: "Hieroglyph Strike" },
    sacred_papyrus: { name: "Sacred Papyrus" },
    spell_inscription: { name: "Spell Inscription" },
    book_of_ra: { name: "Book of Ra" },
    sacred_ink_burst: { name: "Sacred Ink Burst" },
    scribes_judgment: { name: "Judgment of the Ibis" },
    // EGYPTIAN — Bibliothécaire
    death_scroll: { name: "Death Scroll" },
    mummy_ward: { name: "Mummy Ward" },
    plague_of_words: { name: "Plague of Words" },
    osiris_archive: { name: "Osiris Archive" },
    funerary_rite: { name: "Funerary Rite" },
    desert_wisdom: { name: "Desert Papyrus" },
    embalmed_tome: { name: "Embalmed Tome" },
    book_of_the_dead: { name: "Book of the Dead" },
    // LOVECRAFTIAN — Scribe
    void_quill: { name: "Void Quill" },
    cursed_inscription: { name: "Cursed Inscription" },
    black_page: { name: "Black Page" },
    forbidden_verse: { name: "Forbidden Verse" },
    eldritch_script: { name: "Eldritch Script" },
    necrotic_words: { name: "Necrotic Words" },
    void_scripture: { name: "Void Scripture" },
    // LOVECRAFTIAN — Bibliothécaire
    sealed_tome: { name: "Sealed Tome" },
    library_horror: { name: "Library Horror" },
    readers_pact: { name: "Reader's Pact" },
    forbidden_index: { name: "Forbidden Index" },
    void_librarian: { name: "Void Librarian" },
    necronomicon_page: { name: "Necronomicon Page" },
    cosmic_archive: { name: "Cosmic Archive" },
    // AZTEC — Scribe
    obsidian_quill: { name: "Obsidian Quill" },
    codex_strike: { name: "Codex Strike" },
    sacrificial_word: { name: "Sacrificial Word" },
    xipe_shield: { name: "Xipe Shield" },
    sun_codex: { name: "Sun Codex" },
    hummingbird_strike: { name: "Hummingbird Strike" },
    blood_codex: { name: "Blood Codex" },
    // AZTEC — Bibliothécaire
    calendric_ward: { name: "Calendric Ward" },
    poison_herb: { name: "Sacred Herb" },
    star_chart: { name: "Star Chart" },
    quetzal_shield: { name: "Quetzal Shield" },
    temple_archive: { name: "Temple Archive" },
    obsidian_ward: { name: "Obsidian Curse" },
    feathered_serpent: { name: "Feathered Serpent" },
    // CELTIC — Scribe
    kells_strike: { name: "Kells Strike" },
    bardic_verse: { name: "Bardic Verse" },
    illuminated_shield: { name: "Illuminated Shield" },
    iron_bard: { name: "Iron Bard" },
    triquetra_mark: { name: "Triquetra Mark" },
    ogham_inscription: { name: "Ogham Inscription" },
    celtic_illumination: { name: "Celtic Illumination" },
    green_man_verse: { name: "Green Man Verse" },
    // CELTIC — Bibliothécaire
    herb_lore: { name: "Herb Lore" },
    fairy_veil: { name: "Fairy Veil" },
    morrigan_curse: { name: "Morrigan Curse" },
    cauldron_lore: { name: "Cauldron Lore" },
    selkie_song: { name: "Selkie Song" },
    ancient_manuscript: { name: "Ancient Manuscript" },
    world_tree: { name: "World Tree" },
    // RUSSIAN — Scribe
    byliny_verse: { name: "Byliny Verse" },
    bogatyr_strike: { name: "Bogatyr Strike" },
    winter_inscription: { name: "Winter Inscription" },
    blizzard_verse: { name: "Blizzard Verse" },
    firebird_script: { name: "Firebird Script" },
    baba_yaga_deal: { name: "Baba Yaga's Deal" },
    koschei_strike: { name: "Koschei Strike" },
    folk_epic: { name: "Folk Epic" },
    // RUSSIAN — Bibliothécaire
    fur_binding: { name: "Fur Binding" },
    folk_curse: { name: "Folk Curse" },
    matryoshka_lore: { name: "Matryoshka Lore" },
    snowstorm_trap: { name: "Snowstorm Trap" },
    leshy_ward: { name: "Leshy Ward" },
    zhar_ptitsa: { name: "Zhar-Ptitsa" },
    folklore_archive: { name: "Folklore Archive" },
    frost_witch: { name: "Frost Witch" },
    // AFRICAN — Scribe
    drum_strike: { name: "Griot's Beat" },
    war_dance: { name: "Battle Chant" },
    ink_of_ancestors: { name: "Ink of Ancestors" },
    griot_strike: { name: "Storyteller's Strike" },
    anansi_tale: { name: "Anansi's Tale" },
    buffalo_charge: { name: "Epic of the Savannas" },
    ancestral_verse: { name: "Ancestral Verse" },
    sunbird_power: { name: "Sunbird's Script" },
    // AFRICAN — Bibliothécaire
    spider_web: { name: "Web of Lore" },
    baobab_shield: { name: "Baobab Codex" },
    healing_rhythm: { name: "Keeper's Song" },
    oral_history: { name: "Oral History" },
    trickster_lore: { name: "Trickster Lore" },
    ancestor_archive: { name: "Ancestor Archive" },
    cosmic_spider: { name: "Anansi Codex" },
    trace_tranchant: { name: "Cutting Stroke" },
    parchemin_de_soin: { name: "Healing Scroll" },
    annotation: { name: "Annotation" },
    catalogue: { name: "Catalogue" },
    chuchotement: { name: "Whisper" },
    marque_page: { name: "Page Marker" },
    piqure: { name: "Sting" },
    rythme_mortel: { name: "Deadly Rhythm" },
    masque_de_bois: { name: "Wooden Mask" },
    frappe_folle: { name: "Mad Strike" },
    soif_de_puissance: { name: "Thirst for Power" },
    rage_aveugle: { name: "Blind Rage" },
    coup_de_grace_starter: { name: "Coup de Grace" },
    danse_des_esprits: { name: "Spirit Dance" },
    scarification: { name: "Scarification" },
    coup_de_tambour: { name: "Drumbeat" },
    venin_du_serpent: { name: "Serpent Venom" },
    transe_vaudou: { name: "Vodou Trance" },
    frappe_maudite: { name: "Cursed Strike" },
    rituel_interdit: { name: "Forbidden Ritual" },
    invocation_ancestrale: { name: "Ancestral Invocation" },
    eclair_ephemere: { name: "Fleeting Flash" },
    frisson_du_risque: { name: "Thrill of Risk" },
    concentration_totale: { name: "Total Focus" },
    double_ou_rien: { name: "Double or Nothing" },
    adrenaline_pure: { name: "Pure Adrenaline" },
    tempete_d_encre: { name: "Ink Storm" },
    pacte_final: { name: "Final Pact" },
    written_order: { name: "Written Order" },
    guard_oath: { name: "Guard's Oath" },
    road_companion: { name: "Road Companion" },
    paper_reinforcement: { name: "Paper Reinforcement" },
    common_charge: { name: "Common Charge" },
    ink_overflow: { name: "Overflow" },
    blotting_paper: { name: "Blotter" },
    venomous_ashes: { name: "Venomous Ashes" },
    scriptorium: { name: "The Scriptorium" },
    blood_drum: { name: "Blood Drum" },
    alembic: { name: "The Alembic" },
    tottering_pile: { name: "Tottering Pile" },
    herbarium: { name: "Herbarium" },
    bankruptcy: { name: "Bankruptcy" },
    book_pyre: { name: "Book Pyre" },
    misfortune_collection: { name: "Collection of Misfortunes" },
    bramble_hedge: { name: "Bramble Hedge" },
    travel_journal: { name: "Travel Journal" },
    lectern: { name: "The Lectern" },
    storytellers_table: { name: "The Storyteller’s Table" },
    palimpsest: { name: "Palimpsest" },
    great_work: { name: "The Great Work" },
    griot_choir: { name: "Choir" },
    last_couplet: { name: "Last Couplet" },
    living_archive: { name: "Living Archive" },
    last_page: { name: "Last Page" },
    ink_stain: { name: "Stain" },
    ink_on_credit: { name: "Ink on Credit" },
    empty_page: { name: "Blank Page" },
    heads_or_tails: { name: "Heads or Tails" },
    all_or_nothing: { name: "All or Nothing" },
  },
  usableItems: {
    potion_damage: {
      name: "Damage Potion",
      description: "Deal 14 damage to one enemy.",
    },
    potion_block: {
      name: "Shield Potion",
      description: "Gain 12 block.",
    },
    potion_ink: {
      name: "Clear Ink Vial",
      description: "Gain 3 Ink.",
    },
    potion_focus: {
      name: "Focus Tonic",
      description: "Gain 2 Focus.",
    },
    potion_strength: {
      name: "Vigor Philtre",
      description: "Gain 2 Strength.",
    },
    potion_draw: {
      name: "Notes Infusion",
      description: "Draw 3 cards.",
    },
    potion_energy: {
      name: "Momentum Elixir",
      description: "Gain 1 Energy.",
    },
    potion_poison: {
      name: "Venom Vial",
      description: "Apply 8 Poison to one enemy.",
    },
    potion_bleed: {
      name: "Scarlet Ampoule",
      description: "Apply 8 Bleed to one enemy (4 turns).",
    },
    potion_weakness: {
      name: "Pale Mist",
      description: "Apply 3 Weak to one enemy.",
    },
    potion_vulnerable: {
      name: "Margin Solvent",
      description: "Apply 3 Vulnerable to one enemy.",
    },
    potion_guardian: {
      name: "Guardian Balm",
      description: "Gain 8 Block and 1 Thorn.",
    },
  },
  gameCard: {
    retained: "Retained",
    energyDebt: "Debt: {{value}} Energy to repay on upcoming turns",
    type: {
      ATTACK: "Attack",
      SKILL: "Skill",
      POWER: "Power",
      STATUS: "Status",
      CURSE: "Curse",
    },
    upgradeChange: {
      cost: "Energy cost {{from}} → {{to}}",
      added: "+ {{text}}",
      removed: "No longer: {{text}}",
      inked: "Ink: {{text}}",
    },
    rarity: {
      STARTER: "Starter",
      COMMON: "Common",
      UNCOMMON: "Uncommon",
      RARE: "Rare",
    },
    labels: {
      normal: "Normal",
      noInk: "No Ink",
      inked: "Inked",
      ink: "Ink",
      current: "Current",
      upgraded: "Upgraded",
      gazed: "Stare −{{value}} HP",
      called: "Called",
      squeezed: "Squeezed",
      winded: "Wind +{{value}}",
      petrified: "Petrified",
      frozen: "Frozen",
      webbed: "Webbed",
      neutral: "Neutral",
      redaction: {
        COST: "Cost +1",
        TEXT: "Base version",
      },
    },
    costReduction: {
      ENEMY_DOT:
        "Costs 1 Energy less for every {{step}} Poison and Bleed on the most affected enemy (min. 1)",
      ARCHIVE_MOVE:
        "Costs 1 Energy less for each card archived or retrieved this turn (min. 1)",
      ALLY: "Costs 1 Energy less with an ally",
      REFRAIN:
        "Costs 1 Energy less for each Refrain closed this fight (min. 1)",
      ARCHIVED_TURN:
        "Costs 1 Energy less for each time it was archived this fight (min. 1)",
      UPGRADED_IN_HAND:
        "Costs 1 Energy less for each other upgraded card in hand (min. 1)",
    },
    energyOnCredit: "Missing Energy is owed next turn",
    effect: {
      damage: "Deal {{value}} damage",
      damageAll: "Deal {{value}} damage to all enemies",
      damageEqualBlock: "Deal damage equal to your Block",
      damageTimesBlock: "Deal damage equal to {{value}} times your Block",
      damagePerTargetBlock: "Deal {{value}} damage per Block on the target",
      damagePerDebuff: "Deal {{value}} damage per {{buff}} on target",
      damageIfTargetHasDebuff:
        "If target already has {{buff}}, deal {{value}} damage",
      damagePerThisCardPlayed:
        "Deal {{value}} bonus damage for each time this card was played this combat",
      damagePerCurrentInk:
        "Deal {{value}} damage per current Ink, then drain all Ink",
      damagePerClogInDiscard:
        "Deal {{value}} damage per Status/Curse in your discard",
      damagePerExhaustedCard:
        "Deal {{value}} damage per card in your Exhaust pile",
      playerDrawBonus:
        "+{{value}} per card drawn by your cards or powers this turn, up to {{limit}} cards",
      archiveBonus:
        "+{{value}} if you archived a card or recovered one from the archives or discard pile this turn",
      damagePerDrawnThisTurn: "Deal {{value}} damage per card drawn this turn",
      damagePerDotStacks:
        "Deal {{value}} damage per Poison and Bleed stack on the target",
      damageBonusIfUpgradedInHand:
        "If you hold another upgraded card: +{{value}} damage",
      block: "Gain {{value}} block",
      blockAll: "You and your allies gain {{value}} block",
      blockPerCurrentInk:
        "Gain {{value}} block per current Ink, then drain all Ink",
      blockPerDebuff: "Gain {{value}} block per {{buff}} on enemies",
      blockPerDebuffLimited:
        "Gain {{value}} block per {{buff}} on enemies (max {{limit}})",
      blockPerExhaustedCard:
        "Gain {{value}} block per card in your Exhaust pile",
      applyBuffPerExhaustedCard:
        "Gain {{value}} {{buff}} per card in your Exhaust pile",
      applyBuffPerDebuff:
        "Gain {{value}} {{buff}} per {{scalingBuff}} on enemies",
      strengthOnInkSpent:
        "Once per turn, when you spend Ink, gain {{value}} Strength",
      retriggerThornsOnWeakAttack:
        "When a Weak enemy attacks you, your Thorns trigger {{value}} extra time(s) this combat",
      heal: "Heal {{value}} HP",
      loseHp: "Lose {{value}} HP",
      draw_one: "Draw {{count}} card",
      draw_other: "Draw {{count}} cards",
      doublePoison: "Double Poison on target",
      triplePoison: "Triple Poison on target",
      gainEnergy: "Gain {{value}} energy",
      gainInk: "Gain {{value}} ink",
      gainStrength: "Gain {{value}} Strength",
      gainFocus: "Gain {{value}} Focus",
      applyDebuff: "Apply {{value}} {{buff}}",
      forTurns_one: "{{text}} ({{count}} turn)",
      forTurns_other: "{{text}} ({{count}} turns)",
      applyDebuffAll: "Apply {{value}} {{buff}} to all enemies",
      applyBuff: "Gain {{value}} {{buff}}",
      nextCardDoubleDamage:
        "Double the damage of your next card that deals any",
      rhythmRewardAttack:
        "Rhythm (right after a Skill): {{value}} Ink, Refrain +1",
      rhythmRewardSkill:
        "Rhythm (right after an Attack): {{value}} Ink, Refrain +1",
      takeEnergyDebt:
        "Borrow {{value}} Energy now; repay it at the start of upcoming turns",
      copyLastCardToHand:
        "Add an unupgraded copy of the last card played to your hand, unless it was a copying card",
      copyNamedCardToHand: "Copy {{card}} to your hand, unupgraded",
      copyNoCardToHand: "No card to copy: first play one that does not copy",
      topdeckFromDiscard:
        "Put a random card from your discard pile on top of your draw pile",
      archiveAndDraw:
        "Archive another card at random (it returns upgraded next turn), then draw {{value}}",
      revealAndReverseTop:
        "Reveal and reverse the top {{value}} cards of your draw pile",
      emptyDrawPileBlock: "If your draw pile is empty, gain {{value}} Block",
      propagateDotOne:
        "Spread the target's Poison and Bleed to enemies that have less",
      propagateDotHalf:
        "Spread half the target's Poison and Bleed to enemies that have less",
      propagateDot:
        "Spread {{value}} times the target's Poison and Bleed to enemies that have less",
      exactEnergyReward:
        "If Energy is 0 after paying for this card, gain {{value}} Block",
      exactInkReward:
        "If Ink is 0 when this effect resolves, gain {{value}} Energy",
      drainInk: "Drain {{value}} ink",
      allyActs: "An ally acts at once",
      allyActsOrBlock: "An ally acts at once. No ally: {{value}} more block",
      allyGuard:
        "An ally takes the next blow for you. No ally: {{value}} more block",
      callFamiliar:
        "No ally: call a Familiar with {{value}} HP for this fight. Otherwise, the most wounded ally heals {{value}} HP",
      sendAllyAway:
        "An ally leaves this fight: gain {{value}} energy and draw 3 cards. No ally: lose 6 HP and gain {{alone}} energy",
      inkStain:
        "Pour out all your ink: in 2 turns, the target takes {{value}} damage per ink poured",
      inkDebt: "Next turn, lose {{value}} ink",
      blockIfNoInk: "If your ink is empty, gain {{value}} more block",
      coinFlip:
        "One chance in two: {{value}} damage, or {{damage}} damage and {{energy}} energy",
      doubleDot: "Double the target's Poison and Bleed",
      doubleDotAll: "Double the Poison and Bleed of all enemies",
      exhaust: "Exhaust",
      exhaustAtEndOfTurn: "Exhausts at end of turn",
      unplayable: "Unplayable",
      addToDraw: "Add a card to draw pile",
      addNamedToDraw: "Add {{value}} {{card}} to draw pile",
      addNamedToDiscard: "Add {{value}} {{card}} to discard pile",
      unplayableCard: "{{card}} (unplayable)",
      addToDrawCount_one: "Add {{count}} card to draw pile",
      addToDrawCount_other: "Add {{count}} cards to draw pile",
      addThisCardToDraw_one:
        "Add {{count}} unupgraded copy of this card to your draw pile",
      addThisCardToDraw_other:
        "Add {{count}} unupgraded copies of this card to your draw pile",
      addToDiscard: "Add a card to discard pile",
      addToDiscardCount_one: "Add {{count}} card to discard pile",
      addToDiscardCount_other: "Add {{count}} cards to discard pile",
      addThisCardToDiscard_one:
        "Add {{count}} unupgraded copy of this card to your discard pile",
      addThisCardToDiscard_other:
        "Add {{count}} unupgraded copies of this card to your discard pile",
      moveRandomNonClogDiscardToHandOne:
        "Return a random card from your discard to your hand (no Status, Curse or card with this effect)",
      moveRandomNonClogDiscardToHand:
        "Return {{value}} random cards from your discard to your hand (no Status, Curse or card with this effect)",
      freezeHandCards: "Freeze {{value}} card(s)",
      retainCardsOne: "Retain another random card in hand until next turn",
      retainCards:
        "Retain {{value}} other random card(s) in hand until next turn",
      nextDrawToDiscardThisTurn: "Your next draw goes to discard this turn",
      disableInkPowerThisTurn: "Disable ink power {{power}} this turn",
      increaseCardCostThisTurn: "Cards cost +{{value}} this turn",
      increaseCardCostNextTurn: "Cards cost +{{value}} next turn",
      reduceDrawThisTurn: "Draw -{{value}} this turn",
      reduceDrawNextTurn: "Draw -{{value}} next turn",
      forceDiscardRandom: "Discard {{value}} random card(s)",
      whenRandomlyDiscarded: "If randomly discarded: {{effects}}",
      upgradeRandomCardInHand: "Upgrade a random card in hand",
      upgradeRandomCardsInHand: "Upgrade {{value}} random cards in hand",
    },
  },
  keyword: {
    ARCHIVE: {
      label: "Archive",
      description:
        "The card leaves your hand for this turn. It returns at the start of the next one, upgraded until the end of the fight.",
    },
    PROPAGATE: {
      label: "Spread",
      description:
        "Stacks do not add up. Example when 4 Bleed spreads: an enemy with 1 goes to 4, an enemy with 6 keeps 6.",
    },
  },
  buff: {
    durationNote_one: "Lasts {{count}} turn.",
    durationNote_other: "Lasts {{count}} turns.",
    POISON: {
      label: "Poison",
      description:
        "At end of turn, deals 1 damage per stack, ignoring Block, then loses 1 stack.",
    },
    WEAK: {
      label: "Weak",
      description:
        "Reduces damage dealt by 25%, whatever the number: only the duration matters.",
    },
    VULNERABLE: {
      label: "Vulnerable",
      description:
        "Increases damage taken by 50%, whatever the number: only the duration matters.",
    },
    STUN: {
      label: "Stunned",
      description: "Loses the next turn.",
    },
    STUN_IMMUNITY: {
      label: "Stun Ward",
      description: "Cannot be stunned this turn.",
    },
    STRENGTH: {
      label: "Strength",
      description: "Increases all damage dealt by {{stacks}}.",
    },
    FOCUS: {
      label: "Focus",
      description: "Increases block gained by {{stacks}}.",
    },
    THORNS: {
      label: "Thorns",
      description: "Deals {{stacks}} damage to attackers.",
    },
    BLEED: {
      label: "Bleed",
      description:
        "At end of turn, deals 1 damage per stack, ignoring Block. Does not decrease. Applying more adds the stacks and restarts the duration.",
    },
    WARD: {
      label: "Ward",
      description: "Negates the next damage taken.",
    },
    EXHAUST_ENERGY: {
      label: "Ember Flow",
      description: "Whenever one of your cards Exhausts, gain 1 energy.",
    },
    POISON_BURST: {
      label: "Venom Rite",
      description:
        "Whenever your cards apply 6 total Poison, deal 5 damage to all enemies.",
    },
    STONEBOUND: {
      label: "Stonebound",
      description: "Cannot gain Block.",
    },
  },
  ally: {
    stats: "{{hp}} HP · Speed {{speed}}",
    persistence:
      "An ally keeps their wounds from one fight to the next. If they die, you lose them for this run.",
    summoned: "Called by a card: it leaves when the fight ends.",
    lost: "Ally down: {{name}} leaves your run.",
  },
  reward: {
    victory: "Victory!",
    gold: "Gold",
    step: "Reward {{current}} of {{total}}",
    chooseRareCard: "Choose a rare card",
    chooseCard: "Choose a card",
    skipCard: "Skip the card",
    skipForGold: "{{label}} (+{{gold}} gold)",
    cardPicked: "Card added to your deck.",
    chooseOne: "Choose only one reward",
    noRewardChoices: "No reward choices available.",
    chooseCardToAdd: "Choose a card to add to your deck:",
    continue: "Continue",
    skip: "Skip",
    pickThisCard: "Pick this card",
    pickThisRelic: "Pick this relic",
    pickThisAlly: "Pick this ally",
    pickThisBonus: "Pick this bonus",
    costlyCard: "You have {{energy}} Energy per turn.",
    compact: {
      listLabel: "Offered cards",
      cost: "{{energy}} Energy",
      costWithInk: "{{energy}} Energy and {{ink}} Ink",
      inked: "Inked version: {{cost}} Ink",
      noInk: "No inked version",
      optionLabel:
        "{{name}}, {{cost}}. {{effect}}. {{ink}}. Open the details to pick it.",
    },
    reroll: "Reroll",
    vitality: "Vitality",
    maxHp: "Max HP",
    maxHpDescription: "Increase your maximum health permanently",
    ally: "Ally",
    firstRewardTutorial: {
      kicker: "First victory",
      title: "Choose a card, or skip",
      description:
        "The card joins your deck for the whole expedition. “Skip” is a good choice too: a small deck draws its best cards more often.",
      tip: "Pages are spent in the Library, between expeditions, on permanent bonuses.",
      gotIt: "Got it",
    },
    foundItem: "Item found:",
    forLibrary: "For the Library:",
    target: {
      allEnemies: "all enemies",
      lowestHpEnemy: "lowest HP enemy",
      allyPriority: "ally priority",
      self: "self",
      player: "player",
    },
    effect: {
      damage: "damage {{value}}",
      damageEqualBlock: "damage equal to your block",
      damagePerDebuff: "damage {{value}} per {{buff}}",
      damageIfTargetHasDebuff:
        "if target already has {{buff}}: damage {{value}}",
      damagePerThisCardPlayed:
        "damage {{value}} per time this card was played this combat",
      damagePerCurrentInk: "damage {{value}} per current ink, drain all",
      damagePerClogInDiscard: "damage {{value}} per status/curse in discard",
      damagePerExhaustedCard: "damage {{value}} per exhausted card",
      damagePerDrawnThisTurn: "damage {{value}} per card drawn this turn",
      damageBonusIfUpgradedInHand:
        "if you hold another upgraded card: +{{value}} damage",
      heal: "heal {{value}}",
      block: "block {{value}}",
      blockPerCurrentInk: "block {{value}} per current ink, drain all",
      blockPerDebuff: "block {{value}} per {{buff}}",
      blockPerExhaustedCard: "block {{value}} per exhausted card",
      applyBuffPerExhaustedCard: "gain {{value}} {{buff}} per exhausted card",
      strengthOnInkSpent: "{{value}} Strength per turn by spending Ink",
      retriggerThornsOnWeakAttack:
        "a Weak enemy that attacks takes your Thorns {{value}} more time(s)",
      drawCards: "draw {{value}}",
      doublePoison: "double poison",
      gainInk: "gain {{value}} ink",
      gainEnergy: "gain {{value}} energy",
      gainFocus: "gain {{value}} Focus (+{{value}} to every Block gain)",
      gainStrength: "gain {{value}} strength",
      applyBuff: "+{{value}} {{buff}}",
      applyDebuff: "apply {{value}} {{buff}}",
      drainInk: "drain {{value}} ink",
      exhaust: "exhaust",
      moveRandomNonClogDiscardToHand:
        "return {{value}} non-clog card from discard",
      freezeHandCards: "freeze {{value}} card(s)",
      nextDrawToDiscardThisTurn: "your next draw goes to discard this turn",
      increaseCardCostThisTurn: "cards cost +{{value}} this turn",
      increaseCardCostNextTurn: "cards cost +{{value}} next turn",
      reduceDrawThisTurn: "draw -{{value}} this turn",
      reduceDrawNextTurn: "draw -{{value}} next turn",
      forceDiscardRandom: "discard random {{value}}",
      fallback: "{{type}} {{value}}",
    },
    resources: {
      PAGES: "Pages",
      PAGES_one: "Page",
      RUNES: "Runes",
      RUNES_one: "Rune",
      LAURIERS: "Laurels",
      LAURIERS_one: "Laurel",
      GLYPHES: "Glyphs",
      GLYPHES_one: "Glyph",
      FRAGMENTS: "Fragments",
      FRAGMENTS_one: "Fragment",
      OBSIDIENNE: "Obsidian",
      AMBRE: "Amber",
      SCEAUX: "Seals",
      SCEAUX_one: "Seal",
      MASQUES: "Masks",
      MASQUES_one: "Mask",
    },
  },
  gameError: {
    title: "Something went wrong",
    description:
      "An error occurred in the game. Your progress has been auto-saved.",
    tryAgain: "Try again",
    backToMenu: "Back to menu",
  },
  run: {
    censor: {
      kicker: "Behind the last shelf",
      title: "A door was left ajar",
      lastKeyTitle: "The fifth key turns",
      closedTitle: "A door with five locks",
      // One more sign with each key, as long as it stays shut.
      closed: [
        "There is light under it. Someone is writing on the other side, and strikes out more than they write. You push: it holds.",
        "The same light, the same pen. A sheet sticks out under the wood. Your expedition is told on it, then struck out, line after line, with a ruler.",
        "This time, the pen stops when you come near. He is listening. You hear someone breathe, then the ruler slides over the paper again.",
        "A title was carved in the wood, then scratched off: Chief Archivist. “Not yet,” says a calm voice. “I have not finished reading you.”",
      ],
      keyFound: "You find a key between the pages of the last book.",
      keyHint: "Each difficulty keeps its own.",
      open: "There is light under it. Someone is writing on the other side, and strikes out more than they write. This is who erases the stories. The pen stops: he knows you are there.",
      lastKey:
        "The same light, but the pen runs faster: he only has a few pages left to strike out. After that, nobody will remember anything. This is who erases the stories, and this is the last chance to stop him.",
      openAgain:
        "“You again,” says the voice. “I have read your expedition once more. I kept three stories from it.” The pen stops. There is nothing left to lose, for him or for you.",
      read: "He has already read your deck. He will copy {{style}} first.",
      style: {
        BLOCK: "your Block",
        STRENGTH: "your Strength",
        POISON: "your Poison",
        BLEED: "your Bleed",
        INK: "your Ink",
        DRAW: "your Draw",
        EXHAUST: "your Exhaust",
      },
      helped:
        "In the margin, a hand you know: the Erased Scribe is holding back his pen. The Censor has {{percent}}% less HP.",
      taken:
        "“I wrote down everything you took from the Scribe.” The Censor has {{percent}}% more HP.",
      stakes:
        "Your victory is already saved: losing here takes nothing away. You and your allies are back to full HP, and the items you have left can be used. One attempt for each victory; closing the page ends it.",
      enter: "Push the door",
      seeDoor: "See the door",
      opening: "The door opens…",
      beaten: "The Censor is beaten at difficulty {{difficulty}}.",
      stillThere:
        "The door has closed. The Censor will be waiting after your next victory.",
      wonKicker: "The Censor is beaten",
      lostKicker: "The Censor has struck out your name",
      wonNote:
        "You have finished Panlibrarium at difficulty {{difficulty}}. This victory is written in your history, in the Bestiary and on the leaderboard.",
      lostNote:
        "Your expedition is still a victory: nothing is lost. The door will open again after the next one.",
      continue: "Close the book",
      drawer:
        "A drawer of his desk was left open. Every story he has struck out is filed in it, in order. An Archivist throws nothing away.",
      unsewn:
        "The seams give way one by one. {{bosses}} come loose from him, and each story goes back to its book. He picks up his pen, one last time.",
      rises: {
        kicker: "The Censor gets up",
        text: "The pen slips from his hand. He does not fall. “An Archivist throws nothing away,” he says. “You beat these stories. I kept them.”\n{{bosses}} sew themselves onto him, page against page, all askew.",
        rule: "Without a pen, he copies nothing and erases nothing: the cards he had erased are back in your discard pile. Each turn, he attacks as one of these three stories. On the fourth, all three strike together.",
        continue: "Carry on with the fight",
      },
      endings: {
        DEFEND: {
          title: "Stories belong to themselves",
          text: "“Nothing. Stories belong to themselves. That was your answer.” He looks at his hand: it no longer shakes. “I have been striking out for so long that I had forgotten how mine ends.”\nHe lays the pen in front of you and stands up. Behind him the shelves light up again one after the other, to the far end of the hall, farther than you would have thought.\nIn the margin of the last book, a name starts writing itself again. It begins with an E.",
        },
        NUANCE: {
          title: "Only one, the worst",
          text: "“It depends on the story. That was your answer. That is how I began. Only one, the worst. Then the next.”\nHe holds out the pen to you, handle first. You take it. It is light, and it already knows your hand.\nYou break it in two. He nods, almost relieved. “Then you have read further than I did.” Behind him a shelf lights up again, then another.",
        },
        ERASE: {
          title: "The chair is still warm",
          text: "“Erase them. Protect the readers. That was your answer.” He smiles, and it is worse than his blows. “I was waiting for you.”\nHe comes undone line by line, without complaint. The pen rolls across the desk and stops against your hand.\nThe shelves light up again, and thousands of stories wait in silence. Some of them are truly terrible. You stand there for a long time, next to the chair.",
        },
        UNKNOWN: {
          title: "The one who was writing",
          text: "“You do not even know who you have just beaten.” He says it without anger. “I was an Archivist, before you. I wanted to protect the stories from themselves.”\nHe watches the shelves light up again behind you. “A man still wanders out there. He writes in the air and looks for his name. He is all I never managed to erase. Talk to him.”\nThe pen falls. Nobody picks it up.",
        },
      },
      lost: {
        title: "A very straight line",
        text: "He does not kill you. He takes his ruler, dips his pen, and draws a very straight line.\nYou are in front of the door again. It is closed. On the other side, the pen starts again.\n“Come back when you have something better for me to read.”",
      },
    },
    ending: {
      kicker: "The final leaf",
      title: "A story saved from erasure",
      lastRealm: "Last realm crossed: {{realm}}",
      text: "In the silence of the final tome, you find an untouched page. It bears neither your name nor a king’s: only the voices of those you met. You return it to its binding. For the first time since you left, the ink stops running. A shelf in the Library lights up again.",
      consequence:
        "This journey is complete. Its pages and memories return with you; unlocked stories and the next difficulty open another expedition, with a different deck or character.",
    },
    saveErrors: {
      offline: "Offline: progress is waiting to be saved. Keep this page open.",
      failed: "Saving failed. Retrying automatically in a few seconds.",
      conflict: "This run changed in another tab. Reload the confirmed save.",
    },
    endSaveFailed:
      "The end of this run was not confirmed. Keep this page open and retry returning to the library.",
    retrySave: "Retry",
    reloadSave: "Reload",
    savedAndLeft: "Run saved. Resume it whenever you like.",
    loading: "Loading game...",
    notFound: "Run not found",
    startingCardRemovalTitle: "A card to give up (The Cosmic Sacrifice)",
    startingCardRemovalSubtitle:
      "You may remove one card from your deck for this expedition, or keep them all.",
    startingCardRemovalKeep: "Keep all my cards",
    freeUpgradeTitle: "Free upgrade (Revision Manual)",
    freeUpgradeSubtitle: "Choose a card, then compare its upgrades A and B.",
    victoryTitle: "Victory!",
    victorySubtitle:
      "You conquered all {{floor}} floors of the Forbidden Library!",
    defeatTitle: "Defeat",
    defeatSubtitle: "Your story ends here...",
    defeatNarrative: {
      kicker: "The expedition ends",
      normal: {
        title: "The page closes",
        text: "Your strength fails and the passage dissolves around you. This fragment remains incomplete, but what you tore from it will not be entirely lost.",
      },
      elite: {
        title: "The elite still guards this chapter",
        text: "You reached an elite, more dangerous than ordinary creatures, and it broke your expedition. This was never meant to be a fair fight: elites demand a prepared deck, reliable defense, and the right moment to spend your ink.",
      },
      boss: {
        title: "The boss refuses to yield the story",
        text: "The heart of the tale was within reach. The boss closed the chapter before you could free it. You now know part of its design; your next expedition can be built to answer it.",
      },
      returnPromise:
        "The Panlibrarium will remember this attempt. Return to the Library, learn, then open the book again.",
    },
    defeatCause: {
      enemies: "Fight lost on turn {{turn}} against: {{enemies}}.",
      turn: "Fight lost on turn {{turn}}.",
      entryHp: "You had {{hp}}/{{max}} HP when the fight started.",
      bossRule: "To beat {{boss}}:",
      lowEntryHp:
        "Starting at {{percent}}% of your HP, this fight was already risky. A rest or a heal at the merchant can change what comes next.",
      lowEntryHpAfterElite:
        "Starting at {{percent}}% of your HP, this fight was already risky. A rest or a route without elites can change what comes next.",
      unusedItems_one:
        "You still had {{count}} item to use: unused items are lost.",
      unusedItems_other:
        "You still had {{count}} items to use: unused items are lost.",
    },
    affordableStory: "In the Library, you can afford “{{story}}”.",
    affordableStories_one:
      "In the Library, you can afford “{{story}}” or {{count}} other story.",
    affordableStories_other:
      "In the Library, you can afford “{{story}}” or one of {{count}} other stories within reach.",
    nextStory: "Next story: {{missing}} to go for “{{story}}”.",
    exchangeableStory:
      "In the Library, you can unlock “{{story}}” by exchanging resources from other realms.",
    abandonedTitle: "Run abandoned",
    abandonedSubtitle: "You left this adventure.",
    goldEarned: "Gold earned: {{gold}}",
    goldSimple: "Gold: {{gold}}",
    floorRoom: "Floor {{floor}}, room",
    unlockCount_one: "{{count}} unlock",
    unlockCount_other: "{{count}} unlocks",
    resourcesGained: "Resources gained during this expedition",
    resourceModifierBonus:
      "This hero's first win on difficulty {{level}}: +{{percent}}% resources, already counted below.",
    cardsUnlocked: "Cards unlocked during this expedition",
    relicsUnlocked: "Relics unlocked during this expedition",
    newBestiaryEntries_one: "New Bestiary entry: {{names}}",
    newBestiaryEntries_other: "New Bestiary entries: {{names}}",
    none: "None",
    backToLibrary: "Library",
    newRun: "New expedition",
    duration: "Duration",
    difficulty: "Difficulty",
    fightsWon: "Fights won",
    hpBeforeFight: "HP before the fight",
  },
  layout: {
    audio: { music: "Music", effects: "Sound effects" },
    largeText: "Larger text (cards and indicators)",
    showForecast: "Show the HP you are about to lose in fights",
    iosInstallTitle: "Install the app to play without browser bars",
    iosInstallHint: "Share → Add to Home Screen",
    iosInstallDismiss: "Later",
    iosFullscreen: {
      title: "Fullscreen on iPhone",
      reason:
        "iPhone does not let a website go fullscreen. The game can when opened from the Home Screen:",
      share: "Tap Share (sometimes inside the “…” menu).",
      add: "Choose “Add to Home Screen”.",
      open: "Open Panlibrarium from its new icon.",
      signIn:
        "You may need to sign in again the first time. Your progress stays on your account.",
    },
    rotate: "ROTATE",
    rotateDevice: "Rotate your device",
    rotateHint: "Panlibrarium requires landscape mode",
    floor: "Floor {{floor}}",
    difficulty: "D{{level}}",
    difficultyFull: "Difficulty {{level}}: {{name}}",
    room: "Room",
    time: "Time {{value}}",
    hp: "HP",
    gold: "Gold",
    resources: "Library +{{total}}",
    resourcesHint: "Earned for the Library: {{list}}",
    viewDeck: "View deck",
    deck: "Deck",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit fullscreen",
    showRelics: "Show relics",
    relics: "Relics",
    menu: "Menu",
    combatSpeed: "Combat speed",
    mute: "Mute",
    unmute: "Unmute",
    vibrationOn: "Vibration: ON",
    vibrationOff: "Vibration: OFF",
    saveAndQuit: "Save and quit",
    saveAndQuitHint: "Your run will be waiting: resume it from the home page.",
    saving: "Saving…",
    abandonConfirm:
      "End this expedition for good? You will not be able to resume it.",
    abandonRun: "End expedition",
    items: "Items",
    useItem: "Use an item",
    itemsCombatOnly: "Items are used during a fight.",
    noRelicsYet: "No relics yet.",
  },
  biomeSelect: {
    floorCleared: "Floor {{floor}} cleared",
    saved: "Run saved",
    savedHint: "You can stop here and resume later.",
    title: "Choose your destiny",
    subtitle: "Select the realm you will explore next",
    healed: "You rest on the way: +{{hp}} HP.",
    enemies: "Enemies",
    bosses: "Boss: {{names}}",
    bossSeparator: " or ",
    enterRealm: "Enter this realm",
    nextFloor: "Next floor: {{floor}} of {{total}}",
    nextFloorInfinite: "Next floor: {{floor}}",
    biomes: {
      LIBRARY: {
        name: "The Forbidden Library",
        description:
          "Ancient tomes and ink-born creatures haunt endless shelves.",
        enemyPreview: "Ink Slimes, Tome Wraiths",
        flavor: "The pages whisper forbidden knowledge...",
      },
      VIKING: {
        name: "The Frozen North",
        description: "Norse warriors and mythic beasts roam ice-bound halls.",
        enemyPreview: "Draugr, Shield Maidens",
        flavor: "Valhalla awaits those worthy of its gates.",
      },
      GREEK: {
        name: "The Labyrinthine Pantheon",
        description: "Olympian monsters guard treasures of the ancient world.",
        enemyPreview: "Harpies, Cyclops",
        flavor: "The gods play games with mortal lives.",
      },
      EGYPTIAN: {
        name: "The Eternal Sands",
        description: "Undying guardians protect the secrets of the pharaohs.",
        enemyPreview: "Scarab Swarm, Anubis Guard",
        flavor: "Death is but the beginning.",
      },
      LOVECRAFTIAN: {
        name: "The Outer Void",
        description: "Eldritch horrors from beyond reality itself.",
        enemyPreview: "Deep One, Void Cultist",
        flavor: "The stars align in patterns no mind should witness.",
      },
      AZTEC: {
        name: "The Obsidian Temple",
        description: "Jaguar warriors and feathered serpents demand tribute.",
        enemyPreview: "Sun Jaguar, Blood Priest",
        flavor: "The fifth sun must be fed.",
      },
      CELTIC: {
        name: "The Mist-Veiled Otherworld",
        description: "Fae creatures and druidic spirits dwell beyond the veil.",
        enemyPreview: "Banshee, Thorn Druid",
        flavor: "The old ways have long memories.",
      },
      RUSSIAN: {
        name: "The Winter Forest",
        description: "Slavic spirits and forest demons lurk in eternal night.",
        enemyPreview: "Frost Witch, Leshy",
        flavor: "Baba Yaga's hut turns on its chicken legs.",
      },
      AFRICAN: {
        name: "The Spirit Savanna",
        description: "Orishas and ancestral beasts walk the sacred plains.",
        enemyPreview: "Hyena Pack, Mask Hunter",
        flavor: "The ancestors watch over those who remember them.",
      },
    },
  },
  deckViewer: {
    title: "Your Deck",
    cardsCount_one: "{{count}} card",
    cardsCount_other: "{{count}} cards",
  },
  finalBoss: {
    hidden: "Hidden intent",
    upcoming: "Turn 2 · {{move}}",
    ATTACK: "Finish with an Attack or save 1 Energy.",
    SKILL: "Finish with a Skill or save 1 Energy.",
    INK: "Spend 2 Ink ({{spent}}/2) or save 1 Energy.",
    safe: "If you end now, the boss does not gain +{{strength}} Strength.",
    danger:
      "If you end now, the boss gains +{{strength}} Strength for this fight.",
    prevented: "Strength bonus prevented.",
    applied: "The boss gained +{{strength}} Strength for this fight.",
    guard:
      "On turn 2 the boss gains 1 Block per missing HP ({{counterGuard}}/{{guardLimit}}).",
    counter:
      "Counter · +{{counterDamage}} base damage. Reduce the boss’s Block to weaken the hit.",
    broken: "Counter neutralized. The attack is still scheduled.",
  },
  heroTrait: {
    status: {
      READY: "Ready",
      ACTIVE: "Active this turn",
      USED: "Used this fight",
    },
    SCRIBE_INK: {
      title: "Scribe’s power",
      name: "First Ink",
      description:
        "Once per fight, your first inked card makes all enemies Weak this turn. It also grants 8 Block per living enemy beyond the second.",
    },
    BIBLIOTHECAIRE_ARCHIVE: {
      title: "Librarian’s power",
      name: "Legal Deposit",
      description:
        "Once per fight, the first card you archive grants you 6 Block.",
    },
    FOU_DEBT: {
      title: "Fool’s power",
      name: "Clean Slate",
      description:
        "Once per fight, your first Energy debt is erased: you keep the effect and repay nothing.",
    },
    GRIOT_REFRAIN: {
      title: "Griot’s power",
      name: "First Beat",
      description:
        "Once per fight, as soon as you gain a beat of the Refrain, enemies hit softer this turn: −1 base damage per hit for each stack of Poison (2 at most) or Bleed, 3 in total. You gain a beat with an Ink power, or with a “Rhythm” card played right after a card of the other type (Attack or Skill).",
    },
  },
  inkGauge: {
    firstInkedCard:
      "Scribe’s power · Play a card with “Ink”: all enemies will be Weak this turn.",
    firstArchive: "Librarian’s power · Your first archived card:",
    firstDebt: "Fool’s power · Your first Energy debt will be erased.",
    groupBlock: "+{{block}} Block.",
    marginTabsBlock: "Margin Tabs · {{block}} Block at turn end.",
    marginTabsInactive: "Margin Tabs inactive.",
    marginTabsHand:
      "{{count}} in hand: end your turn with at least 3 cards in hand.",
    marginTabsPlay:
      "To reach {{min}}: play a card that draws or archives without granting Block.",
    marginTabsReady: "Minimum of {{min}} active.",
    firstBeat:
      "Griot’s power · First beat: Poison and Bleed weaken enemy hits this turn (−{{max}} at most).",
    beatActive:
      "This turn · −1 damage per stack of Poison (up to {{poison}}) or Bleed (max. {{max}} per hit).",
    refrainName: "Refrain",
    refrain: "Refrain {{beat}}/{{total}}",
    nextRhythmAttack: "Next: Rhythm Attack or power.",
    nextRhythmSkill: "Next: Rhythm Skill or power.",
    startRhythm: "Next: power, or an Attack then a Rhythm Skill.",
    refrainReward: "Third beat: 1 card and 1 Energy.",
    refrainBreakAttack: "Rhythm Attack: back to 0.",
    refrainBreakSkill: "Rhythm Skill: back to 0.",
    refrainPower: "On the third beat, draw 1 card and gain 1 Energy.",
    refrainHelp:
      "You gain a beat with an Ink power, or with a “Rhythm” card played right after a card of the other type: an Attack after a Skill, or the reverse. Every 3 beats, you draw 1 card and gain 1 Energy. A “Rhythm” card played after a card of the same type sets the Refrain back to 0. The count carries over from turn to turn.",
    capacityRequired:
      "Requires an Ink reserve of {{cost}}. A relic or a story can enlarge yours.",
    hpAfterPayment: "HP after payment: {{hp}}. This power cannot kill you.",
    ink: "INK",
    help: "Ink pays for powers, for the “Ink” version of cards and for “Rewrite”. Some cards give you more. It stays with you from turn to turn, not from fight to fight.",
    powerTooltip: "{{description}} ({{cost}} ink)",
    powers: {
      // Scribe
      CALLIGRAPHIE: {
        label: "Calligraphy",
        desc: "Upgrade 2 random cards in hand (this combat)",
      },
      ENCRE_NOIRE: {
        label: "Black Ink",
        desc: "Spend 4 Ink and deal twice your Ink before spending as damage to all enemies",
      },
      SEAL: {
        label: "Seal",
        desc: "Gain 6 Block, plus 2 per upgraded card in hand (maximum +6)",
      },
      // Librarian
      VISION: {
        label: "Vision",
        desc: "Reveal and reverse the next 3 cards, then draw 2 cards",
      },
      INDEX: {
        label: "Index",
        desc: "Retrieve a card from discard",
      },
      SILENCE: {
        label: "Shhh",
        desc: "An enemy loses their next turn. Elites and bosses resist stun for 1 turn after that",
      },
      // Griot
      VENIN: {
        label: "Venom",
        desc: "Apply 2 Poison to all enemies and advance the Refrain.",
      },
      SAIGNEMENT: {
        label: "Bleed",
        desc: "Apply 3 Bleed (3 turns) to a target and advance the Refrain.",
      },
      GRISGRIS: {
        label: "Gris-Gris",
        desc: "Deal damage equal to the target's Poison + Bleed and advance the Refrain.",
      },
      // Fou
      DOUBLE_MISE: {
        label: "Double Down",
        desc: "Double the damage of your next card that deals any. Debt: lose 1 Energy next turn",
      },
      PACTE_SANG: {
        label: "Blood Pact",
        desc: "Lose 6 HP. Gain 3 ink",
      },
      FRENETIQUE: {
        label: "Frenetic",
        desc: "Draw 3, then discard 1 at random. Refund 1 Ink if it was upgraded",
      },
      // Legacy
      REWRITE: {
        label: "Rewrite",
        desc: "Retrieve a card from discard",
      },
      LOST_CHAPTER: {
        label: "Lost Chapter",
        desc: "Draw 2 cards",
      },
    },
  },
  characters: {
    scribe: {
      name: "The Scribe",
      description:
        "Upgrades cards. The first inked card of each combat makes enemies Weak for the turn and grants 8 Block per living enemy beyond the second.",
    },
    bibliothecaire: {
      name: "The Librarian",
      description:
        "Guardian of knowledge. Manipulates the draw pile and can silence enemies.",
    },
    griot: {
      name: "The Griot",
      description:
        "Poisons and bleeds enemies. Alternates “Rhythm” Attacks and Skills, or plays ink powers: every 3 beats, the Refrain gives a card and Energy.",
    },
    fou: {
      name: "The Fool",
      description:
        "Fragile and unpredictable. Sacrifices HP for resources and strikes with devastating power.",
    },
  },
  rewrite: {
    open: "Rewrite",
    title: "What the enemies are about to do",
    help: "Once per fight, change one word of an attack.",
    done: "You have no rewriting left this fight.",
    helpMany: "You can still change one word in {{count}} attacks this fight.",
    helpLast: "You have one rewriting left this fight.",
    // Shown the first time the button appears, before the Ink to use it.
    intro: {
      title: "“Rewrite” changes an enemy’s attack",
      description:
        "Once per fight, change one word of the announced attack: its number, its verb or its target. It takes at least {{cost}} Ink, and you have {{ink}}. We will let you know when you can try it.",
    },
    guide: {
      title: "Rewrite an enemy’s attack",
      description:
        "You have enough Ink to change one word of what an enemy is about to do. The simplest: lower its number, the attack loses half its strength. Only once per fight.",
      try: "Try it",
      later: "Later",
      inPanel:
        "To start, tap a circled sentence: the attack loses half its strength.",
      inPanel_mouse:
        "To start, click a circled sentence: the attack loses half its strength.",
    },
    ink: "Ink: {{current}}/{{max}}",
    hero: "your hero",
    deals: "deals",
    damage: "{{value}} damage",
    to: "to",
    stumbles: "stumbles, deals",
    andBecomes: "and becomes",
    vulnerable: "Vulnerable",
    moreDamage: "(+50% damage taken, this turn and the next)",
    also: "And also:",
    nothing: "has no attack to read.",
    // Why the button is greyed out: in full in the window, short on the button.
    blocked: {
      DONE: "You have no rewriting left in this fight.",
      NO_ATTACK: "No enemy announces an attack to rewrite this turn.",
      INK_LOCKED: "Your Ink is locked this turn.",
      INK: "It takes at least {{cost}} Ink.",
    },
    blockedShort: {
      DONE: "done",
      NO_ATTACK: "no attack",
      INK_LOCKED: "locked",
    },
    // The announced action is not the one that will be played.
    switch:
      "Careful: if the turn ends now, “{{action}}” replaces this action and deals {{value}} damage.",
    switchRa: "Spend all your Ink to avoid it.",
    lost: "Lost if this attack is replaced at the end of the turn.",
    cost_one: "{{count}} Ink",
    cost_other: "{{count}} Ink",
    word: { NUMBER: "The number", VERB: "The verb", TARGET: "The target" },
    obstacle: {
      ENGRAVED: "engraved word, cannot be changed",
      NO_TARGET: "no other enemy to aim at",
    },
  },
  combat: {
    phaseTwoAt: "Phase 2 starts at {{hp}} HP.",
    phaseScene: {
      kicker: "{{boss}} · phase {{phase}}",
      last: "{{boss}} · last phase",
      badge: "Phase {{phase}}",
      arrivals: "Reinforcements: {{names}}.",
      fall: "The Censor falls.",
      skip: "Click or tap to continue",
    },
    bossRule: "Rule",
    phaseGate:
      "Your hits stop at this threshold until the boss’s next action: the extra damage is lost.",
    creaturesFallWithBoss: "When the boss falls, its creatures fall with it.",
    feedback: {
      hit: "Hit",
      poison: "Poison applied",
      poisonTick: "Poison",
      bleed: "Bleed applied",
      bleedTick: "Bleed",
      armor: "Armor",
      heal: "Heal",
      draw: "Draw",
      upgrade: "Upgrade",
      buff: "Buff",
      debuff: "Debuff",
      skill: "Skill",
      ink: "Ink",
      absorbed: "{{count}} absorbed",
    },

    enemyOverview: "All enemies and their threats",
    mobileEnemies: "Enemies · intents",
    mobileBrowseEnemies: "scroll to see all",
    mobileTapCardAgain: "Tap the card again to play it",
    mobileTapCardAgain_mouse: "Click the card again to play it",
    mobileTapCardOrEnemy: "Tap the card again, or an enemy",
    mobileTapCardOrEnemy_mouse: "Click the card again, or an enemy",
    mobileNextMove: "Next move",
    playOnTargetCta: "Play on this target",
    mobileOffscreenEnemies: "{{count}} off screen",
    mobileIncoming: "Next: −{{hp}} HP",
    mobileIncomingUnknown: "Next: ?",
    forecastCovered: "Next: no HP lost",
    forecastBlockGain: "+{{block}} Block at end of turn",
    incomingHiddenHint:
      "An enemy is hiding its intent: it is not counted in this total.",
    noCardsInHand: "No cards in hand",
    enemy: "Enemy",
    summonOne: "{{summoner}} summons {{target}}!",
    summonMany: "{{summoner}} summons reinforcements!",
    yourTurn: "Your turn",
    enemyTurn: "Enemy turn",
    won: "Combat won",
    lost: "Combat lost",
    turn: "Turn",
    drawPile: "Draw pile",
    drawPileRevealed: "Draw pile · top {{count}} revealed",
    discardPile: "Discard pile",
    exhaustPile: "Exhaust pile",
    debugTitle: "Enemy Spawn Debug",
    debugPlanned: "Planned",
    debugThematic: "Thematic unit present",
    drawDebugTitle: "Draw Debug",
    drawDebugSummary:
      "Hand {{hand}}/{{max}} - Draw/turn {{draw}} - Pending overflow {{overflow}}",
    drawDebugNoEvents: "No draw events yet.",
    yes: "YES",
    no: "NO",
    chooseAllyFor: "Choose an ally for ",
    chooseTargetFor: "Choose a target for ",
    tapSelfOrAlly:
      "Tap the card again or your hero to play it, or an ally to aim at them",
    tapSelfOrAlly_mouse:
      "Click the card again or your hero to play it, or an ally to aim at them",
    tapSelfOrHero: "Tap the card again or your hero to play it",
    tapSelfOrHero_mouse: "Click the card again or your hero to play it",
    tapCardOrEnemy: "Tap the card again or an enemy to play it",
    tapCardOrEnemy_mouse: "Click the card again or an enemy to play it",
    tapToPlay: "Tap the card again to play it",
    tapToPlay_mouse: "Click the card again to play it",
    playCardCta: "Play",
    selectCardCta: "Select",
    chooseTargetCta: "Choose target",
    chooseEnemyFor: "Choose an enemy for ",
    hp: "HP",
    spd: "SPD",
    block: "Block",
    noAbility: "No ability",
    activeEffects: "Active effects",
    deadInCombat: "Dead in combat",
    next: "Next",
    devChooseEnemy: "DEV: choose an enemy to kill",
    player: "Player",
    nextTurnBadge: "Next turn: {{label}}",
    endTurn: "End turn",
    cancelKill: "[DEV] Cancel",
    devKill: "[DEV] Kill",
    draw: "Draw",
    discard: "Discard",
    exhaust: "Exhaust",
    cardsCount_one: "{{count}} card",
    cardsCount_other: "{{count}} cards",
    drawOrderMasked: "(display order is masked)",
    selectRewrite: "Select a card to retrieve with Rewrite",
    noCardsInPile: "No cards in this pile.",
    handDiscardTitle: "Discard a card",
    handDiscardSubtitle: "A Status or a Curse grants {{ink}} Ink and 1 Energy.",
    handDiscardHint: "Choose a card from your hand.",
    handOverflowTitle: "Hand Overflow",
    handOverflowSubtitle:
      "You exceeded the hand limit. Choose {{count}} card(s) to exhaust.",
    handOverflowHint: "Enemy-caused overdraws are exhausted automatically.",
    section: "Combat",
    energy: "Energy",
    ink: "Ink",
    inventory: "Inventory",
    inventoryEmpty: "Inventory empty",
    energyShort: "EN",
    you: "You",
    allEnemies: "All enemies",
    allAllies: "All allies",
    ally: "Ally",
    firstTime: "New",
    gotIt: "Got it",
    // Keys ending in "_mouse" replace the plain one on a computer with a mouse.
    itemsGuide: {
      title: "You have an item: {{item}}",
      description:
        "An item works once, during your turn, and costs neither energy nor Ink. Yours is waiting in “{{place}}”.",
    },
    firstCombatTutorial: {
      kicker: "First battle · {{current}}/{{total}}",
      skip: "Leave guide",
      steps: {
        attack: {
          action: "Tap “{{card}}”, then the {{enemy}}.",
          action_mouse: "Click “{{card}}”, then the {{enemy}}.",
          why: "The round number at the top of a card is its energy cost. You have {{energy}} energy each turn.",
        },
        defend: {
          action: "Tap “{{card}}” twice.",
          action_mouse: "Click “{{card}}” twice.",
          why: "“{{announced}}”: on its turn, the {{enemy}} will deal {{damage}} damage to you. Your Block takes it before your HP.",
        },
        inkPowers: {
          action: "Tap “Powers”, then “{{power}}”.",
          action_mouse: "Click “Powers”, then “{{power}}”.",
          actionWide: "Tap “{{power}}”, under the Ink gauge.",
          actionWide_mouse: "Click “{{power}}”, under the Ink gauge.",
          why: "Ink is your second reserve: it pays for your hero’s powers. You get {{ink}} to try one. {{power}}: {{effect}}.",
        },
        inkedCard: {
          action: "Tap “Ink” twice on “{{card}}”.",
          action_mouse: "Click “Ink” twice, at the bottom of “{{card}}”.",
          why: "Ink also pays for the stronger version of some cards. You get {{ink}} for this one.",
        },
        endTurn: {
          action: "Tap “End turn”.",
          action_mouse: "Click “End turn”.",
          why: "The enemy attacks, then your energy comes back and you draw new cards. Ink stays with you from turn to turn. After that, the win is up to you!",
        },
      },
    },
  },
  enemyCard: {
    censor: {
      copyBadge: "COPIES {{style}} +{{value}}",
      short: {
        BLOCK: "BLOCK",
        STRENGTH: "STRENGTH",
        POISON: "POISON",
        BLEED: "BLEED",
        INK: "INK",
        DRAW: "DRAW",
        EXHAUST: "EXHAUST",
      },
      label: {
        BLOCK: "He copies your Block",
        STRENGTH: "He copies your Strength",
        POISON: "He copies your Poison",
        BLEED: "He copies your Bleed",
        INK: "He copies your Ink",
        DRAW: "He copies your Draw",
        EXHAUST: "He copies your Exhaust",
      },
      text: {
        BLOCK:
          "Each of his hits gains {{percent}}% of the Block you gain during your turn. So far: +{{value}} damage",
        STRENGTH:
          "Each of his hits gains {{percent}}% of your Strength. So far: +{{value}} damage",
        POISON:
          "Each of his hits gains {{percent}}% of the Poison he carries. So far: +{{value}} damage",
        BLEED:
          "Each of his hits gains {{percent}}% of the Bleed he carries. So far: +{{value}} damage",
        INK: "Each Ink spent during your turn adds {{rate}} damage to each of his next hits. So far: +{{value}} damage",
        DRAW: "Each card drawn during your turn gives him {{rate}} Block after his action. So far: {{value}} Block",
        EXHAUST:
          "Each card exhausted since the fight began adds {{rate}} damage to each of his hits. So far: +{{value}} damage",
      },
      eraseBadge: "ERASED {{value}}",
      eraseLabel: "He erases everything",
      eraseText:
        "Each card you play is gone for this fight and adds 1 damage to each of his hits. Cards erased: {{value}}",
      phase1: "Phase 1 of 3: he has read your deck.",
      phase2:
        "Phase 2 of 3: he also copies what you have done the most in this fight.",
      phase3: "Phase 3 of 3: he erases what you play.",
      nextPhase: "The next one starts at {{hp}} HP.",
    },
    misbound: {
      badge: "STORY {{step}} OF 3",
      badgeAll: "ALL THREE STORIES",
      label: "Three stories sewn together",
      text: "This turn: {{now}}. Next: {{next}}.",
      all: "all three at once",
      then: ", then ",
    },
    embalmEnemy: "Poison of {{enemy}} turned into {{value}} Block",
    sacrificeEnemy: "Sacrifices {{enemy}}: +{{heal}} HP, +{{value}} Strength",
    ruleIntent: {
      STEAL_INK: "Steals {{value}} Ink",
      EXPOSE: "Leaves itself open",
      SWALLOW_CARD: "Swallows your last card",
      STEAL_POTION: "Steals a potion",
      STEAL_GOLD: "Steals {{value}} gold",
      EAT_ENERGY: "−{{value}} Energy next turn",
      FLEE: "Flees",
    },
    ownRule: {
      ink_archon: {
        badge: "INK {{value}}",
        label: "Ink Thief",
        text: "After each action, it steals {{theft}} Ink from you. Each Ink it has stolen adds {{hit}} damage to its hits, up to {{max}}. Make it lose {{spill}} HP in one turn: it gives everything back. Ink stolen: {{value}}",
      },
      tome_colossus: {
        badge: "BINDING",
        label: "Iron Binding",
        text: "Each turn, it covers itself with {{cover}} Block and has {{thorns}} Thorns while it holds. If it still holds at the end of your turn, its attack deals {{anger}}% more",
      },
      venom_wyrm: {
        badge: "WILL MOLT",
        label: "Molt",
        text: "At {{max}} HP, it molts once: it loses all its debuffs and gains {{value}} Strength",
      },
      valkyrie: {
        badge: "CALL",
        label: "Call of Valhalla",
        text: "Each turn, she calls a card from your hand. If you do not play it, she exhausts it and her attack deals {{value}}% more",
      },
      jormungandr_spawn: {
        badge: "COIL",
        label: "Coil",
        text: "Each turn, it squeezes a card in your hand: you can no longer play it. Make it lose {{max}} HP this turn to free the card. {{value}} HP to go",
      },
      minotaur: {
        badge: "CHARGE",
        label: "Charge",
        text: "Its attack deals {{max}}% more, unless the last card of your turn is a Skill. If it is an Attack, it becomes Vulnerable after striking",
      },
      lernaean_broodling: {
        badge: "HEADS {{value}}/{{max}}",
        label: "Heads Grow Back",
        text: "A card that makes it lose more than {{cut}} HP gives it one more head: each head adds a bite of {{bite}} to its attacks. Heads: {{value}}, up to {{max}}",
      },
      anubis_champion: {
        badge: "WEIGHING",
        label: "Weighing of Souls",
        text: "Defeated, it rises again once with {{value}} HP, unless the last blow deals at least {{max}} damage too much",
      },
      elder_hybrid: {
        badge: "LEARNS",
        label: "It Learns Your Moves",
        text: "Each turn, every card of the same type as the previous one adds {{lesson}} damage to its hits, up to {{max}}. Damage added: {{value}}",
      },
      mi_go_surgeon: {
        badge: "JARS {{value}}/{{max}}",
        label: "Extraction",
        text: "Each turn, it takes the costliest card in your hand and can keep {{max}}. Spend Ink to make it give them back. Defeated, it gives them back too",
      },
      quetzal_harbinger: {
        badge: "FEATHERS {{value}}",
        label: "Golden Feathers",
        text: "Each turn, it has {{max}} feathers. Each hit it takes makes it lose one, and each feather left adds {{hit}} damage to its hits. Feathers: {{value}}",
      },
      huitzilopochtli_enforcer: {
        badge: "TRIBUTE",
        label: "Tribute",
        text: "If you still hold a card at the end of the turn, other than a Status or a Curse, it exhausts the cheapest one and its hits deal {{tribute}} more damage for the whole fight. Empty hand: it loses {{wound}} HP. Already gained: {{value}}",
      },
      wild_hunt_hound: {
        badge: "TRAIL {{steps}}/{{max}}",
        label: "The Hunt",
        text: "Each turn, it takes {{max}} cards played to shake it off. Each missing card adds {{stride}} damage to its hits. Damage added: {{value}}",
      },
      domovoi_titan: {
        badge: "OFFERING",
        label: "Offering",
        text: "End your turn with at least 1 Energy and it is content. Otherwise, its attack deals {{max}}% more",
      },
      legba_emissary: {
        badge: "CROSSROADS",
        label: "Crossroads",
        text: "The first card of your turn picks the road. A Skill or a Power: it gains {{block}} Block. Otherwise, its hits deal {{hit}} more damage",
      },
      oya_harbinger: {
        badge: "WIND",
        label: "Headwind",
        text: "Each turn, its wind weighs on the right of your hand: the marked cards, up to {{count}}, cost 1 more Energy",
      },
      scroll_serpent: {
        badge: "SWALLOWER",
        label: "Card Swallower",
        text: "After its action, it swallows the last card you played, if it is in your discard pile. Defeated, it gives everything back. Cards swallowed: {{value}}",
      },
      draugr: {
        badge: "RISES AGAIN",
        label: "Undead",
        text: "Defeated a first time, it rises again with {{value}} HP",
      },
      satyr: {
        badge: "THIEF",
        label: "Potion Thief",
        text: "It is about to steal a potion from you, or to take out its flask if you have none. On its next action, it drinks: +{{value}} HP and +{{max}} Strength",
      },
      satyr_drinks: {
        badge: "WILL DRINK",
        label: "Potion Thief",
        text: "After its next action, it drinks: +{{value}} HP and +{{max}} Strength. Defeated before that, it gives the stolen potion back",
      },
      scarab_swarm: {
        badge: "SWARMS",
        label: "Second Swarm",
        text: "If it lost no HP during your turn, a second swarm with {{value}} HP arrives. This happens only once",
      },
      star_spawn: {
        badge: "STARE",
        label: "Stare of the Stars",
        text: "At the start of each turn, it stares at the costliest card in your hand: playing it costs you {{value}} HP",
      },
      tzitzimitl: {
        badge: "ECLIPSE",
        label: "Light Eater",
        text: "If it lost no HP during your turn, it takes 1 Energy from you next turn",
      },
      sidhe_raider: {
        badge: "LOOT {{max}}",
        label: "Gold Thief",
        text: "It steals {{value}} gold with each action, and flees with it on the third. Defeated before that, it gives everything back. Gold stolen: {{max}}",
      },
      kikimora: {
        badge: "HIDDEN",
        label: "Behind the Others",
        text: "While another enemy stands, an attack aimed at it alone deals half damage to it",
      },
      tokoloshe: {
        badge: "PEBBLE",
        label: "Pebble of Invisibility",
        text: "Every other turn, it turns invisible. Next turn, only attacks on all enemies will hurt it",
      },
      tokoloshe_hidden: {
        badge: "INVISIBLE",
        label: "Pebble of Invisibility",
        text: "This turn, an attack aimed at it alone deals no damage to it. Attacks on all enemies, Poison and Bleed do hurt it",
      },
      sekhmet_chosen: {
        badge: "DRUNK ON INK",
        label: "Drunk on Ink",
        text: "Its hits deal {{value}} more damage, but each Ink you keep takes {{extra}} off, up to {{max}}",
      },
      morrigan_chosen: {
        badge: "OMEN {{max}}/{{value}}",
        label: "Morrigan's Omen",
        text: "Play exactly {{value}} cards this turn: its next attack loses a third of its damage. Otherwise it hits {{extra}}% harder. Cards played: {{max}}",
      },
      koschei_herald: {
        badge: "HIDDEN SOUL",
        label: "Hidden Soul",
        text: "Its soul is a card in your draw pile. Until you play it, it recovers {{value}} HP after each action. Playing it also makes it Vulnerable",
      },
    },
    late: {
      embalmer: {
        badge: "EMBALMS",
        label: "Embalming",
        text: "Its Embalming removes all the Poison of another enemy and gives it as much Block, {{value}} at most",
      },
      iron_matryoshka: {
        badge: "NESTED",
        label: "Nesting Dolls",
        text: "When it falls, it frees two small matryoshkas with {{value}} HP, only one if a single place is left",
      },
      changeling: {
        badge: "MIRROR",
        label: "Mirror",
        text: "It copies your last card. Attack: it hits hard. Skill: it hits and gains Block. Power: it hits and gains Strength. What it announces changes with each card played",
      },
      bookbinder: {
        badge: "BINDING",
        label: "Ink Binding",
        text: "It gains {{value}} Block for each Ink you spend, {{max}} at most per turn",
      },
      valravn: {
        badge: "FEAST",
        label: "Ravens' Feast",
        text: "When another enemy falls, it recovers {{value}} HP and gains {{max}} Strength",
      },
      arachne_daughter: {
        badge: "WEAVING",
        label: "Weaving",
        text: "From your 3rd card of the turn on, each card weaves it {{value}} Block, {{max}} at most per turn",
      },
      abyssal_whisperer: {
        badge: "UNSPOKEN",
        label: "Unspoken Words",
        text: "Each card left in your hand at the end of the turn adds {{value}} damage to its blow, {{max}} at most",
      },
      sun_bearer: {
        badge: "ZENITH",
        label: "Toward the Zenith",
        text: "It gains Strength on its turn, unless it lost at least {{value}} HP since the last one. Still to take: {{max}} HP",
      },
      kishi: {
        badge: "TWO FACES",
        label: "Two Faces",
        text: "Its blow deals {{value}} more damage when you have no Block",
      },
    },
    pack: {
      paper_golem: {
        badge: "SHELTER",
        label: "Paper Shelter",
        text: "Its Paper Shield also gives {{value}} Block to the other enemies",
      },
      rune_shaman: {
        badge: "CHANT",
        label: "Rune Chant",
        text: "Its Ice Chant also gives {{value}} Strength to the other enemies",
      },
      druid_apprentice: {
        badge: "BRAMBLES",
        label: "Shared Brambles",
        text: "Its Bramble Ward also gives {{value}} Thorns to the other enemies",
      },
      cyclops: {
        badge: "EYE",
        label: "Cyclops’ Eye",
        text: "Each of its hits deals {{value}} more damage while you are Vulnerable",
      },
      hyena_pack: {
        badge: "QUARRY",
        label: "Quarry",
        text: "Each of its hits deals {{value}} more damage while you are poisoned",
      },
      winter_wolf: {
        badge: "PACK +{{value}}",
        label: "Pack",
        text: "Each of its hits deals {{value}} more damage: 2 per other living wolf",
      },
      tomb_priest: {
        badge: "KEEPER",
        label: "Keeper of Servants",
        text: "While it lives, each fallen Ushabti Servant rises once with half its HP",
      },
      obsidian_priest: {
        badge: "SACRIFICE",
        label: "Sacrifice",
        text: "At half HP, its Sun Guard sacrifices a Flayed Cultist: it takes back that HP and gains {{value}} Strength",
      },
      cultist_scribe: {
        badge: "RITUAL {{value}}",
        label: "Ritual",
        text_one: "Its ritual ends with its next action: a Deep One arrives",
        text_other: "{{count}} more actions, and its ritual calls a Deep One",
      },
    },
    boss: "Boss",
    elite: "Elite",
    acting: "Acting",
    turnRank: "Turn order: {{rank}} of {{total}}.",
    fullyBlocked:
      "Your Block stops the whole hit: the struck-out effects will not apply.",
    timedDebuff_one: "{{buff}} {{count}} turn",
    timedDebuff_other: "{{buff}} {{count}} turns",
    debuffThisTurn: "{{buff}} until the turn ends",
    onHero: "{{text}} (you)",
    blk: "BLK",
    dmg: "DMG",
    dmgPerTargetBlock: "DMG {{damage}}, +1 per {{value}} Block left",
    dmgWithBlock: "DMG {{damage}}, incl. {{bonus}} from Block",
    damagePerTargetBlockShort: "+1 DMG / {{value}} BLK",
    damagePerTargetBlockTooltip:
      "This attack gains 1 damage for every {{value}} Block on its target. The more Block the target has, the more damage it takes.",
    calculated: "Calculated: {{from}} → {{to}} ({{modifiers}})",
    incoming: "Incoming",
    intentHidden: "Intent Hidden",
    deferredStrike: "Attacks next",
    sapped: "Next attack: -{{value}} damage per hit",
    stain_one: "Stain: {{damage}} damage next turn",
    stain_other: "Stain: {{damage}} damage in {{count}} turns",
    strikeForAllies: "For your allies: +{{value}} damage",
    strikeOnAllies: "Your allies: DMG {{value}}",
    freeze: "Freeze",
    nextDrawDiscard: "Next draw discarded",
    lockInk: "Locks your Ink powers for a turn",
    cardCostUp: "Cards +{{value}} cost",
    drawDown: "Draw -{{value}}",
    randomDiscard: "Random discard {{value}}",
    summon: "Summon",
    reinvokeEnemy: "Restores {{enemy}}",
    addCardToDrawNamed: "Draw pile +{{value}} {{card}}",
    addCardToDiscardNamed: "Discard pile +{{value}} {{card}}",
    drainAllInk: "Drains all your ink",
    selfDamage: "Loses {{value}} HP",
    alliesGainBlock: "Group +{{value}} Block",
    alliesGainBuff: "Group +{{value}} {{buff}}",
    alliesGainThorns: "Group +{{value}} Thorns",
    othersGainBlock: "Others +{{value}} Block",
    othersGainBuff: "Others +{{value}} {{buff}}",
    othersGainThorns: "Others +{{value}} Thorns",
    redactCardCost: "Corrupts {{value}} card: +1 cost",
    redactCardText: "Redacts {{value}} card: loses upgrade and inked version",
    redactCardFlexible: "Corrupts or redacts {{value}} card",
    restoreCostRedactionsOnDefeat:
      "Alive: +1 cost on some cards | Defeated: undone",
    restoreTextRedactionsOnDefeat:
      "Alive: some cards lose upgrade and Ink | Defeated: undone",
    bonusDamageFlat: "incl. +{{bonus}} bonus",
    includedBonusVsDebuffed: "incl. +{{bonus}} (Weak, Vulnerable or Poison)",
    includedBonusVsLowInk: "incl. +{{bonus}} (Ink ≤ {{threshold}})",
    conditionalBonusVsDebuffed:
      "+{{bonus}} if you have Weak, Vulnerable or Poison",
    conditionalBonusVsLowInk: "+{{bonus}} if Ink ≤ {{threshold}}",
    conditionalBonusPerCurse: "+{{perCurse}}/curse (incl. +{{total}})",
    conditionalBonusPerHunt:
      "+{{perPip}}/Hunt mark ({{remaining}} left, incl. +{{total}})",
    conditionalBonusPerBleed: "+{{perBleed}}/Bleed (incl. +{{total}})",
    conditionalBonusPerAntler: "+{{perAntler}}/layer (incl. +{{total}})",
    cashOutPlayerBleed: "Cashes out Bleed ×{{bleed}} ({{damage}} DMG)",
    phase2Badge: "P2",
    phase2Summon: "Below 50% HP: summons {{label}}",
    phase2FenrirHunt: "Hunt: {{value}} marks",
    phase2HelRotate: "Switches stance after every action",
    phase2MedusaDoubleGaze: "Reveals a second forbidden pattern",
    phase2TezcatlipocaDoubleEcho: "The mirror keeps two echoes",
    phase2RaChargeRate: "+{{value}} Sun whenever you end your turn with Ink",
    phase2OsirisThreshold:
      "Maat's tolerated gap falls to {{value}} and verdicts grow harsher",
    phase2SoundiataDoubleVerse: "A second verse overlaps the first one",
    phase2NyarlathotepDoubleProphecy: "Two taboos are active at once",
    phase2ShubDoubleBrood: "Two nests can brood at once",
    phase2DagdaFastBrew:
      "From then on, a brew resolves on every one of Dagda's actions",
    phase2CernunnosFastRegrow:
      "The crown regrows {{value}} layer(s) after each action",
    phase2AnansiThreeStepPattern: "Loom patterns grow to 3 steps",
    phase2AnansiDoubleOutcome: "A completed web also adds a Binding Curse",
    phase2QuetzalcoatlFastKnockdown:
      "Knockdown now needs only {{value}} hit(s)",
    phase2QuetzalcoatlBleedOnMiss:
      "Missing the knockdown inflicts {{value}} Bleed",
    cardSteps: {
      attack: "Attack",
      skill: "Skill",
      ink: "Ink",
      attackShort: "Atk",
      skillShort: "Skill",
      inkShort: "Ink",
    },
    tezcatlipoca: {
      mirrorLabel: "Obsidian Mirror",
      attackCompact: "Echo {{value}} dmg",
      blockCompact: "Echo +{{value}} Blk",
      inkCompact: "Echo {{value}} Burn",
      hexCompact: "Echo +{{value}} cost",
      attackDetail:
        "The mirror kept your strongest Attack. His next action deals {{value}} extra damage back to you.",
      blockDetail:
        "The mirror kept your biggest Block gain. His next action grants him {{value}} extra Block.",
      inkDetail:
        "The mirror kept your biggest Ink spend. His next action adds {{value}} Ink Burn to your draw pile.",
      hexDetail:
        "The mirror kept your strongest card. His next action makes your cards cost +{{value}} next turn.",
      intentAttackEcho: "Echo: +{{value}} damage",
      intentBlockEcho: "Echo: +{{value}} Block",
      intentInkEcho: "Echo: draw pile +{{value}} Ink Burn",
      intentHexEcho: "Echo: cards +{{value}} cost next turn",
    },
    ra: {
      sunLabel: "Solar Cycle",
      sunCompact: "Sun {{charge}}/{{max}}",
      sunImminentCompact: "Judgment if Ink is left",
      sunReadyCompact: "Judgment ready!",
      sunDetail:
        "{{charge}}/{{max}} Sun charges. If you end your turn with unspent Ink, Ra gains {{value}} charge(s). At {{max}}, his next action becomes Solar Judgment.",
      sunImminentDetail:
        "{{charge}}/{{max}} Sun charges. Careful: if you end this turn with Ink, Ra reaches {{max}} and casts Solar Judgment at once (drains your Ink, +{{bonus}} damage). Spend your Ink or break his Block.",
      sunReadyDetail:
        "Solar Judgment is ready: his next action drains all your Ink and gains +{{bonus}} damage. Breaking his Block removes 1 charge.",
      eclipseLabel: "Eclipse Window",
      eclipseCompact: "Eclipse −1",
      eclipseDetail: "Ra has Block: breaking all of it removes 1 Sun charge.",
      chargeIntent: "End turn with Ink: +{{value}} Sun",
      eclipseIntent: "Break his Block: −1 Sun",
    },
    osiris: {
      scalesLabel: "Scales of Maat",
      scalesCompact: "Dmg {{damage}} / Blk {{block}}",
      attackVerdictCompact: "Too aggressive",
      blockVerdictCompact: "Too defensive",
      balancedDetail:
        "This turn: {{damage}} damage dealt vs {{block}} Block gained. Keep the gap under {{threshold}} to avoid a verdict: the wider the gap, the harsher it is.",
      attackVerdictLabel: "Verdict: too aggressive",
      attackVerdictShort:
        "His next action: +{{bonus}} damage and {{weak}} Weak",
      attackVerdictDetail:
        "{{damage}} damage vs {{block}} Block: too aggressive. His next action gains +{{bonus}} damage (the wider the gap, the harder he hits) and applies {{weak}} Weak to you.",
      blockVerdictLabel: "Verdict: too defensive",
      blockVerdictShort:
        "His next action: +{{bonus}} Block and {{vulnerable}} Vulnerable",
      blockVerdictDetail:
        "{{damage}} damage vs {{block}} Block: too defensive. His next action gains +{{bonus}} Block (the wider the gap, the more he gains) and applies {{vulnerable}} Vulnerable to you.",
    },
    nyarlathotep: {
      prophecyLabel: "Black Prophecy",
      spentLabel: "Prophecy Fulfilled",
      tabooCompact: "Taboo {{omen}}",
      freeCompact: "{{omen}} free",
      omen: {
        DRAW: "Draw",
        INK: "Ink",
        ATTACK: "Attack",
        SKILL: "Skill",
      },
      omenShort: {
        DRAW: "Draw",
        INK: "Ink",
        ATTACK: "Attack",
        SKILL: "Skill",
      },
      spentDetail:
        "The {{omen}} taboo was already broken this turn: {{card}} is on its way. You can do it again without a new penalty until the turn ends.",
      drawDetail:
        "Taboo: the first time a card makes you draw this turn, {{card}} is added to your draw pile. Avoid it if you can.",
      inkDetail:
        "Taboo: the first time you spend Ink this turn, {{card}} is added to your draw pile. Avoid it if you can.",
      attackDetail:
        "Taboo: your first Attack card this turn adds {{card}} to your draw pile. Avoid it if you can.",
      skillDetail:
        "Taboo: your first Skill card this turn adds {{card}} to your draw pile. Avoid it if you can.",
      phaseTwoDetail: "This second taboo only appears in phase 2.",
      intentDraw: "Draw taboo: adds {{card}}",
      intentInk: "Ink taboo: adds {{card}}",
      intentAttack: "Attack taboo: adds {{card}}",
      intentSkill: "Skill taboo: adds {{card}}",
    },
    shub: {
      broodLabel: "Brood Cycle",
      broodCompact: "Nests {{count}}/{{max}}",
      hatchCompact: "Hatches in {{timer}}",
      broodDetail:
        "{{count}} of {{max}} nest(s) active. Next hatch in {{timer}} Shub action(s): destroy the nests first. Eldritch Veil consumes one for +{{heal}} HP and {{poison}} Poison.",
      broodEmptyDetail:
        "No nest is active. Spawn Eruption can fill up to {{max}} nest(s). Eldritch Veil consumes one for +{{heal}} HP and {{poison}} Poison.",
      nestLabel: "Brood Nest",
      nestDetail:
        "If this nest survives {{timer}} more Shub action(s), it hatches into a Shoggoth Spawn. Destroy it first.",
    },
    dagda: {
      brewLabel: "The Cauldron",
      feastName: "Feast",
      famineName: "Famine",
      brewCompact: "{{brew}} {{progress}}/{{length}}",
      cauldronDownCompact: "No cauldron",
      feastDetail:
        "Feast is brewing ({{progress}}/{{length}}). If it resolves, Dagda heals {{heal}} HP and gains +{{strength}} Strength. Destroy the cauldron first.",
      famineDetail:
        "Famine is brewing ({{progress}}/{{length}}). If it resolves, it adds {{cards}} to your combat deck and applies {{weak}} Weak for {{duration}} turn(s). Destroy the cauldron first.",
      phaseTwoBrewDetail:
        "Phase 2: a brew resolves on every one of Dagda's actions, alternating Feast and Famine.",
      cauldronDownLabel: "Cauldron Destroyed",
      cauldronDownDetail:
        "Dagda has no cauldron. His Cauldron Steam can bring one back.",
      cauldronLabel: "Dagda's Cauldron",
      cauldronDetail:
        "{{brew}} is brewing ({{progress}}/{{length}}). Destroy the cauldron before the brew resolves. A card takes at most {{maxLoss}} HP from it.",
    },
    cernunnos: {
      crownLabel: "Antler Crown",
      crownCompact: "Crown {{layers}}/{{max}}",
      crownDetail:
        "{{layers}} of {{max}} layer(s) remain. While any remain, each hit deals at most {{cap}} damage to him and removes 1 layer: favour several small hits. His Ancient Wrath gains +{{perLayer}} damage per remaining layer (+{{wrath}} right now). After each of his actions, the crown regrows {{regrow}} layer(s).",
      exposedLabel: "Exposed",
      exposedCompact: "Exposed",
      exposedDetail:
        "The crown is broken: Cernunnos takes +{{bonus}}% damage, with no cap per hit. Time to hit hard. After his next action, it regrows {{regrow}} layer(s).",
    },
    soundiata: {
      verseLabel: "Epic Verse",
      chapter: {
        RALLY: "Rally",
        SHIELD: "Shield",
        WAR: "War",
      },
      verseCompact: "{{chapter}} {{interrupt}}/{{threshold}}",
      rallyDetail:
        "Rally ({{progress}}/{{length}}): if it completes, all enemies gain +{{value}} Strength. To interrupt it, deal {{remaining}} more damage this turn to Soundiata or the Mask Hunter ({{interrupt}}/{{threshold}}).",
      shieldDetail:
        "Shield ({{progress}}/{{length}}): if it completes, all enemies gain +{{value}} Block. To interrupt it, deal {{remaining}} more damage this turn to Soundiata or the Mask Hunter ({{interrupt}}/{{threshold}}).",
      warDetail:
        "War ({{progress}}/{{length}}): if it completes, all enemies gain +{{value}} Thorns. To interrupt it, deal {{remaining}} more damage this turn to Soundiata or the Mask Hunter ({{interrupt}}/{{threshold}}).",
      interruptedCompact: "{{chapter}} interrupted",
      interruptedDetail:
        "{{chapter}}: verse interrupted. It will not complete, Soundiata moves on to the next verse.",
      phaseTwoDetail: "This overlapping verse only appears in phase 2.",
    },
    anansi: {
      loomLabel: "The Loom",
      loomCompact: "{{pattern}} {{progress}}/{{length}}",
      stalledCompact: "Loom jammed",
      webbedCompact: "Webbed {{count}}",
      loomDetail:
        "The Loom wants {{pattern}} ({{progress}}/{{length}}, in any order). A card played with Ink counts as its own type and as Ink. If the pattern completes, the last card played is webbed and a Shrouded Omen is added. To jam the Loom, play a card that matches none of the remaining steps.",
      loomPhaseTwoDetail:
        "The Loom wants {{pattern}} ({{progress}}/{{length}}, in any order). A card played with Ink counts as its own type and as Ink. If the pattern completes, the last card played is webbed, and a Shrouded Omen and a Binding Curse are added. To jam the Loom, play a card that matches none of the remaining steps.",
      stalledLabel: "Loom Jammed",
      stalledDetail:
        "You jammed the Loom: it will not web another card this turn. If the pattern required Ink, Anansi still adds a Shrouded Omen.",
      webbedLabel: "Webbed Cards",
      webbedDetail:
        "{{count}} card(s) caught in the web. The next time each one is drawn, it arrives Frozen once, then returns to normal.",
      intentPattern:
        "Loom {{pattern}} ({{progress}}/{{length}}, any order): on completion, webs the last card + Shrouded Omen",
      intentPatternPhaseTwo:
        "Loom {{pattern}} ({{progress}}/{{length}}, any order): on completion, webs the last card + Shrouded Omen + Binding Curse",
    },
    quetzalcoatl: {
      airborneLabel: "Airborne",
      airborneCompact: "Airborne",
      counterCompact: "Knockdown {{hits}}/{{threshold}}",
      groundedCompact: "Grounded +{{bonus}}%",
      airborneDetail:
        "While Quetzalcoatl is airborne, each hit from your side deals him at most {{cap}} damage.",
      groundedLabel: "Grounded",
      groundedDetail:
        "Quetzalcoatl is knocked down: he takes +{{bonus}}% damage, but he is preparing Solar Dive.",
      counterLabel: "Knockdown",
      counterDetail:
        "{{hits}}/{{threshold}} hit(s) landed this turn. Reach the threshold to knock him down: multi-hit cards help.",
      counterPhaseTwoDetail:
        "{{hits}}/{{threshold}} hit(s) landed this turn. Reach the threshold to knock him down. In phase 2, missing the knockdown inflicts {{bleed}} Bleed on you.",
    },
    fenrir: {
      huntLabel: "The Hunt",
      huntCompact: "Hunt {{remaining}}/{{max}}",
      huntBrokenCompact: "Hunt broken",
      huntDetail:
        "{{remaining}} of {{max}} Hunt mark(s): his attacks gain +{{bonus}} damage. Every hit you or an ally lands on him removes 1 mark, so multi-hit cards are ideal. The marks come back at the start of each of your turns.",
      huntBrokenDetail:
        "Hunt broken for this turn: Fenrir has no bonus damage and his Pack Howl summons nothing.",
      howlDetail: "While the Hunt holds, his Pack Howl summons a Draugr.",
      phaseTwoHowlDetail:
        "While the Hunt holds, his Pack Howl summons a Draugr, or inflicts Bleed on you if there is no room.",
    },
    helQueen: {
      lifeLabel: "Life",
      deathLabel: "Death",
      lifeCompact: "Life · {{turns}}",
      deathCompact: "Death · {{turns}}",
      lifeDetail:
        "Life stance: after each action, Hel inflicts {{bleed}} Bleed on you. Switches to {{next}} in {{turns}} action(s).",
      deathDetail:
        "Death stance: after each action, Hel turns all your Bleed into damage ({{perBleed}} per stack), then clears it. Switches to {{next}} in {{turns}} action(s). Cure or avoid Bleed before then.",
      deathPhaseTwoDetail:
        "Death stance: after each action, Hel turns all your Bleed into damage ({{perBleed}} per stack), clears it and applies {{weak}} Weak to you. Switches to {{next}} in {{turns}} action(s).",
    },
    medusa: {
      gazeLabel: "Forbidden Gaze",
      gazeCompact: "{{pattern}} {{progress}}/{{length}}",
      gazeDetail:
        "Forbidden pattern: {{pattern}} ({{progress}}/{{length}}). Do not play these cards back to back this turn: otherwise the last one becomes Petrified and costs +{{petrify}}. Playing another card in between resets the count.",
    },
    hydra: {
      headsLabel: "Hydra Heads",
      headsCompact: "Heads {{alive}}/{{total}}",
      regrowCompact: "Regrow {{count}}",
      cauterizedCompact: "Seared {{count}}",
      headsDetail:
        "{{alive}}/{{total}} heads active. Cut off a head, then hit the body with another card in the same turn to cauterize it.",
      regrowLabel: "Regrowth",
      regrowDetail:
        "{{count}} head(s) will regrow when the enemy turn begins unless another card hits the body this turn.",
      cauterizedLabel: "Cauterized",
      cauterizedDetail: "{{count}} head(s) cauterized: they will not regrow.",
    },
    babaYaga: {
      teethLabel: "Teeth",
      bonesLabel: "Bones",
      hearthLabel: "Hearth",
      curseLabel: "Curse",
      teethCompact: "Teeth {{progress}}/{{threshold}}",
      bonesCompact: "Bones {{progress}}/{{threshold}}",
      hearthCompact: "Hearth {{progress}}/{{threshold}}",
      curseCompact: "Curse {{progress}}/{{threshold}}",
      teethDetail:
        "Teeth face: play {{threshold}} Attacks this turn ({{progress}}/{{threshold}}), or the hut gains +{{punish}} Strength. It turns to {{next}} in {{turns}} turn(s).",
      bonesDetail:
        "Bones face: gain {{threshold}} Block this turn ({{progress}}/{{threshold}}), or the hut gains +{{punish}} Block. It turns to {{next}} in {{turns}} turn(s).",
      hearthDetail:
        "Hearth face: spend {{threshold}} Ink this turn ({{progress}}/{{threshold}}), or the hut freezes {{punish}} card(s) of your next hand. It turns to {{next}} in {{turns}} turn(s).",
      curseDetail:
        "Curse face: this turn, play {{attackThreshold}} Attack, gain {{blockThreshold}} Block and spend {{inkThreshold}} Ink (Atk {{attacks}}, Blk {{block}}, Ink {{ink}}). Otherwise the hut freezes {{freeze}} cards and your cards cost +{{cost}} next turn. It turns to {{next}} in {{turns}} turn(s).",
    },
    koschei: {
      immortalLabel: "Hidden Death",
      immortalCompact: "Deathless {{broken}}/3",
      mortalCompact: "Mortal",
      hiddenDeathLabel: "the hidden death",
      stageDetail:
        "Koschei cannot drop below 1 HP while {{vessel}} exists ({{broken}}/3 vessels broken). Destroy it to reveal the next one: chest, then egg, then needle.",
      stagePhaseTwoDetail:
        "Koschei cannot drop below 1 HP while {{vessel}} exists ({{broken}}/3 vessels broken). In phase 2, the next vessel you break (except the needle) reforms once.",
      resealDetail:
        "Koschei reforms {{vessel}} on his next action: you will have to break it again.",
      mortalLabel: "Mortal",
      mortalDetail: "The needle is broken: Koschei can finally be finished.",
    },
    chapterGuardian: {
      summary: "Bindings · {{progress}}",
      summaryOpen: "All 3 bindings broken: ×{{multiplier}} damage this turn",
      summaryRebind: "He is about to restore his 3 bindings",
      summaryRebindDue: "restored after this turn",
      summaryRebindTurn: "restored on turn {{turn}}",
      martialBroken: "Attacks ✓",
      scriptBroken: "Block ✓",
      inkBroken: "Ink ✓",
      brokenDetail: "Broken: it has no effect until the Guardian rebinds.",
      martialLabel: "Martial Binding",
      martialCompact: "Attacks {{progress}}/{{threshold}}",
      scriptCompact: "Block {{progress}}/{{threshold}}",
      inkCompact: "Ink {{progress}}/{{threshold}}",
      openCompact: "Open ×{{multiplier}}",
      rebindCompact: "Rebind!",
      martialDetail:
        "While it holds, each of your hits deals {{cap}} damage at most, and each of the Guardian's hits deals {{bonus}} more damage. To break it: play {{threshold}} Attacks this turn ({{progress}}/{{threshold}}).",
      scriptLabel: "Script Binding",
      scriptDetail:
        "While it holds, your first Block gain each turn grants the Guardian +{{punish}} Block, and each of his hits deals {{bonus}} more damage. To break it: gain {{threshold}} Block this turn ({{progress}}/{{threshold}}) with your cards, powers or a potion. Block received at the start of the turn does not count.",
      inkLabel: "Ink Binding",
      inkDetail:
        "While it holds, your first Ink spend each turn adds “{{card}}” to your discard pile, and each of the Guardian's hits deals {{bonus}} more damage. To break it: spend {{threshold}} Ink this turn ({{progress}}/{{threshold}}): cards, powers and rewriting all count.",
      openLabel: "Open Chapter",
      openDetail:
        "All bindings are broken: the Guardian loses his Block and takes ×{{multiplier}} damage until your turn ends. Hit hard now.",
      rebindLabel: "Rebind Pending",
      rebindDetail:
        "He spends his next action restoring his broken bindings instead of attacking.",
    },
    archivist: {
      inkwellsLabel: "Archivist's Inkwells",
      inkwellsCompact: "Inkwells {{count}}/2",
      inkwellsDetail:
        "{{count}}/2 inkwell(s) alive. The black inkwell corrupts your cards (+1 cost, {{cost}} card(s) affected); the pale inkwell redacts them (upgrade and inked version lost, {{text}} card(s) affected). Destroying an inkwell lifts its effects, but his Corrupted Index can bring one back. Defeating the Archivist destroys his inkwells too.",
      costLabel: "Corrupted Costs",
      costCompact: "+1 cost ×{{count}}",
      costDetail:
        "{{count}} of your cards cost +1 while this inkwell is alive. Destroy it to lift the corruption.",
      textLabel: "Redacted Cards",
      textCompact: "Redacted ×{{count}}",
      textDetail:
        "{{count}} of your cards keep only their base version: no upgrade and no inked version. The rest of their effect works. Destroy this inkwell to restore them.",
    },
  },
  creatureEffects: {
    FREE_INKED_CARD:
      "The next card played with Ink this turn costs none, but is exhausted",
    NEXT_INK_DISCOUNT:
      "The next card you play with Ink this turn costs {{value}} less Ink",
    KEEP_BLOCK_NEXT_TURN: "Keep up to {{value}} Block next turn",
    DRAW_IF_TARGET_HAS_DEBUFF_one:
      "If the target already has {{threshold}} {{buff}}, draw {{count}} card",
    DRAW_IF_TARGET_HAS_DEBUFF_other:
      "If the target already has {{threshold}} {{buff}}, draw {{count}} cards",
    POISON_ON_WEAK_ATTACK:
      "Until your next turn, each Weak enemy that attacks takes {{value}} Poison",
    SAP_NEXT_ATTACK:
      "If an enemy is already Weak and Vulnerable, each hit of its next attack loses {{value}} damage",
    DISCARD_CHOICE:
      "Discard a card of your choice: a Status or a Curse grants {{value}} Ink and 1 Energy",
    RETURN_NEXT_TURN:
      "If the target survives, this card returns to your hand next turn (once per combat)",
    KILL_REWARD:
      "If an enemy died this turn, gain 1 Energy and heal {{value}} HP",
    EXHAUST_CLOGS_IN_DISCARD:
      "Then exhaust the Statuses and Curses in your discard",
    DAMAGE_IF_ATTACK_PLAYED:
      "If you already played an Attack this turn, deal {{value}} damage",
    DAMAGE_PER_CARD_IN_HAND: "Deal {{value}} damage per other card in hand",
    BLOCK_PER_CARD_PLAYED:
      "Gain {{value}} Block per card played this turn, this one included",
    DAMAGE_WITHOUT_BLOCK: "If you have no Block, deal {{value}} damage",
    BLOCK_WITH_BLOCK: "If you have Block, gain {{value}} Block",
    STRENGTH_IF_ENEMY_DIED:
      "If an enemy died this turn, gain {{value}} Strength",
  },
  identityEffects: {
    BLOCK_PER_CARD_IN_HAND: "Gain {{value}} block per card in hand",
    DRAW_AND_READ: "Draw {{value}} card(s)",
    VULNERABLE_IF_ATTACK_READ:
      "An Attack: apply {{value}} Vulnerable to all enemies (2 turns)",
    BLOCK_IF_SKILL_READ: "A Skill: gain {{value}} block",
    ENERGY_IF_POWER_READ: "A Power: gain {{value}} energy",
    UPGRADE_HAND: "Upgrade every card in your hand",
    INK_PER_UPGRADE: "Gain {{value}} ink per card upgraded this way",
    STRIKE_PER_UPGRADED_IN_HAND:
      "Strike once more per other upgraded card in hand ({{limit}} more at most)",
    BLOCK_ALLIES: "Your allies gain {{value}} block",
    BLOCK_IF_NO_ALLY: "No ally: {{value}} more block",
    ALLY_ACTS_OR_DRAW:
      "An ally acts at once. No ally: draw {{value}} more card(s)",
    ALLY_ACTS_OR_DRAW_power:
      "An ally acts at once. No ally: draw {{value}} card(s)",
    TRIGGER_BLEED: "Trigger the target's Bleed",
    THORNS_IF_TARGET_WEAK: "If the target is Weak: {{value}} more Thorns",
    OFFER_CHEAPEST_DISCARD:
      "Exhaust the cheapest card of your discard pile: gain {{value}} Strength",
  },
  pillarEffects: {
    DISTILL_POISON:
      "Remove half the Poison of an enemy: gain as much Block (max {{value}}) and 1 Ink per 4",
    DISTILL_LESS: "Remove only a third, for the same gain",
    DAMAGE_PER_BORROWED_ENERGY:
      "Deal {{value}} more damage per Energy borrowed this turn (max {{max}})",
    POISON_PER_EXHAUSTED_CARD:
      "Apply {{value}} Poison to all enemies per card already exhausted",
    BURN_CLOGS:
      "Exhaust the Statuses and Curses in your hand: {{value}} more damage to all enemies for each",
    BURN_CLOGS_IN_DISCARD:
      "Do the same with {{limit}} Statuses or Curses from your discard pile",
    DAMAGE_PER_THORNS: "Deal {{value}} times your Thorns to all enemies",
    DAMAGE_PER_REALM:
      "Deal {{value}} damage per different realm played this fight, this one included",
    realms_one: "{{count}} realm",
    realms_other: "{{count}} realms",
    realmsPlayed: "Realms played this fight: {{count}} ({{realms}})",
    noRealmPlayed: "Realms played this fight: 0",
    borrowedEnergy: "Energy borrowed this turn: {{value}}",
  },
  storyDiscounts: {
    FIRST_INK_DISCOUNT: {
      badge: "1ST INKED CARD -{{value}}",
      label: "Taliesin",
      text: "The first card played with Ink in this fight costs {{value}} less Ink",
    },
    COSTLY_CARD_DISCOUNT: {
      badge: "1ST 3+ CARD: -{{value}}",
      label: "Song of Quetzalcoatl",
      text: "The first card costing 3 Energy or more in this fight costs {{value}} less Energy",
    },
  },
  turnBonuses: {
    FREE_INKED_CARD: {
      badge: "FREE INK",
      label: "Palimpsest",
    },
    ALLY_GUARD: {
      badge: "BODYGUARD {{value}}",
      label: "Guard's Oath",
      text_one: "An ally takes the next blow for you this turn",
      text_other: "An ally takes the next {{value}} blows for you this turn",
    },
    NEXT_INK_DISCOUNT: {
      badge: "INK -{{value}}",
      label: "Tomb Priest",
    },
    POISON_ON_WEAK_ATTACK: {
      badge: "WISP {{value}}",
      label: "Morrigan Wisp",
    },
    KEEP_BLOCK_NEXT_TURN: {
      badge: "BLOCK KEPT {{value}}",
      label: "Frost Troll",
    },
  },
  lastingPowers: {
    INK_ON_ALLY_ACTION: {
      badge: "COMPANION {{value}}",
      label: "Road Companion",
      text: "Whenever an ally acts, gain {{value}} Ink (twice per turn at most). No ally: {{value}} Ink every other turn",
    },
    BLOCK_ON_ALLY_ACTION: {
      badge: "ALLY: BLOCK +{{value}}",
      label: "Road Companion",
      text: "An ally that acts gains {{value}} Block",
    },
    BLOCK_ON_INK_OVERFLOW: {
      badge: "BLOTTER {{value}}",
      label: "Blotter",
      text: "Each Ink gained above your maximum grants {{value}} Block",
    },
    POISON_ON_EXHAUST: {
      badge: "ASHES {{value}}",
      label: "Venomous Ashes",
      text: "Each exhausted card applies {{value}} Poison to all enemies",
    },
    DAMAGE_ON_INK_OVERFLOW: {
      badge: "OVERFLOW {{value}}",
      label: "Overflow",
      text: "Each Ink gained above your maximum deals {{value}} damage to all enemies",
    },
    DAMAGE_ON_UPGRADE: {
      badge: "SCRIPTORIUM {{value}}",
      label: "The Scriptorium",
      text: "Each card upgraded in combat deals {{value}} damage to all enemies",
    },
    BLEED_ON_REFRAIN: {
      badge: "DRUM {{value}}/TURN",
      label: "Blood Drum",
      text_one:
        "Once per turn, closing the Refrain triggers the Bleed of all enemies",
      text_other:
        "{{value}} times per turn, closing the Refrain triggers the Bleed of all enemies",
    },
    BLEED_BEFORE_REFRAIN: {
      badge: "DRUM: BLEED +{{value}}",
      label: "Blood Drum",
      text: "Closing the Refrain first applies {{value}} Bleed to all enemies",
    },
    CYCLE_EACH_TURN: {
      badge: "PILE: +{{value}} CARD",
      label: "Tottering Pile",
      text_one:
        "At the start of your turn, draw 1 card, then discard 1 at random",
      text_other:
        "At the start of your turn, draw {{value}} cards, then discard {{value}} at random",
    },
    DAMAGE_ON_RANDOM_DISCARD: {
      badge: "PILE {{value}}",
      label: "Tottering Pile",
      text: "Each card discarded at random deals {{value}} damage to a random enemy",
    },
    DAMAGE_ON_HEAL: {
      badge: "HERBARIUM {{value}}",
      label: "Herbarium",
      text: "When a card heals you, it deals as much damage to all enemies, even at full HP (max {{value}} per turn)",
    },
    COSTLY_CARD_REWARD: {
      badge: "LECTERN {{value}}",
      label: "The Lectern",
      text: "Once per turn, playing a card that costs 2 or more (printed cost) draws {{value}} cards and gives back 1 Energy",
    },
    HERO_BLOCK_ON_ALLY_ACTION: {
      badge: "TABLE {{value}}",
      label: "The Storyteller’s Table",
      text: "When an ally acts, gain {{value}} Block. No ally: {{value}} Block each turn. Once per fight, an ally about to die stays at 1 HP",
    },
    SHORT_REFRAIN: {
      badge: "CHOIR {{value}}/TURN",
      label: "Choir",
      text_one: "Once per turn, the Refrain closes on its 2nd beat",
      text_other:
        "{{value}} times per turn, the Refrain closes on its 2nd beat",
    },
    INK_ON_REFRAIN: {
      badge: "REFRAIN: INK +{{value}}",
      label: "Choir",
      text: "The first Refrain closed each turn gives {{value}} Ink",
    },
    KEEP_BLOCK: {
      badge: "KEEP {{value}}",
      label: "Labyrinth",
      text: "At the start of your turn, keep up to {{value}} Block instead of losing it all",
    },
    DAMAGE_ON_EXHAUST: {
      badge: "ECLIPSE {{value}}",
      label: "Eclipse Vow",
      text: "Each exhausted card deals {{value}} damage to all enemies",
    },
    BLOCK_EACH_TURN: {
      badge: "BLOCK +{{value}}/TURN",
      label: "Ancient Grove",
      text: "At the start of each turn, gain {{value}} Block",
    },
    THORNS_EACH_TURN: {
      badge: "THORNS +{{value}}/TURN",
      label: "Ancient Grove",
      text: "At the start of each turn, gain {{value}} Thorns",
    },
    DRAW_ON_CLOG_DRAWN: {
      badge: "OMEN {{value}}",
      label: "Starborn Omen",
      text_one: "When you draw a Status or a Curse, draw {{value}} more card",
      text_other:
        "When you draw a Status or a Curse, draw {{value}} more cards",
    },
    THIRD_CARD_REWARD: {
      badge: "3RD CARD +{{value}}",
      label: "Storytellers' Legacy",
      text_one:
        "On the 3rd card you play each turn, draw {{value}} card and gain {{value}} Ink",
      text_other:
        "On the 3rd card you play each turn, draw {{value}} cards and gain {{value}} Ink",
    },
    QUIET_TURN_REWARD: {
      badge: "STUDY +{{value}} HP",
      label: "Silent Study",
      text: "At the start of your turn, if you played 3 cards or fewer last turn, draw 1 card and heal {{value}} HP",
    },
    FROST_EACH_TURN: {
      badge: "FROST {{value}}",
      label: "Frost Witch",
      text: "At the start of each turn, apply 1 Weak to all enemies, then gain {{value}} Thorns per Weak enemy",
    },
    ARCHIVE_REWARD: {
      badge: "ARCHIVE +{{value}}",
      label: "Cosmic Archive",
      text: "Once per turn, archiving a card grants {{value}} Block and 1 Focus",
    },
    STRENGTH_ON_EXHAUST: {
      badge: "SAGA {{value}}/TURN",
      label: "Saga Keeper",
      text_one: "Once per turn, exhausting a card grants 1 Strength",
      text_other:
        "Up to {{value}} times per turn, exhausting a card grants 1 Strength",
    },
    DAMAGE_EACH_TURN: {
      badge: "EPIC {{value}}",
      label: "Epic Saga",
      text: "At the end of your turn, deal {{value}} damage to all enemies",
    },
    BLOOD_EACH_TURN: {
      badge: "STRENGTH +{{value}}/TURN",
      label: "Blood Codex",
      text: "At the start of each turn, gain {{value}} Strength and 1 Ink",
    },
    THORNS_ON_EXHAUST: {
      badge: "GREEN MAN {{value}}",
      label: "Green Man Verse",
      text: "Up to 3 times per turn, exhausting a card grants {{value}} Thorns and heals 1 HP",
    },
    STRENGTH_ON_CLOG: {
      badge: "ANANSI {{value}}",
      label: "Anansi Codex",
      text: "Once per turn, drawing or receiving a Status or a Curse grants {{value}} Strength and 1 Ink",
    },
  },
  playerStats: {
    block: "Block",
    strength: "Strength",
    focus: "Focus",
    blockTooltip:
      "Absorbs incoming damage this turn. Resets at the start of your turn.",
    strengthTooltip: "Increases all damage dealt by {{value}}.",
    focusTooltip: "Increases block gained by {{value}}.",
    inkRageBadge: "RAGE {{value}}",
    inkRageLabel: "Rage of Ages",
    inkRageTooltip:
      "Once per turn, when you spend Ink, gain {{value}} Strength for this fight.",
    attackBonusBadge: "ATK +{{value}}",
    doubledDamageBadge: "DAMAGE ×2",
    doubledDamageLabel: "Doubled damage",
    doubledDamageTooltip:
      "Your next card that deals damage deals double. Other cards do not use this bonus up.",
    attackBonusTooltip: "Your Attack cards deal {{value}} additional damage.",
    extraCardCost: "Cards +{{value}} cost",
    drawPenalty: "Draw -{{value}}",
    nextDrawDiscard: "Next draw to discard",
    inkPowerLocked: "Ink power locked",
    inkPowersLocked: "Ink powers locked",
    inkPowersLockedBadge: "INK LOCKED",
    inkPowersLockedDetail:
      "This turn, you can neither use your Ink powers nor Rewrite. You can still play your cards with Ink.",
  },
  cardPicker: {
    cancel: "Cancel",
    noCards: "No cards available.",
  },
  preBoss: {
    label: "Antechamber",
    title: "The Antechamber",
    flavorText:
      "The torches flicker without reason. The room beyond presses heavy on the air — patient, dense, waiting.",
    subtitle: "One path. Choose it carefully.",
    hp: "HP: {{current}}/{{max}}",
    healTitle: "Rest Site",
    healDesc:
      "The water flowing over these stones smells of ink. Something written into these walls can still close your wounds.",
    upgradeTitle: "Forge",
    upgradeDesc:
      "A workbench covered in illuminator's tools. Upgrade a card before the boss.",
    upgradeHint: "Choose a card to compare its two upgrades",
    upgradeNone: "No card left to upgrade",
    healFull: "Already at full HP: move on with no gain",
    upgradeAction: "Refine",
    huntTitle: "The Guardian's Challenge",
    huntDesc:
      "An adversary stands watch at the threshold. Defeat them to recover a fragment of a lost relic.",
    huntOdds:
      "Half the time, this guardian is unusually strong. It then holds a relic; otherwise, a rare card.",
    healSignal: "+{{amount}} HP ({{after}}/{{max}})",
    upgradeSignal: "Upgrade 1 card",
    huntSignal: "Face the guardian",
    huntSignalWithResources: "Face the guardian (+{{resources}})",
  },
  special: {
    bazaar: {
      label: "Relic Bazaar",
      title: "The Soul Merchant",
      description:
        "A strange merchant offers to trade your treasures. Offers refresh after each exchange.",
      offers: "Merchant’s offers",
      empty: "The merchant has nothing left to offer.",
      against: "for",
      owned: "Your relics",
      exchange: "Trade",
    },
    choiceUnavailable: "This choice is not possible right now",
    choiceNoCards:
      "You have not unlocked enough cards of this kind for this character yet",
    choiceNoRelics: "No relic left to offer",
    healTitle: "Rest Site",
    healDesc:
      "Between two rows of grimoires, a stone basin rests flush with the floor. The water flowing from it smells of ink and old parchment. They say the words of destroyed books dissolved within — and that to drink is to let something written mend you from the inside.",
    currentHp: "Current: {{current}}/{{max}}",
    healAction: "Heal",
    healChoiceHint:
      "Choose between healing for free or purging a card through a costly blood sacrifice.",
    healPurgeAction: "Remove a card",
    upgradeTitle: "Forge",
    upgradeHint: "Choose a card to compare its two upgrades",
    upgradeAction: "Upgrade",
    eventLabel: "Event",
    scribeMeeting: "Meeting {{number}} of {{total}}",
    relicLabel: "Revealed Relic",
    eventStats: "HP: {{current}}/{{max}} - Gold: {{gold}}",
    choiceSignals: {
      bossWeakened: "Final boss weakened (−{{percent}}% HP)",
      bossStrengthened: "Final boss strengthened (+{{percent}}% HP)",
      goldCost: "-{{amount}} gold",
      goldCostFrom: "From {{amount}} gold",
      hpCost: "-{{amount}} HP ({{left}} left)",
      hpCostOnly: "-{{amount}} HP",
      hpCostCapped: "-{{amount}} HP instead of {{full}} (you keep 1 HP)",
      maxHpCost: "-{{amount}} max HP",
      maxHpGain: "+{{amount}} max HP",
      ally: "New ally",
      hpGain: "+{{amount}} HP",
      goldGain: "+{{amount}} gold",
      removeCard: "Remove a card",
      chooseCard_one: "1 card offered",
      chooseCard_other: "Choose 1 of {{count}} cards",
      costLabel: "Cost:",
      gainLabel: "Gain:",
      chooseRelic: "Choose a relic",
      relic: "Gain a relic",
    },
    purgePickerTitle: "Choose a card to remove",
    purgePickerSubtitle:
      "This card will be permanently removed from your deck.",
    eventContinue: "Continue",
    eventPurgeAction: "Choose a card to remove",
    eventRewardPickerTitle: "Choose 1 card",
    eventRewardPickerSubtitle:
      "The scriptorium offers cards aligned with your chosen archetype.",
    relicPickerTitle: "Choose a relic",
    relicPickerSubtitle: "The vault sells only one.",
    relicPickerEmpty: "No relics available.",
  },
  startMerchant: {
    kicker: "Pre-Expedition",
    title: "Origin Merchant",
    subtitle: "Trade Library resources for expedition bonuses.",
    noResources: "No available resources",
    cost: "Cost",
    bought: "Bought",
    trade: "Trade",
    insufficient: "Insufficient resources",
    bonusGoldName: "Scout's Purse",
    bonusGoldDescription: "+{{amount}} gold for this expedition",
    bonusMaxHpName: "Leather Blessing",
    bonusMaxHpDescription: "+{{amount}} max HP for this expedition",
    continue: "Continue adventure",
    offerType: {
      CARD: "Card",
      RELIC: "Relic",
      USABLE_ITEM: "Usable item",
      ALLY: "Ally",
      BONUS_GOLD: "Gold bonus",
      BONUS_MAX_HP: "Max HP bonus",
      default: "Offer",
    },
  },
  // Backward-compatible alias for legacy typo used in some UI paths.
  startMarchant: {
    bonusGoldName: "Scout's Purse",
    bonusGoldDescription: "+{{amount}} gold for this expedition",
    bonusMaxHpName: "Leather Blessing",
    bonusMaxHpDescription: "+{{amount}} max HP for this expedition",
  },
  shop: {
    kicker: "Buy or remove a card",
    title: "Merchant",
    stall: "Goods on the counter",
    hint: "Choose carefully: spent gold does not return.",
    relicHint: "Only one relic sold per visit.",
    merchantLines: {
      welcome:
        "Come closer. Every object here once belonged to a story that never returned.",
      purchase: "An interesting choice. Let us see if it keeps you alive.",
      reroll:
        "Nothing is lost here. I merely change what you are allowed to see.",
      leave: "Keep your gold, then. The next chapters will be less patient.",
    },
    gold: "Gold",
    itemName: {
      heal: "Heal",
      maxHp: "Max HP",
      purge: "Remove a card",
      bloodPurge: "Remove for HP",
      ally: "Ally",
      relic: "Relic",
      item: "Item",
    },
    itemDescription: {
      heal: "Restore {{amount}} HP",
      maxHp: "+{{amount}} Max HP",
      purge:
        "Remove 1 card from your deck. Each removal you buy makes the next ones dearer.",
      bloodPurge:
        "Remove 1 card from your deck by sacrificing {{amount}} HP. Each removal you buy makes the next ones dearer.",
    },
    lockedAlly: {
      title: "Closed slot",
      description:
        "The story “{{story}}” ({{realm}}) lets you recruit a companion for your fights.",
      where: "In the Library",
    },
    energyCost: "{{cost}} energy",
    sold: "SOLD",
    soldOut: "SOLD OUT",
    inventoryFull: "Inventory full",
    unavailable: {
      invalid: "Offer unavailable",
      relicLimit: "Only one relic per visit",
      gold: "Not enough gold",
      hp: "Not enough HP for this sacrifice",
      deck: "You must keep at least one card",
      inventory: "Inventory full",
      allies: "No ally slot available",
      owned: "Already owned",
      fullHealth: "You are already at full health",
    },
    priceGold: "{{price}} gold",
    priceHp: "{{price}} HP",
    purgesLeft: "Removals left: {{count}}",
    reroll: "Renew the offers ({{price}} gold)",
    rerollFree: "Renew the offers (free)",
    autoRestock: "Haggler's Satchel: auto-restock {{count}} charge left.",
    leave: "Leave the merchant",
    purgePickerTitle: "Choose a card to remove",
    purgePickerSubtitle:
      "This card will be permanently removed from your deck.",
    purgePickerPrice:
      "This card will be permanently removed from your deck. Price: {{price}}, paid when you pick the card.",
  },
  rules: {
    quickGuide: "Quick guide",
    back: "Back",
    close: "Close",
    gameTitle: "Panlibrarium",
    pageTitle: "Game Rules",
    sections: {
      overview: {
        title: "Overview",
        emoji: "📚",
        text: "Panlibrarium is a roguelike deck-builder: you progress room by room, strengthen your deck, then face the boss of the realm. Every decision matters: chosen cards, relics, resource management, and combat order. Your goal is to survive all 3 floors and defeat the bosses.",
      },
      runStructure: {
        title: "Run structure",
        emoji: "🧭",
        bullets: [
          "An expedition spans 3 floors.",
          "Each floor has 8 rooms, climbed from bottom to top.",
          "Difficulty ramps up progressively until the boss fight.",
          "After a boss, you move to the next realm with new enemies and themes.",
        ],
      },
      combat: {
        title: "Combat",
        emoji: "⚔️",
        intro:
          "Combat is built around energy, hand, draw pile, and discard pile. You play your cards during your turn, then enemies act.",
        turnTitle: "Turn flow",
        steps: [
          "Start of turn: energy restored (3), relic effects applied.",
          "Player turn: play cards from hand (energy cost).",
          "End of turn: hand is discarded, then enemy phase.",
          "Enemy phase: attacks happen by speed order.",
        ],
      },
      cardTypes: {
        title: "Card types",
        emoji: "🃏",
        attack: "Attack",
        attackDesc: "deals damage.",
        skill: "Skill",
        skillDesc: "defense, draw, resource gains, utility.",
        power: "Power",
        powerDesc: "persistent effects, often very strong.",
        upgradesPrefix: "Cards can be",
        upgradesKey: "upgraded",
        upgradesSuffix: "to increase effects or reduce cost.",
      },
      ink: {
        title: "Ink",
        emoji: "🖋️",
        bullets: [
          "Ink is the secondary combat resource. The Scribe's reserve is 5, the other heroes' is 3.",
          "Some relics and a Library story enlarge this reserve.",
          "Marking a card with ink (variable cost) amplifies its effect.",
          "Each ink power can be used once per turn.",
          "Each hero has their own ink powers. The Scribe's are below.",
          "Once per fight, “Rewrite” changes one word of an enemy's announced attack: its number, its verb or its target.",
        ],
        tableHeaders: {
          power: "Use",
          cost: "Cost",
          effect: "Effect",
        },
        rows: [
          {
            power: "Calligraphy",
            cost: "2 ink",
            effect: "Upgrade 2 random cards in hand (this combat).",
          },
          {
            power: "Black Ink",
            cost: "4 ink",
            effect: "Deal twice the ink you had before paying to all enemies.",
          },
          {
            power: "Seal",
            cost: "4 ink",
            effect:
              "Gain 6 block, plus 2 per upgraded card in hand (maximum +6).",
          },
          {
            power: "Rewrite the number",
            cost: "3 ink",
            effect: "The attack loses half its strength.",
          },
          {
            power: "Rewrite the verb",
            cost: "3 ink",
            effect:
              "The enemy strikes while Weak and becomes Vulnerable this turn and the next.",
          },
          {
            power: "Rewrite the target",
            cost: "4 ink",
            effect: "The enemy strikes another enemy. Not possible on a boss.",
          },
        ],
      },
      rooms: {
        title: "Rooms",
        emoji: "🚪",
        tableHeaders: {
          room: "Room",
          content: "Content",
          reward: "Reward",
        },
        rows: [
          {
            room: "Combat",
            content: "1 to 4 enemies",
            reward: "Gold + 3 card choices",
          },
          {
            room: "Elite",
            content: "1 elite enemy, halfway through the floor",
            reward: "Bonus gold + relic",
          },
          {
            room: "Merchant",
            content: "Cards, relics (one per visit), items, heal, card removal",
            reward: "-",
          },
          {
            room: "Special",
            content: "Heal 30% of max HP, card upgrade, event, or relic bazaar",
            reward: "-",
          },
          {
            room: "Pre-boss",
            content: "Your choice: heal, upgrade a card, or fight a guardian",
            reward: "A relic or a rare card if you beat the guardian",
          },
          {
            room: "Boss",
            content: "Boss of the realm",
            reward: "1 rare card, 1 relic out of 3 and realm resources",
          },
        ],
      },
      buffs: {
        title: "Positive and negative effects",
        emoji: "📊",
        tableHeaders: {
          effect: "Effect",
          impact: "Impact",
        },
        rows: [
          {
            effect: "Block",
            impact:
              "Absorbs damage before HP. It is lost at the start of its owner's next turn, unless an effect says otherwise.",
          },
          {
            effect: "Strength",
            impact: "Adds 1 damage per point to every attack.",
          },
          {
            effect: "Focus",
            impact: "Adds 1 block per point whenever a card gives block.",
          },
          {
            effect: "Vulnerable",
            impact:
              "The target takes 50% more damage, whether the card applies 1 or 4. The number shown on it counts the turns left.",
          },
          {
            effect: "Weak",
            impact:
              "The target deals 25% less damage with its attacks, whether the card applies 1 or 4. The number shown on it counts the turns left.",
          },
          {
            effect: "Poison",
            impact:
              "At the end of the turn, 1 damage per stack through block, then loses 1 stack.",
          },
          {
            effect: "Bleed",
            impact:
              "At the end of the turn, 1 damage per stack through block. Never decreases, but stops when its duration ends.",
          },
          {
            effect: "Thorns",
            impact: "Deals damage back to every attacker.",
          },
        ],
      },
      tips: {
        title: "Starter tips",
        emoji: "💡",
        bullets: [
          "Keep your deck compact early: fewer cards, more consistency.",
          "Prioritize defense cards before the first boss.",
          "Spend ink when impact is decisive, not automatically.",
          "The merchant is ideal to remove weak cards and stabilize your plan.",
        ],
      },
    },
  },
  events: {
    scriptorium_catalog: {
      title: "The Scriptorium Catalog",
      flavorText:
        "A rotating lectern displays three indexes bound together by threads of ink. Each one opens a different shelf of the Scriptorium, as if the cards were already waiting for your decision.",
      description:
        "Choose a discipline. The Scriptorium will then offer three cards aligned with that angle.",
      choices: [
        {
          label: "Open the defensive treatises",
          description: "Choose 1 Block-focused card.",
          outcomeText:
            "The shelves slide open with the sound of well-oiled chains. Wards, seals, and paper bastions present themselves to you.",
        },
        {
          label: "Consult the restoration manuscripts",
          description: "Choose 1 Heal-focused card.",
          outcomeText:
            "The smell of balm, dry herbs, and pale ink rises from the shelves. The books that mend flesh have been drawn out for you.",
        },
        {
          label: "Follow the bright ink margins",
          description: "Choose 1 Ink-focused card.",
          outcomeText:
            "The black filaments begin to glow. The pages selected for you already pulse with liquid power, ready to feed your ink.",
        },
      ],
    },
    scarlet_index: {
      title: "The Scarlet Index",
      flavorText:
        "A consultation table is covered in red filing slips. Some are stained with blood, others darkened to the edges. All of them point toward harsher ways of telling a story.",
      description:
        "Choose an aggressive reading line. The Scarlet Index will then open three matching cards for you.",
      choices: [
        {
          label: "Follow the blood-marked annotations",
          description: "Choose 1 Bleed-focused card.",
          outcomeText:
            "The slips overlap into a precise trail. Pain becomes a method, and the index hands you pages that know how to extend it.",
        },
        {
          label: "Search the burned pages",
          description: "Choose 1 Exhaust-focused card.",
          outcomeText:
            "The charred corners crumble under your fingers. What disappears quickly sometimes leaves the most useful trace, and the Scriptorium seems to agree.",
        },
        {
          label: "Seek the iron-ink reserves",
          description: "Choose 1 Ink-focused card.",
          outcomeText:
            "The ink there feels heavier, almost metallic. The cards drawn from that shelf promise short bursts of dense power.",
        },
      ],
    },
    war_ledger: {
      title: "The War Ledger",
      flavorText:
        "Beneath a glass bell rests a massive ledger filled with annotated campaigns, orderly retreats, and wounds converted into doctrine. When you open it, three strategies strain against the binding.",
      description:
        "Choose a battle plan. The ledger will then offer three cards in that direction.",
      choices: [
        {
          label: "Study the shield lines",
          description: "Choose 1 Block-focused card.",
          outcomeText:
            "The ledger opens to patient, layered formations. The cards that emerge speak of holding ground, guarding space, and walls that refuse to break.",
        },
        {
          label: "Revisit the wars of attrition",
          description: "Choose 1 Bleed-focused card.",
          outcomeText:
            "Cards of slow wounds, repeated pressure, and methodical cuts slide free from the pages. Nothing here is quick; everything here is fatal.",
        },
        {
          label: "Examine the doctrines of sacrifice",
          description: "Choose 1 Exhaust-focused card.",
          outcomeText:
            "Some maneuvers are only useful once. The ledger still ranks them among the most decisive, and entrusts you with three examples.",
        },
      ],
    },
    mysterious_tome: {
      title: "The Sealed Tome",
      flavorText:
        "Behind a broken display case, a tome with black pages watches you. The ink inside moves on its own, searching for a reader for decades.",
      description: "Do you dare open it?",
      choices: [
        {
          label: "Unseal the tome",
          description: "Lose 10 HP, gain 50 gold.",
          outcomeText:
            "Your fingers bleed on the pages. The tome drinks, satisfied. A spill of gold coins slips from between the leaves, payment left by another reader long ago.",
        },
        {
          label: "Close the display case",
          description: "Nothing happens.",
          outcomeText:
            "The tome snaps shut. Through the glass, you see the pages turn, seeking another victim.",
        },
      ],
    },
    ink_fountain: {
      title: "The Ink Fountain",
      flavorText:
        "At the center of the room, a black marble basin overflows with glowing ink. It whispers in a language you have never learned — and yet, you understand every word.",
      description: "What will you do with this ink?",
      choices: [
        {
          label: "Drink from the basin",
          description: "Gain 5 HP and 25 gold.",
          outcomeText:
            "The ink is cold, strangely sweet. It reopens your wounds on one side and seals them on the other. Ancient words glow for an instant in your veins.",
        },
        {
          label: "Fill your pockets",
          description: "Gain 75 gold.",
          outcomeText:
            "The ink solidifies in the air into perfectly round gold coins. A fair trade with the Library — it always takes back what it gives.",
        },
      ],
    },
    wandering_scribe: {
      title: "The Wandering Scribe",
      flavorText:
        "A hunched old man wanders the stacks, his quill scratching the air. He does not seem to see you until he turns abruptly and says, 'I can rewrite you, for a price.'",
      description: "His services have a cost. His care, too.",
      choices: [
        {
          label: "Pay for his services (30 gold)",
          description: "Lose 30 gold, gain 8 max HP.",
          outcomeText:
            "He traces runes in your palm. They burn, then vanish. You feel sturdier somehow — harder to erase.",
        },
        {
          label: "Accept his basic care",
          description: "Gain 10 HP.",
          outcomeText:
            "He dabs your wounds with strange ink and leaves without a word, his quill resuming its perpetual motion.",
        },
      ],
    },
    ancient_sarcophagus: {
      title: "The Sarcophagus of Words",
      flavorText:
        "The sarcophagus stands upright, its inscriptions glowing with otherworldly light. The lid trembles slightly, as though something inside seeks to escape — or to draw you in.",
      description: "The essence within can fortify you... at what cost?",
      choices: [
        {
          label: "Absorb the essence",
          description: "Gain 8 max HP.",
          outcomeText:
            "Ancient energy envelops you. Something old settles within you — benevolent, for now.",
        },
        {
          label: "Take the risk",
          description: "Gain 18 max HP, lose 15 HP.",
          outcomeText:
            "The essence passes through you like an electric current. It takes more than it gives immediately — but the scars turn violet, a sign of deep transformation.",
        },
        {
          label: "Leave it sealed",
          description: "Nothing happens.",
          outcomeText:
            "You back away. Behind you, the lid stops trembling. Perhaps it was not so urgent after all.",
        },
      ],
    },
    whispering_idol: {
      title: "The Whispering Idol",
      flavorText:
        "The idol is barely larger than your hand, carved from ash-colored marble. When it speaks, the whole room stops breathing. 'You want gold,' it says. 'Everyone wants gold. But I want something from you.'",
      description: "A pact of cursed wealth is offered.",
      choices: [
        {
          label: "Accept the pact",
          description: "Gain 90 gold. Add Hexed Parchment to your deck.",
          outcomeText:
            "The gold falls from nowhere. The pact is sealed with black ink that tattoos your wrist for a fraction of a second before vanishing. The Hexed Parchment slips into your pocket untouched.",
        },
        {
          label: "Push your luck",
          description: "Gain 140 gold. Add 2 Haunting Regrets to your deck.",
          outcomeText:
            "The idol laughs — or something like it. It gives you more than you asked. It takes more than you expected.",
        },
        {
          label: "Refuse",
          description: "You leave with nothing.",
          outcomeText:
            "The idol falls silent. You feel its gaze on your back until you leave the room — and even after.",
        },
      ],
    },
    ruthless_scrivener: {
      title: "The Ruthless Scrivener",
      flavorText:
        "Seated at his desk, he revises a manuscript with surgical precision, crossing out entire passages without hesitation. When you enter, he raises pale eyes like paper: 'Your deck is too verbose. I can fix that.'",
      description:
        "Purging costs blood. But a leaner deck can be worth the price.",
      choices: [
        {
          label: "Pay in blood",
          description: "Lose 10 HP. Permanently remove 1 card from your deck.",
          outcomeText:
            "He operates with his quill like a scalpel. A sharp pain, then the strange relief of knowing an unnecessary voice has been silenced.",
        },
        {
          label: "Walk away",
          description: "Nothing happens.",
          outcomeText:
            "He shrugs and returns to his manuscript. 'Come back when you are ready to be edited.' He does not watch you leave.",
        },
      ],
    },
    loyal_scribe: {
      title: "Lost Apprentice Scribe",
      flavorText:
        "A young apprentice has been lost in the Library's corridors since the Censorship. His hands are stained with ink to the elbows, and he carries under his arm a stack of grimoires he is trying to save.",
      description:
        "He seeks a protector. His knowledge of ancient texts could prove invaluable.",
      choices: [
        {
          label: "Take him in",
          description: "The Apprentice Scribe joins your party.",
          outcomeText:
            "He follows you with a mix of relief and fear. His knowledge will be useful — provided he survives long enough to demonstrate it.",
        },
        {
          label: "Refuse",
          description: "You continue alone.",
          outcomeText:
            "He watches you walk away without a word. You hope he will find another traveler before the Library's shadows catch up to him.",
        },
      ],
    },
    wandering_knight: {
      title: "Knight of Words",
      flavorText:
        "He stands in the shadows, his armor covered in hand-carved runes. His library burned — or worse, was censored. He seeks a new oath to swear, a cause worth defending.",
      description:
        "His ward magic can protect you. His oath would bind you to each other.",
      choices: [
        {
          label: "Accept his oath",
          description: "The Knight of Words joins your party.",
          outcomeText:
            "He kneels, placing his hand on one of your grimoires as an oath. Something warm passes through your veins — his loyalty, printed in the ink of his armor.",
        },
        {
          label: "Decline",
          description: "You continue on your way.",
          outcomeText:
            "He nods, without bitterness. 'I will find another cause worthy of me.' You hope that is true.",
        },
      ],
    },
    ink_familiar_encounter: {
      title: "Ink Familiar",
      flavorText:
        "Something watches you from the shadow between two shelves — a silhouette barely larger than a cat, made entirely of living ink that pulses softly. Its eyes, two points of bright ink, do not leave you.",
      description:
        "It seeks a master. The ink that composes it responds to your presence.",
      choices: [
        {
          label: "Tame it",
          description: "The Ink Familiar joins your party.",
          outcomeText:
            "It approaches slowly, sniffs your hand, then coils around your forearm like a living tattoo. It belongs to you — and in some way, you belong to it.",
        },
        {
          label: "Ignore it",
          description: "You continue on your way.",
          outcomeText:
            "It watches you until you disappear around a corner. The ink shimmers. Then silence.",
        },
      ],
    },
    mirror_of_bronze: {
      title: "The Mirror of Bronze",
      flavorText:
        "The polished bronze mirror stands between two marble columns. It does not reflect your face, but that of someone you could have been. The silhouette smiles and reaches out from the other side of the cold metal.",
      description:
        "How do you answer the thing watching you from the other side?",
      choices: [
        {
          label: "Reach back",
          description: "Gain 12 max HP. Lose 15 HP.",
          outcomeText:
            "Your fingers pass through the cold metal. The silhouette takes something from you — raw vitality — and in exchange, carves new lines onto your body. You emerge with more capacity and fewer certainties.",
        },
        {
          label: "Shatter the mirror",
          description: "Gain 90 gold. Add Haunting Regret to your deck.",
          outcomeText:
            "The bronze shatters. The shards bleed for a few moments before solidifying into gold coins. The silhouette vanishes with a laugh that strangely resembles recognition. The regrets remain.",
        },
        {
          label: "Watch without acting",
          description: "Nothing happens.",
          outcomeText:
            "You observe until the silhouette tires of you and turns away. Some truths are not worth the price of their acquisition.",
        },
      ],
    },
    turning_house: {
      title: "The Turning House",
      flavorText:
        "The room slowly rotates on itself — the shelves change position when you are not looking. In the armchair at the center, an old woman knits with bone needles. She does not look up. 'Sit,' she says. 'Turning houses do not wait.'",
      description: "What do you ask of the keeper of this house?",
      choices: [
        {
          label: "Sit and listen",
          description: "Gain 14 max HP.",
          outcomeText:
            "She speaks for what seems like hours — in symbols, in images, in forgotten languages. You do not understand everything. But when you stand, your body is more capable of staying upright.",
        },
        {
          label: "Force your way out",
          description: "Gain 75 gold. Lose 15 HP.",
          outcomeText:
            "The house resists. Shelves move. You stumble, hit corners that should not exist. But you find the exit — with your gold and your bruises.",
        },
        {
          label: "Take something from the shelf",
          description: "Gain 15 HP and 15 gold.",
          outcomeText:
            "The old woman does not react — or pretends not to. The object you take seems to choose you as much as you choose it. Fair enough, for a house that turns.",
        },
      ],
    },
    skald_fire: {
      title: "The Skalds' Fire",
      flavorText:
        "The brazier at the center of the room has burned for centuries, without wood or fuel. The flames are an icy blue. When you reach out your hand, it is not heat that bites — it is a cold that reaches the marrow.",
      description: "The skalds' fire demands a sacrifice or a song.",
      choices: [
        {
          label: "Plunge your hands into the fire",
          description: "Gain 24 max HP. Lose 20 HP.",
          outcomeText:
            "The cold tears a cry from you. But your hands emerge marked with glowing runes that fade within seconds. What the fire took, it returned a hundredfold in another form.",
        },
        {
          label: "Recite a verse",
          description: "Gain 50 gold.",
          outcomeText:
            "The blue flames flicker. They recognize the words, or perhaps they love them. Gold falls from the air like a reward for a poem recited in the right language at the right moment.",
        },
        {
          label: "Leave without a word",
          description: "Nothing happens.",
          outcomeText:
            "The fire remains indifferent. Some braziers wait to be honored. You turn your back and leave, intact.",
        },
      ],
    },
    blank_page: {
      title: "The Blank Page",
      flavorText:
        "In the middle of an empty corridor, a blank page is pinned at eye level. Not a word. Not an illustration. Yet you have the feeling it has been waiting for you since the beginning of your journey — perhaps before.",
      description: "The page is blank. What do you make of that emptiness?",
      choices: [
        {
          label: "Write your strength",
          description: "Gain 8 max HP.",
          outcomeText:
            "You grasp a quill that was not there a moment ago. The words emerge on their own. The page absorbs them. When you look up, you feel sturdier — as though you just rewrote yourself a little better.",
        },
        {
          label: "Erase your weakness",
          description: "Lose 10 HP. Remove 1 card from your deck.",
          outcomeText:
            "The page tears with an almost human sound. The pieces combust in the air. Something in your deck lightens — a voice that spoke too loudly, reduced to silence.",
        },
        {
          label: "Turn your heels",
          description: "Nothing happens.",
          outcomeText:
            "You leave. Behind you, you hear something being written on the page. You do not look back.",
        },
      ],
    },
    sealed_reliquary: {
      title: "The Sealed Reliquary",
      flavorText:
        "A dust-covered reliquary rests on a pedestal at the center of the room. It pulses with luminous ink, as if waiting to be claimed for a long time.",
      description:
        "One relic among those this reliquary holds is meant for you.",
      choices: [
        {
          label: "Claim the relic",
          description: "Gain 1 relic.",
          outcomeText:
            "Your fingers close around the object. The reliquary empties, at peace. What it guarded was for you — or at least, that is what it wants you to believe.",
        },
        {
          label: "Leave the relic",
          description: "Take nothing. Move on.",
          outcomeText:
            "You turn your back on the reliquary. It watches you leave in silence. Perhaps it will call to you again, further on.",
        },
      ],
    },
    // ── GREEK ──────────────────────────────────────────────────────────────
    oracle_of_delphi: {
      title: "The Pythia of Delphi",
      flavorText:
        "The Pythia sits on her golden tripod above a crevasse exhaling ink vapors. Her eyes are rolled back, her lips forming words in a language of smoke. She does not look at you — she looks through time.",
      description: "She sees what awaits you. Do you want to know?",
      choices: [
        {
          label: "Listen to the prophecy",
          description: "Gain 12 max HP.",
          outcomeText:
            "Her words print themselves into you like indelible ink. You do not understand everything — but something in you has prepared for what comes. Your body remembers, even if your mind forgets.",
        },
        {
          label: "Offer tribute (30 gold)",
          description: "Lose 30 gold, gain 18 max HP.",
          outcomeText:
            "She accepts the offering without looking at it. In exchange, she places a cold finger on your sternum, and an extra reserve of life etches itself into you like a revision in the margin of a finished manuscript.",
        },
      ],
    },
    thread_of_ariadne: {
      title: "Ariadne's Thread",
      flavorText:
        "A silver thread stretches through the corridor's darkness, running between shelves like a vein through a body of stone. At one end, a woman whose features change every time you look at her holds the spool. 'This thread will lead you to what you need. How much do you want to take?'",
      description:
        "The thread can guide you. But the more you take, the more you bind yourself.",
      choices: [
        {
          label: "Take a little thread",
          description: "Gain 8 max HP.",
          outcomeText:
            "The thread guides you along a path you would not have found alone. It leads you to a chamber flooded with light, then vanishes. You found what needed finding.",
        },
        {
          label: "Unroll the entire spool",
          description: "Gain 24 max HP. Lose 15 HP.",
          outcomeText:
            "The thread pulls taut — too much. It passes through you, rewrites a few chapters, tears out others. What you gain in endurance, you pay in flesh. The labyrinth always takes its toll.",
        },
        {
          label: "Leave the thread",
          description: "Nothing happens.",
          outcomeText:
            "The woman puts away her spool without a word. Labyrinths have exits even without a guide. You will simply need to search longer.",
        },
      ],
    },
    // ── RUSSIAN ────────────────────────────────────────────────────────────
    firebird_feather: {
      title: "Zhar-Ptitsa's Feather",
      flavorText:
        "A golden-fire feather rests on a shelf, burning without consuming the wood, bathing the surrounding grimoires in orange light. It seems to have no owner — or rather, it waits to have one.",
      description:
        "The Firebird's feather brings luck to those who know how to grasp it.",
      choices: [
        {
          label: "Take the feather",
          description: "Gain 25 HP and 25 gold.",
          outcomeText:
            "The feather burns cold in your hand — a contradiction that becomes truth. Its warmth passes through you, healing what was wounded, shaping what had no form. Gold falls from your pockets as a side effect, as if fortune follows light.",
        },
        {
          label: "Contemplate it before taking it",
          description: "Gain 14 max HP.",
          outcomeText:
            "You study its light until it imprints behind your eyelids. When you finally take it, something deeper has already changed in you — not the flesh, but the text that defines you.",
        },
        {
          label: "Leave it for another",
          description: "Nothing happens.",
          outcomeText:
            "The feather continues to burn, indifferent. Perhaps the next person to pass here was the one who truly needed it. Perhaps it was you.",
        },
      ],
    },
    kostchei_needle: {
      title: "Kostchei's Needle",
      flavorText:
        "A bone box stands open on a pedestal. Inside: an egg. Inside the egg: a duck. Inside the duck: a hare. Inside the hare: a needle whose tip glows absolute black. A sourceless voice: 'My soul is immortal. I can lend a fragment of it.'",
      description:
        "Kostchei the Immortal offers a fragment of eternity. His bargains always have a hidden price.",
      choices: [
        {
          label: "Accept the fragment of immortality",
          description: "Gain 30 max HP. Lose 25 HP.",
          outcomeText:
            "The needle pricks you. The pain is brief, intense — then comes something else, older than pain. Your body learns a new definition of itself. More capacity. Less immediate integrity. Exactly what Kostchei promised.",
        },
        {
          label: "Negotiate the terms",
          description: "Gain 10 max HP and 25 gold.",
          outcomeText:
            "He laughs — the sound of a library burning in reverse. But he accepts. A smaller fragment, a smaller price. Something valuable falls from the bone box as if by inadvertence.",
        },
        {
          label: "Refuse the partial immortality",
          description: "Nothing happens.",
          outcomeText:
            "The needle packs itself back into the hare into the duck into the egg into the box. 'You will return,' says the voice. 'Everyone returns.'",
        },
      ],
    },
    // ── VIKING ─────────────────────────────────────────────────────────────
    huginn_bargain: {
      title: "Huginn's Gaze",
      flavorText:
        "A raven of unsettling intelligence perches on a shelf at eye level. Its irises are entirely white — Odin's eyes, stripped of their pupil to see further. It tilts its head. 'The Allfather watches you. He has questions about you. Let him see.'",
      description:
        "Odin wants to see through you. This sight always carries a price.",
      choices: [
        {
          label: "Offer an eye",
          description: "Gain 27 max HP. Lose 20 HP.",
          outcomeText:
            "The raven approaches. What follows is not pain — it is a rewrite. Odin sees you from the inside, and what he sees satisfies him enough to leave something in exchange. You leave with less integrity and much more depth.",
        },
        {
          label: "Offer gold instead",
          description: "Lose 30 gold, gain 12 max HP.",
          outcomeText:
            "The raven blinks its white eyes. Odin accepts the gold — gods always need gold, even those who claim otherwise. A satisfying exchange for both parties.",
        },
        {
          label: "Refuse to be seen",
          description: "Nothing happens.",
          outcomeText:
            "The raven lifts its wings in what resembles a shrug. 'He has already seen you anyway,' it says. 'He just wanted to be polite.'",
        },
      ],
    },
    valkyrie_verdict: {
      title: "The Valkyrie's Verdict",
      flavorText:
        "A warrior in ink-stained armor watches you from atop a shelf, writing something in a large book. She looks up. 'I am evaluating you,' she says simply. 'Show me what you are worth.'",
      description: "She chooses who deserves to continue. Show her your worth.",
      choices: [
        {
          label: "Defend your worth in words",
          description: "Gain 10 max HP.",
          outcomeText:
            "You speak. She listens with absolute attention. When you finish, she notes something and closes her book. 'Sufficient,' she says. 'For now.' Coming from her, that is a compliment.",
        },
        {
          label: "Show your wounds",
          description: "Gain 25 HP.",
          outcomeText:
            "She inspects each scar with the rigor of an architect reading a blueprint. 'You survived all this. Then you can survive what comes.' She briefly places a hand on your chest. The pain diminishes.",
        },
        {
          label: "Refuse the evaluation",
          description: "Nothing happens.",
          outcomeText:
            "She marks an X in her book and says something final. Perhaps you will be re-evaluated later. Perhaps not.",
        },
      ],
    },
    // ── EGYPTIAN ───────────────────────────────────────────────────────────
    anubis_scales: {
      title: "Anubis's Scales",
      flavorText:
        "Anubis himself stands in the room, his jackal head turned toward you with emotionless curiosity. On a lapis-lazuli scale, a white feather waits. He points to your chest. 'Your heart,' he says. 'Or whatever serves as one in the Library.'",
      description: "Anubis judges all hearts. Is yours light enough?",
      choices: [
        {
          label: "Present your deck to the scales",
          description: "Gain 10 max HP.",
          outcomeText:
            "The scale oscillates, hesitates, then tilts toward the feather. 'Not perfect,' says Anubis. 'But sufficient to continue.' He adds something to your vital reserves before dismissing you with a gesture.",
        },
        {
          label: "Offer a card to the scales",
          description: "Lose 10 HP. Remove 1 card. Gain 27 max HP.",
          outcomeText:
            "The scale settles into perfect balance. Anubis inclines his head with rare satisfaction. What you gave was what was weighing down your heart.",
        },
        {
          label: "Flee the judgment",
          description: "Add 2 Haunting Regrets to your deck.",
          outcomeText:
            "You run. Behind you, Anubis carefully notes your name. Gods of the dead never forget names. The Regrets catch you before you reach the door.",
        },
      ],
    },
    thoth_archives: {
      title: "Thoth's Archives",
      flavorText:
        "Thoth, scribe of the gods, sits at a monumental desk, his ibis beak hovering over a scroll that unrolls without end. He raises one hand without looking up. 'I am busy recording everything. But you may look. Or even take. At your own risk.'",
      description:
        "Thoth's archives contain everything — including things you were not meant to see.",
      choices: [
        {
          label: "Legitimately copy a scroll",
          description: "Gain 10 max HP and 20 gold.",
          outcomeText:
            "Thoth nods without looking up. You copy what is permitted. His knowledge prints itself into you like well-dried ink — permanent, legitimate, yours.",
        },
        {
          label: "Steal the main scroll",
          description: "Gain 60 gold. Add 1 Haunting Regret.",
          outcomeText:
            "Your fingers close around the scroll. Thoth writes something in his great book without looking up. He always notes everything. The scroll transforms into gold in your hands, but something of its nature remains in you as regret.",
        },
        {
          label: "Simply read over his shoulder",
          description: "Gain 8 max HP.",
          outcomeText:
            "He lets you look. He even notes your presence in his book. A silent reader who does not interrupt always deserves something.",
        },
      ],
    },
    sphinx_riddle: {
      title: "The Great Sphinx's Riddle",
      flavorText:
        "The Sphinx blocks a corridor between two immense shelves. She is alive, patient, holding between her paws a codex she reads with deliberate slowness. She looks up. 'A riddle,' she says. 'No wrong answer — just different answers.'",
      description:
        "The Sphinx asks a question to which all answers are true. Each opens a different door.",
      choices: [
        {
          label: "Answer: Ink",
          description: "Gain 35 gold.",
          outcomeText:
            "She smiles — insofar as a sphinx can smile. 'Ink creates and destroys at once. Yes. That suits you.' She deposits gold coins between her paws and lets you pass.",
        },
        {
          label: "Answer: Memory",
          description: "Gain 10 max HP.",
          outcomeText:
            "'Memory survives everything,' she says. 'Even censorship. Yes.' She places a paw on your shoulder for a fraction of a second — just long enough for something of her own permanence to rub off on you.",
        },
        {
          label: "Stay silent",
          description: "Nothing happens.",
          outcomeText:
            "She waits a full hour. Then she picks up her codex again. 'Silence is also an answer,' she says. 'Not the most useful, but the most honest.' She steps aside and lets you pass.",
        },
      ],
    },
    // ── LOVECRAFTIAN ───────────────────────────────────────────────────────
    forbidden_lexicon: {
      title: "The Forbidden Lexicon",
      flavorText:
        "The Librarian has no face, or rather too many to count, each replacing the last too quickly to follow. It holds a lexicon whose words change as you watch. 'What you can read in this book cannot be seen twice,' it says. 'Choose how much you can bear.'",
      description:
        "The Librarian offers knowledge that can only be seen once. The price is part of your mental clarity.",
      choices: [
        {
          label: "Read the forbidden passage",
          description: "Gain 50 gold. Add 1 Haunting Regret.",
          outcomeText:
            "The words enter through your eyes and exit differently. What you understand has no translation. What you retain is gold. What you lose calls itself 'regret' for lack of a better term.",
        },
        {
          label: "Read with half-closed eyes",
          description: "Gain 10 max HP.",
          outcomeText:
            "A glimpse. Enough for something to change in you. Not enough to know precisely what. The Librarian notes in its faceless register: 'partial reading.'",
        },
        {
          label: "Close the book",
          description: "Nothing happens.",
          outcomeText:
            "The Librarian shelves the lexicon in a space that did not exist before it needed one. 'Perhaps you will return,' it says. 'Everyone returns.'",
        },
      ],
    },
    deep_echo: {
      title: "The Echo from the Abyss",
      flavorText:
        "A sound that is not quite a sound comes from below — through the Library's floor, through kilometers of stone and ink. It is not a cry. It is not a song. It is something trying to remember how to resonate in a human space.",
      description:
        "The echo seeks a response. Giving it one could be beneficial — or simply strange.",
      choices: [
        {
          label: "Resonate with the echo",
          description: "Gain 12 max HP.",
          outcomeText:
            "You breathe in and let the sound pass through you. Something as old as the first letter ever written settles into your bones. Your capacity grows. The sound departs satisfied, having found a vessel deep enough.",
        },
        {
          label: "Absorb the echo into a grimoire",
          description: "Gain 20 HP and 20 gold.",
          outcomeText:
            "The echo enters the open grimoire and becomes temporarily visible — a pulse of black ink that solidifies into something useful. The book closes. What it now contains, you don't know. But it weighs differently.",
        },
        {
          label: "Ignore the echo",
          description: "Nothing happens.",
          outcomeText:
            "The echo goes searching for another ear. Somewhere in the Library, someone else hears this sound and makes a different decision.",
        },
      ],
    },
    dreaming_gate: {
      title: "The Dreaming Gate",
      flavorText:
        "A door not attached to any wall stands in the room. Beyond its frame is not another room — it is something human language has never named, where stars that are not stars move like writing on a page turned too fast.",
      description: "The gate leads elsewhere. Elsewhere has side effects.",
      choices: [
        {
          label: "Enter the gate",
          description: "Gain 20 max HP. Add 2 Hexed Parchments.",
          outcomeText:
            "What you see on the other side does not translate. But your body translates the experience into capacity. The price: two fragments of that vision lodge themselves in your deck, refusing to leave.",
        },
        {
          label: "Look from the threshold",
          description: "Gain 10 max HP.",
          outcomeText:
            "A glimpse from the doorway — enough to expand what you can contain, not enough to lose the thread of what you are. The door closes on its own when you step back.",
        },
        {
          label: "Seal the gate",
          description: "Nothing happens.",
          outcomeText:
            "You seal the gate with whatever comes to hand. It opens a few minutes later in another part of the Library. Some doors cannot be sealed. They can only be ignored.",
        },
      ],
    },
    // ── AZTEC ──────────────────────────────────────────────────────────────
    quetzalcoatl_blessing: {
      title: "Quetzalcoatl's Blessing",
      flavorText:
        "A serpent covered in green and gold feathers winds between the shelves, too large for this room and yet present. It stops before you, its head level with your chest. On its forked tongue, glyphs are born and vanish. 'Scribe,' it says. 'You deserve a mark.'",
      description:
        "The Feathered Serpent offers a glyph of power. Blood always amplifies the gift.",
      choices: [
        {
          label: "Accept the blessing",
          description: "Gain 12 max HP.",
          outcomeText:
            "It traces a glyph on your forehead with the tip of its tongue. It does not burn — it carves. Something new is inscribed into your existence. Quetzalcoatl departs in silence, satisfied to have transmitted something ancient.",
        },
        {
          label: "Offer your blood for more power",
          description: "Gain 27 max HP. Lose 15 HP.",
          outcomeText:
            "You hold out an open palm. It traces the glyph in your blood. This is deeper than flesh — an inscription into something more fundamental. The price is visible. The exchange is fair.",
        },
        {
          label: "Bow respectfully and decline",
          description: "Gain 10 HP.",
          outcomeText:
            "It inclines its head respectfully in return. A polite refusal deserves a polite gift — a small healing, offered without comment. Then it departs into the corridors, larger than the shelves.",
        },
      ],
    },
    obsidian_altar: {
      title: "The Obsidian Altar",
      flavorText:
        "The altar is carved from a block of obsidian that absorbs light rather than reflecting it. The Codex Priestess stands behind it, clad in feathers and dried ink. She holds a volcanic glass knife. 'Every scholar knows that knowledge has a price. What will you give?'",
      description:
        "The Codex Priestess demands a sacrifice. What she gives in return is worth the price.",
      choices: [
        {
          label: "Sacrifice a card to the altar",
          description: "Lose 10 HP. Remove 1 card. Gain 12 max HP and 40 gold.",
          outcomeText:
            "The obsidian knife cuts cleanly. The card burns on the altar in a blue flame. The Priestess notes the sacrifice in her codex, satisfied. What you lose was what was weighing you down.",
        },
        {
          label: "Offer gold instead",
          description: "Lose 30 gold, gain 10 max HP.",
          outcomeText:
            "She accepts the gold with slight disappointment. Gold is not the altar's preferred sacrifice. But it is an acceptable offering. She writes your name in the codex — in ordinary ink.",
        },
        {
          label: "Back away from the altar",
          description: "Lose 15 HP.",
          outcomeText:
            "The Priestess says something in a language you do not know. It is not a curse — it is worse. It is disappointment. The obsidian grazes you as you pass. Some altars react to disrespect.",
        },
      ],
    },
    xolotl_crossing: {
      title: "Xolotl's Crossing",
      flavorText:
        "A hairless dog, its skin blue speckled with the color of night, sits in the corridor watching you with eyes that have seen the underside of all things. This is Xolotl — guide of the dead. 'I can show you the shortest path,' he says. 'If you accompany me.'",
      description:
        "Xolotl guides souls through what the living cannot see. A rare privilege.",
      choices: [
        {
          label: "Follow the guide of the dead",
          description: "Gain 25 HP and 20 gold.",
          outcomeText:
            "He trots ahead of you through corridors you had not noticed. Some doors open on their own. When he stops, you are elsewhere — healed and wealthier, without understanding how.",
        },
        {
          label: "Confide one of your secrets to him",
          description: "Gain 14 max HP.",
          outcomeText:
            "He tilts his head and listens. What he does with your secret, you don't know. But in return, he confides something back — not in words, but in capacity. Your vessel can contain more.",
        },
        {
          label: "Choose your own path",
          description: "Nothing happens.",
          outcomeText:
            "He watches you leave with the patience of someone who knows everyone retraces their steps. Then he departs, perhaps to find another soul to guide.",
        },
      ],
    },
    // ── CELTIC ─────────────────────────────────────────────────────────────
    druid_memory: {
      title: "The Druid's Formula",
      flavorText:
        "The Memory Druid has no book — his texts are all in his head, memorized across generations of druids before him. He whispers while walking, repeating formulas no one else can write down. Seeing you, he stops. 'You carry grimoires. So you know how to write. Better than nothing.'",
      description:
        "Druids keep knowledge alive. He can transmit some of it to you.",
      choices: [
        {
          label: "Receive the formula by recitation",
          description: "Gain 10 max HP.",
          outcomeText:
            "He speaks for several minutes, the same words in loops until they imprint. You do not understand everything — but something in you changes like a page turning. The formula works without your understanding it.",
        },
        {
          label: "Transcribe it in exchange for 20 gold",
          description: "Lose 20 gold, gain 16 max HP.",
          outcomeText:
            "He grimaces slightly at seeing the quill. 'Druids don't write. But you can.' You transcribe the formula. The gold pays for his generosity. What you have noted is more rooted, deeper — because written and heard at once.",
        },
        {
          label: "Refuse to learn",
          description: "Nothing happens.",
          outcomeText:
            "He shrugs. 'Formulas choose their bearers. Perhaps not you today.' He resumes his recitation and disappears between the shelves.",
        },
      ],
    },
    lady_of_the_lake: {
      title: "The Lady of the Inked Lake",
      flavorText:
        "At the back of a room, a perfectly still expanse of ink reflects the ceiling like black water. A hand emerges slowly, holding a book sealed by three chains. A voice rises from beneath the surface: 'This book will protect you. If you dare take it.'",
      description:
        "The Lady of the Inked Lake holds something for you. Taking it has a cost.",
      choices: [
        {
          label: "Plunge your hand into the ink",
          description: "Gain 18 max HP. Lose 15 HP.",
          outcomeText:
            "The ink is cold and thick, like plunging your hand into night. The Lady lets you take the book — then takes something in exchange, without violence. You leave with more capacity and a wound you cannot locate.",
        },
        {
          label: "Offer her 30 gold",
          description: "Lose 30 gold, gain 10 max HP.",
          outcomeText:
            "The hand disappears for a moment, reappears with the book extended toward you. The gold disappears beneath the surface without a sound. What you paid, you will not have back. What you received, you hold onto.",
        },
        {
          label: "Slowly back away",
          description: "Nothing happens.",
          outcomeText:
            "The hand remains extended for a long minute. Then it slowly withdraws beneath the surface, taking the book. The lake becomes perfectly still again, as if nothing had happened.",
        },
      ],
    },
    morrigan_crow: {
      title: "Morrigan's Crow",
      flavorText:
        "The crow is immense — not naturally, but as if the room around it has shrunk. It carries in its beak a feather from its own body. On this feather: your name, written in dried blood. It sets the feather at your feet. 'I have come to see your future. And to offer to change it.'",
      description:
        "Morrigan sees your death. She offers to delay it — on the condition of looking it in the face.",
      choices: [
        {
          label: "Look at your own end",
          description: "Gain 30 max HP. Lose 20 HP.",
          outcomeText:
            "What you see is not translatable. But your body reacts to the vision like an alarm — fortifying itself, thickening, learning to last longer. The pain of the present is worth the future it pushes back.",
        },
        {
          label: "Interpret the omens of wealth",
          description: "Gain 40 gold.",
          outcomeText:
            "The crow shows something else too — glints of gold in your near future. Morrigan sees everything: death, but also what precedes it. You choose to look only at that part.",
        },
        {
          label: "Chase away the crow",
          description: "Nothing happens.",
          outcomeText:
            "It flies away with your feather. Prophecies fulfill themselves with or without the consent of those involved. It might have been better to know.",
        },
      ],
    },
    // ── AFRICAN ────────────────────────────────────────────────────────────
    anansi_story: {
      title: "Anansi's Story",
      flavorText:
        "Between the threads of a giant web running from shelf to shelf like a second ceiling, Anansi the Spider hangs in his man-spider body, reading seven books simultaneously. He descends slowly. 'All knowledge is a story,' he says. 'And all stories have an exchange at their heart.'",
      description:
        "Anansi weaves tales like others weave nets. What he offers always has multiple meanings.",
      choices: [
        {
          label: "Tell him your journey",
          description: "Gain 12 max HP.",
          outcomeText:
            "He listens with all his eyes. When you finish, he smiles. 'A good story. Not the best I've heard. But honest.' He weaves something into your existence before climbing back to his ceiling.",
        },
        {
          label: "Listen to one of his stories",
          description: "Gain 15 HP and 15 gold.",
          outcomeText:
            "His story begins simply, then becomes complex, then ironic, then deep, then it turns and reveals something you didn't know about yourself. You leave with fewer wounds and more gold.",
        },
        {
          label: "Refuse the exchange",
          description: "Nothing happens.",
          outcomeText:
            "He watches you leave with the amusement of someone who knows how the story ends. 'You will return,' he says. 'Good characters always return.'",
        },
      ],
    },
    griot_song: {
      title: "The Griot's Song",
      flavorText:
        "The Pages Griot sits between the shelves, his kora leaning against a bookcase, loose pages swirling around him like birds that have forgotten how to fly. When he sings, the words of all surrounding books vibrate slightly in their bindings.",
      description:
        "The griot's song heals what medicine cannot reach. He sings for those who take time to listen.",
      choices: [
        {
          label: "Listen to the full melody",
          description: "Gain 30 HP.",
          outcomeText:
            "The melody takes time. It follows your scars, addresses them one by one. When it falls silent, you are less wounded. Not entirely — but significantly.",
        },
        {
          label: "Hum along with him",
          description: "Gain 25 HP and 15 gold.",
          outcomeText:
            "He smiles hearing you try. Your voice is not beautiful — but it is sincere, and the griot always rewards sincerity. The healing comes with a small treasure he pulls from nowhere.",
        },
        {
          label: "Leave quickly",
          description: "Gain 10 HP.",
          outcomeText:
            "He sings a few bars in your direction anyway. Even distracted listening deserves something. You leave slightly less wounded than you arrived.",
        },
      ],
    },
    scribe_1_first_meeting: {
      title: "The Erased Scribe",
      flavorText:
        "Between two shelves, a man you can almost see through is writing in the air. His pen is dry: no word stays.",
      description:
        "“You are in the home of every story,” he says without turning round. “The ones in books, and the ones told to children at night. The Panlibrarium keeps them, so that nobody has to remember them alone.”",
      choices: [
        {
          label: "Give him some of your ink",
          description: "Your ink comes from you: it costs HP.",
          outcomeText:
            "He dips his pen in your palm and writes a whole line. On the shelf, a book gets its color back. “That is what ink is for. A book without it turns pale, and its characters forget their part. Then they strike at anything that comes in.”",
        },
        {
          label: "Watch him write",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "He starts the same line ten times, without ink. “Come back,” he says. “I may have found the beginning by then.”",
        },
        {
          label: "Take the coins on his desk",
          description: "He is not using them.",
          outcomeText:
            "He watches the coins go into your pocket. “They were for the binding,” he says. On the next shelf, a book loses its cover.",
        },
      ],
    },
    scribe_2_lost_words: {
      title: "The Torn-Out Pages",
      flavorText:
        "He is sitting on the floor among torn-out pages. He is trying to put them back in order, and he cannot.",
      description:
        "“When a page goes, the story does not stop,” he says. “It goes on, but wrong. A king forgets that he was just. A monster forgets that it was meant to lose.”",
      // Replaces the description once the answer to the first meeting is known.
      recall: {
        compassionate:
          "“You helped me. That, I remember.” He makes room for you among the pages. “When a page goes, the story does not stop,” he says. “It goes on, but wrong. A king forgets that he was just. A monster forgets that it was meant to lose.”",
        neutral:
          "“You watched me write, last time.” He shows you the pages. “When one goes, the story does not stop,” he says. “It goes on, but wrong. A king forgets that he was just. A monster forgets that it was meant to lose.”",
        hostile:
          "When he sees you, he pulls the pages close. “You did not help me. That, I remember too.” In the end, he speaks all the same. “When a page goes, the story goes on, but wrong. A king forgets that he was just. A monster forgets that it was meant to lose.”",
      },
      choices: [
        {
          label: "Pay for the binding",
          description: "Glue and thread cost gold.",
          outcomeText:
            "You sew them back together. The pages hold, and somewhere a king remembers that he was just. “That is your work,” he says. “Going to fetch the pages, and bringing them back. Nobody has found another way.”",
        },
        {
          label: "Let him search",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "The pages all come from different books. He knows it. He tries anyway.",
        },
        {
          label: "Keep a page for yourself",
          description: "A well-written page makes a good card.",
          outcomeText:
            "He counts the pages again. One is missing, and he knows which one. “It told the ending,” he says.",
        },
      ],
    },
    scribe_3_familiar_face: {
      title: "The Known Face",
      flavorText:
        "This time, he is the one who stops you. “I know your face. One day, there was blood on it.”",
      description:
        "“Archivists fall, like everyone else,” he says. “But the Library keeps their story too. So it copies it out again, and you start from the first page.”",
      choices: [
        {
          label: "Carry him to his bench",
          description: "He is heavy, for someone you can see through.",
          outcomeText:
            "He sits down and gets his breath back. “There used to be one of us for each shelf. One morning, the others were no longer copied. Only a handful are left, and what is left of me.”",
        },
        {
          label: "Tell him he is mistaken",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "“Perhaps,” he says. “Faces fade quickly here.” He keeps his eyes on you to the end of the corridor.",
        },
        {
          label: "Ask for your purse back",
          description: "If he knows you, he must owe you something.",
          outcomeText:
            "He takes a purse from behind a dictionary. “You left it with me to buy books back.” He waits a moment, in case you change your mind.",
        },
      ],
    },
    scribe_4_torn_pages: {
      title: "The Scraped Ink",
      flavorText:
        "He puts a page in front of you. Against the light, you can still see the lines: someone scraped them off one by one, with a ruler.",
      description:
        "“You were told about a disaster,” he says. “It is easier to say. A disaster does not draw straight lines. This comes from here, from the inside.”",
      choices: [
        {
          label: "Pay for ink that holds",
          description: "It takes a good one to bring the lines back.",
          outcomeText:
            "A title comes up, three times on the same page: Chief Archivist. “He had all the keys,” he says. “Nobody checked his work.” He hides his hands. They are stained with red.",
        },
        {
          label: "Put the page down",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "“You do not ask who,” he notes. “You are right to be wary of the answer.”",
        },
        {
          label: "Borrow his scraper",
          description: "It erases a card as well as a sentence.",
          outcomeText:
            "The card turns white in a single stroke. It is very easy, and that is what worries you. “Yes,” he says. “The first time, it is always easy.”",
        },
      ],
    },
    scribe_5_the_name: {
      title: "The Lost Name",
      flavorText:
        "He murmurs a syllable, then loses it. He is looking for his first name.",
      description:
        "“When a story fades here, it fades outside too,” he says. “I saw a village light a fire every winter, no longer knowing for whom. The next year, they did not light it.”",
      choices: [
        {
          label: "Search with him",
          description: "You will leave a part of yourself in it.",
          outcomeText:
            "You search all night. “It starts with an E.” He weeps with joy over a single letter. In the morning, one of your memories is missing, and you do not know which.",
        },
        {
          label: "Wait in silence",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "Nothing comes. “Thank you for the silence,” he says. “The others speak in my place.”",
        },
        {
          label: "Drink the ink from his inkwell",
          description: "With no name to write, he has no use for it.",
          outcomeText:
            "The ink is warm, and you stand more firmly. He turns the empty inkwell over above the page. “I almost had it,” he says.",
        },
      ],
    },
    scribe_6_the_warning: {
      title: "What Awaits You",
      flavorText:
        "He runs to catch up with you. His face is clear, for once. “I remember something. Listen, quickly.”",
      description:
        "“Someone lives behind the last shelf. He does not hate stories: he is afraid of them. He says a simple story hurts nobody. So he makes them all simple, down to the blank page.”",
      choices: [
        {
          label: "Keep him clear with your ink",
          description: "He will have time to finish his sentence.",
          outcomeText:
            "“He reads before he strikes. He looks for what you do best, and he copies it. In front of him, do not rely on one thing only.” Then his face blurs. “What was I saying?”",
        },
        {
          label: "Listen to what comes",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "He loses the thread in the middle of a sentence. You only remember three words: the last shelf.",
        },
        {
          label: "Ask him where the gold is instead",
          description: "He knows every flagstone of the Library.",
          outcomeText:
            "He lifts a flagstone without a word. When he stands up again, his face is blurred. He has forgotten why he was running.",
        },
      ],
    },
    scribe_7_the_other: {
      title: "The One Who Started It",
      flavorText:
        "“There was an Archivist before you. Have I told you? A good man,” he says. “He read everything twice.”",
      description:
        "“One evening, a reader closed a book and did what was in it. Someone died of it. The next day, the Archivist took a ruler and struck out that book. Only one. The worst.”",
      choices: [
        {
          label: "Have the struck-out book bound",
          description: "The ending can still be read.",
          outcomeText:
            "The ending is one page long. The story was not giving an idea: it was giving a warning. “He did not read that far,” he says very quietly. “He was too sad to read that far.”",
        },
        {
          label: "Ask him what came next",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "“The next day, he struck out a second one. That one was only sad.” He stops, his eyes on his hands.",
        },
        {
          label: "Keep a page of the struck-out book",
          description: "It still cuts.",
          outcomeText:
            "It works very well. He looks away. “That is how a book becomes a weapon,” he says.",
        },
      ],
    },
    scribe_8_the_truth: {
      title: "The Archivist Before",
      flavorText:
        "He stands straight, and his voice does not shake. “I know what I was. Chief Archivist of the Panlibrarium. Before you.”",
      description:
        "“He struck lines out, and it hurt him every time. So he struck out, in himself, the one who loved stories, so that his hand would stop shaking. What he struck out is me.”",
      choices: [
        {
          label: "Believe him, and take his hand",
          description: "It is cold, and he needs ink.",
          outcomeText:
            "His hand gets a little warmer. “Without me, he will not stop. He no longer even knows why he started. Someone will have to remind him.”",
        },
        {
          label: "Keep your distance",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "“You are right,” he says. “In your place, I would be wary of me too.”",
        },
        {
          label: "Make him pay for the lost books",
          description: "He admits his debt.",
          outcomeText:
            "He empties his pockets without arguing. “It does not make up for anything,” he says. “But take it.” He is a little paler than before.",
        },
      ],
    },
    scribe_9_the_choice: {
      title: "What You Would Do",
      flavorText:
        "“Imagine,” he says. “You have read every story. You know which ones make people violent. What do you do?”",
      description:
        "“Long ago, he asked me that question, and we did not give the same answer. That is the day he struck me out. Think it over: what you say here, he will know.”",
      choices: [
        {
          label: "Nothing. Stories belong to themselves.",
          description: "Then you will have to keep the worst one with you.",
          outcomeText:
            "He takes a parchment out of his sleeve and hands it to you. “Then keep this one. It is the worst of all.” It already weighs on you. Then he nods. “That is what I had answered.”",
        },
        {
          label: "It depends on the story.",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "“A reasonable answer,” he says. “That is exactly how it starts.”",
        },
        {
          label: "Erase them. Protect the readers.",
          description: "Starting with a card from your deck.",
          outcomeText:
            "The card turns white. The Scribe’s face closes. “Yes,” he says. “That is what he had answered.”",
        },
      ],
    },
    scribe_10_the_reveal: {
      title: "What Cannot Be Erased",
      flavorText:
        "He is all there, clear and calm. “The one behind the last shelf and I are the same man. They call him the Censor now. He has forgotten that he had a first name.”",
      description:
        "“As long as a story is missing, he is right, and he goes on. Each page you bring back proves him wrong. That is why you walk all this way. After a victory, look behind the last shelf: there is a door.”",
      choices: [
        {
          label: "Give him the ink for his name",
          description: "He needs a lot of it.",
          outcomeText:
            "He writes the whole name and closes his hand over it. “I will give it back to him once you have beaten him. Strike him without hesitation. I will hold back his pen.”",
        },
        {
          label: "Say nothing",
          description: "You give nothing, you take nothing.",
          outcomeText:
            "“Good luck, Archivist.” He fades slowly, from his feet to his head, with his eyes open.",
        },
        {
          label: "Take his pen and leave",
          description: "A very fine object.",
          outcomeText:
            "He lets you have it. Without it, he is gone in a few seconds. In the empty corridor, you look at what you have gained.",
        },
      ],
    },
    arcane_library: {
      title: "The Forbidden Library",
      flavorText:
        "A wing of the Library is sealed behind a blackened iron gate. Through the bars, you can make out shelves stretching into infinity — cards no one is permitted to touch. The lock has given way. No one is watching.",
      description:
        "Every known card is within reach. But forbidden knowledge leaves scars.",
      choices: [
        {
          label: "Enter and take a card (-15 HP)",
          description: "Choose any card. Lose 15 HP.",
          outcomeText:
            "The card tears free from the shelf with an imperceptible resistance, as though it knew it should not leave. Something burns in your chest — not the pain of a wound, but the pain of an understanding your body was not prepared to receive.",
        },
        {
          label: "Close the gate",
          description: "Take nothing. Move on.",
          outcomeText:
            "You turn your back on the forbidden wing. The gate closes behind you with a final clang. Some knowledge is better left where it lies.",
        },
      ],
    },
    forbidden_vault: {
      title: "The Vault of Civilizations",
      flavorText:
        "A low door opens onto an underground chamber. Dusty display cases line the walls with relics from dozens of civilizations — Greek, Egyptian, Celtic, others without names. A placard on the largest case reads: 'Everything is for sale. To those who can pay.'",
      description:
        "Relics from every people, gathered in forgotten depths. Some wait to be claimed.",
      choices: [
        {
          label: "Purchase a relic",
          description:
            "Choose one relic out of three. Common: 75 gold. Uncommon: 100 gold. Rare: 140 gold.",
          outcomeText:
            "You set the coins on the placard. They vanish before they touch the surface. The relic you chose is cold in your hand — cold and alive, as though it had been waiting for this moment for a long time.",
        },
        {
          label: "Leave the vault",
          description: "Take nothing. Move on.",
          outcomeText:
            "You leave empty-handed. Behind you, the vault door closes. You hear the sound of many locks turning.",
        },
      ],
    },
    nyame_trial: {
      title: "Nyame's Trial",
      flavorText:
        "The room's ceiling is a window onto something resembling a sky — and in that sky, an immense eye watches you. Nyame, the sky god, has read every book in the Library from his ceiling since the first day. He saw you coming. 'A trial,' says the voice from above. 'To measure whether you deserve to continue.'",
      description:
        "Nyame judges from his sky. His trial is difficult but fair.",
      choices: [
        {
          label: "Accept the trial",
          description: "Gain 24 max HP. Lose 20 HP.",
          outcomeText:
            "What the trial demands, you pay in flesh. What it gives in return, you carry like a deep revision. Nyame makes a note in his own archives. You passed. Not easily — but passed.",
        },
        {
          label: "Offer gold for a lighter trial",
          description: "Lose 40 gold, gain 12 max HP.",
          outcomeText:
            "'Gold does not exempt from the trial,' says the voice. 'But it pays for a shorter version.' A brief light. A brief pain. A real gain.",
        },
        {
          label: "Ignore the gaze and move forward",
          description: "Nothing happens.",
          outcomeText:
            "The eye follows you to the next room. Nyame notes something in his archives. Perhaps for another occasion. Perhaps never to forget.",
        },
      ],
    },
  },
} as const;

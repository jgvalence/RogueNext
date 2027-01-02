export const fr = {
  pwa: {
    later: "Plus tard",
    updateReady: "Une nouvelle version de Panlibrarium est prête.",
    update: "Mettre à jour",
    installHint:
      "Installez Panlibrarium pour le retrouver sur votre écran d’accueil.",
    install: "Installer le jeu",
  },
  menu: {
    resultCount_one: "{{count}} résultat",
    resultCount_other: "{{count}} résultats",
    clearFilters: "Effacer les filtres",
    showMore: "Afficher {{count}} de plus ({{remaining}} restants)",
    backToStory: "Retour à « {{title}} »",
    cardDetails: "Carte et améliorations",
    playTime: "Temps de jeu actif",
    notRecorded: "Non enregistré",
    finalDeck: "Deck final",
    remainingHp: "PV restants",
    remainingGold: "Or restant",
    retry: "Réessayer",
    searchEnemy: "Rechercher une créature",
    details: "Détails de l’expédition",
    home: "Accueil",
    subtitle: "Les archives des mondes",
    navigation: "Navigation du Panlibrarium",
    expedition: "Expédition",
    library: "Bibliothèque",
    collection: "Collection",
    bestiary: "Bestiaire",
    scribe: "Scribe Effacé",
    history: "Historique",
    leaderboard: "Classement",
    rules: "Règles",
    releaseNotes: "Nouveautés",
    skip: "Aller au contenu",
    footer: "Chaque histoire retrouvée restaure un monde.",
    libraryKicker: "La mémoire du Panlibrarium",
    libraryIntro:
      "Restaurez les histoires oubliées. Chaque tome retrouvé ouvre de nouvelles voies pour vos prochaines expéditions.",
    restored: "histoires restaurées",
    available: "à votre portée",
    remaining: "restantes",
    chapters: "mondes à explorer",
    chooseChapter: "Parcourir les rayonnages",
    resources: "Vos fragments d’histoires",
    chapterProgress: "{{count}} / {{total}} histoires restaurées",
    availableCount: "{{count}} à votre portée",
    storyRestored: "Histoire restaurée : {{title}}",
    restoredState: "Restaurée",
    availableState: "À restaurer",
    resourceState: "Fragments manquants",
    exchangeState: "À portée par échange",
    prerequisiteState: "Après : {{list}}",
    inspect: "Consulter le tome",
    effectiveBonus: "Pour vos prochaines expéditions",
    viewPrerequisite: "Consulter ce prérequis",
    resume: "Reprendre l’expédition",
    newJourney: "Ouvrir un nouveau chapitre",
    rulesIndex: "Dans ce manuel",
  },
  visual: {
    illustration: "Illustration",
    viewIllustration: "Voir l’illustration entière",
    closeIllustration: "Fermer l’illustration",
    previewHint: "Fermez pour revenir à la main et choisir votre carte.",
    powers: "Pouvoirs",
    buy: "Acheter",
    inspectCard: "Lire",
    handHint: "Glissez pour parcourir · Lire pour le détail",
  },
  common: {
    language: "Langue",
    french: "FR",
    english: "EN",
    close: "Fermer",
    back: "Retour",
  },
  home: {
    kicker: "Deck-builder Roguelike",
    subtitle:
      "Parcourez les livres de la mythologie. Construisez votre deck. Survivez.",
    play: "Jouer",
    library: "Bibliothèque",
    leaderboard: "Classement",
    runs: "Historique",
    rules: "Règles",
    releaseNotes: "Nouveautés",
    logout: "Déconnexion",
    signup: "S'inscrire",
    signin: "Se connecter",
    loginHint: "Connectez-vous pour sauvegarder votre progression",
    signedInHint: "Le grimoire est ouvert. Lancez une nouvelle expédition.",
    ritualKicker: "Table de navigation",
    ritualTitle: "Plan d'expédition",
    ritualSubtitle:
      "Tracez votre route, optimisez votre deck, puis terrassez le boss final.",
    pathLabel: "Séquence de progression",
    modeLabel: "Mode",
    modeValue: "Roguelike tactique",
    pathSteps: ["Combat", "Élite", "Marchand", "Boss"],
    quickFacts: {
      floors: "Étages",
      rooms: "Salles / étage",
      rewardChoices: "Choix de carte",
      startingEnergy: "Énergie de départ",
    },
    tags: [
      "Combats tactiques",
      "Deck-building",
      "Mythologies du monde",
      "Roguelike",
    ],
  },
  leaderboard: {
    unverified:
      "Classement indicatif : les parties sont simulées sur l’appareil du joueur et ne sont pas certifiées pour la compétition.",
    kicker: "Classement global",
    title: "Hall des Archivistes",
    subtitle:
      "Comparez la progression infinie ou les meilleurs temps de victoire par difficulté.",
    backHome: "Accueil",
    loadError: "Impossible de charger le classement : {{message}}",
    rankings: {
      current: "Classement actuel",
      former: "Ancien classement",
      currentSummary:
        "Victoires depuis le 27 décembre 2026, sur les étages de 8 salles. Une seule victoire suffit pour entrer au classement.",
      formerSummary:
        "Victoires sur les étages de 16 salles, le format d’avant le 27 décembre 2026.",
    },
    empty: "Aucune victoire pour le moment.",
    emptyTimes: "Aucun temps de victoire pour ce choix.",
    formerHint:
      "Les victoires d’avant le 27 décembre 2026 se trouvent sous « Ancien classement ».",
    winsAtBest: "{{total}} (dont {{wins}} en D{{difficulty}})",
    playerFallback: "Archiviste {{id}}",
    you: "Vous",
    censorBeaten: "Censeur vaincu D{{difficulty}}",
    infiniteFloor: "Étage {{floor}}",
    infiniteFloorAt: "D{{difficulty}} · étage {{floor}}",
    noTime: "-",
    none: "-",
    filters: {
      kicker: "Tri du classement",
      limit: "Top {{count}} joueurs affichés.",
      sortLabel: "Trier par",
      difficultyLabel: "Difficulté",
      allDifficulties: "Toutes les difficultés",
      summaryProgression:
        "Classement progression : difficulté max, puis mode infini (difficulté, puis étage), victoires à la difficulté max, total des victoires et temps.",
      summaryVictoryTimeAll:
        "Classement par meilleur temps de victoire, toutes difficultés confondues.",
      summaryVictoryTimeDifficulty:
        "Classement par meilleur temps de victoire en D{{difficulty}}.",
      sortOptions: {
        progression: "Progression",
        victoryTime: "Temps de victoire",
      },
    },
    columns: {
      rank: "Rang",
      player: "Joueur",
      wins: "Victoires",
      runs: "Expéditions",
      winRate: "Taux de victoire",
      bestInfiniteFloor: "Mode infini",
      bestDifficulty: "Difficulté max",
      bestTime: "Temps par difficulté",
      bestTimeVictory: "Temps victoire",
      bestTimeDifficulty: "Temps victoire D{{difficulty}}",
    },
  },
  runs: {
    kicker: "Journal des expéditions",
    title: "Historique",
    subtitle: "Vos 50 dernières parties terminées.",
    backHome: "Accueil",
    loadError: "Impossible de charger l'historique : {{message}}",
    empty:
      "Aucune partie terminée pour le moment. Lancez votre première expédition !",
    columns: {
      floor: "Étage",
      difficulty: "Diff.",
      score: "Score",
      relics: "Reliques",
      stories: "Histoires",
    },
    status: {
      VICTORY: "Victoire",
      DEFEAT: "Défaite",
    },
    censorBeaten: "Censeur vaincu",
    censorMet: "Censeur affronté",
  },
  releaseNotes: {
    kicker: "Notes de version",
    title: "Nouveautés",
    subtitle: "Les changements de Panlibrarium, du plus récent au plus ancien.",
    backHome: "Accueil",
    latest: "Dernière version",
    newBadge: "Nouveau",
    sections: {
      gameplay: "Jeu",
      balance: "Équilibrage",
      interface: "Interface",
      fixes: "Corrections",
    },
    reconstructed:
      "Les notes antérieures à décembre 2026 ont été reconstituées à partir de l’historique du projet.",
  },
  relicArchetype: {
    BLEED: "Saignement",
    BLOCK: "Armure",
    DRAW: "Pioche",
    EXHAUST: "Épuisement",
    HEAL: "Soin",
    INK: "Encre",
    POISON: "Poison",
    STRENGTH: "Force",
  },
  auth: {
    back: "Retour",
    password: "Mot de passe",
    username: "Pseudo",
    usernamePlaceholder: "Explorateur",
    signin: {
      subtitle: "Connectez-vous pour continuer",
      invalidCredentials: "Pseudo ou mot de passe incorrect",
      tooManyAttempts:
        "Trop d'essais. Patientez 15 minutes avant de vous reconnecter.",
      loading: "Connexion...",
      submit: "Se connecter",
      noAccount: "Pas encore de compte ?",
      goSignup: "S'inscrire",
    },
    signup: {
      subtitle: "Créez votre compte pour jouer",
      passwordPlaceholder: "6 caractères minimum",
      loading: "Inscription...",
      submit: "S'inscrire",
      hasAccount: "Déjà un compte ?",
      goSignin: "Se connecter",
      autoSigninError: "Compte créé, mais connexion impossible. Réessayez.",
    },
  },
  biome: {
    LIBRARY: "La Bibliothèque",
    VIKING: "Contrées Vikings",
    GREEK: "Grèce Antique",
    EGYPTIAN: "Égypte Éternelle",
    LOVECRAFTIAN: "Abysses Lovecraftiennes",
    AZTEC: "Empire Aztèque",
    CELTIC: "Forêts Celtiques",
    RUSSIAN: "Steppes Russes",
    AFRICAN: "Savanes Africaines",
  },
  library: {
    bonusReducedByCap: "{{bonus}} et +{{gold}} or de départ : plafond atteint",
    bonusPastCap:
      "+{{gold}} or de départ à la place : plafond de ce bonus déjà atteint",
    backHome: "Accueil",
    title: "Bibliothèque du Panlibrarium",
    collectedStories: "{{unlocked}}/{{total}} histoires collectées",
    collection: "Collection",
    bestiary: "Bestiaire",
    startRun: "Commencer une expédition",
    tier: "Palier",
    permanentBonus: "Bonus permanent",
    cost: "Coût",
    availableAmount: "disponibles",
    prerequisites: "Prérequis",
    ownedStory: "Histoire possédée",
    unlocking: "Déblocage...",
    missingAmount: "Il vous manque {{list}}.",
    exchangeOffer:
      "Vous pouvez compléter avec d’autres ressources, à deux pour une : {{list}}.",
    exchangeUnlock: "Échanger et débloquer",
    exchangeHint:
      "Il vous manque une ressource ? {{rate}} ressources d’autres royaumes en remplacent 1.",
    unlock: "Débloquer",
    missingPrereqs: "Prérequis manquants",
    insufficientResources: "Ressources insuffisantes",
    genericError: "Une erreur est survenue.",
    reservedByActiveRun:
      "Réservé par l’expédition en cours : {{list}}. Ces ressources seront débitées à la fin de l’expédition.",
    loadErrorTitle: "Impossible de charger la bibliothèque",
    collectionLoadErrorTitle: "Impossible de charger la collection",
    firstVisitTutorial: {
      kicker: "Tutoriel bibliothèque",
      title: "Ici, vous transformez vos expéditions en progression permanente",
      description:
        "La Bibliothèque est le lieu de votre progression permanente. Les ressources gagnées pendant vos expéditions sont dépensées ici pour débloquer des histoires qui renforceront les suivantes.",
      resourcesTitle: "Ressources",
      resourcesDescription:
        "Les élites et les boss donnent la ressource de leur royaume, davantage à chaque difficulté. Le bandeau en haut montre votre stock actuel pour savoir quelles histoires vous pouvez acheter.",
      treeTitle: "Arbre de compétences",
      treeDescription:
        "Chaque livre est un nœud de l'arbre. Débloquer une histoire accorde un bonus permanent, mais certaines branches demandent d'abord des prérequis ou plus de ressources.",
      tip: "Commencez par les nœuds accessibles du royaume Bibliothèque, puis ouvrez les autres branches au fil de vos expéditions.",
      gotIt: "Explorer la bibliothèque",
    },
    guidedStoryTutorial: {
      kicker: "Premier achat",
      description:
        "Vous avez récupéré juste assez de Pages pour débloquer l'Encyclopédie du Savoir. Cette histoire vous donnera +1 pioche sur toutes vos prochaines expéditions.",
    },
    bonus: {
      extraDraw: "+{{value}} pioche par tour",
      extraEnergyMax: "+{{value}} énergie max",
      extraInkMax: "+{{value}} encre max",
      inkPerCardChance:
        "+{{value}}% de chance de gagner de l'encre en jouant une carte",
      inkPerCardValue: "+{{value}} encre quand l'effet se déclenche",
      startingInk: "Commencez chaque combat avec +{{value}} Encre",
      startingBlock: "+{{value}} armure au début du combat",
      startingStrength: "+{{value}} force au début du combat",
      startingFocus:
        "+{{value}} Concentration au début du combat (+{{value}} à chaque gain d’Armure)",
      startingRegen: "Récupérez {{value}} PV au début du tour",
      firstHitDamageReduction: "Premier coup subi : -{{value}}% dégâts",
      extraHp: "+{{value}} PV max",
      extraHandAtStart: "+{{value}} carte en main de départ",
      firstInkDiscount:
        "Première carte jouée avec de l’Encre à chaque combat : {{value}} Encre de moins",
      costlyCardDiscount:
        "Première carte à 3 Énergie ou plus de chaque combat : {{value}} Énergie de moins",
      attackBonus: "+{{value}} dégâts des cartes Attaque",
      allyHp: "+{{value}} PV max pour vos alliés",
      allySlots_one: "+{{count}} place d’allié",
      allySlots_other: "+{{count}} places d’allié",
      unlockAllies_one: "Débloque les alliés ({{count}} place)",
      unlockAllies_other: "Débloque les alliés ({{count}} places)",
      startingGold: "+{{value}} or de départ à chaque expédition",
      extraCardRewardChoices:
        "+{{value}} choix de carte en récompense (hors boss)",
      relicDiscount: "{{value}}% de réduction sur les reliques",
      lootLuck: "+{{value}} qualité du butin",
      rewardRerolls_one: "+{{count}} relance de récompense par combat",
      rewardRerolls_other: "+{{count}} relances de récompenses par combat",
      eliteRelicChoices_one:
        "{{count}} relique de plus au choix après une élite",
      eliteRelicChoices_other:
        "{{count}} reliques de plus au choix après une élite",
      startingCardRemoval:
        "Au début de chaque expédition, vous pouvez retirer une carte de votre deck",
      startingItems_one:
        "Commencez chaque expédition avec {{count}} objet au hasard",
      startingItems_other:
        "Commencez chaque expédition avec {{count}} objets au hasard",
      startOptions_one: "+{{count}} option de départ proposée",
      startOptions_other: "+{{count}} options de départ proposées",
      realmChoices_one: "+{{count}} royaume au choix entre les étages",
      realmChoices_other: "+{{count}} royaumes au choix entre les étages",
      cardRefusalGold: "Refuser une récompense de cartes : +{{value}} or",
      unlockInkPower: "Débloque le pouvoir d'encre {{power}}",
      unlockPowerSlot: "Débloque le pouvoir de rang {{slot}}",
      healAfterCombat: "Récupérez {{value}} % de vos PV max après un combat",
      healAfterEliteOrBoss:
        "Récupérez {{value}} % de vos PV max après une victoire contre une élite ou un boss",
      healAfterCombatFlat: "Récupérez {{value}} PV après chaque combat",
      exhaustKeepChance:
        "{{value}}% de chance qu'une carte avec Épuisement ne soit pas épuisée (hors pouvoirs)",
      survivalOnce: "Survivez à 1 PV une fois par expédition",
      freeUpgradePerRun: "Améliorez une carte gratuitement à chaque expédition",
      startingUncommonCardChoice:
        "Commencez chaque expédition avec un choix parmi 3 cartes inhabituelles",
      startingRareCard:
        "Commencez chaque expédition avec une carte rare aléatoire",
    },
  },
  gameHub: {
    loading: "Chargement...",
    retry: "Réessayer",
    unknownError: "Impossible de charger les données du jeu.",
    failedToStart: "Impossible de lancer la partie : {{message}}",
  },
  collection: {
    title: "Collection",
    unlockedCount: "{{unlocked}}/{{total}} débloquées",
    cardSummary:
      "{{unlocked}} débloquées - {{locked}} bloquées - {{total}} cartes",
    relicSummary:
      "{{unlocked}} débloquées - {{locked}} bloquées - {{total}} reliques",
    backToLibrary: "Retour bibliothèque",
    startRun: "Commencer une expédition",
    tabs: {
      runOptions: "Options de départ",
      cards: "Cartes",
      relics: "Reliques",
    },
    allBiomes: "Tous les royaumes",
    allTypes: "Tous les types",
    attack: "Attaque",
    defenseSkill: "Défense (Compétence)",
    power: "Pouvoir",
    allOwnerships: "Toutes les origines",
    neutralOnly: "Neutres",
    characterTypedOnly: "Liées à un personnage",
    allRarities: "Toutes les raretés",
    bossRelicRarity: "Relique de boss",
    allStates: "Tous les états",
    unlocked: "Débloquée",
    locked: "Bloquée",
    searchPlaceholder: "Rechercher une carte...",
    searchRelicPlaceholder: "Rechercher une relique...",
    noCardsForFilters: "Aucune carte pour ces filtres.",
    noRelicsForFilters: "Aucune relique pour ces filtres.",
    energy: "énergie",
    neutralBadge: "Neutre",
    characterTypedBadge: "Liée à {{character}}",
    relicSourceBoss: "Source : boss {{boss}}",
    relicSourceGeneral: "Source : générale",
    whyLocked: "Pourquoi cette carte est bloquée",
    whyRelicLocked: "Pourquoi cette relique est bloquée",
    missingCondition: "Condition manquante",
    progress: "Progression",
    alwaysUnlocked: "Toujours débloquée",
    cardUnlock: {
      elites_one: "Vaincre {{count}} élite : {{biome}}",
      elites_other: "Vaincre {{count}} élites : {{biome}}",
      bosses_one: "Vaincre {{count}} boss : {{biome}}",
      bosses_other: "Vaincre {{count}} boss : {{biome}}",
      runs_one: "Terminer {{count}} expédition passée par : {{biome}}",
      runs_other: "Terminer {{count}} expéditions passées par : {{biome}}",
      withHero: "{{condition}} (avec {{hero}})",
      kills: "Vaincre {{enemy}} {{count}} fois",
      story: "Restaurer l’histoire « {{story}} »",
      goals: "{{progress}} objectifs",
    },
    relicUnlockBestGold: "Atteindre {{gold}} or sur une même expédition",
    relicUnlockDifficultyWins:
      "Gagner {{wins}} expédition(s) en difficulté {{difficulty}}",
    relicUnlockCharacterDifficultyWins:
      "Gagner {{wins}} expédition(s) en difficulté {{difficulty}} avec {{character}}",
    runConditions: {
      title: "Options de départ",
      summary:
        "{{unlocked}}/{{total}} débloquées - Expéditions : {{runs}} - Victoires : {{wins}}",
      unlockCondition: "Condition de déblocage",
      unlockRuns: "Terminer au moins {{runs}} expédition(s)",
      unlockWins: "Gagner au moins {{wins}} expédition(s)",
      unlockEnemyKills: "Vaincre {{enemy}} {{kills}} fois",
      unlockLootedCard: "Obtenir {{card}} au moins une fois",
      unlockRunsAndWins:
        "Terminer au moins {{runs}} expédition(s) et gagner {{wins}} expédition(s)",
    },
  },
  libraryKeys: {
    held_one: "{{count}} clé sur {{total}}",
    held_other: "{{count}} clés sur {{total}}",
    toFind: "Une clé à trouver",
  },
  scribeStory: {
    title: "Le Scribe Effacé",
    met_one: "{{count}} rencontre sur {{total}}",
    met_other: "{{count}} rencontres sur {{total}}",
    intro: "Relisez ici ce qu’il vous a raconté.",
    lastBoss: "Le boss final",
    censor: "Le Censeur",
    effectTitle: "Ce que vos réponses ont changé",
    effectNone: "{{boss}} garde tous ses PV.",
    effectWeaker: "{{boss}} a {{percent}} % de PV en moins.",
    effectStronger: "{{boss}} a {{percent}} % de PV en plus.",
    answers:
      "{{helped}} pour lui · {{taken}} pour vous · {{free}} sans rien donner ni prendre",
    door: "Le boss final attend derrière une porte à cinq serrures. Chaque difficulté gagnée donne une clé.",
    doorOpen:
      "Vous avez toutes les clés : après chaque victoire, la porte du boss final s’ouvre.",
    meeting: "Rencontre {{number}}",
    first:
      "Il écrit entre deux rayons de la Bibliothèque. Cherchez-le dans une salle d’événement, au premier étage.",
    next: "C’est la prochaine. Elle peut arriver dans une salle d’événement.",
    keys_one: "Il faut {{count}} clé.",
    keys_other: "Il faut {{count}} clés.",
    later: "Elle suit la rencontre {{number}}.",
    yourAnswer: "Votre réponse : {{answer}}",
    bossUnchanged: "Boss final inchangé",
    ending: "La fin de l’histoire",
  },
  bestiary: {
    title: "Bestiaire des royaumes",
    cardDossier: "Dossier : {{enemy}}",
    cardTrophy: "Trophée : {{enemy}}",
    discoveredCount: "{{discovered}}/{{total}} entrées découvertes",
    backToLibrary: "Retour bibliothèque",
    startRun: "Commencer une expédition",
    allBiomes: "Tous les royaumes",
    allTypes: "Tous les types",
    noEntries: "Aucune entrée pour ce filtre.",
    type: {
      NORMAL: "Normal",
      ELITE: "Élite",
      BOSS: "Boss",
    },
    state: {
      discovered: "Découverte",
      locked: "Verrouillée",
    },
    lockedName: "???",
    lockedLore: "Cette entrée sera révélée après votre première rencontre.",
    fromDifficulty: "Se montre à partir de la difficulté {{level}}.",
    stats: "Stats de base",
    hp: "PV",
    speed: "Vitesse",
    kills: "Victoires",
    bossRule: "Pour le battre :",
    loreTier: "Notice {{current}}/{{total}}",
    nextLoreAt: "prochaine notice à {{count}}",
  },
  runCondition: {
    select: {
      kicker: "Nouvelle expédition",
      title: "Choisissez une option de départ",
      subtitle: "Choisissez 1 option parmi {{count}}.",
      pickAction: "Choisir cette option",
    },
    bossStart: {
      name: "Bénédiction de {{boss}}",
      description: "Commencez l'expédition avec : {{bonus}}.",
      bonusFallback: "Bonus de départ du boss",
    },
    category: {
      LIGHT_BOON: "Petit avantage",
      BOON_WITH_DRAWBACK: "Avantage + malus",
      BONUS_CARD: "Carte bonus",
      GOOD_BAD_CARD: "Bonne + mauvaise carte",
      SPECIAL_RULE: "Règle spéciale",
      UNIQUE_MECHANIC: "Mécanique unique",
    },
    definitions: {
      vanilla_run: {
        name: "Sans modificateur",
        description: "Expédition classique, sans règle spéciale.",
      },
      quiet_pockets: {
        name: "Poches bien remplies",
        description: "Commencez avec +20 or.",
      },
      tempered_flesh: {
        name: "Chair tempérée",
        description: "Commencez avec +10 PV max.",
      },
      open_grimoire: {
        name: "Grimoire ouvert",
        description: "Ajoutez Sceau d'Archive au deck de départ.",
      },
      inked_beginning: {
        name: "Encre initiale",
        description:
          "Commencez chaque combat avec +2 encre et gagnez 10 or de départ.",
      },
      battle_manual: {
        name: "Manuel de bataille",
        description: "Améliorez 2 cartes aléatoires de votre deck de départ.",
      },
      packed_supplies: {
        name: "Ravitaillement",
        description:
          "Retirez 1 carte de départ aléatoire et ajoutez 1 carte aléatoire.",
      },
      curators_patronage: {
        name: "Patronage du conservateur",
        description:
          "Commencez avec la relique Sacoche de Préparation, mais perdez 12 PV max.",
      },
      fractured_archive: {
        name: "Archive fracturée",
        description:
          "Améliorez 3 cartes aléatoires, mais ajoutez 2 cartes Regret hantant à votre deck.",
      },
      severed_index: {
        name: "Index tronqué",
        description:
          "Retirez 2 cartes de départ aléatoires, puis ajoutez 1 carte rare aléatoire et améliorez 1 carte aléatoire.",
      },
      merciless_routes: {
        name: "Routes impitoyables",
        description:
          "Pas de marchands et un seul chemin, mais les récompenses de combat sont doublées.",
      },
      forbidden_contract: {
        name: "Contrat interdit",
        description:
          "Ajoutez Chapitre légendaire et 1 carte Regret hantant, mais perdez 6 PV max.",
      },
      single_path: {
        name: "Chemin unique",
        description:
          "Une seule option de salle à chaque étape. Améliorez 1 carte et gagnez 10 or de départ.",
      },
      eventful_routes: {
        name: "Routes agitées",
        description: "Pas de marchands, davantage de salles spéciales.",
      },
      battle_rite: {
        name: "Rite de guerre",
        description: "Commencez avec +1 Force, mais perdez 8 PV max.",
      },
      chaos_draft: {
        name: "Draft chaotique",
        description: "Le deck de départ est remplacé par 10 cartes aléatoires.",
      },
      boss_rush: {
        name: "Ruée vers les boss",
        description:
          "Chaque combat vous oppose à un boss. Ceux qui vous barrent la route sont affaiblis, le dernier de l'étage garde toute sa force. Les récompenses de combat sont doublées.",
      },
      veterans_oath: {
        name: "Voeu de Snokin",
        description:
          "Récupérez tous vos PV après chaque combat, mais perdez 30 PV max.",
      },
      ink_lender: {
        name: "Prêt d'encre",
        description:
          "Commencez chaque combat avec +2 encre et +1 encre par carte jouée, mais perdez 8 PV max.",
      },
      prepared_wards: {
        name: "Protections préparées",
        description: "Commencez avec la relique Ruban de garde.",
      },
      archivist_cache: {
        name: "Réserve d'archiviste",
        description:
          "Ajoutez 2 cartes aléatoires communes ou inhabituelles au deck de départ.",
      },
      rare_tithe: {
        name: "Offrande rare",
        description: "Ajoutez 1 carte rare aléatoire, mais perdez 14 PV max.",
      },
      surgical_cut: {
        name: "Coupe chirurgicale",
        description:
          "Retirez 2 cartes de départ aléatoires et améliorez 2 cartes aléatoires.",
      },
      quick_studies: {
        name: "Études éclair",
        description:
          "Améliorez 1 carte aléatoire et ajoutez 1 carte inhabituelle ou rare aléatoire.",
      },
      cursed_compendium: {
        name: "Compendium maudit",
        description:
          "Ajoutez 3 cartes communes ou inhabituelles aléatoires, mais aussi 1 carte Regret hantant à votre deck.",
      },
      crystal_loan: {
        name: "Prêt de cristal",
        description:
          "Commencez avec la relique Cristal d'énergie, améliorez 1 carte aléatoire, mais ajoutez 1 carte Regret hantant à votre deck.",
      },
      inkwell_bargain: {
        name: "Marché de l'encrier",
        description:
          "Commencez avec la relique Réservoir d'encrier, mais perdez 10 PV max.",
      },
      forged_lexicon: {
        name: "Lexique forgé",
        description:
          "Commencez avec la relique Lexique de bataille, mais ajoutez 1 carte Regret hantant à votre deck.",
      },
      isolated_trials: {
        name: "Épreuves isolées",
        description:
          "Un seul chemin à chaque salle, retirez 1 carte de départ, améliorez 1 carte et ajoutez 1 carte inhabituelle ou rare aléatoire.",
      },
      grim_shortcuts: {
        name: "Raccourcis funestes",
        description:
          "Un seul chemin, davantage de salles spéciales et +20 or de départ.",
      },
      fateful_manuscript: {
        name: "Manuscrit fatal",
        description:
          "Commencez avec +1 énergie max et +1 pioche par tour, mais ajoutez 2 cartes Regret hantant et perdez 12 PV max.",
      },
      infinite_mode: {
        name: "Mode infini",
        description:
          "Pas de limite d'étages. Aucune ressource de royaume. Après l'étage 3, les ennemis sont de plus en plus forts, et plus rien ne se débloque.",
      },
    },
  },
  runSetup: {
    inkReserve: "Réserve d’Encre : {{value}}",
    kicker: "Préparation de l'expédition",
    title: "Configurez votre expédition",
    subtitle:
      "Choisissez la difficulté, le type d'expédition, puis préparez vos options de départ avant d'entrer dans la première salle.",
    intro: {
      kicker: "Les archives brisées",
      previous: "Précédent",
      next: "Continuer",
      begin: "Préparer l'expédition",
      skip: "Passer le prologue",
      steps: {
        memory: {
          symbol: "✦",
          title: "Le Panlibrarium",
          text: "Le Panlibrarium conservait toutes les histoires jamais racontées. Puis une catastrophe a déchiré ses rayonnages : les récits ont été dispersés, leurs personnages corrompus et des mondes entiers ont commencé à s'effacer.",
        },
        mission: {
          symbol: "⌁",
          title: "Retrouver les histoires perdues",
          text: "Vous êtes l'un de ses derniers gardiens. Chaque expédition vous envoie dans un fragment de récit. Affrontez ce qui le retient prisonnier, récupérez ses pages, puis rapportez-les à la Bibliothèque pour reconstruire la mémoire du Panlibrarium.",
        },
        journey: {
          symbol: "→",
          title: "Chaque tentative compte",
          text: "Traversez les salles, choisissez vos combats et construisez un deck capable d'atteindre le boss du royaume. Une défaite met fin à l'expédition, mais les histoires retrouvées, les connaissances et certains déblocages vous préparent à revenir plus loin.",
        },
      },
      goals: {
        explore: {
          label: "Explorer",
          text: "Choisissez une route et survivez salle après salle.",
        },
        recover: {
          label: "Récupérer",
          text: "Gagnez cartes, reliques et fragments d'histoires.",
        },
        return: {
          label: "Rapporter",
          text: "Revenez à la Bibliothèque pour restaurer le Panlibrarium.",
        },
      },
    },
    firstRunTutorial: {
      kicker: "Première expédition",
      title: "Votre première partie",
      subtitle:
        "Un guide vous accompagne dans le premier combat. Vous pouvez garder les options de départ proposées.",
      steps: {
        chooseDifficulty:
          "Le premier niveau de difficulté, « Archiviste », est déjà choisi.",
        pickMode:
          "Sélectionnez Normal pour une expédition classique en 3 étages.",
        planRoute:
          "Touchez « Lancer l’expédition ». Sur la carte, touchez ensuite « Départ » pour entrer en combat.",
        planRoute_mouse:
          "Cliquez sur « Lancer l’expédition ». Sur la carte, cliquez ensuite sur « Départ » pour entrer en combat.",
        combatFlow:
          "En cinq gestes, le guide vous fait jouer votre premier tour : attaquer, vous protéger, utiliser l’Encre.",
        endOfRun:
          "Après une victoire, choisissez une carte à ajouter à votre deck, ou passez si vous n’en voulez aucune.",
      },
    },
    sections: {
      character: "Personnage",
      startingStoryCard: "Carte d’histoire",
      difficulty: "Difficulté",
      runType: "Type d'expédition",
      runCondition: "Option de départ",
      preGameOptions: "Options d'avant-partie",
    },
    startingStoryCardHint:
      "Une histoire restaurée vous laisse choisir 1 carte inhabituelle avant le départ.",
    selected: "Sélectionné",
    modeType: "Mode",
    modeLockedHint:
      "Le type d'expédition est verrouillé après la sélection d'une option de départ.",
    modeNormal: "Normal",
    modeNormalDescription:
      "Expédition classique en 3 étages, avec progression standard et ressources de fin d'expédition.",
    modeInfinite: "Infini",
    modeInfiniteDescription:
      "Pas de limite d'étages. Conçu pour grimper dans le classement. Aucune ressource de royaume. Après l'étage 3, les ennemis sont de plus en plus forts, et plus rien ne se débloque.",
    continue: "Lancer l'expédition",
    missingDifficulty: "Choisissez une difficulté.",
    missingStartingCard: "Choisissez votre carte d’histoire.",
    characterLocked: "Personnage verrouillé",
    unlockAtRuns: "Disponible après {{count}} parties",
    difficultyLocked: "Niveau verrouillé",
    lockedLevels_one: "{{count}} niveau verrouillé",
    lockedLevels_other: "{{count}} niveaux verrouillés",
    difficultyLockedHint: "Terminez le niveau précédent pour débloquer",
    difficultyResources: "Ressources : {{elite}} par élite, {{boss}} par boss",
    difficultyFirstWin: "+{{percent}} % à la première victoire de ce héros",
  },
  runDifficulty: {
    select: {
      kicker: "Difficulté",
      title: "Choisissez un niveau",
      subtitle: "Terminez un niveau pour débloquer le suivant.",
      pickAction: "Choisir cette difficulté",
    },
    levelLabel: "Niveau {{level}}",
    levels: {
      0: {
        chapter: "Chapitre I — Éveil",
        subtitle: "L'anomalie dans l'encre",
        name: "Archiviste",
        description: "Expérience standard, idéale pour découvrir le jeu.",
      },
      1: {
        chapter: "Chapitre II — Perturbation",
        subtitle: "Les Tomes se contaminent",
        name: "Veilleur",
        description:
          "Les ennemis deviennent un peu plus menaçants. Certains ennemis vont par deux et s’entraident.",
      },
      2: {
        chapter: "Chapitre III — Corruption",
        subtitle: "Les histoires se mélangent",
        name: "Conservateur",
        description:
          "La pression monte : les ennemis d’un même royaume forment des groupes qui s’entraident.",
      },
      3: {
        chapter: "Chapitre IV — Effacement",
        subtitle: "La Censure agit",
        name: "Restaurateur",
        description:
          "De nouveaux ennemis apparaissent dans chaque royaume. Les élites peuvent venir avec un renfort. Leurs intentions et celles des boss sont cachées tous les 3 tours. Davantage de contrôles.",
      },
      4: {
        chapter: "Chapitre V — Amnésie",
        subtitle: "Dernière chance",
        name: "Abyssal",
        description:
          "Les règles D3 restent actives. Certaines élites gagnent une attaque de plus. Les événements sont plus risqués. 3 % des dégâts des attaques traversent l’armure. Vous ne récupérez plus de PV entre les étages. En finale, le boss a 15 % de PV en plus et les ennemis infligent 15 % de dégâts de base en plus.",
      },
      5: {
        chapter: "Chapitre VI — L'Abîme",
        subtitle: "Il ne reste plus rien à perdre",
        name: "Mythique",
        description:
          "Règles D4 avec les bonus de finale portés à 25 %. Boss et élites commencent avec de l’armure. Les boss passent en phase 2 aux deux tiers de leurs PV, et leurs altérations augmentent de 1. Plus d’élites, un peu moins de soins et 75 % de chances de relique d’élite.",
      },
    },
  },
  map: {
    floorLabel: "Étage {{floor}}",
    choosePath: "Choisissez votre chemin",
    roomOf: "Salle {{current}} sur {{total}}",
    bossSuffix: "BOSS",
    devBossSelector: {
      kicker: "DEV Salle Boss",
      subtitle:
        "Remplace le prochain combat de boss en choisissant un royaume et l'un de ses boss.",
      biomeLabel: "Royaume",
      bossLabel: "Boss",
      plannedBoss: "Boss prévu dans la salle : {{boss}} ({{biome}})",
    },
    devShortcut: {
      kicker: "Raccourci DEV",
      subtitle: "Ignore le routing et saute directement à la salle du boss.",
      action: "Aller au boss",
    },
    relicBossSelector: {
      kicker: "Choix de Boss",
      subtitle:
        "Dépensez la charge de la relique pour choisir quel boss de ce royaume vous affrontez.",
      biomeLabel: "Royaume",
      bossLabel: "Boss",
      plannedBoss: "Boss prévu dans la salle : {{boss}} ({{biome}})",
      readyKicker: "Relique prête",
      readySubtitle:
        "Le Sceau du Chasseur n'a pas encore été utilisé. Vous pouvez le dépenser ici pour choisir le boss du royaume.",
      useAction: "Utiliser le Sceau du Chasseur",
      cancelAction: "Le garder pour plus tard",
    },
    elite: "Élite",
    enemyCount_one: "{{count}} ennemi",
    enemyCount_other: "{{count}} ennemis",
    combatPreview: {
      resourcesLabel: "Ressources",
      resourcesBonusHint: "Bonus au hasard : +1 autre royaume",
      resourcesBonusShort: "+1?",
    },
    floorComplete: "Étage terminé !",
    roomType: {
      COMBAT: "Combat",
      COMBAT_ELITE: "Élite",
      MERCHANT: "Marchand",
      SPECIAL: "Événement",
      SPECIAL_EVENT: "Événement",
      SPECIAL_HEAL: "Halte de repos",
      SPECIAL_UPGRADE: "Forge des marges",
      PRE_BOSS: "Antichambre",
    },
    short: {
      START: "Départ",
      COMBAT: "Combat",
      ELITE: "Élite",
      MERCHANT: "Marchand",
      EVENT: "Événement",
      HEAL: "Repos",
      UPGRADE: "Forge",
      PRE_BOSS: "Antichambre",
      BOSS: "Boss",
    },
    purpose: {
      MERCHANT: "Acheter ou retirer une carte",
      EVENT: "Une rencontre, un choix à faire",
      HEAL: "Se soigner, ou retirer une carte contre des PV",
      HEAL_HP:
        "PV {{current}} → {{after}} / {{max}}, ou retirer une carte contre {{cost}} PV",
      UPGRADE: "Améliorer une carte",
      PRE_BOSS: "Se soigner, améliorer une carte ou se battre",
    },
    state: {
      visited: "Visitée",
      open: "À portée",
      later: "Plus loin sur votre route",
      closed: "Hors d’atteinte",
    },
    bossRoom: "Boss",
    reward: {
      goldRange: "+{{min}} à {{max}} or",
      card: "Carte",
      cardOrRelic: "Carte ou relique",
      rareCard: "Carte rare",
      relicChoice: "Relique au choix",
      lastFight: "Dernier combat de l’expédition",
    },
    firstMapTutorial: {
      kicker: "Nouveau",
      title: "Choisissez votre chemin",
      description:
        "Explorez un événement, rendez visite au marchand ou affrontez une élite pour tenter de gagner une relique.",
      tip: "Vous commencerez le prochain combat avec au moins {{ink}} Encre : un pouvoir ou la version « Encre » d’une carte, à vous de choisir.",
      gotIt: "Compris",
    },
  },
  stories: {
    encyclopedie_du_savoir: {
      title: "Encyclopédie du Savoir",
      description:
        "Un traité exhaustif consignant les techniques de mémorisation rapide. +1 carte piochée par tour.",
    },
    traite_de_lenergie: {
      title: "Traité de l'Encre",
      description:
        "Un manuel sur la canalisation de l'encre. Commencez chaque combat avec 2 Encre.",
    },
    le_grand_livre_des_sorts: {
      title: "Le Grand Livre des Sorts",
      description:
        "Le grimoire interdit de la tradition russe. Ses marges cachent des chemins vers les récompenses les plus rares. +1 qualité du butin.",
    },
    saga_de_ragnar: {
      title: "Saga de Ragnar",
      author: "Anonyme",
      description:
        "Les exploits de Ragnar Lodbrok mis en vers. +1 Force au début de chaque combat.",
    },
  },
  cards: {
    heavy_strike: { name: "Coup de Pierre à Encre" },
    cleave: { name: "Déchirement de Page" },
    piercing_word: { name: "Mot perçant" },
    poison_quill: { name: "Plume empoisonnée" },
    mythic_blow: { name: "Chapitre Légendaire" },
    swift_slash: { name: "Tranche-Tome" },
    quick_feint: { name: "Feinte Scriptée" },
    bastion_crash: { name: "Étagère Effondrée" },
    venom_echo: { name: "Écho venimeux" },
    fortify: { name: "Sceau d'Archive" },
    scholars_focus: { name: "Concentration de l'érudit" },
    healing_script: { name: "Script de soin" },
    ink_flow: { name: "Flux d'encre" },
    adrenaline: { name: "Ruée d'Encre" },
    rage_of_ages: { name: "Rage des âges" },
    tome_strike: { name: "Frappe du tome" },
    double_strike: { name: "Script Double" },
    curse_word: { name: "Mot maudit" },
    final_chapter: { name: "Chapitre final" },
    vulnerability_hex: { name: "Maléfice de vulnérabilité" },
    meditation: { name: "Étude Silencieuse" },
    quick_recovery: { name: "Récupération de l'Index" },
    inked_sweep: { name: "Balayage d'encre" },
    brace: { name: "Volumes Empilés" },
    ink_surge: { name: "Afflux d'encre" },
    exploit_weakness: { name: "Marge Exposée" },
    iron_will: { name: "Résolution du Scribe" },
    dazed: { name: "Hébété" },
    ink_burn: {
      name: "Brûlure d'encre",
      rule: "Quand vous la piochez, perdez 1 Encre.",
    },
    torn_index: {
      name: "Index déchiré",
      rule: "Quand vous la piochez, la prochaine carte jouable piochée ce tour est gelée.",
    },
    smudged_lens: {
      name: "Lentille maculée",
      rule: "Quand vous la piochez, piochez 1 carte de moins au prochain tour.",
    },
    hexed_parchment: {
      name: "Parchemin maudit",
      rule: "Quand vous la piochez, vos cartes coûtent 1 de plus ce tour.",
    },
    haunting_regret: {
      name: "Regret hantant",
      rule: "Quand vous la piochez, la prochaine carte piochée ce tour va à la défausse.",
    },
    herald_soul: {
      name: "Âme du Héraut",
      rule: "Le Héraut de Koschei ne se soigne plus et devient Vulnérable.",
    },
    binding_curse: {
      name: "Malédiction de lien",
      rule: "Quand vous la piochez, une carte jouable au hasard de votre main est gelée ce tour.",
    },
    echo_curse: {
      name: "Malédiction d'écho",
      rule: "Quand vous la piochez, ajoute 1 « Hébété » (injouable) à la défausse.",
    },
    shrouded_omen: {
      name: "Présage voilé",
      rule: "Tant qu’elle est en main, les intentions des ennemis sont cachées.",
    },
    berserker_charge: { name: "Charge berserker" },
    shield_wall: { name: "Mur de boucliers" },
    rune_strike: { name: "Frappe runique" },
    mjolnir_echo: { name: "Écho de Mjolnir" },
    saga_of_blood: { name: "Saga du sang" },
    valkyries_dive: { name: "Plongeon de la Valkyrie" },
    olympian_guard: { name: "Garde olympienne" },
    gorgons_gaze: { name: "Regard de Gorgone" },
    labyrinth: { name: "Labyrinthe" },
    heros_challenge: { name: "Défi du héros" },
    olympian_cleave: { name: "Entaille olympienne" },
    anubis_strike: { name: "Frappe d'Anubis" },
    canopic_ward: { name: "Protection canopique" },
    pharaohs_curse: { name: "Malédiction du pharaon" },
    eye_of_ra: { name: "Œil de Râ" },
    sand_whip: { name: "Fouet de sable" },
    solar_hymn: { name: "Hymne solaire" },
    forbidden_whisper: { name: "Murmure interdit" },
    madness_spike: { name: "Pointe de folie" },
    void_shield: { name: "Bouclier du vide" },
    starborn_omen: { name: "Présage astral" },
    void_touch: { name: "Toucher du vide" },
    eldritch_pact: { name: "Pacte occulte" },
    obsidian_jab: { name: "Estoc d'obsidienne" },
    sun_ritual: { name: "Rituel du soleil" },
    blood_offering: { name: "Offrande de sang" },
    jaguar_pounce: { name: "Bond du jaguar" },
    eclipse_vow: { name: "Vœu d'éclipse" },
    jaguars_blood: { name: "Sang du jaguar" },
    thorn_slash: { name: "Entaille épineuse" },
    druids_breath: { name: "Souffle du druide" },
    ancient_grove: { name: "Bosquet ancien" },
    faerie_fire: { name: "Feu féerique" },
    wild_gale: { name: "Rafale sauvage" },
    frost_nail: { name: "Griffe de givre" },
    iron_samovar: { name: "Samovar de fer" },
    bear_claw: { name: "Griffe d'ours" },
    permafrost_ward: { name: "Protection de pergélisol" },
    ancestral_drum: { name: "Tambour ancestral" },
    trickster_snare: { name: "Piège du filou" },
    griot_legacy: { name: "Héritage des conteurs" },
    spirit_drum: { name: "Tambour spirituel" },
    anansis_web: { name: "Toile d'Anansi" },
    annotated_thesis: { name: "Thèse annotée" },
    forbidden_appendix: { name: "Annexe interdite" },
    index_of_echoes: { name: "Index des échos" },
    redacted_blast: { name: "Explosion censurée" },
    curator_pact: { name: "Pacte du conservateur" },
    // VIKING — Scribe
    iron_verse: { name: "Vers de Fer" },
    frost_rune_shield: { name: "Rune de Givre" },
    scald_cry: { name: "Cri du Scalde" },
    rune_storm: { name: "Tempête Runique" },
    battle_inscription: { name: "Inscription de Bataille" },
    odin_script: { name: "Runes d'Odin" },
    epic_saga: { name: "Épopée" },
    // VIKING — Bibliothécaire
    nordic_treatise: { name: "Traité Nordique" },
    rune_curse: { name: "Malédiction Runique" },
    saga_archive: { name: "Archive des Sagas" },
    norn_prophecy: { name: "Prophétie des Nornes" },
    ancient_ward: { name: "Protection Ancestrale" },
    saga_keeper: { name: "Gardienne des Sagas" },
    valhalla_codex: { name: "Codex du Valhalla" },
    // GREEK — Scribe
    logos_strike: { name: "Frappe Logos" },
    philosophers_quill: { name: "Plume du Philosophe" },
    epic_simile: { name: "Comparaison Épique" },
    hermes_dash: { name: "Élan d'Hermès" },
    written_prophecy: { name: "Prophétie Écrite" },
    titans_wrath: { name: "Colère des Titans" },
    ares_verse: { name: "Vers d'Arès" },
    olympian_scripture: { name: "Écriture Olympienne" },
    // GREEK — Bibliothécaire
    oracle_scroll: { name: "Parchemin de l'Oracle" },
    shield_of_athena: { name: "Bouclier d'Athéna" },
    sphinx_riddle: { name: "Énigme du Sphinx" },
    apollos_archive: { name: "Archives d'Apollon" },
    labyrinth_trap: { name: "Piège du Labyrinthe" },
    pythian_codex: { name: "Codex de Pythie" },
    fates_decree: { name: "Décret des Moires" },
    // EGYPTIAN — Scribe
    hieroglyph_strike: { name: "Frappe Hiéroglyphe" },
    sacred_papyrus: { name: "Papyrus Sacré" },
    spell_inscription: { name: "Inscription de Sort" },
    book_of_ra: { name: "Livre de Râ" },
    sacred_ink_burst: { name: "Jaillissement d'Encre Sacrée" },
    scribes_judgment: { name: "Jugement de l’Ibis" },
    // EGYPTIAN — Bibliothécaire
    death_scroll: { name: "Parchemin de Mort" },
    mummy_ward: { name: "Garde de Momie" },
    plague_of_words: { name: "Plaie de Mots" },
    osiris_archive: { name: "Archives d'Osiris" },
    funerary_rite: { name: "Rite Funéraire" },
    desert_wisdom: { name: "Papyrus du Désert" },
    embalmed_tome: { name: "Tome Embaumé" },
    book_of_the_dead: { name: "Livre des Morts" },
    // LOVECRAFTIAN — Scribe
    void_quill: { name: "Plume du Néant" },
    cursed_inscription: { name: "Inscription Maudite" },
    black_page: { name: "Page Noire" },
    forbidden_verse: { name: "Vers Interdit" },
    eldritch_script: { name: "Écriture Abyssale" },
    necrotic_words: { name: "Mots Nécrotiques" },
    void_scripture: { name: "Écriture du Néant" },
    // LOVECRAFTIAN — Bibliothécaire
    sealed_tome: { name: "Tome Scellé" },
    library_horror: { name: "Horreur Bibliothécaire" },
    readers_pact: { name: "Pacte du Lecteur" },
    forbidden_index: { name: "Index Interdit" },
    void_librarian: { name: "Bibliothécaire du Néant" },
    necronomicon_page: { name: "Page du Nécronomicon" },
    cosmic_archive: { name: "Archives Cosmiques" },
    // AZTEC — Scribe
    obsidian_quill: { name: "Plume d'Obsidienne" },
    codex_strike: { name: "Frappe du Codex" },
    sacrificial_word: { name: "Mot Sacrificiel" },
    xipe_shield: { name: "Bouclier de Xipe" },
    sun_codex: { name: "Codex Solaire" },
    hummingbird_strike: { name: "Frappe du Colibri" },
    blood_codex: { name: "Codex de Sang" },
    // AZTEC — Bibliothécaire
    calendric_ward: { name: "Garde du Calendrier" },
    poison_herb: { name: "Herbe Sacrée" },
    star_chart: { name: "Carte des Étoiles" },
    quetzal_shield: { name: "Bouclier de Quetzal" },
    temple_archive: { name: "Archives du Temple" },
    obsidian_ward: { name: "Malédiction d'Obsidienne" },
    feathered_serpent: { name: "Serpent à Plumes" },
    // CELTIC — Scribe
    kells_strike: { name: "Frappe de Kells" },
    bardic_verse: { name: "Vers du Barde" },
    illuminated_shield: { name: "Bouclier Enluminé" },
    iron_bard: { name: "Barde de Fer" },
    triquetra_mark: { name: "Marque de la Triquètre" },
    ogham_inscription: { name: "Inscription Oghamique" },
    celtic_illumination: { name: "Enluminure Celtique" },
    green_man_verse: { name: "Vers de l'Homme Vert" },
    // CELTIC — Bibliothécaire
    herb_lore: { name: "Connaissance des Herbes" },
    fairy_veil: { name: "Voile des Fées" },
    morrigan_curse: { name: "Malédiction de la Morrigane" },
    cauldron_lore: { name: "Savoir du Chaudron" },
    selkie_song: { name: "Chant des Selkies" },
    ancient_manuscript: { name: "Manuscrit Ancien" },
    world_tree: { name: "L'Arbre Monde" },
    // RUSSIAN — Scribe
    byliny_verse: { name: "Vers de Bylina" },
    bogatyr_strike: { name: "Frappe du Bogatyr" },
    winter_inscription: { name: "Inscription d'Hiver" },
    blizzard_verse: { name: "Vers du Blizzard" },
    firebird_script: { name: "Écriture de l'Oiseau de Feu" },
    baba_yaga_deal: { name: "Marché de Baba Yaga" },
    koschei_strike: { name: "Frappe de Koschei" },
    folk_epic: { name: "Épopée Populaire" },
    // RUSSIAN — Bibliothécaire
    fur_binding: { name: "Reliure de Fourrure" },
    folk_curse: { name: "Malédiction Folklorique" },
    matryoshka_lore: { name: "Savoir Matriochka" },
    snowstorm_trap: { name: "Piège de Blizzard" },
    leshy_ward: { name: "Garde du Leshiy" },
    zhar_ptitsa: { name: "Zhar-Ptitsa" },
    folklore_archive: { name: "Archives du Folklore" },
    frost_witch: { name: "Sorcière de Givre" },
    // AFRICAN — Scribe
    drum_strike: { name: "Battement du Griot" },
    war_dance: { name: "Chant de Bataille" },
    ink_of_ancestors: { name: "Encre des Ancêtres" },
    griot_strike: { name: "Frappe du Conteur" },
    anansi_tale: { name: "Conte d'Anansi" },
    buffalo_charge: { name: "Épopée des Savanes" },
    ancestral_verse: { name: "Vers Ancestral" },
    sunbird_power: { name: "Script de l'Oiseau Solaire" },
    // AFRICAN — Bibliothécaire
    spider_web: { name: "Toile du Savoir" },
    baobab_shield: { name: "Codex du Baobab" },
    healing_rhythm: { name: "Chant de la Gardienne" },
    oral_history: { name: "Histoire Orale" },
    trickster_lore: { name: "Sagesse du Filou" },
    ancestor_archive: { name: "Archives Ancestrales" },
    cosmic_spider: { name: "Codex d'Anansi" },
    written_order: { name: "Ordre écrit" },
    guard_oath: { name: "Serment du garde" },
    road_companion: { name: "Compagnon de route" },
    paper_reinforcement: { name: "Renfort de papier" },
    common_charge: { name: "Charge commune" },
    ink_overflow: { name: "Débordement" },
    blotting_paper: { name: "Buvard" },
    venomous_ashes: { name: "Cendres vénéneuses" },
    scriptorium: { name: "Le Scriptorium" },
    blood_drum: { name: "Tambour de sang" },
    alembic: { name: "L’Alambic" },
    tottering_pile: { name: "La Pile branlante" },
    herbarium: { name: "Herbier" },
    bankruptcy: { name: "Banqueroute" },
    book_pyre: { name: "Bûcher des livres" },
    misfortune_collection: { name: "Collection de malheurs" },
    bramble_hedge: { name: "Roncier" },
    travel_journal: { name: "Carnet de voyage" },
    lectern: { name: "Le Pupitre" },
    storytellers_table: { name: "La Table du conteur" },
    palimpsest: { name: "Palimpseste" },
    great_work: { name: "Le Grand Œuvre" },
    griot_choir: { name: "Chœur" },
    last_couplet: { name: "Dernier Couplet" },
    living_archive: { name: "Archive vivante" },
    last_page: { name: "Dernière page" },
    ink_stain: { name: "Tache" },
    ink_on_credit: { name: "Encre à crédit" },
    empty_page: { name: "Page blanche" },
    heads_or_tails: { name: "Pile ou face" },
    all_or_nothing: { name: "Tout ou rien" },
    strike: { name: "Frappe" },
    defend: { name: "Défense" },
    recursive_scratch: { name: "Griffure Récursive" },
    eagle_knight_sun_dive: { name: "Plongeon Solaire" },
    eagle_knight_solar_ascent: { name: "Ascension Solaire" },
    eagle_knight_solar_verdict: { name: "Verdict Solaire" },
  },
  usableItems: {
    potion_damage: {
      name: "Potion de dégâts",
      description: "Inflige 14 dégâts à un ennemi.",
    },
    potion_block: {
      name: "Potion de bouclier",
      description: "Gagne 12 armure.",
    },
    potion_ink: {
      name: "Fiole d'encre claire",
      description: "Gagne 3 Encre.",
    },
    potion_focus: {
      name: "Tonique de concentration",
      description: "Gagne 2 Concentration.",
    },
    potion_strength: {
      name: "Philtre de vigueur",
      description: "Gagne 2 Force.",
    },
    potion_draw: {
      name: "Infusion de notes",
      description: "Pioche 3 cartes.",
    },
    potion_energy: {
      name: "Élixir d'élan",
      description: "Gagne 1 Énergie.",
    },
    potion_poison: {
      name: "Fiole de venin",
      description: "Applique 8 Poison à un ennemi.",
    },
    potion_bleed: {
      name: "Ampoule écarlate",
      description: "Applique 8 Saignement à un ennemi (4 tours).",
    },
    potion_weakness: {
      name: "Brume pâle",
      description: "Applique 3 Faible à un ennemi.",
    },
    potion_vulnerable: {
      name: "Solvant de marge",
      description: "Applique 3 Vulnérable à un ennemi.",
    },
    potion_guardian: {
      name: "Baume de garde",
      description: "Gagne 8 Armure et 1 Épine.",
    },
  },
  gameCard: {
    retained: "Conservée",
    energyDebt: "Dette : {{value}} Énergie à rembourser aux prochains tours",
    type: {
      ATTACK: "Attaque",
      SKILL: "Compétence",
      POWER: "Pouvoir",
      STATUS: "Statut",
      CURSE: "Malédiction",
    },
    upgradeChange: {
      cost: "Coût en énergie {{from}} → {{to}}",
      added: "+ {{text}}",
      removed: "N’a plus : {{text}}",
      inked: "Encre : {{text}}",
    },
    rarity: {
      STARTER: "Départ",
      COMMON: "Commun",
      UNCOMMON: "Inhabituel",
      RARE: "Rare",
    },
    labels: {
      normal: "Normal",
      noInk: "Sans encre",
      inked: "Encre",
      ink: "Encre",
      current: "Actuelle",
      upgraded: "Améliorée",
      gazed: "Regard −{{value}} PV",
      called: "Appelée",
      squeezed: "Serrée",
      winded: "Vent +{{value}}",
      petrified: "Pétrifiée",
      frozen: "Gelée",
      webbed: "Piégée",
      neutral: "Neutre",
      redaction: {
        COST: "Coût +1",
        TEXT: "Version de base",
      },
    },
    costReduction: {
      ENEMY_DOT:
        "Coûte 1 Énergie de moins par tranche de {{step}} Poison et Saignement sur l’ennemi le plus atteint (min. 1)",
      ARCHIVE_MOVE:
        "Coûte 1 Énergie de moins par carte archivée ou récupérée ce tour (min. 1)",
      ALLY: "Coûte 1 Énergie de moins avec un allié",
      REFRAIN: "Coûte 1 Énergie de moins par Refrain fermé ce combat (min. 1)",
      ARCHIVED_TURN:
        "Coûte 1 Énergie de moins chaque fois qu’elle a été archivée ce combat (min. 1)",
      UPGRADED_IN_HAND:
        "Coûte 1 Énergie de moins par autre carte améliorée en main (min. 1)",
    },
    energyOnCredit: "L’Énergie manquante est due au prochain tour",
    effect: {
      damage: "Inflige {{value}} dégâts",
      damageAll: "Inflige {{value}} dégâts à tous les ennemis",
      damageEqualBlock: "Inflige des dégâts égaux à votre armure",
      damageTimesBlock: "Inflige {{value}} fois votre armure en dégâts",
      damagePerTargetBlock:
        "Inflige {{value}} dégâts par point d'armure de la cible",
      damagePerDebuff: "Inflige {{value}} dégâts par {{buff}} sur la cible",
      damageIfTargetHasDebuff:
        "Si la cible a déjà {{buff}}, inflige {{value}} dégâts",
      damagePerThisCardPlayed:
        "Inflige {{value}} dégâts supplémentaires pour chaque fois que cette carte a été jouée ce combat",
      damagePerCurrentInk:
        "Inflige {{value}} dégâts par encre actuelle, puis retire toute votre encre",
      damagePerClogInDiscard:
        "Inflige {{value}} dégâts par statut/malédiction dans votre défausse",
      damagePerExhaustedCard:
        "Inflige {{value}} dégâts par carte dans votre pile d'épuisement",
      playerDrawBonus:
        "+{{value}} par carte piochée via vos cartes ou pouvoirs ce tour, jusqu’à {{limit}} cartes",
      archiveBonus:
        "+{{value}} si vous avez archivé une carte ou récupéré une carte des archives ou de la défausse ce tour",
      damagePerDrawnThisTurn:
        "Inflige {{value}} dégâts par carte piochée ce tour",
      damagePerDotStacks:
        "Inflige {{value}} dégâts par cumul de Poison et Saignement sur la cible",
      damageBonusIfUpgradedInHand:
        "Si vous avez une autre carte améliorée en main : +{{value}} dégâts",
      block: "Gagne {{value}} armure",
      blockAll: "Vous et vos alliés gagnez {{value}} armure",
      blockPerCurrentInk:
        "Gagne {{value}} armure par encre actuelle, puis retire toute votre encre",
      blockPerDebuff: "Gagne {{value}} armure par {{buff}} sur les ennemis",
      blockPerDebuffLimited:
        "Gagne {{value}} armure par {{buff}} sur les ennemis (max. {{limit}})",
      blockPerExhaustedCard:
        "Gagne {{value}} armure par carte dans votre pile d'épuisement",
      applyBuffPerExhaustedCard:
        "Gagne {{value}} {{buff}} par carte dans votre pile d'épuisement",
      applyBuffPerDebuff:
        "Gagne {{value}} {{buff}} par {{scalingBuff}} sur les ennemis",
      strengthOnInkSpent:
        "Une fois par tour, quand vous dépensez de l’Encre, gagnez {{value}} Force",
      retriggerThornsOnWeakAttack:
        "Quand un ennemi Affaibli vous attaque, vos Épines se déclenchent {{value}} fois de plus ce combat",
      heal: "Soigne {{value}} PV",
      loseHp: "Perd {{value}} PV",
      draw_one: "Pioche {{count}} carte",
      draw_other: "Pioche {{count}} cartes",
      doublePoison: "Double le Poison de la cible",
      triplePoison: "Triple le Poison de la cible",
      gainEnergy: "Gagne {{value}} énergie",
      gainInk: "Gagne {{value}} encre",
      gainStrength: "Gagne {{value}} Force",
      gainFocus: "Gagne {{value}} Concentration",
      applyDebuff: "Applique {{value}} {{buff}}",
      forTurns_one: "{{text}} ({{count}} tour)",
      forTurns_other: "{{text}} ({{count}} tours)",
      applyDebuffAll: "Applique {{value}} {{buff}} à tous les ennemis",
      applyBuff: "Gagne {{value}} {{buff}}",
      nextCardDoubleDamage:
        "Double les dégâts de la prochaine carte qui en inflige",
      rhythmRewardAttack:
        "Rythme (juste après une Compétence) : {{value}} Encre, Refrain +1",
      rhythmRewardSkill:
        "Rythme (juste après une Attaque) : {{value}} Encre, Refrain +1",
      takeEnergyDebt:
        "Emprunte {{value}} Énergie maintenant ; rembourse-la au début des prochains tours",
      copyLastCardToHand:
        "Ajoute en main une copie non améliorée de la dernière carte jouée, sauf si elle copiait aussi",
      copyNamedCardToHand: "Copie {{card}} en main, sans amélioration",
      copyNoCardToHand:
        "Aucune carte à copier : jouez-en d'abord une qui ne copie pas",
      topdeckFromDiscard:
        "Place une carte aléatoire de la défausse au sommet de la pioche",
      archiveAndDraw:
        "Archive une autre carte au hasard (elle revient améliorée au prochain tour), puis pioche {{value}}",
      revealAndReverseTop:
        "Révèle et inverse les {{value}} prochaines cartes de votre pioche",
      emptyDrawPileBlock: "Si votre pioche est vide, gagne {{value}} Armure",
      propagateDotOne:
        "Propage le Poison et le Saignement de la cible aux ennemis qui en ont moins",
      propagateDotHalf:
        "Propage la moitié du Poison et du Saignement de la cible aux ennemis qui en ont moins",
      propagateDot:
        "Propage {{value}} fois le Poison et le Saignement de la cible aux ennemis qui en ont moins",
      exactEnergyReward:
        "Si votre Énergie est à 0 après le paiement de cette carte, gagne {{value}} Armure",
      exactInkReward:
        "Si votre Encre est à 0 à la résolution de cet effet, gagne {{value}} Énergie",
      drainInk: "Retire {{value}} encre",
      allyActs: "Un allié agit aussitôt",
      allyActsOrBlock:
        "Un allié agit aussitôt. Sans allié : {{value}} armure de plus",
      allyGuard:
        "Un allié prend le prochain coup à votre place. Sans allié : {{value}} armure de plus",
      callFamiliar:
        "Sans allié : appelle un Familier de {{value}} PV pour ce combat. Sinon, soigne {{value}} PV à l’allié le plus blessé",
      sendAllyAway:
        "Un allié quitte ce combat : gagne {{value}} énergie et pioche 3 cartes. Sans allié : perd 6 PV et gagne {{alone}} énergie",
      inkStain:
        "Verse toute votre encre : dans 2 tours, la cible subit {{value}} dégâts par encre versée",
      inkDebt: "Au prochain tour, perd {{value}} encre",
      blockIfNoInk: "Si votre encre est à 0, gagne {{value}} armure de plus",
      coinFlip:
        "Une chance sur deux : {{value}} dégâts, ou {{damage}} dégâts et {{energy}} énergie",
      doubleDot: "Double le Poison et le Saignement de la cible",
      doubleDotAll: "Double le Poison et le Saignement des ennemis",
      exhaust: "Épuisement",
      exhaustAtEndOfTurn: "S'épuise en fin de tour",
      unplayable: "Injouable",
      addToDraw: "Ajoute une carte à la pioche",
      addNamedToDraw: "Ajoute {{value}} {{card}} à la pioche",
      addNamedToDiscard: "Ajoute {{value}} {{card}} à la défausse",
      unplayableCard: "{{card}} (injouable)",
      addToDrawCount_one: "Ajoute {{count}} carte à la pioche",
      addToDrawCount_other: "Ajoute {{count}} cartes à la pioche",
      addThisCardToDraw_one:
        "Ajoute {{count}} copie non améliorée de cette carte à votre pioche",
      addThisCardToDraw_other:
        "Ajoute {{count}} copies non améliorées de cette carte à votre pioche",
      addToDiscard: "Ajoute une carte à la défausse",
      addToDiscardCount_one: "Ajoute {{count}} carte à la défausse",
      addToDiscardCount_other: "Ajoute {{count}} cartes à la défausse",
      addThisCardToDiscard_one:
        "Ajoute {{count}} copie non améliorée de cette carte à votre défausse",
      addThisCardToDiscard_other:
        "Ajoute {{count}} copies non améliorées de cette carte à votre défausse",
      moveRandomNonClogDiscardToHandOne:
        "Reprend en main une carte au hasard de la défausse (sauf Statut, Malédiction ou même effet)",
      moveRandomNonClogDiscardToHand:
        "Reprend en main {{value}} cartes au hasard de la défausse (sauf Statut, Malédiction ou même effet)",
      freezeHandCards: "Gèle {{value}} carte(s)",
      retainCardsOne:
        "Conserve une autre carte aléatoire en main jusqu’au prochain tour",
      retainCards:
        "Conserve {{value}} autre(s) carte(s) aléatoire(s) en main jusqu’au prochain tour",
      nextDrawToDiscardThisTurn:
        "Votre prochaine pioche va en défausse ce tour-ci",
      disableInkPowerThisTurn:
        "Désactive le pouvoir d'encre {{power}} ce tour-ci",
      increaseCardCostThisTurn: "Les cartes coûtent +{{value}} ce tour-ci",
      increaseCardCostNextTurn:
        "Les cartes coûtent +{{value}} au prochain tour",
      reduceDrawThisTurn: "Pioche -{{value}} ce tour-ci",
      reduceDrawNextTurn: "Pioche -{{value}} au prochain tour",
      forceDiscardRandom: "Défausse {{value}} carte(s) aléatoire(s)",
      whenRandomlyDiscarded:
        "Si cette carte est défaussée aléatoirement : {{effects}}",
      upgradeRandomCardInHand: "Améliore une carte aléatoire en main",
      upgradeRandomCardsInHand: "Améliore {{value}} cartes aléatoires en main",
    },
  },
  keyword: {
    ARCHIVE: {
      label: "Archiver",
      description:
        "La carte quitte votre main pour ce tour. Elle revient au début du prochain, améliorée jusqu’à la fin du combat.",
    },
    PROPAGATE: {
      label: "Propager",
      description:
        "Les charges ne s’ajoutent pas. Exemple avec 4 Saignement propagés : un ennemi qui en a 1 passe à 4, un ennemi qui en a 6 garde 6.",
    },
  },
  buff: {
    durationNote_one: "Dure {{count}} tour.",
    durationNote_other: "Dure {{count}} tours.",
    POISON: {
      label: "Poison",
      description:
        "En fin de tour, inflige 1 dégât par cumul sans tenir compte de l'armure, puis perd 1 cumul.",
    },
    WEAK: {
      label: "Faible",
      description:
        "Réduit les dégâts infligés de 25 %, quel que soit le nombre : seule la durée compte.",
    },
    VULNERABLE: {
      label: "Vulnérable",
      description:
        "Augmente les dégâts subis de 50 %, quel que soit le nombre : seule la durée compte.",
    },
    STUN: {
      label: "Étourdi",
      description: "Passe son prochain tour.",
    },
    STUN_IMMUNITY: {
      label: "Anti-stun",
      description: "Ne peut pas être étourdi ce tour-ci.",
    },
    STRENGTH: {
      label: "Force",
      description: "Augmente tous les dégâts infligés de {{stacks}}.",
    },
    FOCUS: {
      label: "Concentration",
      description: "Augmente l'armure gagnée de {{stacks}}.",
    },
    THORNS: {
      label: "Épines",
      description: "Inflige {{stacks}} dégâts aux attaquants.",
    },
    BLEED: {
      label: "Saignement",
      description:
        "En fin de tour, inflige 1 dégât par cumul sans tenir compte de l'armure. Ne diminue pas. En remettre ajoute les cumuls et relance la durée.",
    },
    WARD: {
      label: "Garde",
      description: "Annule le prochain dégât subi.",
    },
    EXHAUST_ENERGY: {
      label: "Flux de braise",
      description:
        "Chaque fois qu'une de vos cartes est épuisée, gagnez 1 énergie.",
    },
    POISON_BURST: {
      label: "Rite venimeux",
      description:
        "Chaque fois que vos cartes appliquent 6 Poison au total, inflige 5 dégâts à tous les ennemis.",
    },
    STONEBOUND: {
      label: "Pétrifié",
      description: "Ne peut pas gagner d'armure.",
    },
  },
  ally: {
    stats: "{{hp}} PV · Vitesse {{speed}}",
    persistence:
      "Un allié garde ses blessures d’un combat à l’autre. S’il meurt, vous le perdez pour cette expédition.",
    summoned: "Appelé par une carte : il repart à la fin du combat.",
    lost: "Allié mort : {{name}} quitte votre expédition.",
  },
  reward: {
    victory: "Victoire !",
    gold: "Or",
    step: "Récompense {{current}} sur {{total}}",
    chooseRareCard: "Choisissez une carte rare",
    chooseCard: "Choisissez une carte",
    skipCard: "Passer la carte",
    skipForGold: "{{label}} (+{{gold}} or)",
    cardPicked: "Carte ajoutée au deck.",
    chooseOne: "Choisissez une seule récompense",
    noRewardChoices: "Aucune récompense disponible.",
    chooseCardToAdd: "Choisissez une carte à ajouter à votre deck :",
    pickThisCard: "Choisir cette carte",
    pickThisRelic: "Choisir cette relique",
    pickThisAlly: "Choisir cet allié",
    pickThisBonus: "Choisir ce bonus",
    costlyCard: "Vous avez {{energy}} Énergie par tour.",
    compact: {
      listLabel: "Cartes proposées",
      cost: "{{energy}} Énergie",
      costWithInk: "{{energy}} Énergie et {{ink}} Encre",
      inked: "Version encrée : {{cost}} Encre",
      noInk: "Pas de version encrée",
      optionLabel:
        "{{name}}, {{cost}}. {{effect}}. {{ink}}. Ouvrir le détail pour choisir.",
    },
    continue: "Continuer",
    skip: "Passer",
    reroll: "Relancer",
    vitality: "Vitalité",
    maxHp: "PV max",
    maxHpDescription: "Augmente votre santé maximale de façon permanente",
    ally: "Allié",
    firstRewardTutorial: {
      kicker: "Première victoire",
      title: "Choisissez une carte, ou passez",
      description:
        "La carte rejoint votre deck pour toute l’expédition. « Passer » est aussi un bon choix : un petit deck pioche plus souvent ses meilleures cartes.",
      tip: "Les Pages se dépensent dans la Bibliothèque, entre deux expéditions, contre des bonus permanents.",
      gotIt: "Compris",
    },
    foundItem: "Objet trouvé :",
    forLibrary: "Pour la Bibliothèque :",
    target: {
      allEnemies: "tous les ennemis",
      lowestHpEnemy: "ennemi avec le moins de PV",
      allyPriority: "allié prioritaire",
      self: "soi-même",
      player: "joueur",
    },
    effect: {
      damage: "dégâts {{value}}",
      damageEqualBlock: "dégâts égaux à votre armure",
      damagePerDebuff: "dégâts {{value}} par {{buff}}",
      damageIfTargetHasDebuff: "si la cible a déjà {{buff}} : dégâts {{value}}",
      damagePerThisCardPlayed:
        "dégâts {{value}} par fois où cette carte a été jouée ce combat",
      damagePerCurrentInk: "dégâts {{value}} par encre actuelle, retire tout",
      damagePerClogInDiscard:
        "dégâts {{value}} par statut ou malédiction en défausse",
      damagePerExhaustedCard: "dégâts {{value}} par carte épuisée",
      damagePerDrawnThisTurn: "dégâts {{value}} par carte piochée ce tour",
      damageBonusIfUpgradedInHand:
        "si vous avez une autre carte améliorée en main : +{{value}} dégâts",
      heal: "soin {{value}}",
      block: "armure {{value}}",
      blockPerCurrentInk: "armure {{value}} par encre actuelle, retire tout",
      blockPerDebuff: "armure {{value}} par {{buff}}",
      blockPerExhaustedCard: "armure {{value}} par carte épuisée",
      applyBuffPerExhaustedCard: "gagne {{value}} {{buff}} par carte épuisée",
      strengthOnInkSpent: "{{value}} Force par tour en dépensant de l’Encre",
      retriggerThornsOnWeakAttack:
        "un ennemi Faible qui attaque subit vos Épines {{value}} fois de plus",
      drawCards: "pioche {{value}}",
      doublePoison: "double le poison",
      gainInk: "gagne {{value}} encre",
      gainEnergy: "gagne {{value}} énergie",
      gainFocus:
        "gagne {{value}} Concentration (+{{value}} à chaque gain d’Armure)",
      gainStrength: "gagne {{value}} force",
      applyBuff: "+{{value}} {{buff}}",
      applyDebuff: "applique {{value}} {{buff}}",
      drainInk: "retire {{value}} encre",
      exhaust: "épuisement",
      moveRandomNonClogDiscardToHand:
        "reprend {{value}} carte de la défausse, hors statut et malédiction",
      freezeHandCards: "gèle {{value}} carte(s)",
      nextDrawToDiscardThisTurn:
        "votre prochaine pioche va en défausse ce tour",
      increaseCardCostThisTurn: "les cartes coûtent +{{value}} ce tour",
      increaseCardCostNextTurn:
        "les cartes coûtent +{{value}} au prochain tour",
      reduceDrawThisTurn: "pioche -{{value}} ce tour",
      reduceDrawNextTurn: "pioche -{{value}} au prochain tour",
      forceDiscardRandom: "défausse aléatoire {{value}}",
      fallback: "{{type}} {{value}}",
    },
    resources: {
      PAGES: "Pages",
      PAGES_one: "Page",
      RUNES: "Runes",
      RUNES_one: "Rune",
      LAURIERS: "Lauriers",
      LAURIERS_one: "Laurier",
      GLYPHES: "Glyphes",
      GLYPHES_one: "Glyphe",
      FRAGMENTS: "Fragments",
      FRAGMENTS_one: "Fragment",
      OBSIDIENNE: "Obsidienne",
      AMBRE: "Ambre",
      SCEAUX: "Sceaux",
      SCEAUX_one: "Sceau",
      MASQUES: "Masques",
      MASQUES_one: "Masque",
    },
  },
  gameError: {
    title: "Une erreur est survenue",
    description:
      "Une erreur est survenue dans la partie. Votre progression a été sauvegardée automatiquement.",
    tryAgain: "Réessayer",
    backToMenu: "Retour au menu",
  },
  run: {
    censor: {
      kicker: "Derrière le dernier rayon",
      title: "Une porte est restée entrouverte",
      lastKeyTitle: "La cinquième clé tourne",
      closedTitle: "Une porte à cinq serrures",
      // One more sign with each key, as long as it stays shut.
      closed: [
        "Il y a de la lumière dessous. Quelqu’un écrit de l’autre côté, et il raye plus qu’il n’écrit. Vous poussez : elle résiste.",
        "La même lumière, la même plume. Une feuille dépasse sous le bois. Votre expédition y est racontée, puis barrée, ligne après ligne, à la règle.",
        "Cette fois, la plume s’arrête quand vous approchez. Il écoute. Vous entendez quelqu’un respirer, puis la règle glisse de nouveau sur le papier.",
        "Un titre est gravé dans le bois, puis gratté : Archiviste Principal. « Pas encore, dit une voix calme. Je n’ai pas fini de te lire. »",
      ],
      keyFound: "Vous trouvez une clé entre les pages du dernier livre.",
      keyHint: "Chaque difficulté garde la sienne.",
      open: "Il y a de la lumière dessous. Quelqu’un écrit de l’autre côté, et il raye plus qu’il n’écrit. C’est lui qui efface les histoires. La plume s’arrête : il sait que vous êtes là.",
      lastKey:
        "La même lumière, mais la plume va plus vite : il ne lui reste que quelques pages à barrer. Après, plus personne ne se souviendra de rien. C’est lui qui efface les histoires, et c’est la dernière chance de l’arrêter.",
      openAgain:
        "« Encore toi, dit la voix. J’ai relu ton expédition. J’en ai gardé trois histoires. » La plume s’arrête. Il n’y a plus rien à perdre, ni pour lui, ni pour vous.",
      read: "Il a déjà lu votre deck. Il recopiera d’abord {{style}}.",
      style: {
        BLOCK: "votre Armure",
        STRENGTH: "votre Force",
        POISON: "votre Poison",
        BLEED: "votre Saignement",
        INK: "votre Encre",
        DRAW: "votre Pioche",
        EXHAUST: "vos Épuisements",
      },
      helped:
        "Dans la marge, une écriture que vous connaissez : le Scribe Effacé retient sa plume. Le Censeur a {{percent}} % de PV en moins.",
      taken:
        "« J’ai noté tout ce que tu as pris au Scribe. » Le Censeur a {{percent}} % de PV en plus.",
      stakes:
        "Votre victoire est déjà enregistrée : perdre ici ne vous enlève rien. Vous et vos alliés retrouvez tous vos PV, et vos objets restants peuvent servir. Un seul essai par victoire ; fermer la page y met fin.",
      enter: "Pousser la porte",
      seeDoor: "Voir la porte",
      opening: "La porte s’ouvre…",
      beaten: "Le Censeur est vaincu en difficulté {{difficulty}}.",
      stillThere:
        "La porte s’est refermée. Le Censeur vous attend après votre prochaine victoire.",
      wonKicker: "Le Censeur est vaincu",
      lostKicker: "Le Censeur a barré votre nom",
      wonNote:
        "Vous avez terminé Panlibrarium en difficulté {{difficulty}}. Cette victoire est inscrite dans votre historique, au Bestiaire et au classement.",
      lostNote:
        "Votre expédition reste une victoire : rien n’est perdu. La porte se rouvrira à la prochaine.",
      continue: "Refermer le livre",
      drawer:
        "Un tiroir de son bureau est resté ouvert. Toutes les histoires qu’il a barrées y sont rangées, dans l’ordre. Un Archiviste ne jette rien.",
      unsewn:
        "Les coutures lâchent une à une. {{bosses}} se détachent de lui, et chaque histoire regagne son livre. Il ramasse sa plume, une dernière fois.",
      rises: {
        kicker: "Le Censeur se relève",
        text: "La plume lui échappe. Lui ne tombe pas. « Un Archiviste ne jette rien, dit-il. Ces histoires, tu les as battues. Moi, je les ai gardées. »\n{{bosses}} se cousent à lui, page contre page, de travers.",
        rule: "Sans plume, il ne recopie plus et n’efface plus : vos cartes effacées sont revenues dans votre défausse. À chaque tour, il attaque comme l’une de ces trois histoires. Au quatrième, les trois frappent ensemble.",
        continue: "Continuer le combat",
      },
      endings: {
        DEFEND: {
          title: "Les histoires s’appartiennent",
          text: "« Rien. Les histoires s’appartiennent. C’est ce que tu m’avais répondu. » Il regarde sa main : elle ne tremble plus. « J’ai barré pendant si longtemps que j’avais oublié la fin de la mienne. »\nIl pose la plume devant vous et se lève. Derrière lui, les rayons se rallument l’un après l’autre, jusqu’au fond de la salle, plus loin que vous ne l’auriez cru.\nDans la marge du dernier livre, un prénom recommence à s’écrire. Il commence par un E.",
        },
        NUANCE: {
          title: "Une seule, la pire",
          text: "« Ça dépend de l’histoire. C’est ce que tu m’avais répondu. J’ai commencé comme ça. Une seule, la pire. Puis la suivante. »\nIl vous tend la plume, le manche en avant. Vous la prenez. Elle est légère, et elle connaît déjà votre main.\nVous la cassez en deux. Il hoche la tête, presque soulagé. « Alors tu as lu plus loin que moi. » Derrière lui, un rayon se rallume, puis un autre.",
        },
        ERASE: {
          title: "Le fauteuil est encore chaud",
          text: "« Les effacer. Protéger les lecteurs. C’est ce que tu m’avais répondu. » Il sourit, et c’est pire que ses coups. « Je t’attendais. »\nIl se défait ligne par ligne, sans se plaindre. La plume roule sur le bureau et s’arrête contre votre main.\nLes rayons se rallument, et des milliers d’histoires attendent en silence. Certaines sont vraiment terribles. Vous restez debout longtemps, à côté du fauteuil.",
        },
        UNKNOWN: {
          title: "Celui qui écrivait",
          text: "« Tu ne sais même pas qui tu viens de battre. » Il le dit sans colère. « J’étais Archiviste, avant toi. J’ai voulu protéger les histoires d’elles-mêmes. »\nIl regarde les rayons se rallumer derrière vous. « Un homme erre encore là-bas. Il écrit dans l’air et cherche son nom. C’est tout ce que je n’ai pas réussi à effacer. Parle-lui. »\nLa plume tombe. Personne ne la ramasse.",
        },
      },
      lost: {
        title: "Une ligne bien droite",
        text: "Il ne vous tue pas. Il prend sa règle, trempe sa plume, et tire une ligne bien droite.\nVous êtes de nouveau devant la porte. Elle est fermée. De l’autre côté, la plume reprend.\n« Reviens quand tu auras mieux à me faire lire. »",
      },
    },
    ending: {
      kicker: "Le dernier feuillet",
      title: "Une histoire sauvée de l’effacement",
      lastRealm: "Dernier royaume traversé : {{realm}}",
      text: "Dans le silence du dernier tome, vous trouvez une page intacte. Elle ne porte ni votre nom, ni celui d’un roi : seulement les voix de ceux que vous avez rencontrés. Vous la replacez dans sa reliure. Pour la première fois depuis votre départ, l’encre cesse de fuir. Un rayon de la Bibliothèque se rallume.",
      consequence:
        "Ce voyage est terminé. Ses pages et ses souvenirs rentrent avec vous ; les histoires débloquées et le prochain niveau de difficulté ouvrent une nouvelle expédition, avec un autre deck ou un autre personnage.",
    },
    saveErrors: {
      offline:
        "Hors ligne : la progression attend une sauvegarde. Gardez cette page ouverte.",
      failed:
        "La sauvegarde a échoué. Nouvelle tentative automatique dans quelques secondes.",
      conflict:
        "Cette partie a été modifiée dans un autre onglet. Rechargez la sauvegarde confirmée.",
    },
    endSaveFailed:
      "La fin de partie n’a pas été confirmée. Gardez cette page ouverte et réessayez le retour à la bibliothèque.",
    retrySave: "Réessayer",
    reloadSave: "Recharger",
    savedAndLeft: "Partie sauvegardée. Reprenez-la quand vous voulez.",
    loading: "Chargement de la partie...",
    notFound: "Expédition introuvable",
    startingCardRemovalTitle: "Une carte à sacrifier (Le Sacrifice Cosmique)",
    startingCardRemovalSubtitle:
      "Vous pouvez retirer une carte de votre deck pour cette expédition, ou toutes les garder.",
    startingCardRemovalKeep: "Garder toutes mes cartes",
    freeUpgradeTitle: "Amélioration gratuite (Manuel de révision)",
    freeUpgradeSubtitle:
      "Choisissez une carte, puis comparez ses améliorations A et B.",
    victoryTitle: "Victoire !",
    victorySubtitle:
      "Vous avez conquis les {{floor}} étages de la Bibliothèque Interdite !",
    defeatTitle: "Défaite",
    defeatSubtitle: "Votre histoire s'arrête ici...",
    defeatNarrative: {
      kicker: "L'expédition s'achève",
      normal: {
        title: "La page se referme",
        text: "Vos forces vous abandonnent et le passage se dissout autour de vous. Ce fragment d'histoire reste incomplet, mais ce que vous en avez arraché ne sera pas totalement perdu.",
      },
      elite: {
        title: "L'élite gardait encore ce chapitre",
        text: "Vous avez atteint une élite, plus dangereuse que les créatures ordinaires, et elle a brisé votre expédition. Les élites exigent un deck préparé, de la défense et le bon moment pour dépenser votre Encre.",
      },
      boss: {
        title: "Le boss refuse de céder l'histoire",
        text: "Le cœur du récit était devant vous. Le boss a refermé le chapitre avant que vous puissiez le libérer. Vous connaissez maintenant une partie de ses mécanismes ; la prochaine expédition pourra être construite pour les contrer.",
      },
      returnPromise:
        "Le Panlibrarium se souviendra de cette tentative. Retournez à la Bibliothèque, apprenez, puis ouvrez de nouveau le livre.",
    },
    defeatCause: {
      enemies: "Combat perdu au tour {{turn}} face à : {{enemies}}.",
      turn: "Combat perdu au tour {{turn}}.",
      entryHp: "Vous aviez {{hp}}/{{max}} PV au début du combat.",
      bossRule: "Pour battre {{boss}} :",
      lowEntryHp:
        "Avec {{percent}} % de vos PV au départ, ce combat était déjà risqué. Une halte de repos ou un soin chez le marchand peut changer la suite.",
      lowEntryHpAfterElite:
        "Avec {{percent}} % de vos PV au départ, ce combat était déjà risqué. Une halte de repos ou une route sans élite peut changer la suite.",
      unusedItems_one:
        "Il vous restait {{count}} objet à utiliser : les objets non utilisés sont perdus.",
      unusedItems_other:
        "Il vous restait {{count}} objets à utiliser : les objets non utilisés sont perdus.",
    },
    affordableStory:
      "À la Bibliothèque, vous avez de quoi débloquer « {{story}} ».",
    affordableStories_one:
      "À la Bibliothèque, vous avez de quoi débloquer « {{story}} » ou {{count}} autre histoire.",
    affordableStories_other:
      "À la Bibliothèque, vous avez de quoi débloquer « {{story}} » ou l’une des {{count}} autres histoires à votre portée.",
    nextStory: "Prochaine histoire : encore {{missing}} pour « {{story}} ».",
    exchangeableStory:
      "À la Bibliothèque, vous pouvez débloquer « {{story}} » en échangeant des ressources d’autres royaumes.",
    abandonedTitle: "Expédition abandonnée",
    abandonedSubtitle: "Vous avez quitté cette aventure.",
    goldEarned: "Or gagné : {{gold}}",
    goldSimple: "Or : {{gold}}",
    floorRoom: "Étage {{floor}}, salle",
    unlockCount_one: "{{count}} déblocage",
    unlockCount_other: "{{count}} déblocages",
    resourcesGained: "Ressources gagnées pendant cette expédition",
    resourceModifierBonus:
      "Première victoire de ce héros en difficulté {{level}} : +{{percent}} % de ressources, déjà comptés ci-dessous.",
    cardsUnlocked: "Cartes débloquées pendant cette expédition",
    relicsUnlocked: "Reliques débloquées pendant cette expédition",
    newBestiaryEntries_one: "Nouvelle entrée du Bestiaire : {{names}}",
    newBestiaryEntries_other: "Nouvelles entrées du Bestiaire : {{names}}",
    none: "Aucune",
    backToLibrary: "Bibliothèque",
    newRun: "Nouvelle expédition",
    duration: "Durée",
    difficulty: "Difficulté",
    fightsWon: "Combats gagnés",
    hpBeforeFight: "PV avant le combat",
  },
  layout: {
    audio: { music: "Musique", effects: "Effets sonores" },
    largeText: "Texte agrandi (cartes et indicateurs)",
    showForecast: "Afficher les PV perdus prévus en combat",
    iosInstallTitle: "Installez l'app pour jouer sans les barres du navigateur",
    iosInstallHint: "Partager → Sur l'écran d'accueil",
    iosInstallDismiss: "Plus tard",
    iosFullscreen: {
      title: "Plein écran sur iPhone",
      reason:
        "L’iPhone ne permet pas à un site de passer en plein écran. Le jeu le peut depuis l’écran d’accueil :",
      share: "Touchez Partager (parfois dans le menu « … »).",
      add: "Choisissez « Sur l’écran d’accueil ».",
      open: "Lancez Panlibrarium depuis sa nouvelle icône.",
      signIn:
        "Il faudra peut-être vous reconnecter la première fois. Votre progression reste sur votre compte.",
    },
    rotate: "TOURNEZ",
    rotateDevice: "Tournez votre appareil",
    rotateHint: "Panlibrarium nécessite le mode paysage",
    floor: "Étage {{floor}}",
    difficulty: "D{{level}}",
    difficultyFull: "Difficulté {{level}} : {{name}}",
    room: "Salle",
    time: "Temps {{value}}",
    hp: "PV",
    gold: "Or",
    resources: "Bibliothèque +{{total}}",
    resourcesHint: "Gagné pour la Bibliothèque : {{list}}",
    viewDeck: "Voir le deck",
    deck: "Deck",
    fullscreen: "Plein écran",
    exitFullscreen: "Quitter le plein écran",
    showRelics: "Voir les reliques",
    relics: "Reliques",
    menu: "Menu",
    combatSpeed: "Vitesse des combats",
    mute: "Couper le son",
    unmute: "Remettre le son",
    vibrationOn: "Vibration : ON",
    vibrationOff: "Vibration : OFF",
    saveAndQuit: "Sauvegarder et quitter",
    saveAndQuitHint: "Votre partie vous attend : reprenez-la depuis l’accueil.",
    saving: "Sauvegarde en cours…",
    abandonConfirm:
      "Terminer cette expédition pour de bon ? Vous ne pourrez pas la reprendre.",
    abandonRun: "Terminer l'expédition",
    items: "Objets",
    useItem: "Utiliser un objet",
    itemsCombatOnly: "Les objets s’utilisent pendant un combat.",
    noRelicsYet: "Aucune relique pour le moment.",
  },
  biomeSelect: {
    floorCleared: "Étage {{floor}} terminé",
    saved: "Partie sauvegardée",
    savedHint: "Vous pouvez vous arrêter ici et reprendre plus tard.",
    title: "Choisissez votre destin",
    subtitle: "Sélectionnez le royaume à explorer ensuite",
    healed: "En chemin, vous vous reposez : +{{hp}} PV.",
    enemies: "Ennemis",
    bosses: "Boss : {{names}}",
    bossSeparator: " ou ",
    enterRealm: "Entrer dans ce royaume",
    nextFloor: "Prochain étage : {{floor}} sur {{total}}",
    nextFloorInfinite: "Prochain étage : {{floor}}",
    biomes: {
      LIBRARY: {
        name: "La Bibliothèque Interdite",
        description:
          "Des tomes antiques et des créatures d'encre hantent des rayonnages sans fin.",
        enemyPreview: "Gélatines d'encre, Spectres des tomes",
        flavor: "Les pages murmurent un savoir défendu...",
      },
      VIKING: {
        name: "Le Nord gelé",
        description:
          "Des guerriers nordiques et des bêtes mythiques parcourent des halls pris par la glace.",
        enemyPreview: "Draugr, Vierges au bouclier",
        flavor: "Le Valhalla attend ceux qui en sont dignes.",
      },
      GREEK: {
        name: "Le Panthéon labyrinthique",
        description:
          "Des monstres olympiens gardent les trésors du monde antique.",
        enemyPreview: "Harpies, Cyclopes",
        flavor: "Les dieux jouent avec la vie des mortels.",
      },
      EGYPTIAN: {
        name: "Les Sables éternels",
        description:
          "Des gardiens immortels protègent les secrets des pharaons.",
        enemyPreview: "Nuées de scarabées, Gardes d'Anubis",
        flavor: "La mort n'est qu'un commencement.",
      },
      LOVECRAFTIAN: {
        name: "Le Vide extérieur",
        description: "Des horreurs eldritch venues d'au-delà de la réalité.",
        enemyPreview: "Profonds, Cultistes du vide",
        flavor: "Les étoiles s'alignent selon des motifs indicibles.",
      },
      AZTEC: {
        name: "Le Temple d'obsidienne",
        description:
          "Des guerriers jaguar et des serpents à plumes réclament leur tribut.",
        enemyPreview: "Jaguar solaire, Prêtre de sang",
        flavor: "Le cinquième soleil doit être nourri.",
      },
      CELTIC: {
        name: "L'Autre-Monde voilé de brume",
        description:
          "Des créatures féeriques et des esprits druidiques vivent au-delà du voile.",
        enemyPreview: "Banshee, Druide épineux",
        flavor: "Les anciennes voies ont la mémoire longue.",
      },
      RUSSIAN: {
        name: "La Forêt d'hiver",
        description:
          "Des esprits slaves et des démons sylvestres rodent dans une nuit éternelle.",
        enemyPreview: "Sorcière de givre, Lechi",
        flavor: "La maison de Baba Yaga tourne sur ses pattes de poulet.",
      },
      AFRICAN: {
        name: "La Savane des esprits",
        description:
          "Des orishas et des bêtes ancestrales parcourent les plaines sacrées.",
        enemyPreview: "Meute d'hyènes, Chasseur masqué",
        flavor: "Les ancêtres veillent sur ceux qui se souviennent.",
      },
    },
  },
  deckViewer: {
    title: "Votre Deck",
    cardsCount_one: "{{count}} carte",
    cardsCount_other: "{{count}} cartes",
  },
  finalBoss: {
    hidden: "Intention masquée",
    upcoming: "Tour 2 · {{move}}",
    ATTACK: "Terminez par une Attaque ou gardez 1 Énergie.",
    SKILL: "Terminez par une Compétence ou gardez 1 Énergie.",
    INK: "Dépensez 2 Encre ({{spent}}/2) ou gardez 1 Énergie.",
    safe: "Si vous finissez maintenant, vous évitez les +{{strength}} Force du boss.",
    danger:
      "Si vous finissez maintenant, le boss gagne +{{strength}} Force pour ce combat.",
    prevented: "Bonus de Force évité.",
    applied: "Le boss a gagné +{{strength}} Force pour ce combat.",
    guard:
      "Au tour 2, le boss gagne 1 Armure par PV manquant ({{counterGuard}}/{{guardLimit}}).",
    counter:
      "Riposte · +{{counterDamage}} dégâts de base. Réduisez l’Armure du boss pour affaiblir son coup.",
    broken: "Riposte neutralisée. Le coup reste prévu.",
  },
  heroTrait: {
    status: {
      READY: "Prêt",
      ACTIVE: "Actif ce tour",
      USED: "Utilisé ce combat",
    },
    SCRIBE_INK: {
      title: "Pouvoir du Scribe",
      name: "Première encre",
      description:
        "Une fois par combat, votre première carte encrée rend tous les ennemis Faibles ce tour. Elle donne aussi 8 Armure par ennemi vivant au-delà du deuxième.",
    },
    BIBLIOTHECAIRE_ARCHIVE: {
      title: "Pouvoir de la Bibliothécaire",
      name: "Dépôt légal",
      description:
        "Une fois par combat, la première carte que vous archivez vous donne 6 Armure.",
    },
    FOU_DEBT: {
      title: "Pouvoir du Fou",
      name: "Ardoise effacée",
      description:
        "Une fois par combat, votre première dette d’Énergie est effacée : vous gardez l’effet et ne remboursez rien.",
    },
    GRIOT_REFRAIN: {
      title: "Pouvoir du Griot",
      name: "Premier temps",
      description:
        "Une fois par combat, dès que vous gagnez un temps du Refrain, les ennemis frappent moins fort ce tour : −1 dégât de base par coup pour chaque charge de Poison (2 au maximum) ou de Saignement, 3 en tout. Un temps se gagne avec un pouvoir d’Encre, ou avec une carte « Rythme » jouée juste après une carte de l’autre type (Attaque ou Compétence).",
    },
  },
  inkGauge: {
    firstInkedCard:
      "Pouvoir du Scribe · Jouez une carte avec « Encre » : tous les ennemis seront Faibles ce tour.",
    firstArchive:
      "Pouvoir de la Bibliothécaire · Votre première carte archivée :",
    firstDebt: "Pouvoir du Fou · Votre première dette d’Énergie sera effacée.",
    groupBlock: "+{{block}} Armure.",
    marginTabsBlock: "Onglets de Marge · {{block}} Armure en fin de tour.",
    marginTabsInactive: "Onglets de Marge inactifs.",
    marginTabsHand:
      "{{count}} en main : finissez le tour avec au moins 3 cartes en main.",
    marginTabsPlay:
      "Pour passer à {{min}} : jouez une carte qui pioche ou archive sans donner d’Armure.",
    marginTabsReady: "Minimum de {{min}} activé.",
    firstBeat:
      "Pouvoir du Griot · 1er temps : Poison et Saignement affaiblissent les coups ennemis ce tour (−{{max}} au plus).",
    beatActive:
      "Ce tour · −1 dégât par charge de Poison ({{poison}} max.) ou de Saignement (max. {{max}} par coup).",
    refrainName: "Refrain",
    refrain: "Refrain {{beat}}/{{total}}",
    nextRhythmAttack: "Suite : Attaque Rythme ou pouvoir.",
    nextRhythmSkill: "Suite : Compétence Rythme ou pouvoir.",
    startRhythm: "Suite : pouvoir, ou Attaque puis Compétence Rythme.",
    refrainReward: "Au 3e temps : 1 carte et 1 Énergie.",
    refrainBreakAttack: "Attaque Rythme : retour à 0.",
    refrainBreakSkill: "Compétence Rythme : retour à 0.",
    refrainPower: "Au 3e temps, piochez 1 carte et gagnez 1 Énergie.",
    refrainHelp:
      "Un temps se gagne avec un pouvoir d’Encre, ou avec une carte « Rythme » jouée juste après une carte de l’autre type : une Attaque après une Compétence, ou l’inverse. Tous les 3 temps, vous piochez 1 carte et gagnez 1 Énergie. Une carte « Rythme » jouée après une carte du même type remet le Refrain à 0. Le compte continue d’un tour à l’autre.",
    capacityRequired:
      "Réserve requise : {{cost}} Encre. Une relique ou une histoire peut agrandir la vôtre.",
    hpAfterPayment:
      "PV après paiement : {{hp}}. Ce pouvoir ne peut pas vous tuer.",
    ink: "ENCRE",
    help: "L’Encre paie les pouvoirs, la version « Encre » des cartes et « Réécrire ». Certaines cartes en donnent. Elle se garde d’un tour à l’autre, pas d’un combat à l’autre.",
    powerTooltip: "{{description}} ({{cost}} encre)",
    powers: {
      // Scribe
      CALLIGRAPHIE: {
        label: "Calligraphie",
        desc: "Améliore 2 cartes aléatoires en main (ce combat)",
      },
      ENCRE_NOIRE: {
        label: "Encre Noire",
        desc: "Consomme 4 Encre et inflige à tous les ennemis deux fois votre Encre avant la dépense",
      },
      SEAL: {
        label: "Sceau",
        desc: "Gagne 6 Armure, plus 2 par carte améliorée en main (maximum +6)",
      },
      // Bibliothecaire
      VISION: {
        label: "Vision",
        desc: "Révèle et inverse les 3 prochaines cartes, puis pioche 2 cartes",
      },
      INDEX: {
        label: "Index",
        desc: "Récupère une carte de la défausse",
      },
      SILENCE: {
        label: "Chhhut",
        desc: "Un ennemi passe son prochain tour. Les élites et boss résistent 1 tour ensuite",
      },
      // Griot
      VENIN: {
        label: "Venin",
        desc: "Applique 2 Poison à tous les ennemis et avance le Refrain.",
      },
      SAIGNEMENT: {
        label: "Saignement",
        desc: "Applique 3 Saignement (3 tours) à une cible et avance le Refrain.",
      },
      GRISGRIS: {
        label: "Gris-Gris",
        desc: "Inflige autant de dégâts que le cumul de Poison et de Saignement de la cible et avance le Refrain.",
      },
      // Fou
      DOUBLE_MISE: {
        label: "Double Mise",
        desc: "Double les dégâts de la prochaine carte qui en inflige. Dette : -1 Énergie au prochain tour",
      },
      PACTE_SANG: {
        label: "Pacte de Sang",
        desc: "Paie 6 PV et gagne 3 Encre. Nécessite plus de 6 PV.",
      },
      FRENETIQUE: {
        label: "Frénétique",
        desc: "Pioche 3 cartes puis en défausse 1 au hasard. Rend 1 Encre si elle était améliorée",
      },
      // Legacy
      REWRITE: {
        label: "Réécriture",
        desc: "Récupère une carte de la défausse",
      },
      LOST_CHAPTER: {
        label: "Chapitre perdu",
        desc: "Pioche 2 cartes",
      },
    },
  },
  characters: {
    scribe: {
      name: "Le Scribe",
      description:
        "Améliore ses cartes. Sa première carte encrée de chaque combat rend les ennemis Faibles ce tour et donne 8 Armure par ennemi vivant au-delà du deuxième.",
    },
    bibliothecaire: {
      name: "La Bibliothécaire",
      description:
        "Gardienne des savoirs. Manipule la pioche et peut réduire ses ennemis au silence.",
    },
    griot: {
      name: "Le Griot",
      description:
        "Empoisonne et fait saigner. Alterne Attaques et Compétences « Rythme », ou joue ses pouvoirs : tous les 3 temps, le Refrain lui donne une carte et de l’Énergie.",
    },
    fou: {
      name: "Le Fou",
      description:
        "Fragile et imprévisible. Sacrifie ses PV pour des ressources et frappe avec une puissance dévastatrice.",
    },
  },
  rewrite: {
    open: "Réécrire",
    title: "Ce que les ennemis vont faire",
    help: "Une fois par combat, changez un mot d’une attaque.",
    done: "Vous n’avez plus de réécriture dans ce combat.",
    helpMany:
      "Vous pouvez encore changer un mot dans {{count}} attaques pendant ce combat.",
    helpLast: "Il vous reste une réécriture dans ce combat.",
    // Shown the first time the button appears, before the Ink to use it.
    intro: {
      title: "« Réécrire » change l’attaque d’un ennemi",
      description:
        "Une fois par combat, changez un mot de l’attaque annoncée : son nombre, son verbe ou sa cible. Il faut au moins {{cost}} Encre, et vous en avez {{ink}}. Nous vous ferons signe quand vous pourrez essayer.",
    },
    guide: {
      title: "Réécrivez l’attaque d’un ennemi",
      description:
        "Vous avez assez d’Encre pour changer un mot de ce qu’un ennemi va faire. Le plus simple : réduisez son nombre, l’attaque perd la moitié de sa force. Une seule fois par combat.",
      try: "Essayer",
      later: "Plus tard",
      inPanel:
        "Pour commencer, touchez une phrase entourée : l’attaque perd la moitié de sa force.",
      inPanel_mouse:
        "Pour commencer, cliquez sur une phrase entourée : l’attaque perd la moitié de sa force.",
    },
    ink: "Encre : {{current}}/{{max}}",
    hero: "votre héros",
    deals: "inflige",
    damage: "{{value}} dégâts",
    to: "à",
    stumbles: "trébuche, inflige",
    andBecomes: "et devient",
    vulnerable: "Vulnérable",
    moreDamage: "(+50 % de dégâts reçus, ce tour et le suivant)",
    also: "Et aussi :",
    nothing: "n’a aucune attaque à lire.",
    // Why the button is greyed out: in full in the window, short on the button.
    blocked: {
      DONE: "Vous n’avez plus de réécriture dans ce combat.",
      NO_ATTACK: "Aucun ennemi n’annonce d’attaque à réécrire ce tour.",
      INK_LOCKED: "Votre Encre est bloquée ce tour.",
      INK: "Il faut au moins {{cost}} Encre.",
    },
    blockedShort: {
      DONE: "déjà fait",
      NO_ATTACK: "rien à lire",
      INK_LOCKED: "bloqué",
    },
    // The announced action is not the one that will be played.
    switch:
      "Attention : si le tour finit maintenant, « {{action}} » remplace cette action et inflige {{value}} dégâts.",
    switchRa: "Dépensez toute votre Encre pour l’éviter.",
    lost: "Perdu si cette attaque est remplacée en fin de tour.",
    cost_one: "{{count}} Encre",
    cost_other: "{{count}} Encre",
    word: { NUMBER: "Le nombre", VERB: "Le verbe", TARGET: "La cible" },
    obstacle: {
      ENGRAVED: "mot gravé, impossible à changer",
      NO_TARGET: "aucun autre ennemi à viser",
    },
  },
  combat: {
    phaseTwoAt: "La phase 2 commence à {{hp}} PV.",
    phaseScene: {
      kicker: "{{boss}} · phase {{phase}}",
      last: "{{boss}} · dernière phase",
      badge: "Phase {{phase}}",
      arrivals: "En renfort : {{names}}.",
      fall: "Le Censeur tombe.",
      skip: "Cliquez ou touchez pour continuer",
    },
    bossRule: "Règle",
    phaseGate:
      "Vos coups s’arrêtent à ce seuil jusqu’à la prochaine action du boss : les dégâts en trop sont perdus.",
    creaturesFallWithBoss:
      "Quand le boss tombe, ses créatures tombent avec lui.",
    feedback: {
      hit: "Coup",
      poison: "Poison appliqué",
      poisonTick: "Poison",
      bleed: "Saignement appliqué",
      bleedTick: "Saignement",
      armor: "Armure",
      heal: "Soin",
      draw: "Pioche",
      upgrade: "Amélioration",
      buff: "Renfort",
      debuff: "Affaiblissement",
      skill: "Compétence",
      ink: "Encre",
      absorbed: "{{count}} absorbé(s)",
    },

    enemyOverview: "Tous les ennemis et leurs menaces",
    mobileEnemies: "Ennemis · intentions",
    mobileBrowseEnemies: "faire défiler",
    mobileTapCardAgain: "Touchez encore la carte pour la jouer",
    mobileTapCardAgain_mouse: "Cliquez encore sur la carte pour la jouer",
    mobileTapCardOrEnemy: "Touchez encore la carte, ou un ennemi",
    mobileTapCardOrEnemy_mouse: "Cliquez encore sur la carte, ou sur un ennemi",
    mobileNextMove: "Prochain coup",
    playOnTargetCta: "Jouer sur cette cible",
    mobileOffscreenEnemies: "{{count}} hors écran",
    mobileIncoming: "Prévu : −{{hp}} PV",
    mobileIncomingUnknown: "Prévu : ?",
    forecastCovered: "Prévu : 0 PV perdu",
    forecastBlockGain: "+{{block}} Armure en fin de tour",
    incomingHiddenHint:
      "Un ennemi cache son intention : elle n’est pas comptée dans ce total.",
    noCardsInHand: "Aucune carte en main",
    enemy: "Ennemi",
    summonOne: "{{summoner}} invoque {{target}} !",
    summonMany: "{{summoner}} invoque des renforts !",
    yourTurn: "Votre tour",
    enemyTurn: "Tour ennemi",
    won: "Combat gagné",
    lost: "Combat perdu",
    turn: "Tour",
    drawPile: "Pioche",
    drawPileRevealed: "Pioche · {{count}} prochaines révélées",
    discardPile: "Défausse",
    exhaustPile: "Épuisement",
    debugTitle: "Debug apparition ennemi",
    debugPlanned: "Prévu",
    debugThematic: "Unité thématique présente",
    drawDebugTitle: "Debug pioche",
    drawDebugSummary:
      "Main {{hand}}/{{max}} - Pioche/tour {{draw}} - Overflow en attente {{overflow}}",
    drawDebugNoEvents: "Aucun événement de pioche.",
    yes: "OUI",
    no: "NON",
    chooseAllyFor: "Choisissez un allié pour ",
    chooseTargetFor: "Choisissez une cible pour ",
    tapSelfOrAlly:
      "Touchez encore la carte ou votre héros pour la jouer, ou un allié pour le viser",
    tapSelfOrAlly_mouse:
      "Cliquez encore sur la carte ou sur votre héros pour la jouer, ou sur un allié pour le viser",
    tapSelfOrHero: "Touchez encore la carte ou votre héros pour la jouer",
    tapSelfOrHero_mouse:
      "Cliquez encore sur la carte ou sur votre héros pour la jouer",
    tapCardOrEnemy: "Touchez encore la carte ou un ennemi pour la jouer",
    tapCardOrEnemy_mouse:
      "Cliquez encore sur la carte ou sur un ennemi pour la jouer",
    tapToPlay: "Touchez encore la carte pour la jouer",
    tapToPlay_mouse: "Cliquez encore sur la carte pour la jouer",
    playCardCta: "Jouer",
    selectCardCta: "Sélectionner",
    chooseTargetCta: "Choisir une cible",
    chooseEnemyFor: "Choisissez un ennemi pour ",
    hp: "PV",
    spd: "VIT",
    block: "Armure",
    noAbility: "Aucune capacité",
    activeEffects: "Effets actifs",
    deadInCombat: "Mort au combat",
    next: "Suivant",
    devChooseEnemy: "DEV : choisissez un ennemi à tuer",
    player: "Joueur",
    nextTurnBadge: "Tour suivant : {{label}}",
    endTurn: "Fin du tour",
    cancelKill: "[DEV] Annuler",
    devKill: "[DEV] Tuer",
    draw: "Pioche",
    discard: "Défausse",
    exhaust: "Épuisement",
    cardsCount_one: "{{count}} carte",
    cardsCount_other: "{{count}} cartes",
    drawOrderMasked: "(ordre de pioche masquée)",
    selectRewrite: "Sélectionnez une carte à récupérer avec Réécriture",
    noCardsInPile: "Aucune carte dans cette pile.",
    handDiscardTitle: "Défaussez une carte",
    handDiscardSubtitle:
      "Un Statut ou une Malédiction rapporte {{ink}} Encre et 1 Énergie.",
    handDiscardHint: "Choisissez une carte de votre main.",
    handOverflowTitle: "Main surchargée",
    handOverflowSubtitle:
      "Vous avez dépassé la limite de main. Choisissez {{count}} carte(s) à épuiser.",
    handOverflowHint:
      "Les dépassements de pioche causés par les ennemis sont épuisés automatiquement.",
    section: "Combat",
    energy: "Énergie",
    ink: "Encre",
    inventory: "Inventaire",
    inventoryEmpty: "Inventaire vide",
    energyShort: "EN",
    you: "Vous",
    allEnemies: "Tous les ennemis",
    allAllies: "Tous les alliés",
    ally: "Allié",
    firstTime: "Nouveau",
    gotIt: "Compris",
    // Keys ending in "_mouse" replace the plain one on a computer with a mouse.
    itemsGuide: {
      title: "Vous avez un objet : {{item}}",
      description:
        "Un objet sert une seule fois, pendant votre tour, sans coûter ni énergie ni Encre. Le vôtre vous attend dans « {{place}} ».",
    },
    firstCombatTutorial: {
      kicker: "Premier combat · {{current}}/{{total}}",
      skip: "Quitter l’aide",
      steps: {
        attack: {
          action: "Touchez « {{card}} », puis la {{enemy}}.",
          action_mouse: "Cliquez sur « {{card}} », puis sur la {{enemy}}.",
          why: "Le chiffre rond en haut d’une carte est son prix en énergie. Vous avez {{energy}} points d’énergie par tour.",
        },
        defend: {
          action: "Touchez deux fois « {{card}} ».",
          action_mouse: "Cliquez deux fois sur « {{card}} ».",
          why: "« {{announced}} » : à son tour, la {{enemy}} vous infligera {{damage}} dégâts. Votre Armure les encaisse avant vos PV.",
        },
        inkPowers: {
          action: "Touchez « Pouvoirs », puis « {{power}} ».",
          action_mouse: "Cliquez sur « Pouvoirs », puis sur « {{power}} ».",
          actionWide: "Touchez « {{power}} », sous la jauge d’Encre.",
          actionWide_mouse: "Cliquez sur « {{power}} », sous la jauge d’Encre.",
          why: "L’Encre est votre deuxième réserve : elle paie les pouvoirs de votre héros. En voici {{ink}} pour essayer. {{power}} : {{effect}}.",
        },
        inkedCard: {
          action: "Touchez deux fois « Encre » sur « {{card}} ».",
          action_mouse:
            "Cliquez deux fois sur « Encre », en bas de « {{card}} ».",
          why: "L’Encre paie aussi la version forte de certaines cartes. En voici {{ink}} pour celle-ci.",
        },
        endTurn: {
          action: "Touchez « Fin du tour ».",
          action_mouse: "Cliquez sur « Fin du tour ».",
          why: "L’ennemi attaque, puis votre énergie revient et vous piochez de nouvelles cartes. L’Encre, elle, se garde d’un tour à l’autre. Ensuite, à vous de gagner !",
        },
      },
    },
  },
  enemyCard: {
    censor: {
      copyBadge: "COPIE {{style}} +{{value}}",
      short: {
        BLOCK: "ARMURE",
        STRENGTH: "FORCE",
        POISON: "POISON",
        BLEED: "SAIGNEMENT",
        INK: "ENCRE",
        DRAW: "PIOCHE",
        EXHAUST: "ÉPUISEMENT",
      },
      label: {
        BLOCK: "Il recopie votre Armure",
        STRENGTH: "Il recopie votre Force",
        POISON: "Il recopie votre Poison",
        BLEED: "Il recopie votre Saignement",
        INK: "Il recopie votre Encre",
        DRAW: "Il recopie votre Pioche",
        EXHAUST: "Il recopie vos Épuisements",
      },
      text: {
        BLOCK:
          "Chacun de ses coups gagne {{percent}} % de l’Armure que vous gagnez pendant votre tour. Pour l’instant : +{{value}} dégâts",
        STRENGTH:
          "Chacun de ses coups gagne {{percent}} % de votre Force. Pour l’instant : +{{value}} dégâts",
        POISON:
          "Chacun de ses coups gagne {{percent}} % du Poison qu’il porte. Pour l’instant : +{{value}} dégâts",
        BLEED:
          "Chacun de ses coups gagne {{percent}} % du Saignement qu’il porte. Pour l’instant : +{{value}} dégâts",
        INK: "Chaque Encre dépensée pendant votre tour ajoute {{rate}} dégâts à chacun de ses prochains coups. Pour l’instant : +{{value}} dégâts",
        DRAW: "Chaque carte piochée pendant votre tour lui donne {{rate}} Armure après son action. Pour l’instant : {{value}} Armure",
        EXHAUST:
          "Chaque carte épuisée depuis le début du combat ajoute {{rate}} dégât à chacun de ses coups. Pour l’instant : +{{value}} dégâts",
      },
      eraseBadge: "EFFACÉES {{value}}",
      eraseLabel: "Il efface tout",
      eraseText:
        "Chaque carte que vous jouez disparaît pour ce combat et ajoute 1 dégât à chacun de ses coups. Cartes effacées : {{value}}",
      phase1: "Phase 1 sur 3 : il a lu votre deck.",
      phase2:
        "Phase 2 sur 3 : il recopie aussi ce que vous avez le plus fait dans ce combat.",
      phase3: "Phase 3 sur 3 : il efface ce que vous jouez.",
      nextPhase: "La suivante commence à {{hp}} PV.",
    },
    misbound: {
      badge: "HISTOIRE {{step}} SUR 3",
      badgeAll: "LES TROIS HISTOIRES",
      label: "Trois histoires cousues",
      text: "Ce tour-ci : {{now}}. Ensuite : {{next}}.",
      all: "les trois ensemble",
      then: ", puis ",
    },
    embalmEnemy: "Poison de {{enemy}} changé en {{value}} Armure",
    sacrificeEnemy: "Sacrifie {{enemy}} : +{{heal}} PV, +{{value}} Force",
    ruleIntent: {
      STEAL_INK: "Vole {{value}} Encre",
      EXPOSE: "Se découvre",
      SWALLOW_CARD: "Avale votre dernière carte",
      STEAL_POTION: "Vole une potion",
      STEAL_GOLD: "Vole {{value}} or",
      EAT_ENERGY: "−{{value}} Énergie au prochain tour",
      FLEE: "S’enfuit",
    },
    ownRule: {
      ink_archon: {
        badge: "ENCRE {{value}}",
        label: "Voleur d’encre",
        text: "Après chaque action, il vous vole {{theft}} Encre. Chaque Encre qu’il a volée ajoute {{hit}} dégâts à ses coups, {{max}} au plus. Faites-lui perdre {{spill}} PV en un tour : il rend tout. Encre volée : {{value}}",
      },
      tome_colossus: {
        badge: "RELIURE",
        label: "Reliure de fer",
        text: "À chaque tour, il se couvre de {{cover}} Armure et a {{thorns}} Épines tant qu’elle tient. Si elle tient encore à la fin de votre tour, son attaque fait {{anger}} % de plus",
      },
      venom_wyrm: {
        badge: "VA MUER",
        label: "Mue",
        text: "À {{max}} PV, il mue une fois : il perd tous ses malus et gagne {{value}} Force",
      },
      valkyrie: {
        badge: "APPEL",
        label: "Appel du Valhalla",
        text: "À chaque tour, elle appelle une carte de votre main. Si vous ne la jouez pas, elle l’épuise et son attaque fait {{value}} % de plus",
      },
      jormungandr_spawn: {
        badge: "ÉTREINTE",
        label: "Étreinte",
        text: "À chaque tour, il serre une carte de votre main : vous ne pouvez plus la jouer. Faites-lui perdre {{max}} PV dans le tour pour la libérer. Encore {{value}} PV",
      },
      minotaur: {
        badge: "CHARGE",
        label: "Charge",
        text: "Son attaque fait {{max}} % de plus, sauf si la dernière carte de votre tour est une Compétence. Si c’est une Attaque, il devient Vulnérable après avoir frappé",
      },
      lernaean_broodling: {
        badge: "TÊTES {{value}}/{{max}}",
        label: "Têtes qui repoussent",
        text: "Une carte qui lui fait perdre plus de {{cut}} PV lui donne une tête de plus : chaque tête ajoute une morsure de {{bite}} à ses attaques. Têtes : {{value}}, {{max}} au plus",
      },
      anubis_champion: {
        badge: "PESÉE",
        label: "Pesée des âmes",
        text: "Vaincu, il se relève une fois avec {{value}} PV, sauf si le dernier coup fait au moins {{max}} dégâts de trop",
      },
      elder_hybrid: {
        badge: "APPREND",
        label: "Il apprend vos gestes",
        text: "À chaque tour, chaque carte du même type que la précédente ajoute {{lesson}} dégâts à ses coups, {{max}} au plus. Dégâts ajoutés : {{value}}",
      },
      mi_go_surgeon: {
        badge: "BOCAUX {{value}}/{{max}}",
        label: "Prélèvement",
        text: "À chaque tour, il prend la carte la plus chère de votre main et peut en garder {{max}}. Dépensez de l’Encre pour qu’il les rende. Vaincu, il les rend aussi",
      },
      quetzal_harbinger: {
        badge: "PLUMES {{value}}",
        label: "Plumes d’or",
        text: "À chaque tour, il a {{max}} plumes. Chaque coup reçu lui en fait perdre une, et chaque plume restante ajoute {{hit}} dégâts à ses coups. Plumes : {{value}}",
      },
      huitzilopochtli_enforcer: {
        badge: "TRIBUT",
        label: "Tribut",
        text: "S’il vous reste une carte en main à la fin du tour, hors Statut et Malédiction, il épuise la moins chère et ses coups font {{tribute}} dégâts de plus, pour tout le combat. Main vide : il perd {{wound}} PV. Déjà gagné : {{value}}",
      },
      wild_hunt_hound: {
        badge: "PISTE {{steps}}/{{max}}",
        label: "Traque",
        text: "À chaque tour, il faut {{max}} cartes jouées pour le semer. Chaque carte qui manque ajoute {{stride}} dégâts à ses coups. Dégâts ajoutés : {{value}}",
      },
      domovoi_titan: {
        badge: "OFFRANDE",
        label: "Offrande",
        text: "Finissez votre tour avec au moins 1 Énergie : il s’en contente. Sinon, son attaque fait {{max}} % de plus",
      },
      legba_emissary: {
        badge: "CARREFOUR",
        label: "Carrefour",
        text: "La première carte de votre tour choisit le chemin. Une Compétence ou un Pouvoir : il gagne {{block}} Armure. Sinon, ses coups font {{hit}} dégâts de plus",
      },
      oya_harbinger: {
        badge: "VENT",
        label: "Vent contraire",
        text: "À chaque tour, son vent pèse sur la droite de votre main : les cartes marquées, {{count}} au plus, coûtent 1 Énergie de plus",
      },
      scroll_serpent: {
        badge: "AVALEUR",
        label: "Avaleur de cartes",
        text: "Après son action, il avale la dernière carte que vous avez jouée, si elle est dans votre défausse. Vaincu, il rend tout. Cartes avalées : {{value}}",
      },
      draugr: {
        badge: "SE RELÈVE",
        label: "Mort-vivant",
        text: "Vaincu une première fois, il se relève avec {{value}} PV",
      },
      satyr: {
        badge: "VOLEUR",
        label: "Voleur de potions",
        text: "Il va vous voler une potion, ou sortir sa gourde si vous n’en avez pas. À l’action suivante, il boit : +{{value}} PV et +{{max}} Force",
      },
      satyr_drinks: {
        badge: "VA BOIRE",
        label: "Voleur de potions",
        text: "Après sa prochaine action, il boit : +{{value}} PV et +{{max}} Force. Vaincu avant, il rend la potion volée",
      },
      scarab_swarm: {
        badge: "ESSAIME",
        label: "Second essaim",
        text: "S’il n’a perdu aucun PV pendant votre tour, un second essaim de {{value}} PV arrive. Cela n’arrive qu’une fois",
      },
      star_spawn: {
        badge: "REGARD",
        label: "Regard des étoiles",
        text: "Au début de chaque tour, elle fixe la carte la plus chère de votre main : la jouer vous coûte {{value}} PV",
      },
      tzitzimitl: {
        badge: "ÉCLIPSE",
        label: "Mangeuse de lumière",
        text: "Si elle n’a perdu aucun PV pendant votre tour, elle vous prend 1 Énergie au tour suivant",
      },
      sidhe_raider: {
        badge: "BUTIN {{max}}",
        label: "Voleur d’or",
        text: "Il vole {{value}} or à chaque action, et s’enfuit avec à la troisième. Vaincu avant, il rend tout. Or volé : {{max}}",
      },
      kikimora: {
        badge: "CACHÉE",
        label: "Derrière les autres",
        text: "Tant qu’un autre ennemi est debout, une attaque qui la vise seule lui fait moitié moins de dégâts",
      },
      tokoloshe: {
        badge: "CAILLOU",
        label: "Caillou d’invisibilité",
        text: "Un tour sur deux, il devient invisible. Au prochain tour, seules les attaques sur tous les ennemis le blesseront",
      },
      tokoloshe_hidden: {
        badge: "INVISIBLE",
        label: "Caillou d’invisibilité",
        text: "Ce tour, une attaque qui le vise seul ne lui fait aucun dégât. Les attaques sur tous les ennemis, le Poison et le Saignement le blessent",
      },
      sekhmet_chosen: {
        badge: "IVRESSE",
        label: "Ivresse d’encre",
        text: "Ses coups font {{value}} dégâts de plus, mais chaque Encre que vous gardez en enlève {{extra}}, {{max}} au plus",
      },
      morrigan_chosen: {
        badge: "PRÉSAGE {{max}}/{{value}}",
        label: "Présage de Morrigan",
        text: "Jouez exactement {{value}} cartes ce tour : sa prochaine attaque perd un tiers de ses dégâts. Sinon, elle frappe {{extra}} % plus fort. Cartes jouées : {{max}}",
      },
      koschei_herald: {
        badge: "ÂME CACHÉE",
        label: "Âme cachée",
        text: "Son âme est une carte de votre pioche. Tant qu’elle n’est pas jouée, il récupère {{value}} PV après chaque action. La jouer le rend aussi Vulnérable",
      },
    },
    late: {
      embalmer: {
        badge: "EMBAUME",
        label: "Embaumement",
        text: "Son Embaumement retire tout le Poison d’un autre ennemi et lui donne autant d’Armure, {{value}} au plus",
      },
      iron_matryoshka: {
        badge: "GIGOGNE",
        label: "Poupées gigognes",
        text: "Quand elle tombe, elle libère deux petites matriochkas de {{value}} PV, une seule s’il ne reste qu’une place",
      },
      changeling: {
        badge: "REFLET",
        label: "Reflet",
        text: "Il copie votre dernière carte. Attaque : il frappe fort. Compétence : il frappe et se protège. Pouvoir : il frappe et gagne de la Force. Son annonce change à chaque carte jouée",
      },
      bookbinder: {
        badge: "RELIURE",
        label: "Reliure à l’Encre",
        text: "Il gagne {{value}} Armure par Encre que vous dépensez, {{max}} au plus par tour",
      },
      valravn: {
        badge: "FESTIN",
        label: "Festin des corbeaux",
        text: "Quand un autre ennemi tombe, il récupère {{value}} PV et gagne {{max}} Force",
      },
      arachne_daughter: {
        badge: "TISSAGE",
        label: "Tissage",
        text: "À partir de votre 3e carte du tour, chaque carte lui tisse {{value}} Armure, {{max}} au plus par tour",
      },
      abyssal_whisperer: {
        badge: "NON-DITS",
        label: "Non-dits",
        text: "Chaque carte restée dans votre main à la fin du tour ajoute {{value}} dégâts à son coup, {{max}} au plus",
      },
      sun_bearer: {
        badge: "ZÉNITH",
        label: "Vers le zénith",
        text: "Il gagne de la Force à son tour, sauf s’il a perdu au moins {{value}} PV depuis le précédent. Reste à lui retirer : {{max}} PV",
      },
      kishi: {
        badge: "DEUX VISAGES",
        label: "Deux visages",
        text: "Son coup fait {{value}} dégâts de plus quand vous n’avez pas d’Armure",
      },
    },
    pack: {
      paper_golem: {
        badge: "ABRI",
        label: "Abri de papier",
        text: "Son Bouclier de papier donne aussi {{value}} Armure aux autres ennemis",
      },
      rune_shaman: {
        badge: "CHANT",
        label: "Chant des runes",
        text: "Son Chant de glace donne aussi {{value}} Force aux autres ennemis",
      },
      druid_apprentice: {
        badge: "RONCES",
        label: "Ronces partagées",
        text: "Son Rempart de ronces donne aussi {{value}} Épines aux autres ennemis",
      },
      cyclops: {
        badge: "ŒIL",
        label: "Œil du cyclope",
        text: "Chacun de ses coups inflige {{value}} dégâts de plus tant que vous êtes Vulnérable",
      },
      hyena_pack: {
        badge: "CURÉE",
        label: "Curée",
        text: "Chacun de ses coups inflige {{value}} dégâts de plus tant que vous êtes empoisonné",
      },
      winter_wolf: {
        badge: "MEUTE +{{value}}",
        label: "Meute",
        text: "Chacun de ses coups inflige {{value}} dégâts de plus : 2 par autre loup vivant",
      },
      tomb_priest: {
        badge: "GARDIEN",
        label: "Gardien des serviteurs",
        text: "Tant qu’il vit, chaque Serviteur oushebti qui tombe se relève une fois avec la moitié de ses PV",
      },
      obsidian_priest: {
        badge: "SACRIFICE",
        label: "Sacrifice",
        text: "À la moitié de ses PV, sa Garde solaire sacrifie un Cultiste écorché : il récupère ses PV et gagne {{value}} Force",
      },
      cultist_scribe: {
        badge: "RITUEL {{value}}",
        label: "Rituel",
        text_one:
          "Il termine son rituel à sa prochaine action : un Profond arrive",
        text_other:
          "Encore {{count}} actions, et son rituel appelle un Profond",
      },
    },
    boss: "Boss",
    elite: "Élite",
    acting: "Agit",
    turnRank: "Ordre d’action : {{rank}} sur {{total}}.",
    fullyBlocked:
      "Votre Armure arrête tout le coup : les effets barrés ne s’appliqueront pas.",
    timedDebuff_one: "{{buff}} {{count}} tour",
    timedDebuff_other: "{{buff}} {{count}} tours",
    debuffThisTurn: "{{buff}} pour la fin du tour",
    onHero: "{{text}} (vous)",
    blk: "ARM",
    dmg: "DÉG",
    dmgPerTargetBlock: "DÉG {{damage}}, +1 par {{value}} Armure restante",
    dmgWithBlock: "DÉG {{damage}}, dont {{bonus}} à cause de l’Armure",
    damagePerTargetBlockShort: "+1 DÉG / {{value}} ARM",
    damagePerTargetBlockTooltip:
      "Cette attaque gagne 1 dégât tous les {{value}} points d'Armure de la cible. Plus la cible a d'Armure, plus elle subit de dégâts.",
    calculated: "Calculé : {{from}} → {{to}} ({{modifiers}})",
    incoming: "Dégâts entrants",
    intentHidden: "Intention cachée",
    deferredStrike: "Puis attaque",
    sapped: "Prochaine attaque : -{{value}} dégâts par coup",
    stain_one: "Tache : {{damage}} dégâts au prochain tour",
    stain_other: "Tache : {{damage}} dégâts dans {{count}} tours",
    strikeForAllies: "Pour vos alliés : +{{value}} dégâts",
    strikeOnAllies: "Vos alliés : DÉG {{value}}",
    freeze: "Gèle",
    nextDrawDiscard: "Prochaine pioche en défausse",
    lockInk: "Bloque vos pouvoirs d’Encre un tour",
    cardCostUp: "Cartes +{{value}} coût",
    drawDown: "Pioche -{{value}}",
    randomDiscard: "Défausse aléatoire {{value}}",
    summon: "Invoque",
    reinvokeEnemy: "Rétablit {{enemy}}",
    addCardToDrawNamed: "Pioche +{{value}} {{card}}",
    addCardToDiscardNamed: "Défausse +{{value}} {{card}}",
    drainAllInk: "Vide toute votre encre",
    selfDamage: "Perd {{value}} PV",
    alliesGainBlock: "Groupe +{{value}} Armure",
    alliesGainBuff: "Groupe +{{value}} {{buff}}",
    alliesGainThorns: "Groupe +{{value}} Épines",
    othersGainBlock: "Autres +{{value}} Armure",
    othersGainBuff: "Autres +{{value}} {{buff}}",
    othersGainThorns: "Autres +{{value}} Épines",
    redactCardCost: "Corrompt {{value}} carte : +1 coût",
    redactCardText:
      "Censure {{value}} carte : perd amélioration et version encrée",
    redactCardFlexible: "Corrompt ou censure {{value}} carte",
    restoreCostRedactionsOnDefeat:
      "En vie : +1 coût à des cartes | Vaincu : annulé",
    restoreTextRedactionsOnDefeat:
      "En vie : prive des cartes d’amélioration et d’Encre | Vaincu : annulé",
    bonusDamageFlat: "dont +{{bonus}} de bonus",
    includedBonusVsDebuffed: "dont +{{bonus}} (Faible, Vulnérable ou Poison)",
    includedBonusVsLowInk: "dont +{{bonus}} (Encre ≤ {{threshold}})",
    conditionalBonusVsDebuffed:
      "+{{bonus}} si vous avez Faible, Vulnérable ou Poison",
    conditionalBonusVsLowInk: "+{{bonus}} si Encre ≤ {{threshold}}",
    conditionalBonusPerCurse: "+{{perCurse}}/malédiction (dont +{{total}})",
    conditionalBonusPerHunt:
      "+{{perPip}}/marque de Chasse (reste {{remaining}}, dont +{{total}})",
    conditionalBonusPerBleed: "+{{perBleed}}/Saignement (dont +{{total}})",
    conditionalBonusPerAntler: "+{{perAntler}}/couche (dont +{{total}})",
    cashOutPlayerBleed: "Convertit Saignement ×{{bleed}} ({{damage}} DÉG)",
    phase2Badge: "P2",
    phase2Summon: "Sous 50 % PV : invoque {{label}}",
    phase2FenrirHunt: "Chasse : {{value}} marques",
    phase2HelRotate: "Change de posture après chaque action",
    phase2MedusaDoubleGaze: "Révèle un deuxième motif interdit",
    phase2TezcatlipocaDoubleEcho: "Le miroir garde deux reflets",
    phase2RaChargeRate:
      "+{{value}} Soleil chaque fois que vous finissez avec de l'Encre",
    phase2OsirisThreshold:
      "L'écart toléré par Maât tombe à {{value}} et les verdicts sont plus durs",
    phase2SoundiataDoubleVerse: "Un deuxième vers se superpose au premier",
    phase2NyarlathotepDoubleProphecy: "Deux tabous sont actifs en même temps",
    phase2ShubDoubleBrood: "Deux nids peuvent couver en même temps",
    phase2DagdaFastBrew:
      "Ensuite, une recette se termine à chaque action de Dagda",
    phase2CernunnosFastRegrow:
      "La couronne repousse de {{value}} couche(s) après chaque action",
    phase2AnansiThreeStepPattern: "Les motifs du métier passent à 3 étapes",
    phase2AnansiDoubleOutcome:
      "Une toile complète ajoute aussi une Malédiction de lien",
    phase2QuetzalcoatlFastKnockdown:
      "La chute ne demande plus que {{value}} coup(s)",
    phase2QuetzalcoatlBleedOnMiss:
      "Rater la chute inflige {{value}} Saignement",
    cardSteps: {
      attack: "Attaque",
      skill: "Compétence",
      ink: "Encre",
      attackShort: "Atq",
      skillShort: "Comp",
      inkShort: "Encre",
    },
    tezcatlipoca: {
      mirrorLabel: "Miroir d'obsidienne",
      attackCompact: "Reflet {{value}} dég.",
      blockCompact: "Reflet +{{value}} Arm.",
      inkCompact: "Reflet {{value}} Brûl.",
      hexCompact: "Reflet +{{value}} coût",
      attackDetail:
        "Le miroir a gardé votre plus forte Attaque. Sa prochaine action vous renvoie {{value}} dégâts en plus.",
      blockDetail:
        "Le miroir a gardé votre plus gros gain d'Armure. Sa prochaine action lui donne {{value}} Armure en plus.",
      inkDetail:
        "Le miroir a gardé votre plus grosse dépense d'Encre. Sa prochaine action ajoute {{value}} Brûlure d'encre à votre pioche.",
      hexDetail:
        "Le miroir a gardé votre plus forte carte. Sa prochaine action augmente le coût de vos cartes de +{{value}} au prochain tour.",
      intentAttackEcho: "Reflet : +{{value}} dégâts",
      intentBlockEcho: "Reflet : +{{value}} Armure",
      intentInkEcho: "Reflet : pioche +{{value}} Brûlure d'encre",
      intentHexEcho: "Reflet : cartes +{{value}} coût au prochain tour",
    },
    ra: {
      sunLabel: "Cycle solaire",
      sunCompact: "Soleil {{charge}}/{{max}}",
      sunImminentCompact: "Jugement si Encre restante",
      sunReadyCompact: "Jugement prêt !",
      sunDetail:
        "{{charge}}/{{max}} charges de Soleil. Si vous finissez votre tour avec de l'Encre non dépensée, Râ gagne {{value}} charge(s). À {{max}}, son action suivante devient le Jugement solaire.",
      sunImminentDetail:
        "{{charge}}/{{max}} charges de Soleil. Attention : si vous finissez ce tour avec de l'Encre, Râ atteint {{max}} et lance aussitôt le Jugement solaire (vide votre Encre, +{{bonus}} dégâts). Dépensez votre Encre ou brisez son Armure.",
      sunReadyDetail:
        "Le Jugement solaire est prêt : sa prochaine action vide toute votre Encre et gagne +{{bonus}} dégâts. Briser son Armure retire 1 charge.",
      eclipseLabel: "Fenêtre d'éclipse",
      eclipseCompact: "Éclipse −1",
      eclipseDetail:
        "Râ a de l'Armure : la briser entièrement retire 1 charge de Soleil.",
      chargeIntent: "Fin de tour avec Encre : +{{value}} Soleil",
      eclipseIntent: "Briser son Armure : −1 Soleil",
    },
    osiris: {
      scalesLabel: "Balance de Maât",
      scalesCompact: "Dég {{damage}} / Arm {{block}}",
      attackVerdictCompact: "Trop offensif",
      blockVerdictCompact: "Trop défensif",
      balancedDetail:
        "Ce tour : {{damage}} dégâts infligés contre {{block}} Armure gagnée. Gardez un écart de moins de {{threshold}} pour éviter un verdict : plus l'écart est grand, plus il est dur.",
      attackVerdictLabel: "Verdict : trop offensif",
      attackVerdictShort:
        "Sa prochaine action : +{{bonus}} dégâts et {{weak}} Faible",
      attackVerdictDetail:
        "{{damage}} dégâts contre {{block}} Armure : trop offensif. Sa prochaine action gagne +{{bonus}} dégâts (plus l'écart est grand, plus il frappe fort) et vous applique {{weak}} Faible.",
      blockVerdictLabel: "Verdict : trop défensif",
      blockVerdictShort:
        "Sa prochaine action : +{{bonus}} Armure et {{vulnerable}} Vulnérable",
      blockVerdictDetail:
        "{{damage}} dégâts contre {{block}} Armure : trop défensif. Sa prochaine action gagne +{{bonus}} Armure (plus l'écart est grand, plus il en gagne) et vous applique {{vulnerable}} Vulnérable.",
    },
    nyarlathotep: {
      prophecyLabel: "Prophétie noire",
      spentLabel: "Prophétie accomplie",
      tabooCompact: "Tabou {{omen}}",
      freeCompact: "{{omen}} libre",
      omen: {
        DRAW: "Pioche",
        INK: "Encre",
        ATTACK: "Attaque",
        SKILL: "Compétence",
      },
      omenShort: {
        DRAW: "Pioche",
        INK: "Encre",
        ATTACK: "Attaque",
        SKILL: "Compét.",
      },
      spentDetail:
        "Le tabou {{omen}} a déjà été brisé ce tour : {{card}} est en route. Vous pouvez le refaire sans nouvelle pénalité jusqu'à la fin du tour.",
      drawDetail:
        "Tabou : la première fois qu'une carte vous fait piocher ce tour, {{card}} est ajouté à votre pioche. Évitez-le si vous le pouvez.",
      inkDetail:
        "Tabou : la première fois que vous dépensez de l'Encre ce tour, {{card}} est ajouté à votre pioche. Évitez-le si vous le pouvez.",
      attackDetail:
        "Tabou : votre première carte Attaque ce tour ajoute {{card}} à votre pioche. Évitez-le si vous le pouvez.",
      skillDetail:
        "Tabou : votre première carte Compétence ce tour ajoute {{card}} à votre pioche. Évitez-le si vous le pouvez.",
      phaseTwoDetail: "Ce deuxième tabou n'apparaît qu'en phase 2.",
      intentDraw: "Tabou Pioche : ajoute {{card}}",
      intentInk: "Tabou Encre : ajoute {{card}}",
      intentAttack: "Tabou Attaque : ajoute {{card}}",
      intentSkill: "Tabou Compétence : ajoute {{card}}",
    },
    shub: {
      broodLabel: "Cycle du couvain",
      broodCompact: "Nids {{count}}/{{max}}",
      hatchCompact: "Éclot dans {{timer}}",
      broodDetail:
        "{{count}} nid(s) actif(s) sur {{max}}. Prochaine éclosion dans {{timer}} action(s) de Shub : détruisez les nids avant. Son Voile indicible en consomme un pour +{{heal}} PV et {{poison}} Poison.",
      broodEmptyDetail:
        "Aucun nid actif. Son Éruption de rejetons peut en remplir jusqu'à {{max}}. Son Voile indicible en consomme un pour +{{heal}} PV et {{poison}} Poison.",
      nestLabel: "Nid du couvain",
      nestDetail:
        "S'il survit encore {{timer}} action(s) de Shub, ce nid éclot en Rejeton de Shoggoth. Détruisez-le avant.",
    },
    dagda: {
      brewLabel: "Le chaudron",
      feastName: "Festin",
      famineName: "Famine",
      brewCompact: "{{brew}} {{progress}}/{{length}}",
      cauldronDownCompact: "Sans chaudron",
      feastDetail:
        "Le Festin mijote ({{progress}}/{{length}}). S'il se termine, Dagda se soigne de {{heal}} PV et gagne +{{strength}} Force. Détruisez le chaudron avant.",
      famineDetail:
        "La Famine mijote ({{progress}}/{{length}}). Si elle se termine, elle ajoute {{cards}} à votre deck de combat et vous applique {{weak}} Faible pendant {{duration}} tour(s). Détruisez le chaudron avant.",
      phaseTwoBrewDetail:
        "Phase 2 : une recette se termine à chaque action de Dagda, en alternant Festin et Famine.",
      cauldronDownLabel: "Chaudron détruit",
      cauldronDownDetail:
        "Dagda n'a plus de chaudron. Sa Vapeur du chaudron peut en faire revenir un.",
      cauldronLabel: "Chaudron de Dagda",
      cauldronDetail:
        "{{brew}} mijote ({{progress}}/{{length}}). Détruisez le chaudron avant que la recette se termine. Une carte lui retire au plus {{maxLoss}} PV.",
    },
    cernunnos: {
      crownLabel: "Couronne d’andouillers",
      crownCompact: "Couronne {{layers}}/{{max}}",
      crownDetail:
        "Il reste {{layers}} couche(s) sur {{max}}. Tant qu’il en reste, chaque coup lui inflige au plus {{cap}} dégâts et retire 1 couche : préférez plusieurs petits coups. Son Courroux ancestral gagne +{{perLayer}} dégâts par couche restante (+{{wrath}} en ce moment). Après chacune de ses actions, la couronne repousse de {{regrow}} couche(s).",
      exposedLabel: "À découvert",
      exposedCompact: "À découvert",
      exposedDetail:
        "La couronne est brisée : Cernunnos subit +{{bonus}} % de dégâts, sans limite par coup. C’est le moment de frapper fort. Après sa prochaine action, elle repousse de {{regrow}} couche(s).",
    },
    soundiata: {
      verseLabel: "Vers épique",
      chapter: {
        RALLY: "Ralliement",
        SHIELD: "Bouclier",
        WAR: "Guerre",
      },
      verseCompact: "{{chapter}} {{interrupt}}/{{threshold}}",
      rallyDetail:
        "Ralliement ({{progress}}/{{length}}) : s'il s'achève, tous les ennemis gagnent +{{value}} Force. Pour l'interrompre, infligez encore {{remaining}} dégâts ce tour à Soundiata ou au Chasseur au masque ({{interrupt}}/{{threshold}}).",
      shieldDetail:
        "Bouclier ({{progress}}/{{length}}) : s'il s'achève, tous les ennemis gagnent +{{value}} Armure. Pour l'interrompre, infligez encore {{remaining}} dégâts ce tour à Soundiata ou au Chasseur au masque ({{interrupt}}/{{threshold}}).",
      warDetail:
        "Guerre ({{progress}}/{{length}}) : s'il s'achève, tous les ennemis gagnent +{{value}} Épines. Pour l'interrompre, infligez encore {{remaining}} dégâts ce tour à Soundiata ou au Chasseur au masque ({{interrupt}}/{{threshold}}).",
      interruptedCompact: "{{chapter}} interrompu",
      interruptedDetail:
        "{{chapter}} : vers interrompu. Il ne se terminera pas, Soundiata passera au vers suivant.",
      phaseTwoDetail: "Ce vers superposé n'apparaît qu'en phase 2.",
    },
    anansi: {
      loomLabel: "Le métier à tisser",
      loomCompact: "{{pattern}} {{progress}}/{{length}}",
      stalledCompact: "Toile bloquée",
      webbedCompact: "Piégées {{count}}",
      loomDetail:
        "Le métier attend {{pattern}} ({{progress}}/{{length}}, dans n'importe quel ordre). Une carte jouée avec de l'Encre compte pour son type et pour Encre. Si le motif se complète, la dernière carte jouée est piégée et un Présage voilé est ajouté. Pour bloquer le métier, jouez une carte qui ne correspond à aucune étape restante.",
      loomPhaseTwoDetail:
        "Le métier attend {{pattern}} ({{progress}}/{{length}}, dans n'importe quel ordre). Une carte jouée avec de l'Encre compte pour son type et pour Encre. Si le motif se complète, la dernière carte jouée est piégée, et un Présage voilé et une Malédiction de lien sont ajoutés. Pour bloquer le métier, jouez une carte qui ne correspond à aucune étape restante.",
      stalledLabel: "Métier bloqué",
      stalledDetail:
        "Vous avez bloqué le métier : il ne piégera plus de carte ce tour. Si le motif demandait de l'Encre, Anansi ajoute quand même un Présage voilé.",
      webbedLabel: "Cartes piégées",
      webbedDetail:
        "{{count}} carte(s) prise(s) dans la toile. À sa prochaine pioche, chacune arrive gelée une fois, puis redevient normale.",
      intentPattern:
        "Métier {{pattern}} ({{progress}}/{{length}}, ordre libre) : complété, piège la dernière carte + Présage voilé",
      intentPatternPhaseTwo:
        "Métier {{pattern}} ({{progress}}/{{length}}, ordre libre) : complété, piège la dernière carte + Présage voilé + Malédiction de lien",
    },
    quetzalcoatl: {
      airborneLabel: "En vol",
      airborneCompact: "En vol",
      counterCompact: "Chute {{hits}}/{{threshold}}",
      groundedCompact: "Au sol +{{bonus}} %",
      airborneDetail:
        "Tant que Quetzalcoatl est en vol, chaque coup de votre camp lui inflige au plus {{cap}} dégâts.",
      groundedLabel: "Au sol",
      groundedDetail:
        "Quetzalcoatl est à terre : il subit +{{bonus}} % de dégâts, mais prépare sa Plongée solaire.",
      counterLabel: "Chute",
      counterDetail:
        "{{hits}}/{{threshold}} coup(s) portés ce tour. Atteignez le seuil pour le faire tomber : les cartes à plusieurs coups aident.",
      counterPhaseTwoDetail:
        "{{hits}}/{{threshold}} coup(s) portés ce tour. Atteignez le seuil pour le faire tomber. En phase 2, rater la chute vous inflige {{bleed}} Saignement.",
    },
    fenrir: {
      huntLabel: "La Chasse",
      huntCompact: "Chasse {{remaining}}/{{max}}",
      huntBrokenCompact: "Chasse brisée",
      huntDetail:
        "{{remaining}} marque(s) de Chasse sur {{max}} : ses attaques gagnent +{{bonus}} dégâts. Chaque coup que vous ou un allié lui portez retire 1 marque : les cartes à plusieurs coups sont idéales. Les marques reviennent au début de chacun de vos tours.",
      huntBrokenDetail:
        "Chasse brisée pour ce tour : Fenrir n'a plus de bonus de dégâts et son Hurlement de meute n'invoque rien.",
      howlDetail:
        "Tant que la Chasse tient, son Hurlement de meute invoque un Draugr.",
      phaseTwoHowlDetail:
        "Tant que la Chasse tient, son Hurlement de meute invoque un Draugr, ou vous inflige Saignement s'il n'y a plus de place.",
    },
    helQueen: {
      lifeLabel: "Vie",
      deathLabel: "Mort",
      lifeCompact: "Vie · {{turns}}",
      deathCompact: "Mort · {{turns}}",
      lifeDetail:
        "Posture Vie : après chaque action, Hel vous inflige {{bleed}} Saignement. Passe en {{next}} dans {{turns}} action(s).",
      deathDetail:
        "Posture Mort : après chaque action, Hel convertit tout votre Saignement en dégâts ({{perBleed}} par point), puis le retire. Passe en {{next}} dans {{turns}} action(s). Soignez ou évitez le Saignement avant.",
      deathPhaseTwoDetail:
        "Posture Mort : après chaque action, Hel convertit tout votre Saignement en dégâts ({{perBleed}} par point), puis le retire, et vous applique {{weak}} Faible. Passe en {{next}} dans {{turns}} action(s).",
    },
    medusa: {
      gazeLabel: "Regard interdit",
      gazeCompact: "{{pattern}} {{progress}}/{{length}}",
      gazeDetail:
        "Motif interdit : {{pattern}} ({{progress}}/{{length}}). Ne jouez pas ces cartes l'une après l'autre ce tour : sinon la dernière est Pétrifiée et coûte +{{petrify}}. Intercaler une autre carte remet le compte à zéro.",
    },
    hydra: {
      headsLabel: "Têtes de l'Hydre",
      headsCompact: "Têtes {{alive}}/{{total}}",
      regrowCompact: "Repousse {{count}}",
      cauterizedCompact: "Cautérisées {{count}}",
      headsDetail:
        "{{alive}}/{{total}} têtes actives. Tranchez une tête, puis frappez le corps avec une autre carte dans le même tour pour la cautériser.",
      regrowLabel: "Repousse",
      regrowDetail:
        "{{count}} tête(s) repousseront au début du tour ennemi si une autre carte ne touche pas le corps ce tour.",
      cauterizedLabel: "Cautérisées",
      cauterizedDetail:
        "{{count}} tête(s) cautérisée(s) : elles ne repousseront plus.",
    },
    babaYaga: {
      teethLabel: "Crocs",
      bonesLabel: "Os",
      hearthLabel: "Foyer",
      curseLabel: "Malédiction",
      teethCompact: "Crocs {{progress}}/{{threshold}}",
      bonesCompact: "Os {{progress}}/{{threshold}}",
      hearthCompact: "Foyer {{progress}}/{{threshold}}",
      curseCompact: "Malédiction {{progress}}/{{threshold}}",
      teethDetail:
        "Face Crocs : jouez {{threshold}} Attaques ce tour ({{progress}}/{{threshold}}), sinon la cabane gagne +{{punish}} Force. Elle tourne vers {{next}} dans {{turns}} tour(s).",
      bonesDetail:
        "Face Os : gagnez {{threshold}} Armure ce tour ({{progress}}/{{threshold}}), sinon la cabane gagne +{{punish}} Armure. Elle tourne vers {{next}} dans {{turns}} tour(s).",
      hearthDetail:
        "Face Foyer : dépensez {{threshold}} Encre ce tour ({{progress}}/{{threshold}}), sinon la cabane gèle {{punish}} carte(s) de votre prochaine main. Elle tourne vers {{next}} dans {{turns}} tour(s).",
      curseDetail:
        "Face Malédiction : ce tour, jouez {{attackThreshold}} Attaque, gagnez {{blockThreshold}} Armure et dépensez {{inkThreshold}} Encre (Atq {{attacks}}, Arm {{block}}, Encre {{ink}}). Sinon, la cabane gèle {{freeze}} cartes et vos cartes coûtent +{{cost}} au prochain tour. Elle tourne vers {{next}} dans {{turns}} tour(s).",
    },
    koschei: {
      immortalLabel: "Mort cachée",
      immortalCompact: "Immortel {{broken}}/3",
      mortalCompact: "Mortel",
      hiddenDeathLabel: "la mort cachée",
      stageDetail:
        "Koschei ne peut pas tomber sous 1 PV tant que {{vessel}} existe ({{broken}}/3 réceptacles brisés). Détruisez-le pour faire apparaître le suivant : coffre, puis œuf, puis aiguille.",
      stagePhaseTwoDetail:
        "Koschei ne peut pas tomber sous 1 PV tant que {{vessel}} existe ({{broken}}/3 réceptacles brisés). En phase 2, le prochain réceptacle brisé (hors aiguille) se reforme une fois.",
      resealDetail:
        "Koschei reforme {{vessel}} lors de sa prochaine action : il faudra le briser à nouveau.",
      mortalLabel: "Mortel",
      mortalDetail: "L'aiguille est brisée : Koschei peut enfin être achevé.",
    },
    chapterGuardian: {
      summary: "Liens · {{progress}}",
      summaryOpen: "Les 3 liens sont brisés : dégâts ×{{multiplier}} ce tour",
      summaryRebind: "Il va refaire ses 3 liens",
      summaryRebindDue: "refaits après ce tour",
      summaryRebindTurn: "refaits au tour {{turn}}",
      martialBroken: "Attaques ✓",
      scriptBroken: "Armure ✓",
      inkBroken: "Encre ✓",
      brokenDetail:
        "Brisé : il n'a plus d'effet jusqu'à ce que le Gardien refasse ses liens.",
      martialLabel: "Lien martial",
      martialCompact: "Attaques {{progress}}/{{threshold}}",
      scriptCompact: "Armure {{progress}}/{{threshold}}",
      inkCompact: "Encre {{progress}}/{{threshold}}",
      openCompact: "Ouvert ×{{multiplier}}",
      rebindCompact: "Reliure !",
      martialDetail:
        "Tant qu'il tient, chacun de vos coups fait {{cap}} dégâts au maximum, et chaque coup du Gardien fait {{bonus}} dégâts de plus. Pour le briser : jouez {{threshold}} Attaques ce tour ({{progress}}/{{threshold}}).",
      scriptLabel: "Lien du script",
      scriptDetail:
        "Tant qu'il tient, votre premier gain d'Armure du tour donne +{{punish}} Armure au Gardien, et chacun de ses coups fait {{bonus}} dégâts de plus. Pour le briser : gagnez {{threshold}} Armure ce tour ({{progress}}/{{threshold}}) avec vos cartes, vos pouvoirs ou une potion. L'Armure reçue au début du tour ne compte pas.",
      inkLabel: "Lien d'encre",
      inkDetail:
        "Tant qu'il tient, votre première dépense d'Encre du tour ajoute « {{card}} » à votre défausse, et chaque coup du Gardien fait {{bonus}} dégâts de plus. Pour le briser : dépensez {{threshold}} Encre ce tour ({{progress}}/{{threshold}}) : cartes, pouvoirs et réécriture comptent.",
      openLabel: "Chapitre ouvert",
      openDetail:
        "Tous les liens sont brisés : le Gardien perd son Armure et subit ×{{multiplier}} dégâts jusqu'à la fin de votre tour. Frappez fort maintenant.",
      rebindLabel: "Reliure imminente",
      rebindDetail:
        "Il passe sa prochaine action à refaire ses liens brisés, au lieu d'attaquer.",
    },
    archivist: {
      inkwellsLabel: "Encriers de l'Archiviste",
      inkwellsCompact: "Encriers {{count}}/2",
      inkwellsDetail:
        "{{count}}/2 encrier(s) en vie. L'encrier noir corrompt vos cartes (+1 coût, {{cost}} carte(s) touchée(s)) ; l'encrier pâle les censure (amélioration et version encrée perdues, {{text}} carte(s) touchée(s)). Détruire un encrier lève ses effets, mais son Index corrompu peut en rappeler un. Vaincre l'Archiviste détruit aussi ses encriers.",
      costLabel: "Coûts corrompus",
      costCompact: "+1 coût ×{{count}}",
      costDetail:
        "{{count}} de vos cartes coûtent +1 tant que cet encrier est en vie. Détruisez-le pour lever la corruption.",
      textLabel: "Cartes censurées",
      textCompact: "Censure ×{{count}}",
      textDetail:
        "{{count}} de vos cartes ne gardent que leur version de base : ni amélioration, ni version encrée. Le reste de leur effet fonctionne. Détruisez cet encrier pour les rétablir.",
    },
  },
  creatureEffects: {
    FREE_INKED_CARD:
      "La prochaine carte jouée avec de l’Encre ce tour n’en coûte pas, mais s’épuise",
    NEXT_INK_DISCOUNT:
      "La prochaine carte jouée avec de l’Encre ce tour coûte {{value}} Encre de moins",
    KEEP_BLOCK_NEXT_TURN: "Garde jusqu’à {{value}} armure au prochain tour",
    DRAW_IF_TARGET_HAS_DEBUFF_one:
      "Si la cible a déjà {{threshold}} {{buff}}, pioche {{count}} carte",
    DRAW_IF_TARGET_HAS_DEBUFF_other:
      "Si la cible a déjà {{threshold}} {{buff}}, pioche {{count}} cartes",
    POISON_ON_WEAK_ATTACK:
      "Jusqu’à votre prochain tour, chaque ennemi Faible qui attaque subit {{value}} Poison",
    SAP_NEXT_ATTACK:
      "Si un ennemi est déjà Faible et Vulnérable, chaque coup de sa prochaine attaque perd {{value}} dégâts",
    DISCARD_CHOICE:
      "Défausse une carte de votre choix : un Statut ou une Malédiction rapporte {{value}} Encre et 1 Énergie",
    RETURN_NEXT_TURN:
      "Si la cible survit, cette carte revient dans votre main au prochain tour (une fois par combat)",
    KILL_REWARD:
      "Si un ennemi est mort ce tour, gagne 1 Énergie et soigne {{value}} PV",
    EXHAUST_CLOGS_IN_DISCARD:
      "Épuise ensuite les Statuts et Malédictions de votre défausse",
    DAMAGE_IF_ATTACK_PLAYED:
      "Si vous avez déjà joué une Attaque ce tour, inflige {{value}} dégâts",
    DAMAGE_PER_CARD_IN_HAND: "Inflige {{value}} dégâts par autre carte en main",
    BLOCK_PER_CARD_PLAYED:
      "Gagne {{value}} armure par carte jouée ce tour, celle-ci comprise",
    DAMAGE_WITHOUT_BLOCK: "Sans armure, inflige {{value}} dégâts",
    BLOCK_WITH_BLOCK: "Avec de l’armure, gagne {{value}} armure",
    STRENGTH_IF_ENEMY_DIED:
      "Si un ennemi est mort ce tour, gagne {{value}} Force",
  },
  identityEffects: {
    BLOCK_PER_CARD_IN_HAND: "Gagne {{value}} armure par carte en main",
    DRAW_AND_READ: "Pioche {{value}} carte(s)",
    VULNERABLE_IF_ATTACK_READ:
      "Si c’est une Attaque : applique {{value}} Vulnérable à tous les ennemis (2 tours)",
    BLOCK_IF_SKILL_READ: "Une Compétence : gagne {{value}} armure",
    ENERGY_IF_POWER_READ: "Un Pouvoir : gagne {{value}} énergie",
    UPGRADE_HAND: "Améliore toutes les cartes de votre main",
    INK_PER_UPGRADE: "Gagne {{value}} encre par carte améliorée ainsi",
    STRIKE_PER_UPGRADED_IN_HAND:
      "Frappe une fois de plus par autre carte améliorée en main ({{limit}} de plus au maximum)",
    BLOCK_ALLIES: "Vos alliés gagnent {{value}} armure",
    BLOCK_IF_NO_ALLY: "Sans allié : {{value}} armure de plus",
    ALLY_ACTS_OR_DRAW:
      "Un allié agit aussitôt. Sans allié : pioche {{value}} carte(s) de plus",
    ALLY_ACTS_OR_DRAW_power:
      "Un allié agit aussitôt. Sans allié : pioche {{value}} carte(s)",
    TRIGGER_BLEED: "Déclenche le Saignement de la cible",
    THORNS_IF_TARGET_WEAK: "Si la cible est Faible : {{value}} Épines de plus",
    OFFER_CHEAPEST_DISCARD:
      "Épuise la carte la moins chère de votre défausse : gagne {{value}} Force",
  },
  pillarEffects: {
    DISTILL_POISON:
      "Retire la moitié du Poison d’un ennemi : gagne autant d’Armure (max. {{value}}) et 1 Encre par tranche de 4",
    DISTILL_LESS: "N’en retire que le tiers, pour le même gain",
    DAMAGE_PER_BORROWED_ENERGY:
      "Inflige {{value}} dégâts de plus par Énergie empruntée ce tour (max. {{max}})",
    POISON_PER_EXHAUSTED_CARD:
      "Applique {{value}} Poison à tous les ennemis par carte déjà épuisée",
    BURN_CLOGS:
      "Épuise les Statuts et Malédictions de votre main : {{value}} dégâts de plus à tous les ennemis pour chacun",
    BURN_CLOGS_IN_DISCARD:
      "Fait de même avec {{limit}} Statuts ou Malédictions de la défausse",
    DAMAGE_PER_THORNS: "Inflige {{value}} fois vos Épines à tous les ennemis",
    DAMAGE_PER_REALM:
      "Inflige {{value}} dégâts par royaume différent joué ce combat, celui-ci compris",
    realms_one: "{{count}} royaume",
    realms_other: "{{count}} royaumes",
    realmsPlayed: "Royaumes joués ce combat : {{count}} ({{realms}})",
    noRealmPlayed: "Royaumes joués ce combat : 0",
    borrowedEnergy: "Énergie empruntée ce tour : {{value}}",
  },
  storyDiscounts: {
    FIRST_INK_DISCOUNT: {
      badge: "1RE CARTE ENCRÉE -{{value}}",
      label: "Taliesin",
      text: "La première carte jouée avec de l’Encre dans ce combat coûte {{value}} Encre de moins",
    },
    COSTLY_CARD_DISCOUNT: {
      badge: "1RE CARTE À 3+ : -{{value}}",
      label: "Chant de Quetzalcoatl",
      text: "La première carte à 3 Énergie ou plus de ce combat coûte {{value}} Énergie de moins",
    },
  },
  turnBonuses: {
    FREE_INKED_CARD: {
      badge: "ENCRE GRATUITE",
      label: "Palimpseste",
    },
    ALLY_GUARD: {
      badge: "GARDE DU CORPS {{value}}",
      label: "Serment du garde",
      text_one: "Un allié prend le prochain coup à votre place ce tour",
      text_other:
        "Un allié prend les {{value}} prochains coups à votre place ce tour",
    },
    NEXT_INK_DISCOUNT: {
      badge: "ENCRE -{{value}}",
      label: "Prêtre du tombeau",
    },
    POISON_ON_WEAK_ATTACK: {
      badge: "FEU-FOLLET {{value}}",
      label: "Feu-follet de Morrigan",
    },
    KEEP_BLOCK_NEXT_TURN: {
      badge: "ARMURE GARDÉE {{value}}",
      label: "Troll du givre",
    },
  },
  lastingPowers: {
    INK_ON_ALLY_ACTION: {
      badge: "COMPAGNON {{value}}",
      label: "Compagnon de route",
      text: "Quand un allié agit, gagnez {{value}} Encre (2 fois par tour au plus). Sans allié : {{value}} Encre un tour sur deux",
    },
    BLOCK_ON_ALLY_ACTION: {
      badge: "ALLIÉ : ARMURE +{{value}}",
      label: "Compagnon de route",
      text: "Un allié qui agit gagne {{value}} Armure",
    },
    DAMAGE_ON_INK_OVERFLOW: {
      badge: "DÉBORDEMENT {{value}}",
      label: "Débordement",
      text: "Chaque Encre gagnée au-delà de votre maximum inflige {{value}} dégâts à tous les ennemis",
    },
    BLOCK_ON_INK_OVERFLOW: {
      badge: "BUVARD {{value}}",
      label: "Buvard",
      text: "Chaque Encre gagnée au-delà de votre maximum donne {{value}} Armure",
    },
    POISON_ON_EXHAUST: {
      badge: "CENDRES {{value}}",
      label: "Cendres vénéneuses",
      text: "Chaque carte épuisée applique {{value}} Poison à tous les ennemis",
    },
    DAMAGE_ON_UPGRADE: {
      badge: "SCRIPTORIUM {{value}}",
      label: "Le Scriptorium",
      text: "Chaque carte améliorée en combat inflige {{value}} dégâts à tous les ennemis",
    },
    BLEED_ON_REFRAIN: {
      badge: "TAMBOUR {{value}}/TOUR",
      label: "Tambour de sang",
      text_one:
        "Une fois par tour, fermer le Refrain déclenche le Saignement de tous les ennemis",
      text_other:
        "{{value}} fois par tour, fermer le Refrain déclenche le Saignement de tous les ennemis",
    },
    BLEED_BEFORE_REFRAIN: {
      badge: "TAMBOUR : SAIGNEMENT +{{value}}",
      label: "Tambour de sang",
      text: "Fermer le Refrain applique d’abord {{value}} Saignement à tous les ennemis",
    },
    CYCLE_EACH_TURN: {
      badge: "PILE : +{{value}} CARTE",
      label: "La Pile branlante",
      text_one:
        "Au début de votre tour, piochez 1 carte puis défaussez 1 carte au hasard",
      text_other:
        "Au début de votre tour, piochez {{value}} cartes puis défaussez {{value}} cartes au hasard",
    },
    DAMAGE_ON_RANDOM_DISCARD: {
      badge: "PILE {{value}}",
      label: "La Pile branlante",
      text: "Chaque carte défaussée au hasard inflige {{value}} dégâts à un ennemi au hasard",
    },
    DAMAGE_ON_HEAL: {
      badge: "HERBIER {{value}}",
      label: "Herbier",
      text: "Quand une carte vous soigne, elle inflige autant de dégâts à tous les ennemis, même à PV pleins (max. {{value}} par tour)",
    },
    COSTLY_CARD_REWARD: {
      badge: "PUPITRE {{value}}",
      label: "Le Pupitre",
      text: "Une fois par tour, jouer une carte à 2 Énergie ou plus (coût de base) fait piocher {{value}} cartes et rend 1 Énergie",
    },
    HERO_BLOCK_ON_ALLY_ACTION: {
      badge: "TABLE {{value}}",
      label: "La Table du conteur",
      text: "Quand un allié agit, gagnez {{value}} Armure. Sans allié : {{value}} Armure par tour. Une fois par combat, un allié qui devrait mourir reste à 1 PV",
    },
    SHORT_REFRAIN: {
      badge: "CHŒUR {{value}}/TOUR",
      label: "Chœur",
      text_one: "Une fois par tour, le Refrain se ferme dès le 2ᵉ temps",
      text_other:
        "{{value}} fois par tour, le Refrain se ferme dès le 2ᵉ temps",
    },
    INK_ON_REFRAIN: {
      badge: "REFRAIN : ENCRE +{{value}}",
      label: "Chœur",
      text: "Le premier Refrain fermé de chaque tour donne {{value}} Encre",
    },
    KEEP_BLOCK: {
      badge: "GARDE {{value}}",
      label: "Labyrinthe",
      text: "Au début de votre tour, gardez jusqu’à {{value}} Armure au lieu de tout perdre",
    },
    DAMAGE_ON_EXHAUST: {
      badge: "ÉCLIPSE {{value}}",
      label: "Vœu d’éclipse",
      text: "Chaque carte épuisée inflige {{value}} dégâts à tous les ennemis",
    },
    BLOCK_EACH_TURN: {
      badge: "ARMURE +{{value}}/TOUR",
      label: "Bosquet ancien",
      text: "Au début de chaque tour, gagnez {{value}} Armure",
    },
    THORNS_EACH_TURN: {
      badge: "ÉPINES +{{value}}/TOUR",
      label: "Bosquet ancien",
      text_one: "Au début de chaque tour, gagnez {{value}} Épine",
      text_other: "Au début de chaque tour, gagnez {{value}} Épines",
    },
    DRAW_ON_CLOG_DRAWN: {
      badge: "PRÉSAGE {{value}}",
      label: "Présage astral",
      text_one:
        "Quand vous piochez un Statut ou une Malédiction, piochez {{value}} autre carte",
      text_other:
        "Quand vous piochez un Statut ou une Malédiction, piochez {{value}} autres cartes",
    },
    THIRD_CARD_REWARD: {
      badge: "3ᵉ CARTE +{{value}}",
      label: "Héritage des conteurs",
      text_one:
        "À la 3ᵉ carte jouée de chaque tour, piochez {{value}} carte et gagnez {{value}} Encre",
      text_other:
        "À la 3ᵉ carte jouée de chaque tour, piochez {{value}} cartes et gagnez {{value}} Encre",
    },
    QUIET_TURN_REWARD: {
      badge: "ÉTUDE +{{value}} PV",
      label: "Étude silencieuse",
      text: "Au début de votre tour, si vous avez joué 3 cartes ou moins au tour précédent, piochez 1 carte et soignez {{value}} PV",
    },
    FROST_EACH_TURN: {
      badge: "GIVRE {{value}}",
      label: "Sorcière de givre",
      text_one:
        "Au début de chaque tour, appliquez 1 Faible à tous les ennemis, puis gagnez {{value}} Épine par ennemi Faible",
      text_other:
        "Au début de chaque tour, appliquez 1 Faible à tous les ennemis, puis gagnez {{value}} Épines par ennemi Faible",
    },
    ARCHIVE_REWARD: {
      badge: "ARCHIVE +{{value}}",
      label: "Archives cosmiques",
      text: "Une fois par tour, archiver une carte donne {{value}} Armure et 1 Concentration",
    },
    STRENGTH_ON_EXHAUST: {
      badge: "SAGA {{value}}/TOUR",
      label: "Gardienne des sagas",
      text_one: "Une fois par tour, épuiser une carte donne 1 Force",
      text_other:
        "Jusqu’à {{value}} fois par tour, épuiser une carte donne 1 Force",
    },
    DAMAGE_EACH_TURN: {
      badge: "ÉPOPÉE {{value}}",
      label: "Épopée",
      text: "À la fin de votre tour, infligez {{value}} dégâts à tous les ennemis",
    },
    BLOOD_EACH_TURN: {
      badge: "FORCE +{{value}}/TOUR",
      label: "Codex de sang",
      text: "Au début de chaque tour, gagnez {{value}} Force et 1 Encre",
    },
    THORNS_ON_EXHAUST: {
      badge: "HOMME VERT {{value}}",
      label: "Vers de l’Homme Vert",
      text_one:
        "Jusqu’à 3 fois par tour, épuiser une carte donne {{value}} Épine et soigne 1 PV",
      text_other:
        "Jusqu’à 3 fois par tour, épuiser une carte donne {{value}} Épines et soigne 1 PV",
    },
    STRENGTH_ON_CLOG: {
      badge: "ANANSI {{value}}",
      label: "Codex d’Anansi",
      text: "Une fois par tour, piocher ou recevoir un Statut ou une Malédiction donne {{value}} Force et 1 Encre",
    },
  },
  playerStats: {
    block: "Armure",
    strength: "Force",
    focus: "Concentration",
    blockTooltip:
      "Absorbe les dégâts entrants ce tour. Réinitialise au début de votre tour.",
    strengthTooltip: "Augmente tous les dégâts infligés de {{value}}.",
    focusTooltip: "Augmente l'armure gagnée de {{value}}.",
    attackBonusBadge: "ATQ +{{value}}",
    doubledDamageBadge: "DÉGÂTS ×2",
    doubledDamageLabel: "Dégâts doublés",
    doubledDamageTooltip:
      "La prochaine carte qui inflige des dégâts en inflige le double. Les autres cartes n’usent pas ce bonus.",
    inkRageBadge: "RAGE {{value}}",
    inkRageLabel: "Rage des âges",
    inkRageTooltip:
      "Une fois par tour, quand vous dépensez de l’Encre, gagnez {{value}} Force pour ce combat.",
    attackBonusTooltip:
      "Vos cartes Attaque infligent {{value}} dégât(s) supplémentaire(s).",
    extraCardCost: "Cartes +{{value}} coût",
    drawPenalty: "Pioche -{{value}}",
    nextDrawDiscard: "Prochaine pioche en défausse",
    inkPowerLocked: "Pouvoir d'encre bloqué",
    inkPowersLocked: "Pouvoirs d’Encre bloqués",
    inkPowersLockedBadge: "ENCRE BLOQUÉE",
    inkPowersLockedDetail:
      "Ce tour, vous ne pouvez ni utiliser vos pouvoirs d’Encre ni Réécrire. Vous pouvez toujours jouer vos cartes avec de l’Encre.",
  },
  cardPicker: {
    cancel: "Annuler",
    noCards: "Aucune carte disponible.",
  },
  preBoss: {
    label: "Antichambre",
    title: "L'Antichambre",
    flavorText:
      "Les torches vacillent sans raison. La salle suivante pèse déjà sur l'air — dense, patiente, immobile.",
    subtitle: "Une seule voie. Choisissez-la avec soin.",
    hp: "PV : {{current}}/{{max}}",
    healTitle: "Halte de repos",
    healDesc:
      "L'eau qui coule sur ces pierres porte l'odeur de l'encre. Quelque chose d'écrit dans ces murs peut encore vous refermer.",
    upgradeTitle: "Forge des marges",
    upgradeDesc:
      "Un établi chargé d'outils d'enlumineur. Améliorez une carte avant le boss.",
    upgradeHint: "Choisissez une carte pour comparer ses deux améliorations",
    upgradeNone: "Aucune carte à améliorer",
    healFull: "PV déjà au maximum : passer sans gain",
    upgradeAction: "Améliorer",
    huntTitle: "Le défi du gardien",
    huntDesc:
      "Un adversaire veille à l'entrée. Le vaincre libère un fragment de relique perdue.",
    huntOdds:
      "Une fois sur deux, ce gardien est particulièrement fort. Il garde alors une relique ; sinon, une carte rare.",
    healSignal: "+{{amount}} PV ({{after}}/{{max}})",
    upgradeSignal: "Améliorer 1 carte",
    huntSignal: "Affronter le gardien",
    huntSignalWithResources: "Affronter le gardien (+{{resources}})",
  },
  special: {
    bazaar: {
      label: "Bazar des Reliques",
      title: "Le Marchand des Âmes",
      description:
        "Un étrange marchand vous propose d’échanger vos trésors. Les offres se renouvellent après chaque échange.",
      offers: "Offres du marchand",
      empty: "Le marchand n’a plus rien à offrir.",
      against: "contre",
      owned: "Vos reliques",
      exchange: "Échanger",
    },
    choiceUnavailable: "Choix impossible pour le moment",
    choiceNoCards:
      "Vous n’avez pas encore débloqué assez de cartes de ce type pour ce personnage",
    choiceNoRelics: "Plus aucune relique à proposer",
    healTitle: "Halte de repos",
    healDesc:
      "Entre deux rangées de grimoires, une vasque de pierre affleure le sol. L'eau qui s'en écoule porte l'odeur de l'encre et du vieux parchemin. On dit que les mots des livres détruits s'y sont dissous — et qu'en boire, c'est laisser quelque chose d'écrit vous recoudre de l'intérieur.",
    currentHp: "Actuel : {{current}}/{{max}}",
    healAction: "Soigner",
    healChoiceHint:
      "Choisissez entre vous soigner gratuitement ou retirer une carte contre un lourd sacrifice de PV.",
    healPurgeAction: "Retirer une carte",
    upgradeTitle: "Forge des marges",
    upgradeHint: "Choisissez une carte pour comparer ses deux améliorations",
    upgradeAction: "Améliorer",
    eventLabel: "Événement",
    scribeMeeting: "Rencontre {{number}} sur {{total}}",
    relicLabel: "Relique révélée",
    eventStats: "PV : {{current}}/{{max}} - Or : {{gold}}",
    choiceSignals: {
      bossWeakened: "Boss final affaibli (−{{percent}} % de PV)",
      bossStrengthened: "Boss final renforcé (+{{percent}} % de PV)",
      goldCost: "-{{amount}} or",
      goldCostFrom: "Dès {{amount}} or",
      hpCost: "-{{amount}} PV (reste {{left}})",
      hpCostOnly: "-{{amount}} PV",
      hpCostCapped: "-{{amount}} PV au lieu de {{full}} (vous gardez 1 PV)",
      maxHpCost: "-{{amount}} PV max",
      maxHpGain: "+{{amount}} PV max",
      ally: "Nouvel allié",
      hpGain: "+{{amount}} PV",
      goldGain: "+{{amount}} or",
      removeCard: "Retirer une carte",
      chooseCard_one: "1 carte proposée",
      chooseCard_other: "1 carte au choix parmi {{count}}",
      costLabel: "Coût :",
      gainLabel: "Gain :",
      chooseRelic: "Choisir une relique",
      relic: "Gagner une relique",
    },
    purgePickerTitle: "Choisissez une carte à retirer",
    purgePickerSubtitle:
      "Cette carte sera définitivement supprimée de votre deck.",
    eventContinue: "Continuer",
    eventPurgeAction: "Choisir une carte à retirer",
    eventRewardPickerTitle: "Choisissez 1 carte",
    eventRewardPickerSubtitle:
      "Le scriptorium vous propose des cartes alignées avec l'archétype choisi.",
    relicPickerTitle: "Choisissez une relique",
    relicPickerSubtitle: "Le caveau n'en vend qu'une.",
    relicPickerEmpty: "Aucune relique disponible.",
  },
  startMerchant: {
    kicker: "Avant-partie",
    title: "Marchand des origines",
    subtitle:
      "Échangez vos ressources de la Bibliothèque contre des bonus pour l'expédition.",
    noResources: "Aucune ressource disponible",
    cost: "Coût",
    bought: "Acheté",
    trade: "Échanger",
    insufficient: "Ressources insuffisantes",
    bonusGoldName: "Bourse d'éclaireur",
    bonusGoldDescription: "+{{amount}} or pour cette expédition",
    bonusMaxHpName: "Bénédiction de cuir",
    bonusMaxHpDescription: "+{{amount}} PV max pour cette expédition",
    continue: "Continuer l'aventure",
    offerType: {
      CARD: "Carte",
      RELIC: "Relique",
      USABLE_ITEM: "Consommable",
      ALLY: "Allié",
      BONUS_GOLD: "Bonus or",
      BONUS_MAX_HP: "Bonus PV max",
      default: "Offre",
    },
  },
  // Alias de compatibilite pour une ancienne faute de frappe de cle i18n.
  startMarchant: {
    bonusGoldName: "Bourse d'éclaireur",
    bonusGoldDescription: "+{{amount}} or pour cette expédition",
    bonusMaxHpName: "Bénédiction de cuir",
    bonusMaxHpDescription: "+{{amount}} PV max pour cette expédition",
  },
  shop: {
    kicker: "Acheter ou retirer une carte",
    title: "Marchand",
    stall: "Objets sur le comptoir",
    hint: "Choisissez avec soin : l'or dépensé ne reviendra pas.",
    relicHint: "Une seule relique vendue par visite.",
    merchantLines: {
      welcome:
        "Approchez. Chaque objet a déjà appartenu à une histoire qui n'est jamais revenue.",
      purchase: "Un choix intéressant. Voyons s'il vous gardera en vie.",
      reroll:
        "Rien ne se perd ici. Je change seulement ce que vous pouvez voir.",
      leave:
        "Gardez votre or, alors. Les chapitres suivants seront moins patients.",
    },
    gold: "Or",
    itemName: {
      heal: "Soin",
      maxHp: "PV max",
      purge: "Retirer une carte",
      bloodPurge: "Retirer contre des PV",
      ally: "Allié",
      relic: "Relique",
      item: "Objet",
    },
    itemDescription: {
      heal: "Restaure {{amount}} PV",
      maxHp: "+{{amount}} PV max",
      purge:
        "Retire 1 carte de votre deck. Chaque retrait acheté rend les suivants plus chers.",
      bloodPurge:
        "Retire 1 carte de votre deck en sacrifiant {{amount}} PV. Chaque retrait acheté rend les suivants plus chers.",
    },
    lockedAlly: {
      title: "Place fermée",
      description:
        "L’histoire « {{story}} » ({{realm}}) permet de recruter un compagnon de combat.",
      where: "À la Bibliothèque",
    },
    energyCost: "{{cost}} énergie",
    sold: "VENDU",
    soldOut: "RUPTURE",
    inventoryFull: "Inventaire plein",
    unavailable: {
      invalid: "Offre indisponible",
      relicLimit: "Une seule relique par visite",
      gold: "Or insuffisant",
      hp: "PV insuffisants pour ce sacrifice",
      deck: "Vous devez conserver au moins une carte",
      inventory: "Inventaire plein",
      allies: "Aucune place d’allié disponible",
      owned: "Déjà acquis",
      fullHealth: "Vos PV sont déjà au maximum",
    },
    priceGold: "{{price}} or",
    priceHp: "{{price}} PV",
    purgesLeft: "Retraits restants : {{count}}",
    reroll: "Renouveler les offres ({{price}} or)",
    rerollFree: "Renouveler les offres (gratuit)",
    autoRestock:
      "Besace du négociant : réapprovisionnement auto, {{count}} charge restante.",
    leave: "Quitter le marchand",
    purgePickerTitle: "Choisissez une carte à retirer",
    purgePickerSubtitle:
      "Cette carte sera définitivement supprimée de votre deck.",
    purgePickerPrice:
      "Cette carte sera définitivement supprimée de votre deck. Prix : {{price}}, payé au choix de la carte.",
  },
  rules: {
    quickGuide: "Guide rapide",
    back: "Retour",
    close: "Fermer",
    gameTitle: "Panlibrarium",
    pageTitle: "Règles du jeu",
    sections: {
      overview: {
        title: "Aperçu",
        emoji: "📚",
        text: "Panlibrarium est un roguelike deck-builder : vous progressez salle après salle, vous renforcez votre deck, puis vous affrontez le boss du royaume. Chaque décision compte : cartes choisies, reliques, gestion de vos ressources et ordre des combats. Le but est de survivre aux 3 étages et vaincre les boss.",
      },
      runStructure: {
        title: "Structure d'une partie",
        emoji: "🧭",
        bullets: [
          "Une expédition se compose de 3 étages.",
          "Chaque étage contient 8 salles, à parcourir de bas en haut.",
          "La difficulté monte progressivement jusqu'au combat de boss.",
          "Après un boss, vous passez au royaume suivant avec de nouveaux ennemis et thèmes.",
        ],
      },
      combat: {
        title: "Le combat",
        emoji: "⚔️",
        intro:
          "Le combat repose sur l'énergie, la main, la pioche et la défausse. Vous jouez vos cartes pendant votre tour, puis les ennemis agissent.",
        turnTitle: "Déroulé d'un tour",
        steps: [
          "Début de tour : énergie restaurée (3), effets des reliques appliqués.",
          "Tour joueur : jouer des cartes depuis la main (coût en énergie).",
          "Fin de tour : la main est défaussée, puis phase ennemie.",
          "Phase ennemie : attaques par ordre de vitesse.",
        ],
      },
      cardTypes: {
        title: "Types de cartes",
        emoji: "🃏",
        attack: "Attaque",
        attackDesc: "inflige des dégâts.",
        skill: "Compétence",
        skillDesc: "défense, pioche, gain de ressources, utilitaires.",
        power: "Pouvoir",
        powerDesc: "effets persistants, souvent très puissants.",
        upgradesPrefix: "Les cartes peuvent être",
        upgradesKey: "améliorées",
        upgradesSuffix: "pour augmenter leurs effets ou réduire leur coût.",
      },
      ink: {
        title: "L'encre",
        emoji: "🖋️",
        bullets: [
          "L'encre est la ressource secondaire du combat. La réserve du Scribe est de 5, celle des autres héros de 3.",
          "Certaines reliques et une histoire de la Bibliothèque agrandissent cette réserve.",
          "Marquer une carte avec de l'encre (coût variable) amplifie son effet.",
          "Chaque pouvoir d'encre s'utilise une fois par tour.",
          "Chaque héros a ses propres pouvoirs d'encre. Ceux du Scribe sont ci-dessous.",
          "Une fois par combat, « Réécrire » change un mot de l'attaque annoncée d'un ennemi : son nombre, son verbe ou sa cible.",
        ],
        tableHeaders: {
          power: "Usage",
          cost: "Coût",
          effect: "Effet",
        },
        rows: [
          {
            power: "Calligraphie",
            cost: "2 encre",
            effect: "Améliore 2 cartes aléatoires en main (ce combat).",
          },
          {
            power: "Encre Noire",
            cost: "4 encre",
            effect:
              "Inflige à tous les ennemis deux fois votre encre avant la dépense.",
          },
          {
            power: "Sceau",
            cost: "4 encre",
            effect:
              "Gagne 6 armure, plus 2 par carte améliorée en main (maximum +6).",
          },
          {
            power: "Réécrire le nombre",
            cost: "3 encre",
            effect: "L'attaque perd la moitié de sa force.",
          },
          {
            power: "Réécrire le verbe",
            cost: "3 encre",
            effect:
              "L'ennemi frappe Faible, et devient Vulnérable ce tour et le suivant.",
          },
          {
            power: "Réécrire la cible",
            cost: "4 encre",
            effect: "L'ennemi frappe un autre ennemi. Impossible sur un boss.",
          },
        ],
      },
      rooms: {
        title: "Les salles",
        emoji: "🚪",
        tableHeaders: {
          room: "Salle",
          content: "Contenu",
          reward: "Récompense",
        },
        rows: [
          {
            room: "Combats",
            content: "1 à 4 ennemis",
            reward: "Or + 3 cartes à choisir",
          },
          {
            room: "Élite",
            content: "1 ennemi élite, au milieu de l'étage",
            reward: "Or bonus + relique",
          },
          {
            room: "Marchand",
            content:
              "Cartes, reliques (une par visite), objets, soins, retrait d'une carte",
            reward: "-",
          },
          {
            room: "Spéciale",
            content:
              "Soin de 30 % des PV max, amélioration de carte, événement ou bazar de reliques",
            reward: "-",
          },
          {
            room: "Antichambre",
            content:
              "Au choix : soin, amélioration d'une carte ou combat contre un gardien",
            reward: "Une relique ou une carte rare si vous battez le gardien",
          },
          {
            room: "Boss",
            content: "Boss du royaume",
            reward:
              "1 carte rare, 1 relique parmi 3 et des ressources du royaume",
          },
        ],
      },
      buffs: {
        title: "Effets positifs et négatifs",
        emoji: "📊",
        tableHeaders: {
          effect: "Effet",
          impact: "Impact",
        },
        rows: [
          {
            effect: "Armure",
            impact:
              "Encaisse les dégâts avant les PV. Elle disparaît au début du tour suivant de celui qui la porte, sauf effet contraire.",
          },
          {
            effect: "Force",
            impact: "Ajoute 1 dégât par point à chaque attaque.",
          },
          {
            effect: "Concentration",
            impact:
              "Ajoute 1 armure par point à chaque gain d'armure d'une carte.",
          },
          {
            effect: "Vulnérable",
            impact:
              "La cible subit 50 % de dégâts en plus, que la carte en pose 1 ou 4. Le chiffre affiché sur elle compte les tours restants.",
          },
          {
            effect: "Faible",
            impact:
              "La cible inflige 25 % de dégâts en moins avec ses attaques, que la carte en pose 1 ou 4. Le chiffre affiché sur elle compte les tours restants.",
          },
          {
            effect: "Poison",
            impact:
              "En fin de tour, 1 dégât par cumul malgré l'armure, puis perd 1 cumul.",
          },
          {
            effect: "Saignement",
            impact:
              "En fin de tour, 1 dégât par cumul malgré l'armure. Ne diminue pas, mais s'arrête à la fin de sa durée.",
          },
          {
            effect: "Épines",
            impact: "Renvoie des dégâts à chaque attaquant.",
          },
        ],
      },
      tips: {
        title: "Conseils de départ",
        emoji: "💡",
        bullets: [
          "Gardez un deck compact au début : moins de cartes, plus de cohérence.",
          "Priorisez les cartes de défense avant le premier boss.",
          "Dépensez l'encre quand l'impact est décisif, pas automatiquement.",
          "Le marchand est idéal pour retirer les cartes faibles et stabiliser votre plan.",
        ],
      },
    },
  },
  events: {
    scriptorium_catalog: {
      title: "Le Catalogue du Scriptorium",
      flavorText:
        "Un pupitre rotatif présente trois index reliés par des fils d'encre. Chacun ouvre un rayon différent du Scriptorium, comme si les cartes y attendaient déjà votre décision.",
      description:
        "Choisissez une discipline. Le Scriptorium vous proposera ensuite trois cartes cohérentes avec cet axe.",
      choices: [
        {
          label: "Ouvrir les traites défensifs",
          description: "Choisissez 1 carte axée sur la défense.",
          outcomeText:
            "Les rayons coulissent avec un bruit de chaînes bien huilées. Des pages de garde, des sceaux et des bastions de papier se présentent à vous.",
        },
        {
          label: "Consulter les manuscrits de restauration",
          description: "Choisissez 1 carte axée sur le soin.",
          outcomeText:
            "Une odeur de baume, d'herbes sèches et d'encre claire remonte des étagères. Les ouvrages qui guérissent ont été sortis pour vous.",
        },
        {
          label: "Suivre les marges d'encre vive",
          description: "Choisissez 1 carte axée sur l’encre.",
          outcomeText:
            "Les filaments noirs se mettent à briller. Les pages choisies pulsent déjà d'une énergie liquide, prêtes à nourrir votre encre.",
        },
      ],
    },
    scarlet_index: {
      title: "L'Index Écarlate",
      flavorText:
        "Une table de consultation est couverte de fiches rouges. Certaines sont tachées de sang, d'autres noircies jusqu'au bord. Toutes semblent pointer vers des manières plus brutales de raconter une histoire.",
      description:
        "Choisissez une ligne de lecture agressive. L'index écarlate vous ouvrira ensuite trois cartes adaptées.",
      choices: [
        {
          label: "Suivre les annotations sanglantes",
          description: "Choisissez 1 carte axée sur le saignement.",
          outcomeText:
            "Les fiches se superposent en une piste nette. La douleur devient une méthode, et l'index vous remet des pages qui savent la prolonger.",
        },
        {
          label: "Explorer les pages consumées",
          description: "Choisissez 1 carte axée sur l’épuisement.",
          outcomeText:
            "Les coins brûlés s'effritent sous vos doigts. Ce qui disparaît vite laisse parfois la trace la plus utile, et le Scriptorium semble d'accord.",
        },
        {
          label: "Chercher les réserves d'encre ferreuse",
          description: "Choisissez 1 carte axée sur l’encre.",
          outcomeText:
            "L'encre y est plus lourde, presque métallique. Les cartes extraites de ce rayon promettent une puissance brève, mais dense.",
        },
      ],
    },
    war_ledger: {
      title: "Le Registre de Guerre",
      flavorText:
        "Sous une cloche de verre repose un registre massif, rempli de campagnes annotées, de retraits ordonnés et de blessures converties en doctrine. En l'ouvrant, vous sentez trois stratégies possibles tirer sur la reliure.",
      description:
        "Choisissez un plan de bataille. Le registre vous proposera ensuite trois cartes dans cette direction.",
      choices: [
        {
          label: "Étudier les lignes de boucliers",
          description: "Choisissez 1 carte axée sur la défense.",
          outcomeText:
            "Le registre s'ouvre sur des formations patientes et denses. Les cartes qui émergent parlent de tenue, de garde et de murs qui refusent de céder.",
        },
        {
          label: "Relire les campagnes d'attrition",
          description: "Choisissez 1 carte axée sur le saignement.",
          outcomeText:
            "Des cartes de blessures lentes, de pressions répétées et de coupures méthodiques glissent hors des pages. Rien ici n'est rapide ; tout y est fatal.",
        },
        {
          label: "Examiner les doctrines de sacrifice",
          description: "Choisissez 1 carte axée sur l’épuisement.",
          outcomeText:
            "Certaines manoeuvres ne servent qu'une fois. Le registre les classe pourtant parmi les plus importantes, et vous en confie trois exemples.",
        },
      ],
    },
    mysterious_tome: {
      title: "Le Tome Scellé",
      flavorText:
        "Derrière une vitrine brisée, un tome aux pages noires vous observe. L'encre à l'intérieur bouge d'elle-même, cherchant un lecteur depuis des décennies.",
      description: "Osez-vous l'ouvrir ?",
      choices: [
        {
          label: "Décacheter le tome",
          description: "Perdez 10 PV, gagnez 50 or.",
          outcomeText:
            "Vos doigts saignent sur les pages. Le tome boit, satisfait. Une pluie de pièces d'or glisse d'entre les feuilles, prix laissé par un autre lecteur, autrefois.",
        },
        {
          label: "Refermer la vitrine",
          description: "Rien ne se passe.",
          outcomeText:
            "Le tome se ferme dans un claquement sec. À travers le verre, vous voyez les pages se retourner, cherchant une autre victime.",
        },
      ],
    },
    ink_fountain: {
      title: "La Fontaine d'Encre",
      flavorText:
        "Au centre de la salle, une vasque de marbre noir déborde d'une encre lumineuse. Elle murmure dans une langue que vous n'avez jamais apprise — et pourtant, vous comprenez chaque mot.",
      description: "Que faites-vous de cette encre ?",
      choices: [
        {
          label: "Boire à la vasque",
          description: "Gagnez 5 PV et 25 or.",
          outcomeText:
            "L'encre est froide, étrangement douce. Elle rouvre vos blessures d'un côté et les referme de l'autre. Des mots anciens brillent un instant dans vos veines.",
        },
        {
          label: "Remplir vos poches",
          description: "Gagnez 75 or.",
          outcomeText:
            "L'encre se solidifie au contact de l'air en pièces d'or parfaitement rondes. Un marché équitable pour la Bibliothèque — elle reprend toujours ce qu'elle donne.",
        },
      ],
    },
    wandering_scribe: {
      title: "Le Scribe Errant",
      flavorText:
        "Un vieillard voûté erre entre les rayons, sa plume grattant le vide. Il ne semble pas vous voir jusqu'au moment où il se retourne brusquement. « Je peux te réécrire, dit-il. Contre paiement. »",
      description: "Ses services ont un coût. Ses soins, aussi.",
      choices: [
        {
          label: "Payer ses services (30 or)",
          description: "Perdez 30 or, gagnez 8 PV max.",
          outcomeText:
            "Il trace des runes dans votre paume. Elles brûlent, puis disparaissent. Vous vous sentez plus solide — plus difficile à effacer.",
        },
        {
          label: "Accepter ses soins",
          description: "Gagnez 10 PV.",
          outcomeText:
            "Il vous tamponne les blessures avec une encre étrange et repart sans un mot, sa plume reprenant son mouvement perpétuel.",
        },
      ],
    },
    ancient_sarcophagus: {
      title: "Le Sarcophage des Mots",
      flavorText:
        "Le sarcophage est debout, ses inscriptions luisant d'une lumière d'outre-monde. Le couvercle tremble légèrement, comme si quelque chose à l'intérieur cherchait à sortir — ou à vous faire entrer.",
      description:
        "L'essence à l'intérieur peut vous fortifier... à quel prix ?",
      choices: [
        {
          label: "Absorber l'essence",
          description: "Gagnez 8 PV max.",
          outcomeText:
            "L'énergie ancienne vous enveloppe. Quelque chose de vieux s'installe en vous — bienveillant, pour l'instant.",
        },
        {
          label: "Prendre le risque",
          description: "Gagnez 18 PV max, perdez 15 PV.",
          outcomeText:
            "L'essence vous traverse comme un courant. Elle prend plus qu'elle ne donne dans l'immédiat — mais les cicatrices virent au violet, signe d'une transformation profonde.",
        },
        {
          label: "Laisser scellé",
          description: "Rien ne se passe.",
          outcomeText:
            "Vous vous éloignez. Derrière vous, le couvercle cesse de trembler. Ce n'était peut-être pas si urgent, finalement.",
        },
      ],
    },
    whispering_idol: {
      title: "L'Idole Chuchotante",
      flavorText:
        "L'idole est à peine plus grande que votre main, taillée dans un marbre couleur de cendre. Quand elle parle, toute la salle retient son souffle. « Tu veux de l'or, dit-elle. Tout le monde en veut. Mais moi, je veux quelque chose de toi. »",
      description: "Un pacte de richesse maudite vous est proposé.",
      choices: [
        {
          label: "Accepter le pacte",
          description: "Gagnez 90 or. Ajoutez Parchemin Maudit à votre deck.",
          outcomeText:
            "L'or tombe de nulle part. Le pacte est scellé d'une encre noire qui tatoue votre poignet une fraction de seconde avant de disparaître.",
        },
        {
          label: "Forcer le destin",
          description:
            "Gagnez 140 or. Ajoutez 2 cartes Regret hantant à votre deck.",
          outcomeText:
            "L'idole rit — ou du moins, quelque chose qui y ressemble. Elle vous donne plus que demandé. Elle prend aussi plus que prévu.",
        },
        {
          label: "Refuser",
          description: "Vous repartez sans rien.",
          outcomeText:
            "L'idole se tait. Vous sentez son regard dans votre dos jusqu'à ce que vous quittiez la salle — et encore après.",
        },
      ],
    },
    ruthless_scrivener: {
      title: "Le Copiste Implacable",
      flavorText:
        "Assis à son pupitre, il révise un manuscrit avec une précision chirurgicale, biffant des passages entiers sans hésiter. En vous voyant entrer, il lève des yeux pales comme du papier. « Votre deck est trop verbeux. Je peux le corriger. »",
      description:
        "Retirer une carte coûte du sang. Mais un deck allégé vaut parfois le prix.",
      choices: [
        {
          label: "Payer en sang",
          description:
            "Perdez 10 PV. Retirez définitivement 1 carte de votre deck.",
          outcomeText:
            "Il opère avec sa plume comme avec un scalpel. Une douleur vive, puis le soulagement étrange de savoir qu'une voix inutile a été réduite au silence.",
        },
        {
          label: "Refuser et repartir",
          description: "Rien ne se passe.",
          outcomeText:
            "Il hausse les épaules et reprend son manuscrit. « Revenez quand vous serez prêt à être édité. » Il ne vous regarde pas partir.",
        },
      ],
    },
    loyal_scribe: {
      title: "Apprenti Scribe Égaré",
      flavorText:
        "Un jeune apprenti s'est perdu dans les méandres de la Bibliothèque depuis la Censure. Ses mains sont tachées d'encre jusqu'aux coudes, et il porte sous le bras une pile de grimoires qu'il essaie de sauver.",
      description:
        "Il cherche un protecteur. Ses connaissances des textes anciens pourraient vous être précieuses.",
      choices: [
        {
          label: "L'accueillir",
          description: "L'Apprenti Scribe rejoint votre groupe.",
          outcomeText:
            "Il vous suit avec un mélange de soulagement et de peur. Son savoir sera utile — à condition qu'il survive assez longtemps pour en faire la démonstration.",
        },
        {
          label: "Refuser",
          description: "Vous continuez seul.",
          outcomeText:
            "Il vous regarde vous éloigner sans un mot. Vous espérez qu'il trouvera un autre voyageur avant que les ombres de la Bibliothèque ne le rattrapent.",
        },
      ],
    },
    wandering_knight: {
      title: "Chevalier des Mots",
      flavorText:
        "Il se tient debout dans la pénombre, son armure couverte de runes gravées à la main. Sa bibliothèque a brûlé, ou pire, a été censurée. Il cherche un nouveau serment à prêter, une cause qui mérite d'être défendue.",
      description:
        "Sa magie de protection peut vous protéger. Son serment vous lierait l'un à l'autre.",
      choices: [
        {
          label: "Accepter son serment",
          description: "Le Chevalier des Mots rejoint votre groupe.",
          outcomeText:
            "Il pose un genou à terre, sa main sur l'un de vos grimoires comme serment. Quelque chose de chaud traverse vos veines, sa loyauté imprimée dans l'encre de son armure.",
        },
        {
          label: "Décliner",
          description: "Vous continuez votre chemin.",
          outcomeText:
            "Il hoche la tête, sans amertume. « Je trouverai une autre cause digne de moi. » Vous espérez que c'est vrai.",
        },
      ],
    },
    ink_familiar_encounter: {
      title: "Familier d'Encre",
      flavorText:
        "Quelque chose vous observe depuis l'ombre entre deux étagères — une silhouette à peine plus grande qu'un chat, faite entièrement d'encre vivante qui pulse doucement. Ses yeux, deux points d'encre brillante, ne vous quittent pas.",
      description:
        "Il cherche un maître. L'encre qui le compose réagit à votre présence.",
      choices: [
        {
          label: "L'apprivoiser",
          description: "Le Familier d'Encre rejoint votre groupe.",
          outcomeText:
            "Il s'approche lentement, renifle votre main, puis s'enroule autour de votre avant-bras comme un tatouage vivant. Il est à vous — et d'une certaine façon, vous êtes à lui.",
        },
        {
          label: "L'ignorer",
          description: "Vous continuez votre chemin.",
          outcomeText:
            "Il vous suit du regard jusqu'à ce que vous disparaissiez au détour d'une étagère. L'encre frémit. Puis le silence.",
        },
      ],
    },
    mirror_of_bronze: {
      title: "Le Miroir de Bronze",
      flavorText:
        "Le miroir de bronze poli trône entre deux colonnes de marbre. Il ne reflète pas votre visage, mais celui de quelqu'un que vous auriez pu être. La silhouette sourit et tend la main depuis l'autre côté du métal froid.",
      description: "Que faites-vous face à ce reflet venu de l'autre côté ?",
      choices: [
        {
          label: "Tendre la main en retour",
          description: "Gagnez 12 PV max. Perdez 15 PV.",
          outcomeText:
            "Vos doigts traversent le métal froid. La silhouette prend quelque chose de vous — de la vitalité brute — et en échange, grave de nouvelles lignes sur votre corps. Vous sortez avec plus de capacité et moins de certitudes.",
        },
        {
          label: "Briser le miroir",
          description:
            "Gagnez 90 or. Ajoutez 1 carte Regret hantant à votre deck.",
          outcomeText:
            "Le bronze vole en éclats. Les morceaux saignent quelques instants avant de se solidifier en pièces d'or. La silhouette disparaît avec un rire qui ressemble étrangement à de la reconnaissance. Les regrets restent.",
        },
        {
          label: "Regarder sans agir",
          description: "Rien ne se passe.",
          outcomeText:
            "Vous observez jusqu'à ce que la silhouette se lasse de vous et se détourne. Certaines vérités ne valent pas le prix de leur acquisition.",
        },
      ],
    },
    turning_house: {
      title: "La Maison qui Tourne",
      flavorText:
        "La salle pivote lentement sur elle-même, et les étagères changent de place quand vous ne les regardez pas. Dans le fauteuil au centre, une vieille femme tricote avec des aiguilles en os. Elle ne lève pas les yeux. « Assieds-toi, dit-elle. Les maisons qui tournent n'attendent pas. »",
      description: "Que demandez-vous à la gardienne de cette maison ?",
      choices: [
        {
          label: "S'asseoir et écouter",
          description: "Gagnez 14 PV max.",
          outcomeText:
            "Elle parle pendant ce qui semble des heures — en symboles, en images, dans des langues oubliées. Vous ne comprenez pas tout. Mais quand vous vous levez, votre corps est plus capable de tenir debout.",
        },
        {
          label: "Chercher la sortie de force",
          description: "Gagnez 75 or. Perdez 15 PV.",
          outcomeText:
            "La maison résiste. Les étagères bougent. Vous trébuchez, vous cognez des angles qui ne devraient pas exister. Mais vous trouvez la sortie — avec votre or et vos bleus.",
        },
        {
          label: "Prendre un objet sur l'étagère",
          description: "Gagnez 15 PV et 15 or.",
          outcomeText:
            "La vieille femme ne réagit pas — ou fait semblant. L'objet que vous prenez semble vous choisir autant que l'inverse. Équitable, pour une maison qui tourne.",
        },
      ],
    },
    skald_fire: {
      title: "Le Feu des Skalds",
      flavorText:
        "Le brasier au centre de la salle brûle depuis des siècles, sans bois ni carburant. Les flammes sont d'un bleu glacial. Quand vous approchez la main, ce n'est pas la chaleur qui mord — c'est un froid qui descend jusqu'à la moelle.",
      description: "Le feu des skalds exige un sacrifice ou un chant.",
      choices: [
        {
          label: "Plonger les mains dans le feu",
          description: "Gagnez 24 PV max. Perdez 20 PV.",
          outcomeText:
            "Le froid vous arrache un cri. Mais vos mains ressortent marquées de runes lumineuses qui s'effacent en quelques secondes. Ce que le feu a pris, il l'a rendu centuple sous une autre forme.",
        },
        {
          label: "Réciter une strophe",
          description: "Gagnez 50 or.",
          outcomeText:
            "Les flammes bleues vacillent. Elles reconnaissent les mots, ou peut-être les aiment-elles. De l'or tombe de l'air comme récompense pour un poème récité dans la bonne langue, au bon moment.",
        },
        {
          label: "Repartir sans un mot",
          description: "Rien ne se passe.",
          outcomeText:
            "Le feu reste indifférent. Certains brasiers attendent d'être honorés. Vous tournez le dos et repartez, intact.",
        },
      ],
    },
    blank_page: {
      title: "La Page Blanche",
      flavorText:
        "Au milieu d'un couloir vide, une page blanche est épinglée à hauteur d'yeux. Pas un mot. Pas une illustration. Et pourtant, vous avez le sentiment qu'elle vous attendait depuis le début de votre voyage — depuis peut-être avant.",
      description: "La page est vierge. Que faites-vous de ce vide ?",
      choices: [
        {
          label: "Écrire votre force",
          description: "Gagnez 8 PV max.",
          outcomeText:
            "Vous saisissez une plume qui n'était pas là un instant plus tôt. Les mots sortent d'eux-mêmes. La page les absorbe. Quand vous relevez les yeux, vous vous sentez plus solide — comme si vous veniez de vous réécrire un peu mieux.",
        },
        {
          label: "Effacer votre faiblesse",
          description: "Perdez 10 PV. Retirez 1 carte de votre deck.",
          outcomeText:
            "La page se déchire avec un son presque humain. Les morceaux se consument dans l'air. Quelque chose dans votre deck s'allège — une voix qui parlait trop fort, réduite au silence.",
        },
        {
          label: "Tourner les talons",
          description: "Rien ne se passe.",
          outcomeText:
            "Vous repartez. Derrière vous, vous entendez quelque chose s'écrire sur la page. Vous ne vous retournez pas.",
        },
      ],
    },
    sealed_reliquary: {
      title: "Le Reliquaire Scellé",
      flavorText:
        "Un reliquaire couvert de poussière est posé sur un socle au centre de la pièce. Il pulse d'une encre lumineuse, comme s'il attendait d'être réclamé depuis longtemps.",
      description:
        "Une relique vous est destinée parmi celles que renferme ce reliquaire.",
      choices: [
        {
          label: "Réclamer la relique",
          description: "Obtenez 1 relique.",
          outcomeText:
            "Vos doigts se referment sur l'objet. Le reliquaire se vide, apaisé. Ce qu'il gardait était pour vous — ou du moins, c'est ce qu'il veut vous faire croire.",
        },
        {
          label: "Laisser la relique",
          description: "Ne prenez rien. Continuez.",
          outcomeText:
            "Vous tournez le dos au reliquaire. Il vous regarde partir en silence. Peut-être vous rappellera-t-il, plus loin.",
        },
      ],
    },
    // ── GREEK ──────────────────────────────────────────────────────────────
    oracle_of_delphi: {
      title: "La Pythie de Delphes",
      flavorText:
        "La Pythie est assise sur son trépied d'or au-dessus d'une crevasse dont s'échappent des vapeurs d'encre. Ses yeux sont révulsés, ses lèvres forment des mots dans une langue de fumée. Elle ne vous regarde pas — elle regarde à travers le temps.",
      description: "Elle voit ce qui vous attend. Voulez-vous savoir ?",
      choices: [
        {
          label: "Écouter la prophétie",
          description: "Gagnez 12 PV max.",
          outcomeText:
            "Ses mots s'impriment en vous comme une encre indélébile. Vous ne comprenez pas tout — mais quelque chose en vous s'est préparé pour ce qui vient. Votre enveloppe s'en souvient, même si votre esprit l'oublie.",
        },
        {
          label: "Offrir un tribut (30 or)",
          description: "Perdez 30 or, gagnez 18 PV max.",
          outcomeText:
            "Elle accepte l'offrande sans la regarder. En échange, elle pose un doigt froid sur votre sternum — et une vie supplémentaire s'inscrit en vous, comme une révision dans les marges d'un manuscrit déjà terminé.",
        },
      ],
    },
    thread_of_ariadne: {
      title: "Le Fil d'Ariane",
      flavorText:
        "Un fil d'argent est tendu dans l'obscurité du couloir, courant entre les étagères comme une veine dans un corps de pierre. À l'une de ses extrémités, une femme dont les traits changent chaque fois que vous la regardez tient la bobine. « Ce fil te mènera à ce dont tu as besoin. Combien veux-tu en prendre ? »",
      description:
        "Le fil peut vous guider. Mais plus vous en prenez, plus vous vous liez.",
      choices: [
        {
          label: "Prendre un peu de fil",
          description: "Gagnez 8 PV max.",
          outcomeText:
            "Le fil vous guide le long d'un chemin que vous n'auriez pas trouvé seul. Il vous mène jusqu'à une salle baignée de lumière, puis disparaît. Vous avez trouvé ce qu'il fallait trouver.",
        },
        {
          label: "Dérouler la bobine entière",
          description: "Gagnez 24 PV max. Perdez 15 PV.",
          outcomeText:
            "Le fil se tend, trop. Il vous traverse, réécrit quelques chapitres, en arrache d'autres. Ce que vous gagnez en endurance, vous le payez en chair. Le labyrinthe prend toujours son péage.",
        },
        {
          label: "Laisser le fil",
          description: "Rien ne se passe.",
          outcomeText:
            "La femme range sa bobine sans un mot. Les labyrinthes ont des sorties même sans guide. Il faudra seulement chercher plus longtemps.",
        },
      ],
    },
    // ── RUSSIAN ────────────────────────────────────────────────────────────
    firebird_feather: {
      title: "La Plume de Zhar-Ptitsa",
      flavorText:
        "Une plume de feu doré est posée sur une étagère, brûlant sans consumer le bois, éclairant d'une lumière orange tous les grimoires alentour. Elle ne semble pas avoir de propriétaire — ou plutôt, elle attend d'en avoir un.",
      description:
        "La plume de l'Oiseau de Feu apporte la chance à qui sait la saisir.",
      choices: [
        {
          label: "Prendre la plume",
          description: "Gagnez 25 PV et 25 or.",
          outcomeText:
            "La plume brûle froid dans votre main — une contradiction qui devient une vérité. Sa chaleur vous traverse, cicatrisant ce qui était blessé, transformant ce qui n'avait pas de forme. De l'or tombe de vos poches comme effet secondaire, comme si la fortune suivait la lumière.",
        },
        {
          label: "La contempler avant de la prendre",
          description: "Gagnez 14 PV max.",
          outcomeText:
            "Vous observez sa lumière jusqu'à ce qu'elle s'imprime derrière vos paupières. Quand vous la prenez enfin, quelque chose de plus profond a déjà changé en vous — non pas la chair, mais le texte qui vous définit.",
        },
        {
          label: "La laisser pour un autre",
          description: "Rien ne se passe.",
          outcomeText:
            "La plume continue de brûler, indifférente. Peut-être que la prochaine personne à passer ici était celle qui en avait vraiment besoin. Peut-être que c'était vous.",
        },
      ],
    },
    kostchei_needle: {
      title: "L'Aiguille de Koschei",
      flavorText:
        "Une boite en os est ouverte sur un socle. À l'intérieur : un oeuf. Dans l'oeuf : un canard. Dans le canard : un lièvre. Dans le lièvre : une aiguille dont la pointe brille d'un noir absolu. Une voix sans source : « Mon âme est immortelle. Je peux en prêter un fragment. »",
      description:
        "Koschei l'Immortel propose un fragment d'éternité. Ses marches ont toujours un prix caché.",
      choices: [
        {
          label: "Accepter le fragment d'immortalité",
          description: "Gagnez 30 PV max. Perdez 25 PV.",
          outcomeText:
            "L'aiguille vous pique. La douleur est brève, intense — puis vient quelque chose d'autre, plus ancien que la douleur. Votre corps apprend une nouvelle définition de lui-même. Plus de capacité. Moins d'intégrité immédiate. C'est exactement ce que Koschei avait promis.",
        },
        {
          label: "Marchander les termes",
          description: "Gagnez 10 PV max et 25 or.",
          outcomeText:
            "Il rit — le son d'une bibliothèque qui brûle à l'envers. Mais il accepte. Un fragment plus petit, un prix plus petit. Quelque chose de précieux tombe de la boite en os comme par inadvertance.",
        },
        {
          label: "Refuser l'immortalité partielle",
          description: "Rien ne se passe.",
          outcomeText:
            "L'aiguille se remballe d'elle-même dans le lièvre dans le canard dans l'oeuf dans la boite. « Tu reviendras, dit la voix. Tout le monde revient. »",
        },
      ],
    },
    // ── VIKING ─────────────────────────────────────────────────────────────
    huginn_bargain: {
      title: "Le Regard de Huginn",
      flavorText:
        "Un corbeau d'une intelligence inquiétante est posé sur une étagère à hauteur des yeux. Ses iris sont entièrement blancs — les yeux d'Odin, dépouillés de leur pupille pour voir plus loin. Il incline la tête. « Le Allfather te regarde. Il a des questions sur toi. Laisse-le voir. »",
      description:
        "Odin veut voir à travers vous. Cette vision se paye toujours.",
      choices: [
        {
          label: "Offrir un oeil",
          description: "Gagnez 27 PV max. Perdez 20 PV.",
          outcomeText:
            "Le corbeau s'approche. Ce qui suit n'est pas de la douleur — c'est une réécriture. Odin vous voit de l'intérieur, et ce qu'il voit le satisfait assez pour laisser quelque chose en échange. Vous repartez avec moins d'intégrité et beaucoup plus de profondeur.",
        },
        {
          label: "Offrir de l'or à la place",
          description: "Perdez 30 or, gagnez 12 PV max.",
          outcomeText:
            "Le corbeau cligne de ses yeux blancs. Odin accepte l'or — les dieux ont toujours besoin d'or, même ceux qui prétendent le contraire. Un échange satisfaisant pour les deux parties.",
        },
        {
          label: "Refuser de se laisser voir",
          description: "Rien ne se passe.",
          outcomeText:
            "Le corbeau hausse ses ailes dans ce qui ressemble à un haussement d'épaules. « Il t'a déjà vu de toute façon, dit-il. Il voulait juste être poli. »",
        },
      ],
    },
    valkyrie_verdict: {
      title: "Le Verdict de la Valkyrie",
      flavorText:
        "Une guerrière en armure tachée d'encre vous observe depuis le haut d'une étagère. Elle écrit quelque chose dans un grand livre. Elle lève les yeux. « Je t'évalue, dit-elle simplement. Montre-moi ce que tu vaux. »",
      description:
        "Elle choisit qui mérite de continuer. Montrez-lui votre valeur.",
      choices: [
        {
          label: "Défendre votre valeur en mots",
          description: "Gagnez 10 PV max.",
          outcomeText:
            "Vous parlez. Elle écoute avec une attention absolue. Quand vous avez fini, elle note quelque chose et referme son livre. « Suffisant, dit-elle. Pour l'instant. » C'est un compliment, dans sa bouche.",
        },
        {
          label: "Lui montrer vos blessures",
          description: "Gagnez 25 PV.",
          outcomeText:
            "Elle inspecte chaque cicatrice avec la rigueur d'un architecte qui lit un plan. « Tu as survécu à tout ça. Alors tu peux survivre à ce qui vient. » Elle pose une main brièvement sur votre poitrine. La douleur diminue.",
        },
        {
          label: "Refuser l'évaluation",
          description: "Rien ne se passe.",
          outcomeText:
            "Elle marque un X dans son livre et dit quelque chose de définitif. Peut-être que vous serez réévalué plus tard. Peut-être pas.",
        },
      ],
    },
    // ── EGYPTIAN ───────────────────────────────────────────────────────────
    anubis_scales: {
      title: "La Balance d'Anubis",
      flavorText:
        "Anubis lui-même est debout dans la salle, sa tête de chacal tournée vers vous avec une curiosité sans émotion. Sur une balance de lapis-lazuli, une plume blanche attend. Il désigne votre poitrine. « Ton coeur, dit-il. Ou ce qui en tient lieu dans la Bibliothèque. »",
      description: "Anubis juge tous les coeurs. Le vôtre est-il assez léger ?",
      choices: [
        {
          label: "Présenter votre deck à la balance",
          description: "Gagnez 10 PV max.",
          outcomeText:
            "La balance oscille, hésite, puis penche du côté de la plume. « Pas parfait, dit Anubis. Mais suffisant pour continuer. » Il ajoute quelque chose dans vos réserves vitales avant de vous congédier d'un geste.",
        },
        {
          label: "Offrir une carte à la balance",
          description: "Perdez 10 PV. Retirez 1 carte. Gagnez 27 PV max.",
          outcomeText:
            "La balance se stabilise dans l'équilibre parfait. Anubis incline la tête avec une satisfaction rare. Ce que vous avez donné était ce qui alourdissait votre coeur.",
        },
        {
          label: "Fuir le jugement",
          description: "Ajoutez 2 cartes Regret hantant à votre deck.",
          outcomeText:
            "Vous courez. Derrière vous, Anubis note votre nom avec soin. Les dieux des morts n'oublient jamais les noms. Les Regrets vous rattrapent avant que vous ayez atteint la porte.",
        },
      ],
    },
    thoth_archives: {
      title: "Les Archives de Thoth",
      flavorText:
        "Thoth, le scribe des dieux, est assis à un pupitre monumental, son bec d'ibis effleurant un rouleau qui se déroule à l'infini. Il lève une main sans lever les yeux. « Je suis occupé à tout noter. Mais tu peux regarder. Ou même prendre. À tes risques. »",
      description:
        "Les archives de Thoth contiennent tout — y compris des choses que vous n'étiez pas censé voir.",
      choices: [
        {
          label: "Copier un parchemin légitimement",
          description: "Gagnez 10 PV max et 20 or.",
          outcomeText:
            "Thoth acquiesce sans lever les yeux. Vous copiez ce qui est permis. Sa connaissance s'imprime en vous comme de l'encre bien sèche — permanente, légitime, à vous.",
        },
        {
          label: "Voler le rouleau principal",
          description:
            "Gagnez 60 or. Ajoutez 1 carte Regret hantant à votre deck.",
          outcomeText:
            "Vos doigts se referment sur le rouleau. Thoth écrit quelque chose dans son grand livre sans lever les yeux. Il note toujours tout. Le rouleau se transforme en or dans vos mains, mais quelque chose de sa nature reste en vous sous forme de regret.",
        },
        {
          label: "Lire par-dessus son épaule",
          description: "Gagnez 8 PV max.",
          outcomeText:
            "Il vous laisse regarder. Il note même votre présence dans son livre. Un lecteur silencieux qui n'interrompt pas mérite toujours quelque chose.",
        },
      ],
    },
    sphinx_riddle: {
      title: "L'Énigme de la Grande Sphinge",
      flavorText:
        "La Sphinge bloque un couloir entre deux étagères immenses. Elle est vivante, patiente, et tient entre ses pattes un codex qu'elle lit avec une lenteur délibérée. Elle lève les yeux. « Une énigme, dit-elle. Pas de mauvaise réponse — juste des réponses différentes. »",
      description:
        "La Sphinge pose une question à laquelle toutes les réponses sont vraies. Chacune ouvre une porte différente.",
      choices: [
        {
          label: "Répondre : l'Encre",
          description: "Gagnez 35 or.",
          outcomeText:
            "Elle sourit — pour autant qu'une sphinge puisse sourire. « L'encre crée et détruit à la fois. Oui. Voilà qui te ressemble. » Elle dépose des pièces d'or entre ses pattes et vous laisse passer.",
        },
        {
          label: "Répondre : la Mémoire",
          description: "Gagnez 10 PV max.",
          outcomeText:
            "« La mémoire survit à tout, dit-elle. Même à la censure. Oui. » Elle pose une patte sur votre épaule une fraction de seconde — juste assez pour que quelque chose de sa propre permanence déteigne sur vous.",
        },
        {
          label: "Garder le silence",
          description: "Rien ne se passe.",
          outcomeText:
            "Elle attend une heure entière. Puis elle reprend son codex. « Le silence est aussi une réponse, dit-elle. Pas la plus utile, mais la plus honnête. » Elle s'écarte et vous laisse passer.",
        },
      ],
    },
    // ── LOVECRAFTIAN ───────────────────────────────────────────────────────
    forbidden_lexicon: {
      title: "Le Lexique Interdit",
      flavorText:
        "Le Bibliothécaire n'a pas de visage, ou plutôt il en a trop, qui se succèdent trop vite pour être comptés. Il tient un lexique dont les mots changent quand vous le regardez. « Ce que tu peux lire dans ce livre ne peut pas être vu deux fois, dit-il. Choisis ce que tu peux supporter. »",
      description:
        "Le Bibliothécaire propose une connaissance qui ne peut être vue qu'une fois. Le prix se paye en clarté mentale.",
      choices: [
        {
          label: "Lire le passage interdit",
          description:
            "Gagnez 50 or. Ajoutez 1 carte Regret hantant à votre deck.",
          outcomeText:
            "Les mots entrent par les yeux et ressortent autrement. Ce que vous comprenez n'a pas de traduction. Ce que vous retenez, c'est de l'or. Ce que vous perdez se nomme lui-même « regret », faute d'un meilleur terme.",
        },
        {
          label: "Lire avec les paupières mi-closes",
          description: "Gagnez 10 PV max.",
          outcomeText:
            "Un aperçu. Suffisamment pour que quelque chose change en vous. Pas assez pour que vous sachiez précisément quoi. Le Bibliothécaire note dans son registre sans visage : « lecture partielle ».",
        },
        {
          label: "Fermer le livre",
          description: "Rien ne se passe.",
          outcomeText:
            "Le Bibliothécaire range le lexique dans un espace qui n'existait pas avant qu'il en ait besoin. « Tu reviendras peut-être, dit-il. Tout le monde revient. »",
        },
      ],
    },
    deep_echo: {
      title: "L'Écho des Abysses",
      flavorText:
        "Un son qui n'est pas tout à fait un son vient d'en dessous — à travers le plancher de la Bibliothèque, à travers des kilomètres de pierre et d'encre. Ce n'est pas un cri. Ce n'est pas un chant. C'est quelque chose qui essaie de se souvenir de comment résonner dans un espace humain.",
      description:
        "L'écho cherche une réponse. Lui en donner une pourrait être bénéfique — ou simplement étrange.",
      choices: [
        {
          label: "Résonner avec l'écho",
          description: "Gagnez 12 PV max.",
          outcomeText:
            "Vous laissez le son passer par vous. Quelque chose d'aussi vieux que la première lettre jamais écrite s'installe dans vos os. Votre capacité s'accroît. Le son repart satisfait d'avoir trouvé un récipient assez profond.",
        },
        {
          label: "Absorber l'écho dans un grimoire",
          description: "Gagnez 20 PV et 20 or.",
          outcomeText:
            "L'écho entre dans le grimoire ouvert et devient temporairement visible — une pulsation d'encre noire qui se solidifie en quelques secondes en quelque chose d'utile. Le livre se referme. Ce qu'il contient maintenant, vous ne savez pas.",
        },
        {
          label: "Ignorer l'écho",
          description: "Rien ne se passe.",
          outcomeText:
            "L'écho s'en va chercher une autre oreille. Quelque part dans la Bibliothèque, quelqu'un d'autre entend ce bruit et prend une décision différente.",
        },
      ],
    },
    dreaming_gate: {
      title: "La Porte du Rêve",
      flavorText:
        "Une porte qui n'est pas attachée à un mur est debout dans la salle. De l'autre côté de son cadre, ce n'est pas une autre pièce — c'est quelque chose que la langue humaine n'a jamais nommé, qui ressemble à un ciel mais n'en est pas un, ou des étoiles qui ne sont pas des étoiles bougent comme de l'écriture sur une page tournée trop vite.",
      description:
        "La porte mène ailleurs. L'ailleurs a des effets secondaires.",
      choices: [
        {
          label: "Entrer dans la porte",
          description: "Gagnez 20 PV max. Ajoutez 2 Parchemins Maudits.",
          outcomeText:
            "Ce que vous voyez de l'autre côté ne se traduit pas. Mais votre corps traduit l'expérience en capacité. Le prix : deux fragments de cette vision se coincent dans votre deck, refusant de partir.",
        },
        {
          label: "Regarder depuis le seuil",
          description: "Gagnez 10 PV max.",
          outcomeText:
            "Un aperçu depuis l'embrasure — assez pour agrandir ce que vous pouvez contenir, pas assez pour perdre le fil de ce que vous êtes. La porte se ferme d'elle-même quand vous reculez.",
        },
        {
          label: "Sceller la porte",
          description: "Rien ne se passe.",
          outcomeText:
            "Vous scellez la porte avec ce qui vous tombe sous la main. Elle s'ouvre quelques minutes plus tard dans une autre partie de la Bibliothèque. Certaines portes ne peuvent pas être scellées.",
        },
      ],
    },
    // ── AZTEC ──────────────────────────────────────────────────────────────
    quetzalcoatl_blessing: {
      title: "La Bénédiction de Quetzalcoatl",
      flavorText:
        "Un serpent couvert de plumes vertes et d'or serpente entre les étagères, trop grand pour cette salle, et pourtant là. Il s'arrête devant vous, sa tête à hauteur de votre poitrine. Sur sa langue fourchue, des glyphes naissent et disparaissent. « Scribe, dit-il. Tu mérites une marque. »",
      description:
        "Le Serpent Plumeux offre un glyphe de puissance. Le sang amplifie toujours le don.",
      choices: [
        {
          label: "Accepter la bénédiction",
          description: "Gagnez 12 PV max.",
          outcomeText:
            "Il trace un glyphe sur votre front avec la pointe de sa langue. Ça ne brûle pas — ça grave. Quelque chose de nouveau est inscrit dans votre existence. Quetzalcoatl repart en silence, satisfait d'avoir transmis quelque chose d'ancien.",
        },
        {
          label: "Offrir votre sang pour plus de puissance",
          description: "Gagnez 27 PV max. Perdez 15 PV.",
          outcomeText:
            "Vous posez une paume ouverte devant lui. Il trace le glyphe dans votre sang. C'est plus profond que la chair — une inscription dans quelque chose de plus fondamental. Le prix est visible. L'échange est juste.",
        },
        {
          label: "S'incliner et décliner respectueusement",
          description: "Gagnez 10 PV.",
          outcomeText:
            "Il incline la tête, respectueux en retour. Un refus poli mérite un don poli — une petite guérison, offerte sans commentaire. Puis il repart dans les couloirs, plus grand que les étagères.",
        },
      ],
    },
    obsidian_altar: {
      title: "L'Autel d'Obsidienne",
      flavorText:
        "L'autel est taillé dans un bloc d'obsidienne qui absorbe la lumière plutôt qu'il ne la réfléchit. La Prêtresse du Codex est debout derrière, vêtue de plumes et d'encre séchée. Elle tient un couteau de verre volcanique. « Tout connaisseur sait que la connaissance se paye. Que donneras-tu ? »",
      description:
        "La Prêtresse du Codex réclame un sacrifice. Ce qu'elle donne en retour vaut le prix.",
      choices: [
        {
          label: "Sacrifier une carte à l'autel",
          description:
            "Perdez 10 PV. Retirez 1 carte. Gagnez 12 PV max et 40 or.",
          outcomeText:
            "Le couteau d'obsidienne coupe proprement. La carte brûle sur l'autel en une flamme bleue. La Prêtresse note le sacrifice dans son codex, satisfaite. Ce que vous perdez était ce qui vous alourdissait.",
        },
        {
          label: "Offrir de l'or à la place",
          description: "Perdez 30 or, gagnez 10 PV max.",
          outcomeText:
            "Elle accepte l'or avec une légère déception. L'or n'est pas le sacrifice préféré de l'autel. Mais c'est une offrande acceptable. Elle écrit votre nom dans le codex — à l'encre ordinaire.",
        },
        {
          label: "Reculer devant l'autel",
          description: "Perdez 15 PV.",
          outcomeText:
            "La Prêtresse dit quelque chose dans une langue que vous ne connaissez pas. Ce n'est pas une malédiction — c'est pire. C'est de la déception. L'obsidienne vous effleure au passage. Certains autels réagissent au manque de respect.",
        },
      ],
    },
    xolotl_crossing: {
      title: "La Traversée de Xolotl",
      flavorText:
        "Un chien sans poil, à la peau bleue tachée de la couleur de la nuit, est assis dans le couloir et vous regarde avec des yeux qui ont vu l'envers de toutes les choses. C'est Xolotl — le guide des morts. « Je peux te montrer le chemin le plus court, dit-il. Si tu m'accompagnes. »",
      description:
        "Xolotl guide les âmes à travers ce que les vivants ne voient pas. Un privilège rare.",
      choices: [
        {
          label: "Suivre le guide des morts",
          description: "Gagnez 25 PV et 20 or.",
          outcomeText:
            "Il trotte devant vous à travers des couloirs que vous n'aviez pas remarqués. Certaines portes s'ouvrent d'elles-mêmes. Quand il s'arrête, vous êtes ailleurs — soigné et plus riche, sans avoir compris comment.",
        },
        {
          label: "Lui confier un de vos secrets",
          description: "Gagnez 14 PV max.",
          outcomeText:
            "Il penche la tête et écoute. Ce qu'il fait de votre secret, vous ne savez pas. Mais en échange, il vous confie quelque chose — non pas en mots, mais en capacité. Votre enveloppe peut contenir davantage.",
        },
        {
          label: "Choisir votre propre chemin",
          description: "Rien ne se passe.",
          outcomeText:
            "Il vous regarde partir avec la patience de quelqu'un qui sait que tout le monde revient sur ses pas. Puis il repart, peut-être chercher une autre âme à guider.",
        },
      ],
    },
    // ── CELTIC ─────────────────────────────────────────────────────────────
    druid_memory: {
      title: "La Formule du Druide",
      flavorText:
        "Le Druide de la Mémoire n'a pas de livre — ses textes sont tous dans sa tête, mémorisés sur des générations de druides avant lui. Il murmure en marchant, répétant des formules que personne d'autre ne peut écrire. En vous voyant, il s'arrête. « Tu portes des grimoires. Tu sais donc écrire. C'est mieux que rien. »",
      description:
        "Les druides gardent la connaissance vivante. Il peut vous en transmettre une partie.",
      choices: [
        {
          label: "Recevoir la formule par récitation",
          description: "Gagnez 10 PV max.",
          outcomeText:
            "Il parle pendant plusieurs minutes, les mêmes mots en boucle jusqu'à ce qu'ils s'impriment. Vous ne comprenez pas tout — mais quelque chose en vous change comme une page qui se tourne. La formule travaille sans que vous la compreniez.",
        },
        {
          label: "La transcrire en échange de 20 or",
          description: "Perdez 20 or, gagnez 16 PV max.",
          outcomeText:
            "Il grimace légèrement en voyant la plume. « Les druides n'écrivent pas. Mais toi, tu peux. » Vous transcrivez la formule. L'or paye sa générosité. Ce que vous avez noté est plus ancré, plus profond — parce qu'écrit et entendu à la fois.",
        },
        {
          label: "Refuser d'apprendre",
          description: "Rien ne se passe.",
          outcomeText:
            "Il hausse les épaules. « Les formules choisissent leurs porteurs. Peut-être pas toi aujourd'hui. » Il reprend sa récitation et disparaît entre les rayons.",
        },
      ],
    },
    lady_of_the_lake: {
      title: "La Dame du Lac Encre",
      flavorText:
        "Au fond d'une salle, une étendue d'encre parfaitement immobile reflète le plafond comme une eau noire. Une main émerge lentement, tenant un livre scellé par trois chaînes. Une voix monte de sous la surface : « Ce livre te protégera. Si tu oses le prendre. »",
      description:
        "La Dame du Lac Encre tient quelque chose pour vous. Le prendre a un coût.",
      choices: [
        {
          label: "Plonger la main dans l'encre",
          description: "Gagnez 18 PV max. Perdez 15 PV.",
          outcomeText:
            "L'encre est froide et épaisse, comme plonger la main dans la nuit. La Dame vous laisse prendre le livre — puis prend quelque chose en échange, sans violence. Vous repartez avec plus de capacité et une blessure que vous ne pouvez pas localiser.",
        },
        {
          label: "Lui offrir 30 or",
          description: "Perdez 30 or, gagnez 10 PV max.",
          outcomeText:
            "La main disparaît un instant, réapparaît avec le livre tendu. L'or disparaît sous la surface sans faire de bruit. Ce que vous avez payé, vous ne l'aurez pas en retour. Ce que vous avez reçu, vous y tenez.",
        },
        {
          label: "Reculer doucement",
          description: "Rien ne se passe.",
          outcomeText:
            "La main reste tendue une longue minute. Puis elle se retire lentement, emportant le livre. Le lac redevient parfaitement immobile, comme si rien ne s'était passé.",
        },
      ],
    },
    morrigan_crow: {
      title: "Le Corbeau de Morrigan",
      flavorText:
        "Le corbeau est immense — pas naturellement, mais comme si la salle autour de lui avait rétréci. Il porte dans son bec une plume détachée de son propre corps. Sur cette plume : votre nom, écrit en sang sèche. Il pose la plume à vos pieds. « Je suis venu voir ton futur. Et te proposer d'en changer. »",
      description:
        "Morrigan voit votre mort. Elle propose de la retarder — à condition de la regarder en face.",
      choices: [
        {
          label: "Regarder votre propre fin",
          description: "Gagnez 30 PV max. Perdez 20 PV.",
          outcomeText:
            "Ce que vous voyez n'est pas traduisible. Mais votre corps réagit à la vision comme à une alarme — en se fortifiant, en s'épaississant, en apprenant à durer plus longtemps. La douleur du présent vaut le futur qu'elle repousse.",
        },
        {
          label: "Interpréter les présages de richesse",
          description: "Gagnez 40 or.",
          outcomeText:
            "Le corbeau montre autre chose aussi — des éclats d'or dans votre avenir proche. Morrigan voit tout : la mort, mais aussi ce qui la précède. Vous choisissez de ne regarder que cette partie-la.",
        },
        {
          label: "Chasser le corbeau",
          description: "Rien ne se passe.",
          outcomeText:
            "Il s'envolé avec votre plume. Les prophéties se réalisent avec ou sans le consentement des intéressés. Il aurait peut-être été préférable de savoir.",
        },
      ],
    },
    // ── AFRICAN ────────────────────────────────────────────────────────────
    anansi_story: {
      title: "L'Histoire d'Anansi",
      flavorText:
        "Entre les fils d'une toile géante qui court de rayon en rayon comme un second plafond, Anansi l'Araignée est suspendu dans son corps d'homme-araignée, lisant sept livres simultanément. Il descend lentement. « Toute connaissance est une histoire, dit-il. Et toute histoire a un échange au coeur. »",
      description:
        "Anansi tisse des récits comme d'autres tissent des filets. Ce qu'il offre a toujours plusieurs sens.",
      choices: [
        {
          label: "Lui raconter votre voyage",
          description: "Gagnez 12 PV max.",
          outcomeText:
            "Il écoute avec tous ses yeux. Quand vous avez fini, il sourit. « Une bonne histoire. Pas la meilleure que j'ai entendue. Mais honnête. » Il tisse quelque chose dans votre existence avant de remonter à son plafond.",
        },
        {
          label: "Écouter une de ses histoires",
          description: "Gagnez 15 PV et 15 or.",
          outcomeText:
            "Son histoire commence simplement, puis devient complexe, puis ironique, puis profonde, puis elle se retourne et révèle quelque chose que vous ne saviez pas sur vous-même. Vous partez avec moins de blessures et plus d'or.",
        },
        {
          label: "Refuser l'échange",
          description: "Rien ne se passe.",
          outcomeText:
            "Il vous regarde partir avec l'amusement de quelqu'un qui sait comment l'histoire se termine. « Tu reviendras, dit-il. Les bons personnages reviennent toujours. »",
        },
      ],
    },
    griot_song: {
      title: "Le Chant du Griot",
      flavorText:
        "Le Griot des Pages est assis entre les rayons, sa kora appuyée contre une étagère, des pages volantes tournant autour de lui comme des oiseaux qui auraient oublié comment voler. Quand il chante, les mots de tous les livres autour de lui vibrent légèrement dans leur reliure.",
      description:
        "Le chant du griot guérit ce que les médicaments ne peuvent pas atteindre. Il chante pour qui prend le temps d'écouter.",
      choices: [
        {
          label: "Écouter la mélodie complète",
          description: "Gagnez 30 PV.",
          outcomeText:
            "La mélodie prend du temps. Elle suit vos cicatrices, les adresse une par une. Quand elle se tait, vous êtes moins blessé. Pas entièrement — mais significativement.",
        },
        {
          label: "Fredonner avec lui",
          description: "Gagnez 25 PV et 15 or.",
          outcomeText:
            "Il sourit en vous entendant essayer. Votre voix n'est pas belle — mais elle est sincère, et le griot récompense toujours la sincérité. La guérison s'accompagne d'un petit trésor tiré de nulle part.",
        },
        {
          label: "Partir rapidement",
          description: "Gagnez 10 PV.",
          outcomeText:
            "Il chante quand même quelques mesures dans votre direction. Même une écoute distraite mérite quelque chose. Vous partez un peu moins blessé.",
        },
      ],
    },
    scribe_1_first_meeting: {
      title: "Le Scribe Effacé",
      flavorText:
        "Entre deux rayons, un homme presque transparent écrit dans l’air. Sa plume est sèche : aucun mot ne reste.",
      description:
        "« Tu es ici chez toutes les histoires, dit-il sans se retourner. Celles des livres, et celles qu’on raconte le soir aux enfants. Le Panlibrarium les garde, pour que personne n’ait à s’en souvenir tout seul. »",
      choices: [
        {
          label: "Lui donner de votre encre",
          description: "Votre encre vient de vous : elle coûte des PV.",
          outcomeText:
            "Il trempe sa plume dans votre paume et trace une ligne entière. Sur le rayon, un livre reprend sa couleur. « Voilà à quoi sert l’encre. Un livre qui en manque pâlit, et ses personnages oublient leur rôle. Alors ils frappent tout ce qui entre. »",
        },
        {
          label: "Le regarder écrire",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "Il recommence dix fois la même ligne, sans encre. « Reviens, dit-il. J’aurai peut-être retrouvé le début. »",
        },
        {
          label: "Prendre les pièces sur son bureau",
          description: "Il ne s’en sert pas.",
          outcomeText:
            "Il regarde les pièces partir dans votre poche. « C’était pour la reliure », dit-il. Sur le rayon d’à côté, un livre perd sa couverture.",
        },
      ],
    },
    scribe_2_lost_words: {
      title: "Les Pages Arrachées",
      flavorText:
        "Il est assis par terre au milieu de pages arrachées. Il essaie de les remettre dans l’ordre, et il n’y arrive pas.",
      description:
        "« Quand une page part, l’histoire ne s’arrête pas, dit-il. Elle continue de travers. Un roi oublie qu’il était juste. Un monstre oublie qu’il devait perdre. »",
      // Remplace la description quand la réponse à la première rencontre est connue.
      recall: {
        compassionate:
          "« Toi, tu m’as aidé. De ça, je me souviens. » Il vous fait une place au milieu des pages. « Quand une page part, l’histoire ne s’arrête pas, dit-il. Elle continue de travers. Un roi oublie qu’il était juste. Un monstre oublie qu’il devait perdre. »",
        neutral:
          "« Tu me regardais écrire, la dernière fois. » Il vous montre les pages. « Quand il en part une, l’histoire ne s’arrête pas, dit-il. Elle continue de travers. Un roi oublie qu’il était juste. Un monstre oublie qu’il devait perdre. »",
        hostile:
          "En vous voyant, il ramène les pages contre lui. « Toi, tu ne m’as pas aidé. De ça aussi, je me souviens. » Il finit quand même par parler. « Quand une page part, l’histoire continue de travers. Un roi oublie qu’il était juste. Un monstre oublie qu’il devait perdre. »",
      },
      choices: [
        {
          label: "Payer la reliure",
          description: "La colle et le fil coûtent de l’or.",
          outcomeText:
            "Vous recousez ensemble. Les pages tiennent, et quelque part un roi se rappelle qu’il était juste. « C’est ça, ton travail, dit-il. Aller chercher les pages, et les rapporter. Personne n’a trouvé d’autre façon. »",
        },
        {
          label: "Le laisser chercher",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "Les pages viennent toutes de livres différents. Il le sait. Il essaie quand même.",
        },
        {
          label: "Garder une page pour vous",
          description: "Une page bien écrite fait une bonne carte.",
          outcomeText:
            "Il recompte les pages. Il en manque une, et il sait laquelle. « Elle racontait la fin », dit-il.",
        },
      ],
    },
    scribe_3_familiar_face: {
      title: "Le Visage Connu",
      flavorText:
        "Cette fois, c’est lui qui vous arrête. « Je connais ton visage. Un jour, il y avait du sang dessus. »",
      description:
        "« Les Archivistes tombent, comme tout le monde, dit-il. Mais la Bibliothèque garde aussi leur histoire. Alors elle la recopie, et tu repars de la première page. »",
      choices: [
        {
          label: "Le porter jusqu’à son banc",
          description: "Il est lourd, pour quelqu’un de transparent.",
          outcomeText:
            "Il s’assoit et reprend son souffle. « Nous étions un par rayon, avant. Un matin, on a cessé de recopier les autres. Il n’en reste qu’une poignée, et ce qui reste de moi. »",
        },
        {
          label: "Lui dire qu’il se trompe",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "« Peut-être, dit-il. Les visages s’effacent vite, ici. » Il garde les yeux sur vous jusqu’au bout du couloir.",
        },
        {
          label: "Lui réclamer votre bourse",
          description:
            "S’il vous connaît, il vous doit sûrement quelque chose.",
          outcomeText:
            "Il sort une bourse de derrière un dictionnaire. « Tu me l’avais confiée pour racheter des livres. » Il attend un moment, au cas où vous changeriez d’avis.",
        },
      ],
    },
    scribe_4_torn_pages: {
      title: "L’Encre Grattée",
      flavorText:
        "Il pose une page devant vous. À contre-jour, on voit encore les lignes : quelqu’un les a grattées une par une, à la règle.",
      description:
        "« On t’a parlé d’une catastrophe, dit-il. C’est plus facile à dire. Une catastrophe ne tire pas des traits droits. Ça vient d’ici, de l’intérieur. »",
      choices: [
        {
          label: "Payer une encre qui tient",
          description: "Il en faut une bonne pour faire revenir les lignes.",
          outcomeText:
            "Un titre remonte, trois fois sur la même page : Archiviste Principal. « Il avait toutes les clés, dit-il. Personne ne vérifiait derrière lui. » Il cache ses mains. Elles sont tachées de rouge.",
        },
        {
          label: "Reposer la page",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "« Tu ne demandes pas qui, remarque-t-il. Tu fais bien de te méfier de la réponse. »",
        },
        {
          label: "Lui emprunter son grattoir",
          description: "Il efface une carte aussi bien qu’une phrase.",
          outcomeText:
            "La carte devient blanche en un seul geste. C’est très facile, et c’est ce qui vous inquiète. « Oui, dit-il. La première fois, c’est toujours facile. »",
        },
      ],
    },
    scribe_5_the_name: {
      title: "Le Prénom Perdu",
      flavorText:
        "Il murmure une syllabe, puis la perd. Il cherche son prénom.",
      description:
        "« Quand une histoire s’efface ici, elle s’efface aussi dehors, dit-il. J’ai vu un village allumer un feu chaque hiver, sans plus savoir pour qui. L’année d’après, ils ne l’ont pas allumé. »",
      choices: [
        {
          label: "Chercher avec lui",
          description: "Vous y laisserez une part de vous.",
          outcomeText:
            "Vous cherchez toute la nuit. « Ça commence par un E. » Il pleure de joie pour une seule lettre. Au matin, il vous manque un souvenir, et vous ne savez pas lequel.",
        },
        {
          label: "Attendre en silence",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "Rien ne vient. « Merci pour le silence, dit-il. Les autres parlent à ma place. »",
        },
        {
          label: "Boire l’encre de son encrier",
          description: "Sans prénom à écrire, elle ne lui sert à rien.",
          outcomeText:
            "L’encre est tiède, et vous tenez mieux debout. Il retourne l’encrier vide au-dessus de la page. « Je l’avais presque », dit-il.",
        },
      ],
    },
    scribe_6_the_warning: {
      title: "Ce qui Vous Attend",
      flavorText:
        "Il vous rattrape en courant. Son visage est net, pour une fois. « Je me souviens de quelque chose. Écoute vite. »",
      description:
        "« Quelqu’un vit derrière le dernier rayon. Il ne déteste pas les histoires : il en a peur. Il dit qu’une histoire simple ne blesse personne. Alors il les simplifie toutes, jusqu’à la page blanche. »",
      choices: [
        {
          label: "Le garder net avec votre encre",
          description: "Il aura le temps de finir sa phrase.",
          outcomeText:
            "« Il lit avant de frapper. Il cherche ce que tu fais le mieux, et il le recopie. Devant lui, ne compte pas sur une seule chose. » Puis son visage se trouble. « Qu’est-ce que je disais ? »",
        },
        {
          label: "Écouter ce qui vient",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "Il perd le fil au milieu d’une phrase. Vous n’avez retenu que trois mots : le dernier rayon.",
        },
        {
          label: "Lui demander plutôt où est l’or",
          description: "Il connaît chaque dalle de la Bibliothèque.",
          outcomeText:
            "Il soulève une dalle sans discuter. Quand il se relève, son visage est redevenu flou. Il a oublié pourquoi il courait.",
        },
      ],
    },
    scribe_7_the_other: {
      title: "Celui qui a Commencé",
      flavorText:
        "« Il y avait un Archiviste avant toi. Je t’ai raconté ? Un homme bien, dit-il. Il relisait tout deux fois. »",
      description:
        "« Un soir, un lecteur a refermé un livre et il a fait ce qu’il y avait dedans. Quelqu’un en est mort. Le lendemain, l’Archiviste a pris une règle et il a rayé ce livre. Un seul. Le pire. »",
      choices: [
        {
          label: "Faire relier le livre rayé",
          description: "On peut encore en lire la fin.",
          outcomeText:
            "La fin tient en une page. L’histoire ne donnait pas une idée : elle mettait en garde. « Il ne l’a pas lue jusque-là, dit-il très bas. Il avait trop de peine pour lire jusque-là. »",
        },
        {
          label: "Lui demander la suite",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "« Le lendemain, il en a rayé un deuxième. Celui-là était seulement triste. » Il s’arrête, les yeux sur ses mains.",
        },
        {
          label: "Garder une page du livre rayé",
          description: "Elle coupe encore.",
          outcomeText:
            "Elle marche très bien. Il détourne les yeux. « C’est comme ça qu’un livre devient une arme », dit-il.",
        },
      ],
    },
    scribe_8_the_truth: {
      title: "L’Archiviste d’Avant",
      flavorText:
        "Il se tient droit, et sa voix ne tremble pas. « Je sais ce que j’étais. Archiviste Principal du Panlibrarium. Avant toi. »",
      description:
        "« Il rayait, et il avait mal à chaque fois. Alors il a rayé en lui celui qui aimait les histoires, pour que sa main ne tremble plus. Ce qu’il a rayé, c’est moi. »",
      choices: [
        {
          label: "Le croire, et lui prendre la main",
          description: "Elle est froide, et il a besoin d’encre.",
          outcomeText:
            "Sa main se réchauffe un peu. « Sans moi, il ne s’arrêtera pas. Il ne sait même plus pourquoi il a commencé. Il faudra bien que quelqu’un le lui rappelle. »",
        },
        {
          label: "Garder vos distances",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "« Tu fais bien, dit-il. À ta place, je me méfierais de moi aussi. »",
        },
        {
          label: "Lui faire payer les livres perdus",
          description: "Il reconnaît sa dette.",
          outcomeText:
            "Il vide ses poches sans discuter. « Ça ne rachète rien, dit-il. Mais prends. » Il est un peu plus pâle qu’avant.",
        },
      ],
    },
    scribe_9_the_choice: {
      title: "Ce que Tu Ferais",
      flavorText:
        "« Imagine, dit-il. Tu as lu toutes les histoires. Tu sais lesquelles rendent les gens violents. Qu’est-ce que tu fais ? »",
      description:
        "« Autrefois, il m’a posé cette question, et nous n’avons pas répondu pareil. C’est ce jour-là qu’il m’a rayé. Réfléchis : ce que tu diras ici, il le saura. »",
      choices: [
        {
          label: "Rien. Les histoires s’appartiennent.",
          description: "Il faudra alors garder la pire avec vous.",
          outcomeText:
            "Il sort un parchemin de sa manche et vous le tend. « Alors garde celle-là. C’est la pire de toutes. » Elle pèse déjà. Puis il hoche la tête. « C’est ce que j’avais répondu. »",
        },
        {
          label: "Ça dépend de l’histoire.",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "« Une réponse raisonnable, dit-il. C’est exactement comme ça que ça commence. »",
        },
        {
          label: "Les effacer. Protéger les lecteurs.",
          description: "En commençant par une carte de votre deck.",
          outcomeText:
            "La carte blanchit. Le visage du Scribe se ferme. « Oui, dit-il. C’est ce qu’il avait répondu. »",
        },
      ],
    },
    scribe_10_the_reveal: {
      title: "Ce qui ne Peut pas être Effacé",
      flavorText:
        "Il est là tout entier, net et calme. « Celui du dernier rayon et moi, nous sommes le même homme. On l’appelle le Censeur, maintenant. Il a oublié qu’il avait un prénom. »",
      description:
        "« Tant qu’il manque une histoire, il a raison, et il continue. Chaque page que tu rapportes lui donne tort. C’est pour ça que tu fais tout ce chemin. Après une victoire, regarde derrière le dernier rayon : il y a une porte. »",
      choices: [
        {
          label: "Lui donner l’encre de son prénom",
          description: "Il lui en faut beaucoup.",
          outcomeText:
            "Il écrit le prénom en entier et referme la main dessus. « Je le lui rendrai quand tu l’auras battu. Frappe-le sans hésiter. Moi, je retiendrai sa plume. »",
        },
        {
          label: "Vous taire",
          description: "Vous ne donnez rien, vous ne prenez rien.",
          outcomeText:
            "« Bonne chance, Archiviste. » Il s’efface lentement, des pieds à la tête, les yeux ouverts.",
        },
        {
          label: "Prendre sa plume et partir",
          description: "Un très bel objet.",
          outcomeText:
            "Il vous la laisse. Sans elle, il disparaît en quelques secondes. Dans le couloir vide, vous regardez ce que vous avez gagné.",
        },
      ],
    },
    arcane_library: {
      title: "La Bibliothèque Interdite",
      flavorText:
        "Une aile de la Bibliothèque est condamnée derrière une grille de fer noirci. À travers les barreaux, vous distinguez des étagères qui s'étendent à l'infini — des cartes que personne n'a le droit de toucher. La serrure a cédé. Personne ne regarde.",
      description:
        "Toutes les cartes connues sont à portée de main. Mais la connaissance interdite laisse des cicatrices.",
      choices: [
        {
          label: "Entrer et choisir une carte (-15 PV)",
          description: "Choisissez n'importe quelle carte. Perdez 15 PV.",
          outcomeText:
            "La carte s'arrache de l'étagère avec une résistance imperceptible, comme si elle savait qu'elle ne devrait pas partir. Quelque chose brûle dans votre poitrine — pas la douleur d'une blessure, mais celle d'une compréhension que votre corps n'était pas prêt à recevoir.",
        },
        {
          label: "Refermer la grille",
          description: "Ne prenez rien. Continuez.",
          outcomeText:
            "Vous tournez le dos à l'aile interdite. La grille se referme dans votre dos avec un claquement définitif. Certaines connaissances sont mieux laissées là où elles sont.",
        },
      ],
    },
    forbidden_vault: {
      title: "Le Caveau des Civilisations",
      flavorText:
        "Une porte basse s'ouvre sur une salle souterraine. Des vitrines poussiéreuses alignent des reliques de dizaines de civilisations — grecques, égyptiennes, celtes, d'autres sans nom. Un cartel posé sur la plus grande vitrine dit : « Tout est à vendre. À ceux qui peuvent payer. »",
      description:
        "Des reliques de tous les peuples, entassées dans l'oubli. Certaines attendent d'être réclamées.",
      choices: [
        {
          label: "Acheter une relique",
          description:
            "Choisissez une relique parmi trois. Commune : 75 or. Inhabituelle : 100 or. Rare : 140 or.",
          outcomeText:
            "Vous déposez les pièces sur le cartel. Elles disparaissent avant même d'avoir touché la surface. La relique que vous avez choisie est froide dans votre main — froide et vivante, comme si elle avait attendu ce moment depuis longtemps.",
        },
        {
          label: "Quitter le caveau",
          description: "Ne prenez rien. Continuez.",
          outcomeText:
            "Vous ressortez les mains vides. Derrière vous, la porte du caveau se referme. Vous entendez le bruit de nombreuses serrures.",
        },
      ],
    },
    nyame_trial: {
      title: "L'Épreuve de Nyame",
      flavorText:
        "Le plafond de la salle est une fenêtre sur quelque chose qui ressemble à un ciel — et dans ce ciel, un oeil immense vous regarde. Nyame, le dieu du ciel, a lu tous les livres de la Bibliothèque depuis son plafond depuis le premier jour. Il vous a vu arriver. « Une épreuve, dit la voix d'en haut. Pour mesurer si tu mérites de continuer. »",
      description:
        "Nyame juge depuis son ciel. Son épreuve est difficile mais juste.",
      choices: [
        {
          label: "Accepter l'épreuve",
          description: "Gagnez 24 PV max. Perdez 20 PV.",
          outcomeText:
            "Ce que l'épreuve demande, vous le payez en chair. Ce qu'elle donne en retour, vous le portez dans votre enveloppe comme une révision profonde. Nyame fait une note dans ses propres archives. Vous avez passé. Pas facilement — mais passe.",
        },
        {
          label: "Offrir de l'or pour une épreuve allégée",
          description: "Perdez 40 or, gagnez 12 PV max.",
          outcomeText:
            "La voix se tait un moment. « L'or ne dispense pas de l'épreuve. Mais il paye pour une version plus courte. » Une lumière brève. Une douleur brève. Un gain réel.",
        },
        {
          label: "Ignorer le regard et avancer",
          description: "Rien ne se passe.",
          outcomeText:
            "L'oeil vous suit jusqu'à la prochaine salle. Nyame note quelque chose dans ses archives. Peut-être pour une prochaine occasion. Peut-être pour ne jamais l'oublier.",
        },
      ],
    },
  },
} as const;

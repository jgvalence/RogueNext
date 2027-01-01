/** Tactical goals; live counters come from the boss engine's UI state. */
export const bossGuides: Record<string, { fr: string; en: string }> = {
  chapter_guardian: {
    fr: "Brisez ses 3 liens en jouant 3 Attaques, en gagnant 12 Armure et en dépensant 3 Encre. Chaque compteur doit être rempli en un seul tour, puis repart à 0. Chaque lien intact ajoute 2 dégâts à chacun de ses coups. Quand les 3 sont brisés, il perd son Armure et subit +50 % de dégâts jusqu’à la fin de votre tour, puis il passe son action à les refaire. À la fin des tours 3, 6, 9 et ainsi de suite, il refait aussi ceux que vous avez brisés.",
    en: "Break his 3 bindings by playing 3 Attacks, gaining 12 Block and spending 3 Ink. Each counter must be filled within a single turn, then resets to 0. Each intact binding adds 2 damage to each of his hits. Once all 3 are broken, he loses his Block and takes +50% damage until the end of your turn, then spends his action restoring them. At the end of turns 3, 6, 9 and so on, he also restores the ones you broke.",
  },
  the_archivist: {
    fr: "Ses deux encriers corrompent vos cartes : le noir ajoute +1 coût, le pâle retire amélioration et version encrée. Détruire un encrier annule aussitôt ses effets, mais Index corrompu peut en rappeler un, et les deux reviennent en phase 2.",
    en: "His two inkwells corrupt your cards: the black one adds +1 cost, the pale one strips upgrades and inked versions. Destroying an inkwell instantly cancels its effects, but Corrupted Index can call one back, and both return in phase 2.",
  },
  fenrir: {
    fr: "Touchez Fenrir plusieurs fois par tour : chaque coup retire une marque de Chasse (3, ou 4 en phase 2), et chaque marque restante ajoute +2 dégâts à sa prochaine attaque. Briser toute la Chasse empêche aussi Hurlement de meute d’invoquer un Draugr.",
    en: "Hit Fenrir several times per turn: each hit removes a Hunt mark (3, or 4 in phase 2), and each remaining mark adds +2 damage to his next attack. Breaking the whole Hunt also stops Pack Howl from summoning a Draugr.",
  },
  hel_queen: {
    fr: "Hel alterne Vie et Mort toutes les 2 actions (à chaque action en phase 2). En Vie, elle vous inflige du Saignement ; en Mort, elle inflige 3 dégâts par Saignement sur vous puis l’efface. Gardez votre Saignement bas avant qu’elle passe en Mort.",
    en: "Hel alternates Life and Death every 2 actions (every action in phase 2). In Life, she inflicts Bleed; in Death, she deals 3 damage per Bleed on you and then clears it. Keep your Bleed low before she turns to Death.",
  },
  medusa: {
    fr: "Chaque tour, Méduse interdit un enchaînement de 2 cartes (deux en phase 2). Le jouer pétrifie la 2e carte : +1 coût (+2 en phase 2) jusqu’à ce que vous la rejouiez. Toute carte non-Attaque compte comme Compétence.",
    en: "Each turn, Medusa forbids a 2-card sequence (two in phase 2). Playing it petrifies the 2nd card: +1 cost (+2 in phase 2) until you play it again. Any non-Attack card counts as a Skill.",
  },
  hydra_aspect: {
    fr: "Tranchez une tête, puis touchez le corps de l’Hydre avec une autre carte dans le même tour pour la cautériser définitivement ; sinon elle repousse à la fin de votre tour. Une attaque sur tous les ennemis peut trancher plusieurs têtes, mais ne les cautérise pas elle-même. En phase 2, une troisième tête apparaît.",
    en: "Cut off a head, then hit the Hydra’s body with another card in the same turn to cauterize it for good; otherwise it regrows at the end of your turn. An attack on all enemies can cut off several heads, but does not cauterize them itself. In phase 2, a third head appears.",
  },
  ra_avatar: {
    fr: "Dépensez votre Encre avant de finir le tour : chaque tour fini avec de l’Encre charge le Soleil de Râ (+2 en phase 2). À 3 charges, sa Brûlure divine vide votre Encre et frappe plus fort. Briser entièrement son Armure retire 1 charge.",
    en: "Spend your Ink before ending your turn: each turn ended with Ink charges Ra’s Sun (+2 in phase 2). At 3 charges, his Divine Scorch drains your Ink and hits harder. Fully breaking his Block removes 1 charge.",
  },
  osiris_judgment: {
    fr: "Équilibrez chaque tour dégâts infligés et Armure gagnée : un écart de 8 ou plus (5 en phase 2) déclenche un verdict qui renforce sa prochaine action, d’autant plus que l’écart est grand. Trop de dégâts : il frappe plus fort et vous rend Faible ; trop d’Armure : il gagne de l’Armure et vous rend Vulnérable.",
    en: "Balance damage dealt and Block gained each turn: a gap of 8 or more (5 in phase 2) triggers a verdict that empowers his next action, more so as the gap widens. Too much damage: he hits harder and makes you Weak; too much Block: he gains Block and makes you Vulnerable.",
  },
  nyarlathotep_shard: {
    fr: "Chaque tour, une prophétie interdit une action (piocher via un effet, dépenser de l’Encre, jouer une Attaque ou une Compétence). La première infraction ajoute une carte néfaste à votre Pioche. Deux tabous en phase 2.",
    en: "Each turn, a prophecy forbids one action (drawing through an effect, spending Ink, playing an Attack or a Skill). The first violation adds a harmful card to your draw pile. Two taboos in phase 2.",
  },
  shub_spawn: {
    fr: "Détruisez les nids (18 PV) : chacun éclot en Rejeton de Shoggoth après 2 actions de Shub, et son Voile indicible en dévore un pour se soigner et vous empoisonner. En phase 2, jusqu’à deux nids peuvent être en jeu.",
    en: "Destroy the nests (18 HP): each hatches into a Shoggoth Spawn after 2 of Shub’s actions, and its Eldritch Veil devours one to heal and poison you. In phase 2, up to two nests can be in play.",
  },
  tezcatlipoca_echo: {
    fr: "Le miroir retient votre carte la plus forte du tour et la renvoie à sa prochaine action, à 12 au plus (la difficulté, Faible et Vulnérable changent ensuite les dégâts) : Attaque = dégâts en plus, Armure = Armure pour lui, Encre = Brûlures d’encre dans votre Pioche, autres effets = cartes plus chères au tour suivant. En phase 2, il garde les deux plus fortes : préférez plusieurs petites cartes à une énorme.",
    en: "The mirror keeps your strongest card of the turn and returns it on his next action, at 12 at most (difficulty, Weak and Vulnerable then change the damage): Attack = extra damage, Block = Block for him, Ink = Ink Burns in your draw pile, other effects = pricier cards next turn. In phase 2, it keeps the two strongest: favor several small cards over one huge one.",
  },
  quetzalcoatl_wrath: {
    fr: "En vol, vos coups sont limités à 20 dégâts. Portez 3 coups dans le même tour (2 en phase 2) pour le faire tomber : il subit +50 % de dégâts jusqu’à sa prochaine action, une Plongée solaire. En phase 2, finir le tour sans le faire tomber inflige 2 Saignement.",
    en: "While airborne, your hits are capped at 20 damage. Land 3 hits in the same turn (2 in phase 2) to bring him down: he takes +50% damage until his next action, a Solar Dive. In phase 2, ending your turn without grounding him inflicts 2 Bleed.",
  },
  dagda_shadow: {
    fr: "Détruisez le chaudron : tant qu’il vit, il déclenche toutes les 2 actions de Dagda un Festin (soin + Force) puis une Famine (cartes néfastes + Faible). Il arrive avec 8 Armure, et une carte lui retire au plus la moitié de ses PV max : il en faut au moins deux. Vapeur du chaudron le ramène ; en phase 2, il revient, puis se déclenche à chaque action.",
    en: "Destroy the cauldron: while it stands, every 2 of Dagda’s actions it triggers a Feast (heal + Strength), then a Famine (harmful cards + Weak). It arrives with 8 Block, and a card takes at most half of its max HP: you need at least two. Cauldron Steam brings it back; in phase 2, it returns, then triggers on every action.",
  },
  cernunnos_shade: {
    fr: "Tant qu’il a des bois (3 au maximum), vos coups sont limités à 20 dégâts et chaque coup en brise un. Sans bois, il subit +50 % de dégâts. Après chacune de ses actions, 1 bois repousse (2 en phase 2) et chaque bois restant ajoute +4 dégâts à Courroux ancestral.",
    en: "While he has antlers (3 at most), your hits are capped at 20 damage and each hit breaks one. Without antlers, he takes +50% damage. After each of his actions, 1 antler regrows (2 in phase 2) and each remaining antler adds +4 damage to Ancient Wrath.",
  },
  baba_yaga_hut: {
    fr: "La cabane exige une offrande selon son visage : 2 cartes Attaque (Crocs), 8 Armure (Os) ou 2 Encre dépensées (Foyer). Satisfaites-la chaque tour pour éviter sa punition ; le visage change toutes les 2 actions (à chaque action en phase 2, avec un visage Malédiction qui exige 1 Attaque, 6 Armure et 1 Encre).",
    en: "The hut demands an offering based on its face: 2 Attack cards (Teeth), 8 Block (Bones) or 2 Ink spent (Hearth). Satisfy it each turn to avoid its punishment; the face changes every 2 actions (every action in phase 2, with an extra Curse face that demands 1 Attack, 6 Block and 1 Ink).",
  },
  koschei_deathless: {
    fr: "Koschei ne descend pas sous 1 PV. Détruisez le Coffre d’os, puis l’Œuf noir, puis l’Aiguille cachée pour le rendre mortel. En phase 2, le premier Coffre ou Œuf détruit revient une fois.",
    en: "Koschei cannot drop below 1 HP. Destroy the Bone Chest, then the Black Egg, then the Hidden Needle to make him mortal. In phase 2, the first Chest or Egg destroyed returns once.",
  },
  soundiata_spirit: {
    fr: "Soundiata récite un vers qui renforce tous les ennemis après 2 de ses actions (Force, puis Armure, puis Épines). Infligez 12 dégâts (14 en phase 2) dans un même tour à Soundiata ou au Chasseur au masque pour l’interrompre. En phase 2, deux vers avancent en parallèle.",
    en: "Soundiata recites a verse that empowers all enemies after 2 of his actions (Strength, then Block, then Thorns). Deal 12 damage (14 in phase 2) in a single turn to Soundiata or the Mask Hunter to interrupt it. In phase 2, two verses advance in parallel.",
  },
  anansi_weaver: {
    fr: "Chaque tour, la toile demande une combinaison (ex. Attaque + Encre, dans n’importe quel ordre). La compléter capture votre dernière carte, qui reviendra gelée, et ajoute un Présage voilé (plus une Malédiction de lien en phase 2). Jouer une carte qui ne correspond pas bloque la toile pour le tour, mais si la combinaison demandait de l’Encre, vous recevez quand même le Présage voilé.",
    en: "Each turn, the web demands a combination (e.g. Attack + Ink, in any order). Completing it webs your last card, which will come back frozen, and adds a Shrouded Omen (plus a Binding Curse in phase 2). Playing a card that does not match stalls the web for the turn, but if the combination required Ink, you still get the Shrouded Omen.",
  },
  the_censor: {
    fr: "Le Censeur a lu votre deck : il recopie ce que vous faites le mieux, à chaque tour. Jouez votre point fort quand il ne vous attaque pas. Dans la dernière phase, il ne recopie plus rien, mais chaque carte jouée disparaît pour ce combat et renforce ses coups.",
    en: "The Censor has read your deck: he copies what you do best, every turn. Use your strong point when he does not attack. In the last phase he copies nothing any more, but each card you play is gone for this fight and strengthens his hits.",
  },
  the_misbound: {
    fr: "Le Mal Relié porte les trois boss que vous avez battus dans cette expédition. À chaque tour, il attaque comme l’un d’eux, dans l’ordre où vous les avez rencontrés. Au quatrième, les trois frappent ensemble : gardez votre Armure pour ce tour-là. Il ne recopie plus rien et n’efface plus vos cartes.",
    en: "The Misbound wears the three bosses you beat in this expedition. Each turn, he attacks as one of them, in the order you met them. On the fourth, all three strike together: keep your Block for that turn. He copies nothing and no longer erases your cards.",
  },
};

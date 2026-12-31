import { CENSOR_ID } from "./censor";
import { MISBOUND_ID } from "./misbound";

interface Text {
  fr: string;
  en: string;
}

/** What the player is told when a boss changes phase. */
export interface BossPhaseText {
  title: Text;
  /** Done once, as the phase starts. */
  once?: Text;
  /** What stays different until the end of the fight. */
  rule?: Text;
}

/** For each boss, the phases after the first, in order. */
const BOSS_PHASE_TEXTS: Record<string, BossPhaseText[]> = {
  chapter_guardian: [
    {
      title: { fr: "Le livre se referme", en: "The Book Slams Shut" },
      once: {
        fr: "Il récupère 16 PV et gagne 2 Force. Deux Malédictions rejoignent votre Pioche, et vos cartes coûtent 1 de plus au prochain tour.",
        en: "He recovers 16 HP and gains 2 Strength. Two Curses join your draw pile, and your cards cost 1 more next turn.",
      },
    },
  ],
  the_archivist: [
    {
      title: { fr: "L’encre remonte", en: "The Ink Rises" },
      once: {
        fr: "Il récupère 12 PV et gagne 2 Force. Ses encriers détruits reviennent, et une Malédiction rejoint votre Pioche.",
        en: "He recovers 12 HP and gains 2 Strength. His destroyed inkwells return, and a Curse joins your draw pile.",
      },
    },
  ],
  fenrir: [
    {
      title: { fr: "La grande chasse", en: "The Great Hunt" },
      rule: {
        fr: "Sa Chasse compte 4 marques au lieu de 3 : il faut un coup de plus pour la briser.",
        en: "His Hunt has 4 marks instead of 3: breaking it takes one more hit.",
      },
    },
  ],
  hel_queen: [
    {
      title: { fr: "Vie, Mort, Vie", en: "Life, Death, Life" },
      rule: {
        fr: "Elle change de posture après chaque action, au lieu d’une action sur deux.",
        en: "She changes stance after every action, instead of every other one.",
      },
    },
  ],
  medusa: [
    {
      title: { fr: "Le double regard", en: "The Double Gaze" },
      rule: {
        fr: "Elle interdit deux enchaînements par tour. Une carte pétrifiée coûte 2 de plus, au lieu de 1.",
        en: "She forbids two sequences each turn. A petrified card costs 2 more, instead of 1.",
      },
    },
  ],
  hydra_aspect: [
    {
      title: { fr: "La troisième tête", en: "The Third Head" },
      rule: {
        fr: "L’Hydre se bat avec trois têtes. Chacune se cautérise comme les deux premières.",
        en: "The Hydra fights with three heads. Each one is cauterized like the first two.",
      },
    },
  ],
  ra_avatar: [
    {
      title: { fr: "Le soleil de midi", en: "High Noon" },
      rule: {
        fr: "Finir un tour avec de l’Encre charge son Soleil de 2, au lieu de 1.",
        en: "Ending a turn with Ink charges his Sun by 2, instead of 1.",
      },
    },
  ],
  osiris_judgment: [
    {
      title: { fr: "La balance se tend", en: "The Scales Tighten" },
      rule: {
        fr: "Un écart de 5 entre vos dégâts et votre Armure suffit à déclencher son verdict, au lieu de 8.",
        en: "A gap of 5 between your damage and your Block is enough to trigger his verdict, instead of 8.",
      },
    },
  ],
  nyarlathotep_shard: [
    {
      title: { fr: "Deux prophéties", en: "Two Prophecies" },
      rule: {
        fr: "Deux actions sont interdites à chaque tour, au lieu d’une.",
        en: "Two actions are forbidden each turn, instead of one.",
      },
    },
  ],
  shub_spawn: [
    {
      title: { fr: "La nichée", en: "The Brood" },
      rule: {
        fr: "Deux nids peuvent couver en même temps, au lieu d’un.",
        en: "Two nests can brood at the same time, instead of one.",
      },
    },
  ],
  tezcatlipoca_echo: [
    {
      title: { fr: "Le miroir se dédouble", en: "The Mirror Splits" },
      rule: {
        fr: "Il vous renvoie vos deux cartes les plus fortes du tour, au lieu d’une.",
        en: "He returns your two strongest cards of the turn, instead of one.",
      },
    },
  ],
  quetzalcoatl_wrath: [
    {
      title: { fr: "L’orage descend", en: "The Storm Comes Down" },
      rule: {
        fr: "2 coups suffisent à le faire tomber, au lieu de 3. Mais finir un tour sans y parvenir vous inflige 2 Saignement.",
        en: "2 hits are enough to bring him down, instead of 3. But ending a turn without doing it inflicts 2 Bleed on you.",
      },
    },
  ],
  dagda_shadow: [
    {
      title: { fr: "Le chaudron déborde", en: "The Cauldron Boils Over" },
      rule: {
        fr: "Le chaudron se déclenche à chaque action de Dagda, au lieu d’une action sur deux.",
        en: "The cauldron triggers on every action of Dagda, instead of every other one.",
      },
    },
  ],
  cernunnos_shade: [
    {
      title: { fr: "Les bois repoussent", en: "The Antlers Regrow" },
      rule: {
        fr: "2 bois repoussent après chacune de ses actions, au lieu d’un.",
        en: "2 antlers regrow after each of his actions, instead of one.",
      },
    },
  ],
  baba_yaga_hut: [
    {
      title: { fr: "La cabane tournoie", en: "The Hut Spins" },
      rule: {
        fr: "Elle change de visage à chaque action, et un quatrième visage apparaît : Malédiction.",
        en: "It changes face on every action, and a fourth face appears: Curse.",
      },
    },
  ],
  koschei_deathless: [
    {
      title: { fr: "La mort attendra", en: "Death Can Wait" },
      once: {
        fr: "Vos cartes coûtent 1 de plus au prochain tour.",
        en: "Your cards cost 1 more next turn.",
      },
      rule: {
        fr: "Le prochain Coffre ou Œuf détruit reviendra une fois.",
        en: "The next Chest or Egg destroyed will return once.",
      },
    },
  ],
  soundiata_spirit: [
    {
      title: { fr: "Le chœur répond", en: "The Choir Answers" },
      rule: {
        fr: "Deux vers avancent en même temps. Il faut 14 dégâts dans le même tour pour les interrompre, au lieu de 12.",
        en: "Two verses advance at the same time. Interrupting them takes 14 damage in the same turn, instead of 12.",
      },
    },
  ],
  anansi_weaver: [
    {
      title: { fr: "La toile s’épaissit", en: "The Web Thickens" },
      rule: {
        fr: "La toile demande trois cartes au lieu de deux. La compléter ajoute aussi une Malédiction à votre Pioche.",
        en: "The web asks for three cards instead of two. Completing it also adds a Curse to your draw pile.",
      },
    },
  ],
  [CENSOR_ID]: [
    {
      title: { fr: "Il prend des notes", en: "He Takes Notes" },
      rule: {
        fr: "Il recopie aussi ce que vous avez le plus fait depuis le début du combat.",
        en: "He also copies what you have done most since the fight began.",
      },
    },
    {
      title: { fr: "Il rature", en: "He Strikes It Out" },
      rule: {
        fr: "Il ne recopie plus rien. Chaque carte jouée disparaît pour ce combat et renforce ses coups.",
        en: "He copies nothing any more. Each card you play is gone for this fight and strengthens his hits.",
      },
    },
  ],
  [MISBOUND_ID]: [
    {
      title: {
        fr: "Trois histoires, un seul corps",
        en: "Three Stories, One Body",
      },
      rule: {
        fr: "À chaque tour, il attaque comme l’un des boss que vous avez battus. Au quatrième, les trois frappent ensemble.",
        en: "Each turn, he attacks as one of the bosses you have beaten. On the fourth, all three strike together.",
      },
    },
  ],
};

export function getBossPhaseText(
  definitionId: string,
  phase: number
): BossPhaseText | undefined {
  return BOSS_PHASE_TEXTS[definitionId]?.[phase - 2];
}

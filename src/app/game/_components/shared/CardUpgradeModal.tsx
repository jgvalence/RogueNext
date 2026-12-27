"use client";

import { useTranslation } from "react-i18next";
import type { CardDefinition, CardUpgradeBranch } from "@/game/schemas/cards";
import { RogueButton, RogueModal } from "@/components/ui/rogue";
import { describeUpgradeChanges, localizeCardName } from "@/lib/i18n/card-text";
import { GameCard } from "../combat/GameCard";

interface CardUpgradeModalProps {
  card: CardDefinition;
  actionLabel: string;
  onUpgrade: (branch: CardUpgradeBranch) => void;
  onCancel: () => void;
}

const BRANCHES: CardUpgradeBranch[] = ["A", "B"];

/** Both upgrades at once: first what each one changes, then the cards. */
export function CardUpgradeModal({
  card,
  actionLabel,
  onUpgrade,
  onCancel,
}: CardUpgradeModalProps) {
  const { t } = useTranslation();
  const nameOf = (branch: CardUpgradeBranch) =>
    `${t("gameCard.labels.upgraded")} ${branch}`;
  return (
    <RogueModal
      open
      centered
      zIndex={1200}
      className="card-action-modal card-upgrade-modal"
      title={localizeCardName(card, t)}
      width={820}
      onCancel={onCancel}
      footer={
        <div className="card-action-footer">
          <RogueButton onClick={onCancel}>{t("common.back")}</RogueButton>
          {BRANCHES.map((branch) => (
            <RogueButton
              key={branch}
              type="primary"
              onClick={() => onUpgrade(branch)}
            >
              {actionLabel} {branch}
            </RogueButton>
          ))}
        </div>
      }
    >
      <div className="card-upgrade-options">
        {BRANCHES.map((branch) => (
          <section key={branch} aria-labelledby={`card-upgrade-${branch}`}>
            <h4 id={`card-upgrade-${branch}`}>{nameOf(branch)}</h4>
            <ul>
              {describeUpgradeChanges(card, branch, t).map((change) => (
                <li key={change}>{change}</li>
              ))}
            </ul>
          </section>
        ))}
        {BRANCHES.map((branch) => (
          <figure key={branch} aria-labelledby={`card-upgrade-${branch}`}>
            <figcaption>{nameOf(branch)}</figcaption>
            <GameCard
              definition={card}
              size="lg"
              reading
              upgraded
              upgradeBranch={branch}
            />
          </figure>
        ))}
      </div>
    </RogueModal>
  );
}

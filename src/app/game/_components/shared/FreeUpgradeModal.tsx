"use client";

import { useTranslation } from "react-i18next";
import type {
  CardDefinition,
  CardInstance,
  CardUpgradeBranch,
} from "@/game/schemas/cards";
import { RogueButton, RogueModal } from "@/components/ui/rogue";
import { UpgradePicker } from "./UpgradePicker";

interface FreeUpgradeModalProps {
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  onUpgrade: (cardInstanceId: string, branch: CardUpgradeBranch) => void;
  onSkip: () => void;
}

/** The upgrade offered at the start of an expedition: same A/B choice as in rooms. */
export function FreeUpgradeModal({
  deck,
  cardDefs,
  onUpgrade,
  onSkip,
}: FreeUpgradeModalProps) {
  const { t } = useTranslation();
  return (
    <RogueModal
      open
      centered
      destroyOnClose
      width={980}
      onCancel={onSkip}
      // A stray click outside would lose the upgrade.
      maskClosable={false}
      footer={null}
      title={
        <div className="pr-2">
          <h3 className="text-base font-bold text-slate-100">
            {t("run.freeUpgradeTitle")}
          </h3>
          <p className="mt-0.5 text-sm font-normal text-slate-300">
            {t("run.freeUpgradeSubtitle")}
          </p>
        </div>
      }
      className="[&_.ant-modal-body]:!flex [&_.ant-modal-body]:!min-h-0 [&_.ant-modal-body]:!flex-col [&_.ant-modal-content]:!flex [&_.ant-modal-content]:!max-h-[85dvh] [&_.ant-modal-content]:!flex-col [&_.ant-modal-content]:!overflow-hidden [&_.ant-modal-content]:!rounded-xl [&_.ant-modal-content]:!border [&_.ant-modal-content]:!border-amber-800/60 [&_.ant-modal-content]:!bg-slate-900 [&_.ant-modal-header]:!border-b [&_.ant-modal-header]:!border-slate-700/60 [&_.ant-modal-header]:!bg-transparent"
    >
      <div className="card-picker-scroll min-h-0 flex-1 overflow-y-auto p-1">
        <UpgradePicker
          deck={deck}
          cardDefs={cardDefs}
          actionLabel={t("special.upgradeAction")}
          onUpgrade={onUpgrade}
        />
      </div>
      <div className="mt-3 flex shrink-0 justify-end">
        <RogueButton onClick={onSkip}>{t("reward.skip")}</RogueButton>
      </div>
    </RogueModal>
  );
}

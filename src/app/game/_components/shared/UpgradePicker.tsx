"use client";

import { useState } from "react";
import { useTranslation } from "react-i18next";
import type {
  CardDefinition,
  CardInstance,
  CardUpgradeBranch,
} from "@/game/schemas/cards";
import { GameCard } from "../combat/GameCard";
import { CardActionModal } from "./CardActionModal";
import {
  UpgradePreviewPortal,
  type UpgradePreviewHoverInfo,
} from "./UpgradePreviewPortal";

interface UpgradePickerProps {
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  actionLabel: string;
  onUpgrade: (cardInstanceId: string, branch: CardUpgradeBranch) => void;
}

export function isUpgradableCard(
  card: CardInstance,
  cardDefs: Map<string, CardDefinition>
): boolean {
  const type = cardDefs.get(card.definitionId)?.type;
  return (
    !card.upgraded &&
    type !== undefined &&
    type !== "CURSE" &&
    type !== "STATUS"
  );
}

/**
 * The one way to choose a card to upgrade in a room: readable cards, then a
 * window comparing both upgrades. A mouse also gets the preview on hover.
 */
export function UpgradePicker({
  deck,
  cardDefs,
  actionLabel,
  onUpgrade,
}: UpgradePickerProps) {
  const { t } = useTranslation();
  const [hoverInfo, setHoverInfo] = useState<UpgradePreviewHoverInfo | null>(
    null
  );
  const [pending, setPending] = useState<{
    instanceId: string;
    definition: CardDefinition;
  } | null>(null);
  const upgradable = deck.filter((card) => isUpgradableCard(card, cardDefs));

  if (upgradable.length === 0) {
    return (
      <p className="text-center text-sm text-slate-300">
        {t("preBoss.upgradeNone")}
      </p>
    );
  }

  return (
    <>
      <div className="card-picker-grid grid w-full max-w-6xl gap-3">
        {upgradable.map((card) => {
          const definition = cardDefs.get(card.definitionId);
          if (!definition) return null;
          return (
            <div
              key={card.instanceId}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse")
                  setHoverInfo({ definition, anchorEl: event.currentTarget });
              }}
              onPointerLeave={() => setHoverInfo(null)}
            >
              <GameCard
                definition={definition}
                canPlay
                size="sm"
                reading
                onClick={() => {
                  setHoverInfo(null);
                  setPending({ instanceId: card.instanceId, definition });
                }}
              />
            </div>
          );
        })}
      </div>
      <UpgradePreviewPortal info={hoverInfo} />
      {pending && (
        <CardActionModal
          mode="upgrade"
          card={pending.definition}
          actionLabel={actionLabel}
          onAction={(branch) => {
            onUpgrade(pending.instanceId, branch);
            setPending(null);
          }}
          onCancel={() => setPending(null)}
        />
      )}
    </>
  );
}

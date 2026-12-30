"use client";

import { useTranslation } from "react-i18next";
import type { CardDefinition, CardInstance } from "@/game/schemas/cards";
import { CardPickerModal } from "./CardPickerModal";

interface StartingCardRemovalModalProps {
  deck: CardInstance[];
  cardDefs: Map<string, CardDefinition>;
  /** Called with null when the whole deck is kept. */
  onDone: (cardInstanceId: string | null) => void;
}

/** The card a restored story lets the player give up before leaving. */
export function StartingCardRemovalModal({
  deck,
  cardDefs,
  onDone,
}: StartingCardRemovalModalProps) {
  const { t } = useTranslation();
  return (
    <CardPickerModal
      title={t("run.startingCardRemovalTitle")}
      subtitle={t("run.startingCardRemovalSubtitle")}
      cards={deck}
      cardDefs={cardDefs}
      onPick={onDone}
      onCancel={() => onDone(null)}
      refusalLabel={t("run.startingCardRemovalKeep")}
    />
  );
}

"use client";

import type { CardDefinition } from "@/game/schemas/cards";
import { GameCard } from "../combat/GameCard";
import { ConfirmModal } from "./ConfirmModal";

interface CardActionModalProps {
  card: CardDefinition;
  actionLabel: string;
  onAction: () => void;
  onCancel: () => void;
}

/** Shows the whole card before it is taken. */
export function CardActionModal({
  card,
  actionLabel,
  onAction,
  onCancel,
}: CardActionModalProps) {
  return (
    <ConfirmModal title={actionLabel} onConfirm={onAction} onCancel={onCancel}>
      <GameCard definition={card} size="lg" reading />
    </ConfirmModal>
  );
}

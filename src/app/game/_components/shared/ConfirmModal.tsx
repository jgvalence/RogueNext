"use client";

import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { RogueButton, RogueModal } from "@/components/ui/rogue";

interface ConfirmModalProps {
  /** Names the action: it is both the title and the confirmation button. */
  title: string;
  confirmLabel?: string;
  confirmDisabled?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  children: ReactNode;
}

/** Shows what is about to be taken; nothing happens before the confirmation. */
export function ConfirmModal({
  title,
  confirmLabel = title,
  confirmDisabled = false,
  onConfirm,
  onCancel,
  children,
}: ConfirmModalProps) {
  const { t } = useTranslation();
  return (
    <RogueModal
      open
      centered
      zIndex={1200}
      className="card-action-modal"
      title={title}
      width={560}
      onCancel={onCancel}
      footer={
        <div className="card-action-footer">
          <RogueButton onClick={onCancel}>{t("common.back")}</RogueButton>
          <RogueButton
            type="primary"
            disabled={confirmDisabled}
            onClick={onConfirm}
          >
            {confirmLabel}
          </RogueButton>
        </div>
      }
    >
      {children}
    </RogueModal>
  );
}

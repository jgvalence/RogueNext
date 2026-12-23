"use client";

import { useTranslation } from "react-i18next";
import { RogueButton, RogueModal, RogueTag } from "@/components/ui/rogue";
import type { RelicDefinitionData } from "@/game/data/relics";
import { getHeroTrait } from "@/game/engine/opening-traits";
import { usableItemDefinitions } from "@/game/engine/items";
import type { CombatState } from "@/game/schemas/combat-state";
import type { UsableItemInstance } from "@/game/schemas/items";
import { cn } from "@/lib/utils/cn";
import {
  localizeRelicDescription,
  localizeRelicName,
  localizeUsableItemDescription,
  localizeUsableItemName,
} from "@/lib/i18n/entity-text";
import { HeroTraitDetails } from "./HeroTrait";

const ARCHETYPE_TAG_STYLES: Record<string, string> = {
  BLEED: "border-rose-500/50 bg-rose-500/15 text-rose-200",
  BLOCK: "border-slate-400/50 bg-slate-400/15 text-slate-200",
  DRAW: "border-sky-400/50 bg-sky-400/15 text-sky-200",
  EXHAUST: "border-violet-400/50 bg-violet-400/15 text-violet-200",
  HEAL: "border-emerald-400/50 bg-emerald-400/15 text-emerald-200",
  INK: "border-cyan-400/50 bg-cyan-400/15 text-cyan-200",
  POISON: "border-lime-400/50 bg-lime-400/15 text-lime-200",
  STRENGTH: "border-orange-400/50 bg-orange-400/15 text-orange-200",
};

interface InventoryModalProps {
  items: UsableItemInstance[];
  itemCapacity: number;
  relics: RelicDefinitionData[];
  deckSize: number;
  characterId: string;
  combat?: CombatState | null;
  /** Only in combat: opens the panel where the items can be used. */
  onUseItems?: () => void;
  onOpenDeck: () => void;
  onClose: () => void;
}

/** Everything the player carries, in one place: items, deck and relics. */
export function InventoryModal({
  items,
  itemCapacity,
  relics,
  deckSize,
  characterId,
  combat,
  onUseItems,
  onOpenDeck,
  onClose,
}: InventoryModalProps) {
  const { t } = useTranslation();
  const trait = getHeroTrait(characterId);
  const headingClass = "text-sm font-semibold text-amber-200";

  return (
    <RogueModal
      open
      onCancel={onClose}
      footer={null}
      centered
      destroyOnClose
      width={860}
      title={t("combat.inventory")}
      className="[&_.ant-modal-content]:!rounded-xl [&_.ant-modal-content]:!border [&_.ant-modal-content]:!border-slate-700 [&_.ant-modal-content]:!bg-slate-900 [&_.ant-modal-header]:!bg-transparent"
    >
      <div className="max-h-[70dvh] space-y-4 overflow-y-auto pr-1">
        {trait && (
          <section className="space-y-2">
            <h4 className={headingClass}>{t(`heroTrait.${trait}.title`)}</h4>
            <div className="rounded border border-cyan-700/60 bg-slate-950/60 p-3">
              <HeroTraitDetails characterId={characterId} combat={combat} />
            </div>
          </section>
        )}
        <section className="space-y-2">
          <h4 className={headingClass}>
            {t("layout.items")} ({items.length}/{itemCapacity})
          </h4>
          {items.length === 0 ? (
            <p className="!m-0 text-sm text-slate-300">
              {t("combat.inventoryEmpty")}
            </p>
          ) : (
            items.map((item) => {
              const definition = usableItemDefinitions.find(
                (entry) => entry.id === item.definitionId
              );
              if (!definition) return null;
              return (
                <div
                  key={item.instanceId}
                  className="rounded border border-amber-700/50 bg-slate-950/60 p-3"
                >
                  <p className="!m-0 text-sm font-semibold text-slate-100">
                    {localizeUsableItemName(definition.id, definition.name)}
                  </p>
                  <p className="!m-0 text-sm text-slate-300">
                    {localizeUsableItemDescription(
                      definition.id,
                      definition.description
                    )}
                  </p>
                </div>
              );
            })
          )}
          {items.length > 0 &&
            (onUseItems ? (
              <RogueButton
                type="primary"
                onClick={onUseItems}
                className="!min-h-11 !w-full"
              >
                {t("layout.useItem")}
              </RogueButton>
            ) : (
              <p className="text-xs text-slate-400">
                {t("layout.itemsCombatOnly")}
              </p>
            ))}
        </section>

        <RogueButton onClick={onOpenDeck} className="!min-h-11 !w-full">
          {t("layout.viewDeck")} ({deckSize})
        </RogueButton>

        <section className="space-y-2">
          <h4 className={headingClass}>
            {t("layout.relics")} ({relics.length})
          </h4>
          {relics.length === 0 ? (
            <p className="!m-0 text-sm text-slate-300">
              {t("layout.noRelicsYet")}
            </p>
          ) : (
            relics.map((relic) => (
              <div
                key={relic.id}
                className="rounded border border-slate-700 bg-slate-950/60 p-3"
              >
                <div className="flex flex-wrap items-center gap-1.5">
                  <p className="!m-0 text-sm font-semibold text-slate-100">
                    {localizeRelicName(relic.id, relic.name)}
                  </p>
                  <RogueTag className="text-xs text-slate-400">
                    {t(`gameCard.rarity.${relic.rarity}`, {
                      defaultValue: relic.rarity,
                    })}
                  </RogueTag>
                  {relic.archetypeTags?.map((tag) => (
                    <span
                      key={tag}
                      className={cn(
                        "rounded-full border px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em]",
                        ARCHETYPE_TAG_STYLES[tag] ??
                          "border-slate-500/40 bg-slate-500/10 text-slate-300"
                      )}
                    >
                      {t(`relicArchetype.${tag}`, { defaultValue: tag })}
                    </span>
                  ))}
                </div>
                <p className="!m-0 text-sm text-slate-300">
                  {localizeRelicDescription(relic.id, relic.description)}
                </p>
              </div>
            ))
          )}
        </section>
      </div>
    </RogueModal>
  );
}

export function BagIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      className="h-4 w-4"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M9 5V3h6v2M6 21V10a6 5 0 0 1 12 0v11H6ZM6 14H3v6h3m12-6h3v6h-3M9 21v-6h6v6M9 10h6" />
    </svg>
  );
}

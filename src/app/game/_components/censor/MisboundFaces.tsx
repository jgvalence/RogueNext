import { getMisboundUiState } from "@/game/engine/elite-rules/the-misbound";
import type { EnemyState } from "@/game/schemas/entities";
import { getEnemyImageSrc } from "@/lib/assets";
import { cn } from "@/lib/utils/cn";

/**
 * The boss about to strike, sewn with red thread over half of his picture, or
 * all three when they strike together. His badge says it in words.
 */
export function MisboundFaces({ enemy }: { enemy: EnemyState }) {
  const misbound = getMisboundUiState(enemy);
  if (!misbound) return null;
  const { bossIds, activeBossId } = misbound;
  const shown = activeBossId ? [activeBossId] : bossIds;
  return (
    <span
      data-misbound-faces
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-y-0 right-0 flex",
        activeBossId ? "w-1/2" : "w-3/4"
      )}
    >
      {shown.map((id) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={id}
          src={getEnemyImageSrc(id, activeBossId ? "card" : "thumb")}
          alt=""
          data-boss={id}
          className="!h-full min-w-0 flex-1 border-l-2 border-dashed border-red-500 object-cover object-[50%_25%]"
        />
      ))}
    </span>
  );
}

"use client";

import { cn } from "@/lib/utils/cn";

interface HpBarProps {
  current: number;
  max: number;
  className?: string;
  showText?: boolean;
  color?: "red" | "green" | "blue";
  /** HP at which something is going to happen: a thin line on the bar. */
  marks?: number[];
}

export function HpMarks({ marks, max }: { marks: number[]; max: number }) {
  return marks.map((hp) => (
    <span
      key={hp}
      aria-hidden="true"
      data-hp-mark={hp}
      className="absolute inset-y-0 w-[3px] -translate-x-1/2 bg-amber-200 shadow-[0_0_0_1px_rgba(2,6,23,0.85)]"
      style={{ left: `${(hp / max) * 100}%` }}
    />
  ));
}

export function HpBar({
  current,
  max,
  className,
  showText = true,
  color = "red",
  marks = [],
}: HpBarProps) {
  const percent = Math.max(0, Math.min(100, (current / max) * 100));

  const colorClasses = {
    red: "bg-red-500",
    green: "bg-green-500",
    blue: "bg-blue-500",
  };

  return (
    <div className={cn("relative h-5 w-full rounded bg-gray-700", className)}>
      <div
        className={cn(
          "h-full rounded transition-all duration-300 ease-out",
          colorClasses[color]
        )}
        style={{ width: `${percent}%` }}
      />
      <HpMarks marks={marks} max={max} />
      {showText && (
        <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-white drop-shadow">
          {current}/{max}
        </span>
      )}
    </div>
  );
}

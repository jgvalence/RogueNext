import type { TFunction } from "i18next";

/** "1 Page", "3 Pages": the name of a library resource agrees with its amount. */
export function formatResourceAmount(
  t: TFunction,
  resource: string,
  amount: number
): string {
  const name = t(`reward.resources.${resource}`, {
    count: amount,
    defaultValue: resource,
  });
  return `${amount} ${name}`;
}

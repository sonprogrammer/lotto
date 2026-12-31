import type { ChanceRange } from "./calculate-chance-range";

export function getChanceStatus(
  count: number,
  { low, high }: ChanceRange,
): "많음" | "적음" | null {
  if (count > high) return "많음";
  if (count < low) return "적음";
  return null;
}

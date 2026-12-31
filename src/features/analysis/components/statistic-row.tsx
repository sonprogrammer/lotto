import type { ChanceRange } from "../lib/calculate-chance-range";
import { ChanceRangeNote } from "./chance-range-note";

type StatisticRowProps = {
  label: string;
  count: number;
  range: ChanceRange;
  unit?: string;
};

export function StatisticRow({
  label,
  count,
  range,
  unit = "회",
}: StatisticRowProps) {
  return (
    <li>
      <span>{label}</span>
      <span className="flex items-center gap-2">
        <ChanceRangeNote count={count} range={range} />
        <strong className="min-w-9 text-right">
          {count}
          {unit}
        </strong>
      </span>
    </li>
  );
}

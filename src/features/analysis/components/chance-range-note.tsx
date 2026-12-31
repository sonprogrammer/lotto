import type { ChanceRange } from "../lib/calculate-chance-range";
import { formatExpectedCount } from "../lib/format-expected-count";
import { getChanceStatus } from "../lib/get-chance-status";
import { ChanceStatusBadge } from "./chance-status-badge";

type ChanceRangeNoteProps = { count: number; range: ChanceRange };

export function ChanceRangeNote({ count, range }: ChanceRangeNoteProps) {
  const status = getChanceStatus(count, range);

  return (
    <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
      {status ? <ChanceStatusBadge status={status} /> : null}
      <span>
        기대 {formatExpectedCount(range.expected)} · 보통 {range.low}–
        {range.high}
      </span>
    </span>
  );
}

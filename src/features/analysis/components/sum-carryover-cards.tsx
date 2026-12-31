import type { PatternAnalysis } from "../lib/calculate-pattern-analysis";
import type { createAnalysisBaseline } from "../lib/create-analysis-baseline";
import { PatternCard } from "./pattern-card";
import { StatisticRow } from "./statistic-row";

type SumCarryoverCardsProps = {
  patterns: PatternAnalysis;
  baseline: ReturnType<typeof createAnalysisBaseline>;
};

export function SumCarryoverCards({
  patterns,
  baseline,
}: SumCarryoverCardsProps) {
  const { sum, carryover } = patterns;

  return (
    <div className="grid items-start gap-4 xl:grid-cols-2">
      <PatternCard
        eyebrow="SUM"
        title="번호 합계"
        description={
          sum.average === null
            ? "계산할 회차가 없어요."
            : `평균 ${sum.average.toFixed(1)} · 최소 ${sum.min} · 최대 ${sum.max}. 공정한 추첨의 평균 합계는 138이에요.`
        }
      >
        <ul className="distribution-list">
          {sum.ranges.map(({ start, end, count }, index) => (
            <StatisticRow
              key={start}
              label={`${start}–${end}`}
              count={count}
              range={baseline.sumRanges[index]}
            />
          ))}
        </ul>
      </PatternCard>

      <PatternCard
        eyebrow="CARRYOVER"
        title="직전 회차와 겹친 번호"
        description={`직전 회차와 비교할 수 있는 ${carryover.comparedDrawCount}회를 기준으로 셌어요. 보너스 번호는 제외해요.`}
      >
        <ul className="distribution-list">
          {carryover.distribution.map((count, overlap) =>
            overlap <= 3 || count > 0 ? (
              <StatisticRow
                key={overlap}
                label={`${overlap}개`}
                count={count}
                range={baseline.carryover[overlap]}
              />
            ) : null,
          )}
        </ul>
      </PatternCard>
    </div>
  );
}

import { LottoNumberBall } from "@/shared/ui/lotto-number-ball";
import type { PatternAnalysis } from "../lib/calculate-pattern-analysis";
import type { createAnalysisBaseline } from "../lib/create-analysis-baseline";
import { formatExpectedCount } from "../lib/format-expected-count";
import { PatternCard } from "./pattern-card";
import { StatisticRow } from "./statistic-row";

type DigitPairBonusCardsProps = {
  patterns: PatternAnalysis;
  baseline: ReturnType<typeof createAnalysisBaseline>;
};

export function DigitPairBonusCards({
  patterns,
  baseline,
}: DigitPairBonusCardsProps) {
  const { lastDigitCounts, topPairs, topBonusNumbers } = patterns;

  return (
    <div className="mt-5 grid items-start gap-4 lg:grid-cols-3">
      <PatternCard
        eyebrow="LAST DIGIT"
        title="끝수 분포"
        description="끝수 1–5는 번호가 5개, 0과 6–9는 4개라서 기대값이 달라요."
      >
        <ul className="distribution-list">
          {lastDigitCounts.map((count, digit) => (
            <StatisticRow
              key={digit}
              label={`끝수 ${digit}`}
              count={count}
              range={baseline.lastDigits[digit]}
            />
          ))}
        </ul>
      </PatternCard>

      <PatternCard
        eyebrow="NUMBER PAIRS"
        title="함께 나온 번호쌍 상위 5개"
        description={`한 쌍의 평균은 ${formatExpectedCount(baseline.pairExpected)}회예요. 번호쌍은 990가지라 공정한 추첨에서도 상위 쌍은 평균보다 훨씬 자주 나와요. 횟수가 같으면 작은 번호부터 보여줘요.`}
      >
        <ul className="distribution-list">
          {topPairs.map(({ numbers, count }) => (
            <li className="items-center" key={numbers.join("-")}>
              <span className="flex gap-1.5">
                {numbers.map((number) => (
                  <LottoNumberBall
                    key={number}
                    number={number}
                    size="compact"
                  />
                ))}
              </span>
              <strong>{count}회</strong>
            </li>
          ))}
        </ul>
      </PatternCard>

      <PatternCard
        eyebrow="BONUS NUMBER"
        title="보너스 번호 상위 5개"
        description={`번호 하나의 평균은 ${formatExpectedCount(baseline.bonusExpected)}회예요. 횟수가 같으면 작은 번호부터 보여줘요.`}
      >
        <ul className="distribution-list">
          {topBonusNumbers.map(({ number, count }) => (
            <li className="items-center" key={number}>
              <LottoNumberBall number={number} size="compact" />
              <strong>{count}회</strong>
            </li>
          ))}
        </ul>
      </PatternCard>
    </div>
  );
}

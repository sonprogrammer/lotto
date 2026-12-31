import {
  createAnalysisBaseline,
  formatExpectedCount,
  getChanceStatus,
  type ChanceRange,
  type WeeklyAnalysis,
} from "@/features/analysis";

export type ChanceRangeSummary = {
  numberFrequencyRange: ChanceRange;
  outOfRangeStatistics: string[];
};

/** AI가 우연한 차이를 특징으로 설명하지 않도록 보통 범위를 벗어난 통계만 골라 문장으로 만듭니다. */
export function summarizeChanceRanges(
  analysis: WeeklyAnalysis,
): ChanceRangeSummary {
  const baseline = createAnalysisBaseline(
    analysis.drawCount,
    analysis.drawCount,
  );
  const statistics: Array<[string, number, ChanceRange]> = [
    ...analysis.oddCountDistribution.map(
      (count, odd): [string, number, ChanceRange] => [
        `홀수 ${odd}개·짝수 ${6 - odd}개인 회차`,
        count,
        baseline.oddCounts[odd],
      ],
    ),
    ...analysis.lowCountDistribution.map(
      (count, low): [string, number, ChanceRange] => [
        `저수 ${low}개·고수 ${6 - low}개인 회차`,
        count,
        baseline.lowCounts[low],
      ],
    ),
    ...analysis.numberBandCounts.map(
      ({ start, end, count }, index): [string, number, ChanceRange] => [
        `${start}~${end} 구간 번호`,
        count,
        baseline.numberBands[index],
      ],
    ),
    [
      "연속수가 포함된 회차",
      analysis.consecutiveDrawCount,
      baseline.consecutiveDraws,
    ],
    [
      "연속된 번호 쌍",
      analysis.consecutivePairCount,
      baseline.consecutivePairs,
    ],
    ...analysis.numberFrequencies.map(
      ({ number, count }): [string, number, ChanceRange] => [
        `${number}번 출현`,
        count,
        baseline.numberFrequency,
      ],
    ),
  ];

  return {
    numberFrequencyRange: baseline.numberFrequency,
    outOfRangeStatistics: statistics.flatMap(([label, count, range]) => {
      const status = getChanceStatus(count, range);
      return status
        ? [
            `${label}: ${count}회, 기대 ${formatExpectedCount(range.expected)}회, 보통 ${range.low}~${range.high}회, ${status}`,
          ]
        : [];
    }),
  };
}

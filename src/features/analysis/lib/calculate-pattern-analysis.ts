import type { LotteryDraw } from "@/entities/lottery-draw/model/types";

export const SUM_RANGES = [
  { start: 21, end: 99 },
  { start: 100, end: 124 },
  { start: 125, end: 151 },
  { start: 152, end: 176 },
  { start: 177, end: 255 },
] as const;

const TOP_COUNT = 5;

export type PatternAnalysis = {
  sum: {
    average: number | null;
    min: number | null;
    max: number | null;
    ranges: Array<{ start: number; end: number; count: number }>;
  };
  lastDigitCounts: number[];
  carryover: { comparedDrawCount: number; distribution: number[] };
  topPairs: Array<{ numbers: [number, number]; count: number }>;
  topBonusNumbers: Array<{ number: number; count: number }>;
};

/**
 * `draws`는 선택한 기간의 회차, `history`는 같은 마지막 회차까지의 전체 이력입니다.
 * 전체 이력은 기간 첫 회차의 직전 회차와 비교하는 이월수 계산에만 씁니다.
 */
export function calculatePatternAnalysis(
  draws: readonly LotteryDraw[],
  history: readonly LotteryDraw[] = draws,
): PatternAnalysis {
  const sums = draws.map(({ numbers }) =>
    numbers.reduce((total, number) => total + number, 0),
  );
  const lastDigitCounts = Array.from({ length: 10 }, () => 0);
  const bonusCounts = Array.from({ length: 46 }, () => 0);
  const pairCounts = new Map<number, number>();
  const numbersByRound = new Map(
    history.map(({ roundNumber, numbers }) => [roundNumber, numbers]),
  );
  const carryoverDistribution = Array.from({ length: 7 }, () => 0);
  let comparedDrawCount = 0;

  for (const { roundNumber, numbers, bonusNumber } of draws) {
    bonusCounts[bonusNumber] += 1;

    const sorted = [...numbers].sort((left, right) => left - right);
    sorted.forEach((number, index) => {
      lastDigitCounts[number % 10] += 1;
      for (const larger of sorted.slice(index + 1)) {
        const key = number * 100 + larger;
        pairCounts.set(key, (pairCounts.get(key) ?? 0) + 1);
      }
    });

    const previousNumbers = numbersByRound.get(roundNumber - 1);
    if (previousNumbers) {
      comparedDrawCount += 1;
      carryoverDistribution[
        numbers.filter((number) => previousNumbers.includes(number)).length
      ] += 1;
    }
  }

  return {
    sum: {
      average:
        sums.length > 0
          ? sums.reduce((total, sum) => total + sum, 0) / sums.length
          : null,
      min: sums.length > 0 ? Math.min(...sums) : null,
      max: sums.length > 0 ? Math.max(...sums) : null,
      ranges: SUM_RANGES.map(({ start, end }) => ({
        start,
        end,
        count: sums.filter((sum) => sum >= start && sum <= end).length,
      })),
    },
    lastDigitCounts,
    carryover: { comparedDrawCount, distribution: carryoverDistribution },
    topPairs: [...pairCounts]
      .sort(
        ([leftKey, left], [rightKey, right]) =>
          right - left || leftKey - rightKey,
      )
      .slice(0, TOP_COUNT)
      .map(([key, count]) => ({
        numbers: [Math.floor(key / 100), key % 100],
        count,
      })),
    topBonusNumbers: bonusCounts
      .map((count, number) => ({ number, count }))
      .filter(({ count }) => count > 0)
      .sort(
        (left, right) => right.count - left.count || left.number - right.number,
      )
      .slice(0, TOP_COUNT),
  };
}

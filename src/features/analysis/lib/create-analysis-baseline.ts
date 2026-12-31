import { calculateChanceRange } from "./calculate-chance-range";
import { SUM_RANGES } from "./calculate-pattern-analysis";
import { NUMBER_BANDS } from "./calculate-weekly-analysis";

const TOTAL_COMBINATIONS = countCombinations(45, 6);
const SUM_RANGE_PROBABILITIES = calculateSumRangeProbabilities();
// 번호 6개가 r개의 연속 묶음을 이루면 연속된 쌍은 6 - r개다.
const CONSECUTIVE_PAIR_PROBABILITIES = Array.from(
  { length: 6 },
  (_, pairs) =>
    (countCombinations(5, pairs) * countCombinations(40, 6 - pairs)) /
    TOTAL_COMBINATIONS,
);

/** 모든 번호가 같은 확률로 뽑힐 때 각 통계가 보일 평균과 범위입니다. */
export function createAnalysisBaseline(
  drawCount: number,
  comparedDrawCount: number,
) {
  const event = (probability: number, count = drawCount) =>
    calculateChanceRange(count, [1 - probability, probability]);

  return {
    numberFrequency: event(6 / 45),
    oddCounts: groupProbabilities(23).map((value) => event(value)),
    lowCounts: groupProbabilities(22).map((value) => event(value)),
    numberBands: NUMBER_BANDS.map(({ start, end }) =>
      calculateChanceRange(drawCount, groupProbabilities(end - start + 1)),
    ),
    consecutiveDraws: event(1 - CONSECUTIVE_PAIR_PROBABILITIES[0]),
    consecutivePairs: calculateChanceRange(
      drawCount,
      CONSECUTIVE_PAIR_PROBABILITIES,
    ),
    sumRanges: SUM_RANGE_PROBABILITIES.map((value) => event(value)),
    // 끝수 1–5는 번호가 5개, 0과 6–9는 4개다.
    lastDigits: Array.from({ length: 10 }, (_, digit) =>
      calculateChanceRange(
        drawCount,
        groupProbabilities(digit >= 1 && digit <= 5 ? 5 : 4),
      ),
    ),
    carryover: groupProbabilities(6).map((value) =>
      event(value, comparedDrawCount),
    ),
    pairExpected: drawCount * (countCombinations(43, 4) / TOTAL_COMBINATIONS),
    bonusExpected: drawCount / 45,
  };
}

/** 45개 중 `groupSize`개로 이뤄진 묶음에서 한 회차에 0–6개가 뽑힐 확률입니다. */
function groupProbabilities(groupSize: number): number[] {
  return Array.from(
    { length: 7 },
    (_, picked) =>
      (countCombinations(groupSize, picked) *
        countCombinations(45 - groupSize, 6 - picked)) /
      TOTAL_COMBINATIONS,
  );
}

function calculateSumRangeProbabilities(): number[] {
  // ways[picked][sum]: 서로 다른 번호 picked개의 합이 sum이 되는 조합 수
  const ways = Array.from({ length: 7 }, () =>
    Array.from({ length: 256 }, () => 0),
  );
  ways[0][0] = 1;
  for (let number = 1; number <= 45; number += 1) {
    for (let picked = 6; picked >= 1; picked -= 1) {
      for (let sum = 255; sum >= number; sum -= 1) {
        ways[picked][sum] += ways[picked - 1][sum - number];
      }
    }
  }
  return SUM_RANGES.map(
    ({ start, end }) =>
      ways[6].slice(start, end + 1).reduce((total, count) => total + count, 0) /
      TOTAL_COMBINATIONS,
  );
}

function countCombinations(total: number, picked: number): number {
  if (picked > total) return 0;
  let result = 1;
  for (let index = 1; index <= picked; index += 1) {
    result = (result * (total - picked + index)) / index;
  }
  return Math.round(result);
}

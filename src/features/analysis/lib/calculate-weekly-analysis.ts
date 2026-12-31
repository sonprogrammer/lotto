import type { LotteryDraw } from "@/entities/lottery-draw/model/types";

export const NUMBER_BANDS = [
  { start: 1, end: 10 },
  { start: 11, end: 20 },
  { start: 21, end: 30 },
  { start: 31, end: 40 },
  { start: 41, end: 45 },
] as const;

type DrawNumbers = Pick<LotteryDraw, "roundNumber" | "numbers">;

type NumberFrequency = {
  number: number;
  count: number;
  drawsSinceLastAppearance: number | null;
};

export type WeeklyAnalysis = {
  drawCount: number;
  latestRound: number | null;
  numberFrequencies: NumberFrequency[];
  oddCountDistribution: number[];
  lowCountDistribution: number[];
  numberBandCounts: Array<{ start: number; end: number; count: number }>;
  consecutiveDrawCount: number;
  consecutivePairCount: number;
  longestConsecutiveRun: number;
};

/**
 * `input`은 선택한 기간의 회차, `historyInput`은 같은 마지막 회차까지의 전체 이력입니다.
 * 미출현 회차만 전체 이력으로 계산합니다.
 */
export function calculateWeeklyAnalysis(
  input: readonly DrawNumbers[],
  historyInput: readonly DrawNumbers[] = input,
): WeeklyAnalysis {
  const draws = sortByRound(input);
  const history = sortByRound(historyInput);
  validateDraws(draws);
  validateDraws(history);

  const frequencyCounts = Array.from({ length: 46 }, () => 0);
  const lastAppearance = Array.from({ length: 46 }, () => -1);
  const oddCountDistribution = Array.from({ length: 7 }, () => 0);
  const lowCountDistribution = Array.from({ length: 7 }, () => 0);
  const numberBandCounts = NUMBER_BANDS.map((band) => ({ ...band, count: 0 }));
  let consecutiveDrawCount = 0;
  let consecutivePairCount = 0;
  let longestConsecutiveRun = 0;

  history.forEach((draw, drawIndex) => {
    for (const number of draw.numbers) lastAppearance[number] = drawIndex;
  });

  draws.forEach((draw) => {
    let oddCount = 0;
    let lowCount = 0;
    const sortedNumbers = [...draw.numbers].sort((left, right) => left - right);
    let currentRun = 1;
    let drawLongestRun = 1;

    for (let index = 0; index < sortedNumbers.length; index += 1) {
      const number = sortedNumbers[index];
      frequencyCounts[number] += 1;
      if (number % 2 === 1) oddCount += 1;
      if (number <= 22) lowCount += 1;

      const band = numberBandCounts.find(
        ({ start, end }) => number >= start && number <= end,
      );
      if (band) band.count += 1;

      if (index > 0 && number === sortedNumbers[index - 1] + 1) {
        consecutivePairCount += 1;
        currentRun += 1;
        drawLongestRun = Math.max(drawLongestRun, currentRun);
      } else {
        currentRun = 1;
      }
    }

    oddCountDistribution[oddCount] += 1;
    lowCountDistribution[lowCount] += 1;
    if (drawLongestRun > 1) consecutiveDrawCount += 1;
    longestConsecutiveRun = Math.max(longestConsecutiveRun, drawLongestRun);
  });

  return {
    drawCount: draws.length,
    latestRound: draws.at(-1)?.roundNumber ?? null,
    numberFrequencies: Array.from({ length: 45 }, (_, index) => {
      const number = index + 1;
      const lastIndex = lastAppearance[number];
      return {
        number,
        count: frequencyCounts[number],
        drawsSinceLastAppearance:
          lastIndex < 0 ? null : history.length - 1 - lastIndex,
      };
    }),
    oddCountDistribution,
    lowCountDistribution,
    numberBandCounts,
    consecutiveDrawCount,
    consecutivePairCount,
    longestConsecutiveRun: draws.length > 0 ? longestConsecutiveRun : 0,
  };
}

function sortByRound(draws: readonly DrawNumbers[]): DrawNumbers[] {
  return [...draws].sort((left, right) => left.roundNumber - right.roundNumber);
}

function validateDraws(draws: readonly DrawNumbers[]) {
  let previousRound = 0;

  for (const draw of draws) {
    const numbers = new Set(draw.numbers);
    if (
      !Number.isInteger(draw.roundNumber) ||
      draw.roundNumber <= previousRound ||
      draw.numbers.length !== 6 ||
      numbers.size !== 6 ||
      draw.numbers.some(
        (number) => !Number.isInteger(number) || number < 1 || number > 45,
      )
    ) {
      throw new Error("Invalid lottery draw data");
    }
    previousRound = draw.roundNumber;
  }
}

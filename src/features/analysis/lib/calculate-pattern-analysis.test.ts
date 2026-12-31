import { expect, it } from "vitest";
import { calculatePatternAnalysis } from "./calculate-pattern-analysis";

const history = [
  { roundNumber: 1, numbers: [1, 2, 3, 4, 5, 6], bonusNumber: 7 },
  { roundNumber: 2, numbers: [1, 2, 13, 24, 35, 45], bonusNumber: 9 },
  { roundNumber: 3, numbers: [45, 2, 1, 30, 40, 44], bonusNumber: 9 },
];

it("calculates sums, last digits, carryovers, pairs, and bonus numbers", () => {
  const patterns = calculatePatternAnalysis(history);

  // 합계: 21, 120, 162
  expect(patterns.sum).toEqual({
    average: 101,
    min: 21,
    max: 162,
    ranges: [
      { start: 21, end: 99, count: 1 },
      { start: 100, end: 124, count: 1 },
      { start: 125, end: 151, count: 0 },
      { start: 152, end: 176, count: 1 },
      { start: 177, end: 255, count: 0 },
    ],
  });
  expect(patterns.lastDigitCounts).toEqual([2, 3, 3, 2, 3, 4, 1, 0, 0, 0]);
  // 2회는 1회와 2개(1, 2), 3회는 2회와 3개(1, 2, 45)가 겹친다. 1회는 비교 대상이 없다.
  expect(patterns.carryover).toEqual({
    comparedDrawCount: 2,
    distribution: [0, 0, 1, 1, 0, 0, 0],
  });
  expect(patterns.topPairs.slice(0, 3)).toEqual([
    { numbers: [1, 2], count: 3 },
    { numbers: [1, 45], count: 2 },
    { numbers: [2, 45], count: 2 },
  ]);
  expect(patterns.topPairs).toHaveLength(5);
  expect(patterns.topBonusNumbers).toEqual([
    { number: 9, count: 2 },
    { number: 7, count: 1 },
  ]);
});

it("compares the first selected round with the round before the period", () => {
  const patterns = calculatePatternAnalysis(history.slice(-1), history);

  expect(patterns.carryover).toEqual({
    comparedDrawCount: 1,
    distribution: [0, 0, 0, 1, 0, 0, 0],
  });
  expect(patterns.sum.average).toBe(162);
});

it("returns empty statistics without inventing values", () => {
  const patterns = calculatePatternAnalysis([]);

  expect(patterns.sum).toMatchObject({ average: null, min: null, max: null });
  expect(patterns.carryover.comparedDrawCount).toBe(0);
  expect(patterns.topPairs).toEqual([]);
  expect(patterns.topBonusNumbers).toEqual([]);
});

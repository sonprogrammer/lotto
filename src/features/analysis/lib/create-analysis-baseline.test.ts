import { expect, it } from "vitest";
import { createAnalysisBaseline } from "./create-analysis-baseline";

const sumExpected = (ranges: Array<{ expected: number }>) =>
  ranges.reduce((total, { expected }) => total + expected, 0);

it("derives expected counts from fair 6/45 draws", () => {
  const baseline = createAnalysisBaseline(30, 30);

  expect(baseline.numberFrequency).toEqual({ expected: 4, low: 0, high: 8 });
  // 1 - C(40,6)/C(45,6), 그리고 인접한 44쌍 × (6×5)/(45×44)
  expect(baseline.consecutiveDraws.expected).toBeCloseTo(
    30 * (1 - 3838380 / 8145060),
    8,
  );
  expect(baseline.consecutivePairs.expected).toBeCloseTo(20, 10);
  expect(baseline.pairExpected).toBeCloseTo(30 / 66, 10);
});

it("scales expected counts by how many numbers each group contains", () => {
  const baseline = createAnalysisBaseline(45, 45);

  expect(baseline.numberBands.map(({ expected }) => expected)).toEqual([
    expect.closeTo(60, 8),
    expect.closeTo(60, 8),
    expect.closeTo(60, 8),
    expect.closeTo(60, 8),
    expect.closeTo(30, 8),
  ]);
  expect(baseline.lastDigits[1].expected).toBeCloseTo(30, 8);
  expect(baseline.lastDigits[0].expected).toBeCloseTo(24, 8);
});

it("covers every outcome exactly once in each distribution", () => {
  const baseline = createAnalysisBaseline(100, 99);

  expect(sumExpected(baseline.oddCounts)).toBeCloseTo(100, 8);
  expect(sumExpected(baseline.lowCounts)).toBeCloseTo(100, 8);
  expect(sumExpected(baseline.sumRanges)).toBeCloseTo(100, 8);
  expect(sumExpected(baseline.carryover)).toBeCloseTo(99, 8);
  expect(sumExpected(baseline.numberBands)).toBeCloseTo(600, 8);
  expect(sumExpected(baseline.lastDigits)).toBeCloseTo(600, 8);
});

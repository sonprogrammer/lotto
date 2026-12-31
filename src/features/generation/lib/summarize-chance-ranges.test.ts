import { expect, it } from "vitest";
import { calculateWeeklyAnalysis } from "@/features/analysis";
import { summarizeChanceRanges } from "./summarize-chance-ranges";

it("lists only statistics outside the range expected from fair draws", () => {
  // 10회 내내 같은 번호: 홀수 3개·저수 3개, 연속수 34·35
  const analysis = calculateWeeklyAnalysis(
    Array.from({ length: 10 }, (_, index) => ({
      roundNumber: index + 1,
      numbers: [2, 11, 16, 25, 34, 35],
    })),
  );

  const summary = summarizeChanceRanges(analysis);

  expect(summary.numberFrequencyRange).toMatchObject({ low: 0, high: 3 });
  expect(summary.outOfRangeStatistics).toContain(
    "2번 출현: 10회, 기대 1.3회, 보통 0~3회, 많음",
  );
  expect(summary.outOfRangeStatistics).toContain(
    "홀수 3개·짝수 3개인 회차: 10회, 기대 3.3회, 보통 0~6회, 많음",
  );
  expect(summary.outOfRangeStatistics.join()).not.toContain("1번 출현: 0회");
  // AI가 인용해도 한국어 설명 검증에 걸리지 않아야 한다.
  expect(summary.outOfRangeStatistics.join()).not.toMatch(/[A-Za-z]/);
});

it("returns an empty list when every statistic is within range", () => {
  const sequence = Array.from({ length: 90 }, (_, index) => (index % 45) + 1);
  const analysis = calculateWeeklyAnalysis(
    Array.from({ length: 15 }, (_, index) => ({
      roundNumber: index + 1,
      // 1–45를 7칸씩 건너뛰며 골라 모든 번호가 2회씩 나오게 한다.
      numbers: Array.from(
        { length: 6 },
        (_, offset) => sequence[((index * 6 + offset) * 7) % 45],
      ),
    })),
  );

  expect(
    summarizeChanceRanges(analysis).outOfRangeStatistics.filter((item) =>
      item.includes("번 출현"),
    ),
  ).toEqual([]);
});

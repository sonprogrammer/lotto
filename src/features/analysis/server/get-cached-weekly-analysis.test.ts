import { beforeEach, expect, it, vi } from "vitest";

const { listLotteryDrawsMock } = vi.hoisted(() => ({
  listLotteryDrawsMock: vi.fn(),
}));

vi.mock("next/cache", () => ({
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
}));
vi.mock("@/entities/lottery-draw", () => ({
  listLotteryDraws: listLotteryDrawsMock,
}));

import { getCachedWeeklyAnalysis } from "./get-cached-weekly-analysis";

beforeEach(() => {
  vi.clearAllMocks();
  listLotteryDrawsMock.mockResolvedValue([
    { roundNumber: 1247, numbers: [1, 2, 3, 4, 5, 6], bonusNumber: 45 },
    { roundNumber: 1248, numbers: [2, 11, 16, 25, 34, 35], bonusNumber: 14 },
    { roundNumber: 1249, numbers: [1, 12, 17, 26, 33, 44], bonusNumber: 14 },
  ]);
});

it("calculates and reports only the selected recent rounds", async () => {
  const result = await getCachedWeeklyAnalysis(1249, "version-1249", {
    type: "recent",
    count: 2,
  });

  expect(result.period).toEqual({
    type: "recent",
    count: 2,
    drawCount: 2,
    firstRound: 1248,
    latestRound: 1249,
  });
  expect(result.availableDrawCount).toBe(3);
  expect(result.analysis.drawCount).toBe(2);
  expect(result.analysis.latestRound).toBe(1249);
  expect(result.patterns.topBonusNumbers[0]).toEqual({ number: 14, count: 2 });
  // 1247회는 선택 기간 밖이지만 3번의 미출현 회차와 1248회의 이월수 계산에는 쓰인다.
  expect(result.analysis.numberFrequencies[2]).toEqual({
    number: 3,
    count: 0,
    drawsSinceLastAppearance: 2,
  });
  expect(result.patterns.carryover.comparedDrawCount).toBe(2);
});

it("rejects cached history from a different latest round", async () => {
  await expect(
    getCachedWeeklyAnalysis(1250, "version-1250", { type: "all" }),
  ).rejects.toThrow(
    "Lottery history changed while analysis was being prepared",
  );
});

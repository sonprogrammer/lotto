import { beforeEach, expect, it, vi } from "vitest";

const { draws, status } = vi.hoisted(() => ({
  draws: { findOne: vi.fn(), countDocuments: vi.fn() },
  status: { findOne: vi.fn() },
}));
vi.mock("@/shared/server/mongodb/client", () => ({
  getMongoDb: async () => ({
    collection: (name: string) => (name === "lottery_draws" ? draws : status),
  }),
}));

import { createLotteryDrawCacheVersion } from "./cache-version";
import { getStoredLotteryHistory } from "./get-stored-lottery-history";

const latestDraw = {
  roundNumber: 2,
  drawDate: new Date("2026-12-26T00:00:00.000Z"),
  numbers: [1, 2, 3, 4, 5, 6] as [
    number,
    number,
    number,
    number,
    number,
    number,
  ],
  bonusNumber: 7,
  prizesByRank: [],
};
const checkedAt = new Date("2026-12-31T00:00:00.000Z");

beforeEach(() => {
  vi.clearAllMocks();
  draws.findOne.mockResolvedValue(latestDraw);
  draws.countDocuments.mockResolvedValue(2);
  status.findOne.mockResolvedValue({
    state: "failed",
    lastAttemptAt: checkedAt,
    lastSuccessAt: null,
  });
});

it("describes a complete stored history with its last sync outcome", async () => {
  await expect(getStoredLotteryHistory()).resolves.toEqual({
    drawCount: 2,
    latestRound: 2,
    latestDrawVersion: createLotteryDrawCacheVersion(latestDraw),
    latestDrawDate: latestDraw.drawDate,
    lastSuccessAt: null,
    lastAttemptAt: checkedAt,
    lastSyncFailed: true,
  });
});

it("ignores empty or incomplete histories", async () => {
  draws.countDocuments.mockResolvedValue(1);
  await expect(getStoredLotteryHistory()).resolves.toBeNull();

  draws.findOne.mockResolvedValue(null);
  await expect(getStoredLotteryHistory()).resolves.toBeNull();
});

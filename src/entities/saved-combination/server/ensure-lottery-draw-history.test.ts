import { beforeEach, expect, it, vi } from "vitest";

const { decideMock, storedMock, syncMock, LotteryDrawSyncError } = vi.hoisted(
  () => ({
    decideMock: vi.fn(),
    storedMock: vi.fn(),
    syncMock: vi.fn(),
    LotteryDrawSyncError: class extends Error {},
  }),
);
vi.mock("@/entities/lottery-draw", () => ({
  decideSourceCheck: decideMock,
  getStoredLotteryHistory: storedMock,
  LotteryDrawSyncError,
}));
vi.mock("./sync-and-reconcile-draw-results", () => ({
  syncAndReconcileSavedCombinationDrawResults: syncMock,
}));

import { ensureLotteryDrawHistory } from "./ensure-lottery-draw-history";

const history = {
  drawCount: 1249,
  latestRound: 1249,
  latestDrawVersion: "stored",
};
const synced = {
  drawCount: 1250,
  latestRound: 1250,
  latestDrawVersion: "synced",
  changed: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  storedMock.mockResolvedValue({ ...history, lastSyncFailed: false });
  decideMock.mockReturnValue("check");
  syncMock.mockResolvedValue(synced);
});

it("skips the source when the stored history is already verified", async () => {
  decideMock.mockReturnValue("verified");

  await expect(
    ensureLotteryDrawHistory({ requireLatest: true }),
  ).resolves.toEqual({ ...history, changed: false, isLatestVerified: true });
  expect(syncMock).not.toHaveBeenCalled();
});

it("returns the synced history when the source responds", async () => {
  await expect(ensureLotteryDrawHistory()).resolves.toEqual({
    ...synced,
    isLatestVerified: true,
  });
  expect(syncMock).toHaveBeenCalledWith({ maxAttempts: 1 });
});

it("falls back to the stored history when the source is unavailable", async () => {
  syncMock.mockRejectedValue(new LotteryDrawSyncError("source_unavailable"));

  await expect(ensureLotteryDrawHistory()).resolves.toEqual({
    ...history,
    changed: false,
    isLatestVerified: false,
  });
});

it("does not retry the source during the cooldown unless the latest round is required", async () => {
  decideMock.mockReturnValue("cooldown");

  await expect(ensureLotteryDrawHistory()).resolves.toMatchObject({
    isLatestVerified: false,
  });
  expect(syncMock).not.toHaveBeenCalled();

  await ensureLotteryDrawHistory({ requireLatest: true });
  expect(syncMock).toHaveBeenCalledOnce();
});

it("fails when the latest round is required, nothing is stored, or the database fails", async () => {
  const unavailable = new LotteryDrawSyncError("source_unavailable");
  syncMock.mockRejectedValue(unavailable);
  await expect(ensureLotteryDrawHistory({ requireLatest: true })).rejects.toBe(
    unavailable,
  );

  storedMock.mockResolvedValue(null);
  await expect(ensureLotteryDrawHistory()).rejects.toBe(unavailable);

  storedMock.mockResolvedValue(history);
  const databaseError = new Error("database unavailable");
  syncMock.mockRejectedValue(databaseError);
  await expect(ensureLotteryDrawHistory()).rejects.toBe(databaseError);
});

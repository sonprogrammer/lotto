import { expect, it } from "vitest";
import { decideSourceCheck } from "./decide-source-check";

// 2026-12-26(토) 추첨. 다음 추첨은 2027-01-02(토)다.
const history = {
  latestDrawDate: new Date("2026-12-26T00:00:00.000Z"),
  lastSuccessAt: new Date("2026-12-31T00:00:00.000Z"),
  lastAttemptAt: new Date("2026-12-31T00:00:00.000Z"),
  lastSyncFailed: false,
};

it("trusts a recent successful check while no new round can exist", () => {
  expect(decideSourceCheck(history, new Date("2026-12-31T05:59:00.000Z"))).toBe(
    "verified",
  );
  expect(decideSourceCheck(history, new Date("2026-12-31T06:00:00.000Z"))).toBe(
    "check",
  );
});

it("always checks once ticket sales for the next round close", () => {
  const checkedJustBefore = {
    ...history,
    lastSuccessAt: new Date("2027-01-02T10:58:00.000Z"),
  };
  // 토요일 19:59와 20:00 KST
  expect(
    decideSourceCheck(checkedJustBefore, new Date("2027-01-02T10:59:00.000Z")),
  ).toBe("verified");
  expect(
    decideSourceCheck(checkedJustBefore, new Date("2027-01-02T11:00:00.000Z")),
  ).toBe("check");
});

it("waits briefly after a failed attempt instead of timing out every time", () => {
  const failed = {
    ...history,
    lastSuccessAt: null,
    lastSyncFailed: true,
  };
  expect(decideSourceCheck(failed, new Date("2026-12-31T00:04:59.000Z"))).toBe(
    "cooldown",
  );
  expect(decideSourceCheck(failed, new Date("2026-12-31T00:05:00.000Z"))).toBe(
    "check",
  );
});

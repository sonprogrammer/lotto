import type { StoredLotteryHistory } from "./get-stored-lottery-history";

const HOUR_MS = 60 * 60 * 1000;
// 추첨일은 UTC 자정으로 저장된다. 다음 토요일 20시(KST, 판매 마감)부터 새 회차가 나올 수 있다.
const NEXT_ROUND_POSSIBLE_AFTER_MS = 7 * 24 * HOUR_MS + 11 * HOUR_MS;
const VERIFIED_FOR_MS = 6 * HOUR_MS;
const FAILURE_COOLDOWN_MS = 5 * 60 * 1000;

/**
 * - `verified`: 저장 자료가 최신이라 제공처를 확인하지 않아도 됩니다.
 * - `cooldown`: 방금 연결에 실패해 잠시 저장 자료를 씁니다.
 * - `check`: 제공처를 확인해야 합니다.
 */
export function decideSourceCheck(
  history: Pick<
    StoredLotteryHistory,
    "latestDrawDate" | "lastSuccessAt" | "lastAttemptAt" | "lastSyncFailed"
  >,
  now: Date,
): "verified" | "cooldown" | "check" {
  const isWithin = (date: Date | null, duration: number) =>
    date !== null && now.getTime() - date.getTime() < duration;

  if (
    isWithin(history.latestDrawDate, NEXT_ROUND_POSSIBLE_AFTER_MS) &&
    isWithin(history.lastSuccessAt, VERIFIED_FOR_MS)
  )
    return "verified";
  if (
    history.lastSyncFailed &&
    isWithin(history.lastAttemptAt, FAILURE_COOLDOWN_MS)
  )
    return "cooldown";
  return "check";
}

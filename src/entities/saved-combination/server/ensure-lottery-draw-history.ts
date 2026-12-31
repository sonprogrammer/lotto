import {
  decideSourceCheck,
  getStoredLotteryHistory,
  LotteryDrawSyncError,
} from "@/entities/lottery-draw";
import { syncAndReconcileSavedCombinationDrawResults } from "./sync-and-reconcile-draw-results";

type EnsuredLotteryDrawHistory = {
  drawCount: number;
  latestRound: number;
  latestDrawVersion: string;
  changed: boolean;
  isLatestVerified: boolean;
};

/**
 * 필요할 때만 제공처를 확인하고, 연결에 실패하면 저장된 회차 자료를 사용합니다.
 * `requireLatest`이면 최신 회차를 확인하지 못했을 때 오류를 던집니다.
 */
export async function ensureLotteryDrawHistory({
  requireLatest = false,
}: { requireLatest?: boolean } = {}): Promise<EnsuredLotteryDrawHistory> {
  const stored = await getStoredLotteryHistory();
  const fromStored = (isLatestVerified: boolean) => ({
    drawCount: stored!.drawCount,
    latestRound: stored!.latestRound,
    latestDrawVersion: stored!.latestDrawVersion,
    changed: false,
    isLatestVerified,
  });

  if (stored) {
    const decision = decideSourceCheck(stored, new Date());
    if (decision === "verified") return fromStored(true);
    if (decision === "cooldown" && !requireLatest) return fromStored(false);
  }

  try {
    const result = await syncAndReconcileSavedCombinationDrawResults({
      maxAttempts: 1,
    });
    return { ...result, isLatestVerified: true };
  } catch (error) {
    if (stored && !requireLatest && error instanceof LotteryDrawSyncError)
      return fromStored(false);
    throw error;
  }
}

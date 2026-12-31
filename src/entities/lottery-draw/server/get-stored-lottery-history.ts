import { getMongoDb } from "@/shared/server/mongodb/client";
import {
  LotteryDrawRecordSchema,
  type LotteryDrawDocument,
} from "../model/document";
import {
  LOTTERY_SYNC_STATUS_DOCUMENT_ID,
  type LotterySyncStatusDocument,
} from "../model/sync-status";
import { createLotteryDrawCacheVersion } from "./cache-version";

export type StoredLotteryHistory = {
  drawCount: number;
  latestRound: number;
  latestDrawVersion: string;
  latestDrawDate: Date;
  lastSuccessAt: Date | null;
  lastAttemptAt: Date | null;
  lastSyncFailed: boolean;
};

/** 1회부터 최신 회차까지 빠짐없이 저장돼 있을 때만 이력을 반환합니다. */
export async function getStoredLotteryHistory(): Promise<StoredLotteryHistory | null> {
  const db = await getMongoDb();
  const draws = db.collection<LotteryDrawDocument>("lottery_draws");
  const [latestDocument, drawCount, status] = await Promise.all([
    draws.findOne({}, { projection: { _id: 0 }, sort: { roundNumber: -1 } }),
    draws.countDocuments({}),
    db
      .collection<LotterySyncStatusDocument>("lottery_sync_status")
      .findOne({ _id: LOTTERY_SYNC_STATUS_DOCUMENT_ID }),
  ]);
  if (!latestDocument) return null;

  const latestDraw = LotteryDrawRecordSchema.parse(latestDocument);
  if (drawCount !== latestDraw.roundNumber) return null;

  return {
    drawCount,
    latestRound: latestDraw.roundNumber,
    latestDrawVersion: createLotteryDrawCacheVersion(latestDraw),
    latestDrawDate: latestDraw.drawDate,
    lastSuccessAt: status?.lastSuccessAt ?? null,
    lastAttemptAt: status?.lastAttemptAt ?? null,
    lastSyncFailed: status?.state === "failed",
  };
}

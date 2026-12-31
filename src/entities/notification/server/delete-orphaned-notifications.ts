import { getMongoDb } from "@/shared/server/mongodb/client";
import type {
  NotificationDocument,
  PushDeliveryDocument,
} from "../model/document";

/** 저장 조합이 더 이상 없는 사용자의 알림과 해당 푸시 전송 기록을 삭제합니다. */
export async function deleteOrphanedNotifications(
  userId: string,
): Promise<number> {
  const db = await getMongoDb();
  const notifications = db.collection<NotificationDocument>("notifications");
  const remainingCombinations = await db
    .collection("saved_combinations")
    .find({ userId }, { projection: { _id: 1 } })
    .toArray();
  const orphaned = await notifications
    .find(
      {
        userId,
        savedCombinationId: {
          $nin: remainingCombinations.map(({ _id }) => _id),
        },
      },
      { projection: { _id: 1 } },
    )
    .toArray();
  if (orphaned.length === 0) return 0;

  const notificationIds = orphaned.map(({ _id }) => _id);
  await db
    .collection<PushDeliveryDocument>("push_deliveries")
    .deleteMany({ userId, notificationId: { $in: notificationIds } });
  return (
    await notifications.deleteMany({ userId, _id: { $in: notificationIds } })
  ).deletedCount;
}

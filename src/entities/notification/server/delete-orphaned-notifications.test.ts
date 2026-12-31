import { ObjectId } from "mongodb";
import { beforeEach, expect, it, vi } from "vitest";

const { collections, getMongoDbMock } = vi.hoisted(() => ({
  collections: {
    saved_combinations: { find: vi.fn() },
    notifications: { find: vi.fn(), deleteMany: vi.fn() },
    push_deliveries: { deleteMany: vi.fn() },
  },
  getMongoDbMock: vi.fn(),
}));
vi.mock("@/shared/server/mongodb/client", () => ({
  getMongoDb: getMongoDbMock,
}));

import { deleteOrphanedNotifications } from "./delete-orphaned-notifications";

const userId = "65ab12cd34ef56ab78cd90ef";
const remainingId = new ObjectId("65ab12cd34ef56ab78cd9001");
const orphanedId = new ObjectId("65ab12cd34ef56ab78cd9002");
const rows = (items: unknown[]) => ({ toArray: async () => items });

beforeEach(() => {
  vi.clearAllMocks();
  getMongoDbMock.mockResolvedValue({
    collection: (name: keyof typeof collections) => collections[name],
  });
  collections.saved_combinations.find.mockReturnValue(
    rows([{ _id: remainingId }]),
  );
  collections.notifications.find.mockReturnValue(rows([{ _id: orphanedId }]));
  collections.notifications.deleteMany.mockResolvedValue({ deletedCount: 1 });
});

it("deletes only this user's notifications whose combination no longer exists", async () => {
  await expect(deleteOrphanedNotifications(userId)).resolves.toBe(1);

  expect(collections.saved_combinations.find).toHaveBeenCalledWith(
    { userId },
    { projection: { _id: 1 } },
  );
  expect(collections.notifications.find).toHaveBeenCalledWith(
    { userId, savedCombinationId: { $nin: [remainingId] } },
    { projection: { _id: 1 } },
  );
  expect(collections.push_deliveries.deleteMany).toHaveBeenCalledWith({
    userId,
    notificationId: { $in: [orphanedId] },
  });
  expect(collections.notifications.deleteMany).toHaveBeenCalledWith({
    userId,
    _id: { $in: [orphanedId] },
  });
});

it("deletes nothing when every notification still has its combination", async () => {
  collections.notifications.find.mockReturnValue(rows([]));

  await expect(deleteOrphanedNotifications(userId)).resolves.toBe(0);
  expect(collections.push_deliveries.deleteMany).not.toHaveBeenCalled();
  expect(collections.notifications.deleteMany).not.toHaveBeenCalled();
});

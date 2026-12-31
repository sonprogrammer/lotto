import { ObjectId } from "mongodb";
import { afterEach, beforeEach, expect, it, vi } from "vitest";

const { collection, cleanupMock } = vi.hoisted(() => ({
  collection: { deleteOne: vi.fn(), deleteMany: vi.fn() },
  cleanupMock: vi.fn(),
}));
vi.mock("@/shared/server/mongodb/client", () => ({
  getMongoDb: async () => ({ collection: () => collection }),
}));
vi.mock("@/entities/notification/server/delete-orphaned-notifications", () => ({
  deleteOrphanedNotifications: cleanupMock,
}));

import {
  deleteSavedCombination,
  deleteSavedCombinations,
  SavedCombinationNotFoundError,
} from "./store";

const userId = "65ab12cd34ef56ab78cd90ef";
const id = "65ab12cd34ef56ab78cd9001";

beforeEach(() => {
  vi.clearAllMocks();
  collection.deleteOne.mockResolvedValue({ deletedCount: 1 });
  collection.deleteMany.mockResolvedValue({ deletedCount: 2 });
  cleanupMock.mockResolvedValue(1);
});

afterEach(() => vi.restoreAllMocks());

it("removes related notifications after deleting one combination", async () => {
  await deleteSavedCombination(userId, id);

  expect(collection.deleteOne).toHaveBeenCalledWith({
    _id: new ObjectId(id),
    userId,
  });
  expect(cleanupMock).toHaveBeenCalledWith(userId);
  expect(collection.deleteOne.mock.invocationCallOrder[0]).toBeLessThan(
    cleanupMock.mock.invocationCallOrder[0],
  );
});

it.each([[[id]], [undefined]])(
  "removes related notifications after deleting several combinations: %s",
  async (ids) => {
    await expect(deleteSavedCombinations(userId, ids)).resolves.toBe(2);
    expect(cleanupMock).toHaveBeenCalledWith(userId);
  },
);

it("still reports a missing combination", async () => {
  collection.deleteOne.mockResolvedValue({ deletedCount: 0 });

  await expect(deleteSavedCombination(userId, id)).rejects.toBeInstanceOf(
    SavedCombinationNotFoundError,
  );
});

it("keeps the deletion successful when notification cleanup fails", async () => {
  const errorLog = vi.spyOn(console, "error").mockImplementation(() => {});
  cleanupMock.mockRejectedValue(new Error("database unavailable"));

  await expect(deleteSavedCombination(userId, id)).resolves.toBeUndefined();
  expect(errorLog).toHaveBeenCalledWith(
    "Orphaned notification cleanup failed.",
  );
});

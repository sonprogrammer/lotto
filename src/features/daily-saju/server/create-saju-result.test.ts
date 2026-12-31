import { expect, it } from "vitest";
import type { SajuProfile } from "@/entities/user";
import { createSajuResult } from "./create-saju-result";

const profile: SajuProfile = {
  birthDate: "1992-10-24",
  calendarType: "solar",
  birthTime: "05:30",
  createdAt: new Date("2026-11-14T00:00:00.000Z"),
  updatedAt: new Date("2026-11-14T00:00:00.000Z"),
};

it("explains the four pillars, element balance and today's flow", () => {
  expect(createSajuResult(profile, "2026-12-31")).toEqual({
    pillars: [
      { label: "년주", name: "임신", elements: ["수", "금"] },
      { label: "월주", name: "경술", elements: ["금", "토"] },
      { label: "일주", name: "계유", elements: ["수", "금"] },
      { label: "시주", name: "을묘", elements: ["목", "목"] },
    ],
    elementCounts: [
      { element: "목", count: 2 },
      { element: "화", count: 0 },
      { element: "토", count: 1 },
      { element: "금", count: 3 },
      { element: "수", count: 2 },
    ],
    nature: "계수 · 맑은 빗물처럼 차분하고 세심한 기운이에요.",
    balance: "금 기운이 가장 많고, 화 기운은 없어요.",
    // 계수 일간에게 기토는 편관이다.
    today: {
      dateKey: "2026-12-31",
      dayPillar: "기묘",
      flow: "나를 다잡는 기운이 드는 날이에요. 약속을 챙기고 무리하지 않는 편이 어울려요.",
    },
  });
});

it("leaves out the hour pillar when the birth time is unknown", () => {
  const result = createSajuResult(
    { ...profile, birthTime: undefined },
    "2026-12-31",
  );

  expect(result?.pillars.map(({ label }) => label)).toEqual([
    "년주",
    "월주",
    "일주",
  ]);
  expect(
    result?.elementCounts.reduce((total, { count }) => total + count, 0),
  ).toBe(6);
});

it("returns null for a lunar leap month that does not exist", () => {
  expect(
    createSajuResult(
      {
        ...profile,
        birthDate: "1992-09-29",
        calendarType: "lunar",
        isLeapMonth: true,
      },
      "2026-12-31",
    ),
  ).toBeNull();
});

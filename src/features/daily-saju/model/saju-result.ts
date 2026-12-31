export const FIVE_ELEMENTS = ["목", "화", "토", "금", "수"] as const;
export type FiveElement = (typeof FIVE_ELEMENTS)[number];

export type SajuResult = {
  pillars: {
    label: "년주" | "월주" | "일주" | "시주";
    name: string;
    elements: [FiveElement, FiveElement];
  }[];
  elementCounts: { element: FiveElement; count: number }[];
  nature: string;
  balance: string;
  today: { dateKey: string; dayPillar: string; flow: string };
};

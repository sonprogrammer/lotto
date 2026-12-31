import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import type { SajuResult } from "../model/saju-result";
import { SajuResultCard } from "./saju-result-card";

const result: SajuResult = {
  pillars: [
    { label: "년주", name: "임신", elements: ["수", "금"] },
    { label: "월주", name: "경술", elements: ["금", "토"] },
    { label: "일주", name: "계유", elements: ["수", "금"] },
  ],
  elementCounts: [{ element: "금", count: 3 }],
  nature: "계수 · 차분한 기운이에요.",
  balance: "금 기운이 가장 많아요.",
  today: {
    dateKey: "2026-12-31",
    dayPillar: "기묘",
    flow: "나를 다잡는 날이에요.",
  },
};

it("shows the pillars and short readings", () => {
  render(<SajuResultCard result={result} />);

  expect(screen.getByText("계유")).toBeInTheDocument();
  expect(screen.getByText("금 3")).toBeInTheDocument();
  expect(screen.getByText("계수 · 차분한 기운이에요.")).toBeInTheDocument();
  expect(screen.getByText("오늘의 흐름 · 기묘일")).toBeInTheDocument();
  expect(screen.getByText(/시주까지 볼 수 있어요/)).toBeInTheDocument();
});

it("explains how to fix a birth date that cannot be calculated", () => {
  render(<SajuResultCard result={null} />);

  expect(screen.getByRole("alert")).toHaveTextContent(
    "입력한 날짜로 사주를 계산하지 못했어요.",
  );
});

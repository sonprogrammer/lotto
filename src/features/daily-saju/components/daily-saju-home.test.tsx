import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";

const { useSajuProfile, useSaveSajuProfile, useDeleteSajuProfile } = vi.hoisted(
  () => ({
    useSajuProfile: vi.fn(),
    useSaveSajuProfile: vi.fn(),
    useDeleteSajuProfile: vi.fn(),
  }),
);
vi.mock("../hooks/use-saju-profile", () => ({ useSajuProfile }));
vi.mock("../hooks/use-save-saju-profile", () => ({ useSaveSajuProfile }));
vi.mock("../hooks/use-delete-saju-profile", () => ({ useDeleteSajuProfile }));
vi.mock("@/widgets/site-header/ui/site-header", () => ({
  SiteHeader: () => null,
}));
vi.mock("./daily-saju-card", () => ({
  DailySajuCard: () => <div>오늘의 추천 카드</div>,
}));

import { DailySajuHome } from "./daily-saju-home";

beforeEach(() => {
  vi.clearAllMocks();
  useSaveSajuProfile.mockReturnValue({
    mutateAsync: vi.fn(),
    isPending: false,
  });
  useDeleteSajuProfile.mockReturnValue({
    mutateAsync: vi.fn(),
    isPending: false,
  });
});

it("keeps a clear loading state while the private profile is checked", () => {
  useSajuProfile.mockReturnValue({ isPending: true });
  render(<DailySajuHome userId="user-1" dateKey="2026-11-14" isConfigured />);
  expect(
    screen.getByRole("status", { name: "사주 정보를 불러오는 중" }),
  ).toBeInTheDocument();
  expect(screen.queryByText("오늘의 추천 카드")).not.toBeInTheDocument();
});

it("shows only profile setup until the user has registered saju details", () => {
  useSajuProfile.mockReturnValue({
    isPending: false,
    data: { profile: null, result: null, dateKey: "2026-11-14" },
  });
  render(<DailySajuHome userId="user-1" dateKey="2026-11-14" isConfigured />);
  expect(
    screen.getByRole("heading", { name: "사주 정보를 입력해 주세요" }),
  ).toBeInTheDocument();
  expect(screen.queryByText("오늘의 추천 카드")).not.toBeInTheDocument();
});

it("shows the result and opens the profile only when asked after registration", () => {
  useSajuProfile.mockReturnValue({
    isPending: false,
    data: {
      profile: {
        displayName: "아빠",
        birthDate: "1980-04-12",
        calendarType: "solar",
        createdAt: new Date("2026-01-01"),
        updatedAt: new Date("2026-01-01"),
      },
      result: null,
      dateKey: "2026-11-14",
    },
  });
  render(<DailySajuHome userId="user-1" dateKey="2026-11-14" isConfigured />);
  expect(
    screen.getByRole("heading", { name: "내 사주 결과" }),
  ).toBeInTheDocument();
  const toggle = screen.getByRole("button", { name: /내 사주 정보/ });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(screen.getByText("아빠")).not.toBeVisible();

  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText("아빠")).toBeVisible();

  fireEvent.click(toggle);
  expect(screen.getByText("아빠")).not.toBeVisible();
  expect(screen.getByText("오늘의 추천 카드")).toBeInTheDocument();
});

it("keeps the form open with an error when saving or deleting fails", async () => {
  Object.defineProperty(HTMLDialogElement.prototype, "showModal", {
    configurable: true,
    value: vi.fn(function (this: HTMLDialogElement) {
      this.open = true;
    }),
  });
  const fail = {
    mutateAsync: vi.fn().mockRejectedValue(new Error("offline")),
    isPending: false,
  };
  useSaveSajuProfile.mockReturnValue(fail);
  useDeleteSajuProfile.mockReturnValue(fail);
  useSajuProfile.mockReturnValue({
    isPending: false,
    data: {
      profile: {
        birthDate: "1980-04-12",
        calendarType: "solar",
        createdAt: new Date("2026-01-01"),
        updatedAt: new Date("2026-01-01"),
      },
      result: null,
      dateKey: "2026-11-14",
    },
  });
  render(<DailySajuHome userId="user-1" dateKey="2026-11-14" isConfigured />);
  fireEvent.click(screen.getByRole("button", { name: /내 사주 정보/ }));

  fireEvent.click(screen.getByRole("button", { name: "정보 수정" }));
  fireEvent.click(screen.getByRole("button", { name: "저장하기" }));
  expect(
    await screen.findByText(/사주 정보를 저장하지 못했어요/),
  ).toBeVisible();
  expect(screen.getByLabelText("태어난 날짜")).toHaveValue("1980-04-12");

  fireEvent.click(screen.getByRole("button", { name: "취소" }));
  fireEvent.click(screen.getByRole("button", { name: "사주 정보 삭제" }));
  expect(
    screen.queryByText(/사주 정보를 저장하지 못했어요/),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "삭제하기" }));
  expect(
    await screen.findByText(/사주 정보를 삭제하지 못했어요/),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "정보 수정" })).toBeInTheDocument();
});

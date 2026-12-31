import type { Metadata } from "next";
import { Suspense } from "react";
import { SavedCombinationsDashboard } from "@/features/saved-combination/components/saved-combinations-dashboard";
import { SavedCombinationsSkeleton } from "@/features/saved-combination/components/saved-combinations-skeleton";

export const metadata: Metadata = {
  title: "저장한 번호 | 로또 6/45",
  description: "저장한 로또 번호 조합과 당첨 결과를 관리합니다.",
};

export default function SavedCombinationsPage({
  searchParams,
}: {
  searchParams: Promise<{ combinationId?: string }>;
}) {
  return (
    <Suspense fallback={<SavedCombinationsSkeleton />}>
      {searchParams.then(({ combinationId }) => (
        <SavedCombinationsDashboard targetCombinationId={combinationId} />
      ))}
    </Suspense>
  );
}

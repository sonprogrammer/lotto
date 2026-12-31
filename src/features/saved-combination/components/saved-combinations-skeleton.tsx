export function SavedCombinationsSkeleton() {
  return (
    <main
      className="min-h-dvh bg-slate-50 px-5 pt-[86px] sm:px-8"
      role="status"
      aria-busy="true"
    >
      <p className="sr-only">저장한 번호 화면을 불러오는 중이에요.</p>
      <div className="mx-auto grid w-full max-w-7xl gap-5 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200" />
      </div>
    </main>
  );
}

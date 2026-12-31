"use client";

export default function AppError({ retry }: { retry: () => void }) {
  return (
    <main className="grid min-h-svh place-items-center bg-slate-50 px-5">
      <div
        role="alert"
        className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm"
      >
        <h1 className="text-xl font-bold text-slate-900">
          화면을 불러오지 못했어요
        </h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          서버와 연결이 잠시 끊겼을 수 있어요. 로그인 상태는 그대로이니 잠시 후
          다시 시도해 주세요.
        </p>
        <button
          type="button"
          onClick={() => retry()}
          className="mt-6 rounded-full bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
        >
          다시 시도
        </button>
      </div>
    </main>
  );
}

import { getElementTone } from "../lib/get-element-tone";
import type { SajuResult } from "../model/saju-result";

type Props = { result: SajuResult | null };

export function SajuResultCard({ result }: Props) {
  return (
    <section
      className="w-full rounded-[28px] border border-white bg-white/85 p-6 text-left shadow-[0_18px_50px_rgb(39_56_82/7%)] backdrop-blur sm:p-8"
      aria-labelledby="saju-result-title"
    >
      <p className="text-xs font-bold tracking-[0.16em] text-slate-400">
        만세력 풀이
      </p>
      <h2
        id="saju-result-title"
        className="mt-2 text-xl font-semibold tracking-tight text-slate-900"
      >
        내 사주 결과
      </h2>
      {result ? (
        <>
          <ul className="mt-5 flex gap-2 text-center" aria-label="사주 기둥">
            {result.pillars.map(({ label, name, elements }) => (
              <li
                key={label}
                className="min-w-0 flex-1 rounded-2xl bg-slate-50 px-1 py-3"
              >
                <p className="text-xs text-slate-500">{label}</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">
                  {name}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {elements.join("·")}
                </p>
              </li>
            ))}
          </ul>
          <ul
            className="mt-3 flex flex-wrap gap-1.5"
            aria-label="다섯 가지 기운의 개수"
          >
            {result.elementCounts.map(({ element, count }) => (
              <li
                key={element}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${getElementTone(element)}`}
              >
                {element} {count}
              </li>
            ))}
          </ul>
          <dl className="mt-5 space-y-3 text-sm leading-6">
            <div>
              <dt className="font-semibold text-slate-900">타고난 기운</dt>
              <dd className="text-slate-600">{result.nature}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">기운의 균형</dt>
              <dd className="text-slate-600">{result.balance}</dd>
            </div>
            <div>
              <dt className="font-semibold text-slate-900">
                오늘의 흐름 · {result.today.dayPillar}일
              </dt>
              <dd className="text-slate-600">{result.today.flow}</dd>
            </div>
          </dl>
          {result.pillars.length < 4 && (
            <p className="mt-4 text-xs leading-5 text-slate-500">
              태어난 시간을 입력하면 시주까지 볼 수 있어요.
            </p>
          )}
        </>
      ) : (
        <p
          role="alert"
          className="mt-5 rounded-2xl bg-amber-50 p-4 text-sm leading-6 text-amber-900"
        >
          입력한 날짜로 사주를 계산하지 못했어요. 내 사주 정보에서 생년월일과
          양력·음력, 윤달을 확인해 주세요.
        </p>
      )}
    </section>
  );
}
